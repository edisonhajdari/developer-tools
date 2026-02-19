import { Search, ExternalLink, ChevronDown } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { api } from "../lib/api"
import { ICON_NAMES, resolveIcon } from "../lib/icons"

function clamp2Style() {
  return {
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    wordBreak: "break-word",
  }
}

function getInitials(username = "") {
  const cleaned = String(username || "").trim()
  if (!cleaned) return "A"
  const parts = cleaned.split(/[\s._-]+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export default function LandingPage() {
  const [links, setLinks] = useState([])
  const [query, setQuery] = useState("")
  const [error, setError] = useState("")

  // auth ui
  const [auth, setAuth] = useState("checking") // checking | logged_in | logged_out
  const [currentUser, setCurrentUser] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)
  const userMenuRef = useRef(null)

  useEffect(() => {
    // public links
    api
      .getPublicLinks()
      .then((data) => setLinks(Array.isArray(data) ? data : []))
      .catch(() => setError("Could not load links."))

    // auth status (optional)
    api
      .me()
      .then((me) => {
        setCurrentUser(me?.username || "admin")
        setAuth("logged_in")
      })
      .catch(() => {
        setAuth("logged_out")
        setCurrentUser("")
      })
  }, [])

  useEffect(() => {
    const onDocumentClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener("click", onDocumentClick)
    return () => document.removeEventListener("click", onDocumentClick)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return links
    return links.filter((link) =>
      `${link.title} ${link.description || ""} ${link.category || ""}`.toLowerCase().includes(q)
    )
  }, [links, query])

  const initials = getInitials(currentUser)

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top right auth */}
      <div className="mx-auto w-[min(1500px,96vw)] pt-6">
        <div className="flex items-center justify-end">
          {auth === "logged_out" ? (
           <a
  href="/admin"
  className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
>
  Login
</a>

          ) : auth === "logged_in" ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-[11px] font-semibold text-slate-700">
                  {initials}
                </span>
                <span className="max-w-[240px] truncate">{currentUser || "admin"}</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {menuOpen ? (
                <div className="absolute right-0 top-[calc(100%+8px)] w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                  <a
                    href="/admin"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Admin Console
                  </a>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="h-10 w-24 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
          )}
        </div>
      </div>

      <main className="mx-auto w-[min(1500px,96vw)] py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-center text-4xl font-semibold tracking-tight md:text-5xl">
            Developer Tools Dashboard
          </h1>
          <p className="mt-3 text-center text-sm text-slate-500">
            Quick access to internal tools — searchable and clean.
          </p>
        </header>

        {/* Search */}
        <section className="mb-10 flex justify-center">
          <div className="relative w-[min(720px,92vw)]">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              strokeWidth={1.9}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              placeholder="Search tools..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-base text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </section>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {!error && filtered.length === 0 && <p className="text-sm text-slate-500">No links configured yet.</p>}

        {!error && filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
              <colgroup>
                <col className="w-[45%]" />
                <col className="w-[35%]" />
                <col className="w-[20%]" />
              </colgroup>

              <thead>
                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-200">
                  <th className="px-6 py-4">Tool</th>
                  <th className="px-6 py-4">URL</th>
                  <th className="px-6 py-4">Category</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((link) => {
                  const usesUpload = typeof link.icon === "string" && link.icon.startsWith("upload:")

                  const safeIconName = usesUpload
                    ? "settings"
                    : ICON_NAMES.includes(link.icon)
                    ? link.icon
                    : "settings"

                  const RowIcon = resolveIcon(safeIconName)

                  return (
                    <tr key={link._id} className="border-b border-slate-200 hover:bg-slate-50 transition">
                      {/* Tool Column */}
                      <td className="px-6 py-5 align-top">
                        <div className="flex items-start gap-4">
                          <span className="inline-flex h-10 w-10 flex-none items-center justify-center">
                            {usesUpload ? (
                              <img
                                src={link.icon.replace("upload:", "")}
                                alt=""
                                className="h-5 w-5 object-contain"
                              />
                            ) : (
                              <RowIcon className="h-5 w-5 text-blue-600" strokeWidth={1.8} />
                            )}
                          </span>

                          <div className="min-w-0">
                            <div className="truncate text-base font-semibold text-slate-900">{link.title}</div>

                            {link.description && (
                              <div className="mt-1 text-sm text-slate-500" style={clamp2Style()} title={link.description}>
                                {link.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* URL Column */}
                      <td className="px-6 py-5 align-top">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="group inline-flex max-w-full items-center gap-2 text-sm text-blue-600 hover:underline"
                          title={link.url}
                        >
                          <span className="truncate">{link.url}</span>
                          <ExternalLink className="h-4 w-4 flex-none opacity-60 group-hover:opacity-100" />
                        </a>
                      </td>

                      {/* Category Column */}
                      <td className="px-6 py-5 align-top">
                        <span className="block truncate text-sm text-slate-700" title={link.category || ""}>
                          {link.category || "-"}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
