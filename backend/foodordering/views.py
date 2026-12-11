import binascii
import logging
from random import random
from smtplib import SMTPException
from urllib.parse import urlencode
import traceback
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.contrib.auth.password_validation import validate_password
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.shortcuts import render
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework.decorators import api_view , parser_classes, permission_classes, throttle_classes
from rest_framework.response import Response
from .models import *
from .serializers import *
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth.hashers import make_password , check_password
import random
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.shortcuts import render
from django.utils import timezone
from datetime import timedelta
from django.db.models import Sum, Q, F, Count,Avg, FloatField
from django.db.models.functions import TruncMonth, TruncDay, Cast
from rest_framework.permissions import AllowAny
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import PermissionDenied
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle
from .permissions import IsAdminOrCustomerCancellation, IsAdminSuperuser
from .notifications import notify_new_order, notify_order_status_change
from .models import DeliveryZone, Coupon
from .models import food as FoodModel


logger = logging.getLogger(__name__)


class CustomerPasswordResetTokenGenerator(PasswordResetTokenGenerator):
    def _make_hash_value(self, user, timestamp):
        return f'{user.pk}{user.password}{user.email}{timestamp}'


customer_password_reset_token_generator = CustomerPasswordResetTokenGenerator()


class AdminLoginThrottle(AnonRateThrottle):
    scope = 'admin_login'

    def get_rate(self):
        return '5/minute'


class CustomerLoginThrottle(AnonRateThrottle):
    scope = 'customer_login'

    def get_rate(self):
        return '10/minute'


class RegisterThrottle(AnonRateThrottle):
    scope = 'customer_register'

    def get_rate(self):
        return '5/hour'


class PasswordResetRequestThrottle(AnonRateThrottle):
    scope = 'password_reset_request'

    def get_rate(self):
        return '3/hour'


class PasswordResetConfirmThrottle(AnonRateThrottle):
    scope = 'password_reset_confirm'

    def get_rate(self):
        return '10/minute'


class ReviewWriteThrottle(AnonRateThrottle):
    scope = 'review_write'

    def get_rate(self):
        return '10/hour'


@ensure_csrf_cookie
@api_view(['GET'])
@permission_classes([AllowAny])
def admin_csrf_api(request):
    return Response({'message': 'CSRF cookie set'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AdminLoginThrottle])
def admin_login_api(request):
    try:
        SessionAuthentication().enforce_csrf(request)
    except PermissionDenied:
        return Response(
            {'message': 'CSRF verification failed'},
            status=status.HTTP_403_FORBIDDEN,
        )

    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)
    if user is not None and user.is_active and user.is_superuser:
        login(request._request, user)
        return Response({'message': 'Admin login successful', 'username': user.username}, status=200)
    return Response({'message': 'Invalid credentials'}, status=401)


@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def admin_session_api(request):
    return Response({'username': request.user.username}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAdminSuperuser])
def admin_logout_api(request):
    logout(request._request)
    return Response({'message': 'Admin logout successful'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAdminSuperuser])
def add_category_api(request):
    category_name = request.data.get('category_name')
    if category_name:
        category.objects.create(category_name=category_name)
        return Response({'message': 'Category has been created'}, status=201)
    return Response({'message': 'Category name is required'}, status=400)

@api_view(['GET'])
def list_category_api(request):
    categories = category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data, status=200)

@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
@permission_classes([IsAdminSuperuser])
def add_food_api(request):
    serializer = FoodSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'message': 'Food item has been added successfully'}, status=201)
    return Response({'message': 'Failed to add food item'}, status=400)


@api_view(['GET'])
def list_food_api(request):
    foods = food.objects.all()
    serializer = FoodSerializer(foods, many=True)
    return Response(serializer.data, status=200)    

@api_view(['GET'])
def search_food_api(request):
    query = request.GET.get('q', '')
    foods = food.objects.filter(item_name__icontains=query)
    serializer = FoodSerializer(foods, many=True)
    return Response(serializer.data, status=200)    

@api_view(['GET'])
def random_food_api(request):
    foods = list(food.objects.all())
    random.shuffle(foods)
    random_foods = food.objects.order_by('?')[:9]
    serializer = FoodSerializer(random_foods, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def featured_food_api(request):
    """Dishes the admin has flagged as featured, for the home page."""
    items = food.objects.filter(is_featured=True, is_available=True)[:9]
    serializer = FoodSerializer(items, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
@permission_classes([IsAdminSuperuser])
def toggle_featured_api(request, id):
    """Admin toggles the home-page featured flag for a dish."""
    try:
        food_obj = food.objects.get(id=id)
        food_obj.is_featured = not food_obj.is_featured
        food_obj.save(update_fields=['is_featured'])
        return Response({'message': f'{food_obj.item_name} featured flag set to {food_obj.is_featured}'}, status=200)
    except food.DoesNotExist:
        return Response({'message': 'Food item not found'}, status=404)


@api_view(['GET', 'POST'])
@permission_classes([IsAdminSuperuser])
def manage_delivery_zones_api(request):
    if request.method == 'GET':
        zones = DeliveryZone.objects.all()
        return Response([
            {'id': z.id, 'name': z.name, 'fee': z.fee, 'is_active': z.is_active} for z in zones
        ], status=200)
    name = (request.data.get('name') or '').strip()
    fee = request.data.get('fee') or 0
    if not name:
        return Response({'message': 'Zone name is required'}, status=400)
    if DeliveryZone.objects.filter(name__iexact=name).exists():
        return Response({'message': 'A zone with that name already exists'}, status=400)
    zone = DeliveryZone.objects.create(name=name, fee=fee)
    return Response({'message': 'Delivery zone created', 'id': zone.id}, status=201)


@api_view(['PUT', 'DELETE'])
@permission_classes([IsAdminSuperuser])
def delivery_zone_details_api(request, id):
    try:
        zone = DeliveryZone.objects.get(id=id)
    except DeliveryZone.DoesNotExist:
        return Response({'message': 'Zone not found'}, status=404)
    if request.method == 'DELETE':
        zone.delete()
        return Response({'message': 'Zone deleted'}, status=200)
    if 'fee' in request.data:
        zone.fee = request.data.get('fee')
    if 'name' in request.data:
        zone.name = request.data.get('name')
    if 'is_active' in request.data:
        zone.is_active = str(request.data.get('is_active')).lower() == 'true'
    zone.save()
    return Response({'message': 'Zone updated'}, status=200)


@api_view(['GET', 'POST'])
@permission_classes([IsAdminSuperuser])
def manage_coupons_api(request):
    if request.method == 'GET':
        coupons = Coupon.objects.all()
        return Response([
            {
                'id': c.id, 'code': c.code, 'discount_type': c.discount_type,
                'discount_value': c.discount_value, 'min_order_amount': c.min_order_amount,
                'expiry_date': c.expiry_date, 'usage_limit': c.usage_limit,
                'times_used': c.times_used, 'is_active': c.is_active,
            } for c in coupons
        ], status=200)
    code = (request.data.get('code') or '').strip().upper()
    if not code:
        return Response({'message': 'Coupon code is required'}, status=400)
    if Coupon.objects.filter(code__iexact=code).exists():
        return Response({'message': 'A coupon with that code already exists'}, status=400)
    coupon = Coupon.objects.create(
        code=code,
        discount_type=request.data.get('discount_type') or 'percent',
        discount_value=request.data.get('discount_value') or 0,
        min_order_amount=request.data.get('min_order_amount') or 0,
        expiry_date=request.data.get('expiry_date') or None,
        usage_limit=request.data.get('usage_limit') or 0,
    )
    return Response({'message': f'Coupon {coupon.code} created'}, status=201)


@api_view(['PUT', 'DELETE'])
@permission_classes([IsAdminSuperuser])
def coupon_details_api(request, id):
    try:
        coupon = Coupon.objects.get(id=id)
    except Coupon.DoesNotExist:
        return Response({'message': 'Coupon not found'}, status=404)
    if request.method == 'DELETE':
        coupon.delete()
        return Response({'message': 'Coupon deleted'}, status=200)
    for field in ['discount_type', 'discount_value', 'min_order_amount', 'expiry_date', 'usage_limit']:
        if field in request.data:
            setattr(coupon, field, request.data.get(field) or None)
    if 'is_active' in request.data:
        coupon.is_active = str(request.data.get('is_active')).lower() == 'true'
    coupon.save()
    return Response({'message': 'Coupon updated'}, status=200)


@api_view(['GET'])
def list_delivery_zones_api(request):
    zones = DeliveryZone.objects.filter(is_active=True)
    return Response([
        {'id': z.id, 'name': z.name, 'fee': z.fee} for z in zones
    ], status=200)


@api_view(['POST'])
def validate_coupon_api(request):
    """Quick pre-checkout coupon validation so customers see the discount live."""
    code = (request.data.get('code') or '').strip()
    subtotal = request.data.get('subtotal') or 0
    try:
        subtotal = float(subtotal)
    except (TypeError, ValueError):
        subtotal = 0
    coupon = Coupon.objects.filter(code__iexact=code).first()
    if not coupon or not coupon.is_valid():
        return Response({'message': 'Invalid or expired coupon code'}, status=400)
    if subtotal < float(coupon.min_order_amount):
        return Response({'message': f'Minimum order for this coupon is KSh {coupon.min_order_amount}'}, status=400)
    discount = (subtotal * float(coupon.discount_value) / 100) if coupon.discount_type == 'percent' else float(coupon.discount_value)
    discount = min(discount, subtotal)
    return Response({'code': coupon.code, 'discount': round(discount, 2)}, status=200)


@api_view(['POST'])
@throttle_classes([RegisterThrottle])
def register_user_api(request):
    # फ्रंटएंड के दोनों पॉसिबल Casing कीज़ ('Firstname'/'firstName') को एक्सेप्ट करने के लिए सेफ्टी चेक
    first_name = request.data.get('Firstname') or request.data.get('firstName') or request.data.get('first_name')
    last_name = request.data.get('Lastname') or request.data.get('lastName') or request.data.get('last_name')
    email = request.data.get('Email') or request.data.get('email')
    mobile = request.data.get('MobileNo') or request.data.get('mobileNumber') or request.data.get('mobile')
    password = request.data.get('Password') or request.data.get('password')

    if not all([first_name, last_name, email, mobile, password]):
        return Response({'message': 'Registration failed. All fields are required.'}, status=400)
    
    if User.objects.filter(email=email).exists() or User.objects.filter(mobile_number=mobile).exists():
        return Response({'message': 'Email or Mobile Number already registered'}, status=400)
    
    User.objects.create(
        first_name=first_name,
        last_name=last_name,
        mobile_number=mobile, 
        email=email,
        password=make_password(password) 
    )
    return Response({'message': 'Registration Successful'}, status=201)

# ==========================================
# 🔐 2. यूज़र लॉगिन API (सुरक्षित और अपडेटेड)
# ==========================================
@api_view(['POST'])
@throttle_classes([CustomerLoginThrottle])
def login_user_api(request):
    # 'Emailcont' के साथ-साथ 'email' या 'identifier' को भी चेक करें ताकि रिक्वेस्ट मिस न हो
    identifier = request.data.get('Emailcont') or request.data.get('email') or request.data.get('identifier')
    password = request.data.get('Password') or request.data.get('password')
    
    if not identifier or not password:
        return Response({"message": "Email/Username and Password are required."}, status=400)
        
    try:    
        # ईमेल या मोबाइल नंबर दोनों में से किसी से भी लॉगिन की अनुमति दें
        user = User.objects.get(Q(email__iexact=identifier) | Q(mobile_number=identifier))        
        
        if check_password(password, user.password):
            return Response({
                'message': 'Login Successfully',
                "userId": user.id,
                "userName": f"{user.first_name} {user.last_name}" 
            }, status=200)
        else:
            return Response({"message": "Invalid Credentials"}, status=401)
            
    except User.DoesNotExist:
        return Response(
            {'message': 'No local account was found. Please register on this server first.'},
            status=401,
        )
    except Exception as e:
        return Response({'message': f'An error occurred: {str(e)}'}, status=500)


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([PasswordResetRequestThrottle])
def request_password_reset_api(request):
    email = request.data.get('email')
    if not isinstance(email, str) or not email.strip():
        return Response(
            {'message': 'Enter the email address used for your account.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not settings.PASSWORD_RESET_URL:
        logger.error('PASSWORD_RESET_URL is not configured; password reset is unavailable.')
        return Response(
            {'message': 'Password reset is temporarily unavailable.'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    if not settings.DEBUG and not settings.PASSWORD_RESET_URL.startswith('https://'):
        logger.error('A public HTTPS PASSWORD_RESET_URL is required in production.')
        return Response(
            {'message': 'Password reset is temporarily unavailable.'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    if (
        not settings.DEBUG
        and settings.EMAIL_BACKEND == 'django.core.mail.backends.console.EmailBackend'
    ):
        logger.error('A production email backend is required for password reset.')
        return Response(
            {'message': 'Password reset is temporarily unavailable.'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    user = User.objects.filter(email__iexact=email.strip()).first()
    if user:
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = customer_password_reset_token_generator.make_token(user)
        reset_url = (
            f'{settings.PASSWORD_RESET_URL}?'
            f'{urlencode({"uid": uid, "token": token})}'
        )
        try:
            sent_count = send_mail(
                'Reset your Nyaboke’s Kitchen password',
                (
                    'Use the link below to choose a new password. '
                    'This link expires after the configured password-reset '
                    'timeout and can only be used once.\n\n'
                    f'{reset_url}\n\n'
                    'If you did not request this, you can ignore this email.'
                ),
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )
        except (SMTPException, OSError):
            logger.exception('Could not send a customer password reset email.')
            return Response(
                {'message': 'Unable to send a password reset email right now.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        if sent_count != 1:
            logger.error('Password reset email was not accepted by the email backend.')
            return Response(
                {'message': 'Unable to send a password reset email right now.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

    return Response(
        {
            'message': (
                'If an account exists for that email, a password reset link '
                'will be sent shortly.'
            )
        },
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([PasswordResetConfirmThrottle])
def confirm_password_reset_api(request):
    uid = request.data.get('uid')
    token = request.data.get('token')
    new_password = request.data.get('new_password')
    if not isinstance(uid, str) or not uid or not isinstance(token, str) or not token:
        return Response(
            {'message': 'A valid reset token is required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if not isinstance(new_password, str) or not new_password:
        return Response(
            {'message': 'Enter a new password.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = User.objects.filter(pk=user_id).first()
    except (binascii.Error, TypeError, ValueError, UnicodeDecodeError):
        return Response(
            {'message': 'This password reset link is invalid or has expired.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if user is None or not customer_password_reset_token_generator.check_token(user, token):
        return Response(
            {'message': 'This password reset link is invalid or has expired.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_password(new_password)
    except ValidationError as error:
        return Response(
            {'message': ' '.join(error.messages)},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.password = make_password(new_password)
    user.save(update_fields=['password'])
    return Response(
        {'message': 'Your password has been reset. You can now sign in.'},
        status=status.HTTP_200_OK,
    )



@api_view(['GET'])
def food_detail_api(request, id):
    foods = get_object_or_404(food, id=id)
    serializer = FoodSerializer(foods)
    return Response(serializer.data)


@api_view(['POST'])
def add_to_cart_api(request):
    user_id = request.data.get('userID') 
    food_id = request.data.get('foodID')
    
    try:
        user_obj = User.objects.get(pk=user_id)
    except (User.DoesNotExist, TypeError, ValueError):
        return Response(
            {'message': 'Local account not found. Please log in or register on this server.'},
            status=401,
        )

    try:
        food_obj = food.objects.get(pk=food_id)
    except (food.DoesNotExist, TypeError, ValueError):
        return Response({'message': 'Meal not found.'}, status=404)

    item, created = cart.objects.get_or_create(
        User=user_obj,
        food=food_obj,
        is_order_placed=False,
        defaults={'quantity': 1},
    )

    if not created:
        item.quantity += 1
        item.save()

    return Response({"message": "Food Added To Cart Successfully"}, status=200)

@api_view(['GET'])
def get_cart_item_api(request, user_id):
    cart_items = cart.objects.filter(User_id=user_id, is_order_placed=False).select_related('food')
    serializers = CartOrderSerializer(cart_items, many=True)
    return Response(serializers.data)

@api_view(['PUT'])
def upadate_cart_quntity_api(request):
    order_id = request.data.get('OrderId') 
    quantity = request.data.get('quantity')
    
    try:    

        cart_item = cart.objects.get(id=order_id, is_order_placed=False)    
        cart_item.quantity = quantity   
        cart_item.save()
        return Response({"message": "Quantity Updated Successfully"}, status=200)
            
    except Exception as e:
        return Response({'message': str(e)}, status=400)
    
@api_view(['DELETE'])
def delete_cart_item_api(request, order_id):
    try:    
        cart_item = cart.objects.get(id=order_id, is_order_placed=False)    
        cart_item.delete()
        return Response({"message": "Item Deleted From Cart"}, status=200)
            
    except Exception as e:
        return Response({'message': str(e)}, status=400)


def make_uniqe_order_number():
    while True:
        num = str(random.randint(10000000, 99999999))
        if not OrderAddress.objects.filter(order_number=num).exists():
            return num
@api_view(['POST'])
def place_order_api(request):
    user_id = request.data.get('userID') 
    address = request.data.get('address')
    payment_mode = request.data.get('paymentmode') 
    
    try:    
        cart_items = cart.objects.filter(User_id=user_id, is_order_placed=False)
        
        if not cart_items.exists():
            return Response({"message": "Cart is empty"}, status=400)

        order_number = make_uniqe_order_number()
        
        # Delivery zone + fee (optional, falls back to free delivery)
        zone_obj = None
        delivery_fee = 0
        zone_id = request.data.get('zone_id')
        if zone_id:
            zone_obj = DeliveryZone.objects.filter(id=zone_id, is_active=True).first()
            if zone_obj:
                delivery_fee = zone_obj.fee

        # Coupon / discount (optional)
        coupon_obj = None
        discount_amount = 0
        coupon_code = (request.data.get('coupon_code') or '').strip()
        if coupon_code:
            coupon_obj = Coupon.objects.filter(code__iexact=coupon_code).first()
            if coupon_obj and coupon_obj.is_valid():
                items_total = sum(item.food.price * item.quantity for item in cart_items.select_related('food'))
                if items_total >= coupon_obj.min_order_amount:
                    if coupon_obj.discount_type == 'percent':
                        discount_amount = items_total * coupon_obj.discount_value / 100
                    else:
                        discount_amount = coupon_obj.discount_value
                    discount_amount = min(discount_amount, items_total)
                    coupon_obj.times_used += 1
                    coupon_obj.save(update_fields=['times_used'])
                else:
                    coupon_obj = None
            else:
                coupon_obj = None

        # 1. Update cart items
        cart_items.update(order_number=order_number, is_order_placed=True)

        OrderAddress.objects.create(
            User_id = user_id,
            order_number = order_number,
            address = address,
            zone = zone_obj,
            delivery_fee = delivery_fee,
            discount_amount = discount_amount,
            coupon = coupon_obj,
        )

        PaymentDetail.objects.create(
            User_id = user_id, # Changed from user_id
            order_number = order_number,
            payment_mode = payment_mode,
            card_number = request.data.get('cardNumber') if payment_mode == 'online' else None,
            expiry_date = request.data.get('expiry') if payment_mode == 'online' else None,
            # CVV is never stored — security requirement
            cvv = None,
        )

        notify_new_order(order_number)
        
        return Response({"message": "Order Placed Successfully!", "order_no": order_number}, status=201)
            
    except Exception as e:
        print(f"Checkout Error: {e}") 
        return Response({'message': str(e)}, status=400)


@api_view(['GET'])
def orders_api(request, user_id):
    orders = OrderAddress.objects.filter(User_id=user_id).order_by('-id')
    serializers = MyOrderListSerializer(orders, many=True)
    return Response(serializers.data)


@api_view(['GET'])
def by_order_number_api(request, order_number):
        orders = cart.objects.filter(order_number=order_number, is_order_placed=True).select_related('food')
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)
   

@api_view(['GET'])
def get_order_address_api(request, order_number):
        address = OrderAddress.objects.get(order_number=order_number)
        serializer = OrderAddressSerializer(address)
        return Response(serializer.data)


@api_view(['GET'])

def get_invoice_api(request, order_number):
    orders = cart.objects.filter(order_number=order_number, is_order_placed=True).select_related('food')
    address = OrderAddress.objects.select_related('User').get(order_number=order_number)
    
    try:
        payment = PaymentDetail.objects.get(order_number=order_number)
    except PaymentDetail.DoesNotExist:
        payment = None

    grand_total = 0
    order_data = []
    for order in orders:
        total_price = order.food.price * order.quantity
        grand_total += total_price
        order_data.append({
            'food': order.food,
            'quantity': order.quantity,
            'total_price': total_price
        })

    return render(request, 'invoice.html', {
        'order_number': order_number,
        'order_data': order_data,
        'address': address,
        'payment': payment,
        'grand_total': grand_total,
        'invoice_grand_total': grand_total + (address.delivery_fee or 0) - (address.discount_amount or 0),
    })

@api_view(['GET'])
def get_user_profile_api(request, user_id):
        user = User.objects.get(id=user_id)
        serializer = UserSerializer(user)
        return Response(serializer.data)



@api_view(['PUT'])
def update_user_profile_api(request, user_id):
        user = User.objects.get(id=user_id)
        serializer = UserSerializer(user,data=request.data,partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Profile Updated Successfully!"}, status=200)
        return Response(serializer.errors,status=400)


@api_view(['POST'])
def change_password_api(request, user_id):
    try:
        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')
        user = User.objects.get(id=user_id)
        if not check_password(current_password, user.password):
            return Response({"message": "Current password is incorrect"}, status=400)
        user.password = make_password(new_password)
        user.save()
        return Response({"message": "Password changed successfully!"}, status=200)
        
    except User.DoesNotExist:
        return Response({"message": "User not found"}, status=404)
    except Exception as e:
        return Response({"message": str(e)}, status=500)
    
@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def not_confirmed_orders_api(request):
    orders = OrderAddress.objects.filter(order_final_status__isnull=True).order_by('-order_time')
    serializers = OrderSummarySerializer(orders, many=True)
    return Response(serializers.data)

@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def confirmed_orders_api(request):
    orders = OrderAddress.objects.filter(order_final_status="Order Confirmed").order_by('-order_time')
    serializers = OrderSummarySerializer(orders, many=True)
    return Response(serializers.data)


@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def being_prepared_orders_api(request):
    orders = OrderAddress.objects.filter(order_final_status="Order Being Prepared").order_by('-order_time')
    serializers = OrderSummarySerializer(orders, many=True)
    return Response(serializers.data)


@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def food_picked_up_api(request):
    orders = OrderAddress.objects.filter(order_final_status="Order Picked Up").order_by('-order_time')
    serializers = OrderSummarySerializer(orders, many=True)
    return Response(serializers.data)


@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def food_delivered_api(request):
    orders = OrderAddress.objects.filter(order_final_status="Order Delivered").order_by('-order_time')
    serializers = OrderSummarySerializer(orders, many=True)
    return Response(serializers.data)


@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def all_orders_api(request):
    orders = OrderAddress.objects.all().order_by('-order_time')
    serializers = OrderSummarySerializer(orders, many=True)
    return Response(serializers.data)


@api_view(['POST'])
@permission_classes([IsAdminSuperuser])
def order_between_dates_api(request):
    form_date = request.data.get('form_date')
    to_date = request.data.get('to_date')
    status = request.data.get('status')
    orders = OrderAddress.objects.filter(order_time__date__range=[form_date, to_date])
    if status == 'not-confirmed':
        orders = orders.filter(order_final_status__isnull=True)
    elif status != 'all':
        orders = orders.filter(order_final_status=status)
    orders = orders.order_by('-order_time')
    serializers = OrderSummarySerializer(orders, many=True)
    return Response(serializers.data)



@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def view_order_details_api(request, order_number):
    try:
        order_address = OrderAddress.objects.select_related('User').get(order_number=order_number)
        order_food = cart.objects.filter(order_number=order_number).select_related('food')
        tracking = FoodTracking.objects.filter(order_number=order_number).order_by('-status_date')
        
        return Response({
            'order': OrderDetailsSerializer(order_address, context={'request': request}).data,
            'food': OrderFoodSerializer(order_food, many=True, context={'request': request}).data,
            'tracking': FoodTrackingSerializer(tracking, many=True, context={'request': request}).data
        })
    except OrderAddress.DoesNotExist:
        return Response({"message": "Order not found"}, status=404)
    except Exception as e:
        return Response({"message": str(e)}, status=500)



@api_view(['POST'])
@permission_classes([IsAdminSuperuser])
def update_order_status_api(request):
    order_num = request.data.get('order_number') 
    new_status = request.data.get('status')
    remark = request.data.get('remark')

    try:
        address_record = OrderAddress.objects.get(order_number=order_num)
        address_record.order_final_status = new_status
        address_record.save()
        FoodTracking.objects.create(
            User=address_record.User,
            order_number=order_num,  
            status=new_status,
            remark=remark,
            order_cancelled_by_user=False
        )
        notify_order_status_change(order_num, new_status, user=address_record.User)
        return Response({"message": "Status updated successfully!"}, status=200)
    except OrderAddress.DoesNotExist:
        return Response({"error": "Order not found"}, status=404)
    except Exception as e:
        print(f"Error: {e}") 
        return Response({"error": str(e)}, status=500)
    

@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def search_orders_api(request):
    query = request.GET.get('q', '')
    if query:
        orders = OrderAddress.objects.filter(order_number__icontains=query).order_by('-order_time')
    else:
        orders = []
    serializer = OrderSummarySerializer(orders, many=True)
    return Response(serializer.data, status=200) 


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAdminSuperuser])
def category_details_api(request, id):
    try:
        category_obj = category.objects.get(id=id)
    except category.DoesNotExist:
        return Response({'message': 'Category not found'}, status=404)
        
    if request.method == 'GET':
        serializer = CategorySerializer(category_obj)
        return Response(serializer.data, status=200)
        
    elif request.method == 'PUT':
        serializer = CategorySerializer(category_obj, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Category updated successfully'}, status=200)
        return Response(serializer.errors, status=400)
        
    elif request.method == 'DELETE':
        try:
            category_obj.delete()
            return Response({'message': 'Category deleted successfully'}, status=200)
        except Exception as e:
            return Response({'message': f'Database deletion blocked: {str(e)}'}, status=500)
        


@api_view([ 'DELETE'])
@permission_classes([IsAdminSuperuser])
def delete_food_api(request, id):
    try:
        food_obj= food.objects.get(id=id)
        food_obj.delete()
        return Response({'message': 'Food item deleted successfully'}, status=200)
    except food.DoesNotExist:
        return Response({'message': 'Food item not found'}, status=404)



@api_view(['GET', 'PUT'])
@parser_classes([MultiPartParser, FormParser])
@permission_classes([IsAdminSuperuser])
def edit_food_api(request, id):
    try:
        food_obj = food.objects.get(id=id)
    except food.DoesNotExist:
        return Response({'message': 'Food item not found'}, status=404)
        
    if request.method == 'GET':
        serializer = FoodSerializer(food_obj)
        return Response(serializer.data, status=200)
        
    elif request.method == 'PUT':
        data = request.data.copy()
        if 'image' not in request.FILES:
            data['image'] = food_obj.image
            if 'is_available'  in data :
                data['is_available'] = data['is_available'].lower() == 'true'
        serializer = FoodSerializer(food_obj, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Food item   updated successfully'}, status=200)
        return Response(serializer.errors, status=400)
        
@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def list_users_api(request):
    users = User.objects.all().order_by('-reg_date')
    serializer = UserDetailSerializer(users, many=True)
    return Response(serializer.data, status=200)

@api_view(['DELETE'])
@permission_classes([IsAdminSuperuser])
def delete_user_api(request, id):
    try:
        user_obj = User.objects.get(id=id)
    except User.DoesNotExist:
        return Response({'message': 'User not found'}, status=404)
        
    try:
        user_obj.delete()
        return Response({'message': 'User deleted successfully'}, status=200)
    except Exception as e:
        # Handles instances where database deletion fails due to active order histories
        return Response({'message': f'Database deletion blocked: {str(e)}'}, status=500)



@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def dashboard_metrics_api(request):
    """
    Unified High-Performance Analytical View for the Admin Dashboard.
    Provides complete state metrics and pure-CSS rendering chart tracking data.
    """
    now = timezone.now()
    
    # ------------------ Date Ranges ------------------
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = today_start - timedelta(days=7)
    month_start = today_start - timedelta(days=30)
    year_start = today_start - timedelta(days=365)

    # ------------------ Core Database Counts ------------------
    total_users = User.objects.count()
    total_categories = category.objects.count()
    total_food_items = food.objects.count()
    reviews_count = Review.objects.count()
    wishlists_count = Wishlist.objects.count()

    # ------------------ Order Status Lifecycle Counts ------------------
    total_orders = OrderAddress.objects.count()
    new_orders = OrderAddress.objects.filter(Q(order_final_status__isnull=True) | Q(order_final_status="Pending")).count()
    confirmed_orders = OrderAddress.objects.filter(order_final_status="Order Confirmed").count()
    prepared_orders = OrderAddress.objects.filter(order_final_status="Order Being Prepared").count()
    delivered_orders = OrderAddress.objects.filter(order_final_status="Order Delivered").count()
    cancelled_orders = OrderAddress.objects.filter(order_final_status="Order Cancelled").count()

    # ------------------ Time-Based Order Trends ------------------
    today_orders = OrderAddress.objects.filter(order_time__gte=today_start).count()
    week_orders = OrderAddress.objects.filter(order_time__gte=week_start).count()
    month_orders = OrderAddress.objects.filter(order_time__gte=month_start).count()

    # ------------------ Database-Level Revenue Aggregations ------------------
    def calculate_revenue_optimized(queryset):
        aggregation = queryset.aggregate(
            revenue=Sum(F('quantity') * F('food__price'))
        )
        return aggregation['revenue'] or 0.0

    placed_cart_items = cart.objects.filter(is_order_placed=True)

    total_revenue = calculate_revenue_optimized(placed_cart_items)
    today_revenue = calculate_revenue_optimized(placed_cart_items.filter(added_on__gte=today_start))
    week_revenue = calculate_revenue_optimized(placed_cart_items.filter(added_on__gte=week_start))
    month_revenue = calculate_revenue_optimized(placed_cart_items.filter(added_on__gte=month_start))
    year_revenue = calculate_revenue_optimized(placed_cart_items.filter(added_on__gte=year_start))

    # ------------------ Dynamic Chart Queries ------------------
    # 1. Dynamic Monthly Sales Analytics (Last 6 Months)
    six_months_ago = today_start - timedelta(days=180)
    
    monthly_sales_query = (
        cart.objects.filter(is_order_placed=True, added_on__gte=six_months_ago)
        .annotate(month_truncated=TruncMonth('added_on'))
        .values('month_truncated')
        .annotate(calculated_sales=Sum(F('quantity') * F('food__price')))
        .order_by('month_truncated')
    )
    
    monthlySalesData = []
    for item in monthly_sales_query:
        if item['month_truncated']:
            monthlySalesData.append({
                'month': item['month_truncated'].strftime('%b'),
                'sales': float(item['calculated_sales'] or 0.0)
            })

    # 2. Dynamic Top 5 Selling Products Leaderboard
    top_products_query = (
        cart.objects.filter(is_order_placed=True)
        .values('food__item_name')
        .annotate(value=Sum('quantity'))
        .order_by('-value')[:5]
    )
    topProductsData = [{'name': x['food__item_name'], 'value': x['value'] or 0} for x in top_products_query]

    # 3. Dynamic Weekly New Users Registration Trend (Last 7 Days)
    date_field = 'reg_date' if hasattr(User, 'reg_date') else 'date_joined'
    user_filter = {f"{date_field}__gte": week_start}
    
    weekly_users_trend = (
        User.objects.filter(**user_filter)
        .annotate(day_truncated=TruncDay(date_field))
        .values('day_truncated')
        .annotate(new_users_count=Count('id'))
        .order_by('day_truncated')
    )
    
    weeklyUsersData = []
    for x in weekly_users_trend:
        if x['day_truncated']:
            weeklyUsersData.append({
                'day': x['day_truncated'].strftime('%a'), 
                'newUsers': x['new_users_count']
            })

    # ------------------ Unified State Response Payload ------------------
    return Response({
        'metrics': {
            'totalOrders': total_orders,
            'totalRevenue': float(total_revenue),
            'totalUsers': total_users,
            'totalCategories': total_categories,
            'totalFoodItems': total_food_items,
            'newOrders': new_orders,
            'confirmedOrders': confirmed_orders,
            'preparedOrders': prepared_orders,
            'deliveredOrders': delivered_orders,
            'cancelledOrders': cancelled_orders,
            'today_Revenue': float(today_revenue),
            'week_Revenue': float(week_revenue),
            'month_Revenue': float(month_revenue),
            'year_Revenue': float(year_revenue),
            'today_Orders': today_orders,
            'week_Orders': week_orders,
            'month_Orders': month_orders,
            'reviews': reviews_count,
            'wishlists': wishlists_count,
        },
        'charts': {
            'monthlySales': monthlySalesData if monthlySalesData else [{'month': now.strftime('%b'), 'sales': float(month_revenue)}],
            'topProducts': topProductsData if topProductsData else [{'name': 'No Orders Yet', 'value': 0}],
            'weeklyUsers': weeklyUsersData if weeklyUsersData else [{'day': now.strftime('%a'), 'newUsers': 0}],
        }
    }, status=200)


@api_view(['POST'])
def add_Wishlist_api(request):
    user_id = request.data.get('user_id')
    food_id = request.data.get('food_id')
    obj, created = Wishlist.objects.get_or_create(User_id=user_id, food_id=food_id)
    if created:
            return Response({'message': 'Added to wishlist'}, status=201)
    else:
        return Response({'message': 'Already in wishlist'}, status=200)



@api_view(['POST'])
def remove_Wishlist_api(request):
    user_id = request.data.get('user_id')
    food_id = request.data.get('food_id')
    try:
        Wishlist.objects.get(User_id=user_id, food_id=food_id).delete()

        return Response({'message': 'Removed from wishlist'}, status=200)
    except Wishlist.DoesNotExist:
        return Response({'message': 'Item not in wishlist'}, status=404)
    else:
        return Response({'message': 'Already in wishlist'}, status=200)
    

from.serializers import WishlistSerializer  
@api_view(['GET'])
def get_Wishlist_api(request, user_id):
     wishlist_items = Wishlist.objects.filter(User_id=user_id)
     serializer = WishlistSerializer(wishlist_items, many=True)      
     return Response(serializer.data, status=200)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_order_tracking_api(request, order_number):
    try:
        # Fetch tracking logs sorted chronologically from oldest to newest
        tracking_logs = FoodTracking.objects.filter(order_number=order_number).order_by('status_date')
        
        if not tracking_logs.exists():
            return Response({'message': 'No tracking information found for this order number.'}, status=status.HTTP_404_NOT_FOUND)
            
        data = []
        for log in tracking_logs:
            raw_status = log.status.lower().strip()
            
            # Normalization mapping to ensure direct pairing with frontend milestone keys
            clean_status = raw_status
            if "confirm" in raw_status:
                clean_status = "confirmed"
            elif "prepar" in raw_status:
                clean_status = "prepared"
            # FIX: Added "pick" and "up" conditions to catch "order picked up" or "picked up"
            elif "pickup" in raw_status or "out for" in raw_status or ("pick" in raw_status and "up" in raw_status):
                clean_status = "pickup"
            elif "deliver" in raw_status:
                clean_status = "delivered"
            elif "cancel" in raw_status:
                clean_status = "cancelled"

            data.append({
                'id': log.id,
                'status': clean_status,
                'remark': log.remark if hasattr(log, 'remark') and log.remark else 'Status updated',
                'status_date': log.status_date.strftime('%d/%m/%Y, %I:%M:%S %p'),
                'cancelled': getattr(log, 'order_cancelled_by_user', False)
            })
            
        return Response(data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
 

@api_view(['GET', 'POST'])
@permission_classes([IsAdminOrCustomerCancellation])
def order_cancelled_api(request):
    if request.method == 'GET':
        orders = OrderAddress.objects.filter(
            order_final_status="Order Cancelled"
        ).order_by('-order_time')
        return Response(OrderSummarySerializer(orders, many=True).data)

    return cancel_customer_order(request)


def cancel_customer_order(request):
    try:
        order_number = request.data.get('order_number') or request.data.get('orderNumber')
        remark = request.data.get('remark', 'Cancelled by customer.')

        if not order_number:
            return Response({'message': 'Order number is required.'}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Locate the master order placement record row
        try:
            order_address = OrderAddress.objects.get(order_number=order_number)
        except OrderAddress.DoesNotExist:
            return Response({'message': 'Order record not found.'}, status=status.HTTP_404_NOT_FOUND)

        # 2. Safety Check: Prevent cancellation if the kitchen already cooked it
        current_status = getattr(order_address, 'order_final_status', '')
        if current_status:
            current_status = str(current_status).lower().strip()
            if any(keyword in current_status for keyword in ['prepared', 'pickup', 'delivered', 'cancel', 'picked up']):
                return Response(
                    {'message': f'Cannot cancel. Order is already {order_address.order_final_status}.'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

        # 3. Update the order final status field
        order_address.order_final_status = 'cancelled'
        order_address.save()

        # 4. Extract the user from the order_address to fulfill the NOT NULL constraint
        # We try to grab the relationship dynamically based on how your model handles casing
        user_instance = getattr(order_address, 'User', None) or getattr(order_address, 'user', None)
        user_id_val = getattr(order_address, 'User_id', None) or getattr(order_address, 'user_id', None)

        # 5. Inject update event tracking history milestone row entry
        tracking_kwargs = {
            'order_number': order_number,
            'status': 'cancelled',
            'remark': remark,
            'order_cancelled_by_user': True
        }

        # Dynamically attach the user parameter depending on your model field naming structure
        if hasattr(FoodTracking, 'User'):
            tracking_kwargs['User'] = user_instance
        elif hasattr(FoodTracking, 'user'):
            tracking_kwargs['user'] = user_instance
        else:
            # If relationship properties are ambiguous, map the raw column attribute field directly
            if user_id_val is not None:
                tracking_kwargs['User_id'] = user_id_val

        # Create tracking record safely
        FoodTracking.objects.create(**tracking_kwargs)

        return Response({'message': 'Order cancelled successfully.'}, status=status.HTTP_200_OK)

    except Exception as e:
        print("--- CRITICAL BACKEND ERROR ---")
        traceback.print_exc() 
        print("-------------------------------")
        return Response({'message': f"Internal Server Error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    

@api_view(['GET'])
@permission_classes([AllowAny])
def get_food_reviews_api(request, food_id):
    try:
        # फ़ूड आईडी के आधार पर फ़िल्टर करें (नवीनतम पहले)
        reviews_list = Review.objects.filter(food_id=food_id).order_by('-id')
        
        serialized_reviews = []
        for rev in reviews_list:
            # आपके models.py में User फॉरेन की है, इसलिए rev.User का उपयोग होगा
            serialized_reviews.append({
                "id": rev.id,
                "user_id": rev.User.id,
                "user_name": f"{rev.User.first_name} {rev.User.last_name}".strip() or rev.User.email,
                "rating": rev.rating,
                "comment": rev.comment,
                "created_at": rev.created_at.isoformat() if rev.created_at else ""
            })
            
        return Response(serialized_reviews, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'message': f"Error fetching reviews: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# B. नया रिव्यू जोड़ने के लिए (POST)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([ReviewWriteThrottle])
def add_review_api(request, food_id):
    try:
        user_id = request.data.get('user_id') or request.data.get('userId')
        rating = request.data.get('rating')
        comment = request.data.get('comment', '')

        if not user_id:
            return Response({'message': 'User authentication identifier is missing.'}, status=status.HTTP_401_UNAUTHORIZED)
        
        if not rating or int(rating) < 1 or int(rating) > 5:
            return Response({'message': 'Please provide a valid rating between 1 and 5.'}, status=status.HTTP_400_BAD_REQUEST)

        # आपके models.py के केसिंग के अनुसार ऑब्जेक्ट्स निकालें
        user_obj = get_object_or_404(User, id=user_id)
        food_obj = get_object_or_404(food, id=food_id) # lowercase 'food'

        # डेटाबेस में बिल्कुल सटीक कॉलम कीज़ के साथ सेव करें
        Review.objects.create(
            User=user_obj,  # uppercase 'User'
            food=food_obj,  # lowercase 'food'
            rating=int(rating),
            comment=str(comment).strip()
        )

        return Response({'message': 'Review submitted successfully!'}, status=status.HTTP_201_CREATED)

    except Exception as e:
        print("--- CRITICAL ERROR ON REVIEW ADDITION ---")
        traceback.print_exc()
        return Response({'message': f"Database Server Error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# C. रिव्यू एडिट/अपडेट करने के लिए (PUT)
@api_view(['PUT'])
@permission_classes([AllowAny])
def edit_review_api(request, review_id):
    try:
        review_obj = get_object_or_404(Review, id=review_id)
        
        rating = request.data.get('rating')
        comment = request.data.get('comment')

        if not rating or int(rating) < 1 or int(rating) > 5:
            return Response({'message': 'Please select a valid rating between 1 and 5.'}, status=status.HTTP_400_BAD_REQUEST)

        review_obj.rating = int(rating)
        review_obj.comment = str(comment).strip()
        review_obj.save()

        return Response({'message': 'Review updated successfully.'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'message': f"Error updating review: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# D. रिव्यू डिलीट करने के लिए (DELETE)
@api_view(['DELETE'])
@permission_classes([AllowAny])
def delete_review_api(request, review_id):
    try:
        review_obj = get_object_or_404(Review, id=review_id)
        review_obj.delete()
        return Response({'message': 'Review deleted successfully.'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'message': f"Error deleting review: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['GET'])
@permission_classes([AllowAny])
def food_rating_summary_api(request, food_id):
    """
    सटीक फ्लोट एवरेज (जैसे 2.5, 4.2) की गणना करने के लिए टाइपकास्टेड रेटिंग समरी एपीआई।
    """
    try:
        reviews_queryset = Review.objects.filter(food_id=food_id)
        total_reviews = reviews_queryset.count()

        # 🛠️ FIX: इंटीजर रेटिंग को FloatField में कास्ट करें ताकि डेटाबेस हाफ-वैल्यूज (2.5) को न काटे
        avg_aggregate = reviews_queryset.aggregate(
            average=Avg(Cast('rating', FloatField()))
        )
        average_rating = avg_aggregate.get('average') or 0.0

        # स्टार्स ग्रुप बाई काउंट (1 से 5 स्टार तक)
        summary_query = (
            reviews_queryset.values('rating')
            .annotate(star_count=Count('id'))
            .order_by('-rating')
        )

        star_breakdown = {str(stars): 0 for stars in range(1, 6)}
        for entry in summary_query:
            star_val = str(entry.get('rating'))
            if star_val in star_breakdown:
                star_breakdown[star_val] = entry.get('star_count')

        payload_data = {
            "average": round(float(average_rating), 1),  # अब यह सटीक 2.5 या 3.5 भेजेगा
            "total_reviews": total_reviews,
            "breakdown": star_breakdown
        }
        return Response(payload_data, status=status.HTTP_200_OK)

    except Exception as e:
        traceback.print_exc()
        return Response(
            {"message": f"Server error inside summaries: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    

@api_view(['GET'])
@permission_classes([IsAdminSuperuser])
def list_all_reviews_api(request):
    """
    Fetches all compiled reviews across all menu options from the database,
    ordered chronologically by latest entries first, with optimized foreign key joins.
    """
    try:
        # Use select_related to query parent user and food instances to optimize execution paths
        all_reviews = Review.objects.select_related('User', 'food').all().order_by('-created_at')
        
        serialized_data = []
        for rev in all_reviews:
            serialized_data.append({
                "id": rev.id,
                "food_id": rev.food.id,
                "food_name": rev.food.item_name,
                "user_id": rev.User.id,
                "user_name": f"{rev.User.first_name} {rev.User.last_name}".strip() or rev.User.email,
                "rating": rev.rating,
                "comment": rev.comment,
                "created_at": rev.created_at.strftime('%d/%m/%Y, %I:%M %p') if rev.created_at else ""
            })
            
        return Response(serialized_data, status=status.HTTP_200_OK)
    except Exception as e:
        print("--- DATABASE EXCEPTION FETCHING ALL REVIEWS ---")
        traceback.print_exc()
        return Response({"message": f"Server error aggregating feedback items: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([IsAdminSuperuser])
def admin_delete_review_api(request, review_id):
    """
    Enables admin users to directly delete an inappropriate comment record
    from the global database history mapped by primary key indices.
    """
    try:
        review_instance = Review.objects.get(id=review_id)
        review_instance.delete()
        return Response({"message": "Review deleted successfully."}, status=status.HTTP_200_OK)
    except Review.DoesNotExist:
        return Response({"message": "Target review item was not found in the server record context."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"message": f"Deletion execution failure: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)





from rest_framework.views import APIView
from rest_framework.response import Response
from .models import food, category



class ChatbotView(APIView):
    def post(self, request):
        message = request.data.get("message", "")
        if not isinstance(message, str) or not message.strip():
            return Response(
                {"reply": "Please type a question and I'll be happy to help."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        message = message.strip().lower()

        if any(term in message for term in (
            "opening hours",
            "opening time",
            "opening times",
            "business hours",
            "what time",
            "when do you open",
            "when are you open",
            "when you are open",
            "are you open",
            "open today",
            "hours",
        )):
            return Response({
                "reply": (
                    "Nyaboke's Kitchen is open every day, Monday to Sunday, "
                    "from 8:00 AM to 10:00 PM. What would you like to know "
                    "about our menu or services?"
                ),
            })

        if any(term in message for term in ("contact", "phone", "email", "address", "location")):
            return Response({
                "reply": (
                    "For contact details and enquiries, please use the "
                    "Contact Us page and send our team a message."
                ),
                "redirect": "contact",
            })

        if any(term in message for term in ("catering", "event", "wedding", "party")):
            return Response({
                "reply": (
                    "Nyaboke's Kitchen offers catering for weddings, parties, "
                    "meetings and family gatherings. Contact us with your date, "
                    "guest count and preferences for a custom quote."
                ),
                "redirect": "contact",
            })

        if any(term in message for term in ("meal plan", "subscription", "weekly", "monthly")):
            return Response({
                "reply": (
                    "We offer daily, weekly and monthly meal plans, including "
                    "office and family packages. Contact us to discuss a plan "
                    "that suits you."
                ),
                "redirect": "contact",
            })

        if any(term in message for term in ("delivery", "deliver", "pickup", "takeaway")):
            return Response({
                "reply": (
                    "We offer home and office delivery, as well as takeaway "
                    "and pickup. Available delivery areas and fees are shown "
                    "at checkout. You can also track an order from the Track "
                    "Order page."
                ),
                "redirect": "track" if "track" in message else "menu",
            })

        if any(term in message for term in ("payment", "pay", "m-pesa", "mpesa")):
            return Response({
                "reply": (
                    "You can pay securely with M-PESA during checkout. Add "
                    "your meals to the cart, enter your delivery details and "
                    "follow the payment prompt on your phone."
                ),
                "redirect": "menu",
            })

        if any(term in message for term in ("menu", "food", "dish", "meal")):
            reply = (
                "🍽️ Welcome to Nyaboke's Kitchen! Here are some of our "
                "available meals:\n\n"
            )
            categories = category.objects.all()[:3]
            for meal_category in categories:
                reply += f"⭐ {meal_category.category_name}\n"
                items = food.objects.filter(
                    category=meal_category,
                    is_available=True,
                )[:3]
                for item in items:
                    reply += f"• {item.item_name} - KSh {item.price}\n"
                reply += "\n"

            if not categories:
                reply += "Browse our current dishes and prices in the full menu."
            else:
                reply += "Browse the full menu to see all dishes and current prices."

            return Response({"reply": reply, "redirect": "menu"})

        if "cart" in message:
            return Response({
                "reply": (
                    "🛒 Your cart contains the meals you've selected. "
                    "You can update quantities or continue to checkout."
                ),
                "redirect": "cart",
            })

        if "wishlist" in message or "favorite" in message or "favourite" in message:
            return Response({
                "reply": "❤️ Your wishlist keeps your favourite meals in one place.",
                "redirect": "wishlist",
            })

        if "track" in message or "status" in message:
            return Response({
                "reply": (
                    "🚚 Open Track Order to check your order's preparation, "
                    "pickup and delivery status."
                ),
                "redirect": "track",
            })

        if "order" in message:
            return Response({
                "reply": "📦 View your current and previous orders here.",
                "redirect": "orders",
            })

        return Response({
            "reply": (
                "👋 Nyaboke's Kitchen serves fresh, home-style Kenyan meals. "
                "We offer online ordering, home and office delivery, takeaway "
                "and pickup, event catering, and meal plans. We're open daily "
                "from 8:00 AM to 10:00 PM. Ask me about our menu, delivery, "
                "payments, catering or meal plans."
            ),
            "redirect": "menu",
        })

# ---------------- Contact Us ----------------
class ContactMessageThrottle(AnonRateThrottle):
    scope = 'contact'

    def get_rate(self):
        return '5/hour'


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([ContactMessageThrottle])
def contact_message_api(request):
    serializer = ContactMessageSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {
                'error': 'Please check the contact form fields.',
                'details': serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer.save()
    return Response(
        {
            'message': (
                'Your message has been sent successfully. '
                'We will get back to you soon!'
            )
        },
        status=status.HTTP_201_CREATED,
    )
