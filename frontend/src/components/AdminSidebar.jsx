import { LayoutGrid, LogOut } from "lucide-react"

export default function AdminSidebar({ sidebarLinksCount, initials, currentUser, onLogout }) {
  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-64px)] w-[280px] border-r border-slate-200 bg-white lg:block">
      <div className="flex h-full flex-col">
        <div className="pt-4">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl  py-2 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            <LayoutGrid className="h-5 w-5 text-blue-600" strokeWidth={1.8} />
            Dashboard
          </button>
          <div className="mt-2 text-xs text-slate-500">{sidebarLinksCount} links</div>
        </div>

        <div className="mt-4 border-t border-slate-200" />

        <div className="mt-auto border-t border-slate-200 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-800">
                {initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-900">{currentUser || "admin"}</div>
              <div className="text-xs text-slate-500">Authenticated</div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
