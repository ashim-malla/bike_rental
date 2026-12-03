import { useState } from "react"

function ContactIcon({ name, className = "h-5 w-5" }) {
  const paths = {
    location: (
      <>
        <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" />
        <circle cx="12" cy="11" r="2.2" />
      </>
    ),
    phone: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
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

export default function ContactUsPage({ currentUser, onBrowse }) {
  const [form, setForm] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    topic: "Booking inquiry",
    message: "",
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return
    setSubmitted(true)
    setForm((prev) => ({ ...prev, message: "" }))
  }

  return (
    <main className="min-h-screen bg-[#f4f1e8] text-[#10231d]">
      <header className="bg-[#132a22] text-white">
        <div className="mx-auto max-w-[1440px] px-5 pb-14 pt-12 sm:px-8 lg:px-12 lg:pb-16 lg:pt-16">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#d9ff57]">
            Contact us
          </p>
          <h1 className="text-4xl font-semibold leading-[0.98] tracking-[-0.05em] sm:text-6xl">
            Questions before you ride?{" "}
            <span className="font-serif italic text-[#d9ff57]">
              We are here.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
            Reach out for group rentals, custom routes, pickup hubs across
            Pokhara Valley, or help with an existing reservation.
          </p>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:px-12 lg:py-16">
        <div className="space-y-5">
          <div className="rounded-[26px] bg-white p-6 shadow-[0_10px_35px_rgba(16,35,29,0.06)] sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
              Our hubs & support
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.035em]">
              Visit or call Spoke
            </h2>

            <div className="mt-6 space-y-5">
              {[
                {
                  icon: "location",
                  label: "Main hub",
                  value: "Lakeside Road, Pokhara 33700",
                  sub: "Pickup hubs also in Damside & Chipledhunga",
                },
                {
                  icon: "phone",
                  label: "Phone & roadside support",
                  value: "+977 01-4700123",
                  sub: "24/7 assistance for active riders",
                },
                {
                  icon: "mail",
                  label: "Email",
                  value: "hello@spokerentals.com",
                  sub: "Typical response within 2 hours",
                },
                {
                  icon: "clock",
                  label: "Opening hours",
                  value: "Daily, 7:00 AM – 8:00 PM",
                  sub: "Early pickups available by request",
                },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f1f5ec] text-[#607a54]">
                    <ContactIcon name={item.icon} className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#718078]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm font-bold">{item.value}</p>
                    <p className="text-xs text-[#718078]">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {onBrowse && (
              <button
                type="button"
                onClick={onBrowse}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold text-[#10231d] transition hover:bg-[#c7ef42]"
              >
                Browse motorbikes
                <ContactIcon name="arrow" className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[26px] bg-white p-6 shadow-[0_10px_35px_rgba(16,35,29,0.06)] sm:p-8"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
            Send a message
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.035em]">
            Drop us a line
          </h2>

          {submitted && (
            <div
              className="mt-5 rounded-xl bg-[#e7f2df] px-4 py-3 text-sm font-semibold text-[#34552d]"
              role="status"
            >
              Thanks for reaching out! Our team will get back to you shortly.
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
              Full name
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => {
                  setSubmitted(false)
                  setForm((f) => ({ ...f, name: e.target.value }))
                }}
                placeholder="Your name"
                className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
              />
            </label>

            <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
              Email
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => {
                  setSubmitted(false)
                  setForm((f) => ({ ...f, email: e.target.value }))
                }}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
              />
            </label>
          </div>

          <label className="mt-4 block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
            Topic
            <select
              value={form.topic}
              onChange={(e) => {
                setSubmitted(false)
                setForm((f) => ({ ...f, topic: e.target.value }))
              }}
              className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm font-semibold text-[#10231d] outline-none focus:border-[#10231d]"
            >
              <option value="Booking inquiry">Booking inquiry</option>
              <option value="Long-term or group rental">
                Long-term or group rental
              </option>
              <option value="Pickup hub & delivery">
                Pickup hub & delivery
              </option>
              <option value="Support with existing booking">
                Support with existing booking
              </option>
            </select>
          </label>

          <label className="mt-4 block text-xs font-bold uppercase tracking-[0.12em] text-[#718078]">
            Message
            <textarea
              rows={5}
              required
              value={form.message}
              onChange={(e) => {
                setSubmitted(false)
                setForm((f) => ({ ...f, message: e.target.value }))
              }}
              placeholder="Tell us about your trip dates, preferred motorbike, or question…"
              className="mt-1.5 w-full rounded-xl border border-[#10231d]/15 bg-[#f8f6ef] px-4 py-2.5 text-sm text-[#10231d] outline-none focus:border-[#10231d]"
            />
          </label>

          <button
            type="submit"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#10231d] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#1e3b31]"
          >
            Send message
            <ContactIcon name="arrow" className="h-4 w-4" />
          </button>
        </form>
      </section>
    </main>
  )
}
