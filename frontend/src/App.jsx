import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/siswa";

const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function formatTanggal(dateStr) {
  if (!dateStr) return "-";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return dateStr;
  const [, year, month, day] = match;
  const monthName = MONTHS_ID[Number(month) - 1];
  return monthName ? `${Number(day)} ${monthName} ${year}` : dateStr;
}

function getTodayLocalISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function validateForm(values) {
  const errors = {};
  const nama = values.nama.trim();
  const kelas = values.kelas.trim();
  const today = getTodayLocalISO();

  if (!nama) {
    errors.nama = "Nama siswa wajib diisi.";
  } else if (nama.length > 50) {
    errors.nama = "Nama maksimal 50 karakter.";
  }

  if (!kelas) {
    errors.kelas = "Kelas wajib diisi.";
  } else if (kelas.length > 10) {
    errors.kelas = "Kelas maksimal 10 karakter.";
  }

  if (!values.tanggal_lahir) {
    errors.tanggal_lahir = "Tanggal lahir wajib diisi.";
  } else if (values.tanggal_lahir > today) {
    errors.tanggal_lahir = "Tanggal lahir tidak boleh melebihi hari ini.";
  }

  return errors;
}

export default function App() {
  const [siswa, setSiswa] = useState([]);
  const [form, setForm] = useState({ nama: "", kelas: "", tanggal_lahir: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchSiswa = async () => {
    try {
      const res = await axios.get(API_URL);
      setSiswa(res.data);
      setError("");
    } catch {
      setError("Gagal mengambil data. Pastikan server Laravel (port 8000) menyala.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    axios
      .get(API_URL)
      .then((res) => {
        if (!active) return;
        setSiswa(res.data);
        setError("");
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal mengambil data. Pastikan server Laravel (port 8000) menyala.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 3500);
    return () => clearTimeout(timer);
  }, [success]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const payload = {
      nama: form.nama.trim(),
      kelas: form.kelas.trim(),
      tanggal_lahir: form.tanggal_lahir,
    };

    setFieldErrors({});
    setSubmitting(true);
    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, payload);
        setEditId(null);
        setSuccess(`Data siswa "${payload.nama}" berhasil diperbarui.`);
      } else {
        await axios.post(API_URL, payload);
        setSuccess(`Siswa "${payload.nama}" berhasil ditambahkan.`);
      }
      setForm({ nama: "", kelas: "", tanggal_lahir: "" });
      await fetchSiswa();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        setFieldErrors({
          nama: apiErrors.nama?.[0],
          kelas: apiErrors.kelas?.[0],
          tanggal_lahir: apiErrors.tanggal_lahir?.[0],
        });
      } else {
        setError("Gagal menyimpan data. Periksa kembali isian form.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setFieldErrors({});
    setError("");
    setForm({
      nama: item.nama,
      kelas: item.kelas,
      tanggal_lahir: item.tanggal_lahir,
    });
  };

  const handleDelete = async (item) => {
    if (!confirm(`Yakin ingin menghapus data siswa "${item.nama}"?`)) return;
    setError("");
    setSuccess("");
    try {
      await axios.delete(`${API_URL}/${item.id}`);
      if (editId === item.id) {
        handleCancel();
      }
      setSuccess(`Data siswa "${item.nama}" berhasil dihapus.`);
      fetchSiswa();
    } catch {
      setError("Gagal menghapus data.");
    }
  };

  const handleCancel = () => {
    setEditId(null);
    setFieldErrors({});
    setForm({ nama: "", kelas: "", tanggal_lahir: "" });
  };

  const normalizedQuery = search.trim().toLowerCase();
  const filteredSiswa = normalizedQuery
    ? siswa.filter(
        (item) =>
          item.nama.toLowerCase().includes(normalizedQuery) ||
          item.kelas.toLowerCase().includes(normalizedQuery)
      )
    : siswa;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <div>
            <h1 className="app-title">Manajemen Data Siswa</h1>
            <p className="app-subtitle">Kelola data siswa, kelas, dan informasi umur secara terstruktur</p>
          </div>
        </div>

        <div className="stat-pill">
          <span className="stat-dot" aria-hidden="true" />
          <span>{siswa.length} Siswa Terdaftar</span>
        </div>
      </header>

      {error && (
        <div className="alert-error" role="alert">
          <div className="alert-content">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="alert-close"
            onClick={() => setError("")}
            aria-label="Tutup pesan error"
          >
            &times;
          </button>
        </div>
      )}

      {success && (
        <div className="alert-success" role="status">
          <div className="alert-content">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>{success}</span>
          </div>
          <button
            type="button"
            className="alert-close"
            onClick={() => setSuccess("")}
            aria-label="Tutup notifikasi sukses"
          >
            &times;
          </button>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <h2 className="card-title">{editId ? "Edit Data Siswa" : "Tambah Siswa Baru"}</h2>
          {editId && <span className="mode-badge">Mode Edit</span>}
        </div>

        <form onSubmit={handleSubmit} className="student-form" noValidate>
          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="nama" className="form-label">Nama Lengkap</label>
              <span className="char-hint">{form.nama.length}/50</span>
            </div>
            <input
              id="nama"
              type="text"
              maxLength={50}
              className={`form-input ${fieldErrors.nama ? "form-input-error" : ""}`}
              placeholder="Contoh: Budi Santoso"
              value={form.nama}
              onChange={(e) => handleFieldChange("nama", e.target.value)}
              aria-invalid={Boolean(fieldErrors.nama)}
            />
            {fieldErrors.nama && <span className="field-error">{fieldErrors.nama}</span>}
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="kelas" className="form-label">Kelas</label>
              <span className="char-hint">{form.kelas.length}/10</span>
            </div>
            <input
              id="kelas"
              type="text"
              maxLength={10}
              className={`form-input ${fieldErrors.kelas ? "form-input-error" : ""}`}
              placeholder="Contoh: XI RPL"
              value={form.kelas}
              onChange={(e) => handleFieldChange("kelas", e.target.value)}
              aria-invalid={Boolean(fieldErrors.kelas)}
            />
            {fieldErrors.kelas && <span className="field-error">{fieldErrors.kelas}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="tanggal_lahir" className="form-label">Tanggal Lahir</label>
            <input
              id="tanggal_lahir"
              type="date"
              max={getTodayLocalISO()}
              className={`form-input ${fieldErrors.tanggal_lahir ? "form-input-error" : ""}`}
              value={form.tanggal_lahir}
              onChange={(e) => handleFieldChange("tanggal_lahir", e.target.value)}
              aria-invalid={Boolean(fieldErrors.tanggal_lahir)}
            />
            {fieldErrors.tanggal_lahir && (
              <span className="field-error">{fieldErrors.tanggal_lahir}</span>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Menyimpan..." : editId ? "Update" : "Tambah"}
            </button>
            {editId && (
              <button type="button" onClick={handleCancel} className="btn btn-secondary">
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-header table-header-bar">
          <div className="table-title-group">
            <h2 className="card-title">Daftar Siswa</h2>
            {normalizedQuery && (
              <span className="filter-count">
                {filteredSiswa.length} dari {siswa.length} data
              </span>
            )}
          </div>

          <div className="search-box">
            <svg
              className="search-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Cari nama atau kelas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari siswa berdasarkan nama atau kelas"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch("")}
                aria-label="Bersihkan pencarian"
              >
                &times;
              </button>
            )}
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th className="col-no">No</th>
                <th>Nama</th>
                <th>Kelas</th>
                <th>Tanggal Lahir</th>
                <th>Umur</th>
                <th className="col-actions">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    <div className="empty-state-inner">
                      <span className="empty-title">Memuat data siswa...</span>
                    </div>
                  </td>
                </tr>
              ) : siswa.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    <div className="empty-state-inner">
                      <span className="empty-title">Belum ada data siswa</span>
                      <span className="empty-desc">Tambahkan data siswa baru melalui form di atas.</span>
                    </div>
                  </td>
                </tr>
              ) : filteredSiswa.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    <div className="empty-state-inner">
                      <span className="empty-title">Data tidak ditemukan</span>
                      <span className="empty-desc">
                        Tidak ada siswa yang cocok dengan kata kunci &ldquo;{search}&rdquo;.
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => setSearch("")}
                      >
                        Reset Pencarian
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSiswa.map((item, index) => (
                  <tr key={item.id} className={editId === item.id ? "row-editing" : ""}>
                    <td className="col-no">{index + 1}</td>
                    <td className="cell-name">{item.nama}</td>
                    <td>
                      <span className="class-badge">{item.kelas}</span>
                    </td>
                    <td>{formatTanggal(item.tanggal_lahir)}</td>
                    <td className="age-text">{item.umur} tahun</td>
                    <td className="col-actions">
                      <div className="action-group">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="btn btn-sm btn-edit"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="btn btn-sm btn-delete"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
