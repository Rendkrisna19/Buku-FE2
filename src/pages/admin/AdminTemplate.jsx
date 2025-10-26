import React, { useState } from "react";
import { Outlet, Link } from "react-router-dom";
import Sidebar from "../../components/Sidebar";

export default function AdminLayout() {
  const [open, setOpen] = useState(true);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800">
      <Sidebar open={open} />
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(!open)}
              className="p-2 rounded-lg hover:bg-slate-100 transition md:hidden"
              aria-label="Toggle Sidebar"
            >☰</button>
            <h1 className="font-bold text-lg tracking-tight">Dashboard Admin</h1>
          </div>
          <Link to="/" className="px-4 py-2 text-sm rounded-lg bg-sky-600 hover:bg-sky-700 text-white shadow-sm">
            Kembali ke User
          </Link>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
