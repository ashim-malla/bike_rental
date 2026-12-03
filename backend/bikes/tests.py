from datetime import timedelta
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Bike, Booking

User = get_user_model()


class BikeAndBookingApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="rider@example.com",
            email="rider@example.com",
            password="StrongPassword123!",
            first_name="Maya",
            last_name="Gurung",
        )
        self.staff = User.objects.create_user(
            username="admin@example.com",
            email="admin@example.com",
            password="StrongPassword123!",
            is_staff=True,
        )
        self.bike = Bike.objects.create(
            name="Duke 390",
            brand="KTM",
            engine="373cc",
            rate=4500,
            category="street",
            availability=True,
            registration_number="BA 02 PA 1234",
        )

    def test_booked_dates_and_overlap_prevention(self):
        today = timezone.localdate()
        pickup = today + timedelta(days=2)
        return_day = today + timedelta(days=4)

        self.client.force_authenticate(user=self.user)
        create_res = self.client.post(
            "/api/bookings/",
            {
                "bike": self.bike.id,
                "pickup_date": pickup.isoformat(),
                "return_date": return_day.isoformat(),
                "payment_method": "pickup",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)
        self.assertEqual(create_res.data["total_cost"], 4500 * 3)

        dates_res = self.client.get(f"/api/bikes/{self.bike.id}/booked-dates/")
        self.assertEqual(dates_res.status_code, 200)
        self.assertEqual(
            dates_res.data,
            [
                {
                    "pickup_date": pickup.isoformat(),
                    "return_date": return_day.isoformat(),
                    "status": "confirmed",
                }
            ],
        )

        clash_res = self.client.post(
            "/api/bookings/",
            {
                "bike": self.bike.id,
                "pickup_date": (pickup + timedelta(days=1)).isoformat(),
                "return_date": (return_day + timedelta(days=1)).isoformat(),
                "payment_method": "online",
            },
            format="json",
        )
        self.assertEqual(clash_res.status_code, 400)

        booking_id = create_res.data["id"]
        cancel_res = self.client.post(f"/api/bookings/{booking_id}/cancel/")
        self.assertEqual(cancel_res.status_code, 200)
        self.assertEqual(cancel_res.data["status"], "cancelled")

        after_cancel_dates = self.client.get(f"/api/bikes/{self.bike.id}/booked-dates/")
        self.assertEqual(after_cancel_dates.data, [])

    def test_admin_bike_update_rejects_zero_rate(self):
        self.client.force_authenticate(user=self.staff)
        res = self.client.patch(
            f"/api/admin/bikes/{self.bike.id}/",
            {"rate": 0},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

        ok_res = self.client.patch(
            f"/api/admin/bikes/{self.bike.id}/",
            {"rate": 5000, "availability": False},
            format="json",
        )
        self.assertEqual(ok_res.status_code, 200)
        self.bike.refresh_from_db()
        self.assertEqual(self.bike.rate, 5000)
        self.assertFalse(self.bike.availability)

    def test_admin_bike_create_and_delete_protection(self):
        self.client.force_authenticate(user=self.staff)
        create_res = self.client.post(
            "/api/admin/bikes/",
            {
                "brand": "Honda",
                "name": "CRF 250L",
                "engine": "249cc",
                "category": "adventure",
                "rate": 5500,
                "availability": True,
                "registration_number": "",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)
        self.assertIsNone(create_res.data["registration_number"])
        new_id = create_res.data["id"]

        today = timezone.localdate()
        Booking.objects.create(
            user=self.user,
            bike=self.bike,
            pickup_date=today,
            return_date=today + timedelta(days=1),
            total_cost=9000,
        )
        blocked_delete = self.client.delete(f"/api/admin/bikes/{self.bike.id}/")
        self.assertEqual(blocked_delete.status_code, 400)

        clean_delete = self.client.delete(f"/api/admin/bikes/{new_id}/")
        self.assertEqual(clean_delete.status_code, 204)

    def test_admin_booking_status_transitions(self):
        today = timezone.localdate()
        booking = Booking.objects.create(
            user=self.user,
            bike=self.bike,
            pickup_date=today,
            return_date=today + timedelta(days=2),
            total_cost=13500,
            status="pending",
        )
        self.client.force_authenticate(user=self.staff)

        for next_status in ("confirmed", "picked_up", "returned"):
            res = self.client.patch(
                f"/api/admin/bookings/{booking.id}/status/",
                {"status": next_status},
                format="json",
            )
            self.assertEqual(res.status_code, 200)
            self.assertEqual(res.data["status"], next_status)

        bad_res = self.client.patch(
            f"/api/admin/bookings/{booking.id}/status/",
            {"status": "invalid"},
            format="json",
        )
        self.assertEqual(bad_res.status_code, 400)

    def test_maintenance_bikes_shown_as_unavailable(self):
        today = timezone.localdate()
        booking = Booking.objects.create(
            user=self.user,
            bike=self.bike,
            pickup_date=today,
            return_date=today + timedelta(days=1),
            total_cost=9000,
            status="maintenance",
        )
        public_res = self.client.get("/api/bikes/")
        self.assertEqual(public_res.status_code, 200)
        self.assertEqual(len(public_res.data), 1)
        self.assertFalse(public_res.data[0]["availability"])

        booking.status = "returned"
        booking.save(update_fields=["status"])
        restored_res = self.client.get("/api/bikes/")
        self.assertEqual(len(restored_res.data), 1)
        self.assertTrue(restored_res.data[0]["availability"])

    def test_bike_booked_for_dates_still_shown_in_list(self):
        today = timezone.localdate()
        pickup = today + timedelta(days=3)
        return_day = today + timedelta(days=5)
        Booking.objects.create(
            user=self.user,
            bike=self.bike,
            pickup_date=pickup,
            return_date=return_day,
            total_cost=13500,
            status="confirmed",
        )

        same_dates = self.client.get(
            f"/api/bikes/?pickup_date={pickup.isoformat()}&return_date={return_day.isoformat()}"
        )
        self.assertEqual(same_dates.status_code, 200)
        self.assertEqual(len(same_dates.data), 1)
        self.assertTrue(same_dates.data[0]["availability"])
        self.assertTrue(same_dates.data[0]["booked_for_dates"])

        free_dates = self.client.get(
            f"/api/bikes/?pickup_date={(return_day + timedelta(days=2)).isoformat()}&return_date={(return_day + timedelta(days=3)).isoformat()}"
        )
        self.assertEqual(free_dates.status_code, 200)
        self.assertFalse(free_dates.data[0]["booked_for_dates"])
