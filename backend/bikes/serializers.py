from django.utils import timezone
from rest_framework import serializers
from .models import Bike, Booking


class BikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bike
        fields = ["id", "name", "brand", "category", "engine", "rate", "image", "availability", "registration_number"]

    def validate_rate(self, value):
        if value < 1:
            raise serializers.ValidationError("Rate must be at least 1 NPR per day.")
        return value

    def validate_registration_number(self, value):
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    def to_representation(self, instance):
        data = super().to_representation(instance)
        in_maintenance = getattr(instance, "in_maintenance", None)
        if in_maintenance is None:
            in_maintenance = instance.bookings.filter(
                status="maintenance", return_date__gte=timezone.localdate()
            ).exists()
        if in_maintenance:
            data["availability"] = False
        data["booked_for_dates"] = bool(getattr(instance, "has_date_clash", False))
        return data


class BookingSerializer(serializers.ModelSerializer):
    bike = BikeSerializer(read_only=True)
    reference = serializers.CharField(read_only=True)
    rental_days = serializers.IntegerField(read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id", "reference", "bike", "pickup_date", "return_date",
            "rental_days", "total_cost", "payment_method", "status", "created_at",
        ]