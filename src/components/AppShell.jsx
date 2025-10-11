import nortagLogo from "../assets/nortag-logo.svg";

export default function AppShell({ title, children }) {
  return (
    <div className="min-h-screen">
      <header className="bg-white/80 backdrop-blur border-b sticky top-0 z-10">
        <div className="mx-auto max-w-2xl px-4 py-3 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <img src={nortagLogo} alt="QuickTag" className="h-6 w-6" />
            <h1 className="text-lg font-semibold tracking-tight">QuickTag</h1>
          </a>
          <nav className="text-sm">
            <a className="mx-2 text-slate-600 hover:text-slate-900" href="/">Hjem</a>
            <a className="mx-2 text-slate-600 hover:text-slate-900" href="/my-items">Mine eiendeler</a>
            <a className="mx-2 text-slate-600 hover:text-slate-900" href="/scan">Scan</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-2xl p-4 space-y-4">{children}</main>

      <footer className="py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} QuickTag
      </footer>
    </div>
  );
}
