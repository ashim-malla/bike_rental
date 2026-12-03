import { useState } from "react"
import { API } from "../config"

const inputClassName =
  "w-full rounded-xl border border-[#10231d]/15 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#8e9893] focus:border-[#607a54] focus:ring-4 focus:ring-[#607a54]/10"

const twoStepOptions = [
  {
    key: "none",
    title: "Off",
    description: "Sign in with your email and password only.",
  },
  {
    key: "email",
    title: "Email code",
    description: "Receive a one-time verification code via email.",
  },
  {
    key: "sms",
    title: "SMS message",
    description: "Receive a verification code by text message to your phone.",
  },
  {
    key: "authenticator",
    title: "Authenticator app",
    description: "Use an authenticator app to generate sign-in codes.",
  },
]

async function authRequest(path, body) {
  const res = await fetch(`${API}/api/auth/${path}`, {
    method: path === "change-password/" ? "POST" : "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${localStorage.getItem("spokeToken")}`,
    },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Could not save changes.")
  }
  return data
}

export default function AdminAccountSection({ currentUser, onUserUpdated }) {
  const [name, setName] = useState(currentUser.name || "")
  const [email, setEmail] = useState(currentUser.email || "")
  const [phone, setPhone] = useState(currentUser.phone || "")
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState("")
  const [profileError, setProfileError] = useState("")

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState("")
  const [passwordError, setPasswordError] = useState("")

  const [twoStepMethod, setTwoStepMethod] = useState(
    currentUser.two_step_method || "none",
  )
  const [twoStepSaving, setTwoStepSaving] = useState(false)
  const [twoStepMessage, setTwoStepMessage] = useState("")
  const [twoStepError, setTwoStepError] = useState("")

  const handleProfileSave = async (event) => {
    event.preventDefault()
    setProfileError("")
    setProfileMessage("")
    setProfileSaving(true)

    try {
      const updated = await authRequest("me/", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      })
      onUserUpdated?.(updated)
      setName(updated.name)
      setEmail(updated.email)
      setPhone(updated.phone || "")
      setProfileMessage("Personal details updated.")
    } catch (err) {
      setProfileError(err.message)
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordChange = async (event) => {
    event.preventDefault()
    setPasswordError("")
    setPasswordMessage("")

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.")
      return
    }

    setPasswordSaving(true)
    try {
      const data = await authRequest("change-password/", {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      })
      if (data.token) {
        localStorage.setItem("spokeToken", data.token)
      }
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setPasswordMessage(data.detail || "Password updated successfully.")
    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setPasswordSaving(false)
    }
  }

  const handleTwoStepSave = async (event) => {
    event.preventDefault()
    setTwoStepError("")
    setTwoStepMessage("")
    setTwoStepSaving(true)

    try {
      const updated = await authRequest("me/", {
        two_step_method: twoStepMethod,
      })
      onUserUpdated?.(updated)
      setTwoStepMethod(updated.two_step_method || "none")
      setTwoStepMessage("2-step verification settings saved.")
    } catch (err) {
      setTwoStepError(err.message)
    } finally {
      setTwoStepSaving(false)
    }
  }

  const activeTwoStepLabel =
    twoStepOptions.find(
      (option) => option.key === (currentUser.two_step_method || "none"),
    )?.title || "Off"

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <section className="rounded-[26px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)] sm:p-8">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#10231d] text-lg font-bold text-[#d9ff57]">
            {(currentUser.name || "A").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
              Personal details
            </p>
            <h2 className="mt-1 truncate text-2xl font-bold tracking-[-0.035em]">
              Account information
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm text-[#718078]">
          Update your name, email address, and contact phone number.
        </p>

        <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold">Full name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={inputClassName}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold">
              Email address
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClassName}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold">Phone number</span>
            <input
              type="tel"
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+977 98XXXXXXXX"
              className={inputClassName}
            />
          </label>

          {profileError && (
            <p
              className="rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
              role="alert"
            >
              {profileError}
            </p>
          )}
          {profileMessage && (
            <p
              className="rounded-xl bg-[#e7f2df] px-4 py-3 text-sm font-semibold text-[#34552d]"
              role="status"
            >
              {profileMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={profileSaving}
            className="w-full rounded-xl bg-[#d9ff57] px-6 py-3.5 text-sm font-bold text-[#10231d] transition hover:bg-[#c7ef42] disabled:opacity-50"
          >
            {profileSaving ? "Saving…" : "Save personal details"}
          </button>
        </form>
      </section>

      <section className="space-y-6">
        <div className="rounded-[26px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
            Security
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
            Change password
          </h2>
          <p className="mt-2 text-sm text-[#718078]">
            Choose a strong password of at least 8 characters.
          </p>

          <form onSubmit={handlePasswordChange} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold">
                Current password
              </span>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className={inputClassName}
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold">
                  New password
                </span>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClassName}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold">
                  Confirm new password
                </span>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className={inputClassName}
                />
              </label>
            </div>

            {passwordError && (
              <p
                className="rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
                role="alert"
              >
                {passwordError}
              </p>
            )}
            {passwordMessage && (
              <p
                className="rounded-xl bg-[#e7f2df] px-4 py-3 text-sm font-semibold text-[#34552d]"
                role="status"
              >
                {passwordMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={passwordSaving}
              className="rounded-xl bg-[#10231d] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1e3b31] disabled:opacity-50"
            >
              {passwordSaving ? "Updating…" : "Update password"}
            </button>
          </form>
        </div>

        <div className="rounded-[26px] bg-white p-6 shadow-[0_8px_30px_rgba(16,35,29,0.06)] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#607a54]">
                Security
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em]">
                2-step verification
              </h2>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                (currentUser.two_step_method || "none") === "none"
                  ? "bg-[#10231d]/10 text-[#10231d]/70"
                  : "bg-[#e7f2df] text-[#34552d]"
              }`}
            >
              {activeTwoStepLabel === "Off"
                ? "Off"
                : `Active · ${activeTwoStepLabel}`}
            </span>
          </div>

          <p className="mt-2 text-sm text-[#718078]">
            Select the verification type used to protect your admin account.
          </p>

          <form onSubmit={handleTwoStepSave} className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {twoStepOptions.map((option) => {
                const selected = twoStepMethod === option.key
                return (
                  <label
                    key={option.key}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      selected
                        ? "border-[#10231d] bg-[#f1f5ec]"
                        : "border-[#10231d]/10 hover:border-[#10231d]/30"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="twoStepMethod"
                        value={option.key}
                        checked={selected}
                        onChange={() => setTwoStepMethod(option.key)}
                        className="accent-[#10231d]"
                      />
                      <span className="text-sm font-bold">{option.title}</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-[#718078]">
                      {option.description}
                    </p>
                  </label>
                )
              })}
            </div>

            {twoStepError && (
              <p
                className="rounded-xl bg-[#ffe3df] px-4 py-3 text-sm font-semibold text-[#8a2f25]"
                role="alert"
              >
                {twoStepError}
              </p>
            )}
            {twoStepMessage && (
              <p
                className="rounded-xl bg-[#e7f2df] px-4 py-3 text-sm font-semibold text-[#34552d]"
                role="status"
              >
                {twoStepMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={twoStepSaving}
              className="rounded-xl bg-[#d9ff57] px-6 py-3.5 text-sm font-bold text-[#10231d] transition hover:bg-[#c7ef42] disabled:opacity-50"
            >
              {twoStepSaving ? "Saving…" : "Save verification type"}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
