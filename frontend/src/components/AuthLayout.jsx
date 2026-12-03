function AuthIcon({ name, className = "h-5 w-5" }) {
  const paths = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    shield: (
      <>
        <path d="M12 3 4.5 6v5.5c0 4.6 3.2 7.9 7.5 9.5 4.3-1.6 7.5-4.9 7.5-9.5V6L12 3Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    spark: (
      <path d="m12 2 1.6 5.4L19 9l-5.4 1.6L12 16l-1.6-5.4L5 9l5.4-1.6L12 2ZM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8L18 16Z" />
    ),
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

export { AuthIcon }

export default function AuthLayout({ children }) {
  return (
    <main className="grid min-h-[calc(100vh-81px)] bg-[#f4f1e8] text-[#10231d] lg:grid-cols-[0.82fr_1.18fr]">
      <section className="relative hidden overflow-hidden bg-[#132a22] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-32 top-1/2 h-[460px] w-[460px] -translate-y-1/2 rounded-full border border-white/10" />
        <div className="absolute -right-16 top-1/2 h-[320px] w-[320px] -translate-y-1/2 rounded-full border border-[#d9ff57]/25" />

        <div className="relative z-10 my-auto max-w-lg">
          <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#d9ff57]">
            <AuthIcon name="spark" className="h-4 w-4" /> Your next ride starts
            here
          </p>
          <h1 className="text-6xl font-semibold leading-[0.96] tracking-[-0.055em] xl:text-7xl">
            Ride more.
            <br />
            <span className="font-serif italic text-[#d9ff57]">
              Worry less.
            </span>
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-white/65">
            Save your details, manage bookings, and get on the road faster with
            your Spoke account.
          </p>
        </div>

        <div className="relative z-10 flex gap-6 text-xs text-white/55">
          <span className="flex items-center gap-2">
            <AuthIcon name="shield" className="h-4 w-4 text-[#d9ff57]" /> Secure
            account
          </span>
          <span className="flex items-center gap-2">
            <AuthIcon name="check" className="h-4 w-4 text-[#d9ff57]" /> Faster
            bookings
          </span>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-[510px]">{children}</div>
      </section>
    </main>
  )
}
