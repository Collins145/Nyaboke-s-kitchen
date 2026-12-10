"""Email/SMS notifications for orders.

Never raises — failures are logged and swallowed so they can't break checkout
or status updates.
"""
import logging
import traceback

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


def _order_items_summary(order_number):
    from .models import cart
    items = cart.objects.filter(order_number=order_number, is_order_placed=True).select_related('food')
    lines = []
    total = 0
    for item in items:
        line_total = item.food.price * item.quantity
        total += line_total
        lines.append(f"  - {item.food.item_name} x{item.quantity} = KSh {line_total}")
    return "\n".join(lines), total


def _order_total(order_number, items_total):
    from .models import OrderAddress
    order = OrderAddress.objects.filter(order_number=order_number).first()
    extra = (order.delivery_fee or 0) - (order.discount_amount or 0) if order else 0
    return items_total + extra


def send_customer_email(subject, message, recipient):
    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [recipient], fail_silently=True)
    except Exception:
        logger.warning("Order email to %s failed:\n%s", recipient, traceback.format_exc())


def send_admin_email(subject, message):
    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [settings.ADMIN_EMAIL], fail_silently=True)
    except Exception:
        logger.warning("Admin notification email failed:\n%s", traceback.format_exc())


def send_customer_sms(phone, message):
    """No SMS gateway configured yet — logged so wiring one up later is trivial."""
    logger.info("SMS to %s: %s", phone, message)


def notify_new_order(order_number, user=None):
    """Called right after an order is placed: email the customer + the kitchen."""
    try:
        from .models import OrderAddress
        if user is None:
            order = OrderAddress.objects.filter(order_number=order_number).select_related('User').first()
            user = order.User if order else None

        items_summary, items_total = _order_items_summary(order_number)
        grand_total = _order_total(order_number, items_total)

        if user:
            send_customer_email(
                subject=f"Nyaboke's Kitchen — Order {order_number} received",
                message=(
                    f"Hi {user.first_name},\n\n"
                    f"Thanks for your order! Here's what we received:\n\n{items_summary}\n\n"
                    f"Grand total: KSh {grand_total}\n\n"
                    f"Track it any time with order number {order_number}.\n\n"
                    f"— Nyaboke's Kitchen"
                ),
                recipient=user.email,
            )
            send_customer_sms(user.mobile_number, f"Nyaboke's Kitchen: Order {order_number} received. Total KSh {grand_total}. Track it on our site.")

        send_admin_email(
            subject=f"New order {order_number} — KSh {grand_total}",
            message=(
                f"New order placed on the website.\n\n"
                f"Order number: {order_number}\n"
                f"Customer: {user}\n"
                f"Phone: {getattr(user, 'mobile_number', '')}\n"
                f"Email: {getattr(user, 'email', '')}\n\n"
                f"Items:\n{items_summary}\n\n"
                f"Grand total: KSh {grand_total}\n"
            ),
        )
    except Exception:
        logger.warning("notify_new_order failed:\n%s", traceback.format_exc())


STATUS_LABELS = {
    "Order Confirmed": "Your order has been confirmed",
    "Order Being Prepared": "Our kitchen is now preparing your food",
    "Order Picked Up": "Your food is on its way",
    "Order Delivered": "Your food has been delivered — enjoy!",
    "Order Cancelled": "Your order was cancelled",
}


def notify_order_status_change(order_number, new_status, user=None):
    """Called on every admin status update."""
    try:
        from .models import OrderAddress
        if user is None:
            order = OrderAddress.objects.filter(order_number=order_number).select_related('User').first()
            user = order.User if order else None
        if not user:
            return

        label = STATUS_LABELS.get(new_status, f"Status updated: {new_status}")
        send_customer_email(
            subject=f"Nyaboke's Kitchen — Order {order_number} update",
            message=(
                f"Hi {user.first_name},\n\n"
                f"Update for order {order_number}: {label}.\n\n"
                f"— Nyaboke's Kitchen"
            ),
            recipient=user.email,
        )
        send_customer_sms(user.mobile_number, f"Nyaboke's Kitchen, order {order_number}: {label}.")
    except Exception:
        logger.warning("notify_order_status_change failed:\n%s", traceback.format_exc())
