from django.urls import path
from . import views

urlpatterns = [
    path("bikes/", views.BikeList.as_view()),
    path("bikes/<int:pk>/booked-dates/", views.bike_booked_dates),
    path("bookings/", views.booking_list),
    path("bookings/<int:pk>/cancel/", views.booking_cancel),
    path("reviews/", views.review_list),
    path("admin/bookings/", views.admin_booking_list),
    path("admin/bookings/<int:pk>/cancel/", views.admin_booking_cancel),
    path("admin/bookings/<int:pk>/status/", views.admin_booking_status),
    path("admin/bikes/", views.admin_bike_list),
    path("admin/bikes/<int:pk>/", views.admin_bike_update),
    path("admin/reviews/", views.admin_review_list),
    path("admin/reviews/<int:pk>/", views.admin_review_reply),
]