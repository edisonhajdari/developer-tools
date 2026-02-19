export default function AdminLoginPage({ loginForm, setLoginForm, onSubmitLogin, message }) {
  return (
    <main className="mx-auto grid min-h-screen w-[min(1440px,96vw)] content-center py-8">
      <header className="mb-5 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Admin Console</h1>
        <p className="text-sm text-slate-500">Manage developer tool links</p>
      </header>

      <section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
        <h2 className="mb-3 text-xl font-semibold text-slate-900">Login</h2>
        <form className="grid gap-2" onSubmit={onSubmitLogin}>
          <input
            value={loginForm.username}
            onChange={(e) => setLoginForm((s) => ({ ...s, username: e.target.value }))}
            name="username"
            placeholder="Username"
            required
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <input
            value={loginForm.password}
            onChange={(e) => setLoginForm((s) => ({ ...s, password: e.target.value }))}
            name="password"
            type="password"
            placeholder="Password"
            required
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <button
            type="submit"
            className="mt-2 inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Login
          </button>
        </form>
      </section>

      <p className="mt-4 min-h-5 text-center text-sm text-red-700">{message.error ? message.text : ""}</p>
    </main>
  )
}
