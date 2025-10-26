import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const nav = useNavigate();

  const [email, setEmail] = useState(
    localStorage.getItem("remember_email") || "admin@buku.test"
  );
  const [password, setPassword] = useState("password");
  const [remember, setRemember] = useState(!!localStorage.getItem("remember_email"));
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  // jika sudah ada token, langsung ke home
  useEffect(() => {
    if (localStorage.getItem("token")) nav("/");
  }, [nav]);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      // simpan email kalau remember me dicentang
      if (remember) localStorage.setItem("remember_email", email);
      else localStorage.removeItem("remember_email");
      nav("/");
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        "Email / password salah";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] grid place-items-center bg-slate-50">
      <div className="w-full max-w-md">
        {/* Brand / Heading */}
        <div className="text-center mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs border border-sky-200">
            Selamat datang kembali
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-800">
            Masuk ke akun Anda
          </h1>
          <p className="text-sm text-slate-500">
            Gunakan kredensial yang telah terdaftar.
          </p>
        </div>

        {/* Card */}
        <form
          onSubmit={onSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
        >
          {err && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-sm px-3 py-2">
              {err}
            </div>
          )}

          <label className="block text-xs font-medium text-slate-600 mb-1">
            Email
          </label>
          <input
            type="email"
            className="w-full mb-4 h-11 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-sky-100 focus:border-sky-400 transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@domain.com"
            required
          />

          <label className="block text-xs font-medium text-slate-600 mb-1">
            Password
          </label>
          <div className="relative mb-4">
            <input
              type={showPwd ? "text" : "password"}
              className="w-full h-11 pl-3 pr-11 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-4 focus:ring-sky-100 focus:border-sky-400 transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2 text-slate-500 hover:text-slate-700"
              aria-label={showPwd ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPwd ? "🙈" : "👁️"}
            </button>
          </div>

          <div className="flex items-center justify-between mb-5">
            <label className="inline-flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Ingat email ini
            </label>
            {/* tempat link lupa password jika nanti dibutuhkan */}
          </div>

          <button
            disabled={loading}
            className="w-full h-11 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold shadow-sm active:scale-[.99] transition"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
{/* 
          <div className="mt-4 text-[12px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="font-medium text-slate-700 mb-1">Contoh kredensial</div>
            <div>Admin: <span className="font-mono">admin@buku.test / password</span></div>
            <div>User: <span className="font-mono">user@buku.test / password</span></div>
          </div> */}
        </form>

        {/* Footer small */}
        <p className="mt-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} BukuKu
        </p>
      </div>
    </div>
  );
}
