import React, { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import api from "./api";

export default function App() {
  const nav = useNavigate();
  const [me, setMe] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  async function fetchMe() {
    try {
      const { data } = await api.get("/auth/me");
      setMe(data);
    } catch {
      setMe(null);
    }
  }

  useEffect(() => { fetchMe(); }, []);

  function logout() {
    localStorage.removeItem("token");
    setMe(null);
    nav("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg hover:bg-slate-100 transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            <Link
              to="/"
              className="text-2xl font-extrabold tracking-tight text-sky-600 hover:text-sky-700 transition"
            >
              DataBuku
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-2 text-sm font-medium">
            <Link
              to="/"
              className="px-4 py-2 rounded-lg hover:bg-slate-100 transition"
            >
              User
            </Link>
            {me?.role === "admin" && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-lg hover:bg-slate-100 transition"
              >
                Admin
              </Link>
            )}
            {me ? (
              <>
                <span className="px-3 py-1 rounded-full text-xs bg-slate-100 text-slate-700 border border-slate-300">
                  {me.role.toUpperCase()}
                </span>
                <button
                  onClick={logout}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm active:scale-[.97]"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => nav("/login")}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white transition shadow-sm active:scale-[.97]"
              >
                Login
              </button>
            )}
          </nav>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-4 py-3 flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 rounded-lg hover:bg-slate-100 transition"
              >
                User
              </Link>
              {me?.role === "admin" && (
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2 rounded-lg hover:bg-slate-100 transition"
                >
                  Admin
                </Link>
              )}
              {me ? (
                <>
                  <div className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm">
                    {me.role.toUpperCase()}
                  </div>
                  <button
                    onClick={() => { logout(); setMenuOpen(false); }}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm active:scale-[.97]"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { nav("/login"); setMenuOpen(false); }}
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white transition shadow-sm active:scale-[.97]"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* CONTENT */}
      <main className="max-w-7xl mx-auto flex-1 p-4 md:p-6">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-slate-200 bg-white text-center py-4 text-xs text-slate-500">
        © {new Date().getFullYear()} BukuKu — All rights reserved.
      </footer>
    </div>
  );
}
