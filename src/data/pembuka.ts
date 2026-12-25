import { ALAMAT_API } from "@/konfigurasi";
import type { Klien } from "./klien";
import { SISA_AMAN_MS, kunciSesi } from "./sesi";
import type { LangkahAgen, Penawaran, Rencana, RingkasanDaftarRencana } from "./tipe";

/**
 * Membuka rencana lebih cepat: rencana yang terakhir dibuka diminta bersamaan dengan daftarnya,
 * bahkan sebelum kode website selesai diunduh. Bila ternyata rencana lain yang harus dibuka, hasilnya dibuang.
 * Berkas ini tanpa "use client", supaya `SKRIP_RENCANA` berupa teks saat dibaca layout di server.
 */

export const KUNCI_RENCANA_AKTIF = "sejalan.rencana_aktif";
const KUNCI_TERAKHIR = "sejalan.rencana_terakhir";
/** Halaman yang langsung membuka rencana. */
const HALAMAN_RENCANA = ["/profil", "/skenario", "/pesan", "/penawaran", "/persetujuan"];
const PANGKAL_API = "/api-sejalan";

/** Rencana yang akan dibuka, dilihat sebagai pihak siapa. Isinya hanya id, bukan data pasangan. */
export type Sasaran = { id: string; pihakId: string | null };
export type IsiRencana = [Rencana, Penawaran[], LangkahAgen[]];
export type Pembuka = { sasaran: Sasaran | null; daftar: Promise<RingkasanDaftarRencana[]>; isi: Promise<IsiRencana> | null };

/** Tamu yang baru masuk belum punya rencana, jadi daftarnya tidak perlu ditanyakan. */
export const PEMBUKA_TAMU_BARU: Pembuka = { sasaran: null, daftar: Promise.resolve([]), isi: null };

/** Permintaan yang sudah berangkat dari `SKRIP_RENCANA`. */
type Awal = { waktu: number; token: string; jawaban: Record<string, Promise<Response> | undefined> };
declare global {
  interface Window {
    __rencanaAwal?: Awal;
  }
}

/** Rencana yang kemungkinan besar dibuka. Rencana yang dipilih di tab ini didahulukan. */
export function sasaranAwal(): Sasaran | null {
  try {
    const x = JSON.parse(localStorage.getItem(KUNCI_TERAKHIR) ?? "null") as Partial<Sasaran> | null;
    const dipilih = sessionStorage.getItem(KUNCI_RENCANA_AKTIF);
    if (dipilih && dipilih !== x?.id) return { id: dipilih, pihakId: null };
    return typeof x?.id === "string" ? { id: x.id, pihakId: typeof x.pihakId === "string" ? x.pihakId : null } : null;
  } catch {
    return null;
  }
}

export function simpanSasaran(s: Sasaran | null) {
  try {
    if (s) localStorage.setItem(KUNCI_TERAKHIR, JSON.stringify(s));
    else localStorage.removeItem(KUNCI_TERAKHIR);
  } catch {
    // abaikan bila storage tidak tersedia
  }
}

export const ambilIsi = (klien: Klien, { id, pihakId }: Sasaran): Promise<IsiRencana> => Promise.all([klien.rencana(id, pihakId), klien.penawaran(id), klien.riwayat(id)]);

/** Minta daftar dan isi rencana sekaligus. Kegagalannya baru dilaporkan saat hasilnya dipakai. */
export function buka(klien: Klien, sasaran: Sasaran | null): Pembuka {
  const daftar = klien.daftarRencana();
  const isi = sasaran ? ambilIsi(klien, sasaran) : null;
  daftar.catch(() => undefined);
  isi?.catch(() => undefined);
  return { sasaran, daftar, isi };
}

/**
 * Skrip kecil di <head>. Untuk pengunjung yang sesinya masih berlaku, permintaan pertama berangkat bersama unduhan kode,
 * bukan sesudahnya. Pilihan rencananya sama dengan `sasaranAwal`, dan alamatnya sama dengan yang diminta `buka`.
 */
export const SKRIP_RENCANA = ALAMAT_API
  ? `(function(){try{if(${JSON.stringify(HALAMAN_RENCANA)}.indexOf(location.pathname)<0)return;var s=JSON.parse(localStorage.getItem(${JSON.stringify(kunciSesi())}));if(!s||!s.access_token||!(s.expires_at*1000-Date.now()>${SISA_AMAN_MS}))return;var t=JSON.parse(localStorage.getItem("${KUNCI_TERAKHIR}")),d=sessionStorage.getItem("${KUNCI_RENCANA_AKTIF}"),j=["/rencana"],a={waktu:Date.now(),token:s.access_token,jawaban:{}};if(d&&(!t||t.id!==d))t={id:d};if(t&&t.id){var r="/rencana/"+t.id;j.push(r+(t.pihakId?"?sebagai="+t.pihakId:""),r+"/penawaran",r+"/riwayat-agen")}j.forEach(function(x){var u="${PANGKAL_API}"+x,p=fetch(u,{headers:{Authorization:"Bearer "+a.token},signal:AbortSignal.timeout(90000)});p.catch(function(){});a.jawaban[u]=p});window.__rencanaAwal=a}catch(e){}})();`
  : "";

/** Jawaban awal yang lebih tua dari ini dibuang, karena rencananya bisa sudah berubah (ms). */
const UMUR_AWAL = 15_000;

/** `fetch` yang memakai jawaban dari `SKRIP_RENCANA` bila ada. Tiap jawaban hanya dipakai sekali, dan dibuang begitu ada yang diubah. */
export const ambilDenganAwal: typeof fetch = (alamat, isi) => {
  const awal = window.__rencanaAwal;
  if (awal) {
    const bolehPakai = isi?.method === "GET" && Date.now() - awal.waktu < UMUR_AWAL && new Headers(isi.headers).get("Authorization") === `Bearer ${awal.token}`;
    if (!bolehPakai) delete window.__rencanaAwal;
    else {
      const jawaban = awal.jawaban[String(alamat)];
      delete awal.jawaban[String(alamat)];
      if (jawaban) return jawaban;
    }
  }
  return fetch(alamat, isi);
};
