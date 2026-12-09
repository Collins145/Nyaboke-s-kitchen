from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase

from foodordering.models import OrderAddress, User, cart, category, food
from .daraja import MpesaError
from .models import MpesaTransaction


class MpesaCheckoutTests(TestCase):
    def setUp(self):
        self.user = User.objects.create(
            first_name='Test',
            last_name='Customer',
            email='test-customer@example.com',
            mobile_number='0711111111',
            password='unused',
        )
        self.category = category.objects.create(category_name='Test meals')
        self.meal = food.objects.create(
            item_name='Test meal',
            category=self.category,
            price=Decimal('250.00'),
            description='Test meal',
            quantity='1 plate',
            image='food_images/test-meal.jpg',
        )
        self.cart_item = cart.objects.create(
            item_name='Test meal',
            User=self.user,
            food=self.meal,
            quantity=2,
        )

    def start_checkout(self):
        return self.client.post(
            '/api/mpesa/checkout/',
            {
                'userID': self.user.id,
                'address': 'Nairobi',
                'phone_number': '0712345678',
            },
            content_type='application/json',
        )

    @patch('mpesa.views.stk_push')
    def test_successful_push_creates_order_and_reserves_cart(self, stk_push):
        stk_push.return_value = {
            'merchant_request_id': 'merchant-1',
            'checkout_request_id': 'checkout-1',
            'customer_message': 'Check your phone',
        }

        response = self.start_checkout()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['checkout_request_id'], 'checkout-1')
        stk_push.assert_called_once_with(
            '0712345678',
            Decimal('500.00'),
            response.json()['order_no'],
        )
        self.cart_item.refresh_from_db()
        self.assertTrue(self.cart_item.is_order_placed)
        self.assertEqual(self.cart_item.order_number, response.json()['order_no'])
        self.assertEqual(
            MpesaTransaction.objects.get(checkout_request_id='checkout-1').amount,
            Decimal('500.00'),
        )

    @patch('mpesa.views.stk_push', side_effect=MpesaError('M-PESA is not configured'))
    def test_failed_push_keeps_cart_available_for_retry(self, stk_push):
        response = self.start_checkout()

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['message'], 'M-PESA is not configured')
        self.cart_item.refresh_from_db()
        self.assertFalse(self.cart_item.is_order_placed)
        self.assertIsNone(self.cart_item.order_number)
        self.assertFalse(OrderAddress.objects.exists())
        self.assertFalse(MpesaTransaction.objects.exists())
