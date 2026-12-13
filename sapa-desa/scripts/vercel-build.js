/**
 * Build script untuk Vercel (dan inisialisasi lokal aman).
 * Meng-generate assets/js/config.js dari Environment Variables tanpa menyimpannya ke Git,
 * lalu menyalin hanya berkas publik (index.html & assets/) ke folder dist/.
 */
const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const outFile = path.join(rootDir, "assets", "js", "config.js");
const distDir = path.join(rootDir, "dist");

function normalizeSupabaseUrl(raw = "") {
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
}

const supabaseUrl = normalizeSupabaseUrl(process.env.SUPABASE_URL || "");
const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || "").trim().replace(/^['"]+|['"]+$/g, "");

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

function copyRecursiveSync(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursiveSync(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });
copyRecursiveSync(path.join(rootDir, "index.html"), path.join(distDir, "index.html"));
copyRecursiveSync(path.join(rootDir, "assets"), path.join(distDir, "assets"));

console.log("[vercel-build] Generated assets/js/config.js and dist/ cleanly.");
