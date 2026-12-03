export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Keep it",
  busy = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#10231d]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => {
        if (!busy) onClose()
      }}
    >
      <div
        className="w-full max-w-md rounded-[26px] bg-white p-6 shadow-[0_24px_60px_rgba(16,35,29,0.22)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a2f25]">
          Confirmation
        </p>
        <h3
          id="confirm-dialog-title"
          className="mt-1.5 text-xl font-bold tracking-[-0.03em] text-[#10231d]"
        >
          {title}
        </h3>
        {description && (
          <p className="mt-2 text-sm leading-6 text-[#627069]">{description}</p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-full border border-[#10231d]/15 px-5 py-2.5 text-xs font-bold text-[#10231d] transition hover:bg-[#f4f1e8] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="rounded-full bg-[#8a2f25] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#70241c] disabled:opacity-50"
          >
            {busy ? "Processing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
