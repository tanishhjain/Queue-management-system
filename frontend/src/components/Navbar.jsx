import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { manager, logout } = useAuth();
  const location = useLocation();

  const navLink = (to, label) => (
    <Link
      to={to}
      className={`text-sm font-semibold transition-colors ${
        location.pathname === to ? "text-ink" : "text-muted hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/queues" className="flex items-center gap-2">
          <span className="led-badge text-base">01</span>
          <span className="text-lg font-extrabold tracking-tight">Counter</span>
        </Link>

        {manager && (
          <nav className="flex items-center gap-6">
            {navLink("/queues", "Queues")}
            {navLink("/dashboard", "Dashboard")}
            <div className="mx-2 h-5 w-px bg-line" />
            <span className="text-sm text-muted">{manager.name}</span>
            <button onClick={logout} className="btn-secondary !px-3 !py-1.5 text-xs">
              Log out
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
