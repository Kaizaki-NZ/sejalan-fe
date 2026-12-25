// Menghitung JavaScript yang dimuat tiap halaman saat pertama dibuka (setelah dikompresi), lalu gagal bila melewati batas.
// Jalankan setelah `npm run build`. Kode yang dimuat belakangan, misalnya login dan isi panel, tidak dihitung.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";

const BATAS_KB = 200;
const HALAMAN = ["index", "profil", "skenario", "pesan", "penawaran", "persetujuan", "gabung", "keluarga", "portal-vendor"];

const ukuran = new Map();
function kb(berkas) {
  if (!ukuran.has(berkas)) ukuran.set(berkas, brotliCompressSync(readFileSync(berkas), { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).length / 1024);
  return ukuran.get(berkas);
}

let lewat = false;
for (const halaman of HALAMAN) {
  const html = join(".next", "server", "app", `${halaman}.html`);
  if (!existsSync(html)) throw new Error(`${html} tidak ada. Jalankan npm run build dulu.`);
  const skrip = new Set();
  for (const [tag] of readFileSync(html, "utf8").matchAll(/<script\b[^>]*>/g)) {
    // polyfill `nomodule` hanya diunduh browser lama
    const src = /\bsrc="([^"]+\.js)[^"]*"/.exec(tag)?.[1];
    if (src && !/\bnomodule\b/i.test(tag)) skrip.add(src);
  }
  if (!skrip.size) throw new Error(`Tidak ada skrip yang terbaca di ${html}.`);
  const total = [...skrip].reduce((n, s) => n + kb(join(".next", s.replace(/^\/_next\//, ""))), 0);
  if (total > BATAS_KB) lewat = true;
  console.log(`${total > BATAS_KB ? "LEWAT" : "ok   "} ${halaman.padEnd(14)} ${total.toFixed(0)} KB dari batas ${BATAS_KB} KB`);
}
if (lewat) process.exit(1);
