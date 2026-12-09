from django.test import TestCase
from django.contrib.auth.models import User
from .models import ContactMessage, User as Customer, cart, category, food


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
