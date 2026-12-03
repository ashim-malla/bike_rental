import { useState } from "react"

const inputClassName =
  "w-full rounded-xl border border-[#10231d]/15 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#8e9893] focus:border-[#607a54] focus:ring-4 focus:ring-[#607a54]/10"

export default function BikeFormModal({ bike, onClose, onSave, busy }) {
  const isEditing = Boolean(bike)
  const [brand, setBrand] = useState(bike?.brand ?? "")
  const [name, setName] = useState(bike?.name ?? "")
  const [category, setCategory] = useState(bike?.category ?? "scooter")
  const [engine, setEngine] = useState(bike?.engine ?? "")
  const [rate, setRate] = useState(bike ? String(bike.rate) : "")
  const [registrationNumber, setRegistrationNumber] = useState(
    bike?.registration_number ?? "",
  )
  const [availability, setAvailability] = useState(bike?.availability ?? true)
  const [imageFile, setImageFile] = useState(null)
  const [formError, setFormError] = useState("")

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError("")

    const parsedRate = Number(rate)
    if (!Number.isInteger(parsedRate) || parsedRate < 1) {
      setFormError("Daily rate must be a whole number of at least 1 NPR.")
      return
    }

    let payload
    if (imageFile) {
      payload = new FormData()
      payload.append("brand", brand.trim())
      payload.append("name", name.trim())
      payload.append("category", category)
      payload.append("engine", engine.trim())
      payload.append("rate", String(parsedRate))
      payload.append("registration_number", registrationNumber.trim())
      payload.append("availability", String(availability))
      payload.append("image", imageFile)
    } else {
      payload = {
        brand: brand.trim(),
        name: name.trim(),
        category,
        engine: engine.trim(),
        rate: parsedRate,
        registration_number: registrationNumber.trim() || null,
        availability,
      }
    }

    try {
      await onSave(payload, bike?.id ?? null)
    } catch (err) {
      setFormError(err.message || "Could not save motorbike.")
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#10231d]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bike-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[26px] bg-[#f8f6ef] p-6 text-[#10231d] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
              Fleet management
            </p>
            <h2
              id="bike-modal-title"
              className="mt-1 text-2xl font-bold tracking-[-0.035em]"
            >
              {isEditing
                ? `Edit ${bike.brand} ${bike.name}`
                : "Add a new motorbike"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#10231d]/15 px-3.5 py-1.5 text-xs font-bold transition hover:bg-black/5"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold">Brand</span>
              <input
                type="text"
                required
                maxLength={50}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. KTM"
                className={inputClassName}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold">Model name</span>
              <input
                type="text"
                required
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Duke 390"
                className={inputClassName}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClassName}
              >
                <option value="scooter">Scooter</option>
                <option value="street">Street</option>
                <option value="adventure">Adventure</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold">Engine</span>
              <input
                type="text"
                required
                maxLength={50}
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                placeholder="e.g. 373cc"
                className={inputClassName}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold">
                Daily rate (NPR)
              </span>
              <input
                type="number"
                required
                min="1"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="e.g. 3500"
                className={inputClassName}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold">
                Registration number
              </span>
              <input
                type="text"
                maxLength={20}
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="e.g. BA 02 PA 1234"
                className={inputClassName}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold">
              Photo {isEditing ? "(leave empty to keep current)" : "(optional)"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-[#10231d]/15 bg-white px-4 py-2.5 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#10231d] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
            />
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-[#10231d]/10 bg-white px-4 py-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={availability}
              onChange={(e) => setAvailability(e.target.checked)}
              className="h-4 w-4 accent-[#10231d]"
            />
            Available for booking immediately
          </label>

          {formError && (
            <p
              className="rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
              role="alert"
            >
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#10231d]/15 px-5 py-3 text-sm font-bold transition hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#d9ff57] px-6 py-3 text-sm font-bold text-[#10231d] transition hover:bg-[#c7ef42] disabled:opacity-50"
            >
              {busy
                ? "Saving…"
                : isEditing
                  ? "Save changes"
                  : "Add motorbike"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
