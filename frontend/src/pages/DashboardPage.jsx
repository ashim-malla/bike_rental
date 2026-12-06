import { useEffect, useMemo, useState } from "react"
import ConfirmDialog from "../components/ConfirmDialog"
import { API } from "../config"

const categoryBackgrounds = {
  scooter: "bg-[#d9e8ff]",
  street: "bg-[#e8e1ff]",
  adventure: "bg-[#dff1d8]",
}

const statusStyles = {
  pending: { label: "Pending", className: "bg-[#fff3cd] text-[#7a5a00]" },
  upcoming: { label: "Upcoming", className: "bg-[#e7f2df] text-[#34552d]" },
  active: { label: "On the road", className: "bg-[#d9ff57] text-[#10231d]" },
  completed: {
    label: "Completed",
    className: "bg-[#10231d]/10 text-[#10231d]/70",
  },
  maintenance: {
    label: "Maintenance",
    className: "bg-[#ede9fe] text-[#5b21b6]",
  },
  rejected: { label: "Rejected", className: "bg-[#ffe3df] text-[#8a2f25]" },
  cancelled: { label: "Cancelled", className: "bg-[#ffe3df] text-[#8a2f25]" },
}

const SIDEBAR_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: "grid" },
  { key: "browse", label: "Browse Bikes", icon: "bike" },
  { key: "bookings", label: "My Bookings", icon: "calendar" },
  { key: "active", label: "Active Rentals", icon: "route" },
  { key: "history", label: "Booking History", icon: "clock" },
  { key: "payments", label: "Payments", icon: "card" },
  { key: "notifications", label: "Notifications", icon: "bell" },
  { key: "reviews", label: "My Reviews", icon: "star" },
  { key: "profile", label: "My Profile", icon: "user" },
]

const formatNpr = (value) => `NPR ${Number(value).toLocaleString("en-NP")}`
const toDate = (value) => new Date(`${value}T00:00:00`)
const formatDate = (value) =>
  toDate(value).toLocaleDateString("en-NP", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

function getStatus(booking) {
  if (booking.status === "cancelled") return "cancelled"
  if (booking.status === "rejected") return "rejected"
  if (booking.status === "maintenance") return "maintenance"
  if (booking.status === "returned") return "completed"
  if (booking.status === "picked_up") return "active"
  if (booking.status === "pending") return "pending"
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (toDate(booking.return_date) < today) return "completed"
  if (toDate(booking.pickup_date) <= today) return "active"
  return "upcoming"
}

function DashIcon({ name, className = "h-4 w-4" }) {
  const paths = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    bike: (
      <>
        <circle cx="5.5" cy="17.5" r="3.5" />
        <circle cx="18.5" cy="17.5" r="3.5" />
        <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V14l-3-3 4-3 2 3h3" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    route: (
      <>
        <circle cx="6" cy="19" r="2.5" />
        <circle cx="18" cy="5" r="2.5" />
        <path d="M8.5 19H14a4 4 0 0 0 0-8H10a4 4 0 0 1 0-8h5.5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    card: (
      <>
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
        <path d="M2.5 10h19" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </>
    ),
    star: (
      <path d="M12 3l2.8 5.6 6.2.9-4.5 4.4 1.1 6.2L12 17.2 6.4 20.1l1.1-6.2L3 9.5l6.2-.9L12 3z" />
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
      </>
    ),
    logout: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="M16 17l5-5-5-5M21 12H9" />
      </>
    ),
  }

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function BookingCard({ booking, onCancel, cancellingId }) {
  const status = getStatus(booking)
  const style = statusStyles[status] || statusStyles.upcoming

  return (
    <article className="overflow-hidden rounded-[22px] bg-white shadow-[0_8px_30px_rgba(16,35,29,0.06)] sm:flex">
      <div
        className={`relative min-h-[120px] shrink-0 overflow-hidden sm:min-h-[136px] sm:w-44 lg:w-48 ${
          categoryBackgrounds[booking.bike.category] || "bg-[#f1f5ec]"
        }`}
      >
        {booking.bike.image ? (
          <img
            src={booking.bike.image}
            alt={`${booking.bike.brand} ${booking.bike.name}`}
            className="absolute inset-0 h-full w-full object-cover mix-blend-multiply"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-[#10231d]/40">
            No photo yet
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
              {booking.reference}
            </p>
            <h3 className="mt-0.5 text-lg font-bold tracking-[-0.03em]">
              {booking.bike.brand} {booking.bike.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#718078]">
              {booking.bike.engine}
              {booking.bike.registration_number &&
                ` · ${booking.bike.registration_number}`}
            </p>
          </div>
          <span
            className={`whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${style.className}`}
          >
            {style.label}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3 text-sm">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f1f5ec] text-[#607a54]">
            <DashIcon name="calendar" className="h-4 w-4" />
          </span>
          <p className="text-xs font-semibold sm:text-sm">
            {formatDate(booking.pickup_date)} –{" "}
            {formatDate(booking.return_date)}
            <span className="block text-xs font-normal text-[#718078]">
              {booking.rental_days}{" "}
              {booking.rental_days === 1 ? "day" : "days"} ·{" "}
              {booking.payment_method === "pickup"
                ? "Pay at pickup"
                : "Pay online"}
            </span>
          </p>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-4 border-t border-[#10231d]/10 pt-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
              Total
            </p>
            <p className="text-lg font-bold tracking-[-0.03em]">
              {formatNpr(booking.total_cost)}
            </p>
          </div>
          {onCancel && (status === "upcoming" || status === "pending") && (
            <button
              type="button"
              onClick={() => onCancel(booking)}
              disabled={cancellingId === booking.id}
              className="rounded-xl border border-[#10231d]/15 px-4 py-2 text-xs font-bold transition hover:bg-[#ffe3df] hover:text-[#8a2f25] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cancellingId === booking.id ? "Cancelling…" : "Cancel booking"}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

function EmptyState({ title, description, onBrowse }) {
  return (
    <div className="rounded-[24px] bg-white p-8 text-center shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-2 text-sm text-[#718078]">{description}</p>
      {onBrowse && (
        <button
          type="button"
          onClick={onBrowse}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold transition hover:bg-[#c7ef42]"
        >
          Browse motorbikes
          <DashIcon name="arrow" className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export default function DashboardPage({
  currentUser,
  onBrowse,
  onUserUpdated,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [cancellingId, setCancellingId] = useState(null)
  const [confirmBooking, setConfirmBooking] = useState(null)

  const [bookingFilter, setBookingFilter] = useState("all")

  const [reviews, setReviews] = useState({})
  const [reviewDrafts, setReviewDrafts] = useState({})
  const [reviewBusyId, setReviewBusyId] = useState(null)

  const [profileForm, setProfileForm] = useState({
    name: currentUser.name || "",
    email: currentUser.email || "",
    phone: currentUser.phone || "",
  })
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileMessage, setProfileMessage] = useState("")
  const [profileError, setProfileError] = useState("")

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  })
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState("")
  const [passwordError, setPasswordError] = useState("")

  useEffect(() => {
    const token = localStorage.getItem("spokeToken")
    let ignore = false

    Promise.all([
      fetch(`${API}/api/bookings/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => {
        if (!res.ok) throw new Error("Request failed")
        return res.json()
      }),
      fetch(`${API}/api/reviews/`, {
        headers: { Authorization: `Token ${token}` },
      })
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []),
    ])
      .then(([bookingData, reviewData]) => {
        if (ignore) return
        setBookings(bookingData)
        const byBooking = {}
        for (const r of reviewData) {
          byBooking[r.booking_id] = r
        }
        setReviews(byBooking)
      })
      .catch(() => {
        if (!ignore)
          setError(
            "Could not load your bookings. Is the Django server running?",
          )
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  const cancelBooking = async (booking) => {
    setCancellingId(booking.id)
    setError("")
    try {
      const token = localStorage.getItem("spokeToken")
      const res = await fetch(`${API}/api/bookings/${booking.id}/cancel/`, {
        method: "POST",
        headers: { Authorization: `Token ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.detail || "Could not cancel this booking.")
        return
      }
      setBookings((list) => list.map((b) => (b.id === data.id ? data : b)))
      setConfirmBooking(null)
    } catch {
      setError("Could not reach the server. Is Django running?")
    } finally {
      setCancellingId(null)
    }
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setProfileBusy(true)
    setProfileMessage("")
    setProfileError("")
    try {
      const token = localStorage.getItem("spokeToken")
      const res = await fetch(`${API}/api/auth/me/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(profileForm),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setProfileError(data.detail || "Could not update your profile.")
        return
      }
      onUserUpdated?.(data)
      setProfileMessage("Profile updated.")
    } catch {
      setProfileError("Could not reach the server. Is Django running?")
    } finally {
      setProfileBusy(false)
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    setPasswordBusy(true)
    setPasswordMessage("")
    setPasswordError("")
    try {
      const token = localStorage.getItem("spokeToken")
      const res = await fetch(`${API}/api/auth/change-password/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(passwordForm),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setPasswordError(data.detail || "Could not change your password.")
        return
      }
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      })
      setPasswordMessage("Password updated.")
    } catch {
      setPasswordError("Could not reach the server. Is Django running?")
    } finally {
      setPasswordBusy(false)
    }
  }

  const saveReview = async (bookingId) => {
    const draft = reviewDrafts[bookingId] || {}
    const rating = draft.rating || reviews[bookingId]?.rating || 5
    const comment = (draft.comment ?? reviews[bookingId]?.comment ?? "").trim()
    if (!comment) return
    setReviewBusyId(bookingId)
    setError("")
    try {
      const token = localStorage.getItem("spokeToken")
      const res = await fetch(`${API}/api/reviews/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ booking_id: bookingId, rating, comment }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.detail || "Could not save your review.")
        return
      }
      setReviews((prev) => ({ ...prev, [bookingId]: data }))
    } catch {
      setError("Could not reach the server. Is Django running?")
    } finally {
      setReviewBusyId(null)
    }
  }

  const counts = bookings.reduce(
    (total, booking) => {
      const st = getStatus(booking)
      if (st === "upcoming" || st === "active" || st === "pending") {
        total.upcoming += 1
      } else if (st === "completed") {
        total.completed += 1
      } else {
        total.cancelled += 1
      }
      return total
    },
    { upcoming: 0, completed: 0, cancelled: 0 },
  )

  const nextBooking = bookings
    .filter((b) => ["upcoming", "active", "pending"].includes(getStatus(b)))
    .sort((a, b) => toDate(a.pickup_date) - toDate(b.pickup_date))[0]

  const activeBookings = bookings.filter((b) =>
    ["active", "upcoming", "pending"].includes(getStatus(b)),
  )

  const historyBookings = bookings.filter((b) =>
    ["completed", "cancelled", "rejected", "maintenance"].includes(
      getStatus(b),
    ),
  )

  const completedBookings = bookings.filter(
    (b) => getStatus(b) === "completed",
  )

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === "all") return true
    const st = getStatus(b)
    if (bookingFilter === "upcoming") {
      return st === "upcoming" || st === "active" || st === "pending"
    }
    if (bookingFilter === "cancelled") {
      return st === "cancelled" || st === "rejected"
    }
    return st === bookingFilter
  })

  const notifications = useMemo(
    () =>
      bookings.map((booking) => {
        const st = getStatus(booking)
        const bikeName = `${booking.bike.brand} ${booking.bike.name}`
        if (st === "active") {
          return {
            id: booking.id,
            title: `Active rental: ${bikeName}`,
            detail: `Currently on the road. Scheduled return is ${formatDate(booking.return_date)}.`,
            badge: "Active",
            badgeClass: "bg-[#d9ff57] text-[#10231d]",
          }
        }
        if (st === "upcoming") {
          return {
            id: booking.id,
            title: `Upcoming trip: ${bikeName}`,
            detail: `Pickup on ${formatDate(booking.pickup_date)} (${booking.reference}).`,
            badge: "Confirmed",
            badgeClass: "bg-[#e7f2df] text-[#34552d]",
          }
        }
        if (st === "pending") {
          return {
            id: booking.id,
            title: `Booking pending: ${bikeName}`,
            detail: `Awaiting confirmation for ${formatDate(booking.pickup_date)} – ${formatDate(booking.return_date)}.`,
            badge: "Pending",
            badgeClass: "bg-[#fff3cd] text-[#7a5a00]",
          }
        }
        if (st === "completed") {
          return {
            id: booking.id,
            title: `Ride completed: ${bikeName}`,
            detail: `Returned on ${formatDate(booking.return_date)}. Share a review in My Reviews.`,
            badge: "Completed",
            badgeClass: "bg-[#10231d]/10 text-[#10231d]/70",
          }
        }
        return {
          id: booking.id,
          title: `Booking ${st}: ${bikeName}`,
          detail: `${booking.reference} · ${formatDate(booking.pickup_date)} – ${formatDate(booking.return_date)}.`,
          badge: statusStyles[st]?.label || "Updated",
          badgeClass: "bg-[#ffe3df] text-[#8a2f25]",
        }
      }),
    [bookings],
  )

  const totalPaidOnline = bookings
    .filter(
      (b) =>
        b.payment_method !== "pickup" &&
        !["cancelled", "rejected"].includes(getStatus(b)),
    )
    .reduce((sum, b) => sum + Number(b.total_cost || 0), 0)

  const totalPayAtPickup = bookings
    .filter(
      (b) =>
        b.payment_method === "pickup" &&
        !["cancelled", "rejected"].includes(getStatus(b)),
    )
    .reduce((sum, b) => sum + Number(b.total_cost || 0), 0)

  const firstName = currentUser.name.split(" ")[0]

  const handleNavClick = (key) => {
    if (key === "browse") {
      onBrowse()
      return
    }
    setActiveTab(key)
  }

  return (
    <main className="min-h-screen bg-[#f4f1e8] text-[#10231d]">
      <header className="bg-[#132a22] text-white">
        <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-10 sm:px-8 lg:px-12 lg:pb-14 lg:pt-12">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#d9ff57]">
            Customer dashboard
          </p>
          <h1 className="text-4xl font-semibold leading-[0.98] tracking-[-0.05em] sm:text-6xl">
            Hello, {firstName},{" "}
            <span className="font-serif italic text-[#d9ff57]">
              ready to ride?
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
            Manage your bookings, active rentals, payments, reviews and profile
            from one place.
          </p>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[270px_1fr] lg:items-start lg:px-12 lg:py-12">
        <aside className="rounded-[26px] bg-white p-5 shadow-[0_10px_35px_rgba(16,35,29,0.06)] lg:sticky lg:top-6">
          <div className="flex items-center gap-3.5 border-b border-[#10231d]/10 pb-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#10231d] text-sm font-bold text-[#d9ff57]">
              {currentUser.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{currentUser.name}</p>
              <p className="truncate text-xs text-[#718078]">
                {currentUser.email}
              </p>
            </div>
          </div>

          <nav
            aria-label="Customer dashboard navigation"
            className="mt-4 space-y-1"
          >
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = activeTab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#10231d] text-[#d9ff57]"
                      : "text-[#10231d]/80 hover:bg-[#f4f1e8] hover:text-[#10231d]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <DashIcon name={item.icon} className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.key === "notifications" && notifications.length > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-[#d9ff57] text-[#10231d]"
                          : "bg-[#10231d]/10 text-[#10231d]"
                      }`}
                    >
                      {notifications.length}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <div className="mt-4 border-t border-[#10231d]/10 pt-4">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#8a2f25] transition hover:bg-[#ffe3df]"
            >
              <DashIcon name="logout" className="h-4 w-4 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          {error && (
            <p
              className="rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
              role="alert"
            >
              {error}
            </p>
          )}

          {activeTab === "dashboard" && (
            <>
              <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-[#10231d]/10">
                {[
                  ["Upcoming", counts.upcoming],
                  ["Completed", counts.completed],
                  ["Cancelled", counts.cancelled],
                ].map(([label, value]) => (
                  <div key={label} className="bg-[#f8f6ef] p-5 sm:p-6">
                    <p className="text-3xl font-semibold tracking-[-0.045em]">
                      {loading ? "–" : value}
                    </p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              <section className="overflow-hidden rounded-[26px] bg-white shadow-[0_10px_35px_rgba(16,35,29,0.06)]">
                <div className="p-6 sm:p-8">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                    Next trip
                  </p>
                </div>

                {nextBooking ? (
                  <div className="sm:flex">
                    <div
                      className={`relative min-h-[170px] shrink-0 overflow-hidden sm:w-56 ${
                        categoryBackgrounds[nextBooking.bike.category] ||
                        "bg-[#f1f5ec]"
                      }`}
                    >
                      {nextBooking.bike.image ? (
                        <img
                          src={nextBooking.bike.image}
                          alt={`${nextBooking.bike.brand} ${nextBooking.bike.name}`}
                          className="absolute inset-0 h-full w-full object-cover mix-blend-multiply"
                        />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-[#10231d]/40">
                          No photo yet
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6 sm:p-8 sm:pt-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                        {nextBooking.reference}
                      </p>
                      <h3 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                        {nextBooking.bike.brand} {nextBooking.bike.name}
                      </h3>
                      <div className="mt-4 flex items-center gap-3 text-sm">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1f5ec] text-[#607a54]">
                          <DashIcon name="calendar" className="h-4 w-4" />
                        </span>
                        <p className="font-semibold">
                          {formatDate(nextBooking.pickup_date)} –{" "}
                          {formatDate(nextBooking.return_date)}
                          <span className="block text-xs font-normal text-[#718078]">
                            {nextBooking.rental_days}{" "}
                            {nextBooking.rental_days === 1 ? "day" : "days"} ·{" "}
                            {formatNpr(nextBooking.total_cost)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="px-6 pb-8 sm:px-8">
                    <p className="text-lg font-bold">
                      {loading ? "Loading…" : "No upcoming trips."}
                    </p>
                    {!loading && (
                      <p className="mt-2 text-sm text-[#718078]">
                        Pick a motorbike and your next trip will show up here.
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-3 border-t border-[#10231d]/10 p-6 sm:px-8">
                  <button
                    type="button"
                    onClick={() => setActiveTab("bookings")}
                    className="flex items-center gap-2 rounded-full bg-[#10231d] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1e3b31]"
                  >
                    View all my bookings
                    <DashIcon name="arrow" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onBrowse}
                    className="flex items-center gap-2 rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold transition hover:bg-[#c7ef42]"
                  >
                    Book a motorbike
                    <DashIcon name="arrow" className="h-4 w-4" />
                  </button>
                </div>
              </section>
            </>
          )}

          {activeTab === "bookings" && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 rounded-[22px] bg-white p-5 shadow-[0_8px_30px_rgba(16,35,29,0.06)] sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                    My bookings
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                    {filteredBookings.length}{" "}
                    {filteredBookings.length === 1 ? "booking" : "bookings"}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ["all", "All"],
                    ["upcoming", "Upcoming"],
                    ["completed", "Completed"],
                    ["cancelled", "Cancelled"],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setBookingFilter(key)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        bookingFilter === key
                          ? "bg-[#10231d] text-white"
                          : "text-[#627069] hover:bg-black/5"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <p className="text-sm text-[#718078]">Loading your bookings…</p>
              ) : filteredBookings.length === 0 ? (
                <EmptyState
                  title="No bookings found."
                  description="Pick a motorbike and your reservation will show up here."
                  onBrowse={onBrowse}
                />
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      onCancel={setConfirmBooking}
                      cancellingId={cancellingId}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "active" && (
            <div className="space-y-5">
              <div className="rounded-[22px] bg-white p-5 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                  Active rentals
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                  {activeBookings.length}{" "}
                  {activeBookings.length === 1
                    ? "active or upcoming rental"
                    : "active & upcoming rentals"}
                </h2>
              </div>

              {loading ? (
                <p className="text-sm text-[#718078]">Loading rentals…</p>
              ) : activeBookings.length === 0 ? (
                <EmptyState
                  title="No active rentals right now."
                  description="When you book or pick up a motorbike, it will appear here."
                  onBrowse={onBrowse}
                />
              ) : (
                <div className="space-y-4">
                  {activeBookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      onCancel={setConfirmBooking}
                      cancellingId={cancellingId}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-5">
              <div className="rounded-[22px] bg-white p-5 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                  Booking history
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                  {historyBookings.length} past{" "}
                  {historyBookings.length === 1 ? "booking" : "bookings"}
                </h2>
              </div>

              {loading ? (
                <p className="text-sm text-[#718078]">Loading history…</p>
              ) : historyBookings.length === 0 ? (
                <EmptyState
                  title="No past bookings yet."
                  description="Completed or cancelled rides will appear here."
                  onBrowse={onBrowse}
                />
              ) : (
                <div className="space-y-4">
                  {historyBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[22px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                    Paid online
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-[-0.03em]">
                    {formatNpr(totalPaidOnline)}
                  </p>
                </div>
                <div className="rounded-[22px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                    Pay at pickup
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-[-0.03em]">
                    {formatNpr(totalPayAtPickup)}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                <div className="border-b border-[#10231d]/10 p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                    Payment ledger
                  </p>
                </div>
                {bookings.length === 0 ? (
                  <p className="p-6 text-sm text-[#718078]">
                    No payment records yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#10231d]/10">
                    {bookings.map((booking) => {
                      const st = getStatus(booking)
                      const style = statusStyles[st] || statusStyles.upcoming
                      return (
                        <div
                          key={booking.id}
                          className="flex flex-wrap items-center justify-between gap-4 p-5"
                        >
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                              {booking.reference}
                            </p>
                            <p className="font-bold">
                              {booking.bike.brand} {booking.bike.name}
                            </p>
                            <p className="text-xs text-[#718078]">
                              {formatDate(booking.pickup_date)} –{" "}
                              {formatDate(booking.return_date)} ·{" "}
                              {booking.payment_method === "pickup"
                                ? "Pay at pickup"
                                : "Online payment"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">
                              {formatNpr(booking.total_cost)}
                            </p>
                            <span
                              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${style.className}`}
                            >
                              {style.label}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div className="rounded-[22px] bg-white p-5 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                  Notifications
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                  Trip & booking updates
                </h2>
              </div>

              {notifications.length === 0 ? (
                <EmptyState
                  title="You're all caught up."
                  description="Updates about your pickups, returns and booking status will appear here."
                  onBrowse={onBrowse}
                />
              ) : (
                <div className="space-y-3">
                  {notifications.map((note) => (
                    <div
                      key={note.id}
                      className="flex items-start justify-between gap-4 rounded-[20px] bg-white p-5 shadow-[0_8px_30px_rgba(16,35,29,0.06)]"
                    >
                      <div>
                        <p className="font-bold">{note.title}</p>
                        <p className="mt-1 text-sm text-[#718078]">
                          {note.detail}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${note.badgeClass}`}
                      >
                        {note.badge}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-5">
              <div className="rounded-[22px] bg-white p-5 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                  My reviews
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                  Rate your completed rides
                </h2>
              </div>

              {completedBookings.length === 0 ? (
                <EmptyState
                  title="No completed rides to review yet."
                  description="Once you return a rented motorbike, you can leave a rating and review here."
                  onBrowse={onBrowse}
                />
              ) : (
                <div className="space-y-4">
                  {completedBookings.map((booking) => {
                    const saved = reviews[booking.id]
                    const draft = reviewDrafts[booking.id] || {}
                    const currentRating = draft.rating ?? saved?.rating ?? 5
                    const currentComment =
                      draft.comment ?? saved?.comment ?? ""

                    return (
                      <div
                        key={booking.id}
                        className="rounded-[22px] bg-white p-5 shadow-[0_8px_30px_rgba(16,35,29,0.06)]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                              {booking.reference} ·{" "}
                              {formatDate(booking.pickup_date)} –{" "}
                              {formatDate(booking.return_date)}
                            </p>
                            <h3 className="mt-0.5 text-lg font-bold">
                              {booking.bike.brand} {booking.bike.name}
                            </h3>
                          </div>
                          {saved && (
                            <span className="rounded-full bg-[#e7f2df] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#34552d]">
                              Reviewed ({saved.rating}/5)
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [booking.id]: {
                                    ...prev[booking.id],
                                    rating: star,
                                  },
                                }))
                              }
                              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                star <= currentRating
                                  ? "bg-[#d9ff57] text-[#10231d]"
                                  : "bg-[#f4f1e8] text-[#718078]"
                              }`}
                            >
                              {star}★
                            </button>
                          ))}
                        </div>

                        <textarea
                          rows={2}
                          value={currentComment}
                          onChange={(e) =>
                            setReviewDrafts((prev) => ({
                              ...prev,
                              [booking.id]: {
                                ...prev[booking.id],
                                comment: e.target.value,
                              },
                            }))
                          }
                          placeholder="Share how the motorbike performed on your trip…"
                          className="mt-3 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm outline-none focus:border-[#10231d]"
                        />

                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => saveReview(booking.id)}
                            disabled={
                              !currentComment.trim() ||
                              reviewBusyId === booking.id
                            }
                            className="rounded-full bg-[#10231d] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1e3b31] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {reviewBusyId === booking.id
                              ? "Saving…"
                              : saved
                                ? "Update review"
                                : "Save review"}
                          </button>
                        </div>

                        {saved?.admin_reply && (
                          <div className="mt-4 rounded-xl border border-[#10231d]/10 bg-[#f1f5ec] p-4">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#607a54]">
                              Reply from Pokhara Wheels
                            </p>
                            <p className="mt-1 text-sm text-[#10231d]">
                              {saved.admin_reply}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={saveProfile}
                className="rounded-[26px] bg-white p-6 shadow-[0_10px_35px_rgba(16,35,29,0.06)]"
              >
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                  My profile
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                  Personal details
                </h2>

                {profileMessage && (
                  <p className="mt-4 rounded-xl bg-[#e7f2df] px-4 py-2.5 text-sm font-semibold text-[#34552d]">
                    {profileMessage}
                  </p>
                )}
                {profileError && (
                  <p className="mt-4 rounded-xl bg-[#ffe3df] px-4 py-2.5 text-sm font-semibold text-[#8a2f25]">
                    {profileError}
                  </p>
                )}

                <div className="mt-5 space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
                    Full name
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
                      required
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
                    Email
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm((f) => ({ ...f, email: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
                      required
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
                    Phone
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((f) => ({ ...f, phone: e.target.value }))
                      }
                      placeholder="Add phone number"
                      className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={profileBusy}
                  className="mt-6 rounded-full bg-[#10231d] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1e3b31] disabled:opacity-50"
                >
                  {profileBusy ? "Saving…" : "Save changes"}
                </button>
              </form>

              <form
                onSubmit={savePassword}
                className="rounded-[26px] bg-white p-6 shadow-[0_10px_35px_rgba(16,35,29,0.06)]"
              >
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                  Security
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                  Change password
                </h2>

                {passwordMessage && (
                  <p className="mt-4 rounded-xl bg-[#e7f2df] px-4 py-2.5 text-sm font-semibold text-[#34552d]">
                    {passwordMessage}
                  </p>
                )}
                {passwordError && (
                  <p className="mt-4 rounded-xl bg-[#ffe3df] px-4 py-2.5 text-sm font-semibold text-[#8a2f25]">
                    {passwordError}
                  </p>
                )}

                <div className="mt-5 space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
                    Current password
                    <input
                      type="password"
                      value={passwordForm.current_password}
                      onChange={(e) =>
                        setPasswordForm((f) => ({
                          ...f,
                          current_password: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
                      required
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
                    New password
                    <input
                      type="password"
                      value={passwordForm.new_password}
                      onChange={(e) =>
                        setPasswordForm((f) => ({
                          ...f,
                          new_password: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
                      required
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
                    Confirm new password
                    <input
                      type="password"
                      value={passwordForm.confirm_password}
                      onChange={(e) =>
                        setPasswordForm((f) => ({
                          ...f,
                          confirm_password: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
                      required
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={passwordBusy}
                  className="mt-6 rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold text-[#10231d] transition hover:bg-[#c7ef42] disabled:opacity-50"
                >
                  {passwordBusy ? "Updating…" : "Update password"}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(confirmBooking)}
        title={
          confirmBooking
            ? `Cancel booking ${confirmBooking.reference}?`
            : "Cancel booking?"
        }
        description={
          confirmBooking
            ? `This will cancel your reservation for ${confirmBooking.bike.brand} ${confirmBooking.bike.name} (${formatDate(confirmBooking.pickup_date)} – ${formatDate(confirmBooking.return_date)}).`
            : ""
        }
        confirmLabel="Yes, cancel booking"
        cancelLabel="Keep booking"
        busy={Boolean(confirmBooking && cancellingId === confirmBooking.id)}
        onClose={() => setConfirmBooking(null)}
        onConfirm={() => {
          if (confirmBooking) cancelBooking(confirmBooking)
        }}
      />
    </main>
  )
}
