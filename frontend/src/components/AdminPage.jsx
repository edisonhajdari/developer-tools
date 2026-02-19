import { Plus, Upload, Pencil, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { api } from "../lib/api"
import { ICON_NAMES, resolveIcon } from "../lib/icons"
import AdminLoginPage from "./AdminLoginPage"
import AdminSidebar from "./AdminSidebar"
import AdminIconPickerModal from "./AdminIconPickerModal"
import DeleteConfirmModal from "./DeleteConfirmModal"
import LogoutConfirmModal from "./LogoutConfirmModal"

function getInitials(username = "") {
  const cleaned = String(username || "").trim()
  if (!cleaned) return "A"
  const parts = cleaned.split(/[\s._-]+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function StatusDot({ active }) {
  return (
    <span
      className={[
        "inline-flex h-2.5 w-2.5 rounded-full",
        active ? "bg-emerald-500" : "bg-red-500",
      ].join(" ")}
      title={active ? "Active" : "Inactive"}
      aria-label={active ? "Active" : "Inactive"}
    />
  )
}

function clamp2Style() {
  return {
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    wordBreak: "break-word",
  }
}

const initialForm = {
  id: "",
  title: "",
  url: "",
  description: "",
  icon: "settings",
  category: "",
  isActive: true,
}

export default function AdminPage() {
  const [auth, setAuth] = useState("checking")
  const [currentUser, setCurrentUser] = useState("")
  const [message, setMessage] = useState({ text: "", error: false })
  const [links, setLinks] = useState([])
  const [editorOpen, setEditorOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [iconMode, setIconMode] = useState("library")
  const [iconFile, setIconFile] = useState(null)
  const [iconUploadError, setIconUploadError] = useState("")
  const [loginForm, setLoginForm] = useState({ username: "", password: "" })
  const [form, setForm] = useState(initialForm)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)

  const fileInputRef = useRef(null)
  const SelectedIcon = resolveIcon(form.icon)

  const loadLinks = async () => {
    try {
      const data = await api.getAdminLinks()
      setLinks(Array.isArray(data) ? data : [])
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) {
        setAuth("logged_out")
        setCurrentUser("")
      }
    }
  }

  useEffect(() => {
    api
      .me()
      .then((me) => {
        setCurrentUser(me?.username || "admin")
        setAuth("logged_in")
        return loadLinks()
      })
      .catch(() => {
        setAuth("logged_out")
        setCurrentUser("")
      })
  }, [])

  const resetForm = () => {
    setForm(initialForm)
    setIconMode("library")
    setIconFile(null)
    setIconUploadError("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const openCreateModal = () => {
    resetForm()
    setEditorOpen(true)
  }

  const openEditModal = (link) => {
    const usesUpload = typeof link.icon === "string" && link.icon.startsWith("upload:")
    setForm({
      id: link._id,
      title: link.title || "",
      url: link.url || "",
      description: link.description || "",
      icon: usesUpload ? link.icon : ICON_NAMES.includes(link.icon) ? link.icon : "settings",
      category: link.category || "",
      isActive: Boolean(link.isActive),
    })
    setIconMode(usesUpload ? "upload" : "library")
    setIconFile(null)
    setIconUploadError("")
    if (fileInputRef.current) fileInputRef.current.value = ""
    setEditorOpen(true)
  }

  const onSubmitLogin = async (e) => {
    e.preventDefault()
    try {
      await api.login(loginForm)
      const me = await api.me()
      setCurrentUser(me?.username || "admin")
      setMessage({ text: "Logged in", error: false })
      setAuth("logged_in")
      await loadLinks()
    } catch {
      setMessage({ text: "Login failed", error: true })
    }
  }

  const resolveFinalIcon = async () => {
    if (iconMode === "library") return ICON_NAMES.includes(form.icon) ? form.icon : "settings"
    if (iconFile) {
      const uploaded = await api.uploadIcon(iconFile)
      return uploaded.icon
    }
    if (typeof form.icon === "string" && form.icon.startsWith("upload:")) return form.icon
    throw new Error("Please select an image to upload.")
  }

  const onSubmitLink = async (e) => {
    e.preventDefault()
    setIconUploadError("")
    try {
      const finalIcon = await resolveFinalIcon()
      const payload = {
        title: form.title,
        url: form.url,
        description: form.description,
        icon: finalIcon,
        category: form.category,
        isActive: Boolean(form.isActive),
        metadata: {},
      }

      if (form.id) {
        await api.updateLink(form.id, payload)
        setMessage({ text: "Link updated", error: false })
      } else {
        await api.createLink(payload)
        setMessage({ text: "Link created", error: false })
      }

      setEditorOpen(false)
      resetForm()
      await loadLinks()
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) {
        setAuth("logged_out")
        setCurrentUser("")
        return
      }
      if (iconMode === "upload") setIconUploadError(error?.message || "Icon upload failed")
      setMessage({ text: error?.message || "Save failed", error: true })
    }
  }

  const onDelete = (link) => {
    setDeleteTarget(link)
    setDeleteModalOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return
    try {
      await api.deleteLink(deleteTarget._id)
      setMessage({ text: "Link deleted", error: false })
      setDeleteModalOpen(false)
      setDeleteTarget(null)
      await loadLinks()
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) {
        setAuth("logged_out")
        setCurrentUser("")
        setDeleteModalOpen(false)
        setDeleteTarget(null)
        return
      }
      setMessage({ text: "Delete failed", error: true })
    }
  }

  const requestLogout = () => {
    setLogoutModalOpen(true)
  }

  const onLogout = async () => {
    await api.logout().catch(() => null)
    window.location.assign("/")
  }

  const iconPreview =
    iconMode === "upload" && typeof form.icon === "string" && form.icon.startsWith("upload:") ? (
      <img src={form.icon.replace("upload:", "")} alt="Selected icon" className="h-[18px] w-[18px] object-contain" />
    ) : (
      <SelectedIcon className="h-[18px] w-[18px] text-blue-600" strokeWidth={1.8} />
    )

  if (auth === "checking") {
    return (
      <main className="mx-auto flex min-h-screen w-[min(1440px,96vw)] items-center justify-center">
        Loading...
      </main>
    )
  }

  const initials = getInitials(currentUser)
  const sidebarLinksCount = links.length

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {auth === "logged_out" ? (
        <AdminLoginPage
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          onSubmitLogin={onSubmitLogin}
          message={message}
        />
      ) : (
        <>
          <nav className="w-full border-b border-slate-200 bg-white">
            <div className="mx-auto flex min-h-16 w-[min(1440px,96vw)] items-center justify-between gap-3">
              <div className="leading-tight">
                <div className="text-sm font-semibold tracking-wide text-slate-900">Internal Workspace</div>
                <div className="text-xs text-slate-500">Admin Console</div>
              </div>
              <div className="text-sm text-slate-600">{currentUser || "admin"}</div>
            </div>
          </nav>

          <div className="mx-auto flex w-[min(1440px,96vw)] gap-0">
            <AdminSidebar
              sidebarLinksCount={sidebarLinksCount}
              initials={initials}
              currentUser={currentUser}
              onLogout={requestLogout}
            />

          {/* Main */}
          <main className="flex-1 bg-white p-4 sm:p-6">
            <header className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Admin Dashboard</h1>
                <p className="text-sm text-slate-500">Create, edit, and remove tool links.</p>
              </div>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Add Link
              </button>
            </header>

            {/* Responsive table wrapper */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full table-fixed border-separate border-spacing-0 min-w-[720px]">
                  <colgroup>
                    {/* Title */}
                    <col className="w-[44%]" />
                    {/* URL */}
                    <col className="w-[28%]" />
                    {/* Category (more space, avoids collisions) */}
                    <col className="w-[28%]" />
                    {/* Actions fixed */}
                    <col style={{ width: 260 }} />
                  </colgroup>

                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs font-semibold text-slate-600">
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">URL</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {links.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-sm text-slate-500">
                          No links created yet.
                        </td>
                      </tr>
                    ) : (
                      links.map((link) => {
                        const usesUpload = typeof link.icon === "string" && link.icon.startsWith("upload:")
                        const safeIconName = usesUpload
                          ? "settings"
                          : ICON_NAMES.includes(link.icon)
                          ? link.icon
                          : "settings"
                        const RowIcon = resolveIcon(safeIconName)

                        return (
                          <tr key={link._id} className="border-t border-slate-200">
                            <td className="px-4 py-3 align-top">
                              <div className="flex items-start gap-3">
                                <span className="mt-0.5 inline-flex h-9 w-9 flex-none items-center justify-center rounded-xl border border-slate-200 bg-white">
                                  {usesUpload ? (
                                    <img
                                      src={link.icon.replace("upload:", "")}
                                      alt=""
                                      className="h-[18px] w-[18px] object-contain"
                                    />
                                  ) : (
                                    <RowIcon className="h-[18px] w-[18px] text-blue-600" strokeWidth={1.8} />
                                  )}
                                </span>

                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <div className="truncate text-sm font-semibold text-slate-900">{link.title}</div>
                                    <StatusDot active={Boolean(link.isActive)} />
                                  </div>

                                  {link.description ? (
                                    <div
                                      className="mt-0.5 text-xs text-slate-500"
                                      style={clamp2Style()}
                                      title={link.description}
                                    >
                                      {link.description}
                                    </div>
                                  ) : null}

                                  {/* Mobile-friendly extra info (when columns are hidden by CSS below if you choose) */}
                                  <div className="mt-2 grid gap-1 text-xs text-slate-500 sm:hidden">
                                    <div className="truncate">
                                      <span className="font-medium text-slate-600">URL:</span>{" "}
                                      <span className="text-blue-700">{link.url}</span>
                                    </div>
                                    <div className="truncate">
                                      <span className="font-medium text-slate-600">Category:</span>{" "}
                                      {link.category || "-"}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Hide URL + Category on very small screens (we show them under title) */}
                            <td className="hidden px-4 py-3 align-top sm:table-cell">
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block truncate text-sm text-blue-700 hover:underline"
                                title={link.url}
                              >
                                {link.url}
                              </a>
                            </td>

                            <td className="hidden px-4 py-3 align-top sm:table-cell">
                              <span className="block truncate text-sm text-slate-700" title={link.category || ""}>
                                {link.category || "-"}
                              </span>
                            </td>

                            <td className="px-4 py-3 align-top">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(link)}
                                  className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
                                >
                                  <Pencil className="h-4 w-4" />
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onDelete(link)}
                                  className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-red-700 transition hover:border-red-200 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={`mt-4 min-h-5 text-sm ${message.error ? "text-red-700" : "text-slate-500"}`}>
              {message.text}
            </p>
          </main>
          </div>
        </>
      )}

      {/* Editor Modal */}
      {editorOpen ? (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4"
          onClick={(e) => e.target === e.currentTarget && setEditorOpen(false)}
        >
          <section className="w-[min(560px,100%)] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
            <h2 className="mb-2 text-lg font-semibold text-slate-900">{form.id ? "Update Link" : "Create Link"}</h2>

            <form className="grid gap-2" onSubmit={onSubmitLink}>
              <input
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                name="title"
                placeholder="Title"
                required
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />

              <input
                value={form.url}
                onChange={(e) => setForm((s) => ({ ...s, url: e.target.value }))}
                name="url"
                placeholder="https://..."
                required
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />

              <input
                value={form.description}
                onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
                name="description"
                placeholder="Description"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />

              <label className="text-xs font-medium text-slate-500">Icon Source</label>
              <select
                value={iconMode}
                onChange={(e) => {
                  const mode = e.target.value
                  setIconMode(mode)
                  setIconUploadError("")
                  if (mode === "library" && !ICON_NAMES.includes(form.icon))
                    setForm((s) => ({ ...s, icon: "settings" }))
                }}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="library">Icon Library</option>
                <option value="upload">Upload Image</option>
              </select>

              {iconMode === "library" ? (
                <>
                  <label className="text-xs font-medium text-slate-500">Icon</label>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white">
                      {iconPreview}
                    </span>
                    <span className="min-w-[110px] text-sm text-slate-500">{form.icon}</span>
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
                    >
                      Choose Icon
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <label className="text-xs font-medium text-slate-500">Upload Icon Image (max 1MB)</label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50">
                      <Upload className="h-4 w-4" />
                      Select File
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null
                          setIconFile(file)
                          setIconUploadError("")
                        }}
                      />
                    </label>
                    <span className="text-xs text-slate-500">{iconFile ? iconFile.name : "No file selected"}</span>
                  </div>

                  {typeof form.icon === "string" && form.icon.startsWith("upload:") && !iconFile ? (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <img
                        src={form.icon.replace("upload:", "")}
                        alt="Current icon"
                        className="h-6 w-6 rounded-lg border border-slate-200 bg-white p-1"
                      />
                      Current uploaded icon will be kept
                    </div>
                  ) : null}

                  {iconUploadError ? <p className="text-xs text-red-700">{iconUploadError}</p> : null}
                </>
              )}

              <input
                value={form.category}
                onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))}
                name="category"
                placeholder="Category"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />

              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((s) => ({ ...s, isActive: e.target.checked }))}
                />
                Active
              </label>

              <div className="mt-1 flex gap-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorOpen(false)
                    resetForm()
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      <DeleteConfirmModal
        open={deleteModalOpen}
        title={deleteTarget?.title}
        onCancel={() => {
          setDeleteModalOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={confirmDelete}
      />

      <AdminIconPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        iconName={form.icon}
        onSelect={(name) => {
          setForm((s) => ({ ...s, icon: name }))
          setPickerOpen(false)
        }}
      />

      <LogoutConfirmModal
        open={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={onLogout}
      />
    </div>
  )
}
