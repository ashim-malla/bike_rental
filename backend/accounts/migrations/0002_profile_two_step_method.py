# Generated manually for Profile.two_step_method

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="profile",
            name="two_step_method",
            field=models.CharField(
                choices=[
                    ("none", "Off"),
                    ("email", "Email code"),
                    ("sms", "SMS code"),
                    ("authenticator", "Authenticator app"),
                ],
                default="none",
                max_length=20,
            ),
        ),
    ]
