# SLiMS TV Dashboard

Dashboard informasi Smart TV real-time untuk memantau statistik perpustakaan SLiMS dan repositori karya ilmiah (mode **Pusat** maupun **Cabang**) secara otomatis, ringan, dan aman melalui koneksi *read-only* SQL View.

---

## Arsitektur & Layanan

Proyek ini terdiri dari 5 layanan utama pada `docker-compose.yml`:

| Layanan | Container | Port | Fungsi |
| :--- | :--- | :--- | :--- |
| **Frontend** | `slims-tv-frontend` | `8080` → `80` | Antarmuka TV Display & Panel Admin (React + Vite + Tailwind CSS + Nginx) |
| **Backend API** | `slims-tv-backend` | `4000` | REST API Admin, autentikasi JWT, upload logo, & broadcaster SSE real-time |
| **Sync Worker** | `slims-tv-sync-worker` | - | Penarik data *read-only* berkala (default 30 detik) dari SQL View `vw_tv_*` ke Redis & MySQL lokal |
| **MySQL Lokal** | `slims-tv-mysql-local` | `3307` → `3306` | Penyimpanan pengaturan dashboard, konfigurasi cabang, data lokal mandiri, & snapshot |
| **Redis** | `slims-tv-redis` | - | Cache snapshot & Pub/Sub event real-time antara Worker, Backend, dan layar TV |

---

## Struktur Direktori

```text
.
├── backend/              # Express API, auth JWT, SSE stream, & upload logo
├── docker/
│   ├── mysql-local/      # Skema awal database internal (init.sql)
│   └── nginx/            # Konfigurasi reverse proxy & SSE Nginx
├── frontend/             # Aplikasi React (TV Display & Admin Panel)
├── sync-worker/          # Worker sinkronisasi read-only ke SQL View / DB SLiMS
├── .env.example          # Contoh konfigurasi environment
├── docker-compose.yml    # Orkestrasi seluruh container
└── package.json          # Skrip workspace root
```

---

## Cara Menjalankan (Docker Compose)

1. **Salin file environment** (jika belum ada `.env`):
   ```powershell
   Copy-Item .env.example .env
   ```
   Sesuaikan konfigurasi di `.env` (seperti `JWT_SECRET`, `ADMIN_DEFAULT_PASSWORD`, `SYNC_INTERVAL_SECONDS`, dan `SLIMS_DEMO_FALLBACK`).

2. **Build dan jalankan seluruh container**:
   ```powershell
   docker compose up -d --build
   ```

3. **Cek status & log layanan**:
   ```powershell
   docker compose ps
   docker compose logs -f
   ```

4. **Menghentikan seluruh container**:
   ```powershell
   docker compose down
   ```

---

## Akses Aplikasi

- **Layar Dashboard TV:** `http://localhost:8080/`
- **Login Admin:** `http://localhost:8080/login`
- **Panel Admin:** `http://localhost:8080/admin`
- **Health Check Backend:** `http://localhost:4000/api/health`

Kredensial admin bawaan mengacu pada `.env` (`ADMIN_DEFAULT_USERNAME` / `ADMIN_DEFAULT_PASSWORD`, default pada `.env.example`: `admin` / `admin123`).

---

## Koneksi ke Database Lokal XAMPP (Windows)

Karena `backend` dan `sync-worker` berjalan di dalam Docker, isi konfigurasi koneksi di **Admin Panel → Koneksi SLiMS & Data Lokal** dengan:

- **Host / IP:** `host.docker.internal` *(pengganti `localhost` agar Docker dapat mengakses MySQL/MariaDB di Windows)*
- **Port:** `3306`
- **Tipe DB:** `MariaDB` / `MySQL`
- **Database:** nama database lokal Anda (mis. `slims9` atau `manajemen skripsi`)
- **User Read-Only:** user MySQL dengan izin `SELECT` (atau `root` jika diizinkan akses dari jaringan Docker)
- **Password:** isi sesuai password user DB (centang **Kosongkan password** jika database tanpa password)

`sync-worker` memprioritaskan pembacaan melalui **SQL View (`vw_tv_*`)** agar beban query ke server database utama tetap ringan dan aman, dengan fallback otomatis ke query *read-only* standar apabila view belum tersedia.

---

## Pengembangan Lokal (Tanpa Docker untuk App)

Pastikan MySQL dan Redis aktif sesuai konfigurasi `.env`, lalu jalankan per layanan dari root proyek:

```powershell
npm run dev:backend
npm run dev:worker
npm run dev:frontend
```
