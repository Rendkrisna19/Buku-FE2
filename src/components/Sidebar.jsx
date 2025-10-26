import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar({ open = true }) {
  return (
    <aside
      className={`${open ? "translate-x-0" : "-translate-x-full"} fixed md:static top-0 left-0 z-40 h-full w-64 bg-white border-r border-slate-200 shadow-sm p-4 transition-transform duration-300`}
    >
      <div className="mb-6">
        <div className="text-2xl font-extrabold tracking-tight text-sky-600">DataBuku</div>
        <p className="text-xs text-slate-500">Manajemen Konten</p>
      </div>

      <nav className="space-y-2 text-sm font-medium">
        <NavLink
          to="/admin"
          end
          className={({ isActive }) =>
            `flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              isActive ? "bg-sky-600 text-white" : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
            }`
          }
        >
          <span>📚</span> Buku
        </NavLink>
        {/* Tambah menu lain di sini bila perlu */}
      </nav>
    </aside>
  );
}
