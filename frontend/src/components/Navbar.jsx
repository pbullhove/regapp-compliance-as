// src/components/Navbar.jsx
import { Link, useLocation } from "react-router-dom";
import nortagLogo from "../assets/nortag-logo.svg";
import { useCurrentUser } from "../hooks/useAuth";

export default function Navbar() {
  const location = useLocation();
  const { data: currentUser } = useCurrentUser();

  const links = [
    { path: "/", label: "Hjem" },
    { path: "/my-items", label: "Mine eiendeler" },
    { path: "/register-item", label: "Register ny eiendel" },
    { path: "/transfer-ownership", label: "Overfør eierskap" },
    { path: "/scan", label: "Scan" },
  ];

  return (
    <header className="bg-white/80 backdrop-blur border-b sticky top-0 z-10">
      <div className="mx-auto max-w-2xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80">
          <img src={nortagLogo} alt="QuickTag" className="h-6 w-6" />
          <h1 className="text-lg font-semibold tracking-tight">QuickTag</h1>
        </Link>

        <nav className="text-sm">
          {links.map(({ path, label }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`mx-2 hover:text-slate-900 ${active ? "text-slate-900 font-medium" : "text-slate-600"
                  }`}
              >
                {label}
              </Link>
            );
          })}
          {currentUser ? (
            <span className="mx-2 text-slate-900 font-medium">
              {currentUser.email}
            </span>
          ) : (
            <Link
              to="/login"
              className={`mx-2 hover:text-slate-900 ${location.pathname === "/login" ? "text-slate-900 font-medium" : "text-slate-600"
                }`}
            >
              Logg inn
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
