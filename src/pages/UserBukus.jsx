import React, { useEffect, useMemo, useState } from "react";
import api from "../api";

export default function UserBooks() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 24 });
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchData(p = 1, query = "") {
    setLoading(true);
    setErr("");
    try {
      const url = `/books?page=${p}&per_page=24${query ? `&q=${encodeURIComponent(query)}` : ""}`;
      const { data } = await api.get(url);

      setItems(data.data || []);
      setMeta({
        current_page: data?.meta?.current_page ?? p,
        last_page:    data?.meta?.last_page ?? 1,
        per_page:     data?.meta?.per_page ?? 24,
        total:        data?.meta?.total ?? 0,
      });
      setPage(data?.meta?.current_page ?? p);
    } catch {
      setErr("Gagal memuat data buku. Pastikan backend aktif & rute /api/books publik.");
      setItems([]); setMeta({ current_page: 1, last_page: 1, per_page: 24, total: 0 });
      setPage(1);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(1, ""); }, []);

  // generate tombol halaman (maks 7 dengan ellipsis)
  const pages = useMemo(() => {
    const last = meta.last_page || 1;
    const curr = page || 1;
    const arr = [];
    const add = (n) => { if (n >= 1 && n <= last && !arr.includes(n)) arr.push(n); };

    add(1); add(2);
    add(curr - 1); add(curr); add(curr + 1);
    add(last - 1); add(last);

    arr.sort((a,b)=>a-b);
    const out = [];
    for (let i=0;i<arr.length;i++){
      out.push(arr[i]);
      if (i < arr.length-1 && arr[i+1]-arr[i] > 1) out.push(-1);
    }
    return out;
  }, [page, meta.last_page]);

  function go(p) {
    if (p < 1 || p > meta.last_page || p === page) return;
    fetchData(p, q);
  }

  function onSearch() {
    fetchData(1, q);
  }

  return (
    <div className="bg-white text-slate-900 rounded-3xl shadow-sm border border-slate-200">
      {/* HEADER / HERO */}
      <div className="p-6 md:p-8 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white rounded-t-3xl">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Katalog Buku</h1>
            <p className="text-slate-500 mt-1">
              Total <span className="font-semibold text-slate-700">{meta.total}</span> buku tersedia.
            </p>
          </div>

          <div className="w-full md:w-auto">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-[420px]">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && onSearch()}
                  placeholder="Cari judul atau penulis…"
                  className="w-full h-11 pl-4 pr-10 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-sky-100 focus:border-sky-400 transition"
                />
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="m21 21-4.3-4.3M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
                </svg>
              </div>
              <button
                onClick={onSearch}
                className="h-11 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-medium shadow-sm active:scale-[.98] transition"
              >
                Cari
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ALERT ERROR */}
      {err && (
        <div className="px-6 md:px-8 py-3 bg-rose-50 text-rose-700 border-y border-rose-200">
          {err}
        </div>
      )}

      {/* GRID (2 → 4 → 6 kolom) */}
      <div className="p-6 md:p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-6 gap-5">
          {/* skeleton saat loading */}
          {loading && [...Array(6)].map((_,i)=>(
            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
              <div className="w-full aspect-square rounded-xl bg-slate-100 mb-3 animate-pulse"/>
              <div className="h-4 w-3/4 bg-slate-100 rounded mb-2 animate-pulse"/>
              <div className="h-3 w-1/2 bg-slate-100 rounded animate-pulse"/>
            </div>
          ))}

          {/* kartu buku */}
          {!loading && items.map((b) => (
            <div
              key={b.id}
              className="group bg-white border border-slate-200 rounded-2xl p-3 shadow-sm hover:shadow-md transition"
            >
              <div className="relative">
                <img
                  src={b.cover_url}
                  alt={b.title}
                  className="w-full aspect-square object-cover rounded-xl border border-slate-200"
                />
                <span className="absolute top-2 left-2 text-[10px] px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                  Stok {b.stock ?? 0}
                </span>
              </div>

              <div className="mt-3">
                <h3 className="font-semibold leading-snug line-clamp-2 group-hover:text-sky-700">
                  {b.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{b.author}</p>
                <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">
                    ISBN {b.isbn}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">
                    {b.year ?? "-"}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {!loading && items.length === 0 && !err && (
            <div className="col-span-full text-sm text-slate-500">
              Tidak ada data.
            </div>
          )}
        </div>

        {/* PAGINATION */}
        <div className="mt-8 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Halaman <span className="font-semibold text-slate-800">{page}</span> dari <span className="font-semibold text-slate-800">{meta.last_page}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={page <= 1}
              onClick={() => go(page - 1)}
              className="px-3.5 h-9 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Prev
            </button>

            {pages.map((p, idx) =>
              p === -1 ? (
                <span key={`gap-${idx}`} className="px-2 text-sm text-slate-400">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => go(p)}
                  className={`px-3.5 h-9 rounded-lg border text-sm transition
                    ${p === page
                      ? "bg-sky-600 border-sky-600 text-white"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"}`}
                >
                  {p}
                </button>
              )
            )}

            <button
              disabled={page >= meta.last_page}
              onClick={() => go(page + 1)}
              className="px-3.5 h-9 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
