import type { AuthClient } from "@supabase/auth-js";
import { KUNCI_SUPABASE, URL_SUPABASE } from "@/konfigurasi";
import { GalatApi, type Sesi } from "./klien";

/**
 * Sesi tamu Supabase tanpa pendaftaran. Sesi disimpan di browser dan dipakai ulang,
 * karena Supabase membatasi login tamu baru sekitar 30 kali per jam per alamat IP.
 */
let klien: Promise<InstanceType<typeof AuthClient>> | null = null;
let masuk: Promise<string> | null = null;

/**
 * Website hanya memakai login Supabase, jadi yang dimuat hanya pustaka login-nya.
 * Nama penyimpanannya sama dengan bawaan `supabase-js`, supaya sesi yang sudah ada tetap terbaca.
 */
function supabase() {
  // dimuat hanya saat dibutuhkan, supaya beranda tetap ringan
  klien ??= import("@supabase/auth-js").then((m) => {
    const alamat = new URL("auth/v1", URL_SUPABASE.endsWith("/") ? URL_SUPABASE : `${URL_SUPABASE}/`);
    return new m.AuthClient({
      url: alamat.href,
      headers: { Authorization: `Bearer ${KUNCI_SUPABASE}`, apikey: KUNCI_SUPABASE },
      storageKey: `sb-${alamat.hostname.split(".")[0]}-auth-token`,
      // sesi tamu tidak pernah datang lewat alamat halaman
      detectSessionInUrl: false,
    });
  });
  return klien;
}

/** Penanda bahwa browser ini pernah punya sesi. Isinya bukan data pribadi. */
const KUNCI_PERNAH = "sejalan.pernah_masuk";
const KUNCI_BERGANTI = "sejalan.sesi_berganti";

function tandai(kunci: string, ya: boolean) {
  try {
    if (ya) localStorage.setItem(kunci, "1");
    else localStorage.removeItem(kunci);
  } catch {
    // abaikan bila storage tidak tersedia
  }
}

function bertanda(kunci: string) {
  try {
    return localStorage.getItem(kunci) !== null;
  } catch {
    return false;
  }
}

/** true sekali saja, setelah sesi lama hilang dan diganti sesi tamu baru. */
export function sesiBaruSajaBerganti() {
  const ya = bertanda(KUNCI_BERGANTI);
  tandai(KUNCI_BERGANTI, false);
  return ya;
}

type GalatSesi = { name?: string; status?: number } | null;

/** Gangguan sementara tidak boleh mengganti sesi, karena rencana lama hanya bisa dibuka dengan sesi lama. */
export const galatSementara = (e: GalatSesi) => e !== null && (e.name === "AuthRetryableFetchError" || e.status === 429 || (e.status ?? 0) >= 500);

function pastikanBukanGangguan(e: GalatSesi) {
  if (galatSementara(e)) throw new GalatApi("TIDAK_TERSAMBUNG", "Sesi kalian belum bisa diperiksa. Periksa internet, lalu coba lagi.", e?.status);
}

async function masukTamu(): Promise<string> {
  const { data, error } = await (await supabase()).signInAnonymously();
  if (error || !data.session) {
    const penuh = error?.status === 429;
    throw new GalatApi("GAGAL_MASUK", penuh ? "Terlalu banyak pengunjung baru dari jaringan ini. Coba lagi beberapa menit lagi." : "Sesi tamu gagal dibuat. Coba lagi.", error?.status);
  }
  if (bertanda(KUNCI_PERNAH)) tandai(KUNCI_BERGANTI, true);
  tandai(KUNCI_PERNAH, true);
  return data.session.access_token;
}

/** Permintaan bersamaan menunggu satu login yang sama, bukan login berkali-kali. */
function sekali(kerja: () => Promise<string>) {
  masuk ??= kerja().finally(() => {
    masuk = null;
  });
  return masuk;
}

/**
 * Lupakan sesi tamu di browser ini. Sesi tamu tidak punya kata sandi, jadi rencananya
 * tidak bisa dibuka lagi dari perangkat ini.
 */
export async function keluarSesi() {
  // keluar atas kemauan sendiri, jadi sesi berikutnya tidak perlu diberi peringatan
  tandai(KUNCI_PERNAH, false);
  await lupakanSesi();
}

async function lupakanSesi() {
  const { error } = await (await supabase()).signOut({ scope: "local" });
  if (!error) return;
  // server tidak menjawab: sesi di browser tetap harus hilang
  for (const kunci of Object.keys(localStorage)) if (/^sb-.+-auth-token/.test(kunci)) localStorage.removeItem(kunci);
}

export const sesiTamu: Sesi = {
  token: () =>
    sekali(async () => {
      const { data, error } = await (await supabase()).getSession();
      if (!data.session) {
        pastikanBukanGangguan(error);
        return masukTamu();
      }
      tandai(KUNCI_PERNAH, true);
      return data.session.access_token;
    }),
  segarkan: () =>
    sekali(async () => {
      const { data, error } = await (await supabase()).refreshSession();
      if (data.session) return data.session.access_token;
      pastikanBukanGangguan(error);
      // Sesi tamu baru tidak bisa membuka rencana lama, jadi permintaan ini tidak diulang diam-diam
      await lupakanSesi();
      throw new GalatApi("SESI_BERAKHIR", "Sesi di perangkat ini sudah berakhir, jadi perubahan terakhir belum tersimpan. Muat ulang halaman untuk mulai lagi.", 401);
    }),
};
