import React, { useEffect, useState, useMemo } from "react";
import api from "../../api";

export default function AdminBooks() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [q, setQ] = useState("");
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    id: null, title: "", author: "", isbn: "", year: "", stock: 0, cover: null, preview: ""
  });
  const [errors, setErrors] = useState({});

  async function fetchData(p = 1, query = "") {
    try {
      const { data } = await api.get(`/books?page=${p}${query ? `&q=${encodeURIComponent(query)}` : ""}`);
      setItems(data.data || []);
      setMeta({
        current_page: data?.meta?.current_page ?? 1,
        last_page: data?.meta?.last_page ?? 1,
        total: data?.meta?.total ?? (data?.data?.length ?? 0)
      });
    } catch {
      alert("Gagal memuat daftar buku. Pastikan backend berjalan & rute publik /api/books ada.");
    }
  }
  useEffect(() => { fetchData(1, ""); }, []);

  function openNew() {
    setErrors({});
    setForm({ id: null, title: "", author: "", isbn: "", year: "", stock: 0, cover: null, preview: "" });
    setShow(true);
  }
  function openEdit(b) {
    setErrors({});
    setForm({
      id: b.id, title: b.title, author: b.author, isbn: b.isbn,
      year: b.year || "", stock: b.stock || 0, cover: null, preview: b.cover_url
    });
    setShow(true);
  }
  function onPickCover(e) {
    const file = e.target.files?.[0];
    if (!file) { setForm(f => ({ ...f, cover: null })); return; }
    const reader = new FileReader();
    reader.onload = () => setForm(f => ({ ...f, cover: file, preview: reader.result }));
    reader.readAsDataURL(file);
  }

  async function save(e) {
    e.preventDefault();
    setErrors({});
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("author", form.author);
      fd.append("isbn", form.isbn);
      if (form.year) fd.append("year", String(form.year));
      fd.append("stock", String(form.stock ?? 0));
      if (form.cover) fd.append("cover", form.cover);
      if (form.id) {
        fd.append("_method", "PUT");
        await api.post(`/books/${form.id}`, fd);
        alert("Buku berhasil diperbarui ✅");
      } else {
        await api.post("/books", fd);
        alert("Buku berhasil ditambahkan ✅");
      }
      setShow(false); fetchData(1, q);
    } catch (err) {
      if (err?.response?.status === 422) {
        const ve = err.response.data?.errors || {};
        setErrors(ve);
        alert(Object.values(ve).flat().join("\n") || "Validasi gagal.");
      } else {
        alert("Terjadi kesalahan saat menyimpan buku.");
      }
    }
  }
  async function remove(id) {
    if (!confirm("Hapus buku ini?")) return;
    try { await api.delete(`/books/${id}`); alert("Buku dihapus ✅"); fetchData(1, q); }
    catch { alert("Gagal menghapus buku."); }
  }
  const Err = ({ name }) => errors?.[name]?.length ? (
    <div className="text-xs text-rose-500 mt-1">{errors[name][0]}</div>
  ) : null;

  // quick stats
  const stats = useMemo(() => {
    const total = meta.total;
    const stok = items.reduce((a,b)=>a+(Number(b.stock)||0),0);
    const tahunUnik = new Set(items.map(b=>b.year).filter(Boolean)).size;
    return { total, stok, tahunUnik };
  }, [items, meta.total]);

  return (
    <div className="space-y-6">
      {/* toolbar 3 kolom */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
        <div className="grid md:grid-cols-3 gap-4 items-center">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-800">Manajemen Buku</h2>
            <p className="text-xs text-slate-500">Kelola katalog & stok buku</p>
          </div>

          <div className="order-3 md:order-2">
            <div className="relative">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e)=>e.key==="Enter"&&fetchData(1,q)}
                placeholder="Cari judul / penulis…"
                className="w-full h-11 pl-4 pr-10 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-4 focus:ring-sky-100 focus:border-sky-400"
              />
              <button
                onClick={() => fetchData(1, q)}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-9 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm"
              >
                Cari
              </button>
            </div>
          </div>

          <div className="flex md:justify-end gap-2 order-2 md:order-3">
            <button onClick={openNew} className="px-4 h-11 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-medium shadow-sm">
              + Tambah Buku
            </button>
          </div>
        </div>

        {/* quick stats */}
        <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Total Buku</div>
            <div className="text-lg font-bold">{stats.total}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Total Stok (halaman ini)</div>
            <div className="text-lg font-bold">{stats.stok}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Tahun Unik</div>
            <div className="text-lg font-bold">{stats.tahunUnik}</div>
          </div>
        </div>
      </div>

      {/* tabel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-auto max-h-[68vh]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
              <tr className="text-slate-600">
                <th className="px-4 py-3 text-left">Cover</th>
                <th className="px-4 py-3 text-left">Judul</th>
                <th className="px-4 py-3 text-left">Penulis</th>
                <th className="px-4 py-3 text-left">ISBN</th>
                <th className="px-4 py-3 text-left">Tahun</th>
                <th className="px-4 py-3 text-left">Stok</th>
                <th className="px-4 py-3 text-left w-32">Aksi</th>
              </tr>
            </thead>
            <tbody className="[&_tr:nth-child(even)]:bg-slate-50/40">
              {items.map((b) => (
                <tr key={b.id} className="hover:bg-sky-50">
                  <td className="px-4 py-3">
                    <img src={b.cover_url} alt={b.title} className="w-12 h-12 rounded-md object-cover border border-slate-200" />
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{b.title}</td>
                  <td className="px-4 py-3">{b.author}</td>
                  <td className="px-4 py-3 text-slate-500">{b.isbn}</td>
                  <td className="px-4 py-3">{b.year ?? "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full border text-xs ${ (b.stock ?? 0) > 5 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-amber-50 border-amber-200 text-amber-700"}`}>
                      {b.stock ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(b)}
                        title="Edit"
                        className="p-2 rounded-lg bg-sky-100 text-sky-700 hover:bg-sky-200"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => remove(b.id)}
                        title="Hapus"
                        className="p-2 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200"
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-500">Belum ada data buku.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FAB Add */}
      <button
        onClick={openNew}
        className="fixed bottom-6 right-6 md:hidden h-12 w-12 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-2xl shadow-lg"
        aria-label="Tambah Buku"
      >＋</button>

      {/* Modal */}
      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShow(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">{form.id ? "Edit Buku" : "Tambah Buku"}</h3>
              <button onClick={() => setShow(false)} className="text-slate-500 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={save} className="grid gap-3">
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">Judul</label>
                  <input
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    value={form.title}
                    onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                    required
                  />
                  <Err name="title" />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">Penulis</label>
                  <input
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    value={form.author}
                    onChange={(e) => setForm(f => ({ ...f, author: e.target.value }))}
                    required
                  />
                  <Err name="author" />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">ISBN</label>
                  <input
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    value={form.isbn}
                    onChange={(e) => setForm(f => ({ ...f, isbn: e.target.value }))}
                    required
                  />
                  <Err name="isbn" />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">Tahun</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    value={form.year || ""}
                    onChange={(e) => setForm(f => ({ ...f, year: e.target.value }))}
                  />
                  <Err name="year" />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">Stok</label>
                  <input
                    type="number" min="0"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    value={form.stock}
                    onChange={(e) => setForm(f => ({ ...f, stock: e.target.value }))}
                  />
                  <Err name="stock" />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-600 mb-1 block">Cover Buku</label>
                <input
                  type="file" accept="image/*"
                  onChange={onPickCover}
                  className="block w-full text-sm file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border file:border-slate-300 file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
                />
                {form.preview && (
                  <img src={form.preview} alt="preview" className="mt-3 w-32 h-32 object-cover rounded-xl border border-slate-200" />
                )}
                <Err name="cover" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShow(false)} className="px-4 py-2 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 hover:bg-slate-200">
                  Batal
                </button>
                <button className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white shadow-sm">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
