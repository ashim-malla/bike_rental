# Generated manually for expanded Booking.STATUS_CHOICES

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("bikes", "0004_booking"),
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
                    ("rejected", "Rejected"),
                    ("cancelled", "Cancelled"),
                ],
                default="confirmed",
                max_length=15,
            ),
        ),
    ]
