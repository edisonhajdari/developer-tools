export default function LogoutConfirmModal({ open, onCancel, onConfirm }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <section className="w-[min(420px,100%)] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
        <h2 className="text-lg font-semibold text-slate-900">Logout</h2>
        <p className="mt-2 text-sm text-slate-600">Are you sure you want to log out?</p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Logout
          </button>
        </div>
      </section>
    </div>
  )
}
