import { useMemo, useState } from "react"
import { ICON_NAMES, resolveIcon } from "../lib/icons"

export default function AdminIconPickerModal({ open, onClose, iconName, onSelect }) {
  const [query, setQuery] = useState("")
  const filtered = useMemo(
    () => ICON_NAMES.filter((name) => name.toLowerCase().includes(query.toLowerCase())),
    [query]
  )

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-[min(760px,100%)] max-h-[84vh] overflow-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-900">Select Icon</h3>
          <button
            type="button"
            className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          placeholder="Search icons..."
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
        />

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((name) => {
            const Icon = resolveIcon(name)
            const selected = name === iconName
            return (
              <button
                key={name}
                type="button"
                onClick={() => onSelect(name)}
                className={[
                  "grid justify-items-center gap-1 rounded-xl border bg-white p-2 transition hover:bg-slate-50",
                  selected ? "border-blue-500 ring-2 ring-blue-200" : "border-slate-200",
                ].join(" ")}
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white">
                  <Icon className="h-[18px] w-[18px] text-blue-600" strokeWidth={1.8} />
                </span>
                <span className="text-xs text-slate-600">{name}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
