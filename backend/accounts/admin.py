from django.contrib import admin
from .models import Profile


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "phone", "two_step_method")
    list_filter = ("two_step_method",)
    search_fields = ("user__email", "user__username", "phone")
