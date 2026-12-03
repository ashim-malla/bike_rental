from django.conf import settings
from django.db import models


class Profile(models.Model):
    TWO_STEP_CHOICES = [
        ("none", "Off"),
        ("email", "Email code"),
        ("sms", "SMS code"),
        ("authenticator", "Authenticator app"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile"
    )
    phone = models.CharField(max_length=20, blank=True)
    two_step_method = models.CharField(
        max_length=20, choices=TWO_STEP_CHOICES, default="none"
    )

    def __str__(self):
        return f"Profile of {self.user}"