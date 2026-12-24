import type { Masukan } from "./klien";
import type { PengaturanPesta, ProfilDana, RencanaKpr } from "./tipe";

/** Hanya bagian yang diubah pengguna, supaya ketikan tidak hilang saat angka lain dimuat ulang dari server. */
export function ubahan<T extends object>(awal: T, kini: T): Partial<T> {
  return Object.fromEntries(Object.entries(kini).filter(([k, v]) => v !== awal[k as keyof T])) as Partial<T>;
}

/**
 * Yang perlu diperbaiki sebelum isian disimpan. Diperiksa sekaligus di depan karena tiap bagian
 * disimpan terpisah, jadi satu bagian yang ditolak server meninggalkan simpanan setengah jalan.
 * Batasnya mengikuti kontrak backend.
 */
export function periksaIsian({ pesta, profil, kpr, masukan }: { pesta: PengaturanPesta; profil: ProfilDana; kpr: RencanaKpr; masukan?: Masukan }): string[] {
  const tahunan = kpr.jenis === "biasa" || kpr.jenis === "subsidi";
  const baris = [...(masukan?.wajib ?? []), ...(masukan?.bisa_ditawar ?? [])];
  const terlaluBanyak = (masukan?.wajib.length ?? 0) > 20 || (masukan?.bisa_ditawar.length ?? 0) > 20;
  const periksa: [boolean, string][] = [
    [profil.tabungan === 0 && profil.setoran_bulanan === 0, "Isi tabungan atau setoran per bulan."],
    [profil.gaji_gabungan === 0, "Isi gaji gabungan."],
    [pesta.target_tamu === 0, "Isi jumlah tamu."],
    [kpr.harga_rumah === 0, "Isi harga rumah, atau pilih rumah dari katalog."],
    [(kpr.tipe_rumah ?? "").trim().length < 2, "Isi tipe atau ukuran rumah."],
    [tahunan && (kpr.tenor_tahun < 1 || kpr.tenor_tahun > 30), "Isi tenor KPR antara 1 dan 30 tahun."],
    [kpr.jenis === "cash_bertahap" && !kpr.tenor_bulan, "Isi lama cicilan developer, minimal 1 bulan."],
    [baris.some((b) => b.length > 200), "Persingkat masukan yang lebih dari 200 huruf dalam satu baris."],
    [terlaluBanyak, "Kurangi masukan menjadi paling banyak 20 baris."],
  ];
  return periksa.flatMap(([salah, pesan]) => (salah ? [pesan] : []));
}
