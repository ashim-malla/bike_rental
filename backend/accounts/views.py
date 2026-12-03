from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db.models import Count, Q, Sum
from django.db.models.functions import Coalesce
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response

from bikes.models import Booking
from bikes.serializers import BookingSerializer
from .models import Profile

User = get_user_model()


def user_payload(user):
    profile = Profile.objects.filter(user=user).first()
    return {
        "id": user.id,
        "name": user.get_full_name() or user.username,
        "email": user.email,
        "phone": profile.phone if profile else "",
        "two_step_method": profile.two_step_method if profile else "none",
        "is_staff": user.is_staff,
    }

@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    email = (request.data.get("email") or "").strip()
    password = request.data.get("password") or ""

    account = User.objects.filter(email__iexact=email).first()
    user = (
        authenticate(request, username=account.username, password=password)
        if account
        else None
    )
    if user is None:
        return Response({"detail": "Invalid email or password."}, status=401)

    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": user_payload(user)})


@api_view(["POST"])
@permission_classes([AllowAny])
def register_view(request):
    name = (request.data.get("name") or "").strip()
    phone = (request.data.get("phone") or "").strip()
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    if not name:
        return Response({"detail": "Please enter your name."}, status=400)
    if not phone or len(phone) > 20:
        return Response({"detail": "Please enter a valid phone number."}, status=400)

    try:
        validate_email(email)
    except ValidationError:
        return Response({"detail": "Please enter a valid email address."}, status=400)
    if len(email) > 150:
        return Response({"detail": "That email address is too long."}, status=400)

    if User.objects.filter(Q(email__iexact=email) | Q(username__iexact=email)).exists():
        return Response(
            {"detail": "An account with this email already exists."}, status=400
        )

    try:
        validate_password(password)
    except ValidationError as error:
        return Response({"detail": " ".join(error.messages)}, status=400)

    first_name, _, last_name = name.partition(" ")
    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
    )
    Profile.objects.create(user=user, phone=phone)
    token = Token.objects.create(user=user)
    return Response({"token": token.key, "user": user_payload(user)}, status=201)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def me_view(request):
    if request.method == "GET":
        return Response(user_payload(request.user))

    user = request.user
    profile, _ = Profile.objects.get_or_create(user=user)
    data = request.data

    if "name" in data:
        name = (data.get("name") or "").strip()
        if not name:
            return Response({"detail": "Please enter your name."}, status=400)
        first_name, _, last_name = name.partition(" ")
        user.first_name = first_name
        user.last_name = last_name

    if "email" in data:
        email = (data.get("email") or "").strip().lower()
        try:
            validate_email(email)
        except ValidationError:
            return Response({"detail": "Please enter a valid email address."}, status=400)
        if len(email) > 150:
            return Response({"detail": "That email address is too long."}, status=400)
        if (
            User.objects.filter(Q(email__iexact=email) | Q(username__iexact=email))
            .exclude(pk=user.pk)
            .exists()
        ):
            return Response(
                {"detail": "An account with this email already exists."}, status=400
            )
        user.email = email
        if "@" in user.username:
            user.username = email

    if "phone" in data:
        phone = (data.get("phone") or "").strip()
        if len(phone) > 20:
            return Response({"detail": "Please enter a valid phone number."}, status=400)
        profile.phone = phone

    if "two_step_method" in data:
        method = (data.get("two_step_method") or "").strip()
        valid_methods = {choice[0] for choice in Profile.TWO_STEP_CHOICES}
        if method not in valid_methods:
            return Response(
                {"detail": "Please choose a valid 2-step verification method."},
                status=400,
            )
        if method == "sms" and not profile.phone:
            return Response(
                {
                    "detail": "Add a phone number in Personal Details before enabling SMS verification."
                },
                status=400,
            )
        profile.two_step_method = method

    user.save()
    profile.save()
    return Response(user_payload(user))


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    current_password = request.data.get("current_password") or ""
    new_password = request.data.get("new_password") or ""
    confirm_password = request.data.get("confirm_password") or ""

    if not request.user.check_password(current_password):
        return Response({"detail": "Current password is incorrect."}, status=400)

    if new_password != confirm_password:
        return Response({"detail": "New passwords do not match."}, status=400)

    try:
        validate_password(new_password, user=request.user)
    except ValidationError as error:
        return Response({"detail": " ".join(error.messages)}, status=400)

    request.user.set_password(new_password)
    request.user.save()
    Token.objects.filter(user=request.user).delete()
    token = Token.objects.create(user=request.user)
    return Response({"detail": "Password updated successfully.", "token": token.key})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=204)


def customer_payload(user, phone=None):
    if phone is None:
        profile = Profile.objects.filter(user=user).first()
        phone = profile.phone if profile else ""
    return {
        "id": user.id,
        "name": user.get_full_name() or user.username,
        "email": user.email,
        "phone": phone,
        "is_active": user.is_active,
        "joined": user.date_joined.date().isoformat(),
        "booking_count": getattr(user, "booking_count", user.bookings.count()),
        "total_spent": getattr(user, "total_spent", 0),
    }


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_customer_list(request):
    phones = dict(Profile.objects.values_list("user_id", "phone"))
    users = (
        User.objects.filter(is_staff=False)
        .annotate(
            booking_count=Count("bookings"),
            total_spent=Coalesce(
                Sum(
                    "bookings__total_cost",
                    filter=Q(
                        bookings__status__in=("confirmed", "picked_up", "returned")
                    ),
                ),
                0,
            ),
        )
        .order_by("-date_joined")
    )
    return Response([customer_payload(u, phones.get(u.id, "")) for u in users])


@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def admin_customer_detail(request, pk):
    customer = (
        User.objects.filter(pk=pk, is_staff=False)
        .annotate(
            booking_count=Count("bookings"),
            total_spent=Coalesce(
                Sum(
                    "bookings__total_cost",
                    filter=Q(
                        bookings__status__in=("confirmed", "picked_up", "returned")
                    ),
                ),
                0,
            ),
        )
        .first()
    )
    if customer is None:
        return Response({"detail": "Customer not found."}, status=404)

    profile, _ = Profile.objects.get_or_create(user=customer)
    data = request.data

    if "name" in data:
        name = (data.get("name") or "").strip()
        if not name:
            return Response({"detail": "Please enter a name."}, status=400)
        first_name, _, last_name = name.partition(" ")
        customer.first_name = first_name
        customer.last_name = last_name

    if "email" in data:
        email = (data.get("email") or "").strip().lower()
        try:
            validate_email(email)
        except ValidationError:
            return Response({"detail": "Please enter a valid email address."}, status=400)
        if len(email) > 150:
            return Response({"detail": "That email address is too long."}, status=400)
        if (
            User.objects.filter(Q(email__iexact=email) | Q(username__iexact=email))
            .exclude(pk=customer.pk)
            .exists()
        ):
            return Response(
                {"detail": "An account with this email already exists."}, status=400
            )
        customer.email = email
        if "@" in customer.username:
            customer.username = email

    if "phone" in data:
        phone = (data.get("phone") or "").strip()
        if len(phone) > 20:
            return Response({"detail": "Please enter a valid phone number."}, status=400)
        profile.phone = phone

    if "is_active" in data:
        customer.is_active = bool(data.get("is_active"))
        if not customer.is_active:
            Token.objects.filter(user=customer).delete()

    customer.save()
    profile.save()
    return Response(customer_payload(customer, profile.phone))


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_customer_bookings(request, pk):
    customer = User.objects.filter(pk=pk, is_staff=False).first()
    if customer is None:
        return Response({"detail": "Customer not found."}, status=404)

    bookings = Booking.objects.filter(user=customer).select_related("bike")
    return Response(
        BookingSerializer(bookings, many=True, context={"request": request}).data
    )