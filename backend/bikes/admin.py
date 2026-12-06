from django.contrib import admin
from .models import Bike, Booking


@admin.register(Bike)
class BikeAdmin(admin.ModelAdmin):
    list_display = ("id", "brand", "name", "category", "rate", "availability")
    list_filter = ("category", "availability", "brand")
    list_editable = ("rate", "availability")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("reference", "user", "bike", "pickup_date", "return_date", "total_cost", "status")
    list_filter = ("status", "payment_method")
    search_fields = ("user__email", "bike__name", "bike__brand")

    @admin.display(description="Reference")
    def reference(self, obj):
        return f"SPK-{obj.pk:04d}"