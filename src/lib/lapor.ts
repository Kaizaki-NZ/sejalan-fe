/**
 * Laporan galat, kecepatan halaman, dan jawaban AI yang keliru, dikirim ke alamat website sendiri (`/lapor`).
 * Isinya tidak pernah memuat angka rencana, kode tautan, isi pesan, atau alamat lengkap.
 */

export type Laporan =
  | { jenis: "galat"; nama: string; pesan: string; letak: string; halaman: string }
  | { jenis: "vital"; nama: string; nilai: number; nilaian: string; halaman: string }
  | { jenis: "jawaban_keliru"; nama: string; alat: string[]; halaman: string };

type TanpaHalaman<T> = T extends unknown ? Omit<T, "halaman"> : never;

export const ALAMAT_LAPOR = "/lapor";
export const MAKS_LAPORAN = 20;
export const MAKS_HURUF_LAPORAN = 8_000;

const HALAMAN = ["/", "/profil", "/skenario", "/pesan", "/penawaran", "/persetujuan", "/gabung", "/keluarga", "/portal-vendor"];

/** Pesan galat bisa mengutip data pengguna, jadi kutipan, alamat, kode, dan angka panjang dibuang. */
export const samarkan = (teks: string) =>
  teks
    .replace(/\b\w+:\/\/\S+/g, "[alamat]")
    .replace(/"[^"]*"|'[^']*'|`[^`]*`|“[^”]*”/g, "[teks]")
    .replace(/\S+@\S+/g, "[email]")
    .replace(/[\w-]{16,}/g, "[kode]")
    .replace(/\d[\d.,]{2,}/g, "[angka]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

const nama = (x: unknown) => (typeof x === "string" && /^[\w .-]{1,48}$/.test(x) ? x : "lain");

/** Dipakai pengirim dan penerima. Hanya bentuk yang dikenal yang lolos. */
export function rapikanLaporan(x: unknown): Laporan | null {
  if (typeof x !== "object" || x === null) return null;
  const l = x as Record<string, unknown>;
  const halaman = HALAMAN.includes(String(l.halaman)) ? String(l.halaman) : "lain";
  if (l.jenis === "galat") {
    const letak = /^[\w.-]{1,80}\.(?:m?js|tsx?):\d{1,7}:\d{1,7}$/.test(String(l.letak)) ? String(l.letak) : "";
    return { jenis: "galat", nama: nama(l.nama), pesan: samarkan(String(l.pesan ?? "")), letak, halaman };
  }
  if (l.jenis === "vital") {
    if (typeof l.nilai !== "number" || !Number.isFinite(l.nilai)) return null;
    return { jenis: "vital", nama: nama(l.nama), nilai: Math.round(l.nilai * 1000) / 1000, nilaian: nama(l.nilaian), halaman };
  }
  if (l.jenis === "jawaban_keliru") {
    return { jenis: "jawaban_keliru", nama: nama(l.nama), alat: (Array.isArray(l.alat) ? l.alat : []).slice(0, 20).map(nama), halaman };
  }
  return null;
}

/** Berkas, baris, dan kolom pertama di jejak galat, tanpa alamatnya. */
export const letakGalat = (jejak: string | undefined) => /([\w.-]+\.(?:m?js|tsx?)):(\d+):(\d+)/.exec(jejak ?? "")?.[0] ?? "";

let antrean: Laporan[] = [];
let terjadwal = false;
let terpasang = false;
const pernah = new Set<string>();

function kirimAntrean() {
  if (!antrean.length) return;
  const isi = JSON.stringify(antrean.slice(0, MAKS_LAPORAN));
  antrean = [];
  try {
    // sendBeacon tetap terkirim saat halamannya sedang ditutup
    if (!navigator.sendBeacon?.(ALAMAT_LAPOR, isi)) void fetch(ALAMAT_LAPOR, { method: "POST", body: isi, keepalive: true }).catch(() => undefined);
  } catch {
    // laporan tidak boleh mengganggu halaman
  }
}

export function laporkan(l: TanpaHalaman<Laporan>) {
  if (typeof window === "undefined") return;
  const rapi = rapikanLaporan({ ...l, halaman: window.location.pathname });
  if (!rapi) return;
  if (rapi.jenis === "galat") {
    // galat yang sama berulang-ulang cukup dilaporkan sekali per kunjungan
    const tanda = `${rapi.nama}|${rapi.pesan}|${rapi.letak}`;
    if (pernah.has(tanda) || pernah.size >= 10) return;
    pernah.add(tanda);
  }
  antrean.push(rapi);
  if (!terpasang) {
    terpasang = true;
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && kirimAntrean());
    window.addEventListener("pagehide", kirimAntrean);
  }
  // ukuran kecepatan menunggu halaman ditinggalkan, supaya cukup satu kiriman
  if (rapi.jenis === "vital" || terjadwal) return;
  terjadwal = true;
  setTimeout(() => {
    terjadwal = false;
    kirimAntrean();
  }, 500);
}

export function laporkanGalat(e: unknown) {
  const galat = e instanceof Error ? e : new Error(typeof e === "string" ? e : "Galat tanpa keterangan");
  laporkan({ jenis: "galat", nama: galat.name, pesan: galat.message, letak: letakGalat(galat.stack) });
}
