# Generated manually for Booking.STATUS_CHOICES maintenance option

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("bikes", "0005_alter_booking_status"),
    ]

    operations = [
        migrations.AlterField(
            model_name="booking",
            name="status",
            field=models.CharField(
                choices=[
                    ("pending", "Pending"),
                    ("confirmed", "Confirmed"),
                    ("picked_up", "Picked up"),
                    ("returned", "Returned"),
                    ("maintenance", "Maintenance"),
                    ("rejected", "Rejected"),
                    ("cancelled", "Cancelled"),
                ],
                default="confirmed",
                max_length=15,
            ),
        ),
    ]
