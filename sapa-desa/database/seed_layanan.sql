-- ==============================================================================
-- SAPA DESA - SEED MASTER LAYANAN SURAT, PERSYARATAN & TEMPLATE (IDEMPOTENT)
-- Jalankan sekali di Supabase -> SQL Editor agar pengajuan surat langsung aktif
-- ==============================================================================

INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000001', 'DOMISILI', 'Surat Keterangan Domisili', 'Kependudukan', 'Surat keterangan resmi tempat tinggal bagi warga yang berdomisili di wilayah Desa Tembarak.', '["Warga mengisi formulir pengajuan dan mengunggah dokumen persyaratan.","Petugas administrasi memverifikasi kelengkapan berkas dan data kependudukan.","Sekretaris/Petugas memproses penomoran dan menerbitkan surat.","Surat dapat diunduh sebagai PDF (nonfisik) atau diambil di kantor desa dengan kode unik (fisik)."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'home', FALSE, '[{"name":"alamat_domisili","label":"Alamat Domisili Saat Ini","type":"textarea","required":true,"placeholder":"Tuliskan alamat lengkap RT/RW/Dusun"},{"name":"lama_tinggal","label":"Lama Tinggal (Tahun)","type":"number","required":true,"placeholder":"Contoh: 3"},{"name":"status_tinggal","label":"Status Tempat Tinggal","type":"select","required":true,"options":["Milik Sendiri","Kontrak / Sewa","Menumpang Keluarga"]},{"name":"keperluan","label":"Keperluan Pengajuan","type":"text","required":true,"placeholder":"Contoh: Pembukaan rekening bank / melamar pekerjaan"}]'::jsonb, 1, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000002', 'SKU', 'Surat Keterangan Usaha', 'Perizinan & Usaha', 'Surat keterangan legalitas usaha mikro/kecil/menengah bagi warga untuk pengajuan KUR, perizinan, atau bantuan UMKM.', '["Warga melengkapi data usaha dan mengunggah dokumen pendukung.","Petugas memverifikasi kebenaran lokasi dan jenis usaha.","Surat diproses, diberi nomor register, dan diterbitkan."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'store', FALSE, '[{"name":"nama_usaha","label":"Nama Usaha / Toko","type":"text","required":true,"placeholder":"Contoh: Warung Sembako Barokah"},{"name":"bidang_usaha","label":"Bidang Usaha","type":"select","required":true,"options":["Perdagangan / Sembako","Kuliner / Makanan","Jasa","Pertanian / Peternakan","Kerajinan / Industri Rumah Tangga"]},{"name":"alamat_usaha","label":"Alamat Lokasi Usaha","type":"textarea","required":true,"placeholder":"Alamat lengkap lokasi usaha"},{"name":"tahun_berdiri","label":"Tahun Mulai Usaha","type":"number","required":true,"placeholder":"Contoh: 2021"},{"name":"keperluan","label":"Keperluan Surat","type":"text","required":true,"placeholder":"Contoh: Pengajuan KUR BRI"}]'::jsonb, 2, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000003', 'SKTM', 'Surat Keterangan Tidak Mampu', 'Sosial & Pendidikan', 'Surat keterangan kondisi ekonomi keluarga untuk pengajuan beasiswa pendidikan, keringanan biaya kesehatan, atau bantuan sosial.', '["Warga mengisi formulir kondisi ekonomi dan mengunggah bukti pendukung.","Petugas memverifikasi data dan melakukan pengecekan.","Pengajuan melewati tahap persetujuan pejabat berwenang sebelum diterbitkan."]'::jsonb, '1 - 2 Hari Kerja', 'Gratis (Rp 0)', 'heart-handshake', TRUE, '[{"name":"jumlah_tanggungan","label":"Jumlah Tanggungan Keluarga","type":"number","required":true,"placeholder":"Contoh: 4"},{"name":"penghasilan_bulanan","label":"Estimasi Penghasilan Per Bulan","type":"select","required":true,"options":["< Rp 1.000.000","Rp 1.000.000 - Rp 2.000.000","Rp 2.000.000 - Rp 3.000.000"]},{"name":"kategori_keperluan","label":"Kategori Keperluan","type":"radio","required":true,"options":["Pendidikan / Beasiswa","Kesehatan / Rumah Sakit","Bantuan Sosial"]},{"name":"keperluan","label":"Rincian Keperluan","type":"textarea","required":true,"placeholder":"Jelaskan instansi tujuan dan keperluan surat"}]'::jsonb, 3, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000004', 'SKCK', 'Surat Pengantar SKCK', 'Kependudukan & Hukum', 'Surat pengantar resmi pemerintah desa untuk pembuatan SKCK di Polsek atau Polres.', '["Warga mengisi formulir identitas dan mengunggah KTP/KK.","Petugas memverifikasi catatan kependudukan warga.","Surat pengantar diterbitkan dan siap diunduh atau diambil."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'shield-check', FALSE, '[{"name":"tujuan_polsek","label":"Instansi Kepolisian Tujuan","type":"text","required":true,"placeholder":"Contoh: Polsek Kertosono / Polres Nganjuk"},{"name":"keperluan","label":"Keperluan Pembuatan SKCK","type":"select","required":true,"options":["Melamar Pekerjaan","Pendaftaran CPNS / PPPK","Pendaftaran Pendidikan / Kuliah","Pencalonan Perangkat / Organisasi"]},{"name":"catatan_tambahan","label":"Keterangan Tambahan","type":"textarea","required":false,"placeholder":"Opsional"}]'::jsonb, 4, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000005', 'KELAHIRAN', 'Surat Keterangan Kelahiran', 'Kependudukan', 'Surat keterangan kelahiran dari desa sebagai syarat pengurusan Akta Kelahiran di Dukcapil.', '["Orang tua/wali mengisi data bayi dan orang tua serta mengunggah surat keterangan lahir dari bidan/RS.","Petugas memverifikasi data kelahiran.","Surat diterbitkan untuk pengurusan Akta Kelahiran."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'baby', FALSE, '[{"name":"nama_bayi","label":"Nama Lengkap Bayi","type":"text","required":true,"placeholder":"Nama lengkap anak"},{"name":"jenis_kelamin_bayi","label":"Jenis Kelamin Bayi","type":"radio","required":true,"options":["Laki-laki","Perempuan"]},{"name":"tanggal_lahir_bayi","label":"Tanggal Lahir Bayi","type":"date","required":true},{"name":"tempat_lahir_bayi","label":"Tempat Lahir (RS / Bidan / Rumah)","type":"text","required":true,"placeholder":"Contoh: Puskesmas / RSUD Kertosono"},{"name":"nama_ayah","label":"Nama Ayah Kandung","type":"text","required":true},{"name":"nama_ibu","label":"Nama Ibu Kandung","type":"text","required":true}]'::jsonb, 5, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000006', 'KEMATIAN', 'Surat Keterangan Kematian', 'Kependudukan', 'Surat keterangan kematian resmi dari pemerintah desa untuk pengurusan Akta Kematian dan administrasi ahli waris.', '["Keluarga/pelapor mengisi data almarhum/almarhumah dan mengunggah berkas pendukung.","Petugas memverifikasi data dan meminta persetujuan pejabat berwenang.","Surat keterangan kematian diterbitkan."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'file-minus', TRUE, '[{"name":"nama_almarhum","label":"Nama Lengkap Almarhum/Almarhumah","type":"text","required":true},{"name":"nik_almarhum","label":"NIK Almarhum/Almarhumah","type":"text","required":true,"placeholder":"16 digit NIK"},{"name":"tanggal_wafat","label":"Tanggal Meninggal Dunia","type":"date","required":true},{"name":"tempat_wafat","label":"Tempat Meninggal","type":"text","required":true,"placeholder":"Contoh: Rumah Duka / RSUD"},{"name":"penyebab_wafat","label":"Sebab Kematian","type":"text","required":true,"placeholder":"Contoh: Sakit / Usia Lanjut"},{"name":"hubungan_pelapor","label":"Hubungan Pelapor dengan Almarhum","type":"select","required":true,"options":["Anak","Suami / Istri","Orang Tua","Saudara Kandung","Lainnya"]}]'::jsonb, 6, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000007', 'NIKAH', 'Surat Pengantar Nikah (N1 - N4)', 'Kependudukan & Hukum', 'Surat pengantar resmi dari desa (Model N1-N4) sebagai syarat pendaftaran pernikahan di KUA atau Catatan Sipil.', '["Calon pengantin mengisi data diri dan data calon pasangan serta mengunggah KTP, KK, dan pengantar RT/RW.","Petugas memverifikasi status perkawinan warga di data kependudukan.","Kepala Desa/Sekretaris menandatangani surat pengantar nikah untuk dibawa ke KUA."]'::jsonb, '1 - 2 Hari Kerja', 'Gratis (Rp 0)', 'heart', TRUE, '[{"name":"status_perkawinan_pemohon","label":"Status Perkawinan Saat Ini","type":"select","required":true,"options":["Jejaka / Perawan","Duda / Janda Cerai Hidup","Duda / Janda Cerai Mati"]},{"name":"nama_calon","label":"Nama Lengkap Calon Pasangan","type":"text","required":true},{"name":"nik_calon","label":"NIK Calon Pasangan","type":"text","required":true,"placeholder":"16 digit NIK"},{"name":"alamat_calon","label":"Alamat Calon Pasangan","type":"textarea","required":true},{"name":"rencana_tanggal_nikah","label":"Rencana Tanggal Akad / Nikah","type":"date","required":true},{"name":"kua_tujuan","label":"KUA / Catatan Sipil Tujuan","type":"text","required":true,"placeholder":"Contoh: KUA Kecamatan Kertosono"}]'::jsonb, 7, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000008', 'PINDAH', 'Surat Keterangan Pindah Domisili', 'Kependudukan', 'Surat pengantar pindah keluar wilayah desa (antar kecamatan/kabupaten/provinsi) untuk pengurusan SKPWNI di Dukcapil.', '["Pemohon mengisi alamat tujuan pindah dan daftar anggota keluarga yang ikut pindah.","Petugas memverifikasi KK dan KTP pemohon serta mengecek tunggakan administrasi desa.","Surat pengantar pindah diterbitkan untuk proses di Kecamatan dan Dukcapil."]'::jsonb, '1 - 2 Hari Kerja', 'Gratis (Rp 0)', 'truck', TRUE, '[{"name":"jenis_kepindahan","label":"Jenis Kepindahan","type":"select","required":true,"options":["Pindah Sendiri","Pindah Bersama Sebagian Anggota Keluarga","Pindah Seluruh Anggota Keluarga"]},{"name":"alamat_tujuan","label":"Alamat Lengkap Tujuan Pindah","type":"textarea","required":true,"placeholder":"Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten/Kota, Provinsi"},{"name":"jumlah_pengikut","label":"Jumlah Anggota Keluarga yang Ikut Pindah","type":"number","required":true,"placeholder":"Contoh: 2"},{"name":"alasan_pindah","label":"Alasan Pindah","type":"select","required":true,"options":["Pekerjaan","Pendidikan","Mengikuti Pasangan / Keluarga","Perumahan","Lainnya"]},{"name":"keperluan","label":"Keterangan Tambahan","type":"text","required":true,"placeholder":"Pengurusan Surat Pindah Dukcapil"}]'::jsonb, 8, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000009', 'BELUM_NIKAH', 'Surat Keterangan Belum Menikah', 'Kependudukan & Hukum', 'Surat keterangan status belum pernah menikah yang dibutuhkan untuk melamar pekerjaan (BUMN/CPNS/TNI/Polri), beasiswa, atau nikah.', '["Pemohon mengisi formulir dan mengunggah KTP, KK, serta pengantar RT/RW.","Petugas memeriksa kesesuaian status perkawinan pada data kependudukan.","Surat keterangan diterbitkan dan dapat diunduh atau diambil di balai desa."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'user-check', FALSE, '[{"name":"status_diri","label":"Status Saat Ini","type":"radio","required":true,"options":["Belum Pernah Menikah","Duda / Janda (Belum Menikah Lagi)"]},{"name":"keperluan","label":"Keperluan Pengajuan","type":"text","required":true,"placeholder":"Contoh: Persyaratan seleksi CPNS / Melamar pekerjaan"},{"name":"instansi_tujuan","label":"Instansi / Lembaga Tujuan","type":"text","required":true,"placeholder":"Contoh: PT Pertamina / Kementerian"}]'::jsonb, 9, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000010', 'PENGHASILAN', 'Surat Keterangan Penghasilan Orang Tua', 'Sosial & Pendidikan', 'Surat keterangan resmi besaran rata-rata penghasilan orang tua/wali per bulan untuk keperluan UKT kuliah, KIP-Kuliah, atau beasiswa.', '["Warga mengisi data pekerjaan dan estimasi penghasilan orang tua beserta jumlah tanggungan.","Petugas memverifikasi slip gaji/pernyataan penghasilan dan pengantar RT/RW.","Surat diterbitkan untuk dilampirkan pada berkas pendidikan atau beasiswa."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'wallet', FALSE, '[{"name":"nama_orang_tua","label":"Nama Lengkap Orang Tua / Wali","type":"text","required":true},{"name":"pekerjaan_orang_tua","label":"Pekerjaan Orang Tua","type":"text","required":true,"placeholder":"Contoh: Petani / Pedagang / Karyawan Swasta"},{"name":"penghasilan_per_bulan","label":"Rata-rata Penghasilan Per Bulan (Rp)","type":"text","required":true,"placeholder":"Contoh: Rp 1.800.000"},{"name":"jumlah_tanggungan","label":"Jumlah Tanggungan Anak","type":"number","required":true,"placeholder":"Contoh: 3"},{"name":"nama_anak","label":"Nama Mahasiswa / Siswa Pemohon","type":"text","required":true},{"name":"keperluan","label":"Keperluan Surat","type":"text","required":true,"placeholder":"Contoh: Penetapan UKT Perguruan Tinggi Negeri"}]'::jsonb, 10, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000011', 'KEHILANGAN', 'Surat Pengantar Kehilangan', 'Kependudukan & Hukum', 'Surat pengantar dari pemerintah desa sebagai syarat pelaporan kehilangan dokumen/barang penting ke pihak Kepolisian.', '["Warga mengisi rincian barang/dokumen yang hilang beserta kronologi singkat.","Petugas memverifikasi identitas pelapor dan mencocokkan dengan data KK/KTP.","Surat pengantar diterbitkan untuk dibawa ke Polsek/Polres."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'search-x', FALSE, '[{"name":"barang_hilang","label":"Jenis Dokumen / Barang yang Hilang","type":"text","required":true,"placeholder":"Contoh: KTP Asli / Kartu ATM / STNK Motor"},{"name":"lokasi_hilang","label":"Perkiraan Lokasi Hilang","type":"text","required":true,"placeholder":"Contoh: Sekitar Pasar Kertosono / Jl. Imam Bonjol"},{"name":"tanggal_hilang","label":"Perkiraan Tanggal Hilang","type":"date","required":true},{"name":"kronologi","label":"Kronologi Singkat Kejadian","type":"textarea","required":true,"placeholder":"Jelaskan secara singkat bagaimana dokumen/barang hilang"}]'::jsonb, 11, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000012', 'KTP_KK', 'Surat Pengantar Pembuatan KTP / KK', 'Kependudukan', 'Surat pengantar resmi desa untuk perekaman e-KTP baru, perpanjangan, penggantian rusak/hilang, atau pembaruan Kartu Keluarga.', '["Warga memilih jenis permohonan (e-KTP Baru / Penggantian / Pembaruan KK).","Petugas memverifikasi berkas pengantar RT/RW dan dokumen keluarga.","Surat pengantar diterbitkan untuk pengurusan di Kecamatan atau Dukcapil."]'::jsonb, '1 Hari Kerja', 'Gratis (Rp 0)', 'id-card', FALSE, '[{"name":"jenis_permohonan","label":"Jenis Permohonan","type":"select","required":true,"options":["Perekaman e-KTP Baru","Penggantian e-KTP Rusak / Hilang","Pembuatan KK Baru (Pisah KK)","Perubahan Data / Penambahan Anggota KK"]},{"name":"alasan_pengajuan","label":"Alasan Pengajuan","type":"text","required":true,"placeholder":"Contoh: Baru berusia 17 tahun / Penambahan anggota keluarga"},{"name":"keperluan","label":"Tujuan Instansi","type":"text","required":true,"placeholder":"Contoh: Kecamatan Kertosono / Disdukcapil Nganjuk"}]'::jsonb, 12, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000013', 'IZIN_KERAMAIAN', 'Surat Pengantar Izin Keramaian', 'Perizinan & Usaha', 'Surat pengantar rekomendasi desa untuk kegiatan masyarakat (hajatan, pengajian akbar, pentas seni, atau turnamen olahraga) ke Polsek.', '["Penanggung jawab kegiatan mengisi detail acara, waktu, lokasi, dan perkiraan jumlah peserta.","Petugas memverifikasi persetujuan lingkungan RT/RW setempat.","Kepala Desa memberikan persetujuan rekomendasi kegiatan."]'::jsonb, '1 - 2 Hari Kerja', 'Gratis (Rp 0)', 'megaphone', TRUE, '[{"name":"nama_kegiatan","label":"Nama / Jenis Kegiatan","type":"text","required":true,"placeholder":"Contoh: Resepsi Pernikahan / Turnamen Voli Pemuda"},{"name":"tanggal_kegiatan","label":"Tanggal Pelaksanaan","type":"date","required":true},{"name":"waktu_kegiatan","label":"Waktu Pelaksanaan","type":"text","required":true,"placeholder":"Contoh: 08.00 - 22.00 WIB"},{"name":"lokasi_kegiatan","label":"Lokasi / Alamat Acara","type":"textarea","required":true},{"name":"perkiraan_peserta","label":"Perkiraan Jumlah Tamu / Peserta","type":"number","required":true,"placeholder":"Contoh: 250"}]'::jsonb, 13, TRUE) ON CONFLICT (kode_surat) DO NOTHING;
INSERT INTO jenis_surat (id, kode_surat, nama_surat, kategori, deskripsi, prosedur, estimasi_waktu, biaya, icon, butuh_persetujuan, form_fields, urutan, status_aktif) VALUES ('00000000-0000-4000-8001-000000000014', 'WARIS_TANAH', 'Surat Keterangan Ahli Waris / Tanah', 'Pertanahan & Hukum', 'Surat keterangan hubungan ahli waris atau riwayat kepemilikan/penguasaan tanah desa untuk keperluan balik nama sertifikat atau perbankan.', '["Pemohon mengisi data pewaris/objek tanah dan mengunggah bukti kepemilikan (SPPT PBB/Letter C) serta KTP/KK.","Petugas dan Kepala Dusun melakukan verifikasi data riwayat tanah/keluarga.","Kepala Desa menandatangani surat keterangan setelah melalui proses persetujuan."]'::jsonb, '2 - 3 Hari Kerja', 'Gratis (Rp 0)', 'landmark', TRUE, '[{"name":"jenis_keterangan","label":"Jenis Keterangan","type":"select","required":true,"options":["Surat Keterangan Ahli Waris","Surat Keterangan Riwayat Tanah / Sporadik","Surat Keterangan Tidak Sengketa"]},{"name":"nama_pewaris_pemilik","label":"Nama Pewaris / Pemilik Awal","type":"text","required":true},{"name":"lokasi_objek_tanah","label":"Lokasi / Blok / Persil Tanah","type":"textarea","required":true,"placeholder":"Alamat lokasi tanah, nomor persil/NOP PBB jika ada"},{"name":"luas_tanah","label":"Luas Tanah (m2)","type":"number","required":true,"placeholder":"Contoh: 350"},{"name":"keperluan","label":"Keperluan Pengajuan","type":"text","required":true,"placeholder":"Contoh: Balik nama sertifikat BPN / Pembagian waris"}]'::jsonb, 14, TRUE) ON CONFLICT (kode_surat) DO NOTHING;

INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000001', (SELECT id FROM jenis_surat WHERE kode_surat = 'DOMISILI' LIMIT 1), 'Scan / Foto KTP Pemohon', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Pastikan NIK dan foto terlihat jelas', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000002', (SELECT id FROM jenis_surat WHERE kode_surat = 'DOMISILI' LIMIT 1), 'Scan / Foto Kartu Keluarga (KK)', TRUE, 'pdf,jpg,jpeg,png', 2048, 'KK terbaru', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000003', (SELECT id FROM jenis_surat WHERE kode_surat = 'DOMISILI' LIMIT 1), 'Surat Pengantar RT/RW', FALSE, 'pdf,jpg,jpeg,png', 2048, 'Opsional jika sudah terdata', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000004', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKU' LIMIT 1), 'Scan / Foto KTP Pemohon', TRUE, 'pdf,jpg,jpeg,png', 2048, 'KTP yang masih berlaku', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000005', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKU' LIMIT 1), 'Scan / Foto Kartu Keluarga (KK)', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Kartu Keluarga', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000006', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKU' LIMIT 1), 'Foto Tempat Usaha / Produk', TRUE, 'jpg,jpeg,png', 3072, 'Foto tampak depan lokasi usaha', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000007', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKTM' LIMIT 1), 'Scan / Foto KTP & KK Keluarga', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Gabung atau unggah dokumen yang jelas', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000008', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKTM' LIMIT 1), 'Surat Pengantar RT/RW', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Ditandatangani Ketua RT/RW', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000009', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKTM' LIMIT 1), 'Foto Kondisi Rumah Tampak Depan', FALSE, 'jpg,jpeg,png', 3072, 'Untuk mempercepat verifikasi', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000010', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKCK' LIMIT 1), 'Scan / Foto KTP Pemohon', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000011', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKCK' LIMIT 1), 'Scan / Foto Kartu Keluarga (KK)', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000012', (SELECT id FROM jenis_surat WHERE kode_surat = 'KELAHIRAN' LIMIT 1), 'Surat Keterangan Lahir dari Bidan / RS', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000013', (SELECT id FROM jenis_surat WHERE kode_surat = 'KELAHIRAN' LIMIT 1), 'KTP Kedua Orang Tua & KK', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000014', (SELECT id FROM jenis_surat WHERE kode_surat = 'KEMATIAN' LIMIT 1), 'Surat Keterangan Kematian dari RS/Dokter (jika ada)', FALSE, 'pdf,jpg,jpeg,png', 2048, 'Jika wafat di fasilitas kesehatan', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000015', (SELECT id FROM jenis_surat WHERE kode_surat = 'KEMATIAN' LIMIT 1), 'KTP & KK Almarhum serta Pelapor', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000016', (SELECT id FROM jenis_surat WHERE kode_surat = 'NIKAH' LIMIT 1), 'Scan / Foto KTP & KK Calon Pengantin', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000017', (SELECT id FROM jenis_surat WHERE kode_surat = 'NIKAH' LIMIT 1), 'Surat Pengantar RT/RW', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000018', (SELECT id FROM jenis_surat WHERE kode_surat = 'NIKAH' LIMIT 1), 'Pas Foto 3x4 Latar Biru', TRUE, 'jpg,jpeg,png', 2048, 'Foto terbaru', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000019', (SELECT id FROM jenis_surat WHERE kode_surat = 'PINDAH' LIMIT 1), 'Scan / Foto KTP Pemohon', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000020', (SELECT id FROM jenis_surat WHERE kode_surat = 'PINDAH' LIMIT 1), 'Scan / Foto Kartu Keluarga (KK) Asli', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000021', (SELECT id FROM jenis_surat WHERE kode_surat = 'BELUM_NIKAH' LIMIT 1), 'Scan / Foto KTP & KK Pemohon', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000022', (SELECT id FROM jenis_surat WHERE kode_surat = 'BELUM_NIKAH' LIMIT 1), 'Surat Pengantar RT/RW', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000023', (SELECT id FROM jenis_surat WHERE kode_surat = 'PENGHASILAN' LIMIT 1), 'Scan / Foto KTP Orang Tua & KK', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000024', (SELECT id FROM jenis_surat WHERE kode_surat = 'PENGHASILAN' LIMIT 1), 'Slip Gaji / Surat Pernyataan Penghasilan', FALSE, 'pdf,jpg,jpeg,png', 2048, 'Jika bekerja di sektor formal', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000025', (SELECT id FROM jenis_surat WHERE kode_surat = 'KEHILANGAN' LIMIT 1), 'Scan / Foto KTP & KK Pelapor', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000026', (SELECT id FROM jenis_surat WHERE kode_surat = 'KEHILANGAN' LIMIT 1), 'Fotokopi / Bukti Dokumen yang Hilang (jika ada)', FALSE, 'pdf,jpg,jpeg,png', 2048, 'Opsional untuk mempermudah data', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000027', (SELECT id FROM jenis_surat WHERE kode_surat = 'KTP_KK' LIMIT 1), 'Scan / Foto Kartu Keluarga (KK)', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000028', (SELECT id FROM jenis_surat WHERE kode_surat = 'KTP_KK' LIMIT 1), 'Surat Pengantar RT/RW', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000029', (SELECT id FROM jenis_surat WHERE kode_surat = 'IZIN_KERAMAIAN' LIMIT 1), 'KTP Penanggung Jawab Kegiatan', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000030', (SELECT id FROM jenis_surat WHERE kode_surat = 'IZIN_KERAMAIAN' LIMIT 1), 'Surat Persetujuan Lingkungan / RT-RW', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000031', (SELECT id FROM jenis_surat WHERE kode_surat = 'WARIS_TANAH' LIMIT 1), 'KTP & KK Pemohon / Para Ahli Waris', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000032', (SELECT id FROM jenis_surat WHERE kode_surat = 'WARIS_TANAH' LIMIT 1), 'SPPT PBB Tahun Berjalan / Bukti Kepemilikan', TRUE, 'pdf,jpg,jpeg,png', 3072, 'Wajib', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO persyaratan_surat (id, jenis_surat_id, nama_dokumen, wajib, format_diizinkan, maks_ukuran_kb, keterangan, urutan) VALUES ('00000000-0000-4000-8002-000000000033', (SELECT id FROM jenis_surat WHERE kode_surat = 'WARIS_TANAH' LIMIT 1), 'Surat Pengantar RT/RW / Kepala Dusun', TRUE, 'pdf,jpg,jpeg,png', 2048, 'Wajib', 3) ON CONFLICT (id) DO NOTHING;

INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000001', (SELECT id FROM jenis_surat WHERE kode_surat = 'DOMISILI' LIMIT 1), 'Template Resmi Surat Keterangan Domisili', '470', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
No. KK : {{no_kk}}
Tempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}
Jenis Kelamin : {{jenis_kelamin}}
Pekerjaan : {{pekerjaan}}
Alamat Domisili : {{alamat_domisili}}
Lama Tinggal : {{lama_tinggal}} Tahun ({{status_tinggal}})

Orang tersebut di atas adalah benar-benar penduduk yang berdomisili di wilayah Desa Tembarak. Surat keterangan ini diberikan untuk keperluan: {{keperluan}}.

Demikian surat keterangan domisili ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000002', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKU' LIMIT 1), 'Template Resmi Surat Keterangan Usaha (SKU)', '503', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
Tempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}
Pekerjaan : {{pekerjaan}}
Alamat : {{alamat}}

Adalah benar warga Desa Tembarak yang memiliki dan menjalankan usaha dengan rincian sebagai berikut:
Nama Usaha : {{nama_usaha}}
Bidang Usaha : {{bidang_usaha}}
Lokasi Usaha : {{alamat_usaha}}
Tahun Berdiri : {{tahun_berdiri}}

Surat keterangan usaha ini dibuat untuk keperluan: {{keperluan}}.

Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000003', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKTM' LIMIT 1), 'Template Resmi Surat Keterangan Tidak Mampu (SKTM)', '401', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
No. KK : {{no_kk}}
Tempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}
Alamat : {{alamat}}
Jumlah Tanggungan : {{jumlah_tanggungan}} Orang
Estimasi Penghasilan : {{penghasilan_bulanan}}

Berdasarkan data kependudukan dan verifikasi perangkat desa setempat, yang bersangkutan tergolong keluarga kurang mampu. Surat keterangan ini diterbitkan untuk keperluan {{kategori_keperluan}}: {{keperluan}}.

Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000004', (SELECT id FROM jenis_surat WHERE kode_surat = 'SKCK' LIMIT 1), 'Template Resmi Surat Pengantar SKCK', '331', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
Tempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}
Jenis Kelamin : {{jenis_kelamin}}
Pekerjaan : {{pekerjaan}}
Alamat : {{alamat}}

Sepanjang pengetahuan kami, yang bersangkutan berkelakuan baik, tidak pernah tersangkut perkara tindak pidana, dan merupakan warga Desa Tembarak. Surat pengantar ini ditujukan ke {{tujuan_polsek}} untuk keperluan: {{keperluan}}.

Demikian surat pengantar ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000005', (SELECT id FROM jenis_surat WHERE kode_surat = 'KELAHIRAN' LIMIT 1), 'Template Resmi Surat Keterangan Kelahiran', '472.11', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa telah lahir seorang anak:

Nama Bayi : {{nama_bayi}}
Jenis Kelamin : {{jenis_kelamin_bayi}}
Tanggal Lahir : {{tanggal_lahir_bayi}}
Tempat Lahir : {{tempat_lahir_bayi}}

Anak tersebut adalah buah hati dari pasangan orang tua:
Nama Ayah : {{nama_ayah}}
Nama Ibu : {{nama_ibu}}
Alamat : {{alamat}}

Demikian surat keterangan kelahiran ini dibuat sebagai pengantar resmi pengurusan Akta Kelahiran.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000006', (SELECT id FROM jenis_surat WHERE kode_surat = 'KEMATIAN' LIMIT 1), 'Template Resmi Surat Keterangan Kematian', '472.12', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa telah meninggal dunia:

Nama Lengkap : {{nama_almarhum}}
NIK : {{nik_almarhum}}
Tanggal Wafat : {{tanggal_wafat}}
Tempat Wafat : {{tempat_wafat}}
Sebab Kematian : {{penyebab_wafat}}
Nama Pelapor : {{nama_lengkap}} ({{hubungan_pelapor}})

Demikian surat keterangan kematian ini dibuat dengan sebenarnya untuk pengurusan administrasi kependudukan dan ahli waris.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000007', (SELECT id FROM jenis_surat WHERE kode_surat = 'NIKAH' LIMIT 1), 'Template Resmi Surat Pengantar Nikah (N1-N4)', '474.2', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
Tempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}
Alamat : {{alamat}}
Status Perkawinan : {{status_perkawinan_pemohon}}

Akan melangsungkan pernikahan dengan:
Nama Calon Pasangan : {{nama_calon}}
NIK Calon : {{nik_calon}}
Alamat Calon : {{alamat_calon}}
Rencana Tgl. Nikah : {{rencana_tanggal_nikah}}

Surat pengantar nikah ini ditujukan kepada {{kua_tujuan}} untuk diproses sesuai ketentuan yang berlaku.

Demikian surat pengantar ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000008', (SELECT id FROM jenis_surat WHERE kode_surat = 'PINDAH' LIMIT 1), 'Template Resmi Surat Keterangan Pindah Domisili', '475', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa warga kami:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
No. KK : {{no_kk}}
Alamat Asal : {{alamat}}

Bermaksud mengajukan perpindahan domisili dengan rincian sebagai berikut:
Jenis Kepindahan : {{jenis_kepindahan}}
Jumlah Pengikut : {{jumlah_pengikut}} Orang
Alamat Tujuan : {{alamat_tujuan}}
Alasan Pindah : {{alasan_pindah}}

Demikian surat keterangan pindah ini dibuat untuk pengurusan administrasi kependudukan di Dukcapil.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000009', (SELECT id FROM jenis_surat WHERE kode_surat = 'BELUM_NIKAH' LIMIT 1), 'Template Resmi Surat Keterangan Belum Menikah', '474.2', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
Tempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}
Jenis Kelamin : {{jenis_kelamin}}
Alamat : {{alamat}}

Sepanjang pengetahuan kami dan berdasarkan data kependudukan desa, yang bersangkutan berstatus {{status_diri}}. Surat ini dibuat untuk keperluan: {{keperluan}} di {{instansi_tujuan}}.

Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000010', (SELECT id FROM jenis_surat WHERE kode_surat = 'PENGHASILAN' LIMIT 1), 'Template Resmi Surat Keterangan Penghasilan Orang Tua', '401', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Orang Tua : {{nama_orang_tua}}
Pekerjaan : {{pekerjaan_orang_tua}}
Alamat : {{alamat}}
Jumlah Tanggungan : {{jumlah_tanggungan}} Anak
Penghasilan / Bulan : {{penghasilan_per_bulan}}

Adalah benar orang tua/wali dari mahasiswa/siswa:
Nama Anak : {{nama_anak}}

Surat keterangan penghasilan ini dibuat untuk keperluan: {{keperluan}}.

Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000011', (SELECT id FROM jenis_surat WHERE kode_surat = 'KEHILANGAN' LIMIT 1), 'Template Resmi Surat Pengantar Kehilangan', '331', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa warga kami:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
Alamat : {{alamat}}
Barang / Dokumen Hilang : {{barang_hilang}}
Tanggal Kehilangan : {{tanggal_hilang}}
Lokasi Kejadian : {{lokasi_hilang}}

Kronologi singkat kejadian: {{kronologi}}.

Demikian surat pengantar ini dibuat sebagai syarat resmi pelaporan kehilangan kepada pihak Kepolisian.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000012', (SELECT id FROM jenis_surat WHERE kode_surat = 'KTP_KK' LIMIT 1), 'Template Resmi Surat Pengantar KTP / KK', '471.1', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Lengkap : {{nama_lengkap}}
NIK : {{nik}}
No. KK : {{no_kk}}
Alamat : {{alamat}}
Jenis Permohonan : {{jenis_permohonan}}
Alasan Pengajuan : {{alasan_pengajuan}}

Surat pengantar ini ditujukan kepada {{keperluan}} untuk diproses sesuai peraturan yang berlaku.

Demikian surat pengantar ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000013', (SELECT id FROM jenis_surat WHERE kode_surat = 'IZIN_KERAMAIAN' LIMIT 1), 'Template Resmi Surat Pengantar Izin Keramaian', '300', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, memberikan rekomendasi pengantar izin keramaian kepada:

Penanggung Jawab : {{nama_lengkap}}
NIK : {{nik}}
Nama Kegiatan : {{nama_kegiatan}}
Tanggal Pelaksanaan : {{tanggal_kegiatan}}
Waktu Pelaksanaan : {{waktu_kegiatan}}
Lokasi Kegiatan : {{lokasi_kegiatan}}
Perkiraan Peserta : {{perkiraan_peserta}} Orang

Demikian surat pengantar ini dibuat untuk pengurusan izin keramaian di Kepolisian dengan tetap menjaga ketertiban umum.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO template_surat (id, jenis_surat_id, nama_template, kode_klasifikasi, konten_template, penandatangan_jabatan, penandatangan_nama, penandatangan_nip, status_aktif) VALUES ('00000000-0000-4000-8003-000000000014', (SELECT id FROM jenis_surat WHERE kode_surat = 'WARIS_TANAH' LIMIT 1), 'Template Resmi Surat Keterangan Ahli Waris / Tanah', '590', 'Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:

Nama Pemohon : {{nama_lengkap}}
NIK : {{nik}}
Jenis Keterangan : {{jenis_keterangan}}
Nama Pewaris / Pemilik : {{nama_pewaris_pemilik}}
Lokasi / Objek Tanah : {{lokasi_objek_tanah}}
Luas Tanah : {{luas_tanah}} m2

Surat keterangan ini diterbitkan untuk keperluan: {{keperluan}}.

Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', 'Kepala Desa Tembarak', 'Johan Harmoko', '', TRUE) ON CONFLICT (id) DO NOTHING;
