// Mencari kunci rahasia di semua berkas yang dilacak Git, lalu gagal bila ada. Isi kuncinya tidak dicetak.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";

const POLA = {
  "kunci secret Supabase": /\bsb_secret_[\w-]{10,}/,
  "kunci Google": /\bAIza[\w-]{35}/,
  "kunci OpenAI, Anthropic, atau OpenRouter": /\bsk-[\w-]{20,}/,
  "kunci Groq": /\bgsk_[A-Za-z0-9]{20,}/,
  "kunci Resend": /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/,
  "token GitHub": /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{40,})/,
  "kunci AWS": /\bAKIA[0-9A-Z]{16}\b/,
  "kunci privat": /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
};

/** Token Supabase lama berbentuk JWT. Yang berbahaya hanya yang berperan service_role. */
function jwtRahasia(baris) {
  return [...baris.matchAll(/\beyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)].some(([, muatan]) => Buffer.from(muatan, "base64url").toString().includes("service_role"));
}

const berkas = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", maxBuffer: 1e8 }).split("\0").filter(Boolean);
let jumlah = 0;
for (const nama of berkas) {
  if (/(^|\/)\.env(\.|$)/.test(nama) && !nama.endsWith(".example")) {
    console.error(`${nama}: berkas .env tidak boleh masuk Git`);
    jumlah += 1;
  }
  if (/\.(webp|png|jpe?g|avif|ico|woff2?|pdf|mp4)$/i.test(nama) || !existsSync(nama) || statSync(nama).size > 5e6) continue;
  readFileSync(nama, "utf8").split("\n").forEach((baris, i) => {
    const temuan = Object.keys(POLA).filter((k) => POLA[k].test(baris));
    if (jwtRahasia(baris)) temuan.push("token service_role Supabase");
    for (const t of temuan) console.error(`${nama}:${i + 1}: ${t}`);
    jumlah += temuan.length;
  });
}
if (jumlah) {
  console.error(`\n${jumlah} temuan. Hapus dari Git, lalu ganti kuncinya di penyedia layanan.`);
  process.exit(1);
}
console.log(`Tidak ada kunci rahasia di ${berkas.length} berkas.`);
