import { useState } from "react"

// Three-line hamburger icon used by the mobile menu button
function MenuIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export default function Navbar({
  currentUser,
  currentPage = "home",
  onNavigate,
  onSection,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const navigateTo = (page) => {
    setMenuOpen(false)
    onNavigate(page)
  }

  const navigateSection = (sectionId) => {
    setMenuOpen(false)
    onSection(sectionId)
  }

  const isFleetActive = [
    "motorbikes",
    "scooter",
    "street",
    "adventure",
    "motorbike-detail",
  ].includes(currentPage)
  const accountPage = currentUser?.is_staff ? "admin" : "dashboard"

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#132a22]/95 text-white backdrop-blur-md">
      <nav className="relative mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        {/* ===== LOGO ===== */}
        <button
          type="button"
          onClick={() => navigateTo("home")}
          className="flex items-center gap-3"
          aria-label="Spoke home"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/30">
            <span className="h-4 w-4 rounded-full border-[5px] border-[#d9ff57]" />
          </span>
          <span className="text-[22px] font-bold tracking-[-0.04em]">
            spoke.
          </span>
        </button>

        {/* ===== DESKTOP LINKS (hidden on small screens) ===== */}
        <div className="hidden items-center gap-10 text-sm font-medium lg:flex">
          <button
            type="button"
            onClick={() => navigateTo("motorbikes")}
            className={`transition hover:text-[#d9ff57] ${isFleetActive ? "text-[#d9ff57]" : ""
              }`}
          >
            Our motorbikes
          </button>

          {currentUser && (
            <button
              type="button"
              onClick={() => navigateTo("bookings")}
              className={`transition hover:text-[#d9ff57] ${currentPage === "bookings" ? "text-[#d9ff57]" : ""
                }`}
            >
              My bookings
            </button>
          )}

          <button
            type="button"
            onClick={() => navigateSection("how")}
            className="transition hover:text-[#d9ff57]"
          >
            How it works
          </button>
          <button
            type="button"
            onClick={() => navigateTo("contact")}
            className={`transition hover:text-[#d9ff57] ${
              currentPage === "contact" ? "text-[#d9ff57]" : ""
            }`}
          >
            Contact Us
          </button>
        </div>

        {/* ===== DESKTOP ACCOUNT AREA (hidden on small screens) ===== */}
        <div className="hidden items-center gap-5 lg:flex">
          {currentUser ? (
            <button
              type="button"
              onClick={() => navigateTo(accountPage)}
              className={`flex items-center gap-2.5 text-sm font-semibold transition hover:text-[#d9ff57] ${currentPage === accountPage ? "text-[#d9ff57]" : ""
                }`}
              aria-label="Open my dashboard"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs text-[#d9ff57]">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo("login")}
              className="rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold text-[#10231d] transition hover:bg-white"
            >
              Login
            </button>
          )}

          <button
            type="button"
            onClick={() => navigateTo("motorbikes")}
            className="rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold text-[#10231d] transition hover:bg-white"
          >
            Book Now
          </button>
        </div>

        {/* ===== MOBILE TOP BAR (hidden on large screens) ===== */}
        <div className="flex items-center gap-2 lg:hidden">
          {currentUser ? (
            <button
              type="button"
              onClick={() => navigateTo(accountPage)}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold text-[#d9ff57]"
              aria-label="Open my dashboard"
            >
              {currentUser.name.charAt(0).toUpperCase()}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo("login")}
              className="rounded-full bg-[#d9ff57] px-3 py-2 text-xs font-bold text-[#10231d]"
            >
              Login
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            className="rounded-full border border-white/30 p-2.5"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            <MenuIcon />
          </button>
        </div>
      </nav>

      {/* ===== MOBILE MENU (only rendered while menuOpen is true) ===== */}
      {menuOpen && (
        <div className="absolute left-5 right-5 top-20 z-50 rounded-2xl bg-[#f4f1e8] p-6 text-[#10231d] shadow-2xl lg:hidden">
          <div className="flex flex-col gap-5 font-semibold">
            <button
              type="button"
              onClick={() => navigateTo("motorbikes")}
              className="text-left"
            >
              Our motorbikes
            </button>

            {currentUser && (
              <button
                type="button"
                onClick={() => navigateTo("bookings")}
                className="text-left"
              >
                My bookings
              </button>
            )}

            <button
              type="button"
              onClick={() => navigateSection("how")}
              className="text-left"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => navigateTo("contact")}
              className="text-left"
            >
              Contact Us
            </button>

            {currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo(accountPage)}
                  className="flex items-center gap-3 rounded-xl bg-[#10231d]/5 p-3 text-left"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#10231d] text-xs text-[#d9ff57]">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>
                  <span>My dashboard</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onLogout()
                  }}
                  className="text-left"
                >
                  Sign out
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => navigateTo("motorbikes")}
              className="block w-full rounded-xl bg-[#d9ff57] px-3 py-2.5 text-center text-xs font-bold text-[#10231d]"
            >
              Book Now
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
