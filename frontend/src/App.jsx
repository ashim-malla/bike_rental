import { useEffect, useState } from "react"
import { API } from "./config"
import Navbar from "./components/Navbar"
import { availabilityPages } from "./data/fleetData"
import HomePage from "./pages/HomePage"
import CheckoutPage from "./pages/CheckoutPage"
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"
import MotorbikesPage from "./pages/BikesPage"
import MotorbikeAvailabilityPage from "./pages/MotorbikeAvailabilityPage"
import MotorbikeDetailPage from "./pages/MotorbikeDetailPage"
import DashboardPage from "./pages/DashboardPage"
import MyBookingsPage from "./pages/MyBookingsPage"
import AdminDashboardPage from "./pages/AdminDashboardPage"
import ContactUsPage from "./pages/ContactUsPage"

const pagePaths = {
  home: "/",
  login: "/login",
  signup: "/signup",
  motorbikes: "/motorbikes",
  scooter: "/scooter",
  street: "/street",
  adventure: "/adventure",
  "motorbike-detail": "/motorbike",
  checkout: "/checkout",
  dashboard: "/dashboard",
  bookings: "/bookings",
  admin: "/admin",
  contact: "/contact",
}

const pathToPage = Object.fromEntries(
  Object.entries(pagePaths).map(([page, path]) => [path, page]),
)
const getPageFromUrl = () => pathToPage[window.location.pathname] ?? "home"

function readStoredDetail() {
  try {
    const raw = sessionStorage.getItem("spokeDetailMotorbike")
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function readStoredCheckout() {
  try {
    const raw = sessionStorage.getItem("spokeCheckoutBooking")
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return {
      ...parsed,
      pickupDate: new Date(parsed.pickupDate),
      returnDate: new Date(parsed.returnDate),
    }
  } catch {
    return null
  }
}

export default function App() {
  const [searchDates, setSearchDates] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const [page, setPage] = useState(getPageFromUrl)
  const [detailMotorbike, setDetailMotorbike] = useState(readStoredDetail)
  const [checkoutBooking, setCheckoutBooking] = useState(readStoredCheckout)
  const [authChecking, setAuthChecking] = useState(() =>
    Boolean(localStorage.getItem("spokeToken")),
  )
  const [fleet, setFleet] = useState([])

  useEffect(() => {
    let ignore = false
    fetch(`${API}/api/bikes/`)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed")
        return res.json()
      })
      .then((data) => {
        if (!ignore) setFleet(data)
      })
      .catch(() => {
        if (!ignore) setFleet([])
      })
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    const token = localStorage.getItem("spokeToken")
    if (!token) return
    let ignore = false

    fetch(`${API}/api/auth/me/`, {
      headers: { Authorization: `Token ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem("spokeToken")
          return null
        }
        return res.ok ? res.json() : null
      })
      .then((user) => {
        if (user && !ignore) setCurrentUser(user)
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setAuthChecking(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  const openPage = (nextPage, { replace = false, skipScroll = false } = {}) => {
    setPage(nextPage)
    const url = pagePaths[nextPage] ?? window.location.pathname
    if (replace) {
      window.history.replaceState({ page: nextPage }, "", url)
    } else {
      window.history.pushState({ page: nextPage }, "", url)
    }
    if (!skipScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const scrollToHomeSection = (sectionId) => {
    if (page === "home") {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" })
      return
    }
    openPage("home", { skipScroll: true })
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" })
      })
    })
  }

  useEffect(() => {
    window.history.replaceState({ page }, "")

    const handlePopState = (event) => {
      setPage(event.state?.page ?? getPageFromUrl())
      window.scrollTo({ top: 0 })
    }

    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLogout = () => {
    const token = localStorage.getItem("spokeToken")
    localStorage.removeItem("spokeToken")
    setCurrentUser(null)
    if (token) {
      fetch(`${API}/api/auth/logout/`, {
        method: "POST",
        headers: { Authorization: `Token ${token}` },
      }).catch(() => {})
    }
  }

  const completeAuthentication = (user, token, destination) => {
    if (token) localStorage.setItem("spokeToken", token)
    setCurrentUser(user)
    openPage(destination ?? (user.is_staff ? "admin" : "home"), {
      replace: true,
    })
  }

  const openMotorbikeDetail = (motorbike, category, from = category) => {
    const nextDetail = { motorbike, category, from }
    setDetailMotorbike(nextDetail)
    try {
      sessionStorage.setItem("spokeDetailMotorbike", JSON.stringify(nextDetail))
    } catch {
      // Ignore storage errors
    }
    openPage("motorbike-detail")
  }

  const openCheckout = (booking) => {
    setCheckoutBooking(booking)
    try {
      sessionStorage.setItem(
        "spokeCheckoutBooking",
        JSON.stringify({
          ...booking,
          pickupDate: booking.pickupDate.toISOString(),
          returnDate: booking.returnDate.toISOString(),
        }),
      )
    } catch {
      // Ignore storage errors
    }
    openPage("checkout")
  }

  const renderPage = () => {
    if (page === "login") {
      return (
        <LoginPage
          onNavigate={openPage}
          onAuthenticated={completeAuthentication}
        />
      )
    }

    if (page === "signup") {
      return (
        <SignupPage
          onNavigate={openPage}
          onAuthenticated={completeAuthentication}
        />
      )
    }

    if (page === "contact") {
      return (
        <ContactUsPage
          currentUser={currentUser}
          onBrowse={() => openPage("motorbikes")}
        />
      )
    }

    if (page === "checkout") {
      if (!checkoutBooking) {
        return <MotorbikesPage onViewMotorbike={openMotorbikeDetail} />
      }
      return (
        <CheckoutPage
          booking={checkoutBooking}
          currentUser={currentUser}
          onBack={() => openPage("motorbike-detail")}
          onHome={() => openPage("home")}
          onNavigate={openPage}
        />
      )
    }

    if (page === "motorbike-detail") {
      if (!detailMotorbike) {
        return <MotorbikesPage onViewMotorbike={openMotorbikeDetail} />
      }
      return (
        <MotorbikeDetailPage
          motorbike={detailMotorbike.motorbike}
          category={detailMotorbike.category}
          onBack={() => openPage(detailMotorbike.from)}
          onCheckout={openCheckout}
        />
      )
    }

    if (page === "admin") {
      if (!currentUser) {
        return authChecking ? (
          <main className="grid min-h-[calc(100vh-81px)] place-items-center bg-[#f4f1e8] text-sm text-[#718078]">
            Loading…
          </main>
        ) : (
          <LoginPage
            onNavigate={openPage}
            onAuthenticated={completeAuthentication}
          />
        )
      }

      if (!currentUser.is_staff) {
        return (
          <main className="grid min-h-[calc(100vh-81px)] place-items-center bg-[#f4f1e8] px-5 text-center">
            <div>
              <p className="text-lg font-bold">This page is for staff only.</p>
              <button
                onClick={() => openPage("home")}
                className="mt-4 rounded-full bg-[#d9ff57] px-6 py-3 text-sm font-bold"
              >
                Back home
              </button>
            </div>
          </main>
        )
      }

      return (
        <AdminDashboardPage
          currentUser={currentUser}
          onUserUpdated={setCurrentUser}
          onLogout={() => {
            handleLogout()
            openPage("home")
          }}
        />
      )
    }

    if ((page === "dashboard" || page === "bookings") && !currentUser) {
      return authChecking ? (
        <main className="grid min-h-[calc(100vh-81px)] place-items-center bg-[#f4f1e8] text-sm text-[#718078]">
          Loading…
        </main>
      ) : (
        <LoginPage
          onNavigate={openPage}
          onAuthenticated={completeAuthentication}
        />
      )
    }

    if (page === "dashboard") {
      return (
        <DashboardPage
          currentUser={currentUser}
          onBrowse={() => openPage("motorbikes")}
          onUserUpdated={setCurrentUser}
          onLogout={() => {
            handleLogout()
            openPage("home")
          }}
        />
      )
    }

    if (page === "bookings") {
      return (
        <MyBookingsPage
          onDashboard={() => openPage("dashboard")}
          onBrowse={() => openPage("motorbikes")}
        />
      )
    }

    if (page === "motorbikes") {
      return (
        <MotorbikesPage
          onViewMotorbike={openMotorbikeDetail}
          initialDates={searchDates}
          onClearDates={() => setSearchDates(null)}
        />
      )
    }

    if (availabilityPages[page]) {
      return (
        <MotorbikeAvailabilityPage
          category={page}
          onViewMotorbike={openMotorbikeDetail}
        />
      )
    }

    return <HomePage fleet={fleet} onNavigate={openPage} />
  }

  return (
    <div className="min-h-screen bg-[#f4f1e8] text-[#10231d]">
      <Navbar
        currentUser={currentUser}
        currentPage={page}
        onNavigate={openPage}
        onSection={scrollToHomeSection}
        onLogout={() => {
          handleLogout()
          if (["dashboard", "bookings", "admin"].includes(page)) {
            openPage("home")
          }
        }}
      />
      {renderPage()}
    </div>
  )
}
