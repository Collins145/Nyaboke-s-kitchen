from decimal import Decimal

from django.db import transaction
from rest_framework.decorators import api_view
from rest_framework.response import Response

from foodordering.models import OrderAddress, PaymentDetail, User, cart
from foodordering.views import make_uniqe_order_number
from .daraja import stk_push, stk_query, MpesaError
from .models import MpesaTransaction


@api_view(['POST'])
def mpesa_checkout_api(request):
    user_id = request.data.get('userID')
    address = request.data.get('address', '').strip()
    phone = request.data.get('phone_number', '').strip()

    if not user_id or not address or not phone:
        return Response(
            {"message": "userID, address and phone_number are required"},
            status=400,
        )

    try:
        user = User.objects.get(pk=user_id)
    except (User.DoesNotExist, TypeError, ValueError):
        return Response({"message": "User not found for this backend"}, status=404)

    items = list(
        cart.objects.filter(User=user, is_order_placed=False).select_related('food')
    )
    if not items:
        return Response({"message": "Cart is empty"}, status=400)

    amount = sum(
        (item.food.price * item.quantity for item in items),
        Decimal('0.00'),
    )
    order_number = make_uniqe_order_number()
    item_ids = [item.id for item in items]

    with transaction.atomic():
        order = OrderAddress.objects.create(
            User=user,
            order_number=order_number,
            address=address,
        )
        txn = MpesaTransaction.objects.create(
            order_number=order_number,
            user=user,
            phone_number=phone,
            amount=amount,
        )

    try:
        result = stk_push(phone, amount, order_number)
    except MpesaError as error:
        with transaction.atomic():
            txn.delete()
            order.delete()
        return Response({"message": str(error)}, status=400)

    with transaction.atomic():
        txn.merchant_request_id = result["merchant_request_id"]
        txn.checkout_request_id = result["checkout_request_id"]
        txn.save(update_fields=['merchant_request_id', 'checkout_request_id', 'updated_at'])
        cart.objects.filter(
            id__in=item_ids,
            User=user,
            is_order_placed=False,
        ).update(order_number=order_number, is_order_placed=True)

    return Response({
        "message": result["customer_message"] or "Check your phone to complete payment",
        "order_no": order_number,
        "checkout_request_id": result["checkout_request_id"],
        "transaction_id": txn.id,
    }, status=200)


def _release_unpaid_order(order_number):
    cart.objects.filter(order_number=order_number, is_order_placed=True).update(
        order_number=None,
        is_order_placed=False,
    )
    OrderAddress.objects.filter(order_number=order_number).delete()


@api_view(['POST'])
def stk_push_api(request):
    """
    POST:  { userID, order_number, phone_number, amount }
    Sends the M-PESA prompt to the customer's phone.
    """
    order_number = request.data.get('order_number')
    phone = request.data.get('phone_number')
    amount = request.data.get('amount')
    user_id = request.data.get('userID')

    if not all([order_number, phone, amount]):
        return Response({"message": "order_number, phone_number and amount are required"}, status=400)

    try:
        result = stk_push(phone, amount, order_number)
    except MpesaError as e:
        return Response({"message": str(e)}, status=400)

    txn = MpesaTransaction.objects.create(
        order_number=order_number,
        user_id=user_id if user_id else None,
        phone_number=str(phone).strip().lstrip('+'),
        amount=amount,
        merchant_request_id=result["merchant_request_id"],
        checkout_request_id=result["checkout_request_id"],
    )

    return Response({
        "message": result["customer_message"] or "Check your phone to complete payment",
        "checkout_request_id": result["checkout_request_id"],
        "transaction_id": txn.id,
    }, status=200)


@api_view(['POST'])
def mpesa_callback_api(request):
    """
    Safaricom calls this URL after the customer enters their PIN on the phone.
    Configured as the CallBackURL when the STK push is sent.
    """
    try:
        body = request.data.get('Body', {})
        stk = body.get('stkCallback', {})
        checkout_id = stk.get('CheckoutRequestID')
        result_code = stk.get('ResultCode')
        result_desc = stk.get('ResultDesc', '')

        txn = MpesaTransaction.objects.filter(checkout_request_id=checkout_id).first()
        if not txn:
            return Response({"ResultCode": 0, "ResultDesc": "Accepted"}, status=200)

        if result_code == 0:
            items = stk.get('CallbackMetadata', {}).get('Item', [])
            meta = {i['Name']: i.get('Value') for i in items}
            receipt = meta.get('MpesaReceiptNumber')

            with transaction.atomic():
                txn.mpesa_receipt_number = receipt
                txn.result_desc = result_desc
                txn.status = 'success'
                txn.save(update_fields=['mpesa_receipt_number', 'result_desc', 'status', 'updated_at'])

                PaymentDetail.objects.create(
                    User_id=txn.user_id,
                    order_number=txn.order_number,
                    payment_mode='mpesa',
                    card_number=receipt,
                )
        else:
            txn.result_desc = result_desc
            txn.status = 'cancelled' if result_code == 1032 else 'failed'
            txn.save(update_fields=['result_desc', 'status', 'updated_at'])
            _release_unpaid_order(txn.order_number)

        return Response({"ResultCode": 0, "ResultDesc": "Accepted"}, status=200)
    except Exception:
        # Always answer Safaricom with a 200 so it doesn't keep retrying
        return Response({"ResultCode": 0, "ResultDesc": "Accepted"}, status=200)


@api_view(['GET'])
def transaction_status_api(request, checkout_request_id):
    """
    Frontend polls this to find out whether the customer paid.
    """
    txn = MpesaTransaction.objects.filter(checkout_request_id=checkout_request_id).first()
    if not txn:
        return Response({"message": "Transaction not found"}, status=404)

    # If no callback has arrived yet, ask Safaricom directly.
    if txn.status == 'pending':
        try:
            result = stk_query(checkout_request_id)
        except MpesaError:
            result = None
        if result:
            rc = result.get('ResultCode')
            if rc == '0':
                items = result.get('CallbackMetadata', {}).get('Item', [])
                meta = {i['Name']: i.get('Value') for i in items}
                with transaction.atomic():
                    txn.mpesa_receipt_number = meta.get('MpesaReceiptNumber')
                    txn.result_desc = result.get('ResultDesc', '')
                    txn.status = 'success'
                    txn.save(update_fields=['mpesa_receipt_number', 'result_desc', 'status', 'updated_at'])
                    PaymentDetail.objects.create(
                        User_id=txn.user_id,
                        order_number=txn.order_number,
                        payment_mode='mpesa',
                        card_number=txn.mpesa_receipt_number,
                    )
            elif rc in ('1032', '1037', '1', '1001', '1019', '1025'):
                txn.result_desc = result.get('ResultDesc', '')
                txn.status = 'cancelled' if rc == '1032' else 'failed'
                txn.save(update_fields=['result_desc', 'status', 'updated_at'])
                _release_unpaid_order(txn.order_number)

    return Response({
        "status": txn.status,
        "order_number": txn.order_number,
        "mpesa_receipt_number": txn.mpesa_receipt_number,
        "result_desc": txn.result_desc,
    }, status=200)
