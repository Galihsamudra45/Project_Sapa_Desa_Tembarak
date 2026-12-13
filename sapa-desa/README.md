# SAPA DESA — Portal Resmi & Layanan Administrasi Digital Desa Tembarak

> *"Pelayanan Mudah, Informasi Terbuka, Desa Tembarak Terhubung."*

**SAPA DESA** adalah portal pemerintahan desa dan layanan administrasi persuratan digital untuk **Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Jawa Timur**, yang dirancang responsif untuk desktop, tablet, dan smartphone serta dapat dihubungkan ke **Supabase (PostgreSQL, Auth, Storage, RLS)** maupun dideploy langsung ke **Vercel**.

---

## Fitur Utama

### 1. Portal Publik
- **Beranda Bersih & Terstruktur:** Header dengan logo Pemerintah Kabupaten Nganjuk, widget prakiraan cuaca real-time (Open-Meteo) & status loket layanan WIB, Hero slideshow, pencarian global & lacak tiket cepat (`REG-...`), serta 6 dock layanan interaktif (`Ajukan Surat`, `Profil Desa`, `Berita Terkini`, `Agenda Desa`, `Potensi Desa`, `Data Desa`).
- **Profil, Potensi & Data Dusun:** Video profil resmi Desa Tembarak, sambutan Kepala Desa, Visi & Misi, struktur Perangkat Desa, serta peta interaktif per dusun.
- **Wadul Pak Lurah!!:** Kanal aduan warga terintegrasi pencatatan tiket dan penerusan ke WhatsApp layanan desa.

### 2. Dashboard Warga & Tracking Notifikasi WhatsApp
- **Login Terpadu:** Satu form masuk untuk Warga & Petugas, serta pendaftaran akun warga baru melalui tombol **Belum memiliki akun? Daftar Akun**.
- **Formulir Dinamis 14 Layanan Surat:** Input otomatis per jenis surat, validasi & pratinjau berkas syarat, serta integrasi **Notifikasi WhatsApp** langsung saat pengajuan terkirim.
- **Tracking Status & TTE / Kode Ambil:** Pelacakan progres status real-time lengkap dengan riwayat notifikasi WhatsApp, unggah revisi berkas, unduh PDF resmi ber-TTE QR Kepala Desa & watermark sudut kanan, serta Kode Pengambilan + QR Code untuk surat fisik.

### 3. Dashboard Admin / Petugas
- **Manajemen Pengajuan & Verifikasi:** Filter pengajuan masuk, verifikasi berkas, permintaan revisi / penolakan disertai notifikasi WhatsApp ke pemohon.
- **Editor Surat WYSIWYG (A4/F4) & TTE:** Pengaturan kop surat, penandatangan, live preview, cetak langsung, ekspor PDF, arsip surat, validasi serah terima kode pengambilan, tindak lanjut **Wadul Pak Lurah!!**, dan ekspor laporan **Excel (.xlsx)** / **PDF**.

---

## Struktur Direktori

```text
sapa-desa/
├── index.html                    # SPA utama (Portal Publik, Dashboard Warga, Dashboard Admin)
├── vercel.json                   # Konfigurasi build & security headers Vercel
├── .gitignore                    # Pengecualian file sensitif (.env, config.js, dll.)
├── .vercelignore                 # Pengecualian file non-publik dari CDN Vercel
├── .env.example                  # Template Environment Variables untuk Vercel / lokal
├── scripts/
│   └── vercel-build.js           # Script generate assets/js/config.js saat deploy Vercel
├── assets/
│   ├── css/style.css             # Design system Putih-Biru-Kuning, motion & Lenis scroll
│   └── js/
│       ├── config.example.js     # Template aman (kosong, tanpa kredensial)
│       ├── supabase-client.js    # Inisialisasi Supabase Client & fallback lokal
│       ├── mock-data.js          # Basis data desa & daftar layanan surat
│       ├── db.js                 # Unified Data Access Layer & log notifikasi WA
│       ├── pdf-qr.js             # Generator PDF (jsPDF), QR TTE & watermark dokumen
│       ├── warga.js              # Controller Dashboard Warga
│       ├── admin.js              # Controller Dashboard Admin / Petugas
│       └── app.js                # Controller Portal Publik, Auth, Lenis & Notif WA
└── database/
    └── schema.sql                # Skema PostgreSQL Supabase, Relasi, RLS & Storage
```

---

## Keamanan Repositori Public & Deploy ke Vercel

Repositori ini dirancang agar **tidak menyimpan secret, API key, file `.env`, atau password admin** di kode GitHub:

1. **Jalankan Secara Lokal (Opsi Pengembangan):**
   - Salin `.env.example` atau jalankan `node scripts/vercel-build.js` untuk menghasilkan `assets/js/config.js` secara lokal (file ini otomatis diabaikan oleh `.gitignore`).
   - Jalankan server statis pada folder aplikasi, misal `npx serve .`, lalu buka lewat browser (`http://localhost`).
2. **Menghubungkan ke Supabase:**
   - Buat project di Supabase dan jalankan [`database/schema.sql`](database/schema.sql) di **SQL Editor**, lalu buat akun Auth pengguna & admin di Supabase.
   - Jangan pernah menaruh `SERVICE_ROLE_KEY` di kode frontend atau di environment frontend.
3. **Deploy ke Vercel dari GitHub Public:**
   - Pastikan `.gitignore` sudah aktif sebelum `git add` sehingga `.env*`, `assets/js/config.js`, `*.key`, dan `.vercel/` tidak pernah masuk repositori.
   - Impor repositori GitHub di **Vercel &rarr; Add New Project**.
   - Atur **Root Directory** ke folder tempat `index.html` berada (`./` jika `git init` di folder ini, atau `sapa-desa` jika di folder induk).
   - Tambahkan **Environment Variables** di Project Settings Vercel:
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
   - Vercel otomatis menjalankan `node scripts/vercel-build.js` sesuai [`vercel.json`](vercel.json) untuk membuat `assets/js/config.js` hanya di lingkungan build Vercel tanpa membocorkannya ke GitHub.
