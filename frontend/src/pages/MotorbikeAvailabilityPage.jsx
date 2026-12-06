import { useEffect, useState } from "react"
import Icon from "../components/Icon"
import { API } from "../config"
import { availabilityPages, formatNpr } from "../data/fleetData"

export default function MotorbikeAvailabilityPage({
  category,
  onViewMotorbike,
}) {
  const pageDetails = availabilityPages[category]
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [brand, setBrand] = useState("All brands")

  useEffect(() => {
    let ignore = false
    fetch(`${API}/api/bikes/?category=${category}`)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed")
        return res.json()
      })
      .then((data) => {
        if (!ignore) setInventory(data)
      })
      .catch(() => {
        if (!ignore)
          setError("Could not load motorbikes. Is the Django server running?")
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [category])

  const availableCount = inventory.filter((m) => m.availability).length
  const brands = [...new Set(inventory.map((m) => m.brand))]
  const visibleMotorbikes =
    brand === "All brands"
      ? inventory
      : inventory.filter((m) => m.brand === brand)

  return (
    <main className="min-h-screen bg-[#f4f1e8] text-[#10231d]">
      <header className="bg-[#132a22] text-white">
        <div className="mx-auto max-w-[1440px] px-5 pb-16 pt-12 sm:px-8 lg:px-12 lg:pb-20 lg:pt-16">
          <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#d9ff57]">
            <Icon name="location" className="h-4 w-4" /> Pokhara
          </p>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold leading-[0.96] tracking-[-0.055em] sm:text-7xl">
                {pageDetails.title}
                <br />
                <span className="font-serif italic text-[#d9ff57]">
                  {pageDetails.accent}
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/65">
                {pageDetails.description}
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-4">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d9ff57] opacity-50" />
                <span className="relative h-3 w-3 rounded-full bg-[#d9ff57]" />
              </span>
              <div>
                <p className="text-sm font-bold">
                  {availableCount} motorbikes available
                </p>
                <p className="text-xs text-white/55">Updated just now</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="mb-9 flex flex-col justify-between gap-5 border-b border-[#10231d]/15 pb-7 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
              Choose your ride
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.035em]">
              {visibleMotorbikes.length} motorbikes
            </h2>
          </div>
          <label className="flex min-w-[220px] items-center gap-3 rounded-xl border border-[#10231d]/15 bg-white px-4 py-3">
            <Icon name="location" className="h-4 w-4 text-[#607a54]" />
            <select
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              className="w-full appearance-none bg-transparent text-sm font-semibold outline-none"
            >
              <option>All brands</option>
              {brands.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <Icon name="chevron" className="h-4 w-4" />
          </label>
        </div>

        {loading && (
          <p className="text-sm text-[#718078]">Loading motorbikes…</p>
        )}
        {error && (
          <p className="rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]">
            {error}
          </p>
        )}
        {!loading && !error && visibleMotorbikes.length === 0 && (
          <p className="text-sm text-[#718078]">
            No motorbikes in this category yet.
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMotorbikes.map((motorbike) => (
            <article
              key={motorbike.id}
              onClick={() => onViewMotorbike(motorbike, category)}
              className={`group flex cursor-pointer flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_8px_30px_rgba(16,35,29,0.06)] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(16,35,29,0.1)] ${
                motorbike.availability ? "" : "opacity-75"
              }`}
            >
              <div
                className={`relative aspect-[4/3] overflow-hidden ${pageDetails.imageBackground}`}
              >
                {motorbike.image ? (
                  <img
                    src={motorbike.image}
                    alt={`${motorbike.brand} ${motorbike.name} motorbike`}
                    className="h-full w-full object-cover mix-blend-multiply transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-sm font-semibold text-[#10231d]/40">
                    No photo yet
                  </div>
                )}
                <span
                  className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] ${
                    motorbike.availability ? "text-[#44603b]" : "text-[#8a2f25]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      motorbike.availability ? "bg-[#77a85f]" : "bg-[#c55b4c]"
                    }`}
                  />
                  {motorbike.availability ? "Available" : "Unavailable"}
                </span>
                <span className="absolute right-4 top-4 rounded-full bg-[#10231d] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-white">
                  {motorbike.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold leading-snug tracking-[-0.03em]">
                      {motorbike.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#718078]">
                      {motorbike.engine} · Helmet included
                    </p>
                  </div>
                  <p className="shrink-0 whitespace-nowrap text-right text-lg font-bold">
                    {formatNpr(motorbike.rate)}
                    <span className="block text-[10px] font-medium text-[#718078]">
                      per day
                    </span>
                  </p>
                </div>
                <div className="mt-auto pt-5">
                  <div className="mb-5 h-px bg-[#10231d]/10" />
                  <button
                    onClick={(event) => {
                      event.stopPropagation()
                      onViewMotorbike(motorbike, category)
                    }}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition ${
                      !motorbike.availability
                        ? "bg-[#10231d]/10 text-[#10231d] hover:bg-[#10231d]/15"
                        : "bg-[#d9ff57] hover:bg-[#c7ef42]"
                    }`}
                  >
                    {!motorbike.availability ? (
                      <>
                        View details <Icon name="arrow" className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Choose this motorbike{" "}
                        <Icon name="arrow" className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
