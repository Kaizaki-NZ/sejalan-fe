import { rupiahPenuh } from "@/lib/format";
import { KPR_KOSONG } from "./katalog";
import type { Masukan } from "./klien";
import type { PengaturanPesta, ProfilDana, Rencana, RencanaKpr } from "./tipe";

const PROFIL_KOSONG: ProfilDana = { tabungan: 0, dana_darurat: 0, setoran_bulanan: 0, gaji_gabungan: 0, cicilan_lain: 0 };

/** Isian formulir Profil menurut rencana di server. */
export type IsianServer = { pesta: PengaturanPesta; profil: ProfilDana; kpr: RencanaKpr };

export function isianDari(r: Rencana): IsianServer {
  return {
    pesta: {
      target_tamu: r.target_tamu,
      harga_per_tamu: r.harga_per_tamu,
      kebutuhan_lain: r.kebutuhan_lain,
      kota_kab: r.kota_kab,
      batas_tunggu_bulan: r.batas_tunggu_bulan,
    },
    profil: r.profil_dana ?? PROFIL_KOSONG,
    kpr: r.rencana_kpr
      ? {
          ...KPR_KOSONG,
          ...r.rencana_kpr,
          kondisi_rumah: r.rencana_kpr.kondisi_rumah ?? "baru_developer",
          tipe_rumah: r.rencana_kpr.tipe_rumah ?? "45/72",
          biaya_renovasi: r.rencana_kpr.biaya_renovasi ?? 0,
        }
      : KPR_KOSONG,
  };
}

/** Hanya kolom yang diubah pengguna. `dasar` adalah nilai yang ia lihat saat mulai mengubahnya. */
export type UbahanIsian = {
  pesta?: Partial<PengaturanPesta>;
  profil?: Partial<ProfilDana>;
  kpr?: Partial<RencanaKpr>;
  dasar?: { pesta?: Partial<PengaturanPesta>; profil?: Partial<ProfilDana>; kpr?: Partial<RencanaKpr> };
};

const NAMA_KOLOM: Record<string, string> = {
  target_tamu: "Jumlah tamu",
  harga_per_tamu: "Harga per tamu",
  kebutuhan_lain: "Kebutuhan lain",
  kota_kab: "Lokasi",
  batas_tunggu_bulan: "Batas menunggu dana rumah",
  tabungan: "Tabungan",
  dana_darurat: "Dana darurat",
  setoran_bulanan: "Setoran per bulan",
  gaji_gabungan: "Gaji gabungan",
  cicilan_lain: "Cicilan lain",
  jenis: "Cara beli",
  kondisi_rumah: "Kondisi rumah",
  tipe_rumah: "Tipe / ukuran",
  harga_rumah: "Harga rumah",
  biaya_awal: "Biaya awal",
  biaya_renovasi: "Biaya renovasi",
  uang_muka_bp: "Uang muka",
  tenor_tahun: "Tenor KPR",
  tenor_bulan: "Lama cicilan developer",
};
const KOLOM_RUPIAH = new Set(["harga_per_tamu", "kebutuhan_lain", "tabungan", "dana_darurat", "setoran_bulanan", "gaji_gabungan", "cicilan_lain", "harga_rumah", "biaya_awal", "biaya_renovasi"]);

/** Kolom yang diubah pengguna, tetapi sementara itu juga diubah pasangannya menjadi angka lain. */
export function kolomBentrok(ubah: UbahanIsian, server: IsianServer): string[] {
  return (["pesta", "profil", "kpr"] as const).flatMap((bagian) => {
    const kini = server[bagian] as Record<string, unknown>;
    const dasar = (ubah.dasar?.[bagian] ?? {}) as Record<string, unknown>;
    return Object.entries(ubah[bagian] ?? {}).flatMap(([k, v]) => {
      if (!(k in dasar) || kini[k] === dasar[k] || kini[k] === v) return [];
      const nama = NAMA_KOLOM[k] ?? k;
      return [KOLOM_RUPIAH.has(k) ? `${nama} (sekarang ${rupiahPenuh(kini[k] as number)})` : nama];
    });
  });
}

const MAKS_BARIS = 20;
const MAKS_HURUF = 200;

/** Masukan ditulis satu per baris. */
export const barisMasukan = (teks: string): string[] =>
  teks
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

/** Batas masukan mengikuti kontrak backend. */
export function periksaMasukan(masukan: Pick<Masukan, "wajib" | "bisa_ditawar">): string[] {
  const { wajib, bisa_ditawar } = masukan;
  return [
    ...([...wajib, ...bisa_ditawar].some((b) => b.length > MAKS_HURUF) ? [`Persingkat masukan yang lebih dari ${MAKS_HURUF} huruf dalam satu baris.`] : []),
    ...(wajib.length > MAKS_BARIS || bisa_ditawar.length > MAKS_BARIS ? [`Kurangi masukan menjadi paling banyak ${MAKS_BARIS} baris.`] : []),
  ];
}

/** Hanya bagian yang diubah pengguna, supaya ketikan tidak hilang saat angka lain dimuat ulang dari server. */
export function ubahan<T extends object>(awal: T, kini: T): Partial<T> {
  return Object.fromEntries(Object.entries(kini).filter(([k, v]) => v !== awal[k as keyof T])) as Partial<T>;
}

/**
 * Yang perlu diperbaiki sebelum isian disimpan. Diperiksa sekaligus di depan karena tiap bagian
 * disimpan terpisah, jadi satu bagian yang ditolak server meninggalkan simpanan setengah jalan.
 * Batasnya mengikuti kontrak backend.
 */
export function periksaIsian({ pesta, profil, kpr, masukan }: IsianServer & { masukan?: Masukan[] }): string[] {
  const tahunan = kpr.jenis === "biasa" || kpr.jenis === "subsidi";
  const periksa: [boolean, string][] = [
    [profil.tabungan === 0 && profil.setoran_bulanan === 0, "Isi tabungan atau setoran per bulan."],
    [profil.gaji_gabungan === 0, "Isi gaji gabungan."],
    [pesta.target_tamu === 0, "Isi jumlah tamu."],
    [kpr.harga_rumah === 0, "Isi harga rumah, atau pilih rumah dari katalog."],
    [(kpr.tipe_rumah ?? "").trim().length < 2, "Isi tipe atau ukuran rumah."],
    [tahunan && (kpr.tenor_tahun < 1 || kpr.tenor_tahun > 30), "Isi tenor KPR antara 1 dan 30 tahun."],
    [kpr.jenis === "cash_bertahap" && !kpr.tenor_bulan, "Isi lama cicilan developer, minimal 1 bulan."],
  ];
  return [...periksa.flatMap(([salah, pesan]) => (salah ? [pesan] : [])), ...new Set((masukan ?? []).flatMap(periksaMasukan))];
}
