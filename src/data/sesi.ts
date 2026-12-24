import type { SupabaseClient } from "@supabase/supabase-js";
import { KUNCI_SUPABASE, URL_SUPABASE } from "@/konfigurasi";
import { GalatApi, type Sesi } from "./klien";

/**
 * Sesi tamu Supabase tanpa pendaftaran. Sesi disimpan di browser dan dipakai ulang,
 * karena Supabase membatasi login tamu baru sekitar 30 kali per jam per alamat IP.
 */
let klien: Promise<SupabaseClient> | null = null;
let masuk: Promise<string> | null = null;

function supabase() {
  // dimuat hanya saat dibutuhkan, supaya beranda tetap ringan
  klien ??= import("@supabase/supabase-js").then((m) => m.createClient(URL_SUPABASE, KUNCI_SUPABASE));
  return klien;
}

async function masukTamu(): Promise<string> {
  const { data, error } = await (await supabase()).auth.signInAnonymously();
  if (error || !data.session) {
    const penuh = error?.status === 429;
    throw new GalatApi("GAGAL_MASUK", penuh ? "Terlalu banyak pengunjung baru dari jaringan ini. Coba lagi beberapa menit lagi." : "Sesi tamu gagal dibuat. Coba lagi.", error?.status);
  }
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
  const { error } = await (await supabase()).auth.signOut({ scope: "local" });
  if (!error) return;
  // server tidak menjawab: sesi di browser tetap harus hilang
  for (const kunci of Object.keys(localStorage)) if (/^sb-.+-auth-token/.test(kunci)) localStorage.removeItem(kunci);
}

export const sesiTamu: Sesi = {
  token: () =>
    sekali(async () => {
      const { data } = await (await supabase()).auth.getSession();
      return data.session?.access_token ?? masukTamu();
    }),
  segarkan: () =>
    sekali(async () => {
      const { data } = await (await supabase()).auth.refreshSession();
      return data.session?.access_token ?? masukTamu();
    }),
};
