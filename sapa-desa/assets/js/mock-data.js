/**
 * SAPA DESA - Data Resmi & Basis Layanan Desa Tembarak (mock-data.js)
 */

const STATUS_SURAT = [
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
];

const INITIAL_MOCK_DATA = {
  profil_desa: {
    id: "profil-1",
    nama_desa: "Desa Tembarak",
    tagline: "Perpaduan Harmoni Tradisi & Modernitas — Sentra Pengrajin Tempe Kecamatan Kertosono.",
    kecamatan: "Kecamatan Kertosono",
    kabupaten: "Kabupaten Nganjuk",
    provinsi: "Jawa Timur",
    kode_pos: "64315",
    luas_wilayah: "111,47 Ha",
    jumlah_dusun: 4,
    ketinggian: "44 mdpl",
    batas_utara: "Desa Pelem",
    batas_selatan: "Desa Drenges",
    batas_timur: "Sungai Brantas",
    batas_barat: "Desa Kepuh",
    video_profil_url: "https://www.youtube.com/embed/QKRMfvjttvw",
    video_profil_watch_url: "https://www.youtube.com/watch?v=QKRMfvjttvw",
    video_profil_judul: "PROFIL DESA TEMBARAK - KECAMATAN KERTOSONO - KABUPATEN NGANJUK",
    video_profil_sumber: "BINA PEMDES KAB. NGANJUK",
    video_highlights: [
      "Luas wilayah 111,47 Hektar dengan 4.280 penduduk (25 RT / 10 RW)",
      "Sentra pengrajin tempe Kecamatan Kertosono (±40% penduduk) & industri keripik tempe",
      "Ekonomi ditopang pedagang, wirausaha, buruh tani, serta peternakan kambing & sapi",
      "Fasilitas lengkap: Taman Desa, Stadion & Kolam Renang Desa, Masjid & Gereja, Balai Desa & PKK",
      "Infrastruktur jalan paving, pengecoran jalan sawah, penerangan jalan umum (PJU), Polindes, Posyandu, TK, SD & 2 SMK"
    ],
    banner_url: "assets/img/hero-sawah.jpg",
    sejarah: "Desa Tembarak merupakan desa di wilayah Kecamatan Kertosono, Kabupaten Nganjuk, yang memancarkan harmoni antara tradisi dan modernitas. Memiliki luas wilayah 111,47 hektar dengan 25 RT dan 10 RW, Desa Tembarak dikenal luas sebagai sentra pengrajin tempe di Kecamatan Kertosono yang digeluti hampir 40% warganya, berkembang bersama industri olahan keripik tempe, perdagangan, wirausaha, pertanian, serta peternakan kambing dan sapi. Kehidupan sosial warga ditunjang fasilitas lengkap mulai dari Taman Desa, Stadion dan Kolam Renang Desa, sarana ibadah Masjid dan Gereja, Balai Desa dan PKK, Polindes/Posyandu, lembaga pendidikan TK/SD hingga 2 SMK, serta jejak cagar budaya Situs Candi Tembarak.",
    visi: "Terwujudnya Desa Tembarak yang Maju, Rukun, Mandiri, dan Sejahtera Melalui Kolaborasi, Semangat Gotong Royong, Penguatan Sentra Tempe/UMKM, serta Pelayanan Publik Digital.",
    misi: [
      "Menguatkan sentra pengrajin tempe, industri keripik tempe, serta pelaku perdagangan dan wirausaha lokal.",
      "Meningkatkan pembangunan infrastruktur jalan paving lingkungan, pengecoran jalan sawah, dan penerangan jalan umum (PJU).",
      "Mendorong ketahanan ekonomi melalui pertanian produktif dan peternakan kambing serta sapi.",
      "Memaksimalkan layanan kesehatan Polindes dan Posyandu balita–lansia serta pemberdayaan perempuan melalui PKK.",
      "Memelihara Taman Desa, Stadion dan Kolam Renang Desa, sarana pendidikan (TK, SD, 2 SMK), serta kerukunan umat beragama (Masjid & Gereja)."
    ],
    sambutan_kades: "Assalamu'alaikum Wr. Wb. Perkenalkan saya Johan Harmoko, Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk. Desa Tembarak memiliki luas 111,47 hektar dengan 4.280 penduduk yang terbagi dalam 25 RT dan 10 RW. Kami berharap seluruh warga Desa Tembarak senantiasa rukun bergotong royong membangun desa yang maju dan sejahtera, didukung akses informasi dan layanan administrasi digital melalui SAPA DESA.",
    nama_kades: "Johan Harmoko",
    foto_kades_url: "assets/img/kades-johan-harmoko.jpg",
    logo_url: "assets/img/logo-pemkab-nganjuk.png"
  },

  galeri_desa: [
    {
      id: "gal-1",
      judul: "Balai Desa Tembarak & Kegiatan PKK",
      kategori: "Pemerintahan & PKK",
      lokasi: "Balai Desa Tembarak, Kec. Kertosono",
      deskripsi: "Balai Desa menjadi pusat pelayanan administratif, sosial, budaya, dan koordinasi aktif gerakan pemberdayaan perempuan (PKK) Desa Tembarak.",
      gambar_url: "assets/img/tembarak-pkk.jpg"
    },
    {
      id: "gal-2",
      judul: "Sentra Produksi Tempe Pengrajin Tembarak",
      kategori: "Sentra Tempe & UMKM",
      lokasi: "Sentra Pengrajin Tempe Desa Tembarak",
      deskripsi: "Hampir 40% warga Tembarak berprofesi sebagai pengrajin tempe yang memadukan metode tradisional dan inovatif dari kedelai pilihan hingga fermentasi teliti.",
      gambar_url: "assets/img/sentra-tempe.jpg"
    },
    {
      id: "gal-3",
      judul: "Industri Olahan Keripik Tempe Khas Tembarak",
      kategori: "Sentra Tempe & UMKM",
      lokasi: "Unit UMKM Desa Tembarak",
      deskripsi: "Pengembangan olahan keripik tempe berkualitas tinggi bercita rasa khas sebagai produk unggulan UMKM Desa Tembarak.",
      gambar_url: "assets/img/keripik-tempe.jpg"
    },
    {
      id: "gal-4",
      judul: "Kawasan Sungai Brantas, Jalan Sawah & Peternakan",
      kategori: "Infrastruktur & Ternak",
      lokasi: "Wilayah RT 01 - 25 & Persawahan Tembarak",
      deskripsi: "Pembangunan paving jalan lingkungan, pengecoran jalan usaha tani/sawah, penerangan jalan umum (PJU), serta dukungan peternakan kambing dan sapi.",
      gambar_url: "assets/img/sungai-brantas.jpg"
    },
    {
      id: "gal-5",
      judul: "Taman Desa, Stadion & Kolam Renang Desa Tembarak",
      kategori: "Olahraga & Fasilitas",
      lokasi: "Kawasan Taman & Stadion Tembarak",
      deskripsi: "Sarana Taman Desa untuk berkumpul warga serta fasilitas olahraga Kolam Renang dan Stadion Desa bagi pembinaan kebugaran dan bakat atlet muda.",
      gambar_url: "assets/img/stadion-desa.jpg"
    },
    {
      id: "gal-6",
      judul: "Pendidikan (TK, SD, 2 SMK), Polindes & Kerukunan Warga",
      kategori: "Pendidikan & Kesehatan",
      lokasi: "Desa Tembarak, Kec. Kertosono",
      deskripsi: "Sarana pendidikan TK, SD, dan 2 SMK, layanan kesehatan Polindes dan Posyandu balita–lansia, serta harmoni tempat ibadah Masjid dan Gereja.",
      gambar_url: "assets/img/tembarak-tk.jpg"
    }
  ],

  potensi_desa: [
    {
      id: "pot-1",
      judul: "Sentra Pengrajin Tempe Tembarak",
      kategori: "UMKM & Sentra Tempe",
      ikon: "store",
      ringkasan: "Ciri khas utama Desa Tembarak sebagai pusat pengrajin tempe di wilayah Kertosono. Hampir 40% penduduk menekuni usaha tempe dengan metode tradisional dan inovatif berbahan kedelai pilihan.",
      indikator: "±40% Penduduk Pengrajin",
      lokasi: "Sentra Tempe Desa Tembarak",
      gambar_url: "assets/img/pembungkus-tempe.jpg"
    },
    {
      id: "pot-2",
      judul: "Industri Keripik Tempe Berkualitas",
      kategori: "UMKM & Sentra Tempe",
      ikon: "shopping-bag",
      ringkasan: "Industri keripik tempe Desa Tembarak berkembang pesat sebagai produk UMKM unggulan dengan cita rasa khas dan pengolahan higienis.",
      indikator: "Produk Olahan Unggulan",
      lokasi: "Sentra UMKM Desa Tembarak",
      gambar_url: "assets/img/keripik-tempe.jpg"
    },
    {
      id: "pot-3",
      judul: "Perdagangan, Wirausaha & Pertanian",
      kategori: "Ekonomi & Pertanian",
      ikon: "sprout",
      ringkasan: "Mayoritas warga berprofesi sebagai pedagang, wirausaha, dan buruh tani. Mobilitas usaha tani terus didukung pengecoran jalan sawah dan aliran sisi timur Sungai Brantas.",
      indikator: "Pedagang, Wirausaha & Tani",
      lokasi: "Koridor Niaga & Sawah Tembarak",
      gambar_url: "assets/img/hero-sawah.jpg"
    },
    {
      id: "pot-4",
      judul: "Peternakan Kambing dan Sapi",
      kategori: "Peternakan",
      ikon: "sun",
      ringkasan: "Sektor peternakan kambing dan sapi warga memberikan kontribusi penting bagi ketahanan ekonomi keluarga dan ketersediaan ternak lokal di Kertosono.",
      indikator: "Budidaya Kambing & Sapi",
      lokasi: "Lingkungan Ternak Desa Tembarak",
      gambar_url: "assets/img/peternakan-kambing.jpg"
    },
    {
      id: "pot-5",
      judul: "Stadion Desa & Kolam Renang",
      kategori: "Olahraga & Fasilitas",
      ikon: "award",
      ringkasan: "Fasilitas Stadion Desa dan Kolam Renang menjadi pusat kebugaran, semangat kompetisi olahraga masyarakat, sekaligus wadah pengembangan bakat atlet desa.",
      indikator: "Stadion & Kolam Renang",
      lokasi: "Kompleks Olahraga Tembarak",
      gambar_url: "assets/img/stadion-desa.jpg"
    },
    {
      id: "pot-6",
      judul: "Taman Desa, Masjid & Gereja",
      kategori: "Olahraga & Fasilitas",
      ikon: "landmark",
      ringkasan: "Taman Desa menjadi ruang berkumpul yang indah dan nyaman bagi warga, dilengkapi Masjid dan Gereja yang mencerminkan harmoni kehidupan keagamaan serta situs Candi Tembarak.",
      indikator: "Ruang Publik & Kerukunan",
      lokasi: "Pusat Desa & Barat Daya Tembarak",
      gambar_url: "assets/img/taman-nganjuk.jpg"
    },
    {
      id: "pot-7",
      judul: "Pendidikan Lengkap: TK, SD & 2 SMK",
      kategori: "Pendidikan & Kesehatan",
      ikon: "book-open",
      ringkasan: "Desa Tembarak memperhatikan mutu sumber daya manusia dengan tersedianya fasilitas pendidikan berjenjang mulai dari TK, SD, hingga dua Sekolah Menengah Kejuruan (SMK).",
      indikator: "TK, SD & 2 SMK",
      lokasi: "Kawasan Pendidikan Tembarak",
      gambar_url: "assets/img/tembarak-tk.jpg"
    },
    {
      id: "pot-8",
      judul: "Polindes, Posyandu, PKK & Infrastruktur",
      kategori: "Pendidikan & Kesehatan",
      ikon: "heart",
      ringkasan: "Didukung Polindes (Puskesmas Pembantu) dan Posyandu aktif bagi balita–lansia, koordinasi PKK di Balai Desa, serta jalan paving, pengecoran jalan sawah, dan PJU.",
      indikator: "Polindes, Posyandu & PJU",
      lokasi: "25 RT / 10 RW Desa Tembarak",
      gambar_url: "assets/img/posyandu-desa.jpg"
    }
  ],

  kontak_desa: {
    id: "kontak-1",
    alamat: "Jl. Imam Bonjol, Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Jawa Timur 64315",
    email: "pelayanan@tembarak.desa.id",
    telepon: "(0358) 551234",
    whatsapp: "6285871668132",
    jam_operasional: "Senin - Jumat: 08.00 - 15.30 WIB",
    maps_embed: "https://maps.google.com/maps?q=Desa+Tembarak,+Kertosono,+Nganjuk,+Jawa+Timur&t=&z=15&ie=UTF8&iwloc=&output=embed"
  },

  perangkat_desa: [
    { id: "p-1", nama: "Johan Harmoko", jabatan: "Kepala Desa", nip: "SK Bupati Nganjuk", nomor_telepon: "081234567801", urutan: 1, status_aktif: true, foto_url: "assets/img/kades-johan-harmoko.jpg" },
    { id: "p-2", nama: "Siti Aminah, S.AP", jabatan: "Sekretaris Desa", nip: "19820415 200801 2 011", nomor_telepon: "081234567802", urutan: 2, status_aktif: true, foto_url: "" },
    { id: "p-3", nama: "Rina Anggraini, S.Kom", jabatan: "Kasi Pelayanan", nip: "19920311 201604 2 003", nomor_telepon: "081234567803", urutan: 3, status_aktif: true, foto_url: "" },
    { id: "p-4", nama: "Budi Santoso, S.E", jabatan: "Kaur Keuangan", nip: "19850920 201102 1 007", nomor_telepon: "081234567804", urutan: 4, status_aktif: true, foto_url: "" },
    { id: "p-5", nama: "Hendra Wijaya, S.Sos", jabatan: "Kasi Pemerintahan", nip: "19871104 201403 1 002", nomor_telepon: "081234567805", urutan: 5, status_aktif: true, foto_url: "" },
    { id: "p-6", nama: "Nurul Hidayah, S.Pd", jabatan: "Kasi Kesejahteraan", nip: "19900618 201701 2 009", nomor_telepon: "081234567806", urutan: 6, status_aktif: true, foto_url: "" },
    { id: "p-7", nama: "Agus Pratama", jabatan: "Kaur Tata Usaha & Umum", nip: "19890225 201505 1 001", nomor_telepon: "081234567807", urutan: 7, status_aktif: true, foto_url: "" },
    { id: "p-8", nama: "Moh. Arifin", jabatan: "Kepala Wilayah / Kamituwo", nip: "19840810 201208 1 005", nomor_telepon: "081234567808", urutan: 8, status_aktif: true, foto_url: "" }
  ],

  users: [
    { id: "user-admin-1", email: "admin@desasapa.id", nama_lengkap: "Siti Aminah, S.AP (Sekretaris Desa)", role: "admin", status_aktif: true },
    { id: "user-warga-1", email: "warga@desasapa.id", nama_lengkap: "Ahmad Fauzan", role: "warga", status_aktif: true },
    { id: "user-warga-2", email: "dewi@desasapa.id", nama_lengkap: "Dewi Lestari", role: "warga", status_aktif: true }
  ],

  penduduk: [
    {
      id: "pend-1",
      user_id: "user-warga-1",
      nik: "3518081508950001",
      no_kk: "3518080101120045",
      nama_lengkap: "Ahmad Fauzan",
      tempat_lahir: "Nganjuk",
      tanggal_lahir: "1995-08-15",
      jenis_kelamin: "Laki-laki",
      agama: "Islam",
      status_perkawinan: "Kawin",
      pekerjaan: "Pengrajin Tempe / Wiraswasta",
      pendidikan: "S1",
      alamat: "Jl. Imam Bonjol Gang III No. 12, Tembarak",
      rt: "002",
      rw: "004",
      dusun: "Tembarak Induk",
      no_telepon: "081234567891"
    },
    {
      id: "pend-2",
      user_id: "user-warga-2",
      nik: "3518085203980002",
      no_kk: "3518080505140012",
      nama_lengkap: "Dewi Lestari",
      tempat_lahir: "Nganjuk",
      tanggal_lahir: "1998-03-12",
      jenis_kelamin: "Perempuan",
      agama: "Islam",
      status_perkawinan: "Belum Kawin",
      pekerjaan: "Mahasiswa",
      pendidikan: "SMA/SMK",
      alamat: "Perum Tembarak Blok B-5, Kertosono",
      rt: "004",
      rw: "010",
      dusun: "Perum Tembarak",
      no_telepon: "081234567892"
    }
  ],

  jenis_surat: [
    {
      id: "js-1",
      kode_surat: "DOMISILI",
      nama_surat: "Surat Keterangan Domisili",
      kategori: "Kependudukan",
      deskripsi: "Surat keterangan resmi tempat tinggal bagi warga yang berdomisili di wilayah Desa Tembarak.",
      prosedur: [
        "Warga mengisi formulir pengajuan dan mengunggah dokumen persyaratan.",
        "Petugas administrasi memverifikasi kelengkapan berkas dan data kependudukan.",
        "Sekretaris/Petugas memproses penomoran dan menerbitkan surat.",
        "Surat dapat diunduh sebagai PDF (nonfisik) atau diambil di kantor desa dengan kode unik (fisik)."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "home",
      butuh_persetujuan: false,
      urutan: 1,
      status_aktif: true,
      form_fields: [
        { name: "alamat_domisili", label: "Alamat Domisili Saat Ini", type: "textarea", required: true, placeholder: "Tuliskan alamat lengkap RT/RW/Dusun" },
        { name: "lama_tinggal", label: "Lama Tinggal (Tahun)", type: "number", required: true, placeholder: "Contoh: 3" },
        { name: "status_tinggal", label: "Status Tempat Tinggal", type: "select", required: true, options: ["Milik Sendiri", "Kontrak / Sewa", "Menumpang Keluarga"] },
        { name: "keperluan", label: "Keperluan Pengajuan", type: "text", required: true, placeholder: "Contoh: Pembukaan rekening bank / melamar pekerjaan" }
      ]
    },
    {
      id: "js-2",
      kode_surat: "SKU",
      nama_surat: "Surat Keterangan Usaha",
      kategori: "Perizinan & Usaha",
      deskripsi: "Surat keterangan legalitas usaha mikro/kecil/menengah bagi warga untuk pengajuan KUR, perizinan, atau bantuan UMKM.",
      prosedur: [
        "Warga melengkapi data usaha dan mengunggah dokumen pendukung.",
        "Petugas memverifikasi kebenaran lokasi dan jenis usaha.",
        "Surat diproses, diberi nomor register, dan diterbitkan."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "store",
      butuh_persetujuan: false,
      urutan: 2,
      status_aktif: true,
      form_fields: [
        { name: "nama_usaha", label: "Nama Usaha / Toko", type: "text", required: true, placeholder: "Contoh: Warung Sembako Barokah" },
        { name: "bidang_usaha", label: "Bidang Usaha", type: "select", required: true, options: ["Perdagangan / Sembako", "Kuliner / Makanan", "Jasa", "Pertanian / Peternakan", "Kerajinan / Industri Rumah Tangga"] },
        { name: "alamat_usaha", label: "Alamat Lokasi Usaha", type: "textarea", required: true, placeholder: "Alamat lengkap lokasi usaha" },
        { name: "tahun_berdiri", label: "Tahun Mulai Usaha", type: "number", required: true, placeholder: "Contoh: 2021" },
        { name: "keperluan", label: "Keperluan Surat", type: "text", required: true, placeholder: "Contoh: Pengajuan KUR BRI" }
      ]
    },
    {
      id: "js-3",
      kode_surat: "SKTM",
      nama_surat: "Surat Keterangan Tidak Mampu",
      kategori: "Sosial & Pendidikan",
      deskripsi: "Surat keterangan kondisi ekonomi keluarga untuk pengajuan beasiswa pendidikan, keringanan biaya kesehatan, atau bantuan sosial.",
      prosedur: [
        "Warga mengisi formulir kondisi ekonomi dan mengunggah bukti pendukung.",
        "Petugas memverifikasi data dan melakukan pengecekan.",
        "Pengajuan melewati tahap persetujuan pejabat berwenang sebelum diterbitkan."
      ],
      estimasi_waktu: "1 - 2 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "heart-handshake",
      butuh_persetujuan: true,
      urutan: 3,
      status_aktif: true,
      form_fields: [
        { name: "jumlah_tanggungan", label: "Jumlah Tanggungan Keluarga", type: "number", required: true, placeholder: "Contoh: 4" },
        { name: "penghasilan_bulanan", label: "Estimasi Penghasilan Per Bulan", type: "select", required: true, options: ["< Rp 1.000.000", "Rp 1.000.000 - Rp 2.000.000", "Rp 2.000.000 - Rp 3.000.000"] },
        { name: "kategori_keperluan", label: "Kategori Keperluan", type: "radio", required: true, options: ["Pendidikan / Beasiswa", "Kesehatan / Rumah Sakit", "Bantuan Sosial"] },
        { name: "keperluan", label: "Rincian Keperluan", type: "textarea", required: true, placeholder: "Jelaskan instansi tujuan dan keperluan surat" }
      ]
    },
    {
      id: "js-4",
      kode_surat: "SKCK",
      nama_surat: "Surat Pengantar SKCK",
      kategori: "Kependudukan & Hukum",
      deskripsi: "Surat pengantar resmi pemerintah desa untuk pembuatan SKCK di Polsek atau Polres.",
      prosedur: [
        "Warga mengisi formulir identitas dan mengunggah KTP/KK.",
        "Petugas memverifikasi catatan kependudukan warga.",
        "Surat pengantar diterbitkan dan siap diunduh atau diambil."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "shield-check",
      butuh_persetujuan: false,
      urutan: 4,
      status_aktif: true,
      form_fields: [
        { name: "tujuan_polsek", label: "Instansi Kepolisian Tujuan", type: "text", required: true, placeholder: "Contoh: Polsek Kertosono / Polres Nganjuk" },
        { name: "keperluan", label: "Keperluan Pembuatan SKCK", type: "select", required: true, options: ["Melamar Pekerjaan", "Pendaftaran CPNS / PPPK", "Pendaftaran Pendidikan / Kuliah", "Pencalonan Perangkat / Organisasi"] },
        { name: "catatan_tambahan", label: "Keterangan Tambahan", type: "textarea", required: false, placeholder: "Opsional" }
      ]
    },
    {
      id: "js-5",
      kode_surat: "KELAHIRAN",
      nama_surat: "Surat Keterangan Kelahiran",
      kategori: "Kependudukan",
      deskripsi: "Surat keterangan kelahiran dari desa sebagai syarat pengurusan Akta Kelahiran di Dukcapil.",
      prosedur: [
        "Orang tua/wali mengisi data bayi dan orang tua serta mengunggah surat keterangan lahir dari bidan/RS.",
        "Petugas memverifikasi data kelahiran.",
        "Surat diterbitkan untuk pengurusan Akta Kelahiran."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "baby",
      butuh_persetujuan: false,
      urutan: 5,
      status_aktif: true,
      form_fields: [
        { name: "nama_bayi", label: "Nama Lengkap Bayi", type: "text", required: true, placeholder: "Nama lengkap anak" },
        { name: "jenis_kelamin_bayi", label: "Jenis Kelamin Bayi", type: "radio", required: true, options: ["Laki-laki", "Perempuan"] },
        { name: "tanggal_lahir_bayi", label: "Tanggal Lahir Bayi", type: "date", required: true },
        { name: "tempat_lahir_bayi", label: "Tempat Lahir (RS / Bidan / Rumah)", type: "text", required: true, placeholder: "Contoh: Puskesmas / RSUD Kertosono" },
        { name: "nama_ayah", label: "Nama Ayah Kandung", type: "text", required: true },
        { name: "nama_ibu", label: "Nama Ibu Kandung", type: "text", required: true }
      ]
    },
    {
      id: "js-6",
      kode_surat: "KEMATIAN",
      nama_surat: "Surat Keterangan Kematian",
      kategori: "Kependudukan",
      deskripsi: "Surat keterangan kematian resmi dari pemerintah desa untuk pengurusan Akta Kematian dan administrasi ahli waris.",
      prosedur: [
        "Keluarga/pelapor mengisi data almarhum/almarhumah dan mengunggah berkas pendukung.",
        "Petugas memverifikasi data dan meminta persetujuan pejabat berwenang.",
        "Surat keterangan kematian diterbitkan."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "file-minus",
      butuh_persetujuan: true,
      urutan: 6,
      status_aktif: true,
      form_fields: [
        { name: "nama_almarhum", label: "Nama Lengkap Almarhum/Almarhumah", type: "text", required: true },
        { name: "nik_almarhum", label: "NIK Almarhum/Almarhumah", type: "text", required: true, placeholder: "16 digit NIK" },
        { name: "tanggal_wafat", label: "Tanggal Meninggal Dunia", type: "date", required: true },
        { name: "tempat_wafat", label: "Tempat Meninggal", type: "text", required: true, placeholder: "Contoh: Rumah Duka / RSUD" },
        { name: "penyebab_wafat", label: "Sebab Kematian", type: "text", required: true, placeholder: "Contoh: Sakit / Usia Lanjut" },
        { name: "hubungan_pelapor", label: "Hubungan Pelapor dengan Almarhum", type: "select", required: true, options: ["Anak", "Suami / Istri", "Orang Tua", "Saudara Kandung", "Lainnya"] }
      ]
    },
    {
      id: "js-7",
      kode_surat: "NIKAH",
      nama_surat: "Surat Pengantar Nikah (N1 - N4)",
      kategori: "Kependudukan & Hukum",
      deskripsi: "Surat pengantar resmi dari desa (Model N1-N4) sebagai syarat pendaftaran pernikahan di KUA atau Catatan Sipil.",
      prosedur: [
        "Calon pengantin mengisi data diri dan data calon pasangan serta mengunggah KTP, KK, dan pengantar RT/RW.",
        "Petugas memverifikasi status perkawinan warga di data kependudukan.",
        "Kepala Desa/Sekretaris menandatangani surat pengantar nikah untuk dibawa ke KUA."
      ],
      estimasi_waktu: "1 - 2 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "heart",
      butuh_persetujuan: true,
      urutan: 7,
      status_aktif: true,
      form_fields: [
        { name: "status_perkawinan_pemohon", label: "Status Perkawinan Saat Ini", type: "select", required: true, options: ["Jejaka / Perawan", "Duda / Janda Cerai Hidup", "Duda / Janda Cerai Mati"] },
        { name: "nama_calon", label: "Nama Lengkap Calon Pasangan", type: "text", required: true },
        { name: "nik_calon", label: "NIK Calon Pasangan", type: "text", required: true, placeholder: "16 digit NIK" },
        { name: "alamat_calon", label: "Alamat Calon Pasangan", type: "textarea", required: true },
        { name: "rencana_tanggal_nikah", label: "Rencana Tanggal Akad / Nikah", type: "date", required: true },
        { name: "kua_tujuan", label: "KUA / Catatan Sipil Tujuan", type: "text", required: true, placeholder: "Contoh: KUA Kecamatan Kertosono" }
      ]
    },
    {
      id: "js-8",
      kode_surat: "PINDAH",
      nama_surat: "Surat Keterangan Pindah Domisili",
      kategori: "Kependudukan",
      deskripsi: "Surat pengantar pindah keluar wilayah desa (antar kecamatan/kabupaten/provinsi) untuk pengurusan SKPWNI di Dukcapil.",
      prosedur: [
        "Pemohon mengisi alamat tujuan pindah dan daftar anggota keluarga yang ikut pindah.",
        "Petugas memverifikasi KK dan KTP pemohon serta mengecek tunggakan administrasi desa.",
        "Surat pengantar pindah diterbitkan untuk proses di Kecamatan dan Dukcapil."
      ],
      estimasi_waktu: "1 - 2 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "truck",
      butuh_persetujuan: true,
      urutan: 8,
      status_aktif: true,
      form_fields: [
        { name: "jenis_kepindahan", label: "Jenis Kepindahan", type: "select", required: true, options: ["Pindah Sendiri", "Pindah Bersama Sebagian Anggota Keluarga", "Pindah Seluruh Anggota Keluarga"] },
        { name: "alamat_tujuan", label: "Alamat Lengkap Tujuan Pindah", type: "textarea", required: true, placeholder: "Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten/Kota, Provinsi" },
        { name: "jumlah_pengikut", label: "Jumlah Anggota Keluarga yang Ikut Pindah", type: "number", required: true, placeholder: "Contoh: 2" },
        { name: "alasan_pindah", label: "Alasan Pindah", type: "select", required: true, options: ["Pekerjaan", "Pendidikan", "Mengikuti Pasangan / Keluarga", "Perumahan", "Lainnya"] },
        { name: "keperluan", label: "Keterangan Tambahan", type: "text", required: true, placeholder: "Pengurusan Surat Pindah Dukcapil" }
      ]
    },
    {
      id: "js-9",
      kode_surat: "BELUM_NIKAH",
      nama_surat: "Surat Keterangan Belum Menikah",
      kategori: "Kependudukan & Hukum",
      deskripsi: "Surat keterangan status belum pernah menikah yang dibutuhkan untuk melamar pekerjaan (BUMN/CPNS/TNI/Polri), beasiswa, atau nikah.",
      prosedur: [
        "Pemohon mengisi formulir dan mengunggah KTP, KK, serta pengantar RT/RW.",
        "Petugas memeriksa kesesuaian status perkawinan pada data kependudukan.",
        "Surat keterangan diterbitkan dan dapat diunduh atau diambil di balai desa."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "user-check",
      butuh_persetujuan: false,
      urutan: 9,
      status_aktif: true,
      form_fields: [
        { name: "status_diri", label: "Status Saat Ini", type: "radio", required: true, options: ["Belum Pernah Menikah", "Duda / Janda (Belum Menikah Lagi)"] },
        { name: "keperluan", label: "Keperluan Pengajuan", type: "text", required: true, placeholder: "Contoh: Persyaratan seleksi CPNS / Melamar pekerjaan" },
        { name: "instansi_tujuan", label: "Instansi / Lembaga Tujuan", type: "text", required: true, placeholder: "Contoh: PT Pertamina / Kementerian" }
      ]
    },
    {
      id: "js-10",
      kode_surat: "PENGHASILAN",
      nama_surat: "Surat Keterangan Penghasilan Orang Tua",
      kategori: "Sosial & Pendidikan",
      deskripsi: "Surat keterangan resmi besaran rata-rata penghasilan orang tua/wali per bulan untuk keperluan UKT kuliah, KIP-Kuliah, atau beasiswa.",
      prosedur: [
        "Warga mengisi data pekerjaan dan estimasi penghasilan orang tua beserta jumlah tanggungan.",
        "Petugas memverifikasi slip gaji/pernyataan penghasilan dan pengantar RT/RW.",
        "Surat diterbitkan untuk dilampirkan pada berkas pendidikan atau beasiswa."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "wallet",
      butuh_persetujuan: false,
      urutan: 10,
      status_aktif: true,
      form_fields: [
        { name: "nama_orang_tua", label: "Nama Lengkap Orang Tua / Wali", type: "text", required: true },
        { name: "pekerjaan_orang_tua", label: "Pekerjaan Orang Tua", type: "text", required: true, placeholder: "Contoh: Petani / Pedagang / Karyawan Swasta" },
        { name: "penghasilan_per_bulan", label: "Rata-rata Penghasilan Per Bulan (Rp)", type: "text", required: true, placeholder: "Contoh: Rp 1.800.000" },
        { name: "jumlah_tanggungan", label: "Jumlah Tanggungan Anak", type: "number", required: true, placeholder: "Contoh: 3" },
        { name: "nama_anak", label: "Nama Mahasiswa / Siswa Pemohon", type: "text", required: true },
        { name: "keperluan", label: "Keperluan Surat", type: "text", required: true, placeholder: "Contoh: Penetapan UKT Perguruan Tinggi Negeri" }
      ]
    },
    {
      id: "js-11",
      kode_surat: "KEHILANGAN",
      nama_surat: "Surat Pengantar Kehilangan",
      kategori: "Kependudukan & Hukum",
      deskripsi: "Surat pengantar dari pemerintah desa sebagai syarat pelaporan kehilangan dokumen/barang penting ke pihak Kepolisian.",
      prosedur: [
        "Warga mengisi rincian barang/dokumen yang hilang beserta kronologi singkat.",
        "Petugas memverifikasi identitas pelapor dan mencocokkan dengan data KK/KTP.",
        "Surat pengantar diterbitkan untuk dibawa ke Polsek/Polres."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "search-x",
      butuh_persetujuan: false,
      urutan: 11,
      status_aktif: true,
      form_fields: [
        { name: "barang_hilang", label: "Jenis Dokumen / Barang yang Hilang", type: "text", required: true, placeholder: "Contoh: KTP Asli / Kartu ATM / STNK Motor" },
        { name: "lokasi_hilang", label: "Perkiraan Lokasi Hilang", type: "text", required: true, placeholder: "Contoh: Sekitar Pasar Kertosono / Jl. Imam Bonjol" },
        { name: "tanggal_hilang", label: "Perkiraan Tanggal Hilang", type: "date", required: true },
        { name: "kronologi", label: "Kronologi Singkat Kejadian", type: "textarea", required: true, placeholder: "Jelaskan secara singkat bagaimana dokumen/barang hilang" }
      ]
    },
    {
      id: "js-12",
      kode_surat: "KTP_KK",
      nama_surat: "Surat Pengantar Pembuatan KTP / KK",
      kategori: "Kependudukan",
      deskripsi: "Surat pengantar resmi desa untuk perekaman e-KTP baru, perpanjangan, penggantian rusak/hilang, atau pembaruan Kartu Keluarga.",
      prosedur: [
        "Warga memilih jenis permohonan (e-KTP Baru / Penggantian / Pembaruan KK).",
        "Petugas memverifikasi berkas pengantar RT/RW dan dokumen keluarga.",
        "Surat pengantar diterbitkan untuk pengurusan di Kecamatan atau Dukcapil."
      ],
      estimasi_waktu: "1 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "id-card",
      butuh_persetujuan: false,
      urutan: 12,
      status_aktif: true,
      form_fields: [
        { name: "jenis_permohonan", label: "Jenis Permohonan", type: "select", required: true, options: ["Perekaman e-KTP Baru", "Penggantian e-KTP Rusak / Hilang", "Pembuatan KK Baru (Pisah KK)", "Perubahan Data / Penambahan Anggota KK"] },
        { name: "alasan_pengajuan", label: "Alasan Pengajuan", type: "text", required: true, placeholder: "Contoh: Baru berusia 17 tahun / Penambahan anggota keluarga" },
        { name: "keperluan", label: "Tujuan Instansi", type: "text", required: true, placeholder: "Contoh: Kecamatan Kertosono / Disdukcapil Nganjuk" }
      ]
    },
    {
      id: "js-13",
      kode_surat: "IZIN_KERAMAIAN",
      nama_surat: "Surat Pengantar Izin Keramaian",
      kategori: "Perizinan & Usaha",
      deskripsi: "Surat pengantar rekomendasi desa untuk kegiatan masyarakat (hajatan, pengajian akbar, pentas seni, atau turnamen olahraga) ke Polsek.",
      prosedur: [
        "Penanggung jawab kegiatan mengisi detail acara, waktu, lokasi, dan perkiraan jumlah peserta.",
        "Petugas memverifikasi persetujuan lingkungan RT/RW setempat.",
        "Kepala Desa memberikan persetujuan rekomendasi kegiatan."
      ],
      estimasi_waktu: "1 - 2 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "megaphone",
      butuh_persetujuan: true,
      urutan: 13,
      status_aktif: true,
      form_fields: [
        { name: "nama_kegiatan", label: "Nama / Jenis Kegiatan", type: "text", required: true, placeholder: "Contoh: Resepsi Pernikahan / Turnamen Voli Pemuda" },
        { name: "tanggal_kegiatan", label: "Tanggal Pelaksanaan", type: "date", required: true },
        { name: "waktu_kegiatan", label: "Waktu Pelaksanaan", type: "text", required: true, placeholder: "Contoh: 08.00 - 22.00 WIB" },
        { name: "lokasi_kegiatan", label: "Lokasi / Alamat Acara", type: "textarea", required: true },
        { name: "perkiraan_peserta", label: "Perkiraan Jumlah Tamu / Peserta", type: "number", required: true, placeholder: "Contoh: 250" }
      ]
    },
    {
      id: "js-14",
      kode_surat: "WARIS_TANAH",
      nama_surat: "Surat Keterangan Ahli Waris / Tanah",
      kategori: "Pertanahan & Hukum",
      deskripsi: "Surat keterangan hubungan ahli waris atau riwayat kepemilikan/penguasaan tanah desa untuk keperluan balik nama sertifikat atau perbankan.",
      prosedur: [
        "Pemohon mengisi data pewaris/objek tanah dan mengunggah bukti kepemilikan (SPPT PBB/Letter C) serta KTP/KK.",
        "Petugas dan Kepala Dusun melakukan verifikasi data riwayat tanah/keluarga.",
        "Kepala Desa menandatangani surat keterangan setelah melalui proses persetujuan."
      ],
      estimasi_waktu: "2 - 3 Hari Kerja",
      biaya: "Gratis (Rp 0)",
      icon: "landmark",
      butuh_persetujuan: true,
      urutan: 14,
      status_aktif: true,
      form_fields: [
        { name: "jenis_keterangan", label: "Jenis Keterangan", type: "select", required: true, options: ["Surat Keterangan Ahli Waris", "Surat Keterangan Riwayat Tanah / Sporadik", "Surat Keterangan Tidak Sengketa"] },
        { name: "nama_pewaris_pemilik", label: "Nama Pewaris / Pemilik Awal", type: "text", required: true },
        { name: "lokasi_objek_tanah", label: "Lokasi / Blok / Persil Tanah", type: "textarea", required: true, placeholder: "Alamat lokasi tanah, nomor persil/NOP PBB jika ada" },
        { name: "luas_tanah", label: "Luas Tanah (m2)", type: "number", required: true, placeholder: "Contoh: 350" },
        { name: "keperluan", label: "Keperluan Pengajuan", type: "text", required: true, placeholder: "Contoh: Balik nama sertifikat BPN / Pembagian waris" }
      ]
    }
  ],

  persyaratan_surat: [
    { id: "req-1", jenis_surat_id: "js-1", nama_dokumen: "Scan / Foto KTP Pemohon", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Pastikan NIK dan foto terlihat jelas", urutan: 1 },
    { id: "req-2", jenis_surat_id: "js-1", nama_dokumen: "Scan / Foto Kartu Keluarga (KK)", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "KK terbaru", urutan: 2 },
    { id: "req-3", jenis_surat_id: "js-1", nama_dokumen: "Surat Pengantar RT/RW", wajib: false, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Opsional jika sudah terdata", urutan: 3 },

    { id: "req-4", jenis_surat_id: "js-2", nama_dokumen: "Scan / Foto KTP Pemohon", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "KTP yang masih berlaku", urutan: 1 },
    { id: "req-5", jenis_surat_id: "js-2", nama_dokumen: "Scan / Foto Kartu Keluarga (KK)", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Kartu Keluarga", urutan: 2 },
    { id: "req-6", jenis_surat_id: "js-2", nama_dokumen: "Foto Tempat Usaha / Produk", wajib: true, format_diizinkan: "jpg,jpeg,png", maks_ukuran_kb: 3072, keterangan: "Foto tampak depan lokasi usaha", urutan: 3 },

    { id: "req-7", jenis_surat_id: "js-3", nama_dokumen: "Scan / Foto KTP & KK Keluarga", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Gabung atau unggah dokumen yang jelas", urutan: 1 },
    { id: "req-8", jenis_surat_id: "js-3", nama_dokumen: "Surat Pengantar RT/RW", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Ditandatangani Ketua RT/RW", urutan: 2 },
    { id: "req-9", jenis_surat_id: "js-3", nama_dokumen: "Foto Kondisi Rumah Tampak Depan", wajib: false, format_diizinkan: "jpg,jpeg,png", maks_ukuran_kb: 3072, keterangan: "Untuk mempercepat verifikasi", urutan: 3 },

    { id: "req-10", jenis_surat_id: "js-4", nama_dokumen: "Scan / Foto KTP Pemohon", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-11", jenis_surat_id: "js-4", nama_dokumen: "Scan / Foto Kartu Keluarga (KK)", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },

    { id: "req-12", jenis_surat_id: "js-5", nama_dokumen: "Surat Keterangan Lahir dari Bidan / RS", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-13", jenis_surat_id: "js-5", nama_dokumen: "KTP Kedua Orang Tua & KK", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },

    { id: "req-14", jenis_surat_id: "js-6", nama_dokumen: "Surat Keterangan Kematian dari RS/Dokter (jika ada)", wajib: false, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Jika wafat di fasilitas kesehatan", urutan: 1 },
    { id: "req-15", jenis_surat_id: "js-6", nama_dokumen: "KTP & KK Almarhum serta Pelapor", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },

    { id: "req-16", jenis_surat_id: "js-7", nama_dokumen: "Scan / Foto KTP & KK Calon Pengantin", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-17", jenis_surat_id: "js-7", nama_dokumen: "Surat Pengantar RT/RW", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },
    { id: "req-18", jenis_surat_id: "js-7", nama_dokumen: "Pas Foto 3x4 Latar Biru", wajib: true, format_diizinkan: "jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Foto terbaru", urutan: 3 },

    { id: "req-19", jenis_surat_id: "js-8", nama_dokumen: "Scan / Foto KTP Pemohon", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-20", jenis_surat_id: "js-8", nama_dokumen: "Scan / Foto Kartu Keluarga (KK) Asli", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },

    { id: "req-21", jenis_surat_id: "js-9", nama_dokumen: "Scan / Foto KTP & KK Pemohon", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-22", jenis_surat_id: "js-9", nama_dokumen: "Surat Pengantar RT/RW", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },

    { id: "req-23", jenis_surat_id: "js-10", nama_dokumen: "Scan / Foto KTP Orang Tua & KK", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-24", jenis_surat_id: "js-10", nama_dokumen: "Slip Gaji / Surat Pernyataan Penghasilan", wajib: false, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Jika bekerja di sektor formal", urutan: 2 },

    { id: "req-25", jenis_surat_id: "js-11", nama_dokumen: "Scan / Foto KTP & KK Pelapor", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-26", jenis_surat_id: "js-11", nama_dokumen: "Fotokopi / Bukti Dokumen yang Hilang (jika ada)", wajib: false, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Opsional untuk mempermudah data", urutan: 2 },

    { id: "req-27", jenis_surat_id: "js-12", nama_dokumen: "Scan / Foto Kartu Keluarga (KK)", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-28", jenis_surat_id: "js-12", nama_dokumen: "Surat Pengantar RT/RW", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },

    { id: "req-29", jenis_surat_id: "js-13", nama_dokumen: "KTP Penanggung Jawab Kegiatan", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-30", jenis_surat_id: "js-13", nama_dokumen: "Surat Persetujuan Lingkungan / RT-RW", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 2 },

    { id: "req-31", jenis_surat_id: "js-14", nama_dokumen: "KTP & KK Pemohon / Para Ahli Waris", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 1 },
    { id: "req-32", jenis_surat_id: "js-14", nama_dokumen: "SPPT PBB Tahun Berjalan / Bukti Kepemilikan", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 3072, keterangan: "Wajib", urutan: 2 },
    { id: "req-33", jenis_surat_id: "js-14", nama_dokumen: "Surat Pengantar RT/RW / Kepala Dusun", wajib: true, format_diizinkan: "pdf,jpg,jpeg,png", maks_ukuran_kb: 2048, keterangan: "Wajib", urutan: 3 }
  ],

  template_surat: [
    {
      id: "tpl-1",
      jenis_surat_id: "js-1",
      nama_template: "Template Resmi Surat Keterangan Domisili",
      kode_klasifikasi: "470",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nNo. KK : {{no_kk}}\nTempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}\nJenis Kelamin : {{jenis_kelamin}}\nPekerjaan : {{pekerjaan}}\nAlamat Domisili : {{alamat_domisili}}\nLama Tinggal : {{lama_tinggal}} Tahun ({{status_tinggal}})\n\nOrang tersebut di atas adalah benar-benar penduduk yang berdomisili di wilayah Desa Tembarak. Surat keterangan ini diberikan untuk keperluan: {{keperluan}}.\n\nDemikian surat keterangan domisili ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-2",
      jenis_surat_id: "js-2",
      nama_template: "Template Resmi Surat Keterangan Usaha (SKU)",
      kode_klasifikasi: "503",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nTempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}\nPekerjaan : {{pekerjaan}}\nAlamat : {{alamat}}\n\nAdalah benar warga Desa Tembarak yang memiliki dan menjalankan usaha dengan rincian sebagai berikut:\nNama Usaha : {{nama_usaha}}\nBidang Usaha : {{bidang_usaha}}\nLokasi Usaha : {{alamat_usaha}}\nTahun Berdiri : {{tahun_berdiri}}\n\nSurat keterangan usaha ini dibuat untuk keperluan: {{keperluan}}.\n\nDemikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-3",
      jenis_surat_id: "js-3",
      nama_template: "Template Resmi Surat Keterangan Tidak Mampu (SKTM)",
      kode_klasifikasi: "401",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nNo. KK : {{no_kk}}\nTempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}\nAlamat : {{alamat}}\nJumlah Tanggungan : {{jumlah_tanggungan}} Orang\nEstimasi Penghasilan : {{penghasilan_bulanan}}\n\nBerdasarkan data kependudukan dan verifikasi perangkat desa setempat, yang bersangkutan tergolong keluarga kurang mampu. Surat keterangan ini diterbitkan untuk keperluan {{kategori_keperluan}}: {{keperluan}}.\n\nDemikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-4",
      jenis_surat_id: "js-4",
      nama_template: "Template Resmi Surat Pengantar SKCK",
      kode_klasifikasi: "331",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nTempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}\nJenis Kelamin : {{jenis_kelamin}}\nPekerjaan : {{pekerjaan}}\nAlamat : {{alamat}}\n\nSepanjang pengetahuan kami, yang bersangkutan berkelakuan baik, tidak pernah tersangkut perkara tindak pidana, dan merupakan warga Desa Tembarak. Surat pengantar ini ditujukan ke {{tujuan_polsek}} untuk keperluan: {{keperluan}}.\n\nDemikian surat pengantar ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-5",
      jenis_surat_id: "js-5",
      nama_template: "Template Resmi Surat Keterangan Kelahiran",
      kode_klasifikasi: "472.11",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa telah lahir seorang anak:\n\nNama Bayi : {{nama_bayi}}\nJenis Kelamin : {{jenis_kelamin_bayi}}\nTanggal Lahir : {{tanggal_lahir_bayi}}\nTempat Lahir : {{tempat_lahir_bayi}}\n\nAnak tersebut adalah buah hati dari pasangan orang tua:\nNama Ayah : {{nama_ayah}}\nNama Ibu : {{nama_ibu}}\nAlamat : {{alamat}}\n\nDemikian surat keterangan kelahiran ini dibuat sebagai pengantar resmi pengurusan Akta Kelahiran.",
      status_aktif: true
    },
    {
      id: "tpl-6",
      jenis_surat_id: "js-6",
      nama_template: "Template Resmi Surat Keterangan Kematian",
      kode_klasifikasi: "472.12",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa telah meninggal dunia:\n\nNama Lengkap : {{nama_almarhum}}\nNIK : {{nik_almarhum}}\nTanggal Wafat : {{tanggal_wafat}}\nTempat Wafat : {{tempat_wafat}}\nSebab Kematian : {{penyebab_wafat}}\nNama Pelapor : {{nama_lengkap}} ({{hubungan_pelapor}})\n\nDemikian surat keterangan kematian ini dibuat dengan sebenarnya untuk pengurusan administrasi kependudukan dan ahli waris.",
      status_aktif: true
    },
    {
      id: "tpl-7",
      jenis_surat_id: "js-7",
      nama_template: "Template Resmi Surat Pengantar Nikah (N1-N4)",
      kode_klasifikasi: "474.2",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nTempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}\nAlamat : {{alamat}}\nStatus Perkawinan : {{status_perkawinan_pemohon}}\n\nAkan melangsungkan pernikahan dengan:\nNama Calon Pasangan : {{nama_calon}}\nNIK Calon : {{nik_calon}}\nAlamat Calon : {{alamat_calon}}\nRencana Tgl. Nikah : {{rencana_tanggal_nikah}}\n\nSurat pengantar nikah ini ditujukan kepada {{kua_tujuan}} untuk diproses sesuai ketentuan yang berlaku.\n\nDemikian surat pengantar ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-8",
      jenis_surat_id: "js-8",
      nama_template: "Template Resmi Surat Keterangan Pindah Domisili",
      kode_klasifikasi: "475",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa warga kami:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nNo. KK : {{no_kk}}\nAlamat Asal : {{alamat}}\n\nBermaksud mengajukan perpindahan domisili dengan rincian sebagai berikut:\nJenis Kepindahan : {{jenis_kepindahan}}\nJumlah Pengikut : {{jumlah_pengikut}} Orang\nAlamat Tujuan : {{alamat_tujuan}}\nAlasan Pindah : {{alasan_pindah}}\n\nDemikian surat keterangan pindah ini dibuat untuk pengurusan administrasi kependudukan di Dukcapil.",
      status_aktif: true
    },
    {
      id: "tpl-9",
      jenis_surat_id: "js-9",
      nama_template: "Template Resmi Surat Keterangan Belum Menikah",
      kode_klasifikasi: "474.2",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nTempat / Tgl. Lahir : {{tempat_lahir}}, {{tanggal_lahir}}\nJenis Kelamin : {{jenis_kelamin}}\nAlamat : {{alamat}}\n\nSepanjang pengetahuan kami dan berdasarkan data kependudukan desa, yang bersangkutan berstatus {{status_diri}}. Surat ini dibuat untuk keperluan: {{keperluan}} di {{instansi_tujuan}}.\n\nDemikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-10",
      jenis_surat_id: "js-10",
      nama_template: "Template Resmi Surat Keterangan Penghasilan Orang Tua",
      kode_klasifikasi: "401",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Orang Tua : {{nama_orang_tua}}\nPekerjaan : {{pekerjaan_orang_tua}}\nAlamat : {{alamat}}\nJumlah Tanggungan : {{jumlah_tanggungan}} Anak\nPenghasilan / Bulan : {{penghasilan_per_bulan}}\n\nAdalah benar orang tua/wali dari mahasiswa/siswa:\nNama Anak : {{nama_anak}}\n\nSurat keterangan penghasilan ini dibuat untuk keperluan: {{keperluan}}.\n\nDemikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-11",
      jenis_surat_id: "js-11",
      nama_template: "Template Resmi Surat Pengantar Kehilangan",
      kode_klasifikasi: "331",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa warga kami:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nAlamat : {{alamat}}\nBarang / Dokumen Hilang : {{barang_hilang}}\nTanggal Kehilangan : {{tanggal_hilang}}\nLokasi Kejadian : {{lokasi_hilang}}\n\nKronologi singkat kejadian: {{kronologi}}.\n\nDemikian surat pengantar ini dibuat sebagai syarat resmi pelaporan kehilangan kepada pihak Kepolisian.",
      status_aktif: true
    },
    {
      id: "tpl-12",
      jenis_surat_id: "js-12",
      nama_template: "Template Resmi Surat Pengantar KTP / KK",
      kode_klasifikasi: "471.1",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nNo. KK : {{no_kk}}\nAlamat : {{alamat}}\nJenis Permohonan : {{jenis_permohonan}}\nAlasan Pengajuan : {{alasan_pengajuan}}\n\nSurat pengantar ini ditujukan kepada {{keperluan}} untuk diproses sesuai peraturan yang berlaku.\n\nDemikian surat pengantar ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    },
    {
      id: "tpl-13",
      jenis_surat_id: "js-13",
      nama_template: "Template Resmi Surat Pengantar Izin Keramaian",
      kode_klasifikasi: "300",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, memberikan rekomendasi pengantar izin keramaian kepada:\n\nPenanggung Jawab : {{nama_lengkap}}\nNIK : {{nik}}\nNama Kegiatan : {{nama_kegiatan}}\nTanggal Pelaksanaan : {{tanggal_kegiatan}}\nWaktu Pelaksanaan : {{waktu_kegiatan}}\nLokasi Kegiatan : {{lokasi_kegiatan}}\nPerkiraan Peserta : {{perkiraan_peserta}} Orang\n\nDemikian surat pengantar ini dibuat untuk pengurusan izin keramaian di Kepolisian dengan tetap menjaga ketertiban umum.",
      status_aktif: true
    },
    {
      id: "tpl-14",
      jenis_surat_id: "js-14",
      nama_template: "Template Resmi Surat Keterangan Ahli Waris / Tanah",
      kode_klasifikasi: "590",
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Pemohon : {{nama_lengkap}}\nNIK : {{nik}}\nJenis Keterangan : {{jenis_keterangan}}\nNama Pewaris / Pemilik : {{nama_pewaris_pemilik}}\nLokasi / Objek Tanah : {{lokasi_objek_tanah}}\nLuas Tanah : {{luas_tanah}} m2\n\nSurat keterangan ini diterbitkan untuk keperluan: {{keperluan}}.\n\nDemikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      status_aktif: true
    }
  ],

  pengajuan_surat: [
    {
      id: "pgj-1",
      nomor_tiket: "REG-2026-0001",
      penduduk_id: "pend-1",
      jenis_surat_id: "js-2",
      metode_pengambilan: "nonfisik",
      data_formulir: {
        nama_usaha: "Warung Sembako Barokah Kertosono",
        bidang_usaha: "Perdagangan / Sembako",
        alamat_usaha: "Jl. Imam Bonjol Gang III No. 12, Tembarak",
        tahun_berdiri: "2022",
        keperluan: "Pengajuan Kredit Usaha Rakyat (KUR)"
      },
      keperluan: "Pengajuan Kredit Usaha Rakyat (KUR)",
      status: "Terbit Digital",
      catatan_petugas: "Berkas lengkap dan terverifikasi. Surat digital telah diterbitkan.",
      tanggal_diajukan: "2026-11-20T09:15:00Z",
      updated_at: "2026-11-21T10:30:00Z"
    },
    {
      id: "pgj-2",
      nomor_tiket: "REG-2026-0002",
      penduduk_id: "pend-1",
      jenis_surat_id: "js-1",
      metode_pengambilan: "fisik",
      data_formulir: {
        alamat_domisili: "Jl. Imam Bonjol Gang III No. 12, RT 002/RW 004, Tembarak",
        lama_tinggal: "5",
        status_tinggal: "Milik Sendiri",
        keperluan: "Persyaratan Administrasi Bank"
      },
      keperluan: "Persyaratan Administrasi Bank",
      status: "Siap Diambil",
      catatan_petugas: "Surat fisik telah dicetak dan siap diambil di loket pelayanan desa.",
      tanggal_diajukan: "2026-11-24T08:30:00Z",
      updated_at: "2026-11-25T14:00:00Z"
    },
    {
      id: "pgj-3",
      nomor_tiket: "REG-2026-0003",
      penduduk_id: "pend-2",
      jenis_surat_id: "js-3",
      metode_pengambilan: "nonfisik",
      data_formulir: {
        jumlah_tanggungan: "3",
        penghasilan_bulanan: "< Rp 1.000.000",
        kategori_keperluan: "Pendidikan / Beasiswa",
        keperluan: "Pengajuan Beasiswa KIP-Kuliah Semester Genap"
      },
      keperluan: "Pengajuan Beasiswa KIP-Kuliah Semester Genap",
      status: "Perlu Revisi",
      catatan_petugas: "Foto scan Surat Pengantar RT/RW kurang jelas/buram. Mohon unggah ulang dokumen yang lebih terbaca.",
      tanggal_diajukan: "2026-11-26T10:00:00Z",
      updated_at: "2026-11-27T09:20:00Z"
    },
    {
      id: "pgj-4",
      nomor_tiket: "REG-2026-0004",
      penduduk_id: "pend-1",
      jenis_surat_id: "js-4",
      metode_pengambilan: "fisik",
      data_formulir: {
        tujuan_polsek: "Polsek Kertosono",
        keperluan: "Melamar Pekerjaan",
        catatan_tambahan: "-"
      },
      keperluan: "Melamar Pekerjaan",
      status: "Diajukan",
      catatan_petugas: "Menunggu pemeriksaan awal oleh petugas.",
      tanggal_diajukan: "2026-11-28T07:45:00Z",
      updated_at: "2026-11-28T07:45:00Z"
    }
  ],

  dokumen_pengajuan: [
    { id: "dok-1", pengajuan_id: "pgj-1", persyaratan_id: "req-4", nama_dokumen: "Scan / Foto KTP Pemohon", nama_file: "ktp_fauzan.jpg", mime_type: "image/jpeg", ukuran_bytes: 245000, versi: 1, status_validasi: "valid", data_url: "" },
    { id: "dok-2", pengajuan_id: "pgj-1", persyaratan_id: "req-5", nama_dokumen: "Scan / Foto Kartu Keluarga (KK)", nama_file: "kk_fauzan.pdf", mime_type: "application/pdf", ukuran_bytes: 512000, versi: 1, status_validasi: "valid", data_url: "" },
    { id: "dok-3", pengajuan_id: "pgj-2", persyaratan_id: "req-1", nama_dokumen: "Scan / Foto KTP Pemohon", nama_file: "ktp_fauzan.jpg", mime_type: "image/jpeg", ukuran_bytes: 245000, versi: 1, status_validasi: "valid", data_url: "" },
    { id: "dok-4", pengajuan_id: "pgj-3", persyaratan_id: "req-8", nama_dokumen: "Surat Pengantar RT/RW", nama_file: "pengantar_rt_buram.jpg", mime_type: "image/jpeg", ukuran_bytes: 180000, versi: 1, status_validasi: "revisi", catatan: "Gambar buram", data_url: "" },
    { id: "dok-5", pengajuan_id: "pgj-4", persyaratan_id: "req-10", nama_dokumen: "Scan / Foto KTP Pemohon", nama_file: "ktp_fauzan.jpg", mime_type: "image/jpeg", ukuran_bytes: 245000, versi: 1, status_validasi: "menunggu", data_url: "" }
  ],

  riwayat_status: [
    { id: "riw-1", pengajuan_id: "pgj-1", status: "Diajukan", catatan: "Pengajuan dikirim oleh warga.", nama_petugas: "Ahmad Fauzan", created_at: "2026-11-20T09:15:00Z" },
    { id: "riw-2", pengajuan_id: "pgj-1", status: "Sedang Diverifikasi", catatan: "Berkas diperiksa petugas.", nama_petugas: "Siti Aminah, S.AP", created_at: "2026-11-20T11:00:00Z" },
    { id: "riw-3", pengajuan_id: "pgj-1", status: "Diproses", catatan: "Nomor surat disiapkan.", nama_petugas: "Siti Aminah, S.AP", created_at: "2026-11-21T08:45:00Z" },
    { id: "riw-4", pengajuan_id: "pgj-1", status: "Terbit Digital", catatan: "Surat PDF diterbitkan dan siap diunduh.", nama_petugas: "Siti Aminah, S.AP", created_at: "2026-11-21T10:30:00Z" },

    { id: "riw-5", pengajuan_id: "pgj-2", status: "Diajukan", catatan: "Pengajuan dikirim oleh warga.", nama_petugas: "Ahmad Fauzan", created_at: "2026-11-24T08:30:00Z" },
    { id: "riw-6", pengajuan_id: "pgj-2", status: "Sedang Diverifikasi", catatan: "Identitas dan KK sesuai.", nama_petugas: "Siti Aminah, S.AP", created_at: "2026-11-24T13:15:00Z" },
    { id: "riw-7", pengajuan_id: "pgj-2", status: "Siap Diambil", catatan: "Surat fisik siap diambil dengan kode pengambilan.", nama_petugas: "Siti Aminah, S.AP", created_at: "2026-11-25T14:00:00Z" },

    { id: "riw-8", pengajuan_id: "pgj-3", status: "Diajukan", catatan: "Pengajuan dikirim oleh warga.", nama_petugas: "Dewi Lestari", created_at: "2026-11-26T10:00:00Z" },
    { id: "riw-9", pengajuan_id: "pgj-3", status: "Perlu Revisi", catatan: "Foto scan Surat Pengantar RT/RW kurang jelas/buram. Mohon unggah ulang.", nama_petugas: "Siti Aminah, S.AP", created_at: "2026-11-27T09:20:00Z" },

    { id: "riw-10", pengajuan_id: "pgj-4", status: "Diajukan", catatan: "Pengajuan baru masuk sistem.", nama_petugas: "Ahmad Fauzan", created_at: "2026-11-28T07:45:00Z" }
  ],

  surat_terbit: [
    {
      id: "st-1",
      pengajuan_id: "pgj-1",
      template_id: "tpl-2",
      judul_surat: "Surat Keterangan Usaha",
      nomor_surat: "503/014/411.308.08/XI/2026",
      tanggal_terbit: "2026-11-21",
      konten_final: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : Ahmad Fauzan\nNIK : 3518081508950001\nTempat / Tgl. Lahir : Nganjuk, 15 Agustus 1995\nPekerjaan : Wiraswasta\nAlamat : Jl. Imam Bonjol Gg. Tembarak IV, RT 002/RW 001\n\nAdalah benar warga Desa Tembarak yang memiliki dan menjalankan usaha dengan rincian sebagai berikut:\nNama Usaha : Warung Sembako Barokah\nBidang Usaha : Perdagangan / Sembako\nLokasi Usaha : Jl. Panglima Sudirman No. 12, Desa Tembarak\nTahun Berdiri : 2022\n\nSurat keterangan usaha ini dibuat untuk keperluan: Pengajuan Kredit Usaha Rakyat (KUR).\n\nDemikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      tte_aktif: true,
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      status_draft: false,
      created_at: "2026-11-21T10:30:00Z"
    },
    {
      id: "st-2",
      pengajuan_id: "pgj-2",
      template_id: "tpl-1",
      judul_surat: "Surat Keterangan Domisili",
      nomor_surat: "470/029/411.308.08/XI/2026",
      tanggal_terbit: "2026-11-25",
      konten_final: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak, Kecamatan Kertosono, Kabupaten Nganjuk, Provinsi Jawa Timur, menerangkan dengan sebenarnya bahwa:\n\nNama Lengkap : Ahmad Fauzan\nNIK : 3518081508950001\nNo. KK : 3518080101120045\nTempat / Tgl. Lahir : Nganjuk, 15 Agustus 1995\nJenis Kelamin : Laki-laki\nPekerjaan : Wiraswasta\nAlamat Domisili : Jl. Imam Bonjol Gg. Tembarak IV, RT 002/RW 001\nLama Tinggal : 5 Tahun (Milik Sendiri)\n\nOrang tersebut di atas adalah benar-benar penduduk yang berdomisili di wilayah Desa Tembarak. Surat keterangan ini diberikan untuk keperluan: Persyaratan Administrasi Bank.\n\nDemikian surat keterangan domisili ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.",
      tte_aktif: false,
      penandatangan_jabatan: "Kepala Desa Tembarak",
      penandatangan_nama: "Johan Harmoko",
      penandatangan_nip: "",
      status_draft: false,
      created_at: "2026-11-25T14:00:00Z"
    }
  ],

  kode_pengambilan: [
    {
      id: "kp-1",
      surat_terbit_id: "st-2",
      kode_unik: "AMB-2611-8472",
      qr_payload: "SAPA-DESA|AMB-2611-8472|470/029/411.308.08/XI/2026",
      status_pengambilan: "belum_diambil",
      waktu_diambil: null,
      nama_petugas_validasi: null,
      nama_pengambil: null,
      created_at: "2026-11-25T14:00:00Z"
    }
  ],

  berita: [
    {
      id: "brt-1",
      judul: "Digitalisasi Layanan Surat Desa Tembarak Melalui Portal SAPA DESA",
      kategori: "Teknologi & Pelayanan",
      ringkasan: "Warga Desa Tembarak kini dapat mengajukan 14 jenis surat keterangan secara daring, memantau progres 10 tahap, dan mengunduh dokumen resmi.",
      konten: "Pemerintah Desa Tembarak, Kecamatan Kertosono resmi mengoperasikan sistem SAPA DESA untuk mempermudah layanan administrasi kependudukan di 25 RT dan 10 RW. Warga dapat memilih metode pengambilan nonfisik (PDF digital) maupun pengambilan fisik dengan kode verifikasi QR di Balai Desa Tembarak.\n\nDengan hadirnya 14 layanan surat terintegrasi, warga dan pengrajin UMKM tidak perlu lagi mengantre lama di kantor desa untuk mengurus domisili, SKU, SKTM, hingga surat keterangan lainnya.",
      gambar_url: "assets/img/tembarak-pelayanan.jpg",
      penulis: "Sekretariat Desa Tembarak",
      tanggal: "2026-11-20",
      dilihat: 214
    },
    {
      id: "brt-2",
      judul: "Pengrajin Sentra Tempe & Keripik Tempe Tembarak Perkuat Daya Saing UMKM",
      kategori: "UMKM & Sentra Tempe",
      ringkasan: "Hampir 40% penduduk Desa Tembarak menekuni usaha pembuatan tempe dan industri keripik tempe berkualitas tinggi di Kecamatan Kertosono.",
      konten: "Desa Tembarak dikenal sebagai sentra tempe di wilayah Kertosono dengan perpaduan teknik fermentasi tradisional dan inovatif menggunakan bahan baku kedelai pilihan. Selain tempe segar, industri keripik tempe khas Tembarak terus berkembang pesat menembus pasar lokal hingga luar kabupaten.",
      gambar_url: "assets/img/sentra-tempe.jpg",
      penulis: "BUMDes Tembarak Mandiri",
      tanggal: "2026-11-15",
      dilihat: 264
    },
    {
      id: "brt-3",
      judul: "Layanan Kesehatan Polindes & Posyandu Balita–Lansia Aktif di 25 RT / 10 RW",
      kategori: "Kesehatan",
      ringkasan: "Pelayanan kesehatan terjangkau melalui Polindes (Puskesmas Pembantu) dan pemantauan rutin balita serta lansia oleh kader Posyandu dan PKK.",
      konten: "Polindes Desa Tembarak bersama kader Posyandu dan penggerak PKK melaksanakan pemeriksaan kesehatan rutin bulanan untuk balita, ibu hamil, dan lansia. Sinergi ini menciptakan kesadaran warga akan pentingnya perawatan kesehatan yang mudah dijangkau.",
      gambar_url: "assets/img/posyandu-desa.jpg",
      penulis: "Kader Kesehatan & PKK",
      tanggal: "2026-11-10",
      dilihat: 145
    },
    {
      id: "brt-4",
      judul: "Pavingisasi Jalan, Pengecoran Jalan Sawah & PJU Tingkatkan Akses Petani & Peternak",
      kategori: "Infrastruktur & Ekonomi",
      ringkasan: "Pemerintah Desa membangun jalan paving permukiman, pengecoran jalan sawah, dan penerangan jalan umum (PJU) bagi keamanan warga serta mobilitas tani–ternak.",
      konten: "Peningkatan infrastruktur jalan paving dan pengecoran jalan usaha tani/sawah sangat membantu aktivitas buruh tani serta peternak kambing dan sapi di Desa Tembarak. Pemasangan penerangan jalan umum (PJU) juga menjaga keamanan serta kenyamanan masyarakat pada malam hari.",
      gambar_url: "assets/img/hero-peternak.jpg",
      penulis: "Kasi Kesejahteraan",
      tanggal: "2026-11-05",
      dilihat: 192
    },
    {
      id: "brt-5",
      judul: "Pembinaan Bakat Atlet Lokal di Stadion Desa & Kolam Renang Tembarak",
      kategori: "Olahraga & Fasilitas",
      ringkasan: "Stadion Desa dan Kolam Renang Tembarak menjadi sarana utama kebugaran masyarakat, kompetisi olahraga, dan pembinaan generasi muda.",
      konten: "Keberadaan Stadion Desa, Kolam Renang, serta Taman Desa yang asri melengkapi fasilitas publik Desa Tembarak bersama lembaga pendidikan TK, SD, dan dua SMK. Sarana olahraga ini aktif digunakan masyarakat serta siswa untuk berlatih dan menumbuhkan semangat kompetisi sehat.",
      gambar_url: "assets/img/stadion-desa.jpg",
      penulis: "Karang Taruna",
      tanggal: "2026-10-28",
      dilihat: 178
    },
    {
      id: "brt-6",
      judul: "Kerja Bakti Taman Desa, Situs Candi Tembarak & Penguatan Kerukunan Warga",
      kategori: "Sosial & Budaya",
      ringkasan: "Semangat gotong royong menjaga Taman Desa, Masjid, Gereja, dan kawasan Candi Tembarak sebagai perpaduan harmoni tradisi dan modernitas.",
      konten: "Warga RW 01–10 bersama perangkat desa dan PKK rutin menjaga kebersihan Taman Desa sebagai tempat berkumpul masyarakat serta merawat harmonisasi kehidupan sosial dan keagamaan di Desa Tembarak.",
      gambar_url: "assets/img/masjid-nganjuk.jpg",
      penulis: "Sekretariat Desa Tembarak",
      tanggal: "2026-10-21",
      dilihat: 163
    }
  ],

  pengumuman: [
    {
      id: "pgn-1",
      judul: "Jadwal Pelayanan Administrasi Selama Libur Nasional",
      konten: "Pelayanan tatap muka di Balai Desa Tembarak tutup pada hari libur nasional. Pengajuan surat daring melalui SAPA DESA tetap dapat dikirim 24 jam dan akan diproses pada hari kerja berikutnya.",
      tanggal: "2026-11-25",
      prioritas: "penting",
      status_aktif: true
    },
    {
      id: "pgn-2",
      judul: "Pemutakhiran Data Kependudukan 25 RT / 10 RW Tahun 2026",
      konten: "Warga Desa Tembarak yang mengalami perubahan status keluarga, kelahiran, atau domisili dimohon melakukan pembaruan data melalui menu Profil Saya atau datang ke loket Balai Desa.",
      tanggal: "2026-11-18",
      prioritas: "normal",
      status_aktif: true
    },
    {
      id: "pgn-3",
      judul: "Pendampingan Kemasan & Pemasaran Sentra Tempe & Keripik Tempe Tembarak",
      konten: "Pemerintah Desa bersama UMKM Sentra Tempe membuka fasilitasi pengurusan Nomor Izin Berusaha (NIB), Surat Keterangan Usaha, serta pengemasan keripik tempe khas Tembarak.",
      tanggal: "2026-11-14",
      prioritas: "penting",
      status_aktif: true
    },
    {
      id: "pgn-4",
      judul: "Jadwal Layanan Polindes & Posyandu Balita–Lansia Desa Tembarak",
      konten: "Pemeriksaan kesehatan rutin dan imunisasi dilaksanakan di Polindes dan balai RW masing-masing. Warga diharapkan membawa buku KIA dan kartu identitas.",
      tanggal: "2026-11-08",
      prioritas: "normal",
      status_aktif: true
    }
  ],

  agenda: [
    { id: "ag-1", judul: "Rapat Koordinasi Perangkat, PKK & Ketua 25 RT / 10 RW", deskripsi: "Evaluasi pelayanan administrasi, PJU, dan koordinasi program kerja PKK Desa Tembarak.", tanggal: "2026-12-03", jam_mulai: "09:00", jam_selesai: "11:30", lokasi: "Balai Desa Tembarak", penanggung_jawab: "Sekretaris Desa & PKK" },
    { id: "ag-2", judul: "Posyandu Terpadu Balita & Lansia di Polindes Tembarak", deskripsi: "Pemeriksaan kesehatan rutin ibu hamil, balita, imunisasi, dan lansia bersama kader Posyandu.", tanggal: "2026-12-08", jam_mulai: "08:00", jam_selesai: "12:00", lokasi: "Polindes Desa Tembarak", penanggung_jawab: "Bidan Desa" },
    { id: "ag-3", judul: "Temu Usaha Pengrajin Sentra Tempe & Keripik Tempe", deskripsi: "Koordinasi ketersediaan bahan baku kedelai, standar fermentasi higienis, dan penguatan pemasaran UMKM.", tanggal: "2026-12-12", jam_mulai: "13:00", jam_selesai: "16:00", lokasi: "Balai Desa Tembarak", penanggung_jawab: "BUMDes & Paguyuban Tempe" },
    { id: "ag-4", judul: "Kerja Bakti Taman Desa, Stadion & Jalan Usaha Tani", deskripsi: "Pembersihan Taman Desa, perawatan area Stadion dan Kolam Renang, serta pemeliharaan jalan sawah.", tanggal: "2026-12-18", jam_mulai: "06:30", jam_selesai: "09:30", lokasi: "Taman Desa, Stadion & RT 01–25", penanggung_jawab: "Kasi Kesejahteraan" }
  ],

  statistik_desa: {
    id: "stat-1",
    tahun: 2026,
    is_sample: false,
    total_penduduk: 4280,
    jumlah_kk: 1280,
    laki_laki: 2118,
    perempuan: 2162,
    rt_count: 25,
    rw_count: 10,
    data_pendidikan: [
      { label: "SD / Sederajat", jumlah: 980 },
      { label: "SMP / Sederajat", jumlah: 1090 },
      { label: "SMA / SMK (2 SMK Desa)", jumlah: 1490 },
      { label: "Diploma / S1 / S2", jumlah: 440 },
      { label: "Belum / Tidak Sekolah", jumlah: 280 }
    ],
    data_pekerjaan: [
      { label: "Pengrajin Tempe & Keripik Tempe", jumlah: 1680 },
      { label: "Pedagang & Wirausaha", jumlah: 740 },
      { label: "Buruh Tani & Peternak", jumlah: 620 },
      { label: "Karyawan Swasta / PNS / TNI / Polri", jumlah: 410 },
      { label: "Pelajar / Mahasiswa", jumlah: 530 },
      { label: "Ibu Rumah Tangga / Lainnya", jumlah: 300 }
    ],
    data_dusun: [
      { label: "Lingk. Tembarak Induk (RW 01-03)", jumlah: 1240 },
      { label: "Sentra Tempe Tembarak (RW 04-05)", jumlah: 1120 },
      { label: "Perum Tembarak (RW 06-08)", jumlah: 1060 },
      { label: "Lingk. Tepi Brantas & Sawah (RW 09-10)", jumlah: 860 }
    ]
  },

  peta_dusun: [
    {
      id: "dusun-induk",
      nama: "Lingk. Tembarak Induk",
      rw_range: "RW 01 - RW 03",
      rt_count: 8,
      x_pct: 45,
      y_pct: 55,
      warna: "#1C5DDC",
      ikon: "landmark",
      penduduk: 1240,
      kk: 370,
      laki_laki: 612,
      perempuan: 628,
      pekerjaan_dominan: "Pedagang, Perangkat & Wirausaha",
      pendidikan_dominan: "SMA / SMK",
      potensi_badge: "Pusat Desa, PKK & Pendidikan",
      potensi_judul: "Pusat Pemerintahan, Kesehatan, Taman & Pendidikan",
      potensi_ringkas: "Kawasan inti pelayanan Balai Desa Tembarak & PKK, dilengkapi Taman Desa yang asri, layanan kesehatan Polindes & Posyandu, pendidikan TK, SD, serta 2 SMK, Masjid–Gereja, dan cagar budaya Candi Tembarak.",
      potensi_poin: [
        "Balai Desa Tembarak & Penggerak PKK Aktif",
        "Taman Desa (Ruang Terbuka & Interaksi Warga)",
        "Polindes & Posyandu Balita–Lansia",
        "Lembaga Pendidikan Lengkap: TK, SD & 2 SMK",
        "Kerukunan Masjid–Gereja & Situs Candi Tembarak"
      ],
      gambar_url: "assets/img/tembarak-pkk.jpg"
    },
    {
      id: "dusun-tempe",
      nama: "Sentra Tempe Tembarak",
      rw_range: "RW 04 - RW 05",
      rt_count: 6,
      x_pct: 22,
      y_pct: 65,
      warna: "#0B2559",
      ikon: "store",
      penduduk: 1120,
      kk: 335,
      laki_laki: 554,
      perempuan: 566,
      pekerjaan_dominan: "Pengrajin Tempe & UMKM Keripik",
      pendidikan_dominan: "SMP / SMA / SMK",
      potensi_badge: "±40% Warga Pengrajin Tempe",
      potensi_judul: "Sentra Pengrajin Tempe & Industri Keripik Tempe",
      potensi_ringkas: "Ikon ekonomi kreatif Desa Tembarak di Kecamatan Kertosono. Hampir 40% penduduk desa memproduksi tempe kedelai pilihan secara tradisional–inovatif serta olahan keripik tempe bernilai jual tinggi.",
      potensi_poin: [
        "Sentra Pengrajin Tempe Kertosono (±40% Warga)",
        "Industri Olahan Keripik Tempe Khas Tembarak",
        "Kemandirian Ekonomi UMKM & Pemasaran Kedelai"
      ],
      gambar_url: "assets/img/sentra-tempe.jpg"
    },
    {
      id: "dusun-perum",
      nama: "Perum Tembarak",
      rw_range: "RW 06 - RW 08",
      rt_count: 6,
      x_pct: 33,
      y_pct: 24,
      warna: "#D97706",
      ikon: "award",
      penduduk: 1060,
      kk: 315,
      laki_laki: 524,
      perempuan: 536,
      pekerjaan_dominan: "Wirausaha, Niaga & Karyawan",
      pendidikan_dominan: "SMA / SMK / S1",
      potensi_badge: "Stadion, Kolam Renang & Niaga",
      potensi_judul: "Fasilitas Olahraga, Perdagangan & Permukiman",
      potensi_ringkas: "Kawasan permukiman tertata dengan pavingisasi jalan dan PJU, menjadi lokasi Stadion Desa, Kolam Renang Tembarak bagi atlet muda, serta sentra perdagangan warga.",
      potensi_poin: [
        "Stadion Desa Tembarak (Sarana Atlet Muda)",
        "Kolam Renang Desa Tembarak",
        "Sentra Perdagangan & Wirausaha Modern",
        "Infrastruktur Jalan Paving & Penerangan (PJU)"
      ],
      gambar_url: "assets/img/stadion-desa.jpg"
    },
    {
      id: "dusun-brantas",
      nama: "Lingk. Tepi Brantas & Sawah",
      rw_range: "RW 09 - RW 10",
      rt_count: 5,
      x_pct: 69,
      y_pct: 45,
      warna: "#0284C7",
      ikon: "sprout",
      penduduk: 860,
      kk: 260,
      laki_laki: 428,
      perempuan: 432,
      pekerjaan_dominan: "Buruh Tani & Peternak Kambing/Sapi",
      pendidikan_dominan: "SD / SMP / SMA",
      potensi_badge: "Pertanian, Jalan Sawah & Ternak",
      potensi_judul: "Agraris Tepi Sungai Brantas & Peternakan Warga",
      potensi_ringkas: "Wilayah timur desa yang berbatasan dengan aliran Sungai Brantas. Ditopang lahan sawah produktif, pengecoran jalan usaha tani/sawah, serta peternakan kambing dan sapi warga.",
      potensi_poin: [
        "Lahan Pertanian Padi Sisi Sungai Brantas",
        "Pengecoran Jalan Usaha Tani / Jalan Sawah",
        "Sentra Peternakan Kambing & Sapi Warga"
      ],
      gambar_url: "assets/img/hero-sawah.jpg"
    }
  ],

  pengaduan_masyarakat: [
    {
      id: "wdl-1",
      nomor_wadul: "WDL-2026-0001",
      nama_pelapor: "Bapak Suyanto",
      no_hp: "085733112201",
      dusun: "Lingk. Tepi Brantas & Sawah (RW 09-10)",
      kategori: "Infrastruktur Jalan & PJU",
      judul: "Lampu PJU Tikungan Jalan Usaha Tani RW 09 Padam",
      isi_laporan: "Mohon izin melaporkan Pak Lurah, lampu penerangan jalan di tikungan jalan cor sawah RW 09 mati sejak 2 malam lalu sehingga agak gelap saat warga membawa hasil panen subuh.",
      status: "Selesai",
      tanggapan_desa: "Terima kasih atas laporannya. Tim pemeliharaan PJU desa sudah mengganti lampu dan kabel sambungan pada 10 Des 2026 dan sudah menyala kembali.",
      created_at: "2026-12-09T19:15:00Z"
    },
    {
      id: "wdl-2",
      nomor_wadul: "WDL-2026-0002",
      nama_pelapor: "Ibu Hartini",
      no_hp: "081355667788",
      dusun: "Sentra Tempe Tembarak (RW 04-05)",
      kategori: "Kebersihan & Drainase",
      judul: "Normalisasi Saluran Air Gg. Pengrajin Tempe RW 04",
      isi_laporan: "Saluran pembuangan di ujung gang RW 04 mulai dangkal saat hujan deras. Mohon koordinasi pengerukan atau kerja bakti bersama warga sentra tempe.",
      status: "Ditindaklanjuti",
      tanggapan_desa: "Laporan sudah diterima Kasi Kesejahteraan dan dijadwalkan kerja bakti normalisasi saluran bersama Ketua RW 04 akhir pekan ini.",
      created_at: "2026-12-11T08:40:00Z"
    },
    {
      id: "wdl-3",
      nomor_wadul: "WDL-2026-0003",
      nama_pelapor: "Ahmad Fauzan",
      no_hp: "081234567891",
      dusun: "Lingk. Tembarak Induk (RW 01-03)",
      kategori: "Keamanan & Ketertiban",
      judul: "Usulan Marka Kejut Dekat Taman Desa & SD Tembarak",
      isi_laporan: "Pada jam berangkat sekolah sekitar pukul 06.30–07.15 WIB cukup banyak kendaraan melaju kencang di depan Taman Desa & SD. Usul pemasangan pita penggaduh/rambu pelan.",
      status: "Diterima",
      tanggapan_desa: "Matur nuwun masukannya. Laporan telah dicatat untuk pembahasan jadwal pemasangan rambu keselamatan bersama Kasi Pemerintahan.",
      created_at: "2026-12-12T10:15:00Z"
    }
  ]
};
