import { useCallback, useEffect, useRef, useState } from "react"
import AdminAccountSection from "../components/AdminAccountSection"
import AdminReportsSection from "../components/AdminReportsSection"
import BikeFormModal from "../components/BikeFormModal"
import ConfirmDialog from "../components/ConfirmDialog"
import CustomerManageModal from "../components/CustomerManageModal"
import { API } from "../config"

const tabs = [
  { key: "overview", label: "Dashboard", icon: "grid" },
  { key: "bikes", label: "Manage Bikes", icon: "bike" },
  { key: "bookings", label: "Manage Bookings", icon: "calendar" },
  { key: "customers", label: "Manage Customers", icon: "users" },
  { key: "payments", label: "Payments", icon: "card" },
  { key: "reviews", label: "Reviews", icon: "star" },
  { key: "reports", label: "Reports & Analytics", icon: "chart" },
  { key: "account", label: "Profile & Security", icon: "user" },
]

function AdminIcon({ name, className = "h-4 w-4" }) {
  const paths = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    bike: (
      <>
        <circle cx="5.5" cy="17.5" r="3.5" />
        <circle cx="18.5" cy="17.5" r="3.5" />
        <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V14l-3-3 4-3 2 3h3" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="M7 14l4-4 4 3 5-6" />
      </>
    ),
    card: (
      <>
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
        <path d="M2.5 10h19" />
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

const bookingStatusFilters = [
  { key: "all", label: "All" },
  { key: "active", label: "On the road" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "maintenance", label: "Maintenance" },
  { key: "upcoming", label: "Upcoming" },
  { key: "pending", label: "Pending" },
  { key: "rejected", label: "Rejected" },
]

const bikeCategoryFilters = [
  { key: "all", label: "All categories" },
  { key: "scooter", label: "Scooter" },
  { key: "street", label: "Street" },
  { key: "adventure", label: "Adventure" },
]

const statusBadgeMap = {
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

const formatNpr = (value) => `NPR ${Number(value).toLocaleString("en-NP")}`
const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-NP", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

function getTodayIso() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

function getBookingLifecycle(booking, todayIso) {
  if (booking.status === "cancelled") return "cancelled"
  if (booking.status === "rejected") return "rejected"
  if (booking.status === "maintenance") return "maintenance"
  if (booking.status === "returned") return "completed"
  if (booking.status === "picked_up") return "active"
  if (booking.status === "pending") return "pending"
  if (booking.return_date < todayIso) return "completed"
  if (booking.pickup_date <= todayIso) return "active"
  return "upcoming"
}

function escapeCsv(value) {
  const str = String(value ?? "")
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

function downloadBookingsCsv(rows) {
  const headers = [
    "Reference",
    "Customer",
    "Email",
    "Phone",
    "Motorbike",
    "Registration",
    "Pickup Date",
    "Return Date",
    "Days",
    "Payment Method",
    "Total (NPR)",
    "Status",
  ]
  const lines = [
    headers.join(","),
    ...rows.map((b) =>
      [
        b.reference,
        b.customer.name,
        b.customer.email,
        b.customer.phone || "",
        `${b.bike.brand} ${b.bike.name}`,
        b.bike.registration_number || "",
        b.pickup_date,
        b.return_date,
        b.rental_days,
        b.payment_method,
        b.total_cost,
        b.status,
      ]
        .map(escapeCsv)
        .join(","),
    ),
  ]
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `spoke-bookings-${getTodayIso()}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// One helper for every admin request: adds the token and turns errors into messages
async function api(path, options = {}) {
  const isFormData = options.body instanceof FormData
  const res = await fetch(`${API}/api/admin/${path}`, {
    ...options,
    headers: {
      Authorization: `Token ${localStorage.getItem("spokeToken")}`,
      ...(!isFormData && { "Content-Type": "application/json" }),
      ...options.headers,
    },
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(
      data.detail ||
        Object.values(data).flat().find((v) => typeof v === "string") ||
        "Something went wrong.",
    )
  }
  return data
}

function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto rounded-[24px] bg-white shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="border-b border-[#10231d]/10 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-5 py-4">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function Pill({ good, children, className }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
        className ??
        (good ? "bg-[#e7f2df] text-[#34552d]" : "bg-[#ffe3df] text-[#8a2f25]")
      }`}
    >
      {children}
    </span>
  )
}

function FilterDropdown({ activeCount, onReset, children }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
          activeCount > 0
            ? "border-[#10231d] bg-[#10231d] text-white"
            : "border-[#10231d]/15 bg-white text-[#10231d] hover:bg-[#f8f6ef]"
        }`}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
        <span>Filter</span>
        {activeCount > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#d9ff57] px-1.5 text-[10px] font-bold text-[#10231d]">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-72 rounded-2xl border border-[#10231d]/10 bg-white p-4 shadow-xl">
          <div className="space-y-4">{children}</div>
          <div className="mt-4 flex items-center justify-between border-t border-[#10231d]/10 pt-3">
            <button
              type="button"
              onClick={onReset}
              disabled={activeCount === 0}
              className="text-xs font-bold text-[#607a54] hover:underline disabled:opacity-40 disabled:no-underline"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-[#10231d] px-3 py-1.5 text-xs font-bold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function BookingsTable({ rows, todayIso, onUpdateStatus, busyId }) {
  const headers = [
    "Reference",
    "Customer",
    "Motorbike",
    "Dates",
    "Payment",
    "Total",
    "Status",
  ]

  const selectableStatuses = new Set([
    "picked_up",
    "returned",
    "cancelled",
    "maintenance",
  ])

  return (
    <Table headers={headers}>
      {rows.map((b) => {
        const lifecycle = getBookingLifecycle(b, todayIso)
        const badge = statusBadgeMap[lifecycle]
        const isBusy = busyId === `b${b.id}`
        return (
          <tr key={b.id} className="border-b border-[#10231d]/5 last:border-0">
            <td className="px-5 py-4 font-bold">{b.reference}</td>
            <td className="px-5 py-4">
              <span className="font-semibold">{b.customer.name}</span>
              <span className="block text-xs text-[#718078]">
                {b.customer.email}
                {b.customer.phone ? ` · ${b.customer.phone}` : ""}
              </span>
            </td>
            <td className="px-5 py-4">
              <span>
                {b.bike.brand} {b.bike.name}
              </span>
              {b.bike.registration_number && (
                <span className="block text-xs text-[#718078]">
                  {b.bike.registration_number}
                </span>
              )}
            </td>
            <td className="px-5 py-4">
              {formatDate(b.pickup_date)} – {formatDate(b.return_date)}
              <span className="block text-xs text-[#718078]">
                {b.rental_days} {b.rental_days === 1 ? "day" : "days"}
              </span>
            </td>
            <td className="px-5 py-4 text-xs font-semibold text-[#627069]">
              {b.payment_method === "pickup" ? "Pay at pickup" : "Pay online"}
            </td>
            <td className="px-5 py-4 font-semibold">
              {formatNpr(b.total_cost)}
            </td>
            <td className="px-5 py-4">
              {onUpdateStatus ? (
                <select
                  aria-label={`Change status for ${b.reference}`}
                  value={b.status}
                  disabled={isBusy}
                  onChange={(e) => onUpdateStatus(b, e.target.value)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] outline-none transition disabled:opacity-50 ${badge.className}`}
                >
                  {!selectableStatuses.has(b.status) && (
                    <option value={b.status} hidden>
                      {badge.label}
                    </option>
                  )}
                  <option value="picked_up" className="bg-white text-[#10231d]">
                    On the road
                  </option>
                  <option value="returned" className="bg-white text-[#10231d]">
                    Completed
                  </option>
                  <option value="cancelled" className="bg-white text-[#10231d]">
                    Cancelled
                  </option>
                  <option value="maintenance" className="bg-white text-[#10231d]">
                    Maintenance
                  </option>
                </select>
              ) : (
                <Pill className={badge.className}>{badge.label}</Pill>
              )}
            </td>
          </tr>
        )
      })}
      {rows.length === 0 && (
        <tr>
          <td
            colSpan={headers.length}
            className="px-5 py-8 text-center text-[#718078]"
          >
            No matching bookings found.
          </td>
        </tr>
      )}
    </Table>
  )
}

// Editable rate: the Save button only appears once the number has changed
function RateCell({ bike, onSave, busy }) {
  const [value, setValue] = useState(String(bike.rate))
  const parsed = Number(value)
  const valid = Number.isInteger(parsed) && parsed >= 1
  const changed = value !== "" && parsed !== bike.rate

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min="1"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-24 rounded-lg border border-[#10231d]/15 px-3 py-2 text-sm outline-none focus:border-[#607a54]"
      />
      {changed && (
        <button
          onClick={() => onSave(bike, { rate: parsed })}
          disabled={busy || !valid}
          className="rounded-lg bg-[#d9ff57] px-3 py-2 text-xs font-bold disabled:opacity-50"
        >
          Save
        </button>
      )}
    </div>
  )
}

export default function AdminDashboardPage({
  currentUser,
  onUserUpdated,
  onLogout,
}) {
  const [tab, setTab] = useState("overview")
  const [bookings, setBookings] = useState([])
  const [bikes, setBikes] = useState([])
  const [customers, setCustomers] = useState([])
  const [reviews, setReviews] = useState([])
  const [replyDrafts, setReplyDrafts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState(null)

  const [bookingSearch, setBookingSearch] = useState("")
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [bookingDateFrom, setBookingDateFrom] = useState("")
  const [bookingDateTo, setBookingDateTo] = useState("")

  const [bikeSearch, setBikeSearch] = useState("")
  const [bikeCategoryFilter, setBikeCategoryFilter] = useState("all")
  const [bikeAvailabilityFilter, setBikeAvailabilityFilter] = useState("all")
  const [editingBike, setEditingBike] = useState(null)
  const [creatingBike, setCreatingBike] = useState(false)

  const [customerSearch, setCustomerSearch] = useState("")
  const [customerSort, setCustomerSort] = useState("newest")
  const [managingCustomer, setManagingCustomer] = useState(null)
  const [confirmCancelBooking, setConfirmCancelBooking] = useState(null)
  const [confirmDeleteBike, setConfirmDeleteBike] = useState(null)

  useEffect(() => {
    let ignore = false
    Promise.all([
      api("bookings/"),
      api("bikes/"),
      api("customers/"),
      api("reviews/").catch(() => []),
    ])
      .then(([b, k, c, r]) => {
        if (ignore) return
        setBookings(b)
        setBikes(k)
        setCustomers(c)
        setReviews(r)
      })
      .catch((e) => {
        if (!ignore) setError(e.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  const handleBookingStatusChange = (booking, status) => {
    if (status === "cancelled" && booking.status !== "cancelled") {
      setConfirmCancelBooking(booking)
      return
    }
    updateBookingStatus(booking, status)
  }

  const updateBookingStatus = async (booking, status) => {
    setBusyId(`b${booking.id}`)
    setError("")
    try {
      const updated = await api(`bookings/${booking.id}/status/`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })
      setBookings((list) =>
        list.map((b) => (b.id === updated.id ? updated : b)),
      )
      setConfirmCancelBooking(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const updatePaymentMethod = async (booking, paymentMethod) => {
    setBusyId(`p${booking.id}`)
    setError("")
    try {
      const updated = await api(`bookings/${booking.id}/status/`, {
        method: "PATCH",
        body: JSON.stringify({ payment_method: paymentMethod }),
      })
      setBookings((list) =>
        list.map((b) => (b.id === updated.id ? updated : b)),
      )
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const submitReviewReply = async (reviewId) => {
    const reply = (
      replyDrafts[reviewId] ??
      reviews.find((r) => r.id === reviewId)?.admin_reply ??
      ""
    ).trim()
    if (!reply) return
    setBusyId(`r${reviewId}`)
    setError("")
    try {
      const updated = await api(`reviews/${reviewId}/`, {
        method: "PATCH",
        body: JSON.stringify({ admin_reply: reply }),
      })
      setReviews((list) =>
        list.map((r) => (r.id === updated.id ? updated : r)),
      )
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const fetchCustomerHistory = useCallback(
    (customerId) => api(`customers/${customerId}/bookings/`),
    [],
  )

  const saveCustomer = async (customerId, payload) => {
    setBusyId(`c${customerId}`)
    setError("")
    try {
      const updated = await api(`customers/${customerId}/`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      })
      setCustomers((list) =>
        list.map((c) => (c.id === updated.id ? updated : c)),
      )
      setManagingCustomer(null)
    } finally {
      setBusyId(null)
    }
  }

  const updateBike = async (bike, changes) => {
    setBusyId(`k${bike.id}`)
    setError("")
    try {
      const updated = await api(`bikes/${bike.id}/`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      })
      setBikes((list) => list.map((b) => (b.id === updated.id ? updated : b)))
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const saveBikeFromModal = async (payload, bikeId) => {
    setBusyId(bikeId ? `k${bikeId}` : "new-bike")
    setError("")
    try {
      const body = payload instanceof FormData ? payload : JSON.stringify(payload)
      if (bikeId) {
        const updated = await api(`bikes/${bikeId}/`, {
          method: "PATCH",
          body,
        })
        setBikes((list) => list.map((b) => (b.id === updated.id ? updated : b)))
        setEditingBike(null)
      } else {
        const created = await api("bikes/", {
          method: "POST",
          body,
        })
        setBikes((list) => [created, ...list])
        setCreatingBike(false)
      }
    } finally {
      setBusyId(null)
    }
  }

  const deleteBike = async (bike) => {
    setBusyId(`k${bike.id}`)
    setError("")
    try {
      await api(`bikes/${bike.id}/`, { method: "DELETE" })
      setBikes((list) => list.filter((b) => b.id !== bike.id))
      setConfirmDeleteBike(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const todayIso = getTodayIso()
  const paidBookings = bookings.filter((b) =>
    ["confirmed", "picked_up", "returned"].includes(b.status),
  )
  const activeToday = bookings.filter(
    (b) =>
      b.status === "picked_up" ||
      (b.status === "confirmed" &&
        b.pickup_date <= todayIso &&
        b.return_date >= todayIso),
  )
  const pickupsToday = bookings.filter(
    (b) =>
      ["confirmed", "pending"].includes(b.status) &&
      b.pickup_date === todayIso,
  )
  const returnsToday = bookings.filter(
    (b) =>
      ["confirmed", "picked_up"].includes(b.status) &&
      b.return_date === todayIso,
  )
  const revenue = paidBookings.reduce((sum, b) => sum + b.total_cost, 0)
  const recent = [...bookings]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  const categoryRevenue = ["scooter", "street", "adventure"].map((cat) => {
    const items = paidBookings.filter((b) => b.bike.category === cat)
    const total = items.reduce((sum, b) => sum + b.total_cost, 0)
    const share = revenue > 0 ? Math.round((total / revenue) * 100) : 0
    return { category: cat, count: items.length, total, share }
  })

  const bookingLifecycleCounts = bookings.reduce(
    (acc, b) => {
      acc[getBookingLifecycle(b, todayIso)] += 1
      return acc
    },
    {
      pending: 0,
      active: 0,
      upcoming: 0,
      completed: 0,
      maintenance: 0,
      rejected: 0,
      cancelled: 0,
    },
  )

  const filteredBookings = bookings.filter((b) => {
    const lifecycle = getBookingLifecycle(b, todayIso)
    if (bookingStatusFilter !== "all" && lifecycle !== bookingStatusFilter) {
      return false
    }
    if (paymentFilter !== "all" && b.payment_method !== paymentFilter) {
      return false
    }
    if (bookingDateFrom && b.return_date < bookingDateFrom) {
      return false
    }
    if (bookingDateTo && b.pickup_date > bookingDateTo) {
      return false
    }
    const q = bookingSearch.trim().toLowerCase()
    if (!q) return true
    return [
      b.reference,
      b.customer.name,
      b.customer.email,
      b.customer.phone,
      b.bike.brand,
      b.bike.name,
      b.bike.registration_number,
    ]
      .filter(Boolean)
      .some((val) => val.toLowerCase().includes(q))
  })

  const filteredBikes = bikes.filter((bike) => {
    if (bikeCategoryFilter !== "all" && bike.category !== bikeCategoryFilter) {
      return false
    }
    if (
      bikeAvailabilityFilter === "available" &&
      !bike.availability
    ) {
      return false
    }
    if (
      bikeAvailabilityFilter === "unavailable" &&
      bike.availability
    ) {
      return false
    }
    const q = bikeSearch.trim().toLowerCase()
    if (!q) return true
    return [bike.brand, bike.name, bike.engine, bike.registration_number]
      .filter(Boolean)
      .some((val) => val.toLowerCase().includes(q))
  })

  const filteredCustomers = [...customers]
    .filter((c) => {
      const q = customerSearch.trim().toLowerCase()
      if (!q) return true
      return [c.name, c.email, c.phone]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q))
    })
    .sort((a, b) => {
      if (customerSort === "bookings") return b.booking_count - a.booking_count
      if (customerSort === "spend") {
        return (b.total_spent ?? 0) - (a.total_spent ?? 0)
      }
      return b.joined.localeCompare(a.joined)
    })

  return (
    <main className="min-h-screen bg-[#f4f1e8] text-[#10231d]">
      <header className="bg-[#132a22] text-white">
        <div className="mx-auto max-w-[1440px] px-5 pb-14 pt-10 sm:px-8 lg:px-12">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#d9ff57]">
            Admin dashboard
          </p>
          <h1 className="text-5xl font-semibold leading-[0.96] tracking-[-0.055em] sm:text-6xl">
            Welcome back,
            <br />
            <span className="font-serif italic text-[#d9ff57]">
              {currentUser.name}.
            </span>
          </h1>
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
            aria-label="Admin dashboard navigation"
            className="mt-4 space-y-1"
          >
            {tabs.map((t) => {
              const isActive = tab === t.key
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#10231d] text-[#d9ff57]"
                      : "text-[#10231d]/80 hover:bg-[#f4f1e8] hover:text-[#10231d]"
                  }`}
                >
                  <AdminIcon name={t.icon} className="h-4 w-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </nav>

          {onLogout && (
            <div className="mt-4 border-t border-[#10231d]/10 pt-4">
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#8a2f25] transition hover:bg-[#ffe3df]"
              >
                <AdminIcon name="logout" className="h-4 w-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </aside>

        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                {tabs.find((t) => t.key === tab)?.label || "Overview"}
              </p>
            </div>
            <button
              onClick={() => {
                setTab("bikes")
                setCreatingBike(true)
              }}
              className="rounded-full bg-[#d9ff57] px-5 py-2.5 text-xs font-bold text-[#10231d] transition hover:bg-[#c7ef42]"
            >
              + Add motorbike
            </button>
          </div>

          {error && (
            <p
              className="rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
              role="alert"
            >
              {error}
            </p>
          )}
          {loading && <p className="text-sm text-[#718078]">Loading…</p>}

        {!loading && tab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#10231d]/10 lg:grid-cols-5">
              {[
                ["Total bookings", bookings.length],
                ["On the road today", activeToday.length],
                ["Confirmed revenue", formatNpr(revenue)],
                [
                  "Bikes available",
                  `${bikes.filter((b) => b.availability).length}/${bikes.length}`,
                ],
                ["Customers", customers.length],
              ].map(([label, value]) => (
                <div key={label} className="bg-[#f8f6ef] p-5 sm:p-6">
                  <p className="text-2xl font-semibold tracking-[-0.045em]">
                    {value}
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="grid gap-6 sm:grid-cols-2">
                {[
                  {
                    title: "Pickups today",
                    empty: "No pickups scheduled today.",
                    rows: pickupsToday,
                  },
                  {
                    title: "Returns due today",
                    empty: "No returns scheduled today.",
                    rows: returnsToday,
                  },
                ].map((panel) => (
                  <div
                    key={panel.title}
                    className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold tracking-[-0.03em]">
                        {panel.title}
                      </h2>
                      <span className="rounded-full bg-[#f4f1e8] px-3 py-1 text-xs font-bold">
                        {panel.rows.length}
                      </span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {panel.rows.length === 0 ? (
                        <p className="text-xs text-[#718078]">{panel.empty}</p>
                      ) : (
                        panel.rows.map((b) => (
                          <div
                            key={b.id}
                            className="rounded-xl bg-[#f8f6ef] p-3.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold">{b.reference}</span>
                              <span className="font-semibold text-[#607a54]">
                                {b.bike.brand} {b.bike.name}
                              </span>
                            </div>
                            <p className="mt-1 text-[#5f6a65]">
                              {b.customer.name}
                              {b.customer.phone ? ` · ${b.customer.phone}` : ""}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                <h2 className="text-lg font-bold tracking-[-0.03em]">
                  Revenue by category
                </h2>
                <div className="mt-5 space-y-4">
                  {categoryRevenue.map((item) => (
                    <div key={item.category}>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-bold capitalize">
                          {item.category}{" "}
                          <span className="font-normal text-[#718078]">
                            ({item.count} {item.count === 1 ? "booking" : "bookings"})
                          </span>
                        </span>
                        <span className="font-semibold">
                          {formatNpr(item.total)} ({item.share}%)
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#f4f1e8]">
                        <div
                          className="h-full rounded-full bg-[#132a22]"
                          style={{ width: `${item.share}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-xl font-bold tracking-[-0.03em]">
                Recent bookings
              </h2>
              <BookingsTable rows={recent} todayIso={todayIso} />
            </div>
          </div>
        )}

        {!loading && tab === "bookings" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <FilterDropdown
                  activeCount={
                    (bookingStatusFilter !== "all" ? 1 : 0) +
                    (paymentFilter !== "all" ? 1 : 0) +
                    (bookingDateFrom ? 1 : 0) +
                    (bookingDateTo ? 1 : 0)
                  }
                  onReset={() => {
                    setBookingStatusFilter("all")
                    setPaymentFilter("all")
                    setBookingDateFrom("")
                    setBookingDateTo("")
                  }}
                >
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                      Status
                    </span>
                    <select
                      value={bookingStatusFilter}
                      onChange={(e) => setBookingStatusFilter(e.target.value)}
                      className="w-full rounded-xl border border-[#10231d]/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#607a54]"
                    >
                      {bookingStatusFilters.map((item) => {
                        const count =
                          item.key === "all"
                            ? bookings.length
                            : bookingLifecycleCounts[item.key]
                        return (
                          <option key={item.key} value={item.key}>
                            {item.label} ({count})
                          </option>
                        )
                      })}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                      Payment method
                    </span>
                    <select
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      className="w-full rounded-xl border border-[#10231d]/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#607a54]"
                    >
                      <option value="all">All payments</option>
                      <option value="pickup">Pay at pickup</option>
                      <option value="online">Pay online</option>
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                        From date
                      </span>
                      <input
                        type="date"
                        value={bookingDateFrom}
                        onChange={(e) => setBookingDateFrom(e.target.value)}
                        className="w-full rounded-xl border border-[#10231d]/15 bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#607a54]"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                        To date
                      </span>
                      <input
                        type="date"
                        value={bookingDateTo}
                        onChange={(e) => setBookingDateTo(e.target.value)}
                        className="w-full rounded-xl border border-[#10231d]/15 bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#607a54]"
                      />
                    </label>
                  </div>
                </FilterDropdown>

                <input
                  type="search"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search ref, rider, bike…"
                  className="w-full rounded-xl border border-[#10231d]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#607a54] sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={() => downloadBookingsCsv(filteredBookings)}
                disabled={filteredBookings.length === 0}
                className="rounded-xl border border-[#10231d]/15 bg-white px-4 py-2.5 text-xs font-bold transition hover:bg-[#d9ff57] disabled:opacity-40"
              >
                Export CSV
              </button>
            </div>

            <BookingsTable
              rows={filteredBookings}
              todayIso={todayIso}
              onUpdateStatus={handleBookingStatusChange}
              busyId={busyId}
            />
          </div>
        )}

        {!loading && tab === "bikes" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <FilterDropdown
                activeCount={
                  (bikeCategoryFilter !== "all" ? 1 : 0) +
                  (bikeAvailabilityFilter !== "all" ? 1 : 0)
                }
                onReset={() => {
                  setBikeCategoryFilter("all")
                  setBikeAvailabilityFilter("all")
                }}
              >
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                    Category
                  </span>
                  <select
                    value={bikeCategoryFilter}
                    onChange={(e) => setBikeCategoryFilter(e.target.value)}
                    className="w-full rounded-xl border border-[#10231d]/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#607a54]"
                  >
                    {bikeCategoryFilters.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                    Availability
                  </span>
                  <select
                    value={bikeAvailabilityFilter}
                    onChange={(e) => setBikeAvailabilityFilter(e.target.value)}
                    className="w-full rounded-xl border border-[#10231d]/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#607a54]"
                  >
                    <option value="all">All bikes</option>
                    <option value="available">Available only</option>
                    <option value="unavailable">Unavailable only</option>
                  </select>
                </label>
              </FilterDropdown>

              <input
                type="search"
                value={bikeSearch}
                onChange={(e) => setBikeSearch(e.target.value)}
                placeholder="Search brand, model, reg…"
                className="w-full rounded-xl border border-[#10231d]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#607a54] sm:w-64"
              />
            </div>

            <Table
              headers={[
                "Motorbike",
                "Category",
                "Rate per day (NPR)",
                "Availability",
                "",
              ]}
            >
              {filteredBikes.map((bike) => (
                <tr
                  key={bike.id}
                  className="border-b border-[#10231d]/5 last:border-0"
                >
                  <td className="px-5 py-4 font-bold">
                    <div className="flex items-center gap-3">
                      {bike.image ? (
                        <img
                          src={bike.image}
                          alt={`${bike.brand} ${bike.name}`}
                          className="h-11 w-14 shrink-0 rounded-lg bg-[#f4f1e8] object-cover"
                        />
                      ) : (
                        <div className="grid h-11 w-14 shrink-0 place-items-center rounded-lg bg-[#f4f1e8] text-[10px] font-semibold text-[#718078]">
                          No img
                        </div>
                      )}
                      <div>
                        <span>
                          {bike.brand} {bike.name}
                        </span>
                        <span className="block text-xs font-normal text-[#718078]">
                          {bike.engine} ·{" "}
                          {bike.registration_number || "No registration number"}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 capitalize">{bike.category}</td>
                  <td className="px-5 py-4">
                    <RateCell
                      key={`${bike.id}-${bike.rate}`}
                      bike={bike}
                      onSave={updateBike}
                      busy={busyId === `k${bike.id}`}
                    />
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() =>
                        updateBike(bike, { availability: !bike.availability })
                      }
                      disabled={busyId === `k${bike.id}`}
                      className="disabled:opacity-50"
                    >
                      <Pill good={bike.availability}>
                        {bike.availability ? "Available" : "Unavailable"}
                      </Pill>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingBike(bike)}
                        disabled={busyId === `k${bike.id}`}
                        className="rounded-lg border border-[#10231d]/15 px-3 py-2 text-xs font-bold transition hover:bg-[#f4f1e8] disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmDeleteBike(bike)}
                        disabled={busyId === `k${bike.id}`}
                        className="rounded-lg border border-[#10231d]/15 px-3 py-2 text-xs font-bold transition hover:bg-[#ffe3df] hover:text-[#8a2f25] disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredBikes.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-[#718078]"
                  >
                    No matching motorbikes found.
                  </td>
                </tr>
              )}
            </Table>
          </div>
        )}

        {!loading && tab === "customers" && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#607a54]">
                {filteredCustomers.length}{" "}
                {filteredCustomers.length === 1 ? "customer" : "customers"}
              </p>
              <div className="flex flex-wrap gap-3">
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search name, email, phone…"
                  className="w-full rounded-xl border border-[#10231d]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#607a54] sm:w-64"
                />
                <select
                  value={customerSort}
                  onChange={(e) => setCustomerSort(e.target.value)}
                  className="rounded-xl border border-[#10231d]/15 bg-white px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[#607a54]"
                >
                  <option value="newest">Newest joined</option>
                  <option value="bookings">Most bookings</option>
                  <option value="spend">Highest spend</option>
                </select>
              </div>
            </div>

            <Table
              headers={[
                "Customer",
                "Email",
                "Phone",
                "Status",
                "Joined",
                "Bookings",
                "Total spent",
                "",
              ]}
            >
              {filteredCustomers.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-[#10231d]/5 last:border-0"
                >
                  <td className="px-5 py-4 font-bold">{c.name}</td>
                  <td className="px-5 py-4">{c.email}</td>
                  <td className="px-5 py-4">{c.phone || "–"}</td>
                  <td className="px-5 py-4">
                    <Pill good={c.is_active !== false}>
                      {c.is_active !== false ? "Active" : "Restricted"}
                    </Pill>
                  </td>
                  <td className="px-5 py-4">{formatDate(c.joined)}</td>
                  <td className="px-5 py-4 font-semibold">{c.booking_count}</td>
                  <td className="px-5 py-4 font-semibold">
                    {formatNpr(c.total_spent ?? 0)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setManagingCustomer(c)}
                      className="rounded-lg border border-[#10231d]/15 px-3 py-2 text-xs font-bold transition hover:bg-[#f4f1e8]"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-8 text-center text-[#718078]"
                  >
                    No matching customers found.
                  </td>
                </tr>
              )}
            </Table>
          </div>
        )}

        {!loading && tab === "payments" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-[#10231d]/10 sm:grid-cols-3">
              {[
                ["Confirmed revenue", formatNpr(revenue)],
                [
                  "Online payments",
                  formatNpr(
                    paidBookings
                      .filter((b) => b.payment_method !== "pickup")
                      .reduce((sum, b) => sum + b.total_cost, 0),
                  ),
                ],
                [
                  "Pay at pickup",
                  formatNpr(
                    paidBookings
                      .filter((b) => b.payment_method === "pickup")
                      .reduce((sum, b) => sum + b.total_cost, 0),
                  ),
                ],
              ].map(([label, value]) => (
                <div key={label} className="bg-[#f8f6ef] p-5">
                  <p className="text-2xl font-semibold tracking-[-0.04em]">
                    {value}
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <Table
              headers={[
                "Reference",
                "Customer",
                "Motorbike",
                "Dates",
                "Method",
                "Amount",
                "Status",
              ]}
            >
              {bookings.map((b) => {
                const lifecycle = getBookingLifecycle(b, todayIso)
                const badge = statusBadgeMap[lifecycle]
                return (
                  <tr
                    key={b.id}
                    className="border-b border-[#10231d]/5 last:border-0"
                  >
                    <td className="px-5 py-4 font-bold">{b.reference}</td>
                    <td className="px-5 py-4">
                      <span className="font-semibold">{b.customer.name}</span>
                      <span className="block text-xs text-[#718078]">
                        {b.customer.email}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {b.bike.brand} {b.bike.name}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {formatDate(b.pickup_date)} – {formatDate(b.return_date)}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <select
                        aria-label={`Payment method for ${b.reference}`}
                        value={b.payment_method}
                        disabled={busyId === `p${b.id}`}
                        onChange={(e) =>
                          updatePaymentMethod(b, e.target.value)
                        }
                        className="cursor-pointer rounded-full border border-[#10231d]/15 bg-[#f8f6ef] px-3 py-1.5 text-xs font-semibold text-[#10231d] outline-none transition focus:border-[#607a54] disabled:opacity-50"
                      >
                        {!["cash", "bank_transfer", "card"].includes(
                          b.payment_method,
                        ) && (
                          <option value={b.payment_method} hidden>
                            {b.payment_method === "pickup"
                              ? "Pay at pickup"
                              : "Pay online"}
                          </option>
                        )}
                        <option value="cash">Cash</option>
                        <option value="bank_transfer">Bank transfer</option>
                        <option value="card">Card</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 font-bold">
                      {formatNpr(b.total_cost)}
                    </td>
                    <td className="px-5 py-4">
                      <Pill className={badge.className}>{badge.label}</Pill>
                    </td>
                  </tr>
                )
              })}
              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-8 text-center text-[#718078]"
                  >
                    No payment records yet.
                  </td>
                </tr>
              )}
            </Table>
          </div>
        )}

        {!loading && tab === "reviews" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-[#10231d]/10 sm:grid-cols-3">
              {[
                ["Total reviews", reviews.length],
                [
                  "Average rating",
                  reviews.length
                    ? `${(
                        reviews.reduce((sum, r) => sum + r.rating, 0) /
                        reviews.length
                      ).toFixed(1)} / 5`
                    : "–",
                ],
                [
                  "Pending replies",
                  reviews.filter((r) => !r.admin_reply).length,
                ],
              ].map(([label, value]) => (
                <div key={label} className="bg-[#f8f6ef] p-5">
                  <p className="text-2xl font-semibold tracking-[-0.04em]">
                    {value}
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            {reviews.length === 0 ? (
              <div className="rounded-[24px] bg-white p-8 text-center shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
                <p className="text-lg font-bold">No customer reviews yet.</p>
                <p className="mt-2 text-sm text-[#718078]">
                  Reviews submitted by customers on completed rides will appear
                  here so you can reply.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => {
                  const draftValue =
                    replyDrafts[review.id] ?? review.admin_reply ?? ""
                  const isBusy = busyId === `r${review.id}`
                  return (
                    <div
                      key={review.id}
                      className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                            {review.reference} · {review.bike_name}
                          </p>
                          <h3 className="mt-1 text-lg font-bold">
                            {review.customer_name}
                            <span className="ml-2 text-xs font-normal text-[#718078]">
                              ({review.customer_email})
                            </span>
                          </h3>
                        </div>
                        <span className="rounded-full bg-[#d9ff57] px-3 py-1 text-xs font-bold text-[#10231d]">
                          {review.rating} / 5 ★
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-[#10231d]">
                        {review.comment}
                      </p>

                      <div className="mt-4 border-t border-[#10231d]/10 pt-4">
                        <label className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#607a54]">
                          Admin reply
                          <textarea
                            rows={2}
                            value={draftValue}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [review.id]: e.target.value,
                              }))
                            }
                            placeholder="Write a reply to this customer…"
                            className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-normal text-[#10231d] outline-none focus:border-[#10231d]"
                          />
                        </label>
                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            disabled={!draftValue.trim() || isBusy}
                            onClick={() => submitReviewReply(review.id)}
                            className="rounded-full bg-[#10231d] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1e3b31] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {isBusy
                              ? "Saving…"
                              : review.admin_reply
                                ? "Update reply"
                                : "Send reply"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {!loading && tab === "reports" && (
          <AdminReportsSection
            bookings={bookings}
            bikes={bikes}
            customers={customers}
            formatNpr={formatNpr}
          />
        )}

        {tab === "account" && (
          <AdminAccountSection
            key={currentUser.id}
            currentUser={currentUser}
            onUserUpdated={onUserUpdated}
          />
        )}
        </div>
      </section>

      {(creatingBike || editingBike) && (
        <BikeFormModal
          key={editingBike ? `edit-${editingBike.id}` : "new-bike"}
          bike={editingBike}
          busy={busyId === "new-bike" || busyId === `k${editingBike?.id}`}
          onClose={() => {
            setCreatingBike(false)
            setEditingBike(null)
          }}
          onSave={saveBikeFromModal}
        />
      )}

      {managingCustomer && (
        <CustomerManageModal
          key={managingCustomer.id}
          customer={managingCustomer}
          busy={busyId === `c${managingCustomer.id}`}
          onClose={() => setManagingCustomer(null)}
          onSaveCustomer={saveCustomer}
          onFetchHistory={fetchCustomerHistory}
          formatNpr={formatNpr}
          formatDate={formatDate}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmCancelBooking)}
        title={
          confirmCancelBooking
            ? `Cancel booking ${confirmCancelBooking.reference}?`
            : "Cancel booking?"
        }
        description={
          confirmCancelBooking
            ? `This will cancel ${confirmCancelBooking.customer.name}'s reservation for ${confirmCancelBooking.bike.brand} ${confirmCancelBooking.bike.name} (${formatDate(confirmCancelBooking.pickup_date)} – ${formatDate(confirmCancelBooking.return_date)}).`
            : ""
        }
        confirmLabel="Yes, cancel booking"
        cancelLabel="Keep booking"
        busy={Boolean(
          confirmCancelBooking && busyId === `b${confirmCancelBooking.id}`,
        )}
        onClose={() => setConfirmCancelBooking(null)}
        onConfirm={() => {
          if (confirmCancelBooking) {
            updateBookingStatus(confirmCancelBooking, "cancelled")
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteBike)}
        title={
          confirmDeleteBike
            ? `Delete ${confirmDeleteBike.brand} ${confirmDeleteBike.name}?`
            : "Delete motorbike?"
        }
        description="This removes the motorbike from the fleet. This action cannot be undone."
        confirmLabel="Yes, delete motorbike"
        cancelLabel="Keep motorbike"
        busy={Boolean(
          confirmDeleteBike && busyId === `k${confirmDeleteBike.id}`,
        )}
        onClose={() => setConfirmDeleteBike(null)}
        onConfirm={() => {
          if (confirmDeleteBike) deleteBike(confirmDeleteBike)
        }}
      />
    </main>
  )
}
