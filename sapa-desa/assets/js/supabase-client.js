/**
 * SAPA DESA - Supabase Client Manager
 * Mengelola koneksi ke Supabase (PostgreSQL, Auth, Storage)
 * Membaca konfigurasi dari window.SAPA_DESA_CONFIG atau localStorage (Pengaturan Admin)
 * serta menyediakan fallback mode demo offline agar aplikasi dapat diuji tanpa kredensial.
 */

const SupabaseManager = {
  CLIENT_KEY_STORAGE: "sapa_desa_supabase_config",
  client: null,
  isOnline: false,

  normalizeUrl(raw = "") {
    const cleaned = String(raw || "").trim().replace(/^['"]+|['"]+$/g, "");
    if (!cleaned) return "";
    try {
      const u = new URL(cleaned);
      const dashMatch = u.hostname === "supabase.com" && u.pathname.match(/\/dashboard\/project\/([a-z0-9]+)/i);
      if (dashMatch) return `https://${dashMatch[1]}.supabase.co`;
      return u.origin;
    } catch (e) {
      return cleaned.replace(/\/+$/, "");
    }
  },

  cleanKey(raw = "") {
    return String(raw || "").trim().replace(/^['"]+|['"]+$/g, "");
  },

  getConfig() {
    if (window.SAPA_DESA_CONFIG && window.SAPA_DESA_CONFIG.SUPABASE_URL && window.SAPA_DESA_CONFIG.SUPABASE_ANON_KEY) {
      return {
        url: this.normalizeUrl(window.SAPA_DESA_CONFIG.SUPABASE_URL),
        anonKey: this.cleanKey(window.SAPA_DESA_CONFIG.SUPABASE_ANON_KEY),
        mode: "supabase"
      };
    }
    try {
      const stored = localStorage.getItem(this.CLIENT_KEY_STORAGE);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...parsed,
          url: this.normalizeUrl(parsed.url),
          anonKey: this.cleanKey(parsed.anonKey)
        };
      }
    } catch (e) {
      console.warn("Gagal membaca konfigurasi Supabase:", e);
    }
    return {
      url: "",
      anonKey: "",
      mode: "demo"
    };
  },

  saveConfig(url, anonKey) {
    const cleanUrl = this.normalizeUrl(url);
    const cleanAnon = this.cleanKey(anonKey);
    const config = {
      url: cleanUrl,
      anonKey: cleanAnon,
      mode: (cleanUrl && cleanAnon) ? "supabase" : "demo"
    };
    localStorage.setItem(this.CLIENT_KEY_STORAGE, JSON.stringify(config));
    this.init();
    return config;
  },

  init() {
    const config = this.getConfig();
    if (config.url && config.anonKey && window.supabase) {
      try {
        this.client = window.supabase.createClient(config.url, config.anonKey);
        this.isOnline = true;
        console.log("[SAPA DESA] Supabase client terhubung.");
      } catch (err) {
        console.error("[SAPA DESA] Gagal inisialisasi Supabase:", err);
        this.client = null;
        this.isOnline = false;
      }
    } else {
      this.client = null;
      this.isOnline = false;
      console.log("[SAPA DESA] Portal Resmi Desa Tembarak aktif (Database Lokal).");
    }
    return this.client;
  },

  getClient() {
    if (!this.client && this.isConfigured()) {
      return this.init();
    }
    return this.client;
  },

  isConfigured() {
    const config = this.getConfig();
    return Boolean(config.url && config.anonKey);
  },

  async testConnection(url, anonKey) {
    if (!window.supabase) {
      return { success: false, message: "Library Supabase JS belum termuat." };
    }
    try {
      const tempClient = window.supabase.createClient(url.trim(), anonKey.trim());
      const { error } = await tempClient.from('profil_desa').select('count', { count: 'exact', head: true });
      if (error && error.code !== 'PGRST116') {
        return { success: false, message: error.message || "Gagal menghubungi Supabase." };
      }
      return { success: true, message: "Koneksi ke Supabase berhasil diverifikasi!" };
    } catch (e) {
      return { success: false, message: e.message || "Error saat menghubungi host Supabase." };
    }
  }
};

SupabaseManager.init();
