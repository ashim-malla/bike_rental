import { useEffect, useState } from "react"
import Icon from "../components/Icon"
import { API } from "../config"
import { availabilityPages, formatNpr } from "../data/fleetData"

function addDays(date, days) {
  const nextDate = new Date(date)
  nextDate.setDate(nextDate.getDate() + days)
  return nextDate
}

function isSameDay(firstDate, secondDate) {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  )
}

function parseLocalDate(value) {
  return new Date(`${value}T00:00:00`)
}

export default function MotorbikeDetailPage({
  motorbike,
  category,
  onBack,
  onCheckout,
}) {
  const [selectedStart, setSelectedStart] = useState(null)
  const [selectedEnd, setSelectedEnd] = useState(null)
  const [selectionError, setSelectionError] = useState("")
  const [bookedRanges, setBookedRanges] = useState([])
  const [loadingDates, setLoadingDates] = useState(true)
  const [datesError, setDatesError] = useState("")
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  )

  useEffect(() => {
    let ignore = false
    fetch(`${API}/api/bikes/${motorbike.id}/booked-dates/`)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed")
        return res.json()
      })
      .then((data) => {
        if (!ignore) {
          setBookedRanges(
            data.map((item) => ({
              start: parseLocalDate(item.pickup_date),
              end: parseLocalDate(item.return_date),
              status: item.status || "confirmed",
            })),
          )
          setDatesError("")
        }
      })
      .catch(() => {
        if (!ignore) {
          setDatesError("Could not load existing bookings for this motorbike.")
        }
      })
      .finally(() => {
        if (!ignore) setLoadingDates(false)
      })
    return () => {
      ignore = true
    }
  }, [motorbike.id])

  const pageDetails =
    availabilityPages[category] || availabilityPages[motorbike.category]
  const activeTodayBooking = bookedRanges.find(
    (booking) => booking.start <= today && booking.end >= today,
  )
  const hasMaintenance = bookedRanges.some(
    (booking) => booking.status === "maintenance",
  )
  const bikeStatusLabel = !motorbike.availability
    ? hasMaintenance
      ? "Maintenance"
      : "Unavailable"
    : activeTodayBooking
      ? activeTodayBooking.status === "picked_up"
        ? "On the road"
        : "Booked today"
      : "Available"
  const bikeStatusClass = !motorbike.availability
    ? hasMaintenance
      ? "bg-[#ede9fe] text-[#5b21b6]"
      : "bg-[#ffe3df] text-[#8a2f25]"
    : activeTodayBooking
      ? "bg-[#fff3cd] text-[#7a5a00]"
      : "bg-[#d9ff57] text-[#10231d]"
  const nextPreBooking = bookedRanges.find((booking) => booking.start > today)
  const availableDays = nextPreBooking
    ? Math.round((nextPreBooking.start - today) / 86400000)
    : null
  const monthStart = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1,
  )
  const calendarStart = addDays(monthStart, -monthStart.getDay())
  const calendarDays = Array.from({ length: 42 }, (_, index) =>
    addDays(calendarStart, index),
  )
  const formatBookingDate = (date) =>
    date.toLocaleDateString("en-NP", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  const isPreBooked = (date) =>
    bookedRanges.some((booking) => date >= booking.start && date <= booking.end)
  const rentalDays =
    selectedStart && selectedEnd
      ? Math.round((selectedEnd - selectedStart) / 86400000) + 1
      : 0
  const selectionComplete = rentalDays > 0
  const totalCost = motorbike.rate * rentalDays
  const selectRentalDate = (date) => {
    setSelectionError("")

    if (!selectedStart || selectedEnd || date < selectedStart) {
      setSelectedStart(date)
      setSelectedEnd(null)
      return
    }

    const rangeIncludesBooking = bookedRanges.some(
      (booking) => selectedStart <= booking.end && date >= booking.start,
    )

    if (rangeIncludesBooking) {
      setSelectionError(
        "That date range overlaps an existing booking. Please choose an earlier return date.",
      )
      return
    }

    setSelectedEnd(date)
  }
  const specificationItems = [
    ["Brand", motorbike.brand],
    ["Model", motorbike.name],
    ["Engine", motorbike.engine],
    [
      "Category",
      motorbike.category.charAt(0).toUpperCase() + motorbike.category.slice(1),
    ],
    ["Registration no.", motorbike.registration_number || "Not assigned"],
  ]

  return (
    <main className="min-h-screen bg-[#f4f1e8] text-[#10231d]">
      <section className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
        <button
          onClick={onBack}
          className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#607a54] transition hover:text-[#10231d]"
        >
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          {pageDetails.title.replace(",", "")}
        </button>

        <div className="grid overflow-hidden rounded-[26px] bg-white shadow-[0_18px_60px_rgba(16,35,29,0.09)] lg:grid-cols-[1.15fr_0.85fr]">
          <div
            className={`relative min-h-[220px] overflow-hidden sm:min-h-[280px] lg:min-h-[340px] ${pageDetails.imageBackground}`}
          >
            {motorbike.image ? (
              <img
                src={motorbike.image}
                alt={`${motorbike.brand} ${motorbike.name} rental motorbike`}
                className="absolute inset-0 h-full w-full object-contain p-4 mix-blend-multiply sm:p-6"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-xs font-semibold text-[#10231d]/40">
                No photo yet
              </div>
            )}
            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] shadow-sm">
              <span
                className={`h-2 w-2 rounded-full ${
                  motorbike.availability ? "bg-[#77a85f]" : "bg-[#c55b4c]"
                }`}
              />
              {motorbike.availability ? "Available now" : "Unavailable"}
            </div>
            <span className="absolute right-4 top-4 rounded-full bg-[#10231d] px-3.5 py-1.5 text-[11px] font-bold capitalize text-white">
              {motorbike.category}
            </span>
          </div>

          <div className="flex flex-col p-5 sm:p-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#607a54]">
                Spoke certified motorbike
              </p>
              <h1 className="mt-2 text-2xl font-semibold leading-none tracking-[-0.04em] sm:text-4xl">
                {motorbike.brand} {motorbike.name}
              </h1>
              <p className="mt-2 text-xs text-[#718078] sm:text-sm">
                {motorbike.engine} · Helmet included
              </p>
            </div>

            <div className="my-4 h-px bg-[#10231d]/10" />

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#10231d]/10">
              {specificationItems.map(([label, value], index) => (
                <div
                  key={label}
                  className={`bg-[#f8f6ef] p-3 ${
                    index === specificationItems.length - 1 &&
                    specificationItems.length % 2 === 1
                      ? "col-span-2"
                      : ""
                  }`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                    {label}
                  </p>
                  <p className="mt-1 text-xs font-bold tracking-[-0.02em] sm:text-sm">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-4">
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                    {selectionComplete
                      ? `Total cost · ${rentalDays} ${
                          rentalDays === 1 ? "day" : "days"
                        }`
                      : "Daily rental"}
                  </p>
                  <p className="mt-0.5 text-xl font-bold tracking-[-0.04em] sm:text-2xl">
                    {formatNpr(selectionComplete ? totalCost : motorbike.rate)}
                  </p>
                </div>
                {selectionComplete ? (
                  <p className="text-right text-[11px] leading-4 text-[#718078]">
                    {formatNpr(motorbike.rate)} × {rentalDays}
                    <br />
                    Helmet included
                  </p>
                ) : (
                  <p className="text-right text-[11px] leading-4 text-[#718078]">
                    Free cancellation
                    <br />
                    Helmet included
                  </p>
                )}
              </div>
              <button
                onClick={() =>
                  onCheckout({
                    motorbike,
                    category,
                    pickupDate: selectedStart,
                    returnDate: selectedEnd,
                    rentalDays,
                    totalCost,
                  })
                }
                disabled={!motorbike.availability || !selectionComplete}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold transition sm:text-sm ${
                  !motorbike.availability || !selectionComplete
                    ? "cursor-not-allowed bg-[#10231d]/10 text-[#10231d]/40"
                    : "bg-[#d9ff57] text-[#10231d] hover:bg-[#c7ef42]"
                }`}
              >
                {!motorbike.availability
                  ? "Currently unavailable"
                  : selectionComplete
                    ? "Continue to checkout"
                    : "Select rental dates first"}
                {motorbike.availability && selectionComplete && (
                  <Icon name="arrow" className="h-4 w-4" />
                )}
              </button>
              {!motorbike.availability ? (
                <p className="mt-2.5 text-center text-xs font-semibold text-[#8a2f25]">
                  This motorbike is currently unavailable or under maintenance
                  and cannot be booked.
                </p>
              ) : (
                !selectionComplete && (
                  <p className="mt-2.5 text-center text-xs text-[#718078]">
                    Select your pickup and return dates in the calendar below.
                  </p>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <section className="rounded-[26px] bg-white p-5 shadow-[0_10px_35px_rgba(16,35,29,0.06)] sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                  Rental schedule
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-[-0.035em]">
                  Availability calendar
                </h2>
                <p className="mt-2 text-xs text-[#718078]">
                  {!selectedStart
                    ? "Select a pickup date, then choose your return date."
                    : !selectedEnd
                      ? `Pickup: ${formatBookingDate(selectedStart)} · Now select a return date.`
                      : `${rentalDays} ${
                          rentalDays === 1 ? "day" : "days"
                        } selected.`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCalendarMonth(
                      new Date(
                        calendarMonth.getFullYear(),
                        calendarMonth.getMonth() - 1,
                        1,
                      ),
                    )
                  }
                  className="grid h-10 w-10 place-items-center rounded-full border border-[#10231d]/15 transition hover:bg-[#f4f1e8]"
                  aria-label="Previous month"
                >
                  <Icon name="arrow" className="h-4 w-4 rotate-180" />
                </button>
                <button
                  onClick={() =>
                    setCalendarMonth(
                      new Date(
                        calendarMonth.getFullYear(),
                        calendarMonth.getMonth() + 1,
                        1,
                      ),
                    )
                  }
                  className="grid h-10 w-10 place-items-center rounded-full border border-[#10231d]/15 transition hover:bg-[#f4f1e8]"
                  aria-label="Next month"
                >
                  <Icon name="arrow" className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p className="text-base font-bold">
                {calendarMonth.toLocaleDateString("en-NP", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <button
                onClick={() =>
                  setCalendarMonth(
                    new Date(today.getFullYear(), today.getMonth(), 1),
                  )
                }
                className="text-xs font-bold text-[#607a54] hover:underline"
              >
                Today
              </button>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (weekday) => (
                  <span
                    key={weekday}
                    className="py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#839089]"
                  >
                    {weekday}
                  </span>
                ),
              )}
              {calendarDays.map((date) => {
                const outsideMonth =
                  date.getMonth() !== calendarMonth.getMonth()
                const pastDate = date < today
                const preBooked = isPreBooked(date)
                const currentDay = isSameDay(date, today)
                const selectedBoundary =
                  (selectedStart && isSameDay(date, selectedStart)) ||
                  (selectedEnd && isSameDay(date, selectedEnd))
                const selectedRange =
                  selectedStart &&
                  selectedEnd &&
                  date > selectedStart &&
                  date < selectedEnd
                const unavailable =
                  !motorbike.availability ||
                  outsideMonth ||
                  pastDate ||
                  preBooked

                return (
                  <button
                    type="button"
                    key={date.toISOString()}
                    onClick={() => selectRentalDate(date)}
                    disabled={unavailable}
                    className={`relative grid h-9 place-items-center rounded-lg text-xs font-bold sm:h-10 sm:text-sm ${
                      selectedBoundary
                        ? "bg-[#d9ff57] text-[#10231d] shadow-sm"
                        : selectedRange
                          ? "bg-[#efffc0] text-[#34552d]"
                          : outsideMonth
                            ? "text-[#10231d]/20"
                            : pastDate
                              ? "bg-[#10231d]/5 text-[#10231d]/30"
                              : preBooked
                                ? "bg-[#ffe3df] text-[#8a2f25]"
                                : "cursor-pointer bg-[#f1f5ec] text-[#34552d] transition hover:bg-[#d9ff57]"
                    } ${
                      currentDay ? "ring-2 ring-[#10231d] ring-offset-2" : ""
                    }`}
                    title={
                      preBooked
                        ? "Booked"
                        : pastDate
                          ? "Past date"
                          : "Available"
                    }
                  >
                    {date.getDate()}
                    {preBooked && !outsideMonth && (
                      <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[#c55b4c]" />
                    )}
                  </button>
                )
              })}
            </div>

            {datesError && (
              <p
                className="mt-5 rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
                role="alert"
              >
                {datesError}
              </p>
            )}

            {selectionError && (
              <p
                className="mt-5 rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
                role="alert"
              >
                {selectionError}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-5 border-t border-[#10231d]/10 pt-4 text-xs font-semibold text-[#66736d]">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#d9ff57]" /> Selected
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#f1f5ec]" /> Available
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#ffe3df]" /> Booked
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#10231d]/10" /> Past date
              </span>
            </div>
          </section>

          <aside className="flex flex-col rounded-[26px] bg-[#132a22] p-5 text-white shadow-[0_10px_35px_rgba(16,35,29,0.12)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d9ff57]">
                Current availability
              </p>
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${bikeStatusClass}`}
              >
                {bikeStatusLabel}
              </span>
            </div>
            <div className="mt-4 border-b border-white/15 pb-5">
              <p className="text-4xl font-semibold tracking-[-0.055em] text-[#d9ff57]">
                {!motorbike.availability
                  ? bikeStatusLabel
                  : loadingDates
                    ? "…"
                    : availableDays !== null
                      ? availableDays
                      : "Open"}
              </p>
              <p className="mt-2 text-xl font-bold">
                {!motorbike.availability
                  ? "Not bookable right now"
                  : loadingDates
                    ? "Checking schedule"
                    : availableDays !== null
                      ? "days available"
                      : "no upcoming bookings"}
              </p>
              <p className="mt-3 text-sm leading-6 text-white/60">
                {!motorbike.availability
                  ? "This motorbike is currently unavailable or under maintenance."
                  : availableDays !== null
                    ? "This motorbike can be booked from today until the next reservation begins."
                    : "Pick any pickup and return dates starting from today."}
              </p>
            </div>

            {selectionComplete && (
              <div className="mt-5 rounded-2xl bg-white/8 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#d9ff57]">
                  Your rental
                </p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-white/40">
                      Pickup
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {formatBookingDate(selectedStart)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-white/40">
                      Return
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {formatBookingDate(selectedEnd)}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
                  <p className="text-sm text-white/60">
                    {rentalDays} {rentalDays === 1 ? "day" : "days"}
                  </p>
                  <p className="text-xl font-bold text-[#d9ff57]">
                    {formatNpr(totalCost)}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/45">
                Reserved dates
              </p>
              <div className="mt-3 space-y-2.5">
                {bookedRanges.length === 0 ? (
                  <p className="rounded-xl bg-white/8 p-4 text-xs leading-5 text-white/60">
                    {loadingDates
                      ? "Loading reserved dates…"
                      : "No reserved dates yet."}
                  </p>
                ) : (
                  bookedRanges.map((booking, index) => {
                    const statusText =
                      booking.status === "maintenance"
                        ? "Maintenance"
                        : booking.status === "picked_up"
                          ? "On the road"
                          : booking.status === "pending"
                            ? "Pending"
                            : "Reserved"
                    return (
                      <div
                        key={`${booking.start.toISOString()}-${index}`}
                        className="rounded-xl bg-white/8 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-bold">
                            Reservation {index + 1}
                          </p>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${
                              booking.status === "maintenance"
                                ? "bg-[#ede9fe] text-[#5b21b6]"
                                : index === 0
                                  ? "bg-[#d9ff57] text-[#10231d]"
                                  : "bg-white/15 text-white"
                            }`}
                          >
                            {statusText}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-white/55">
                          {formatBookingDate(booking.start)} –{" "}
                          {formatBookingDate(booking.end)}
                        </p>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            <div className="mt-auto pt-5">
              <div className="flex items-start gap-3 rounded-xl border border-white/15 p-4">
                <Icon
                  name="calendar"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#d9ff57]"
                />
                <p className="text-xs leading-5 text-white/60">
                  Choose dates before the first red block to avoid overlapping
                  an existing reservation.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}
