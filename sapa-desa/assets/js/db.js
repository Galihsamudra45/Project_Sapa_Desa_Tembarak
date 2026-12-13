/**
 * SAPA DESA - Unified Data Access Layer (db.js)
 * Menghubungkan frontend dengan Supabase (PostgreSQL, Auth, Storage)
 * serta menyediakan simulasi data lokal ketika Supabase belum dikonfigurasi.
 */

const DB_STORAGE_KEY = "sapa_desa_database_tembarak_v11";
const AUTH_SESSION_KEY = "sapa_desa_auth_session";

const db = {
  // ==========================================
  // 1. STATE & INISIALISASI STORAGE
  // ==========================================
  initStore() {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_DATA));
      }
    } catch (e) {
      console.error("Gagal inisialisasi store:", e);
    }
  },

  getStore() {
    this.initStore();
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(INITIAL_MOCK_DATA));
      if (!Array.isArray(parsed.notif_wa)) parsed.notif_wa = [];
      return parsed;
    } catch (e) {
      const fallback = JSON.parse(JSON.stringify(INITIAL_MOCK_DATA));
      if (!Array.isArray(fallback.notif_wa)) fallback.notif_wa = [];
      return fallback;
    }
  },

  saveStore(data) {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent('sapa-data-updated'));
    } catch (e) {
      console.error("Gagal menyimpan store:", e);
    }
  },

  resetToSampleData() {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_DATA));
    window.dispatchEvent(new CustomEvent('sapa-data-updated'));
  },

  isSupabaseActive() {
    return Boolean(SupabaseManager.getClient() && SupabaseManager.isConfigured());
  },

  generateId(prefix = "id") {
    if (window.crypto && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  },

  // ==========================================
  // 2. AUTENTIKASI & SESI (WARGA & ADMIN)
  // ==========================================
  getSession() {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  setSession(session) {
    if (session) {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(AUTH_SESSION_KEY);
    }
    window.dispatchEvent(new CustomEvent('sapa-auth-changed', { detail: session }));
  },

  async login(email, password, expectedRole = null) {
    const cleanEmail = (email || "").trim().toLowerCase();
    const client = SupabaseManager.getClient();

    if (client && SupabaseManager.isConfigured()) {
      const { data, error } = await client.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) return { success: false, message: error.message };

      const { data: userRow } = await client.from('users').select('*').eq('id', data.user.id).single();
      if (userRow?.status_aktif === false) {
        await client.auth.signOut();
        return { success: false, message: "Akun Anda dinonaktifkan oleh Administrator Desa." };
      }
      const role = userRow?.role || 'warga';
      if (expectedRole && role !== expectedRole) {
        await client.auth.signOut();
        return { success: false, message: `Akun ini terdaftar sebagai ${role}, bukan ${expectedRole}.` };
      }

      let pendudukRow = null;
      if (role === 'warga') {
        const { data: pData } = await client.from('penduduk').select('*').eq('user_id', data.user.id).single();
        pendudukRow = pData;
      }

      const session = {
        isLoggedIn: true,
        authMode: 'supabase',
        user: {
          id: data.user.id,
          email: data.user.email,
          nama_lengkap: userRow?.nama_lengkap || data.user.email,
          role
        },
        penduduk: pendudukRow
      };
      this.setSession(session);
      return { success: true, session };
    }

    // Mode Database Lokal (ketika Supabase belum dikonfigurasi)
    const store = this.getStore();
    const matchedUser = store.users.find(u => u.email.toLowerCase() === cleanEmail);
    const localCreds = window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS || {};
    const expectedPass = matchedUser?.password || localCreds[cleanEmail];

    if (!matchedUser || !expectedPass || password !== expectedPass) {
      return { success: false, message: "Email atau kata sandi tidak sesuai." };
    }
    if (matchedUser.status_aktif === false) {
      return { success: false, message: "Akun Anda dinonaktifkan oleh Administrator Desa." };
    }
    if (expectedRole && matchedUser.role !== expectedRole) {
      return { success: false, message: `Akun ini memiliki hak akses ${matchedUser.role}, bukan ${expectedRole}.` };
    }

    const penduduk = store.penduduk.find(p => p.user_id === matchedUser.id) || null;
    const session = {
      isLoggedIn: true,
      authMode: 'demo',
      user: {
        id: matchedUser.id,
        email: matchedUser.email,
        nama_lengkap: matchedUser.nama_lengkap,
        role: matchedUser.role
      },
      penduduk
    };
    this.setSession(session);
    return { success: true, session };
  },

  async registerWarga(payload) {
    const { email, password, nama_lengkap, nik, no_kk, tempat_lahir, tanggal_lahir, jenis_kelamin, pekerjaan, alamat, rt, rw, dusun, no_telepon } = payload;

    if (!/^\d{16}$/.test(nik)) return { success: false, message: "NIK harus terdiri dari 16 digit angka." };
    if (!/^\d{16}$/.test(no_kk)) return { success: false, message: "Nomor KK harus terdiri dari 16 digit angka." };
    if (!password || password.length < 6) return { success: false, message: "Kata sandi minimal 6 karakter." };

    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      const { data, error } = await client.auth.signUp({ email: email.trim().toLowerCase(), password });
      if (error) return { success: false, message: error.message };
      if (data.user) {
        await client.from('users').upsert([{ id: data.user.id, email: email.trim().toLowerCase(), nama_lengkap, role: 'warga' }]);
        const { data: pData, error: pErr } = await client.from('penduduk').insert([{
          user_id: data.user.id, nik, no_kk, nama_lengkap, tempat_lahir, tanggal_lahir, jenis_kelamin, pekerjaan, alamat, rt, rw, dusun, no_telepon
        }]).select().single();
        if (pErr) return { success: false, message: pErr.message };

        const session = {
          isLoggedIn: true,
          authMode: 'supabase',
          user: { id: data.user.id, email: email.trim().toLowerCase(), nama_lengkap, role: 'warga' },
          penduduk: pData
        };
        this.setSession(session);
        return { success: true, session };
      }
    }

    // Simulasi Lokal
    const store = this.getStore();
    if (store.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { success: false, message: "Email sudah terdaftar." };
    }
    if (store.penduduk.some(p => p.nik === nik)) {
      return { success: false, message: "NIK sudah terdaftar pada akun lain." };
    }

    const userId = this.generateId("user-warga");
    const newUser = {
      id: userId,
      email: email.trim().toLowerCase(),
      password,
      nama_lengkap,
      role: "warga",
      status_aktif: true
    };
    const newPenduduk = {
      id: this.generateId("pend"),
      user_id: userId,
      nik,
      no_kk,
      nama_lengkap,
      tempat_lahir: tempat_lahir || "-",
      tanggal_lahir: tanggal_lahir || "1995-01-01",
      jenis_kelamin: jenis_kelamin || "Laki-laki",
      agama: "Islam",
      status_perkawinan: "Belum Kawin",
      pekerjaan: pekerjaan || "-",
      pendidikan: "SMA/SMK",
      alamat,
      rt: rt || "001",
      rw: rw || "001",
      dusun: dusun || "Tembarak Induk",
      no_telepon
    };

    store.users.push(newUser);
    store.penduduk.push(newPenduduk);
    this.saveStore(store);

    const session = {
      isLoggedIn: true,
      authMode: 'demo',
      user: { id: newUser.id, email: newUser.email, nama_lengkap: newUser.nama_lengkap, role: "warga" },
      penduduk: newPenduduk
    };
    this.setSession(session);
    return { success: true, session };
  },

  async logout() {
    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      try { await client.auth.signOut(); } catch (e) {}
    }
    this.setSession(null);
  },

  async updatePendudukProfile(pendudukId, updates) {
    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      const { data, error } = await client.from('penduduk').update(updates).eq('id', pendudukId).select().single();
      if (!error && data) {
        const sess = this.getSession();
        if (sess && sess.penduduk?.id === pendudukId) {
          sess.penduduk = data;
          sess.user.nama_lengkap = data.nama_lengkap;
          this.setSession(sess);
        }
        return data;
      }
    }
    const store = this.getStore();
    const idx = store.penduduk.findIndex(p => p.id === pendudukId);
    if (idx !== -1) {
      store.penduduk[idx] = { ...store.penduduk[idx], ...updates };
      const uIdx = store.users.findIndex(u => u.id === store.penduduk[idx].user_id);
      if (uIdx !== -1 && updates.nama_lengkap) {
        store.users[uIdx].nama_lengkap = updates.nama_lengkap;
      }
      this.saveStore(store);
      const sess = this.getSession();
      if (sess && sess.penduduk?.id === pendudukId) {
        sess.penduduk = store.penduduk[idx];
        sess.user.nama_lengkap = store.penduduk[idx].nama_lengkap;
        this.setSession(sess);
      }
      return store.penduduk[idx];
    }
    return null;
  },

  async requestPasswordReset({ email, verifyId = "", newPassword = "" }) {
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!cleanEmail) return { success: false, message: "Alamat email wajib diisi." };

    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      const redirectTo = window.location?.origin ? `${window.location.origin}${window.location.pathname || "/"}` : undefined;
      const { error } = await client.auth.resetPasswordForEmail(
        cleanEmail,
        redirectTo ? { redirectTo } : undefined
      );
      if (error) return { success: false, message: error.message };
      return {
        success: true,
        mode: "supabase",
        message: "Link atur ulang kata sandi telah dikirim ke email Anda. Silakan cek kotak masuk atau folder spam."
      };
    }

    // Mode Database Lokal
    const store = this.getStore();
    const uIdx = store.users.findIndex(u => u.email.toLowerCase() === cleanEmail);
    if (uIdx === -1) {
      return { success: false, message: "Email atau data verifikasi tidak cocok." };
    }
    const user = store.users[uIdx];
    if (user.role === "admin") {
      return {
        success: false,
        message: "Pemulihan sandi Admin di mode lokal harus melalui Admin Desa lain, Pengaturan Sistem, atau Environment Variables Vercel."
      };
    }
    const pend = store.penduduk.find(p => p.user_id === user.id);
    const verifyDigits = String(verifyId || "").replace(/\D/g, "");
    const pendTelpDigits = String(pend?.no_telepon || "").replace(/\D/g, "");
    const isMatched = Boolean(
      pend &&
      verifyDigits &&
      (verifyDigits === String(pend.nik || "") ||
        (pendTelpDigits && verifyDigits === pendTelpDigits) ||
        (pendTelpDigits.startsWith("0") && verifyDigits === `62${pendTelpDigits.slice(1)}`))
    );
    if (!isMatched) {
      return { success: false, message: "NIK atau Nomor HP/WA tidak cocok dengan akun email tersebut." };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: "Kata sandi baru minimal 6 karakter." };
    }

    store.users[uIdx].password = newPassword;
    if (window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS) {
      window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[cleanEmail] = newPassword;
    }
    this.saveStore(store);
    return {
      success: true,
      mode: "local",
      message: "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda."
    };
  },

  async completeSupabasePasswordRecovery(newPassword) {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: "Kata sandi baru minimal 6 karakter." };
    }
    const client = SupabaseManager.getClient();
    if (!client || !SupabaseManager.isConfigured()) {
      return { success: false, message: "Koneksi Supabase belum dikonfigurasi." };
    }
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) return { success: false, message: error.message };
    return { success: true, message: "Kata sandi baru berhasil disimpan. Silakan masuk dengan sandi baru." };
  },

  async changeOwnPassword(currentPassword, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: "Kata sandi baru minimal 6 karakter." };
    }
    const sess = this.getSession();
    if (!sess?.isLoggedIn || !sess.user?.email) {
      return { success: false, message: "Sesi login tidak valid." };
    }
    const cleanEmail = sess.user.email.trim().toLowerCase();
    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      if (currentPassword) {
        const { error: checkErr } = await client.auth.signInWithPassword({ email: cleanEmail, password: currentPassword });
        if (checkErr) return { success: false, message: "Kata sandi saat ini tidak sesuai." };
      }
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) return { success: false, message: error.message };
      return { success: true, message: "Kata sandi akun berhasil diperbarui." };
    }

    const store = this.getStore();
    const uIdx = store.users.findIndex(u => u.id === sess.user.id || u.email.toLowerCase() === cleanEmail);
    if (uIdx === -1) return { success: false, message: "Data akun tidak ditemukan." };
    const localCreds = window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS || {};
    const expectedOld = store.users[uIdx].password || localCreds[cleanEmail];
    if (!expectedOld || currentPassword !== expectedOld) {
      return { success: false, message: "Kata sandi saat ini tidak sesuai." };
    }
    store.users[uIdx].password = newPassword;
    if (window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS) {
      window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[cleanEmail] = newPassword;
    }
    this.saveStore(store);
    return { success: true, message: "Kata sandi akun berhasil diperbarui." };
  },

  // ==========================================
  // 3. DATA PORTAL PUBLIK
  // ==========================================
  async getProfilDesa() {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.from('profil_desa').select('*').limit(1).single();
        if (!error && data) return data;
      } catch (e) {}
    }
    return this.getStore().profil_desa;
  },

  async saveProfilDesa(profil) {
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('profil_desa').upsert([profil]); } catch (e) {}
    }
    const store = this.getStore();
    store.profil_desa = { ...store.profil_desa, ...profil };
    this.saveStore(store);
    return store.profil_desa;
  },

  async getKontakDesa() {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.from('kontak_desa').select('*').limit(1).single();
        if (!error && data) return data;
      } catch (e) {}
    }
    return this.getStore().kontak_desa;
  },

  async saveKontakDesa(kontak) {
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('kontak_desa').upsert([kontak]); } catch (e) {}
    }
    const store = this.getStore();
    store.kontak_desa = { ...store.kontak_desa, ...kontak };
    this.saveStore(store);
    return store.kontak_desa;
  },

  async getPerangkatDesa() {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.from('perangkat_desa').select('*').order('urutan');
        if (!error && data?.length) return data;
      } catch (e) {}
    }
    return [...this.getStore().perangkat_desa].sort((a, b) => (a.urutan || 99) - (b.urutan || 99));
  },

  async getGaleriDesa() {
    const store = this.getStore();
    return store.galeri_desa || INITIAL_MOCK_DATA.galeri_desa || [];
  },

  async getPotensiDesa() {
    const store = this.getStore();
    return store.potensi_desa || INITIAL_MOCK_DATA.potensi_desa || [];
  },

  async getBerita(limit = null) {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        let q = client.from('berita').select('*').order('tanggal', { ascending: false });
        if (limit) q = q.limit(limit);
        const { data, error } = await q;
        if (!error && data?.length) return data;
      } catch (e) {}
    }
    const sorted = [...this.getStore().berita].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
    return limit ? sorted.slice(0, limit) : sorted;
  },

  async saveBerita(item) {
    const store = this.getStore();
    const record = { ...item, id: item.id || this.generateId("brt"), tanggal: item.tanggal || new Date().toISOString().split('T')[0], dilihat: item.dilihat || 0 };
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('berita').upsert([record]); } catch (e) {}
    }
    const idx = store.berita.findIndex(b => b.id === record.id);
    if (idx !== -1) store.berita[idx] = record;
    else store.berita.unshift(record);
    this.saveStore(store);
    return record;
  },

  async deleteBerita(id) {
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('berita').delete().eq('id', id); } catch (e) {}
    }
    const store = this.getStore();
    store.berita = store.berita.filter(b => b.id !== id);
    this.saveStore(store);
  },

  async getPengumuman() {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.from('pengumuman').select('*').order('tanggal', { ascending: false });
        if (!error && data?.length) return data;
      } catch (e) {}
    }
    return [...this.getStore().pengumuman].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  },

  async savePengumuman(item) {
    const store = this.getStore();
    const record = { ...item, id: item.id || this.generateId("pgn"), tanggal: item.tanggal || new Date().toISOString().split('T')[0], status_aktif: item.status_aktif !== false };
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('pengumuman').upsert([record]); } catch (e) {}
    }
    const idx = store.pengumuman.findIndex(p => p.id === record.id);
    if (idx !== -1) store.pengumuman[idx] = record;
    else store.pengumuman.unshift(record);
    this.saveStore(store);
    return record;
  },

  async deletePengumuman(id) {
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('pengumuman').delete().eq('id', id); } catch (e) {}
    }
    const store = this.getStore();
    store.pengumuman = store.pengumuman.filter(p => p.id !== id);
    this.saveStore(store);
  },

  async getAgenda() {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.from('agenda').select('*').order('tanggal', { ascending: true });
        if (!error && data?.length) return data;
      } catch (e) {}
    }
    return [...this.getStore().agenda].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
  },

  async getStatistik() {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.from('statistik_desa').select('*').limit(1).single();
        if (!error && data) return data;
      } catch (e) {}
    }
    return this.getStore().statistik_desa || INITIAL_MOCK_DATA.statistik_desa;
  },

  async getPetaDusun() {
    const store = this.getStore();
    return Array.isArray(store.peta_dusun) && store.peta_dusun.length
      ? store.peta_dusun
      : INITIAL_MOCK_DATA.peta_dusun;
  },

  async getPengaduan() {
    const store = this.getStore();
    const list = Array.isArray(store.pengaduan_masyarakat)
      ? store.pengaduan_masyarakat
      : [...(INITIAL_MOCK_DATA.pengaduan_masyarakat || [])];
    return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async createPengaduan(payload) {
    const store = this.getStore();
    if (!Array.isArray(store.pengaduan_masyarakat)) {
      store.pengaduan_masyarakat = [...(INITIAL_MOCK_DATA.pengaduan_masyarakat || [])];
    }
    const year = new Date().getFullYear();
    const seq = String(store.pengaduan_masyarakat.length + 1).padStart(4, "0");
    const record = {
      id: this.generateId("wdl"),
      nomor_wadul: `WDL-${year}-${seq}`,
      nama_pelapor: (payload.nama_pelapor || "").trim(),
      no_hp: (payload.no_hp || "").trim(),
      dusun: payload.dusun || "Lingk. Tembarak Induk (RW 01-03)",
      kategori: payload.kategori || "Umum",
      judul: (payload.judul || "").trim(),
      isi_laporan: (payload.isi_laporan || "").trim(),
      status: "Diterima",
      tanggapan_desa: "Laporan masuk dan sedang diteruskan kepada Kepala Desa serta perangkat terkait.",
      created_at: new Date().toISOString()
    };
    store.pengaduan_masyarakat.unshift(record);
    this.saveStore(store);
    return record;
  },

  async updatePengaduanStatus(id, status, tanggapan = "") {
    const store = this.getStore();
    if (!Array.isArray(store.pengaduan_masyarakat)) return null;
    const idx = store.pengaduan_masyarakat.findIndex(x => x.id === id);
    if (idx === -1) return null;
    store.pengaduan_masyarakat[idx].status = status;
    if (tanggapan && tanggapan.trim()) {
      store.pengaduan_masyarakat[idx].tanggapan_desa = tanggapan.trim();
    }
    store.pengaduan_masyarakat[idx].updated_at = new Date().toISOString();
    this.saveStore(store);
    return store.pengaduan_masyarakat[idx];
  },

  // ==========================================
  // 4. JENIS SURAT, PERSYARATAN & TEMPLATE
  // ==========================================
  async getJenisSurat(onlyActive = false) {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        let q = client.from('jenis_surat').select('*').order('urutan');
        if (onlyActive) q = q.eq('status_aktif', true);
        const { data, error } = await q;
        if (!error && data?.length) return data;
      } catch (e) {}
    }
    let list = [...this.getStore().jenis_surat].sort((a, b) => (a.urutan || 99) - (b.urutan || 99));
    if (onlyActive) list = list.filter(j => j.status_aktif !== false);
    return list;
  },

  async saveJenisSurat(item) {
    const store = this.getStore();
    const record = {
      ...item,
      id: item.id || this.generateId("js"),
      form_fields: Array.isArray(item.form_fields) ? item.form_fields : [],
      prosedur: Array.isArray(item.prosedur) ? item.prosedur : [],
      status_aktif: item.status_aktif !== false
    };
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('jenis_surat').upsert([record]); } catch (e) {}
    }
    const idx = store.jenis_surat.findIndex(j => j.id === record.id);
    if (idx !== -1) store.jenis_surat[idx] = record;
    else store.jenis_surat.push(record);
    this.saveStore(store);
    return record;
  },

  async deleteJenisSurat(id) {
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('jenis_surat').delete().eq('id', id); } catch (e) {}
    }
    const store = this.getStore();
    store.jenis_surat = store.jenis_surat.filter(j => j.id !== id);
    store.persyaratan_surat = store.persyaratan_surat.filter(p => p.jenis_surat_id !== id);
    this.saveStore(store);
  },

  async getPersyaratanSurat(jenisSuratId = null) {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        let q = client.from('persyaratan_surat').select('*').order('urutan');
        if (jenisSuratId) q = q.eq('jenis_surat_id', jenisSuratId);
        const { data, error } = await q;
        if (!error && data) return data;
      } catch (e) {}
    }
    let list = this.getStore().persyaratan_surat;
    if (jenisSuratId) list = list.filter(p => p.jenis_surat_id === jenisSuratId);
    return [...list].sort((a, b) => (a.urutan || 99) - (b.urutan || 99));
  },

  async savePersyaratanSurat(item) {
    const store = this.getStore();
    const record = {
      ...item,
      id: item.id || this.generateId("req"),
      format_diizinkan: item.format_diizinkan || "pdf,jpg,jpeg,png",
      maks_ukuran_kb: Number(item.maks_ukuran_kb) || 2048,
      wajib: item.wajib !== false
    };
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('persyaratan_surat').upsert([record]); } catch (e) {}
    }
    const idx = store.persyaratan_surat.findIndex(p => p.id === record.id);
    if (idx !== -1) store.persyaratan_surat[idx] = record;
    else store.persyaratan_surat.push(record);
    this.saveStore(store);
    return record;
  },

  async deletePersyaratanSurat(id) {
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('persyaratan_surat').delete().eq('id', id); } catch (e) {}
    }
    const store = this.getStore();
    store.persyaratan_surat = store.persyaratan_surat.filter(p => p.id !== id);
    this.saveStore(store);
  },

  async getTemplateSurat(jenisSuratId = null) {
    const client = SupabaseManager.getClient();
    if (client) {
      try {
        let q = client.from('template_surat').select('*');
        if (jenisSuratId) q = q.eq('jenis_surat_id', jenisSuratId);
        const { data, error } = await q;
        if (!error && data?.length) return data;
      } catch (e) {}
    }
    let list = this.getStore().template_surat;
    if (jenisSuratId) list = list.filter(t => t.jenis_surat_id === jenisSuratId);
    return list;
  },

  async saveTemplateSurat(item) {
    const store = this.getStore();
    const record = { ...item, id: item.id || this.generateId("tpl"), status_aktif: true };
    const client = SupabaseManager.getClient();
    if (client) {
      try { await client.from('template_surat').upsert([record]); } catch (e) {}
    }
    const idx = store.template_surat.findIndex(t => t.id === record.id);
    if (idx !== -1) store.template_surat[idx] = record;
    else store.template_surat.push(record);
    this.saveStore(store);
    return record;
  },

  // ==========================================
  // 5. PENGAJUAN SURAT, DOKUMEN & TRACKING
  // ==========================================
  async fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  async getPengajuanList(filters = {}) {
    const store = this.getStore();
    let list = [...store.pengajuan_surat];

    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      try {
        let q = client.from('pengajuan_surat').select('*').order('tanggal_diajukan', { ascending: false });
        if (filters.penduduk_id) q = q.eq('penduduk_id', filters.penduduk_id);
        const { data, error } = await q;
        if (!error && data) list = data;
      } catch (e) {}
    }

    if (filters.penduduk_id) list = list.filter(p => p.penduduk_id === filters.penduduk_id);
    if (filters.status && filters.status !== 'semua') list = list.filter(p => p.status === filters.status);
    if (filters.jenis_surat_id && filters.jenis_surat_id !== 'semua') list = list.filter(p => p.jenis_surat_id === filters.jenis_surat_id);
    if (filters.tanggal) list = list.filter(p => (p.tanggal_diajukan || "").startsWith(filters.tanggal));
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(p => {
        const pend = store.penduduk.find(x => x.id === p.penduduk_id);
        const js = store.jenis_surat.find(x => x.id === p.jenis_surat_id);
        return (
          (p.nomor_tiket || "").toLowerCase().includes(q) ||
          (pend?.nama_lengkap || "").toLowerCase().includes(q) ||
          (pend?.nik || "").includes(q) ||
          (js?.nama_surat || "").toLowerCase().includes(q)
        );
      });
    }

    // Hydrate relations
    return list
      .sort((a, b) => new Date(b.tanggal_diajukan) - new Date(a.tanggal_diajukan))
      .map(p => this.hydratePengajuan(p, store));
  },

  _buildAutoNotifSummary({ tiket, namaPemohon, namaSurat, metode, status, catatan, nomorSurat, kodeAmbil, penerima, tujuan = "warga" }) {
    const modeLabel = metode === "fisik" ? "Fisik (Kantor Desa)" : "Nonfisik (PDF + TTE)";
    if (tujuan === "admin") {
      return `[SAPA DESA - PENGAJUAN ${status.toUpperCase()}] Tiket ${tiket} (${namaSurat} • ${modeLabel}) dari ${namaPemohon}.${catatan ? ` Catatan: ${catatan}` : ""}`;
    }
    if (status === "Terbit Digital") {
      return `[SAPA DESA - TERBIT DIGITAL] Surat ${namaSurat} (Tiket ${tiket}, No. ${nomorSurat || "-"}) telah terbit dengan TTE Kepala Desa dan siap diunduh di menu Dokumen Saya.`;
    }
    if (status === "Siap Diambil") {
      return `[SAPA DESA - SIAP DIAMBIL] Surat fisik ${namaSurat} (Tiket ${tiket}, No. ${nomorSurat || "-"}) siap diambil di Kantor Desa Tembarak. Kode Pengambilan: ${kodeAmbil || "-"}.`;
    }
    if (status === "Selesai") {
      return `[SAPA DESA - SELESAI] Surat ${namaSurat} (Tiket ${tiket}) telah diserahkan kepada ${penerima || namaPemohon}.`;
    }
    if (status === "Perlu Revisi") {
      return `[SAPA DESA - PERLU REVISI] Pengajuan ${namaSurat} (Tiket ${tiket}) memerlukan perbaikan: ${catatan || "Mohon unggah ulang berkas perbaikan."}`;
    }
    return `[SAPA DESA - STATUS ${status.toUpperCase()}] Pengajuan ${namaSurat} (Tiket ${tiket}) kini berstatus ${status}.${catatan ? ` Catatan: ${catatan}` : ""}`;
  },

  _appendWaNotifToStore(store, { pengajuan_id, tujuan = "warga", target_phone = "", status_terkait = "", pesan = "", pengirim = "Sistem SAPA DESA", created_at = null }) {
    if (!Array.isArray(store.notif_wa)) store.notif_wa = [];
    const entry = {
      id: this.generateId("wa"),
      pengajuan_id,
      tujuan,
      target_phone: target_phone || "",
      status_terkait: status_terkait || "",
      pesan: pesan || "",
      pengirim: pengirim || "Sistem SAPA DESA",
      created_at: created_at || new Date().toISOString()
    };
    store.notif_wa.push(entry);
    return entry;
  },

  async recordWaNotif({ pengajuan_id, tujuan = "warga", target_phone = "", status_terkait = "", pesan = "", pengirim = "Sistem SAPA DESA" }) {
    const store = this.getStore();
    const entry = this._appendWaNotifToStore(store, { pengajuan_id, tujuan, target_phone, status_terkait, pesan, pengirim });
    this.saveStore(store);
    return entry;
  },

  hydratePengajuan(p, store) {
    const penduduk = store.penduduk.find(x => x.id === p.penduduk_id) || {};
    const jenis_surat = store.jenis_surat.find(x => x.id === p.jenis_surat_id) || {};
    const dokumen = store.dokumen_pengajuan.filter(d => d.pengajuan_id === p.id);
    const riwayat = store.riwayat_status.filter(r => r.pengajuan_id === p.id).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    const surat_terbit = store.surat_terbit.find(s => s.pengajuan_id === p.id) || null;
    const kode_pengambilan = surat_terbit ? (store.kode_pengambilan.find(k => k.surat_terbit_id === surat_terbit.id) || null) : null;
    const storedNotifs = (store.notif_wa || [])
      .filter(n => n.pengajuan_id === p.id)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    const adminWa = store.kontak_desa?.whatsapp || "6285871668132";
    const notif_wa = storedNotifs.length > 0
      ? storedNotifs
      : riwayat.map((r, idx) => {
          const toAdmin = r.status === "Diajukan" || String(r.nama_petugas || "").toLowerCase().includes("warga");
          return {
            id: `wa-derived-${p.id}-${idx}`,
            pengajuan_id: p.id,
            tujuan: toAdmin ? "admin" : "warga",
            target_phone: toAdmin ? adminWa : (penduduk.no_telepon || ""),
            status_terkait: r.status,
            pesan: this._buildAutoNotifSummary({
              tiket: p.nomor_tiket,
              namaPemohon: penduduk.nama_lengkap || "Warga",
              namaSurat: jenis_surat.nama_surat || "Surat Keterangan",
              metode: p.metode_pengambilan,
              status: r.status,
              catatan: r.catatan,
              nomorSurat: surat_terbit?.nomor_surat,
              kodeAmbil: kode_pengambilan?.kode_unik,
              tujuan: toAdmin ? "admin" : "warga"
            }),
            pengirim: r.nama_petugas || "Sistem SAPA DESA",
            created_at: r.created_at
          };
        });
    return { ...p, penduduk, jenis_surat, dokumen, riwayat, surat_terbit, kode_pengambilan, notif_wa };
  },

  async getPengajuanById(id) {
    const store = this.getStore();
    const p = store.pengajuan_surat.find(x => x.id === id || x.nomor_tiket === id);
    if (!p) return null;
    return this.hydratePengajuan(p, store);
  },

  async createPengajuan({ penduduk_id, jenis_surat_id, metode_pengambilan, data_formulir, keperluan, files = [] }) {
    const store = this.getStore();
    const penduduk = store.penduduk.find(p => p.id === penduduk_id);
    const now = new Date().toISOString();
    const tiket = `REG-${new Date().getFullYear()}-${String(store.pengajuan_surat.length + 1).padStart(4, '0')}`;
    const pengajuanId = this.generateId("pgj");

    const newPengajuan = {
      id: pengajuanId,
      nomor_tiket: tiket,
      penduduk_id,
      jenis_surat_id,
      metode_pengambilan,
      data_formulir: data_formulir || {},
      keperluan: keperluan || data_formulir?.keperluan || "-",
      status: "Diajukan",
      catatan_petugas: "Pengajuan berhasil diterima sistem dan menunggu pemeriksaan petugas.",
      tanggal_diajukan: now,
      updated_at: now
    };

    const uploadedDocs = [];
    const client = SupabaseManager.getClient();
    const sess = this.getSession();

    for (const item of files) {
      let storagePath = `local/${pengajuanId}/${item.file.name}`;
      let dataUrl = "";
      if (client && SupabaseManager.isConfigured() && sess?.user?.id) {
        const path = `${sess.user.id}/${pengajuanId}/${Date.now()}_${item.file.name}`;
        const { error: upErr } = await client.storage.from('dokumen-warga').upload(path, item.file);
        if (!upErr) storagePath = path;
      } else {
        // Simpan preview lokal (batasi agar localStorage tidak penuh)
        if (item.file.size <= 1024 * 1024) {
          dataUrl = await this.fileToDataUrl(item.file);
        }
      }
      uploadedDocs.push({
        id: this.generateId("dok"),
        pengajuan_id: pengajuanId,
        persyaratan_id: item.persyaratan_id,
        nama_dokumen: item.nama_dokumen,
        nama_file: item.file.name,
        storage_path: storagePath,
        mime_type: item.file.type || "application/octet-stream",
        ukuran_bytes: item.file.size,
        versi: 1,
        status_validasi: "menunggu",
        data_url: dataUrl,
        uploaded_at: now
      });
    }

    const initialHistory = {
      id: this.generateId("riw"),
      pengajuan_id: pengajuanId,
      status: "Diajukan",
      catatan: "Pengajuan surat dikirim oleh warga.",
      nama_petugas: penduduk?.nama_lengkap || "Warga",
      created_at: now
    };

    if (client && SupabaseManager.isConfigured()) {
      try {
        await client.from('pengajuan_surat').insert([{
          id: newPengajuan.id,
          nomor_tiket: newPengajuan.nomor_tiket,
          penduduk_id: newPengajuan.penduduk_id,
          jenis_surat_id: newPengajuan.jenis_surat_id,
          metode_pengambilan: newPengajuan.metode_pengambilan,
          data_formulir: newPengajuan.data_formulir,
          keperluan: newPengajuan.keperluan,
          status: newPengajuan.status,
          catatan_petugas: newPengajuan.catatan_petugas
        }]);
        if (uploadedDocs.length) {
          await client.from('dokumen_pengajuan').insert(uploadedDocs.map(({ data_url, ...rest }) => rest));
        }
        await client.from('riwayat_status').insert([{
          pengajuan_id: pengajuanId,
          status: "Diajukan",
          catatan: initialHistory.catatan,
          nama_petugas: initialHistory.nama_petugas
        }]);
      } catch (e) {
        console.warn("Supabase insert pengajuan error:", e);
      }
    }

    store.pengajuan_surat.unshift(newPengajuan);
    store.dokumen_pengajuan.push(...uploadedDocs);
    store.riwayat_status.push(initialHistory);
    const jenisObj = store.jenis_surat.find(j => j.id === jenis_surat_id) || {};
    this._appendWaNotifToStore(store, {
      pengajuan_id: pengajuanId,
      tujuan: "admin",
      target_phone: store.kontak_desa?.whatsapp || "6285871668132",
      status_terkait: "Diajukan",
      pesan: this._buildAutoNotifSummary({
        tiket,
        namaPemohon: penduduk?.nama_lengkap || "Warga",
        namaSurat: jenisObj.nama_surat || "Surat Keterangan",
        metode: metode_pengambilan,
        status: "Diajukan",
        catatan: newPengajuan.keperluan,
        tujuan: "admin"
      }),
      pengirim: penduduk?.nama_lengkap || "Warga",
      created_at: now
    });
    this.saveStore(store);
    return this.hydratePengajuan(newPengajuan, store);
  },

  async uploadRevisiDokumen(pengajuanId, persyaratanId, namaDokumen, file, catatanWarga = "") {
    const store = this.getStore();
    const pIdx = store.pengajuan_surat.findIndex(p => p.id === pengajuanId);
    if (pIdx === -1) return null;

    const now = new Date().toISOString();
    const existingDocs = store.dokumen_pengajuan.filter(d => d.pengajuan_id === pengajuanId && d.persyaratan_id === persyaratanId);
    const nextVersion = existingDocs.length + 1;
    let dataUrl = "";
    if (file.size <= 1024 * 1024) {
      dataUrl = await this.fileToDataUrl(file);
    }

    const newDoc = {
      id: this.generateId("dok"),
      pengajuan_id: pengajuanId,
      persyaratan_id: persyaratanId,
      nama_dokumen: namaDokumen,
      nama_file: file.name,
      storage_path: `local/${pengajuanId}/${file.name}`,
      mime_type: file.type || "application/octet-stream",
      ukuran_bytes: file.size,
      versi: nextVersion,
      status_validasi: "menunggu",
      data_url: dataUrl,
      uploaded_at: now
    };

    store.dokumen_pengajuan.push(newDoc);
    store.pengajuan_surat[pIdx].status = "Sedang Diverifikasi";
    store.pengajuan_surat[pIdx].catatan_petugas = catatanWarga
      ? `Warga mengunggah dokumen perbaikan (${catatanWarga}).`
      : "Warga telah mengunggah ulang dokumen perbaikan.";
    store.pengajuan_surat[pIdx].updated_at = now;

    store.riwayat_status.push({
      id: this.generateId("riw"),
      pengajuan_id: pengajuanId,
      status: "Sedang Diverifikasi",
      catatan: `Dokumen revisi diunggah (${file.name} v${nextVersion}). ${catatanWarga}`,
      nama_petugas: "Warga (Perbaikan Berkas)",
      created_at: now
    });

    const pObjRev = store.pengajuan_surat[pIdx];
    const pendRev = store.penduduk.find(x => x.id === pObjRev.penduduk_id) || {};
    const jenisRev = store.jenis_surat.find(x => x.id === pObjRev.jenis_surat_id) || {};
    this._appendWaNotifToStore(store, {
      pengajuan_id: pengajuanId,
      tujuan: "admin",
      target_phone: store.kontak_desa?.whatsapp || "6285871668132",
      status_terkait: "Sedang Diverifikasi",
      pesan: this._buildAutoNotifSummary({
        tiket: pObjRev.nomor_tiket,
        namaPemohon: pendRev.nama_lengkap || "Warga",
        namaSurat: jenisRev.nama_surat || "Surat Keterangan",
        metode: pObjRev.metode_pengambilan,
        status: "Perbaikan Berkas",
        catatan: `${file.name} v${nextVersion}${catatanWarga ? ` - ${catatanWarga}` : ""}`,
        tujuan: "admin"
      }),
      pengirim: pendRev.nama_lengkap || "Warga",
      created_at: now
    });

    this.saveStore(store);
    return this.hydratePengajuan(store.pengajuan_surat[pIdx], store);
  },

  async updateStatusPengajuan(pengajuanId, newStatus, catatan = "", namaPetugas = "Petugas Administrasi") {
    const store = this.getStore();
    const idx = store.pengajuan_surat.findIndex(p => p.id === pengajuanId);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    store.pengajuan_surat[idx].status = newStatus;
    store.pengajuan_surat[idx].catatan_petugas = catatan;
    store.pengajuan_surat[idx].updated_at = now;

    if (newStatus === 'Disetujui' || newStatus === 'Diproses') {
      store.dokumen_pengajuan.forEach(d => {
        if (d.pengajuan_id === pengajuanId && d.status_validasi === 'menunggu') {
          d.status_validasi = 'valid';
        }
      });
    } else if (newStatus === 'Perlu Revisi') {
      store.dokumen_pengajuan.forEach(d => {
        if (d.pengajuan_id === pengajuanId) d.status_validasi = 'revisi';
      });
    }

    store.riwayat_status.push({
      id: this.generateId("riw"),
      pengajuan_id: pengajuanId,
      status: newStatus,
      catatan: catatan || `Status diperbarui menjadi ${newStatus}`,
      nama_petugas: namaPetugas,
      created_at: now
    });

    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      try {
        await client.from('pengajuan_surat').update({ status: newStatus, catatan_petugas: catatan, updated_at: now }).eq('id', pengajuanId);
        await client.from('riwayat_status').insert([{ pengajuan_id: pengajuanId, status: newStatus, catatan, nama_petugas: namaPetugas }]);
      } catch (e) {}
    }

    const pUpdated = store.pengajuan_surat[idx];
    const pendUpd = store.penduduk.find(x => x.id === pUpdated.penduduk_id) || {};
    const jenisUpd = store.jenis_surat.find(x => x.id === pUpdated.jenis_surat_id) || {};
    this._appendWaNotifToStore(store, {
      pengajuan_id: pengajuanId,
      tujuan: "warga",
      target_phone: pendUpd.no_telepon || "",
      status_terkait: newStatus,
      pesan: this._buildAutoNotifSummary({
        tiket: pUpdated.nomor_tiket,
        namaPemohon: pendUpd.nama_lengkap || "Warga",
        namaSurat: jenisUpd.nama_surat || "Surat Keterangan",
        metode: pUpdated.metode_pengambilan,
        status: newStatus,
        catatan,
        tujuan: "warga"
      }),
      pengirim: namaPetugas,
      created_at: now
    });

    this.saveStore(store);
    return this.hydratePengajuan(store.pengajuan_surat[idx], store);
  },

  // ==========================================
  // 6. PROSES SURAT, PENERBITAN, KODE PENGAMBILAN
  // ==========================================
  async saveDraftSurat(pengajuanId, suratPayload, namaPetugas = "Petugas Administrasi") {
    const store = this.getStore();
    const now = new Date().toISOString();
    let existingIdx = store.surat_terbit.findIndex(s => s.pengajuan_id === pengajuanId);

    const record = {
      id: existingIdx !== -1 ? store.surat_terbit[existingIdx].id : this.generateId("st"),
      pengajuan_id: pengajuanId,
      template_id: suratPayload.template_id || null,
      judul_surat: suratPayload.judul_surat || "",
      nomor_surat: suratPayload.nomor_surat,
      tanggal_terbit: suratPayload.tanggal_terbit || now.split('T')[0],
      konten_final: suratPayload.konten_final,
      konten_html: suratPayload.konten_html || null,
      format_surat: suratPayload.format_surat || null,
      tte_aktif: Boolean(suratPayload.tte_aktif),
      penandatangan_jabatan: suratPayload.penandatangan_jabatan,
      penandatangan_nama: suratPayload.penandatangan_nama,
      penandatangan_nip: suratPayload.penandatangan_nip,
      status_draft: true,
      updated_at: now,
      created_at: existingIdx !== -1 ? store.surat_terbit[existingIdx].created_at : now
    };

    if (existingIdx !== -1) store.surat_terbit[existingIdx] = record;
    else store.surat_terbit.push(record);

    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      try { await client.from('surat_terbit').upsert([record]); } catch (e) {}
    }

    this.saveStore(store);
    return record;
  },

  async terbitkanSurat(pengajuanId, suratPayload, namaPetugas = "Petugas Administrasi") {
    const store = this.getStore();
    const pIdx = store.pengajuan_surat.findIndex(p => p.id === pengajuanId);
    if (pIdx === -1) throw new Error("Pengajuan tidak ditemukan.");

    const pengajuan = store.pengajuan_surat[pIdx];
    const allowedFrom = ['Diajukan', 'Diproses', 'Disetujui', 'Menunggu Persetujuan', 'Sedang Diverifikasi', 'Siap Diambil', 'Terbit Digital'];
    if (!allowedFrom.includes(pengajuan.status)) {
      throw new Error(`Surat tidak dapat diterbitkan dari status "${pengajuan.status}".`);
    }

    const now = new Date().toISOString();
    let stIdx = store.surat_terbit.findIndex(s => s.pengajuan_id === pengajuanId);
    const suratId = stIdx !== -1 ? store.surat_terbit[stIdx].id : this.generateId("st");
    const isNonFisik = pengajuan.metode_pengambilan !== 'fisik';

    const suratRecord = {
      id: suratId,
      pengajuan_id: pengajuanId,
      template_id: suratPayload.template_id || null,
      judul_surat: suratPayload.judul_surat || "",
      nomor_surat: suratPayload.nomor_surat,
      tanggal_terbit: suratPayload.tanggal_terbit || now.split('T')[0],
      konten_final: suratPayload.konten_final,
      konten_html: suratPayload.konten_html || null,
      format_surat: suratPayload.format_surat || null,
      tte_aktif: isNonFisik,
      penandatangan_jabatan: suratPayload.penandatangan_jabatan,
      penandatangan_nama: suratPayload.penandatangan_nama,
      penandatangan_nip: suratPayload.penandatangan_nip,
      status_draft: false,
      created_at: stIdx !== -1 ? store.surat_terbit[stIdx].created_at : now,
      updated_at: now
    };

    if (stIdx !== -1) store.surat_terbit[stIdx] = suratRecord;
    else store.surat_terbit.push(suratRecord);

    const finalStatus = isNonFisik ? 'Terbit Digital' : 'Siap Diambil';
    store.pengajuan_surat[pIdx].status = finalStatus;
    store.pengajuan_surat[pIdx].catatan_petugas = isNonFisik
      ? "Surat digital resmi telah ditandatangani secara elektronik (TTE Barcode Kepala Desa) dan dapat diunduh melalui menu Dokumen Saya."
      : "Surat fisik telah diterbitkan tanpa TTD digital dan siap diambil untuk tanda tangan basah di kantor desa.";
    store.pengajuan_surat[pIdx].updated_at = now;

    const historyNote = isNonFisik
      ? `Surat resmi bernomor ${suratRecord.nomor_surat} diterbitkan dengan TTE Barcode Kepala Desa.`
      : `Surat fisik bernomor ${suratRecord.nomor_surat} diterbitkan (siap TTD basah di kantor).`;

    store.riwayat_status.push({
      id: this.generateId("riw"),
      pengajuan_id: pengajuanId,
      status: finalStatus,
      catatan: historyNote,
      nama_petugas: namaPetugas,
      created_at: now
    });

    // Generate kode pengambilan unik jika metode fisik
    let newKode = null;
    if (!isNonFisik) {
      const existingKp = store.kode_pengambilan.find(k => k.surat_terbit_id === suratId);
      if (!existingKp) {
        const yyMM = now.slice(2, 4) + now.slice(5, 7);
        const rand4 = Math.floor(1000 + Math.random() * 9000);
        const kodeUnik = `AMB-${yyMM}-${rand4}`;
        newKode = {
          id: this.generateId("kp"),
          surat_terbit_id: suratId,
          kode_unik: kodeUnik,
          qr_payload: `SAPA-DESA|${kodeUnik}|${suratRecord.nomor_surat}`,
          status_pengambilan: "belum_diambil",
          waktu_diambil: null,
          nama_petugas_validasi: null,
          nama_pengambil: null,
          created_at: now
        };
        store.kode_pengambilan.push(newKode);
      }
    }

    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      try {
        await client.from('surat_terbit').upsert([suratRecord]);
        await client.from('pengajuan_surat').update({ status: finalStatus, catatan_petugas: store.pengajuan_surat[pIdx].catatan_petugas, updated_at: now }).eq('id', pengajuanId);
        await client.from('riwayat_status').insert([{ pengajuan_id: pengajuanId, status: finalStatus, catatan: historyNote, nama_petugas: namaPetugas }]);
        if (newKode) await client.from('kode_pengambilan').insert([newKode]);
      } catch (e) {}
    }

    const pPub = store.pengajuan_surat[pIdx];
    const pendPub = store.penduduk.find(x => x.id === pPub.penduduk_id) || {};
    const jenisPub = store.jenis_surat.find(x => x.id === pPub.jenis_surat_id) || {};
    const kodeTerbaru = newKode || store.kode_pengambilan.find(k => k.surat_terbit_id === suratId) || null;
    this._appendWaNotifToStore(store, {
      pengajuan_id: pengajuanId,
      tujuan: "warga",
      target_phone: pendPub.no_telepon || "",
      status_terkait: finalStatus,
      pesan: this._buildAutoNotifSummary({
        tiket: pPub.nomor_tiket,
        namaPemohon: pendPub.nama_lengkap || "Warga",
        namaSurat: jenisPub.nama_surat || "Surat Keterangan",
        metode: pPub.metode_pengambilan,
        status: finalStatus,
        nomorSurat: suratRecord.nomor_surat,
        kodeAmbil: kodeTerbaru?.kode_unik,
        tujuan: "warga"
      }),
      pengirim: namaPetugas,
      created_at: now
    });

    this.saveStore(store);
    return this.hydratePengajuan(store.pengajuan_surat[pIdx], store);
  },

  async validasiPenyerahanKode(kodeInput, namaPengambil, namaPetugas = "Petugas Administrasi") {
    const cleanCode = (kodeInput || "").trim().toUpperCase();
    const store = this.getStore();
    const kpIdx = store.kode_pengambilan.findIndex(k => k.kode_unik.toUpperCase() === cleanCode);
    if (kpIdx === -1) {
      return { success: false, message: "Kode pengambilan tidak ditemukan." };
    }

    const kp = store.kode_pengambilan[kpIdx];
    if (kp.status_pengambilan === 'sudah_diambil') {
      return {
        success: false,
        message: `Kode ${kp.kode_unik} sudah pernah digunakan pada ${new Date(kp.waktu_diambil).toLocaleString('id-ID')} oleh ${kp.nama_pengambil}. Tidak dapat digunakan ulang.`
      };
    }

    const st = store.surat_terbit.find(s => s.id === kp.surat_terbit_id);
    const pIdx = store.pengajuan_surat.findIndex(p => p.id === st?.pengajuan_id);
    if (pIdx === -1) {
      return { success: false, message: "Data pengajuan terkait tidak ditemukan." };
    }
    if (store.pengajuan_surat[pIdx].status !== 'Siap Diambil') {
      return { success: false, message: `Status surat saat ini "${store.pengajuan_surat[pIdx].status}", bukan "Siap Diambil".` };
    }

    const now = new Date().toISOString();
    store.kode_pengambilan[kpIdx].status_pengambilan = 'sudah_diambil';
    store.kode_pengambilan[kpIdx].waktu_diambil = now;
    store.kode_pengambilan[kpIdx].nama_petugas_validasi = namaPetugas;
    store.kode_pengambilan[kpIdx].nama_pengambil = namaPengambil || "Pemohon";

    store.pengajuan_surat[pIdx].status = 'Selesai';
    store.pengajuan_surat[pIdx].catatan_petugas = `Surat fisik telah diserahkan kepada ${namaPengambil || "Pemohon"} (${kp.kode_unik}).`;
    store.pengajuan_surat[pIdx].updated_at = now;

    store.riwayat_status.push({
      id: this.generateId("riw"),
      pengajuan_id: store.pengajuan_surat[pIdx].id,
      status: 'Selesai',
      catatan: `Penyerahan surat fisik tervalidasi dengan kode ${kp.kode_unik} kepada ${namaPengambil || "Pemohon"}.`,
      nama_petugas: namaPetugas,
      created_at: now
    });

    const pDone = store.pengajuan_surat[pIdx];
    const pendDone = store.penduduk.find(x => x.id === pDone.penduduk_id) || {};
    const jenisDone = store.jenis_surat.find(x => x.id === pDone.jenis_surat_id) || {};
    this._appendWaNotifToStore(store, {
      pengajuan_id: pDone.id,
      tujuan: "warga",
      target_phone: pendDone.no_telepon || "",
      status_terkait: "Selesai",
      pesan: this._buildAutoNotifSummary({
        tiket: pDone.nomor_tiket,
        namaPemohon: pendDone.nama_lengkap || "Warga",
        namaSurat: jenisDone.nama_surat || "Surat Keterangan",
        metode: pDone.metode_pengambilan,
        status: "Selesai",
        penerima: namaPengambil || "Pemohon",
        tujuan: "warga"
      }),
      pengirim: namaPetugas,
      created_at: now
    });

    this.saveStore(store);
    return {
      success: true,
      message: "Penyerahan surat berhasil divalidasi dan status diubah menjadi Selesai.",
      pengajuan: this.hydratePengajuan(store.pengajuan_surat[pIdx], store)
    };
  },

  async getUsersAndPenduduk() {
    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      try {
        const [{ data: uData, error: uErr }, { data: pData, error: pErr }] = await Promise.all([
          client.from('users').select('*').order('created_at', { ascending: false }),
          client.from('penduduk').select('*').order('nama_lengkap', { ascending: true })
        ]);
        if (!uErr && !pErr && Array.isArray(uData)) {
          return { users: uData, penduduk: pData || [] };
        }
      } catch (e) {}
    }
    const store = this.getStore();
    return {
      users: store.users,
      penduduk: store.penduduk
    };
  },

  async adminCreateAccount(payload) {
    const cleanEmail = (payload.email || "").trim().toLowerCase();
    const role = payload.role === "admin" ? "admin" : "warga";
    const nama = (payload.nama_lengkap || "").trim();
    const password = payload.password || "";
    if (!nama || !cleanEmail) return { success: false, message: "Nama lengkap dan email wajib diisi." };
    if (!password || password.length < 6) return { success: false, message: "Kata sandi minimal 6 karakter." };

    if (role === "warga") {
      if (!/^\d{16}$/.test((payload.nik || "").trim())) {
        return { success: false, message: "NIK warga harus terdiri dari 16 digit angka." };
      }
      if (!/^\d{16}$/.test((payload.no_kk || "").trim())) {
        return { success: false, message: "Nomor KK warga harus terdiri dari 16 digit angka." };
      }
    }

    const client = SupabaseManager.getClient();
    const cfg = SupabaseManager.getConfig();
    if (client && SupabaseManager.isConfigured() && window.supabase) {
      try {
        const tempClient = window.supabase.createClient(cfg.url, cfg.anonKey, {
          auth: { persistSession: false, autoRefreshToken: false }
        });
        const { data, error } = await tempClient.auth.signUp({ email: cleanEmail, password });
        if (error) return { success: false, message: error.message };
        if (data?.user) {
          const { error: uErr } = await client.from('users').upsert([{
            id: data.user.id,
            email: cleanEmail,
            nama_lengkap: nama,
            role,
            status_aktif: payload.status_aktif !== false
          }]);
          if (uErr) return { success: false, message: uErr.message };

          let pendRow = null;
          if (role === "warga") {
            const { data: pData, error: pErr } = await client.from('penduduk').insert([{
              user_id: data.user.id,
              nik: payload.nik.trim(),
              no_kk: payload.no_kk.trim(),
              nama_lengkap: nama,
              tempat_lahir: payload.tempat_lahir || "-",
              tanggal_lahir: payload.tanggal_lahir || "1995-01-01",
              jenis_kelamin: payload.jenis_kelamin || "Laki-laki",
              pekerjaan: payload.pekerjaan || "-",
              alamat: payload.alamat || "Desa Tembarak, Kec. Kertosono",
              rt: payload.rt || "001",
              rw: payload.rw || "001",
              dusun: payload.dusun || "Tembarak Induk",
              no_telepon: payload.no_telepon || ""
            }]).select().single();
            if (pErr) return { success: false, message: pErr.message };
            pendRow = pData;
          }
          return { success: true, user: { id: data.user.id, email: cleanEmail, nama_lengkap: nama, role }, penduduk: pendRow };
        }
      } catch (err) {
        return { success: false, message: err.message || "Gagal membuat akun di Supabase." };
      }
    }

    const store = this.getStore();
    if (store.users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: "Email sudah terdaftar pada sistem." };
    }
    if (role === "warga" && store.penduduk.some(p => p.nik === payload.nik.trim())) {
      return { success: false, message: "NIK sudah terdaftar pada penduduk lain." };
    }

    const userId = this.generateId(role === "admin" ? "user-admin" : "user-warga");
    const newUser = {
      id: userId,
      email: cleanEmail,
      password,
      nama_lengkap: nama,
      role,
      status_aktif: payload.status_aktif !== false
    };
    store.users.unshift(newUser);
    if (window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS) {
      window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[cleanEmail] = password;
    }

    let newPenduduk = null;
    if (role === "warga") {
      newPenduduk = {
        id: this.generateId("pend"),
        user_id: userId,
        nik: payload.nik.trim(),
        no_kk: payload.no_kk.trim(),
        nama_lengkap: nama,
        tempat_lahir: payload.tempat_lahir || "-",
        tanggal_lahir: payload.tanggal_lahir || "1995-01-01",
        jenis_kelamin: payload.jenis_kelamin || "Laki-laki",
        agama: "Islam",
        status_perkawinan: "Belum Kawin",
        pekerjaan: payload.pekerjaan || "-",
        pendidikan: "SMA/SMK",
        alamat: payload.alamat || "Desa Tembarak, Kec. Kertosono",
        rt: payload.rt || "001",
        rw: payload.rw || "001",
        dusun: payload.dusun || "Tembarak Induk",
        no_telepon: payload.no_telepon || ""
      };
      store.penduduk.unshift(newPenduduk);
    }

    this.saveStore(store);
    return { success: true, user: newUser, penduduk: newPenduduk };
  },

  async adminUpdateAccount(userId, payload) {
    const cleanEmail = (payload.email || "").trim().toLowerCase();
    const nama = (payload.nama_lengkap || "").trim();
    const role = payload.role === "admin" ? "admin" : "warga";
    const statusAktif = payload.status_aktif !== false;
    if (!nama || !cleanEmail) return { success: false, message: "Nama dan email wajib diisi." };

    const nikVal = (payload.nik || "").trim();
    const kkVal = (payload.no_kk || "").trim();
    if (nikVal && !/^\d{16}$/.test(nikVal)) return { success: false, message: "NIK harus terdiri dari 16 digit angka." };
    if (kkVal && !/^\d{16}$/.test(kkVal)) return { success: false, message: "Nomor KK harus terdiri dari 16 digit angka." };

    const sess = this.getSession();
    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      const { data: uUpdated, error: uErr } = await client
        .from('users')
        .update({ email: cleanEmail, nama_lengkap: nama, role, status_aktif: statusAktif, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();
      if (uErr) return { success: false, message: uErr.message };

      const { data: existingPend } = await client.from('penduduk').select('*').eq('user_id', userId).maybeSingle();
      if (existingPend) {
        const pendUpdates = {
          nama_lengkap: nama,
          ...(nikVal ? { nik: nikVal } : {}),
          ...(kkVal ? { no_kk: kkVal } : {}),
          ...(payload.no_telepon !== undefined ? { no_telepon: payload.no_telepon } : {}),
          ...(payload.pekerjaan !== undefined ? { pekerjaan: payload.pekerjaan } : {}),
          ...(payload.dusun !== undefined ? { dusun: payload.dusun } : {}),
          ...(payload.alamat !== undefined ? { alamat: payload.alamat } : {}),
          ...(payload.rt !== undefined ? { rt: payload.rt } : {}),
          ...(payload.rw !== undefined ? { rw: payload.rw } : {}),
          ...(payload.tempat_lahir !== undefined ? { tempat_lahir: payload.tempat_lahir } : {}),
          ...(payload.tanggal_lahir ? { tanggal_lahir: payload.tanggal_lahir } : {}),
          ...(payload.jenis_kelamin ? { jenis_kelamin: payload.jenis_kelamin } : {}),
          updated_at: new Date().toISOString()
        };
        await client.from('penduduk').update(pendUpdates).eq('id', existingPend.id);
      } else if (role === "warga" && nikVal && kkVal) {
        await client.from('penduduk').insert([{
          user_id: userId,
          nik: nikVal,
          no_kk: kkVal,
          nama_lengkap: nama,
          tempat_lahir: payload.tempat_lahir || "-",
          tanggal_lahir: payload.tanggal_lahir || "1995-01-01",
          jenis_kelamin: payload.jenis_kelamin || "Laki-laki",
          pekerjaan: payload.pekerjaan || "-",
          alamat: payload.alamat || "Desa Tembarak, Kec. Kertosono",
          rt: payload.rt || "001",
          rw: payload.rw || "001",
          dusun: payload.dusun || "Tembarak Induk",
          no_telepon: payload.no_telepon || ""
        }]);
      }

      if (sess?.user?.id === userId) {
        sess.user = { ...sess.user, email: cleanEmail, nama_lengkap: nama, role };
        this.setSession(sess);
      }
      return { success: true, user: uUpdated };
    }

    const store = this.getStore();
    const uIdx = store.users.findIndex(u => u.id === userId);
    if (uIdx === -1) return { success: false, message: "Akun tidak ditemukan." };
    if (store.users.some(u => u.id !== userId && u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: "Email sudah dipakai akun lain." };
    }
    const pIdx = store.penduduk.findIndex(p => p.user_id === userId);
    if (nikVal && store.penduduk.some(p => p.user_id !== userId && p.nik === nikVal)) {
      return { success: false, message: "NIK sudah terdaftar pada penduduk lain." };
    }

    const prevEmail = store.users[uIdx].email.toLowerCase();
    store.users[uIdx] = {
      ...store.users[uIdx],
      email: cleanEmail,
      nama_lengkap: nama,
      role,
      status_aktif: statusAktif
    };
    if (window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS && prevEmail !== cleanEmail && window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[prevEmail]) {
      window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[cleanEmail] = window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[prevEmail];
      delete window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[prevEmail];
    }

    if (pIdx !== -1) {
      store.penduduk[pIdx] = {
        ...store.penduduk[pIdx],
        nama_lengkap: nama,
        ...(nikVal ? { nik: nikVal } : {}),
        ...(kkVal ? { no_kk: kkVal } : {}),
        ...(payload.no_telepon !== undefined ? { no_telepon: payload.no_telepon } : {}),
        ...(payload.pekerjaan !== undefined ? { pekerjaan: payload.pekerjaan } : {}),
        ...(payload.dusun !== undefined ? { dusun: payload.dusun } : {}),
        ...(payload.alamat !== undefined ? { alamat: payload.alamat } : {}),
        ...(payload.rt !== undefined ? { rt: payload.rt } : {}),
        ...(payload.rw !== undefined ? { rw: payload.rw } : {}),
        ...(payload.tempat_lahir !== undefined ? { tempat_lahir: payload.tempat_lahir } : {}),
        ...(payload.tanggal_lahir ? { tanggal_lahir: payload.tanggal_lahir } : {}),
        ...(payload.jenis_kelamin ? { jenis_kelamin: payload.jenis_kelamin } : {})
      };
    } else if (role === "warga" && nikVal && kkVal) {
      store.penduduk.unshift({
        id: this.generateId("pend"),
        user_id: userId,
        nik: nikVal,
        no_kk: kkVal,
        nama_lengkap: nama,
        tempat_lahir: payload.tempat_lahir || "-",
        tanggal_lahir: payload.tanggal_lahir || "1995-01-01",
        jenis_kelamin: payload.jenis_kelamin || "Laki-laki",
        agama: "Islam",
        status_perkawinan: "Belum Kawin",
        pekerjaan: payload.pekerjaan || "-",
        pendidikan: "SMA/SMK",
        alamat: payload.alamat || "Desa Tembarak, Kec. Kertosono",
        rt: payload.rt || "001",
        rw: payload.rw || "001",
        dusun: payload.dusun || "Tembarak Induk",
        no_telepon: payload.no_telepon || ""
      });
    }

    this.saveStore(store);
    if (sess?.user?.id === userId) {
      sess.user = { ...sess.user, email: cleanEmail, nama_lengkap: nama, role };
      if (pIdx !== -1) sess.penduduk = store.penduduk[pIdx];
      this.setSession(sess);
    }
    return { success: true, user: store.users[uIdx] };
  },

  async adminUpdatePassword(userId, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: "Kata sandi baru minimal 6 karakter." };
    }
    const sess = this.getSession();
    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      if (sess?.user?.id === userId) {
        const { error } = await client.auth.updateUser({ password: newPassword });
        if (error) return { success: false, message: error.message };
        return { success: true, message: "Kata sandi akun Anda berhasil diperbarui di Supabase Auth." };
      }
      const { data: targetUser } = await client.from('users').select('email').eq('id', userId).maybeSingle();
      return {
        success: false,
        needsEmailReset: true,
        email: targetUser?.email || "",
        message: "Di mode Supabase, sandi akun pengguna lain tidak dapat ditimpa langsung dari browser tanpa Service Role backend. Gunakan tombol Kirim Email Reset Sandi di bawah atau ubah lewat Dashboard Supabase Authentication."
      };
    }

    const store = this.getStore();
    const uIdx = store.users.findIndex(u => u.id === userId);
    if (uIdx === -1) return { success: false, message: "Akun tidak ditemukan." };
    const targetEmail = store.users[uIdx].email.toLowerCase();
    store.users[uIdx].password = newPassword;
    if (window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS) {
      window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[targetEmail] = newPassword;
    }
    this.saveStore(store);
    return { success: true, message: `Kata sandi untuk ${store.users[uIdx].email} berhasil diubah.` };
  },

  async adminDeleteAccount(userId) {
    const sess = this.getSession();
    if (sess?.user?.id === userId) {
      return { success: false, message: "Akun Admin yang sedang Anda pakai login tidak dapat dihapus sendiri." };
    }
    const client = SupabaseManager.getClient();
    if (client && SupabaseManager.isConfigured()) {
      const { error: pErr } = await client.from('penduduk').delete().eq('user_id', userId);
      if (pErr) return { success: false, message: pErr.message };
      const { error: uErr } = await client.from('users').delete().eq('id', userId);
      if (uErr) return { success: false, message: uErr.message };
      return {
        success: true,
        message: "Data profil & kependudukan akun dihapus dari database Supabase. (Opsional: hapus juga kredensial email-nya di Authentication -> Users Supabase.)"
      };
    }

    const store = this.getStore();
    const uIdx = store.users.findIndex(u => u.id === userId);
    if (uIdx === -1) return { success: false, message: "Akun tidak ditemukan." };
    const removedEmail = store.users[uIdx].email.toLowerCase();
    const linkedPendIds = store.penduduk.filter(p => p.user_id === userId).map(p => p.id);
    const linkedPgjIds = store.pengajuan_surat.filter(ps => linkedPendIds.includes(ps.penduduk_id)).map(ps => ps.id);
    const linkedStIds = store.surat_terbit.filter(st => linkedPgjIds.includes(st.pengajuan_id)).map(st => st.id);

    store.users.splice(uIdx, 1);
    store.penduduk = store.penduduk.filter(p => p.user_id !== userId);
    store.pengajuan_surat = store.pengajuan_surat.filter(ps => !linkedPgjIds.includes(ps.id));
    store.dokumen_pengajuan = store.dokumen_pengajuan.filter(d => !linkedPgjIds.includes(d.pengajuan_id));
    store.riwayat_status = store.riwayat_status.filter(r => !linkedPgjIds.includes(r.pengajuan_id));
    store.surat_terbit = store.surat_terbit.filter(st => !linkedPgjIds.includes(st.pengajuan_id));
    store.kode_pengambilan = store.kode_pengambilan.filter(k => !linkedStIds.includes(k.surat_terbit_id));
    if (Array.isArray(store.notif_wa)) {
      store.notif_wa = store.notif_wa.filter(n => !linkedPgjIds.includes(n.pengajuan_id));
    }
    if (window.SAPA_DESA_CONFIG?.LOCAL_CREDENTIALS?.[removedEmail]) {
      delete window.SAPA_DESA_CONFIG.LOCAL_CREDENTIALS[removedEmail];
    }

    this.saveStore(store);
    return { success: true, message: "Akun beserta seluruh data terkait berhasil dihapus." };
  }
};
