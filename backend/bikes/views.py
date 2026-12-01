from datetime import date
from rest_framework.decorators import api_view, permission_classes
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Bike, Booking
from .serializers import BikeSerializer, BookingSerializer
from rest_framework.permissions import IsAuthenticated, IsAdminUser


class BikeList(ListAPIView):
    serializer_class = BikeSerializer

    def get_queryset(self):
        queryset = Bike.objects.all()
        category = self.request.query_params.get("category")
        if category:
            queryset = queryset.filter(category=category)
        return queryset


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

    bike = Bike.objects.filter(pk=bike_id).first()
    if bike is None:
        return Response({"detail": "That motorbike does not exist."}, status=400)
    if not bike.availability:
        return Response({"detail": "This motorbike is not available."}, status=400)

    try:
        pickup = date.fromisoformat(request.data.get("pickup_date") or "")
        return_day = date.fromisoformat(request.data.get("return_date") or "")
    except (TypeError, ValueError):
        return Response({"detail": "Please choose valid dates."}, status=400)

    if pickup < date.today() or return_day < pickup:
        return Response(
            {"detail": "Pickup can't be in the past, and return can't be before pickup."},
            status=400,
        )

    clash = Booking.objects.filter(
        bike=bike,
        status="confirmed",
        pickup_date__lte=return_day,
        return_date__gte=pickup,
    ).exists()
    if clash:
        return Response(
            {"detail": "This motorbike is already booked for some of those dates."},
            status=400,
        )

    payment = request.data.get("payment_method")
    if payment not in ("pickup", "online"):
        payment = "pickup"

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
    if booking.status == "cancelled":
        return Response({"detail": "This booking is already cancelled."}, status=400)
    if booking.return_date < date.today():
        return Response({"detail": "Past bookings can't be cancelled."}, status=400)

    booking.status = "cancelled"
    booking.save(update_fields=["status"])
    return Response(BookingSerializer(booking, context={"request": request}).data)

def booking_with_customer(booking, request):
    data = BookingSerializer(booking, context={"request": request}).data
    data["customer"] = {
        "name": booking.user.get_full_name() or booking.user.username,
        "email": booking.user.email,
    }
    return data


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_booking_list(request):
    bookings = Booking.objects.select_related("bike", "user")
    return Response([booking_with_customer(b, request) for b in bookings])


@api_view(["POST"])
@permission_classes([IsAdminUser])
def admin_booking_cancel(request, pk):
    booking = Booking.objects.select_related("bike", "user").filter(pk=pk).first()
    if booking is None:
        return Response({"detail": "Booking not found."}, status=404)
    if booking.status == "cancelled":
        return Response({"detail": "This booking is already cancelled."}, status=400)
    booking.status = "cancelled"
    booking.save(update_fields=["status"])
    return Response(booking_with_customer(booking, request))


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_bike_list(request):
    bikes = Bike.objects.order_by("category", "brand", "name")
    return Response(BikeSerializer(bikes, many=True, context={"request": request}).data)


@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def admin_bike_update(request, pk):
    bike = Bike.objects.filter(pk=pk).first()
    if bike is None:
        return Response({"detail": "Motorbike not found."}, status=404)
    changes = {k: request.data[k] for k in ("rate", "availability") if k in request.data}
    serializer = BikeSerializer(bike, data=changes, partial=True, context={"request": request})
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)