from datetime import date
from django.db import transaction
from django.db.models import Exists, OuterRef, ProtectedError
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from .models import Bike, Booking, Review
from .serializers import BikeSerializer, BookingSerializer


class BikeList(ListAPIView):
    serializer_class = BikeSerializer

    def get_queryset(self):
        today = timezone.localdate()
        maintenance_exists = Booking.objects.filter(
            bike=OuterRef("pk"),
            status="maintenance",
            return_date__gte=today,
        )
        queryset = Bike.objects.annotate(in_maintenance=Exists(maintenance_exists))
        category = self.request.query_params.get("category")
        if category:
            queryset = queryset.filter(category=category)

        pickup_str = self.request.query_params.get("pickup_date")
        return_str = self.request.query_params.get("return_date") or pickup_str
        if pickup_str and return_str:
            try:
                pickup_dt = date.fromisoformat(pickup_str)
                return_dt = date.fromisoformat(return_str)
            except ValueError:
                return queryset
            if return_dt >= pickup_dt:
                clash_exists = Booking.objects.filter(
                    bike=OuterRef("pk"),
                    status__in=("pending", "confirmed", "picked_up", "maintenance"),
                    pickup_date__lte=return_dt,
                    return_date__gte=pickup_dt,
                )
                queryset = queryset.annotate(has_date_clash=Exists(clash_exists))
        return queryset


@api_view(["GET"])
def bike_booked_dates(request, pk):
    bike = Bike.objects.filter(pk=pk).first()
    if bike is None:
        return Response({"detail": "Motorbike not found."}, status=404)

    today = timezone.localdate()
    bookings = (
        Booking.objects.filter(
            bike=bike,
            status__in=("pending", "confirmed", "picked_up", "maintenance"),
            return_date__gte=today,
        )
        .order_by("pickup_date")
        .values("pickup_date", "return_date", "status")
    )
    return Response(
        [
            {
                "pickup_date": b["pickup_date"].isoformat(),
                "return_date": b["return_date"].isoformat(),
                "status": b["status"],
            }
            for b in bookings
        ]
    )


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def booking_list(request):
    context = {"request": request}

    if request.method == "GET":
        bookings = Booking.objects.filter(user=request.user).select_related("bike")
        return Response(BookingSerializer(bookings, many=True, context=context).data)

    try:
        bike_id = int(request.data.get("bike"))
    except (TypeError, ValueError):
        return Response({"detail": "Please choose a motorbike."}, status=400)

    try:
        pickup = date.fromisoformat(request.data.get("pickup_date") or "")
        return_day = date.fromisoformat(request.data.get("return_date") or "")
    except (TypeError, ValueError):
        return Response({"detail": "Please choose valid dates."}, status=400)

    if pickup < timezone.localdate() or return_day < pickup:
        return Response(
            {"detail": "Pickup can't be in the past, and return can't be before pickup."},
            status=400,
        )

    payment = request.data.get("payment_method")
    if payment not in ("pickup", "online"):
        payment = "pickup"

    with transaction.atomic():
        bike = Bike.objects.select_for_update().filter(pk=bike_id).first()
        if bike is None:
            return Response({"detail": "That motorbike does not exist."}, status=400)
        if not bike.availability or Booking.objects.filter(
            bike=bike, status="maintenance", return_date__gte=timezone.localdate()
        ).exists():
            return Response({"detail": "This motorbike is not available."}, status=400)

        clash = Booking.objects.filter(
            bike=bike,
            status__in=("pending", "confirmed", "picked_up", "maintenance"),
            pickup_date__lte=return_day,
            return_date__gte=pickup,
        ).exists()
        if clash:
            return Response(
                {"detail": "This motorbike is already booked for some of those dates."},
                status=400,
            )

        days = (return_day - pickup).days + 1
        booking = Booking.objects.create(
            user=request.user,
            bike=bike,
            pickup_date=pickup,
            return_date=return_day,
            total_cost=bike.rate * days,
            payment_method=payment,
        )

    return Response(BookingSerializer(booking, context=context).data, status=201)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def booking_cancel(request, pk):
    booking = (
        Booking.objects.filter(pk=pk, user=request.user).select_related("bike").first()
    )
    if booking is None:
        return Response({"detail": "Booking not found."}, status=404)
    if booking.status in ("cancelled", "rejected", "returned"):
        return Response(
            {"detail": f"Bookings marked as {booking.status} can't be cancelled."},
            status=400,
        )
    if booking.status == "picked_up":
        return Response(
            {"detail": "Active rentals already picked up can't be cancelled online."},
            status=400,
        )
    if booking.return_date < timezone.localdate():
        return Response({"detail": "Past bookings can't be cancelled."}, status=400)

    booking.status = "cancelled"
    booking.save(update_fields=["status"])
    return Response(BookingSerializer(booking, context={"request": request}).data)

def booking_with_customer(booking, request):
    data = BookingSerializer(booking, context={"request": request}).data
    profile = getattr(booking.user, "profile", None)
    data["customer"] = {
        "name": booking.user.get_full_name() or booking.user.username,
        "email": booking.user.email,
        "phone": profile.phone if profile else "",
    }
    return data


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_booking_list(request):
    bookings = Booking.objects.select_related("bike", "user", "user__profile")
    return Response([booking_with_customer(b, request) for b in bookings])


@api_view(["POST"])
@permission_classes([IsAdminUser])
def admin_booking_cancel(request, pk):
    booking = (
        Booking.objects.select_related("bike", "user", "user__profile")
        .filter(pk=pk)
        .first()
    )
    if booking is None:
        return Response({"detail": "Booking not found."}, status=404)
    if booking.status in ("cancelled", "rejected", "returned"):
        return Response(
            {"detail": f"Bookings marked as {booking.status} can't be cancelled."},
            status=400,
        )
    if booking.status == "picked_up":
        return Response(
            {"detail": "Active rentals already picked up can't be cancelled online."},
            status=400,
        )
    booking.status = "cancelled"
    booking.save(update_fields=["status"])
    return Response(booking_with_customer(booking, request))


@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def admin_booking_status(request, pk):
    booking = (
        Booking.objects.select_related("bike", "user", "user__profile")
        .filter(pk=pk)
        .first()
    )
    if booking is None:
        return Response({"detail": "Booking not found."}, status=404)

    update_fields = []
    if "status" in request.data:
        new_status = (request.data.get("status") or "").strip()
        valid_statuses = {choice[0] for choice in Booking.STATUS_CHOICES}
        if new_status not in valid_statuses:
            return Response({"detail": "Please choose a valid booking status."}, status=400)
        booking.status = new_status
        update_fields.append("status")

    if "payment_method" in request.data:
        new_payment = (request.data.get("payment_method") or "").strip()
        valid_payments = {choice[0] for choice in Booking.PAYMENT_CHOICES}
        if new_payment not in valid_payments:
            return Response({"detail": "Please choose a valid payment method."}, status=400)
        booking.payment_method = new_payment
        update_fields.append("payment_method")

    if not update_fields:
        return Response({"detail": "Nothing to update."}, status=400)

    booking.save(update_fields=update_fields)
    return Response(booking_with_customer(booking, request))


@api_view(["GET", "POST"])
@permission_classes([IsAdminUser])
def admin_bike_list(request):
    context = {"request": request}
    if request.method == "GET":
        bikes = Bike.objects.order_by("category", "brand", "name")
        return Response(BikeSerializer(bikes, many=True, context=context).data)

    serializer = BikeSerializer(data=request.data, context=context)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=201)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAdminUser])
def admin_bike_update(request, pk):
    bike = Bike.objects.filter(pk=pk).first()
    if bike is None:
        return Response({"detail": "Motorbike not found."}, status=404)

    if request.method == "DELETE":
        try:
            bike.delete()
        except ProtectedError:
            return Response(
                {
                    "detail": "This motorbike has existing bookings and cannot be deleted. Mark it unavailable instead."
                },
                status=400,
            )
        return Response(status=204)

    editable_fields = (
        "name",
        "brand",
        "category",
        "engine",
        "rate",
        "availability",
        "registration_number",
        "image",
    )
    changes = {k: request.data[k] for k in editable_fields if k in request.data}
    serializer = BikeSerializer(
        bike, data=changes, partial=True, context={"request": request}
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


def review_payload(review):
    full_name = review.user.get_full_name().strip() or review.user.username
    return {
        "id": review.id,
        "booking_id": review.booking_id,
        "reference": f"SPK-{review.booking_id:04d}",
        "customer_name": full_name,
        "customer_email": review.user.email,
        "bike_id": review.bike_id,
        "bike_name": f"{review.bike.brand} {review.bike.name}".strip(),
        "rating": review.rating,
        "comment": review.comment,
        "admin_reply": review.admin_reply,
        "replied_at": review.replied_at.isoformat() if review.replied_at else None,
        "created_at": review.created_at.isoformat(),
        "updated_at": review.updated_at.isoformat(),
    }


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def review_list(request):
    if request.method == "GET":
        reviews = (
            Review.objects.filter(user=request.user)
            .select_related("bike", "user", "booking")
            .order_by("-created_at", "-id")
        )
        return Response([review_payload(r) for r in reviews])

    booking_id = request.data.get("booking_id")
    rating = request.data.get("rating", 5)
    comment = (request.data.get("comment") or "").strip()

    if not comment:
        return Response({"detail": "Please write a review comment."}, status=400)

    try:
        rating_int = int(rating)
    except (TypeError, ValueError):
        return Response({"detail": "Rating must be between 1 and 5."}, status=400)
    if rating_int < 1 or rating_int > 5:
        return Response({"detail": "Rating must be between 1 and 5."}, status=400)

    booking = (
        Booking.objects.select_related("bike")
        .filter(pk=booking_id, user=request.user)
        .first()
    )
    if booking is None:
        return Response({"detail": "Booking not found."}, status=404)

    review, _ = Review.objects.update_or_create(
        booking=booking,
        defaults={
            "user": request.user,
            "bike": booking.bike,
            "rating": rating_int,
            "comment": comment,
        },
    )
    return Response(review_payload(review), status=201)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_review_list(request):
    reviews = Review.objects.select_related("bike", "user", "booking").order_by(
        "-created_at", "-id"
    )
    return Response([review_payload(r) for r in reviews])


@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def admin_review_reply(request, pk):
    review = (
        Review.objects.select_related("bike", "user", "booking")
        .filter(pk=pk)
        .first()
    )
    if review is None:
        return Response({"detail": "Review not found."}, status=404)

    reply = (request.data.get("admin_reply") or "").strip()
    if not reply:
        return Response({"detail": "Please enter a reply."}, status=400)

    review.admin_reply = reply
    review.replied_at = timezone.now()
    review.save(update_fields=["admin_reply", "replied_at", "updated_at"])
    return Response(review_payload(review))