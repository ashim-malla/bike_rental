from django.urls import path
from . import views

urlpatterns = [
    path("auth/register/", views.register_view),
    path("auth/login/", views.login_view),
    path("auth/me/", views.me_view),
    path("auth/change-password/", views.change_password_view),
    path("auth/logout/", views.logout_view),
    path("admin/customers/", views.admin_customer_list),
    path("admin/customers/<int:pk>/", views.admin_customer_detail),
    path("admin/customers/<int:pk>/bookings/", views.admin_customer_bookings),
]