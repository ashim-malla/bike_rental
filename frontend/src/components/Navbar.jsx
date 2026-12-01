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

export default function Navbar({ currentUser, onNavigate, onLogout }) {
  // Controls whether the mobile menu is open
  const [menuOpen, setMenuOpen] = useState(false)

  // Close the mobile menu, then ask App.jsx to switch to another page
  const navigateTo = (page) => {
    setMenuOpen(false)
    onNavigate(page)
  }

  return (
    <>
      <nav className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
        {/* ===== LOGO ===== */}
        <a href="#" className="flex items-center gap-3" aria-label="Spoke home">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/30">
            <span className="h-4 w-4 rounded-full border-[5px] border-[#d9ff57]" />
          </span>
          <span className="text-[22px] font-bold tracking-[-0.04em]">
            spoke.
          </span>
        </a>

        {/* ===== DESKTOP LINKS (hidden on small screens) ===== */}
        <div className="hidden items-center gap-10 text-sm font-medium lg:flex">
          {/* Opens the full bikes page */}
          <button
            onClick={() => navigateTo("motorbikes")}
            className="transition hover:text-[#d9ff57]"
          >
            Our motorbikes
          </button>

          {/* Only signed-in customers see their bookings */}
          {currentUser && (
            <button
              onClick={() => navigateTo("bookings")}
              className="transition hover:text-[#d9ff57]"
            >
              My bookings
            </button>
          )}

          {/* These two scroll down the home page */}
          <a className="transition hover:text-[#d9ff57]" href="#how">
            How it works
          </a>
          <a className="transition hover:text-[#d9ff57]" href="#locations">
            Locations
          </a>
        </div>

        {/* ===== DESKTOP ACCOUNT AREA (hidden on small screens) ===== */}
        <div className="hidden items-center gap-5 lg:flex">
          {currentUser ? (
            // Signed in: avatar and name open the dashboard, plus a sign out button
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <button
                onClick={() => navigateTo(currentUser.is_staff ? "admin" : "dashboard")}
                className="flex items-center gap-2.5 transition hover:text-[#d9ff57]"
                aria-label="Open my dashboard"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs text-[#d9ff57]">
                  {currentUser.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-36 truncate">{currentUser.name}</span>
              </button>
              <button
                onClick={onLogout}
                className="ml-3 text-sm font-semibold transition hover:text-[#d9ff57]"
              >
                Sign out
              </button>
            </div>
          ) : (
            // Signed out: a single Login button
            <button
              onClick={() => navigateTo("login")}
              className="rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold text-[#10231d] transition hover:bg-white"
            >
              Login
            </button>
          )}

          {/* Scrolls to the booking box on the home page */}
          <a
            href="#book"
            className="rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold text-[#10231d] transition hover:bg-white"
          >
            Book a motorbike
          </a>
        </div>

        {/* ===== MOBILE TOP BAR (hidden on large screens) ===== */}
        <div className="flex items-center gap-2 lg:hidden">
          {currentUser ? (
            // Signed in: show the customer's name, which opens the dashboard
            <button
              onClick={() => navigateTo("dashboard")}
              className="max-w-24 truncate text-xs font-bold text-[#d9ff57] sm:max-w-40"
              aria-label="Open my dashboard"
            >
              {currentUser.name}
            </button>
          ) : (
            // Signed out: a single Login button
            <button
              onClick={() => navigateTo("login")}
              className="rounded-full bg-[#d9ff57] px-3 py-2 text-xs font-bold text-[#10231d]"
            >
              Login
            </button>
          )}

          {/* Hamburger icon: opens and closes the menu below */}
          <button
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
        <div className="absolute left-5 right-5 top-20 z-30 rounded-2xl bg-[#f4f1e8] p-6 text-[#10231d] shadow-2xl lg:hidden">
          <div className="flex flex-col gap-5 font-semibold">
            {/* Opens the full bikes page */}
            <button
              onClick={() => navigateTo("motorbikes")}
              className="text-left"
            >
              Our motorbikes
            </button>

            {/* Only signed-in customers see their bookings */}
            {currentUser && (
              <button
                onClick={() => navigateTo("bookings")}
                className="text-left"
              >
                My bookings
              </button>
            )}

            {/* These two scroll down the home page and close the menu */}
            <a onClick={() => setMenuOpen(false)} href="#how">
              How it works
            </a>
            <a onClick={() => setMenuOpen(false)} href="#locations">
              Locations
            </a>

            {/* Signed in only: dashboard shortcut and sign out.
                Signed-out visitors use the Login button in the top bar. */}
            {currentUser && (
              <>
                {/* Avatar and name: opens the dashboard */}
                <button
                  onClick={() => navigateTo(currentUser.is_staff ? "admin" : "dashboard")}
                  className="flex items-center gap-3 rounded-xl bg-[#10231d]/5 p-3 text-left"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#10231d] text-xs text-[#d9ff57]">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate">{currentUser.name}</span>
                </button>

                {/* Close the menu, then call onLogout from App.jsx */}
                <button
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

            {/* Scrolls to the booking box on the home page */}
            <a
              onClick={() => setMenuOpen(false)}
              href="#book"
              className="block w-full bg-[#d9ff57] px-3 py-2 text-xs font-bold text-[#10231d]"
            >
              Book a motorbike
            </a>
          </div>
        </div>
      )}
    </>
  )
}