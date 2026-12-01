import { useEffect, useState } from "react"

const API = "http://127.0.0.1:8000"

const tabs = [
  { key: "overview", label: "Overview" },
  { key: "bookings", label: "Bookings" },
  { key: "bikes", label: "Bikes" },
  { key: "customers", label: "Customers" },
]

const formatNpr = (value) => `NPR ${Number(value).toLocaleString("en-NP")}`
const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-NP", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

// One helper for every admin request: adds the token and turns errors into messages
async function api(path, options = {}) {
  const res = await fetch(`${API}/api/admin/${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${localStorage.getItem("spokeToken")}`,
    },
  })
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
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-[#10231d]/10 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-5 py-4">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function Pill({ good, children }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
        good ? "bg-[#e7f2df] text-[#34552d]" : "bg-[#ffe3df] text-[#8a2f25]"
      }`}
    >
      {children}
    </span>
  )
}

function BookingsTable({ rows, onCancel, busyId }) {
  const headers = ["Reference", "Customer", "Motorbike", "Dates", "Total", "Status"]
  if (onCancel) headers.push("")

  return (
    <Table headers={headers}>
      {rows.map((b) => (
        <tr key={b.id} className="border-b border-[#10231d]/5 last:border-0">
          <td className="px-5 py-4 font-bold">{b.reference}</td>
          <td className="px-5 py-4">
            {b.customer.name}
            <span className="block text-xs text-[#718078]">{b.customer.email}</span>
          </td>
          <td className="px-5 py-4">{b.bike.brand} {b.bike.name}</td>
          <td className="px-5 py-4">
            {formatDate(b.pickup_date)} – {formatDate(b.return_date)}
          </td>
          <td className="px-5 py-4 font-semibold">{formatNpr(b.total_cost)}</td>
          <td className="px-5 py-4">
            <Pill good={b.status === "confirmed"}>{b.status}</Pill>
          </td>
          {onCancel && (
            <td className="px-5 py-4 text-right">
              {b.status === "confirmed" && (
                <button
                  onClick={() => onCancel(b)}
                  disabled={busyId === `b${b.id}`}
                  className="rounded-lg border border-[#10231d]/15 px-3 py-2 text-xs font-bold transition hover:bg-[#ffe3df] hover:text-[#8a2f25] disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
            </td>
          )}
        </tr>
      ))}
      {rows.length === 0 && (
        <tr>
          <td colSpan={headers.length} className="px-5 py-8 text-center text-[#718078]">
            No bookings yet.
          </td>
        </tr>
      )}
    </Table>
  )
}

// Editable rate: the Save button only appears once the number has changed
function RateCell({ bike, onSave, busy }) {
  const [value, setValue] = useState(String(bike.rate))
  const changed = Number(value) !== bike.rate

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
          onClick={() => onSave(bike, { rate: Number(value) })}
          disabled={busy}
          className="rounded-lg bg-[#d9ff57] px-3 py-2 text-xs font-bold disabled:opacity-50"
        >
          Save
        </button>
      )}
    </div>
  )
}

export default function AdminDashboardPage({ currentUser, onHome, onLogout }) {
  const [tab, setTab] = useState("overview")
  const [bookings, setBookings] = useState([])
  const [bikes, setBikes] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let ignore = false
    Promise.all([api("bookings/"), api("bikes/"), api("customers/")])
      .then(([b, k, c]) => {
        if (ignore) return
        setBookings(b)
        setBikes(k)
        setCustomers(c)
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

  const cancelBooking = async (booking) => {
    if (!window.confirm(`Cancel booking ${booking.reference}?`)) return
    setBusyId(`b${booking.id}`)
    setError("")
    try {
      const updated = await api(`bookings/${booking.id}/cancel/`, { method: "POST" })
      setBookings((list) => list.map((b) => (b.id === updated.id ? updated : b)))
    } catch (e) {
      setError(e.message)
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

  const confirmed = bookings.filter((b) => b.status === "confirmed")
  const revenue = confirmed.reduce((sum, b) => sum + b.total_cost, 0)
  const recent = [...bookings]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  return (
    <main className="min-h-screen bg-[#f4f1e8] text-[#10231d]">
      <header className="bg-[#132a22] text-white">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
          <button onClick={onHome} className="flex items-center gap-3" aria-label="Back to home">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-white/30">
              <span className="h-4 w-4 rounded-full border-[5px] border-[#d9ff57]" />
            </span>
            <span className="text-[22px] font-bold tracking-[-0.04em]">spoke.</span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onHome}
              className="hidden rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold transition hover:border-[#d9ff57] hover:text-[#d9ff57] sm:block"
            >
              View site
            </button>
            <button
              onClick={onLogout}
              className="rounded-full bg-[#d9ff57] px-5 py-2.5 text-sm font-bold text-[#10231d] transition hover:bg-white"
            >
              Sign out
            </button>
          </div>
        </nav>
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

      <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                tab === t.key
                  ? "bg-[#10231d] text-white"
                  : "text-[#627069] hover:bg-black/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-6 rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="text-sm text-[#718078]">Loading…</p>}

        {!loading && tab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#10231d]/10 lg:grid-cols-5">
              {[
                ["Bookings", bookings.length],
                ["Confirmed", confirmed.length],
                ["Revenue", formatNpr(revenue)],
                ["Bikes available", `${bikes.filter((b) => b.availability).length}/${bikes.length}`],
                ["Customers", customers.length],
              ].map(([label, value]) => (
                <div key={label} className="bg-[#f8f6ef] p-5 sm:p-6">
                  <p className="text-2xl font-semibold tracking-[-0.045em]">{value}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
            <div>
              <h2 className="mb-4 text-xl font-bold tracking-[-0.03em]">Recent bookings</h2>
              <BookingsTable rows={recent} />
            </div>
          </div>
        )}

        {!loading && tab === "bookings" && (
          <BookingsTable rows={bookings} onCancel={cancelBooking} busyId={busyId} />
        )}

        {!loading && tab === "bikes" && (
          <Table headers={["Motorbike", "Category", "Rate per day (NPR)", "Availability"]}>
            {bikes.map((bike) => (
              <tr key={bike.id} className="border-b border-[#10231d]/5 last:border-0">
                <td className="px-5 py-4 font-bold">
                  {bike.brand} {bike.name}
                  <span className="block text-xs font-normal text-[#718078]">
                    {bike.registration_number || "No registration number"}
                  </span>
                </td>
                <td className="px-5 py-4 capitalize">{bike.category}</td>
                <td className="px-5 py-4">
                  <RateCell bike={bike} onSave={updateBike} busy={busyId === `k${bike.id}`} />
                </td>
                <td className="px-5 py-4">
                  <button
                    onClick={() => updateBike(bike, { availability: !bike.availability })}
                    disabled={busyId === `k${bike.id}`}
                    className="disabled:opacity-50"
                  >
                    <Pill good={bike.availability}>
                      {bike.availability ? "Available" : "Unavailable"}
                    </Pill>
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}

        {!loading && tab === "customers" && (
          <Table headers={["Customer", "Email", "Phone", "Joined", "Bookings"]}>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-[#10231d]/5 last:border-0">
                <td className="px-5 py-4 font-bold">{c.name}</td>
                <td className="px-5 py-4">{c.email}</td>
                <td className="px-5 py-4">{c.phone || "–"}</td>
                <td className="px-5 py-4">{formatDate(c.joined)}</td>
                <td className="px-5 py-4 font-semibold">{c.booking_count}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-[#718078]">
                  No customers yet.
                </td>
              </tr>
            )}
          </Table>
        )}
      </section>
    </main>
  )
}