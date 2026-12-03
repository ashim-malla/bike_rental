import { useEffect, useState } from "react"

const inputClassName =
  "w-full rounded-xl border border-[#10231d]/15 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-[#607a54]"

export default function CustomerManageModal({
  customer,
  onClose,
  onSaveCustomer,
  onFetchHistory,
  formatNpr,
  formatDate,
  busy,
}) {
  const [name, setName] = useState(customer.name || "")
  const [email, setEmail] = useState(customer.email || "")
  const [phone, setPhone] = useState(customer.phone || "")
  const [isActive, setIsActive] = useState(customer.is_active !== false)
  const [formError, setFormError] = useState("")

  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [historyError, setHistoryError] = useState("")

  useEffect(() => {
    let ignore = false
    onFetchHistory(customer.id)
      .then((data) => {
        if (!ignore) setHistory(data)
      })
      .catch((err) => {
        if (!ignore) setHistoryError(err.message || "Could not load history.")
      })
      .finally(() => {
        if (!ignore) setLoadingHistory(false)
      })
    return () => {
      ignore = true
    }
  }, [customer.id, onFetchHistory])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError("")
    try {
      await onSaveCustomer(customer.id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        is_active: isActive,
      })
    } catch (err) {
      setFormError(err.message || "Could not update customer.")
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#10231d]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[26px] bg-[#f8f6ef] p-6 text-[#10231d] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
              Customer management
            </p>
            <h2
              id="customer-modal-title"
              className="mt-1 text-2xl font-bold tracking-[-0.035em]"
            >
              {customer.name}
            </h2>
            <p className="mt-1 text-xs text-[#718078]">
              Joined {formatDate(customer.joined)} · {customer.booking_count}{" "}
              bookings · {formatNpr(customer.total_spent ?? 0)} spent
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#10231d]/15 px-3.5 py-1.5 text-xs font-bold transition hover:bg-black/5"
          >
            Close
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-[20px] bg-white p-5 shadow-xs"
        >
          <h3 className="text-sm font-bold">Account details & access</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">Full name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">Phone</span>
              <input
                type="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClassName}
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-bold">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClassName}
            />
          </label>

          <label className="flex items-start gap-3 rounded-xl border border-[#10231d]/10 bg-[#f8f6ef] p-3.5 text-xs">
            <input
              type="checkbox"
              checked={!isActive}
              onChange={(e) => setIsActive(!e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#8a2f25]"
            />
            <span>
              <strong className="block text-sm text-[#10231d]">
                Restrict / deactivate this account
              </strong>
              <span className="text-[#718078]">
                Deactivated accounts are signed out immediately and cannot log
                in or place new bookings.
              </span>
            </span>
          </label>

          {formError && (
            <p
              className="rounded-xl bg-[#ffe3df] px-4 py-2.5 text-xs font-semibold text-[#8a2f25]"
              role="alert"
            >
              {formError}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#d9ff57] px-5 py-2.5 text-xs font-bold text-[#10231d] transition hover:bg-[#c7ef42] disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save account"}
            </button>
          </div>
        </form>

        <div className="mt-6 rounded-[20px] bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold">Booking history</h3>
          {loadingHistory && (
            <p className="mt-3 text-xs text-[#718078]">Loading history…</p>
          )}
          {historyError && (
            <p className="mt-3 text-xs font-semibold text-[#8a2f25]">
              {historyError}
            </p>
          )}
          {!loadingHistory && !historyError && history.length === 0 && (
            <p className="mt-3 text-xs text-[#718078]">
              This customer has no bookings yet.
            </p>
          )}
          {!loadingHistory && !historyError && history.length > 0 && (
            <div className="mt-3 space-y-2.5">
              {history.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f8f6ef] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold">
                      {b.reference} · {b.bike.brand} {b.bike.name}
                    </p>
                    <p className="mt-0.5 text-[#718078]">
                      {formatDate(b.pickup_date)} – {formatDate(b.return_date)}{" "}
                      ({b.rental_days}d ·{" "}
                      {b.payment_method === "pickup" ? "Pay at pickup" : "Online"})
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatNpr(b.total_cost)}</p>
                    <span className="mt-0.5 inline-block text-[10px] font-bold uppercase tracking-[0.1em] text-[#607a54]">
                      {b.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
