// Set the Geromball Rewards admin password from this Mac, without knowing the old one.
//   npm run clip:password
// Asks for the new password twice (hidden), stores it hashed in clip_admin_settings (same format
// as src/lib/clip/admin-auth.ts). Sessions are tied to the password, so every device is signed out. Needs .env.local with
// NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY: only a machine holding that key can do this.
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";
import { createClient } from "@supabase/supabase-js";

const MIN_PASSWORD = 10;
const scrypt = promisify(scryptCb);

try {
  process.loadEnvFile(".env.local");
} catch {
  // fall back to variables already in the environment
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Butuh NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local.");
  process.exit(1);
}

/** Read one line from the terminal without echoing it. */
function askHidden(question) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    // a chunk can hold many keys at once (pasting), so walk it character by character
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        } else if (ch === "\u0003") {
          stdout.write("\n");
          process.exit(130);
        } else if (ch === "\u007f" || ch === "\b") {
          value = value.slice(0, -1);
        } else {
          value += ch;
        }
      }
    };
    stdin.on("data", onData);
  });
}

if (!process.stdin.isTTY) {
  console.error("Jalankan dari Terminal (password diketik, tidak bisa lewat pipe).");
  process.exit(1);
}

const next = await askHidden(`Password admin baru (minimal ${MIN_PASSWORD} karakter): `);
if (next.length < MIN_PASSWORD) {
  console.error(`Terlalu pendek: minimal ${MIN_PASSWORD} karakter.`);
  process.exit(1);
}
const again = await askHidden("Ulangi password baru: ");
if (next !== again) {
  console.error("Belum sama. Tidak ada yang diubah.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = await scrypt(next, salt, 32);
const passwordHash = `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;

const db = createClient(url, key, { auth: { persistSession: false } });
const { error } = await db.from("clip_admin_settings").upsert({
  id: 1,
  password_hash: passwordHash,
  updated_at: new Date().toISOString(),
});
if (error) throw error;
console.log("Password admin Geromball Rewards diganti. Semua perangkat keluar; masuk lagi di geromball.com/clip/admin.");
