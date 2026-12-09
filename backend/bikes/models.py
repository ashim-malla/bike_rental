# bikes/models.py
from django.conf import settings
from django.db import models
from django.db.models.signals import post_delete, pre_save
from django.dispatch import receiver

class Bike(models.Model):
    CATEGORIES = [
        ("scooter", "Scooter"),
        ("street", "Street"),
        ("adventure", "Adventure"),
    ]

    name = models.CharField(max_length=50)
    brand = models.CharField(max_length=50)
    engine = models.CharField(max_length=50)
    rate = models.PositiveIntegerField()
    category = models.CharField(choices=CATEGORIES)
    image = models.ImageField(upload_to='bikes/', blank=True, null=True)
    availability = models.BooleanField(default=True)
    registration_number = models.CharField(max_length=20, unique=True, null=True, blank=True)

    def __str__(self):
        return f"{self.brand} {self.name}"


@receiver(pre_save, sender=Bike)
def delete_old_bike_image_on_replace(sender, instance, **kwargs):
    if not instance.pk:
        return
    old = Bike.objects.filter(pk=instance.pk).only("image").first()
    if old and old.image and old.image.name != (instance.image.name if instance.image else ""):
        old.image.storage.delete(old.image.name)


@receiver(post_delete, sender=Bike)
def delete_bike_image_on_delete(sender, instance, **kwargs):
    if instance.image:
        instance.image.delete(save=False)

class Booking(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("confirmed", "Confirmed"),
        ("picked_up", "Picked up"),
        ("returned", "Returned"),
        ("maintenance", "Maintenance"),
        ("rejected", "Rejected"),
        ("cancelled", "Cancelled"),
    ]
    PAYMENT_CHOICES = [
        ("pickup", "Pay at pickup"),
        ("online", "Pay online"),
        ("cash", "Cash"),
        ("bank_transfer", "Bank transfer"),
        ("card", "Card"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings"
    )
    bike = models.ForeignKey(Bike, on_delete=models.PROTECT, related_name="bookings")
    pickup_date = models.DateField()
    return_date = models.DateField()
    total_cost = models.PositiveIntegerField()
    payment_method = models.CharField(
        max_length=20, choices=PAYMENT_CHOICES, default="pickup"
    )
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default="confirmed")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-pickup_date", "-id"]

    @property
    def rental_days(self):
        return (self.return_date - self.pickup_date).days + 1


class Review(models.Model):
    booking = models.OneToOneField(
        Booking, on_delete=models.CASCADE, related_name="review"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews"
    )
    bike = models.ForeignKey(Bike, on_delete=models.CASCADE, related_name="reviews")
    rating = models.PositiveSmallIntegerField(default=5)
    comment = models.TextField()
    admin_reply = models.TextField(blank=True, default="")
    replied_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    @property
    def reference(self):
        return f"SPK-{self.pk:05d}"

    def __str__(self):
        return f"{self.reference} {self.user} {self.bike}"