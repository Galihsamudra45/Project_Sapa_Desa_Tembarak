/**
 * Build script untuk Vercel (dan inisialisasi lokal aman).
 * Meng-generate assets/js/config.js dari Environment Variables tanpa menyimpannya ke Git.
 */
const fs = require("fs");
const path = require("path");

const outFile = path.join(__dirname, "..", "assets", "js", "config.js");

const supabaseUrl = (process.env.SUPABASE_URL || "").trim();
const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || "").trim();

const localCredentials = {};
if (process.env.SAPA_ADMIN_EMAIL && process.env.SAPA_ADMIN_PASSWORD) {
  localCredentials[process.env.SAPA_ADMIN_EMAIL.trim().toLowerCase()] = process.env.SAPA_ADMIN_PASSWORD;
}
if (process.env.SAPA_WARGA_EMAIL && process.env.SAPA_WARGA_PASSWORD) {
  localCredentials[process.env.SAPA_WARGA_EMAIL.trim().toLowerCase()] = process.env.SAPA_WARGA_PASSWORD;
}

const configObj = {
  SUPABASE_URL: supabaseUrl,
  SUPABASE_ANON_KEY: supabaseAnonKey,
  ...(Object.keys(localCredentials).length > 0 ? { LOCAL_CREDENTIALS: localCredentials } : {})
};

const content = `// Auto-generated build config (ignored by Git)\nwindow.SAPA_DESA_CONFIG = ${JSON.stringify(configObj, null, 2)};\n`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, content, "utf8");
console.log("[vercel-build] Generated assets/js/config.js cleanly.");
