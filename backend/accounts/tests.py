from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

User = get_user_model()


class AccountApiTests(APITestCase):
    def test_register_login_me_and_logout_flow(self):
        register_res = self.client.post(
            "/api/auth/register/",
            {
                "name": "Aarav Shrestha",
                "phone": "+977 9800000000",
                "email": "aarav@example.com",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(register_res.status_code, 201)
        token = register_res.data["token"]
        self.assertEqual(register_res.data["user"]["email"], "aarav@example.com")
        self.assertEqual(register_res.data["user"]["phone"], "+977 9800000000")

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        me_res = self.client.get("/api/auth/me/")
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.data["name"], "Aarav Shrestha")

        logout_res = self.client.post("/api/auth/logout/")
        self.assertEqual(logout_res.status_code, 204)

        me_after_logout = self.client.get("/api/auth/me/")
        self.assertEqual(me_after_logout.status_code, 401)

    def test_admin_customers_requires_staff(self):
        customer = User.objects.create_user(
            username="user@example.com",
            email="user@example.com",
            password="StrongPassword123!",
        )
        self.client.force_authenticate(user=customer)
        res = self.client.get("/api/admin/customers/")
        self.assertEqual(res.status_code, 403)

        staff = User.objects.create_user(
            username="staff@example.com",
            email="staff@example.com",
            password="StrongPassword123!",
            is_staff=True,
        )
        self.client.force_authenticate(user=staff)
        staff_res = self.client.get("/api/admin/customers/")
        self.assertEqual(staff_res.status_code, 200)
        self.assertEqual(len(staff_res.data), 1)
        self.assertEqual(staff_res.data[0]["total_spent"], 0)

    def test_profile_update_two_step_and_password_change(self):
        staff = User.objects.create_user(
            username="admin@example.com",
            email="admin@example.com",
            password="InitialPassword123!",
            first_name="Admin",
            last_name="User",
            is_staff=True,
        )
        login_res = self.client.post(
            "/api/auth/login/",
            {"email": "admin@example.com", "password": "InitialPassword123!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, 200)
        old_token = login_res.data["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {old_token}")

        sms_without_phone = self.client.patch(
            "/api/auth/me/",
            {"two_step_method": "sms"},
            format="json",
        )
        self.assertEqual(sms_without_phone.status_code, 400)

        update_res = self.client.patch(
            "/api/auth/me/",
            {
                "name": "Sita Gurung",
                "email": "sita@example.com",
                "phone": "+977 9811111111",
                "two_step_method": "authenticator",
            },
            format="json",
        )
        self.assertEqual(update_res.status_code, 200)
        self.assertEqual(update_res.data["name"], "Sita Gurung")
        self.assertEqual(update_res.data["email"], "sita@example.com")
        self.assertEqual(update_res.data["phone"], "+977 9811111111")
        self.assertEqual(update_res.data["two_step_method"], "authenticator")

        wrong_pw = self.client.post(
            "/api/auth/change-password/",
            {
                "current_password": "WrongPassword!",
                "new_password": "NewStrongPassword123!",
                "confirm_password": "NewStrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(wrong_pw.status_code, 400)

        pw_res = self.client.post(
            "/api/auth/change-password/",
            {
                "current_password": "InitialPassword123!",
                "new_password": "NewStrongPassword123!",
                "confirm_password": "NewStrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(pw_res.status_code, 200)
        new_token = pw_res.data["token"]
        self.assertNotEqual(new_token, old_token)

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {old_token}")
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {new_token}")
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 200)

    def test_admin_manage_and_deactivate_customer(self):
        customer = User.objects.create_user(
            username="rider@example.com",
            email="rider@example.com",
            password="StrongPassword123!",
            first_name="Kiran",
            last_name="Tamang",
        )
        staff = User.objects.create_user(
            username="staff2@example.com",
            email="staff2@example.com",
            password="StrongPassword123!",
            is_staff=True,
        )

        self.client.force_authenticate(user=staff)
        history_res = self.client.get(f"/api/admin/customers/{customer.id}/bookings/")
        self.assertEqual(history_res.status_code, 200)
        self.assertEqual(history_res.data, [])

        patch_res = self.client.patch(
            f"/api/admin/customers/{customer.id}/",
            {
                "name": "Kiran Lama",
                "phone": "+977 9841000000",
                "is_active": False,
            },
            format="json",
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.data["name"], "Kiran Lama")
        self.assertFalse(patch_res.data["is_active"])

        self.client.force_authenticate(user=None)
        login_res = self.client.post(
            "/api/auth/login/",
            {"email": "rider@example.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, 401)
