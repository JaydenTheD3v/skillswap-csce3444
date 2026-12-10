import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  UserRound,
  LogOut,
  LogIn,
  UserPlus,
  ChevronDown,
} from "lucide-react";

import { signOut } from "../services/authService";

const links = [
  ["Home", "/"],
  ["Discover", "/discover"],
  ["Sessions", "/sessions"],
  ["Messages", "/messages"],
  ["Profile", "/profile"],
];

export default function NavBar({ user, authLoading }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;

    function handleOutsideClick(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setLogoutError("");
    setLoggingOut(true);

    try {
      await signOut();

      setMenuOpen(false);
      navigate("/", { replace: true });
    } catch (err) {
      setLogoutError(
        err.message || "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="header">
      {/* BRAND */}
      <Link
        to="/"
        className="brand"
        aria-label="SkillSwap home"
      >
        <span className="brand-mark">S</span>
        Skill<span>Swap</span>
      </Link>

      {/* MAIN NAVIGATION */}
      <nav aria-label="Main navigation">
        {(user ? links : links.slice(0, 1)).map(([name, path]) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              isActive ? "active" : ""
            }
          >
            {name}
          </NavLink>
        ))}
        {!user && !authLoading && <NavLink to="/login">Sign In</NavLink>}
      </nav>

      {/* ACCOUNT MENU */}
      <div ref={menuRef} className="relative">
        <button
          type="button"
          ref={triggerRef}
          disabled={authLoading}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Account menu"
          aria-expanded={menuOpen}
          aria-controls="account-dropdown"
          className="
            flex items-center gap-1
            rounded-full bg-emerald-100
            px-3 py-2 text-emerald-700
            transition hover:bg-emerald-200
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-emerald-600
            disabled:opacity-50
          "
        >
          <UserRound size={21} aria-hidden="true" />
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`transition-transform ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {menuOpen && (
          <div
            id="account-dropdown"
            className="
              absolute right-0 top-full z-50 mt-3
              w-52 rounded-2xl border
              border-slate-100 bg-white
              p-2 shadow-xl shadow-slate-900/10
            "
          >
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="
                    flex items-center gap-3
                    rounded-xl px-4 py-3
                    text-sm font-medium text-slate-700
                    hover:bg-emerald-50
                  "
                >
                  <UserRound size={18} />
                  My Profile
                </Link>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="
                    flex w-full items-center gap-3
                    rounded-xl px-4 py-3
                    text-left text-sm font-medium
                    text-red-600 hover:bg-red-50
                    disabled:opacity-50
                  "
                >
                  <LogOut size={18} />
                  {loggingOut ? "Logging Out..." : "Log Out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="
                    flex items-center gap-3
                    rounded-xl px-4 py-3
                    text-sm font-medium text-slate-700
                    hover:bg-emerald-50
                  "
                >
                  <LogIn size={18} />
                  Sign In
                </Link>

                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="
                    flex items-center gap-3
                    rounded-xl px-4 py-3
                    text-sm font-medium text-slate-700
                    hover:bg-emerald-50
                  "
                >
                  <UserPlus size={18} />
                  Create Account
                </Link>
              </>
            )}
          </div>
        )}

        {logoutError && (
          <p
            role="alert"
            className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 shadow-lg"
          >
            {logoutError}
          </p>
        )}
      </div>
    </header>
  );
}