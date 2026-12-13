-- ==============================================================================
-- SAPA DESA - SISTEM INFORMASI DESA DIGITAL & PELAYANAN ADMINISTRASI
-- Skema Database PostgreSQL / Supabase Lengkap (Relasional + RLS + Storage)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- A. TABEL AUTENTIKASI & KEPENDUDUKAN
-- ==============================================================================

-- 1. TABEL USERS (Profil Akun Terhubung ke Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(150) UNIQUE NOT NULL,
    nama_lengkap VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'warga' CHECK (role IN ('warga', 'admin')),
    status_aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TABEL PENDUDUK (Data Kependudukan Warga)
CREATE TABLE IF NOT EXISTS penduduk (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    nik VARCHAR(16) UNIQUE NOT NULL,
    no_kk VARCHAR(16) NOT NULL,
    nama_lengkap VARCHAR(150) NOT NULL,
    tempat_lahir VARCHAR(100),
    tanggal_lahir DATE,
    jenis_kelamin VARCHAR(20) CHECK (jenis_kelamin IN ('Laki-laki', 'Perempuan')),
    agama VARCHAR(30) DEFAULT 'Islam',
    status_perkawinan VARCHAR(30) DEFAULT 'Belum Kawin',
    pekerjaan VARCHAR(100),
    pendidikan VARCHAR(50),
    alamat TEXT NOT NULL,
    rt VARCHAR(5) DEFAULT '001',
    rw VARCHAR(5) DEFAULT '001',
    dusun VARCHAR(100) DEFAULT 'Tembarak Induk',
    no_telepon VARCHAR(30),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_penduduk_nik ON penduduk(nik);
CREATE INDEX IF NOT EXISTS idx_penduduk_user_id ON penduduk(user_id);

-- ==============================================================================
-- B. TABEL MASTER LAYANAN & FORMULIR DINAMIS
-- ==============================================================================

-- 3. TABEL JENIS_SURAT
CREATE TABLE IF NOT EXISTS jenis_surat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kode_surat VARCHAR(30) UNIQUE NOT NULL,
    nama_surat VARCHAR(150) NOT NULL,
    kategori VARCHAR(80) DEFAULT 'Kependudukan',
    deskripsi TEXT,
    prosedur JSONB DEFAULT '[]'::jsonb,
    estimasi_waktu VARCHAR(50) DEFAULT '1 Hari Kerja',
    biaya VARCHAR(50) DEFAULT 'Gratis (Rp 0)',
    icon VARCHAR(50) DEFAULT 'file-text',
    butuh_persetujuan BOOLEAN DEFAULT FALSE,
    form_fields JSONB DEFAULT '[]'::jsonb,
    urutan INT DEFAULT 1,
    status_aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABEL PERSYARATAN_SURAT
CREATE TABLE IF NOT EXISTS persyaratan_surat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jenis_surat_id UUID NOT NULL REFERENCES jenis_surat(id) ON DELETE CASCADE,
    nama_dokumen VARCHAR(255) NOT NULL,
    wajib BOOLEAN DEFAULT TRUE,
    format_diizinkan VARCHAR(100) DEFAULT 'pdf,jpg,jpeg,png',
    maks_ukuran_kb INT DEFAULT 2048,
    keterangan VARCHAR(255),
    urutan INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_persyaratan_jenis ON persyaratan_surat(jenis_surat_id);

-- 5. TABEL TEMPLATE_SURAT
CREATE TABLE IF NOT EXISTS template_surat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jenis_surat_id UUID REFERENCES jenis_surat(id) ON DELETE CASCADE,
    nama_template VARCHAR(150) NOT NULL,
    kode_klasifikasi VARCHAR(30) DEFAULT '470',
    kop_surat TEXT,
    konten_template TEXT NOT NULL,
    penandatangan_jabatan VARCHAR(100) DEFAULT 'Sekretaris Desa / Atas Nama Kepala Desa',
    penandatangan_nama VARCHAR(150) DEFAULT 'Siti Aminah, S.AP',
    penandatangan_nip VARCHAR(50) DEFAULT '19820415 200801 2 011',
    status_aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================================================================
-- C. TABEL TRANSAKSI PENGAJUAN & PENERBITAN SURAT
-- ==============================================================================

-- 6. TABEL PENGAJUAN_SURAT
CREATE TABLE IF NOT EXISTS pengajuan_surat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nomor_tiket VARCHAR(40) UNIQUE NOT NULL,
    penduduk_id UUID NOT NULL REFERENCES penduduk(id) ON DELETE CASCADE,
    jenis_surat_id UUID NOT NULL REFERENCES jenis_surat(id) ON DELETE RESTRICT,
    metode_pengambilan VARCHAR(20) NOT NULL CHECK (metode_pengambilan IN ('fisik', 'nonfisik')),
    data_formulir JSONB NOT NULL DEFAULT '{}'::jsonb,
    keperluan TEXT,
    status VARCHAR(35) NOT NULL DEFAULT 'Diajukan' CHECK (status IN (
        'Diajukan',
        'Sedang Diverifikasi',
        'Perlu Revisi',
        'Diproses',
        'Menunggu Persetujuan',
        'Disetujui',
        'Siap Diambil',
        'Terbit Digital',
        'Selesai',
        'Ditolak'
    )),
    catatan_petugas TEXT,
    diverifikasi_oleh UUID REFERENCES users(id),
    tanggal_diajukan TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pengajuan_penduduk ON pengajuan_surat(penduduk_id);
CREATE INDEX IF NOT EXISTS idx_pengajuan_status ON pengajuan_surat(status);
CREATE INDEX IF NOT EXISTS idx_pengajuan_jenis ON pengajuan_surat(jenis_surat_id);

-- 7. TABEL DOKUMEN_PENGAJUAN
CREATE TABLE IF NOT EXISTS dokumen_pengajuan (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pengajuan_id UUID NOT NULL REFERENCES pengajuan_surat(id) ON DELETE CASCADE,
    persyaratan_id UUID REFERENCES persyaratan_surat(id) ON DELETE SET NULL,
    nama_dokumen VARCHAR(255) NOT NULL,
    nama_file VARCHAR(255) NOT NULL,
    storage_path TEXT NOT NULL,
    mime_type VARCHAR(100),
    ukuran_bytes INT,
    versi INT DEFAULT 1,
    status_validasi VARCHAR(20) DEFAULT 'menunggu' CHECK (status_validasi IN ('menunggu', 'valid', 'revisi', 'ditolak')),
    catatan TEXT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dokumen_pengajuan ON dokumen_pengajuan(pengajuan_id);

-- 8. TABEL RIWAYAT_STATUS
CREATE TABLE IF NOT EXISTS riwayat_status (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pengajuan_id UUID NOT NULL REFERENCES pengajuan_surat(id) ON DELETE CASCADE,
    status VARCHAR(35) NOT NULL,
    catatan TEXT,
    diubah_oleh UUID REFERENCES users(id),
    nama_petugas VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_riwayat_pengajuan ON riwayat_status(pengajuan_id);

-- 9. TABEL SURAT_TERBIT
CREATE TABLE IF NOT EXISTS surat_terbit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pengajuan_id UUID UNIQUE NOT NULL REFERENCES pengajuan_surat(id) ON DELETE CASCADE,
    template_id UUID REFERENCES template_surat(id) ON DELETE SET NULL,
    judul_surat VARCHAR(180),
    nomor_surat VARCHAR(100) UNIQUE NOT NULL,
    tanggal_terbit DATE NOT NULL DEFAULT CURRENT_DATE,
    konten_final TEXT NOT NULL,
    konten_html TEXT,
    format_surat JSONB DEFAULT '{}'::jsonb,
    penandatangan_jabatan VARCHAR(150),
    penandatangan_nama VARCHAR(150),
    penandatangan_nip VARCHAR(50),
    tte_aktif BOOLEAN DEFAULT FALSE,
    pdf_storage_path TEXT,
    status_draft BOOLEAN DEFAULT FALSE,
    diterbitkan_oleh UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. TABEL KODE_PENGAMBILAN
CREATE TABLE IF NOT EXISTS kode_pengambilan (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    surat_terbit_id UUID UNIQUE NOT NULL REFERENCES surat_terbit(id) ON DELETE CASCADE,
    kode_unik VARCHAR(30) UNIQUE NOT NULL,
    qr_payload TEXT NOT NULL,
    status_pengambilan VARCHAR(20) NOT NULL DEFAULT 'belum_diambil' CHECK (status_pengambilan IN ('belum_diambil', 'sudah_diambil', 'kadaluarsa')),
    waktu_diambil TIMESTAMP WITH TIME ZONE,
    petugas_validasi_id UUID REFERENCES users(id),
    nama_petugas_validasi VARCHAR(150),
    nama_pengambil VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kode_unik ON kode_pengambilan(kode_unik);

-- ==============================================================================
-- D. TABEL PORTAL INFORMASI DESA & PUBLIK
-- ==============================================================================

CREATE TABLE IF NOT EXISTS profil_desa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama_desa VARCHAR(100) NOT NULL DEFAULT 'Desa Tembarak',
    kecamatan VARCHAR(100) NOT NULL DEFAULT 'Kecamatan Kertosono',
    kabupaten VARCHAR(100) NOT NULL DEFAULT 'Kabupaten Nganjuk',
    provinsi VARCHAR(100) NOT NULL DEFAULT 'Jawa Timur',
    kode_pos VARCHAR(10) DEFAULT '64315',
    tagline TEXT DEFAULT 'Pelayanan Mudah, Informasi Terbuka, Desa Tembarak Terhubung',
    sejarah TEXT,
    visi TEXT,
    misi JSONB DEFAULT '[]'::jsonb,
    sambutan_kades TEXT,
    nama_kades VARCHAR(100) DEFAULT 'Johan Harmoko',
    foto_kades_url TEXT,
    logo_url TEXT DEFAULT 'assets/img/logo-pemkab-nganjuk.png',
    video_profil_url TEXT DEFAULT 'https://www.youtube.com/embed/QKRMfvjttvw',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS perangkat_desa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(150) NOT NULL,
    jabatan VARCHAR(100) NOT NULL,
    nip VARCHAR(50),
    foto_url TEXT,
    nomor_telepon VARCHAR(30),
    urutan INT DEFAULT 1,
    status_aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. TABEL BERITA
CREATE TABLE IF NOT EXISTS berita (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE,
    ringkasan TEXT,
    konten TEXT NOT NULL,
    kategori VARCHAR(50) DEFAULT 'Umum',
    gambar_url TEXT,
    penulis VARCHAR(100) DEFAULT 'Admin Desa',
    tanggal DATE DEFAULT CURRENT_DATE,
    dilihat INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. TABEL PENGUMUMAN
CREATE TABLE IF NOT EXISTS pengumuman (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    konten TEXT NOT NULL,
    tanggal DATE DEFAULT CURRENT_DATE,
    tanggal_berakhir DATE,
    prioritas VARCHAR(20) DEFAULT 'normal' CHECK (prioritas IN ('normal', 'penting', 'mendesak')),
    status_aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agenda (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    tanggal DATE NOT NULL,
    jam_mulai TIME DEFAULT '08:00',
    jam_selesai TIME DEFAULT '12:00',
    lokasi VARCHAR(200) NOT NULL,
    penanggung_jawab VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS statistik_desa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tahun INT DEFAULT 2026,
    total_penduduk INT DEFAULT 4280,
    jumlah_kk INT DEFAULT 1280,
    laki_laki INT DEFAULT 2118,
    perempuan INT DEFAULT 2162,
    rt_count INT DEFAULT 25,
    rw_count INT DEFAULT 10,
    data_pekerjaan JSONB DEFAULT '[]'::jsonb,
    data_pendidikan JSONB DEFAULT '[]'::jsonb,
    data_dusun JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kontak_desa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alamat TEXT DEFAULT 'Jl. Imam Bonjol, Desa Tembarak, Kec. Kertosono, Kab. Nganjuk 64315',
    email VARCHAR(100) DEFAULT 'pelayanan@tembarak.desa.id',
    telepon VARCHAR(30) DEFAULT '(0358) 551234',
    whatsapp VARCHAR(30) DEFAULT '6285871668132',
    jam_operasional TEXT DEFAULT 'Senin - Jumat: 08.00 - 15.30 WIB',
    maps_embed TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================================================================
-- E. HELPER FUNCTION & ROW LEVEL SECURITY (RLS)
-- ==============================================================================

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin' AND status_aktif = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE penduduk ENABLE ROW LEVEL SECURITY;
ALTER TABLE jenis_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE persyaratan_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE pengajuan_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE dokumen_pengajuan ENABLE ROW LEVEL SECURITY;
ALTER TABLE riwayat_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE surat_terbit ENABLE ROW LEVEL SECURITY;
ALTER TABLE kode_pengambilan ENABLE ROW LEVEL SECURITY;
ALTER TABLE profil_desa ENABLE ROW LEVEL SECURITY;
ALTER TABLE perangkat_desa ENABLE ROW LEVEL SECURITY;
ALTER TABLE berita ENABLE ROW LEVEL SECURITY;
ALTER TABLE pengumuman ENABLE ROW LEVEL SECURITY;
ALTER TABLE agenda ENABLE ROW LEVEL SECURITY;
ALTER TABLE statistik_desa ENABLE ROW LEVEL SECURITY;
ALTER TABLE kontak_desa ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Informasi Publik & Katalog Layanan)
CREATE POLICY "Public Read Profil" ON profil_desa FOR SELECT USING (true);
CREATE POLICY "Public Read Perangkat" ON perangkat_desa FOR SELECT USING (status_aktif = true);
CREATE POLICY "Public Read Berita" ON berita FOR SELECT USING (true);
CREATE POLICY "Public Read Pengumuman" ON pengumuman FOR SELECT USING (status_aktif = true);
CREATE POLICY "Public Read Agenda" ON agenda FOR SELECT USING (true);
CREATE POLICY "Public Read Statistik" ON statistik_desa FOR SELECT USING (true);
CREATE POLICY "Public Read Kontak" ON kontak_desa FOR SELECT USING (true);
CREATE POLICY "Public Read Jenis Surat" ON jenis_surat FOR SELECT USING (status_aktif = true OR is_admin());
CREATE POLICY "Public Read Persyaratan" ON persyaratan_surat FOR SELECT USING (true);

-- Users & Penduduk Policies
CREATE POLICY "Users Read Own" ON users FOR SELECT USING (auth.uid() = id OR is_admin());
CREATE POLICY "Users Insert Own" ON users FOR INSERT WITH CHECK (auth.uid() = id OR is_admin());
CREATE POLICY "Users Update Own" ON users FOR UPDATE USING (auth.uid() = id OR is_admin());
CREATE POLICY "Admin Delete Users" ON users FOR DELETE USING (is_admin());

CREATE POLICY "Penduduk Read Own" ON penduduk FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "Penduduk Insert Own" ON penduduk FOR INSERT WITH CHECK (user_id = auth.uid() OR is_admin());
CREATE POLICY "Penduduk Update Own" ON penduduk FOR UPDATE USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "Admin Delete Penduduk" ON penduduk FOR DELETE USING (is_admin());

-- Pengajuan, Dokumen, Riwayat, Surat Terbit, Kode Pengambilan (Strict Citizen Isolation)
CREATE POLICY "Pengajuan Read Own" ON pengajuan_surat FOR SELECT USING (
    is_admin() OR penduduk_id IN (SELECT id FROM penduduk WHERE user_id = auth.uid())
);
CREATE POLICY "Pengajuan Insert Own" ON pengajuan_surat FOR INSERT WITH CHECK (
    penduduk_id IN (SELECT id FROM penduduk WHERE user_id = auth.uid()) OR is_admin()
);
CREATE POLICY "Pengajuan Update Own or Admin" ON pengajuan_surat FOR UPDATE USING (
    is_admin() OR (
        status = 'Perlu Revisi' AND penduduk_id IN (SELECT id FROM penduduk WHERE user_id = auth.uid())
    )
);

CREATE POLICY "Dokumen Read Own" ON dokumen_pengajuan FOR SELECT USING (
    is_admin() OR pengajuan_id IN (
        SELECT ps.id FROM pengajuan_surat ps JOIN penduduk p ON ps.penduduk_id = p.id WHERE p.user_id = auth.uid()
    )
);
CREATE POLICY "Dokumen Insert Own" ON dokumen_pengajuan FOR INSERT WITH CHECK (
    is_admin() OR pengajuan_id IN (
        SELECT ps.id FROM pengajuan_surat ps JOIN penduduk p ON ps.penduduk_id = p.id WHERE p.user_id = auth.uid()
    )
);

CREATE POLICY "Riwayat Read Own" ON riwayat_status FOR SELECT USING (
    is_admin() OR pengajuan_id IN (
        SELECT ps.id FROM pengajuan_surat ps JOIN penduduk p ON ps.penduduk_id = p.id WHERE p.user_id = auth.uid()
    )
);
CREATE POLICY "Riwayat Insert Auth" ON riwayat_status FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Surat Terbit Read Own" ON surat_terbit FOR SELECT USING (
    is_admin() OR pengajuan_id IN (
        SELECT ps.id FROM pengajuan_surat ps JOIN penduduk p ON ps.penduduk_id = p.id WHERE p.user_id = auth.uid()
    )
);

CREATE POLICY "Kode Pengambilan Read Own" ON kode_pengambilan FOR SELECT USING (
    is_admin() OR surat_terbit_id IN (
        SELECT st.id FROM surat_terbit st
        JOIN pengajuan_surat ps ON st.pengajuan_id = ps.id
        JOIN penduduk p ON ps.penduduk_id = p.id
        WHERE p.user_id = auth.uid()
    )
);

-- Admin Full Access Policies
CREATE POLICY "Admin Full Jenis Surat" ON jenis_surat FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Persyaratan" ON persyaratan_surat FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Template" ON template_surat FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Surat Terbit" ON surat_terbit FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Kode Pengambilan" ON kode_pengambilan FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Profil" ON profil_desa FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Perangkat" ON perangkat_desa FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Berita" ON berita FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Pengumuman" ON pengumuman FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Agenda" ON agenda FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Statistik" ON statistik_desa FOR ALL USING (is_admin());
CREATE POLICY "Admin Full Kontak" ON kontak_desa FOR ALL USING (is_admin());

-- ==============================================================================
-- F. SUPABASE STORAGE PRIVATE BUCKETS (Jalankan di SQL Editor Supabase)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('dokumen-warga', 'dokumen-warga', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('surat-terbit', 'surat-terbit', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Warga Upload Own Docs" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'dokumen-warga' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Warga & Admin Read Docs" ON storage.objects FOR SELECT TO authenticated
USING (
    bucket_id IN ('dokumen-warga', 'surat-terbit')
    AND ((storage.foldername(name))[1] = auth.uid()::text OR is_admin())
);

CREATE POLICY "Admin Manage Surat Terbit Storage" ON storage.objects FOR ALL TO authenticated
USING (bucket_id = 'surat-terbit' AND is_admin());
