from urllib.parse import parse_qs, urlparse
from unittest.mock import patch

from django.test import TestCase
from django.contrib.auth.models import User
from django.contrib.auth.hashers import check_password, make_password
from django.test import override_settings
from .models import ContactMessage, OrderAddress, User as Customer, cart, category, food


class CategoryDeleteApiTests(TestCase):
    def setUp(self):
        admin = User.objects.create_superuser(
            username='test-admin',
            email='admin@example.com',
            password='test-password',
        )
        self.client.force_login(admin)

    def test_delete_category_endpoint_removes_the_category(self):
        category_obj = category.objects.create(category_name='Test Category')

        response = self.client.delete(f'/api/category/{category_obj.id}/')

        self.assertEqual(response.status_code, 200)
        self.assertFalse(category.objects.filter(id=category_obj.id).exists())


class AdminAuthorizationTests(TestCase):
    def setUp(self):
        from django.core.cache import cache

        cache.clear()

    def test_anonymous_users_cannot_access_admin_endpoints(self):
        metrics_response = self.client.get('/api/dashboard-metrics/')
        category_response = self.client.post(
            '/api/add-category/',
            {'category_name': 'Restricted'},
            content_type='application/json',
        )

        self.assertEqual(metrics_response.status_code, 403)
        self.assertEqual(category_response.status_code, 403)
        self.assertFalse(category.objects.filter(category_name='Restricted').exists())

    def test_non_superusers_cannot_access_admin_endpoints(self):
        staff_user = User.objects.create_user(
            username='staff-user',
            password='test-password',
            is_staff=True,
        )
        self.client.force_login(staff_user)

        response = self.client.get('/api/dashboard-metrics/')

        self.assertEqual(response.status_code, 403)

    def test_superuser_can_access_admin_session_and_dashboard(self):
        admin = User.objects.create_superuser(
            username='test-admin',
            email='admin@example.com',
            password='test-password',
        )
        self.client.force_login(admin)

        session_response = self.client.get('/api/admin-session/')
        metrics_response = self.client.get('/api/dashboard-metrics/')

        self.assertEqual(session_response.status_code, 200)
        self.assertEqual(session_response.json()['username'], 'test-admin')
        self.assertEqual(metrics_response.status_code, 200)

    def test_admin_login_requires_csrf_and_sets_a_session(self):
        from django.test import Client

        admin = User.objects.create_superuser(
            username='test-admin',
            email='admin@example.com',
            password='test-password',
        )
        client = Client(enforce_csrf_checks=True)
        csrf_required_response = client.post(
            '/api/admin-login/',
            {'username': admin.username, 'password': 'test-password'},
            content_type='application/json',
        )
        csrf_response = client.get('/api/admin-csrf/')

        login_response = client.post(
            '/api/admin-login/',
            {'username': admin.username, 'password': 'test-password'},
            content_type='application/json',
            HTTP_X_CSRFTOKEN=csrf_response.cookies['csrftoken'].value,
        )

        self.assertEqual(csrf_required_response.status_code, 403)
        self.assertEqual(login_response.status_code, 200)
        self.assertNotIn('password', login_response.json())
        self.assertEqual(client.get('/api/admin-session/').status_code, 200)

    def test_admin_login_limits_repeated_attempts(self):
        for _ in range(5):
            self.client.post(
                '/api/admin-login/',
                {'username': 'unknown-admin', 'password': 'wrong-password'},
                content_type='application/json',
            )

        response = self.client.post(
            '/api/admin-login/',
            {'username': 'unknown-admin', 'password': 'wrong-password'},
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 429)


class AddToCartApiTests(TestCase):
    def setUp(self):
        category_obj = category.objects.create(category_name='Test Meals')
        self.food = food.objects.create(
            item_name='Test Meal',
            category=category_obj,
            price='12.00',
            description='',
            image='food_images/kenyan_1.jpg',
            quantity='1 plate',
        )

    def test_missing_local_user_gets_actionable_authentication_error(self):
        response = self.client.post(
            '/api/cart/add/',
            {'userID': 999999, 'foodID': self.food.id},
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 401)
        self.assertIn('register on this server', response.json()['message'])
        self.assertFalse(cart.objects.exists())

    def test_existing_local_user_can_add_meal_to_cart(self):
        customer = Customer.objects.create(
            first_name='Test',
            last_name='Customer',
            email='customer@example.com',
            mobile_number='0712345678',
            password='hashed-test-password',
        )

        response = self.client.post(
            '/api/cart/add/',
            {'userID': customer.id, 'foodID': self.food.id},
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(
            cart.objects.filter(
                User=customer,
                food=self.food,
                is_order_placed=False,
                quantity=1,
            ).exists()
        )


class CategoryImageApiTests(TestCase):
    def setUp(self):
        classics = category.objects.create(
            id=1,
            category_name='Kenyan Classics',
        )
        food.objects.create(
            id=3,
            item_name='Beef Pilau',
            category=classics,
            price='12.00',
            description='',
            image='food_images/kenyan_3.jpg',
            quantity='1 plate',
        )
        grills = category.objects.create(
            id=6,
            category_name='Kenyan Grills & Seafood',
        )
        food.objects.create(
            id=34,
            item_name='Mbuzi Choma',
            category=grills,
            price='12.00',
            description='',
            image='food_images/pexels_36968587.jpg',
            quantity='1 plate',
        )

    def test_category_response_includes_representative_food_image(self):
        response = self.client.get('/api/categories/')

        self.assertEqual(response.status_code, 200)
        classics = next(
            item for item in response.json() if item['id'] == 1
        )
        self.assertEqual(
            classics['image'],
            '/media/food_images/kenyan_3.jpg',
        )

    def test_category_without_foods_returns_no_image(self):
        category_obj = category.objects.create(category_name='Empty Category')

        response = self.client.get('/api/categories/')
        empty_category = next(
            item for item in response.json() if item['id'] == category_obj.id
        )

        self.assertIsNone(empty_category['image'])

    def test_grills_category_uses_its_professional_representative_photo(self):
        response = self.client.get('/api/categories/')

        self.assertEqual(response.status_code, 200)
        grills = next(item for item in response.json() if item['id'] == 6)
        self.assertEqual(
            grills['image'],
            '/media/food_images/pexels_36968587.jpg',
        )


class ContactMessageApiTests(TestCase):
    def setUp(self):
        from django.core.cache import cache

        cache.clear()
        self.payload = {
            'name': 'Test Customer',
            'email': 'customer@example.com',
            'subject': 'Question about an order',
            'message': 'Please let me know the status of my order.',
        }

    def test_valid_contact_message_is_saved(self):
        response = self.client.post(
            '/api/contact/',
            self.payload,
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 1)
        self.assertEqual(
            ContactMessage.objects.get().email,
            self.payload['email'],
        )

    def test_invalid_contact_message_is_rejected(self):
        invalid_payload = {**self.payload, 'email': 'not-an-email'}

        response = self.client.post(
            '/api/contact/',
            invalid_payload,
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_contact_endpoint_rate_limits_anonymous_submissions(self):
        for _ in range(5):
            self.client.post(
                '/api/contact/',
                self.payload,
                content_type='application/json',
            )

        response = self.client.post(
            '/api/contact/',
            self.payload,
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 429)
        self.assertEqual(ContactMessage.objects.count(), 5)


@override_settings(PASSWORD_RESET_URL='https://app.example/reset-password')
class PasswordResetApiTests(TestCase):
    def setUp(self):
        from django.core.cache import cache

        cache.clear()
        self.customer = Customer.objects.create(
            first_name='Test',
            last_name='Customer',
            email='customer@example.com',
            mobile_number='0712345678',
            password=make_password('Old-password-2026!'),
        )

    def post_reset_request(self, email):
        return self.client.post(
            '/api/password-reset/request/',
            {'email': email},
            content_type='application/json',
        )

    def test_reset_request_sends_a_link_and_does_not_disclose_unknown_accounts(self):
        with patch('foodordering.views.send_mail', return_value=1) as send_reset_email:
            known_response = self.post_reset_request('customer@example.com')
            unknown_response = self.post_reset_request('missing@example.com')

        self.assertEqual(known_response.status_code, 200)
        self.assertEqual(unknown_response.status_code, 200)
        self.assertEqual(
            known_response.json()['message'],
            unknown_response.json()['message'],
        )
        send_reset_email.assert_called_once()
        self.assertEqual(
            send_reset_email.call_args.args[3],
            ['customer@example.com'],
        )
        self.assertIn(
            'https://app.example/reset-password?',
            send_reset_email.call_args.args[1],
        )

    def test_reset_changes_password_and_invalidates_the_link(self):
        with patch('foodordering.views.send_mail', return_value=1) as send_reset_email:
            self.post_reset_request('customer@example.com')
        reset_url = next(
            line for line in send_reset_email.call_args.args[1].splitlines()
            if line.startswith('https://app.example/reset-password?')
        )
        query = parse_qs(urlparse(reset_url).query)
        reset_data = {
            'uid': query['uid'][0],
            'token': query['token'][0],
            'new_password': 'Saffron-Mango-2026!',
        }

        weak_password_response = self.client.post(
            '/api/password-reset/confirm/',
            {**reset_data, 'new_password': '123'},
            content_type='application/json',
        )
        reset_response = self.client.post(
            '/api/password-reset/confirm/',
            reset_data,
            content_type='application/json',
        )
        replay_response = self.client.post(
            '/api/password-reset/confirm/',
            reset_data,
            content_type='application/json',
        )

        self.assertEqual(weak_password_response.status_code, 400)
        self.assertEqual(reset_response.status_code, 200)
        self.assertTrue(
            check_password(
                'Saffron-Mango-2026!',
                Customer.objects.get(pk=self.customer.pk).password,
            )
        )
        self.assertEqual(replay_response.status_code, 400)

    @override_settings(
        DEBUG=False,
        PASSWORD_RESET_URL='http://app.example/reset-password',
    )
    def test_production_rejects_an_insecure_reset_url(self):
        with patch('foodordering.views.send_mail', return_value=1) as send_reset_email:
            response = self.post_reset_request('customer@example.com')

        self.assertEqual(response.status_code, 503)
        send_reset_email.assert_not_called()


class ChatbotApiTests(TestCase):
    def post_message(self, message):
        return self.client.post(
            '/api/chatbot/',
            {'message': message},
            content_type='application/json',
        )

    def test_general_inquiry_returns_details_about_nyabokes_kitchen(self):
        response = self.post_message("Tell me about Nyaboke's Kitchen")

        self.assertEqual(response.status_code, 200)
        reply = response.json()['reply']
        self.assertIn("Nyaboke's Kitchen", reply)
        self.assertIn('home-style Kenyan meals', reply)
        self.assertIn('catering', reply)
        self.assertIn('8:00 AM to 10:00 PM', reply)

    def test_catering_inquiry_links_to_contact_page(self):
        response = self.post_message('Do you cater weddings?')

        self.assertEqual(response.status_code, 200)
        self.assertIn('catering', response.json()['reply'].lower())
        self.assertEqual(response.json()['redirect'], 'contact')

    def test_menu_inquiry_uses_nyabokes_brand_and_ksh_prices(self):
        meal_category = category.objects.create(category_name='Kenyan Classics')
        food.objects.create(
            item_name='Ugali and Sukuma',
            category=meal_category,
            price='250.00',
            image='food_images/kenyan_1.jpg',
            quantity='1 plate',
        )

        response = self.post_message('Show me the menu')

        self.assertEqual(response.status_code, 200)
        self.assertIn("Nyaboke's Kitchen", response.json()['reply'])
        self.assertIn('KSh 250.00', response.json()['reply'])
        self.assertNotIn('₹', response.json()['reply'])
        self.assertEqual(response.json()['redirect'], 'menu')

    def test_empty_inquiry_returns_a_validation_message(self):
        response = self.post_message('  ')

        self.assertEqual(response.status_code, 400)
        self.assertIn('Please type a question', response.json()['reply'])

    def test_cart_request_is_not_mistaken_for_opening_hours(self):
        response = self.post_message('Open my cart')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['redirect'], 'cart')


class InvoiceCurrencyTests(TestCase):
    def test_invoice_uses_kenyan_shillings_for_item_prices(self):
        customer = Customer.objects.create(
            first_name='Nia',
            last_name='Test',
            email='nia@example.com',
            mobile_number='0700000000',
            password='test-password',
        )
        meal_category = category.objects.create(category_name='Kenyan Classics')
        meal = food.objects.create(
            item_name='Ugali and Sukuma',
            category=meal_category,
            price='250.00',
            image='food_images/kenyan_1.jpg',
            quantity='1 plate',
        )
        cart.objects.create(
            item_name=meal.item_name,
            User=customer,
            food=meal,
            quantity=1,
            is_order_placed=True,
            order_number='INV-001',
        )
        OrderAddress.objects.create(
            User=customer,
            order_number='INV-001',
            address='Kisumu',
            order_final_status='Delivered',
        )

        response = self.client.get('/api/invoice/INV-001')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'KSh 250.00')
        self.assertNotContains(response, '₹')
