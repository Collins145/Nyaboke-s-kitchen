from django.urls import path
from .views import (
    mpesa_checkout_api,
    stk_push_api,
    mpesa_callback_api,
    transaction_status_api,
)

urlpatterns = [
    path('checkout/', mpesa_checkout_api),
    path('stk-push/', stk_push_api),                          # send prompt to phone
    path('callback/', mpesa_callback_api),                    # Safaricom posts result here
    path('status/<str:checkout_request_id>/', transaction_status_api),  # frontend polls
]
