import { useEffect, useRef, useState } from "react"
import heroBgImg from "../assets/hero-bg-img.webp"
import Icon from "../components/Icon"
import { formatNpr, getCategoryCard, motorbikeTypes } from "../data/fleetData"

export default function HomePage({ fleet, onNavigate }) {
  const mapContainerRef = useRef(null)
  const [showMap, setShowMap] = useState(false)

  useEffect(() => {
    const el = mapContainerRef.current
    if (!el || showMap) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShowMap(true)
          observer.disconnect()
        }
      },
      { rootMargin: "200px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [showMap])

  return (
    <main className="min-h-screen overflow-hidden bg-[#f4f1e8] text-[#10231d]">
      <section className="relative min-h-[460px] bg-[#132a22] text-white lg:min-h-[520px]">
        <div className="absolute inset-0 lg:left-[49%]">
          <img
            src={heroBgImg}
            alt="Motorbike rider moving through the city"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-bottom"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#132a22]/30 via-[#132a22]/25 to-[#132a22] lg:bg-gradient-to-r lg:from-[#132a22] lg:via-[#132a22]/20 lg:to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 pb-14 pt-12 sm:px-8 lg:px-12 lg:pb-16 lg:pt-16">
          <div className="max-w-[660px]">
            <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#d9ff57]">
              <Icon name="spark" className="h-4 w-4" /> Your city, your ride
            </p>
            <h1 className="max-w-[640px] text-[54px] font-semibold leading-[0.93] tracking-[-0.055em] sm:text-[76px] lg:text-[92px]">
              Go further.
              <br />
              <span className="font-serif italic text-[#d9ff57]">
                Ride easy.
              </span>
            </h1>
            <p className="mt-5 max-w-[500px] text-base leading-7 text-white/72 sm:text-lg">
              Premium motorbikes, ready when you are. Move through the city and
              beyond on your own terms.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 lg:mt-9">
            <button
              type="button"
              onClick={() => onNavigate("motorbikes")}
              className="inline-flex items-center gap-3 rounded-full bg-[#d9ff57] px-8 py-4 text-sm font-bold text-[#10231d] shadow-[0_18px_45px_rgba(0,0,0,0.22)] transition hover:bg-[#c7ef42]"
            >
              Browse bikes
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <section
        id="motorbikes"
        className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-12"
      >
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-3xl font-bold uppercase tracking-[0.18em] text-[#607a54]">
              Meet the fleet
            </p>
            <h2 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-6xl">
              A motorbike for every journey.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#5f6a65]">
            From quick coffee runs to all-day adventures, every ride is tuned,
            clean, and ready to roll.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {motorbikeTypes.map((category, index) => {
            const { bike, lowestRate } = getCategoryCard(fleet, category.page)

            return (
              <article
                key={category.page}
                onClick={() => onNavigate(category.page)}
                className="group cursor-pointer overflow-hidden rounded-[26px] bg-white"
              >
                <div
                  className={`relative aspect-[4/3] overflow-hidden ${category.color}`}
                >
                  {bike?.image && (
                    <img
                      src={bike.image}
                      alt={`${category.label} rental motorbike`}
                      className="h-full w-full object-cover mix-blend-multiply transition duration-700 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em]">
                    {category.type}
                  </span>
                  <span className="absolute right-5 top-5 text-xs font-bold">
                    0{index + 1}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <h3 className="text-2xl font-bold tracking-[-0.03em]">
                      {category.label}
                    </h3>
                    <p className="mt-1 text-sm text-[#748079]">
                      {lowestRate !== null
                        ? `From ${formatNpr(lowestRate)} / day`
                        : "Browse the fleet"}
                    </p>
                  </div>
                  <button
                    onClick={(event) => {
                      event.stopPropagation()
                      onNavigate(category.page)
                    }}
                    aria-label={`View ${category.label}`}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#10231d] text-white transition group-hover:bg-[#d9ff57] group-hover:text-[#10231d]"
                  >
                    <Icon name="arrow" className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section
        id="how"
        className="scroll-mt-20 bg-[#d9ff57] px-5 py-20 sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1344px] gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em]">
              How it works
            </p>
            <h2 className="text-4xl font-semibold leading-[1.03] tracking-[-0.045em] sm:text-6xl">
              Three steps.
              <br />
              <span className="font-serif italic">Zero hassle.</span>
            </h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-[24px] bg-[#10231d]/15 md:grid-cols-3">
            {[
              [
                "01",
                "Choose your ride",
                "Pick the motorbike that fits your plans, from easy scooters to adventure bikes.",
              ],
              [
                "02",
                "Book in seconds",
                "Select your rental hub and dates. No paperwork, no waiting around.",
              ],
              [
                "03",
                "Gear up and go",
                "Grab your helmet, collect your keys, and make the journey yours.",
              ],
            ].map(([number, title, text]) => (
              <div key={number} className="bg-[#d9ff57] p-7 lg:p-8">
                <span className="text-xs font-bold">{number}</span>
                <div className="my-8 h-px bg-[#10231d]/25" />
                <h3 className="text-xl font-bold tracking-[-0.025em]">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#3c4c40]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="locations"
        className="scroll-mt-20 bg-[#10231d] px-5 pb-10 pt-20 text-white sm:px-8 lg:px-12 lg:pb-12 lg:pt-24"
      >
        <div className="mx-auto grid max-w-[1344px] overflow-hidden rounded-[30px] bg-[#203a31] lg:grid-cols-2">
          <div className="p-8 sm:p-12 lg:p-16">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9ff57]">
              Our Location
            </p>
            <h2 className="mt-6 max-w-xl text-3xl font-medium leading-[1.25] tracking-[-0.03em] sm:text-4xl">
              Pokhara Wheels is based in Pokhara, Nepal, conveniently located to
              help you explore the beautiful city and its surrounding
              destinations on two wheels.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/75">
              Start your journey with us and enjoy a hassle-free riding
              experience.
            </p>
          </div>
          <div ref={mapContainerRef} className="relative min-h-[380px] bg-[#172d25]">
            {showMap ? (
              <iframe
                title="Pokhara Wheels location on Google Maps"
                src="https://maps.google.com/maps?q=Lakeside,Pokhara,Nepal&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-xs font-semibold text-white/60">
                Loading map…
              </div>
            )}
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-[1344px] border-t border-white/15 pt-8">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-start">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-white/30">
                  <span className="h-3.5 w-3.5 rounded-full border-4 border-[#d9ff57]" />
                </span>
                <span className="text-xl font-bold tracking-[-0.04em]">
                  spoke.
                </span>
              </div>
              <div className="flex items-center gap-3">
                {[
                  {
                    name: "instagram",
                    label: "Instagram",
                    href: "https://instagram.com",
                  },
                  {
                    name: "facebook",
                    label: "Facebook",
                    href: "https://facebook.com",
                  },
                  {
                    name: "linkedin",
                    label: "LinkedIn",
                    href: "https://linkedin.com",
                  },
                ].map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/75 transition hover:border-[#d9ff57] hover:text-[#d9ff57]"
                  >
                    <Icon name={social.name} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#d9ff57]">
                Quick links
              </p>
              <nav
                aria-label="Footer navigation"
                className="flex flex-col items-start gap-2.5 text-sm font-medium text-white/80"
              >
                <button
                  type="button"
                  onClick={() => onNavigate("motorbikes")}
                  className="transition hover:text-[#d9ff57]"
                >
                  Our motorbikes
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("how")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="transition hover:text-[#d9ff57]"
                >
                  How it works
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("contact")}
                  className="transition hover:text-[#d9ff57]"
                >
                  Contact Us
                </button>
              </nav>
            </div>

            <div className="flex flex-col items-start gap-2.5 text-xs text-white/75">
              <a
                href="tel:+9779804145102"
                className="flex items-center gap-2 transition hover:text-[#d9ff57]"
              >
                <Icon name="phone" className="h-4 w-4 text-[#d9ff57]" />
                <span>+977 9804145102</span>
              </a>
              <span className="flex items-center gap-2">
                <Icon name="location" className="h-4 w-4 text-[#d9ff57]" />
                <span>Lakeside Pokhara</span>
              </span>
              <a
                href="mailto:ashim123@gmail.com"
                className="flex items-center gap-2 transition hover:text-[#d9ff57]"
              >
                <Icon name="mail" className="h-4 w-4 text-[#d9ff57]" />
                <span>ashim123@gmail.com</span>
              </a>
              <span className="pt-2 text-white/55">
                © 2026 Spoke Motorbike Rentals. All rights reserved.
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
