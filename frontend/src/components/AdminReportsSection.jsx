import { useMemo, useState } from "react"

const revenueStatuses = new Set(["confirmed", "picked_up", "returned"])

const statusOrder = [
  { key: "picked_up", label: "On the road", color: "bg-[#d9ff57] text-[#10231d]" },
  { key: "returned", label: "Completed", color: "bg-[#10231d]/10 text-[#10231d]/75" },
  { key: "maintenance", label: "Maintenance", color: "bg-[#ede9fe] text-[#5b21b6]" },
  { key: "confirmed", label: "Confirmed", color: "bg-[#e7f2df] text-[#34552d]" },
  { key: "pending", label: "Pending", color: "bg-[#fff3cd] text-[#7a5a00]" },
  { key: "rejected", label: "Rejected", color: "bg-[#ffe3df] text-[#8a2f25]" },
  { key: "cancelled", label: "Cancelled", color: "bg-[#ffe3df] text-[#8a2f25]" },
]

function toIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

export default function AdminReportsSection({
  bookings,
  bikes,
  customers,
  formatNpr,
}) {
  const [rangePreset, setRangePreset] = useState("all")
  const [customFrom, setCustomFrom] = useState("")
  const [customTo, setCustomTo] = useState("")

  const now = new Date()
  const todayIso = toIsoDate(now)
  const weekAgo = new Date(now)
  weekAgo.setDate(now.getDate() - 6)
  const weekAgoIso = toIsoDate(weekAgo)
  const monthAgo = new Date(now)
  monthAgo.setDate(now.getDate() - 29)
  const monthAgoIso = toIsoDate(monthAgo)
  const monthPrefix = todayIso.slice(0, 7)

  const bookingDate = (b) => (b.created_at || b.pickup_date).slice(0, 10)

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const d = bookingDate(b)
      if (rangePreset === "7d") return d >= weekAgoIso && d <= todayIso
      if (rangePreset === "30d") return d >= monthAgoIso && d <= todayIso
      if (rangePreset === "month") return d.startsWith(monthPrefix)
      if (rangePreset === "custom") {
        if (customFrom && d < customFrom) return false
        if (customTo && d > customTo) return false
      }
      return true
    })
  }, [
    bookings,
    rangePreset,
    customFrom,
    customTo,
    weekAgoIso,
    monthAgoIso,
    todayIso,
    monthPrefix,
  ])

  const paidBookings = filteredBookings.filter((b) =>
    revenueStatuses.has(b.status),
  )

  const dailyBookings = paidBookings.filter((b) => bookingDate(b) === todayIso)
  const weeklyBookings = paidBookings.filter(
    (b) => bookingDate(b) >= weekAgoIso && bookingDate(b) <= todayIso,
  )
  const monthlyBookings = paidBookings.filter((b) =>
    bookingDate(b).startsWith(monthPrefix),
  )

  const sumRevenue = (list) => list.reduce((sum, b) => sum + b.total_cost, 0)
  const totalRevenue = sumRevenue(paidBookings)
  const avgBookingValue = paidBookings.length
    ? Math.round(totalRevenue / paidBookings.length)
    : 0
  const avgDays = paidBookings.length
    ? (
        paidBookings.reduce((sum, b) => sum + (b.rental_days || 1), 0) /
        paidBookings.length
      ).toFixed(1)
    : "0.0"

  const cancelledCount = filteredBookings.filter(
    (b) => b.status === "cancelled" || b.status === "rejected",
  ).length
  const cancellationRate = filteredBookings.length
    ? Math.round((cancelledCount / filteredBookings.length) * 100)
    : 0

  // Most rented bikes
  const bikeStatsMap = new Map()
  for (const bike of bikes) {
    bikeStatsMap.set(bike.id, {
      id: bike.id,
      name: bike.name,
      brand: bike.brand,
      category: bike.category,
      rentals: 0,
      days: 0,
      revenue: 0,
    })
  }
  for (const b of paidBookings) {
    const entry = bikeStatsMap.get(b.bike.id) || {
      id: b.bike.id,
      name: b.bike.name,
      brand: b.bike.brand,
      category: b.bike.category,
      rentals: 0,
      days: 0,
      revenue: 0,
    }
    entry.rentals += 1
    entry.days += b.rental_days || 1
    entry.revenue += b.total_cost
    bikeStatsMap.set(b.bike.id, entry)
  }
  const topBikes = [...bikeStatsMap.values()]
    .sort((a, b) => b.rentals - a.rentals || b.revenue - a.revenue)
    .slice(0, 6)

  // Monthly revenue history
  const monthlyMap = new Map()
  for (const b of paidBookings) {
    const ym = bookingDate(b).slice(0, 7)
    const current = monthlyMap.get(ym) || { month: ym, count: 0, revenue: 0 }
    current.count += 1
    current.revenue += b.total_cost
    monthlyMap.set(ym, current)
  }
  const monthlyHistory = [...monthlyMap.values()]
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, 6)
  const maxMonthlyRevenue = Math.max(
    1,
    ...monthlyHistory.map((m) => m.revenue),
  )

  // Payment report
  const paymentReport = [
    { key: "pickup", label: "Pay at pickup" },
    { key: "online", label: "Pay online" },
  ].map((method) => {
    const rows = paidBookings.filter((b) => b.payment_method === method.key)
    const amount = sumRevenue(rows)
    const share = totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0
    return { ...method, count: rows.length, amount, share }
  })

  // Customer statistics
  const activeAccounts = customers.filter((c) => c.is_active !== false).length
  const restrictedAccounts = customers.length - activeAccounts
  const repeatCustomers = customers.filter((c) => c.booking_count >= 2).length
  const bookedCustomers = customers.filter((c) => c.booking_count >= 1).length

  const topCustomers = useMemo(() => {
    return [...customers]
      .filter((c) => (c.booking_count || 0) > 0)
      .sort(
        (a, b) =>
          (b.total_spent ?? 0) - (a.total_spent ?? 0) ||
          (b.booking_count ?? 0) - (a.booking_count ?? 0),
      )
      .slice(0, 5)
  }, [customers])

  const availableBikesCount = bikes.filter((b) => b.availability).length
  const fleetAvailabilityPct = bikes.length
    ? Math.round((availableBikesCount / bikes.length) * 100)
    : 0

  const categoryPerformance = ["scooter", "street", "adventure"].map((cat) => {
    const catBookings = paidBookings.filter((b) => b.bike?.category === cat)
    const rev = sumRevenue(catBookings)
    const share = totalRevenue > 0 ? Math.round((rev / totalRevenue) * 100) : 0
    return {
      category: cat,
      count: catBookings.length,
      revenue: rev,
      share,
    }
  })

  const exportCsv = () => {
    const headers = [
      "Reference",
      "Customer",
      "Email",
      "Bike",
      "Category",
      "Pickup Date",
      "Return Date",
      "Days",
      "Payment Method",
      "Total Cost (NPR)",
      "Status",
    ]
    const escapeCell = (val) => `"${String(val ?? "").replaceAll('"', '""')}"`
    const rows = filteredBookings.map((b) =>
      [
        b.reference,
        b.customer?.name,
        b.customer?.email,
        `${b.bike?.brand || ""} ${b.bike?.name || ""}`.trim(),
        b.bike?.category,
        b.pickup_date,
        b.return_date,
        b.rental_days,
        b.payment_method,
        b.total_cost,
        b.status,
      ]
        .map(escapeCell)
        .join(","),
    )
    const csv = [headers.join(","), ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `spoke-report-${todayIso}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-white p-4 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            ["all", "All time"],
            ["7d", "Last 7 days"],
            ["30d", "Last 30 days"],
            ["month", "This month"],
            ["custom", "Custom"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRangePreset(key)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                rangePreset === key
                  ? "bg-[#10231d] text-[#d9ff57]"
                  : "text-[#627069] hover:bg-black/5"
              }`}
            >
              {label}
            </button>
          ))}
          {rangePreset === "custom" && (
            <div className="ml-2 flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                aria-label="Report start date"
                className="rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-3 py-1.5 text-xs font-semibold outline-none"
              />
              <span className="text-xs text-[#718078]">to</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                aria-label="Report end date"
                className="rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-3 py-1.5 text-xs font-semibold outline-none"
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={filteredBookings.length === 0}
          className="rounded-full bg-[#d9ff57] px-5 py-2 text-xs font-bold text-[#10231d] transition hover:bg-[#c7ef42] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Export CSV ({filteredBookings.length})
        </button>
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#10231d]/10 lg:grid-cols-4">
        {[
          [
            "Daily revenue (Today)",
            formatNpr(sumRevenue(dailyBookings)),
            `${dailyBookings.length} bookings`,
          ],
          [
            "Weekly revenue (7d)",
            formatNpr(sumRevenue(weeklyBookings)),
            `${weeklyBookings.length} bookings`,
          ],
          [
            "Monthly revenue",
            formatNpr(sumRevenue(monthlyBookings)),
            `${monthlyBookings.length} bookings`,
          ],
          [
            "Total revenue",
            formatNpr(totalRevenue),
            `Avg ${formatNpr(avgBookingValue)} / booking`,
          ],
        ].map(([label, value, sub]) => (
          <div key={label} className="bg-[#f8f6ef] p-5 sm:p-6">
            <p className="text-2xl font-semibold tracking-[-0.045em]">
              {value}
            </p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
              {label}
            </p>
            <p className="mt-1 text-xs font-medium text-[#607a54]">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
            Fleet performance
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-[-0.03em]">
            Most rented bikes
          </h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#10231d]/10 text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                <tr>
                  <th className="pb-3 pr-4">Bike</th>
                  <th className="pb-3 pr-4">Rentals</th>
                  <th className="pb-3 pr-4">Days</th>
                  <th className="pb-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topBikes.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-[#10231d]/5 last:border-0"
                  >
                    <td className="py-3 pr-4 font-bold">
                      {b.brand} {b.name}
                      <span className="block text-xs font-normal capitalize text-[#718078]">
                        {b.category}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-semibold">{b.rentals}</td>
                    <td className="py-3 pr-4">{b.days}</td>
                    <td className="py-3 text-right font-semibold">
                      {formatNpr(b.revenue)}
                    </td>
                  </tr>
                ))}
                {topBikes.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-xs text-[#718078]"
                    >
                      No rental data yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
            Payments
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-[-0.03em]">
            Payment reports
          </h2>
          <div className="mt-5 space-y-5">
            {paymentReport.map((item) => (
              <div key={item.key}>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold">
                    {item.label}{" "}
                    <span className="font-normal text-[#718078]">
                      ({item.count} {item.count === 1 ? "booking" : "bookings"})
                    </span>
                  </span>
                  <span className="font-semibold">
                    {formatNpr(item.amount)} ({item.share}%)
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#f4f1e8]">
                  <div
                    className="h-full rounded-full bg-[#132a22]"
                    style={{ width: `${item.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-[#10231d]/10 pt-6">
            <h3 className="text-sm font-bold">Monthly revenue trend</h3>
            <div className="mt-4 space-y-3">
              {monthlyHistory.length === 0 ? (
                <p className="text-xs text-[#718078]">No monthly data yet.</p>
              ) : (
                monthlyHistory.map((m) => (
                  <div key={m.month} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">{m.month}</span>
                      <span className="text-[#718078]">
                        {m.count} bookings ·{" "}
                        <strong className="text-[#10231d]">
                          {formatNpr(m.revenue)}
                        </strong>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#f4f1e8]">
                      <div
                        className="h-full rounded-full bg-[#607a54]"
                        style={{
                          width: `${Math.round((m.revenue / maxMonthlyRevenue) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                Operations
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-[-0.03em]">
                Booking statistics
              </h2>
            </div>
            <div className="text-right text-xs text-[#718078]">
              <p>
                Avg duration: <strong className="text-[#10231d]">{avgDays}d</strong>
              </p>
              <p>
                Cancel/Reject:{" "}
                <strong className="text-[#10231d]">{cancellationRate}%</strong>
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {statusOrder.map((st) => {
              const count = bookings.filter((b) => b.status === st.key).length
              return (
                <div
                  key={st.key}
                  className="rounded-2xl bg-[#f8f6ef] p-4"
                >
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${st.color}`}
                  >
                    {st.label}
                  </span>
                  <p className="mt-3 text-2xl font-bold tracking-[-0.04em]">
                    {count}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        <section className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
            Riders
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-[-0.03em]">
            Customer statistics
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              ["Registered customers", customers.length],
              ["Active accounts", activeAccounts],
              ["Customers with bookings", bookedCustomers],
              ["Repeat customers (2+)", repeatCustomers],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-[#f8f6ef] p-4">
                <p className="text-2xl font-bold tracking-[-0.04em]">
                  {value}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#718078]">
                  {label}
                </p>
              </div>
            ))}
          </div>

          {restrictedAccounts > 0 && (
            <p className="mt-4 rounded-xl bg-[#ffe3df] px-4 py-3 text-xs font-semibold text-[#8a2f25]">
              {restrictedAccounts}{" "}
              {restrictedAccounts === 1 ? "account is" : "accounts are"}{" "}
              currently restricted/deactivated.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#607a54]">
            Leaderboard
          </p>
          <h3 className="mt-1 text-lg font-bold tracking-[-0.03em]">
            Top customers by spend
          </h3>
          <div className="mt-5 space-y-3">
            {topCustomers.length === 0 ? (
              <p className="text-sm text-[#718078]">No customer bookings yet.</p>
            ) : (
              topCustomers.map((customer, index) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-[#f8f6ef] px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#10231d] text-xs font-bold text-[#d9ff57]">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {customer.name}
                      </p>
                      <p className="truncate text-xs text-[#718078]">
                        {customer.booking_count}{" "}
                        {customer.booking_count === 1 ? "booking" : "bookings"}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-bold">
                    {formatNpr(customer.total_spent ?? 0)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#607a54]">
                Fleet & categories
              </p>
              <h3 className="mt-1 text-lg font-bold tracking-[-0.03em]">
                Category performance
              </h3>
            </div>
            <div className="rounded-xl bg-[#f8f6ef] px-3.5 py-2 text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#718078]">
                Fleet ready
              </p>
              <p className="text-sm font-bold">
                {availableBikesCount}/{bikes.length} ({fleetAvailabilityPct}%)
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {categoryPerformance.map((item) => (
              <div key={item.category}>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold capitalize">
                    {item.category}{" "}
                    <span className="font-normal text-[#718078]">
                      ({item.count} {item.count === 1 ? "booking" : "bookings"})
                    </span>
                  </span>
                  <span className="font-semibold">
                    {formatNpr(item.revenue)} ({item.share}%)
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
        </section>
      </div>
    </div>
  )
}
