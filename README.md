# Manajemen Data Siswa

Aplikasi Full-Stack untuk mengelola data siswa (CRUD, pencarian berdasarkan nama/kelas, perhitungan umur otomatis, validasi form, dan notifikasi aksi) yang dibangun menggunakan **Laravel** (REST API) dan **React + Vite** (Frontend).

## Teknologi yang Digunakan

- **Backend**: PHP 8.3+, Laravel Framework 13, MySQL
- **Frontend**: React 19, Vite 8, Axios, CSS

## Fitur Utama

- **CRUD Data Siswa**: Tambah, lihat, edit, dan hapus data siswa (`nama`, `kelas`, `tanggal_lahir`).
- **Perhitungan Umur Otomatis**: Field `umur` dihitung otomatis di sisi backend melalui accessor model `Siswa`.
- **Pencarian Real-time**: Filter daftar siswa berdasarkan nama atau kelas secara langsung.
- **Validasi Input**: Validasi form di sisi frontend dan backend (`nama` maks. 50 karakter, `kelas` maks. 10 karakter, `tanggal_lahir` tidak melebihi hari ini).
- **Notifikasi Umpan Balik**: Alert sukses dan error yang informatif saat melakukan operasi data.

## Struktur Folder

```text
Pratama_Maulana_Putra/
├── backend/                 # Laravel REST API
│   ├── app/
│   │   ├── Http/Controllers/Api/SiswaController.php
│   │   └── Models/Siswa.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/api.php
├── frontend/                # React + Vite Client
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── index.html
├── .gitignore
└── README.md
```

## Prasyarat

Pastikan perangkat Anda sudah terpasang:
- **PHP** >= 8.3 dan **Composer**
- **Node.js** dan **npm**
- **MySQL** / MariaDB (misalnya melalui XAMPP atau Laragon)

---

## Cara Menjalankan Proyek

### 1. Siapkan Database
Buat database MySQL baru dengan nama `api_sekolah`.

### 2. Jalankan Backend (Terminal 1)

```bash
cd backend
composer install
```

Salin file `.env.example` menjadi `.env` (jika belum ada), lalu sesuaikan konfigurasi database (`DB_DATABASE=api_sekolah`, `DB_USERNAME=root`, `DB_PASSWORD=`):

```bash
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

> Untuk pengguna Windows PowerShell, gunakan `Copy-Item .env.example .env` sebagai pengganti `cp`.

Backend API akan berjalan di `http://127.0.0.1:8000`.

### 3. Jalankan Frontend (Terminal 2)

Buka terminal baru, lalu jalankan:

```bash
cd frontend
npm install
npm run dev
```

Aplikasi frontend dapat diakses di browser pada `http://localhost:5173/`.

---

## Daftar Endpoint API

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/siswa` | Mengambil seluruh data siswa |
| `POST` | `/siswa` | Menambahkan data siswa baru |
| `GET` | `/siswa/{id}` | Mengambil detail data satu siswa |
| `PUT` | `/siswa/{id}` | Memperbarui data siswa |
| `DELETE` | `/siswa/{id}` | Menghapus data siswa |

### Aturan Validasi Payload (`POST` & `PUT`)

- `nama`: wajib diisi, maksimal 50 karakter
- `kelas`: wajib diisi, maksimal 10 karakter
- `tanggal_lahir`: wajib diisi, format tanggal valid, maksimal hari ini (`before_or_equal:today`)

---

## Persiapan Upload ke GitHub

Folder sensitif dan hasil build seperti `.env`, `backend/vendor/`, `frontend/node_modules/`, dan `frontend/dist/` sudah dikecualikan melalui `.gitignore`. Untuk menginisialisasi dan push ke repository GitHub:

```bash
git init
git add .
git commit -m "Initial commit: Aplikasi Manajemen Data Siswa"
git branch -M main
git remote add origin <URL_REPOSITORY_GITHUB_ANDA>
git push -u origin main
```
