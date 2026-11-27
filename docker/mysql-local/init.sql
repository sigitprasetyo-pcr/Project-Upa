CREATE DATABASE IF NOT EXISTS slims_tv_dashboard
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE slims_tv_dashboard;

-- 1. Tabel Admin (Khusus 1 akun Admin pengelola dashboard)
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(120) NOT NULL DEFAULT 'Admin Utama',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel Cabang & Koneksi Read-Only SLiMS Multi-Server
CREATE TABLE IF NOT EXISTS branches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_code VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  location_label VARCHAR(150) NOT NULL DEFAULT '',
  is_central TINYINT(1) NOT NULL DEFAULT 0,
  db_type ENUM('mysql', 'mariadb', 'local_only') NOT NULL DEFAULT 'mysql',
  db_host VARCHAR(255) DEFAULT NULL,
  db_port INT NOT NULL DEFAULT 3306,
  db_name VARCHAR(120) DEFAULT NULL,
  db_user VARCHAR(120) DEFAULT NULL,
  db_password VARCHAR(255) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_ping_ms INT DEFAULT NULL,
  last_status ENUM('online', 'offline', 'demo', 'unconfigured') NOT NULL DEFAULT 'unconfigured',
  last_checked_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabel Pengaturan Tampilan TV & Modul Aktif
CREATE TABLE IF NOT EXISTS settings (
  id INT PRIMARY KEY DEFAULT 1,
  active_mode ENUM('pusat', 'cabang') NOT NULL DEFAULT 'pusat',
  active_branch_code VARCHAR(64) NOT NULL DEFAULT 'pusat',
  header_title VARCHAR(150) NOT NULL DEFAULT 'PERPUSTAKAAN PUSAT',
  header_subtitle VARCHAR(200) NOT NULL DEFAULT 'Kampus Bina Widya, Jl. Bangau Sakti KM. 12,5, Simpang Baru, Binawidya, Kota Pekanbaru, Riau 28293',
  logo_url VARCHAR(255) DEFAULT NULL,
  slide_duration_sec INT NOT NULL DEFAULT 30,
  ticker_speed TINYINT NOT NULL DEFAULT 1,
  popup_enabled TINYINT(1) NOT NULL DEFAULT 1,
  terminal_node VARCHAR(64) NOT NULL DEFAULT 'TERMINAL NODE 01',
  contact_phone VARCHAR(64) NOT NULL DEFAULT '0812-3456-7890',
  contact_email VARCHAR(120) NOT NULL DEFAULT 'perpus@univ.ac.id',
  portal_url VARCHAR(255) NOT NULL DEFAULT 'https://opac.univ.ac.id',
  service_hours VARCHAR(120) NOT NULL DEFAULT '08.00 – 20.00 WIB',
  is_open_now TINYINT(1) NOT NULL DEFAULT 1,
  qr_label VARCHAR(120) NOT NULL DEFAULT 'Pusat Layanan Mandiri',
  qr_description VARCHAR(255) NOT NULL DEFAULT 'Scan QR untuk Akses Cepat OPAC, Peminjaman Mandiri, dan E-Bebas Pustaka Online.',
  widget_visibility JSON NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Tabel Data Lokal Mandiri (Input/Edit Manual oleh Admin & Cache Lokal)
CREATE TABLE IF NOT EXISTS local_overrides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_code VARCHAR(64) NOT NULL DEFAULT 'pusat',
  category ENUM('kpi_manual', 'bebas_pustaka', 'karya_ilmiah', 'resource_internal', 'pengumuman', 'ruang_baca') NOT NULL DEFAULT 'pengumuman',
  title VARCHAR(200) NOT NULL,
  metric_value VARCHAR(120) DEFAULT NULL,
  subtitle VARCHAR(255) DEFAULT NULL,
  payload JSON DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_local_branch_cat (branch_code, category, is_active)
) ENGINE=InnoDB;

-- 5. Tabel Snapshot Payload Terakhir per Cabang/Pusat (untuk Fallback & Cold Start)
CREATE TABLE IF NOT EXISTS snapshots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_code VARCHAR(64) NOT NULL UNIQUE,
  payload JSON NOT NULL,
  source_status ENUM('live_slims', 'hybrid_local', 'demo_fallback') NOT NULL DEFAULT 'demo_fallback',
  synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Seed default branches
INSERT INTO branches (branch_code, name, location_label, is_central, db_type, db_host, db_port, db_name, last_status)
VALUES
  ('pusat', 'Perpustakaan Pusat', 'Kampus Utama', 1, 'mariadb', NULL, 3306, 'slims_production', 'demo'),
  ('cabang-a', 'Perpustakaan Cabang A (Kampus Barat)', 'Kampus Barat', 0, 'mysql', NULL, 3306, 'slims_cabang_a', 'demo'),
  ('cabang-b', 'Perpustakaan Cabang B (Kampus Timur)', 'Kampus Timur', 0, 'mysql', NULL, 3306, 'slims_cabang_b', 'demo'),
  ('cabang-c', 'Perpustakaan Cabang C (Pusat Pascasarjana)', 'Gedung Pascasarjana', 0, 'mysql', NULL, 3306, 'slims_cabang_c', 'demo')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Seed default settings
INSERT INTO settings (
  id, active_mode, active_branch_code, header_title, header_subtitle, logo_url,
  slide_duration_sec, ticker_speed, popup_enabled, terminal_node,
  contact_phone, contact_email, portal_url, service_hours, is_open_now,
  qr_label, qr_description, widget_visibility
)
VALUES (
  1,
  'pusat',
  'pusat',
  'PERPUSTAKAAN PUSAT',
  'Kampus Bina Widya, Jl. Bangau Sakti KM. 12,5, Simpang Baru, Binawidya, Kota Pekanbaru, Riau 28293',
  '/dashboard-logo.png',
  30,
  1,
  1,
  'TERMINAL NODE 01',
  '0812-3456-7890',
  'perpus@univ.ac.id',
  'https://opac.univ.ac.id',
  '08.00 – 20.00 WIB',
  1,
  'Pusat Layanan Mandiri',
  'Scan QR untuk Akses Cepat OPAC, Peminjaman Mandiri, dan E-Bebas Pustaka Online.',
  JSON_OBJECT(
    'koleksi_judul_eks', true,
    'running_text_ddc', true,
    'karya_ilmiah_ta', true,
    'total_transaksi_slims', true,
    'koleksi_terpopuler', true,
    'kunjungan_per_lantai', true,
    'anggota_gender', true,
    'sirkulasi_hari_ini', true,
    'keterlambatan_masking', true,
    'ebook_repositori', true
  )
)
ON DUPLICATE KEY UPDATE id = VALUES(id);

-- Seed sample local overrides
INSERT INTO local_overrides (branch_code, category, title, metric_value, subtitle, is_active)
VALUES
  ('pusat', 'ruang_baca', 'Lt. 1 Sirkulasi', '520', 'Lantai Dasar & Meja Layanan', 1),
  ('pusat', 'ruang_baca', 'Lt. 2 Referensi', '415', 'Koleksi Referensi & Karya Ilmiah', 1),
  ('pusat', 'ruang_baca', 'Ruang Baca', '310', 'Area Belajar Tenang', 1),
  ('cabang-b', 'pengumuman', 'Drop Box Mandiri 24 Jam', 'AKTIF', 'Pengembalian mandiri drop box tersedia di lobi Cabang B 24 jam', 1);
