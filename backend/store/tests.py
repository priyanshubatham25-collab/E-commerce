from django.test import TestCase
from rest_framework.test import APIClient
from django.contrib.auth.models import User

from .models import CartItem, Category, Order, OrderItem, Product


class CartApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        User.objects.create_user(
            username="cart-user",
            password="test-password",
        )
        token_response = self.client.post(
            "/api/token/",
            {"username": "cart-user", "password": "test-password"},
            format="json",
        )
        self.assertEqual(token_response.status_code, 200)
        self.refresh_token = token_response.data["refresh"]
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token_response.data['access']}"
        )

        category = Category.objects.create(name="Books", slug="books")
        self.product = Product.objects.create(
            Category=category,
            name="Example book",
            price="12.50",
        )

    def test_cart_requires_authentication(self):
        response = APIClient().get("/api/cart/")
        self.assertEqual(response.status_code, 401)

    def test_add_to_cart_rejects_an_invalid_product_id(self):
        response = self.client.post(
            "/api/cart/add/",
            {"product_id": "invalid"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_jwt_refresh_returns_a_new_access_token(self):
        response = self.client.post(
            "/api/token/refresh/",
            {"refresh": self.refresh_token},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

    def test_registration_creates_a_user_that_can_log_in(self):
        response = APIClient().post(
            "/api/register/",
            {
                "username": "new-user",
                "email": "new-user@example.com",
                "password": "test-password",
                "password2": "test-password",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)

        response = APIClient().post(
            "/api/token/",
            {"username": "new-user", "password": "test-password"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("refresh", response.data)

    def test_cart_can_be_added_updated_and_removed(self):
        response = self.client.get("/api/cart/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["item"], [])

        response = self.client.post(
            "/api/cart/add/",
            {"product_id": self.product.id},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["cart"]["item"][0]["name"], "Example book")
        self.assertEqual(response.data["cart"]["item"][0]["price"], "12.50")
        item_id = response.data["cart"]["item"][0]["id"]

        response = self.client.post(
            "/api/cart/add/",
            {"product_id": self.product.id},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["cart"]["item"][0]["quantity"], 2)

        response = self.client.post(
            "/api/cart/update/",
            {"item_id": item_id, "quantity": 3},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["quantity"], 3)
        self.assertEqual(CartItem.objects.get(id=item_id).quantity, 3)

        response = self.client.get("/api/cart/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(str(response.data["total"]), "37.50")

        response = self.client.post(
            "/api/cart/remove/",
            {"item_id": item_id},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(CartItem.objects.filter(id=item_id).exists())

    def test_user_cannot_change_another_users_cart_item(self):
        response = self.client.post(
            "/api/cart/add/",
            {"product_id": self.product.id},
            format="json",
        )
        item_id = response.data["cart"]["item"][0]["id"]
        other_user = User.objects.create_user(
            username="other-user",
            password="test-password",
        )
        other_client = APIClient()
        other_client.force_authenticate(user=other_user)

        response = other_client.post(
            "/api/cart/update/",
            {"item_id": item_id, "quantity": 5},
            format="json",
        )
        self.assertEqual(response.status_code, 404)

        response = other_client.post(
            "/api/cart/remove/",
            {"item_id": item_id},
            format="json",
        )
        self.assertEqual(response.status_code, 404)
        self.assertTrue(CartItem.objects.filter(id=item_id).exists())

    def test_checkout_creates_order_and_clears_the_users_cart(self):
        self.client.post(
            "/api/cart/add/",
            {"product_id": self.product.id},
            format="json",
        )

        response = self.client.post(
            "/api/orders/create/",
            {
                "name": "Cart User",
                "address": "123 Test Street",
                "phone": "1234567890",
                "payment_method": "COD",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        order = Order.objects.get(id=response.data["order_id"])
        self.assertEqual(str(order.total_amount), "12.50")
        self.assertEqual(order.name, "Cart User")
        self.assertEqual(order.address, "123 Test Street")
        self.assertEqual(order.phone, "1234567890")
        self.assertEqual(order.payment_method, "COD")
        self.assertEqual(OrderItem.objects.filter(order=order).count(), 1)
        self.assertFalse(CartItem.objects.filter(cart__user__username="cart-user").exists())
