from rest_framework import serializers
from .models import Bike, Booking


class BikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bike
        fields = ["id", "name", "brand", "category", "engine", "rate", "image", "availability", "registration_number"]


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