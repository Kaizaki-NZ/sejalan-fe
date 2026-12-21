/**
 * Data contoh demo dari PRD bagian 3. Semua angka sudah dihitung ulang dengan
 * rumus di repo sejalan-be (lihat docs/rencana/04-RUMUS.md di repo itu).
 * Website hanya menampilkan angka ini dan tidak menghitungnya sendiri.
 */

export type Pihak = { id: "dina" | "raka" | "keluarga"; nama: string; inisial: string; calon: boolean };

export const PIHAK: Pihak[] = [
  { id: "dina", nama: "Dina", inisial: "D", calon: true },
  { id: "raka", nama: "Raka", inisial: "R", calon: true },
  { id: "keluarga", nama: "Keluarga", inisial: "K", calon: false },
];

export const PROFIL_DANA = [
  { kunci: "tabungan", label: "Tabungan", nilai: 180_000_000 },
  { kunci: "dana_darurat", label: "Dana darurat", nilai: 30_000_000 },
  { kunci: "setoran", label: "Setoran per bulan", nilai: 5_000_000 },
  { kunci: "gaji", label: "Gaji gabungan", nilai: 13_500_000 },
  { kunci: "cicilan_lain", label: "Cicilan lain", nilai: 0 },
] as const;

export const BATAS_TUNGGU_BULAN = 20;

export const RENCANA_RUMAH = [
  { label: "Lokasi", nilai: "Kab. Bogor" },
  { label: "Harga rumah", nilai: "Rp500 juta" },
  { label: "Uang muka", nilai: "20%" },
  { label: "Biaya awal", nilai: "Rp30 juta" },
  { label: "Jenis KPR", nilai: "KPR biasa" },
  { label: "Tenor", nilai: "20 tahun" },
] as const;

export const DANA_BOLEH_DIPAKAI = 150_000_000;
export const DANA_DARURAT = 30_000_000;
export const TABUNGAN = 180_000_000;

/** Pengunjung demo berperan sebagai Raka, jadi hanya batas rahasia Raka yang ada di browser. */
export const PERAN_PENGUNJUNG = "raka" as const;

export const MASUKAN: Record<Pihak["id"], { wajib: string; bisaDitawar: string; batasRahasia?: number }> = {
  dina: { wajib: "Akad dihadiri kedua keluarga", bisaDitawar: "Jumlah tamu dan dekorasi" },
  raka: { wajib: "Ada makan bersama setelah akad", bisaDitawar: "Lokasi dan jam acara", batasRahasia: 120_000_000 },
  keluarga: { wajib: "Mengundang kerabat dari kampung", bisaDitawar: "Jenis hiburan" },
};

export type Skenario = {
  id: string;
  tamu: number;
  biayaPesta: number;
  sisaDana: number;
  bulanSiap: number;
};

/** Skenario sebelum penawaran masuk, memakai harga brosur. */
export const SKENARIO_BROSUR: Skenario[] = [
  { id: "200", tamu: 200, biayaPesta: 100_000_000, sisaDana: 50_000_000, bulanSiap: 16 },
  { id: "250", tamu: 250, biayaPesta: 110_000_000, sisaDana: 40_000_000, bulanSiap: 18 },
  { id: "300", tamu: 300, biayaPesta: 120_000_000, sisaDana: 30_000_000, bulanSiap: 20 },
];

export const BENTURAN = {
  judul: "500 tamu kurang Rp10 juta",
  isi: "Biayanya Rp160 juta, sedangkan dana yang boleh dipakai Rp150 juta.",
};

export const KPR_UANG_MUKA = [
  { uangMuka: "10%", siapBulan: 10, cicilanLanjut: 4_509_828, rasioBp: 3340 },
  { uangMuka: "15%", siapBulan: 15, cicilanLanjut: 4_259_282, rasioBp: 3160 },
  { uangMuka: "20%", siapBulan: 20, cicilanLanjut: 4_008_736, rasioBp: 2970 },
];
export const BATAS_RASIO_BP = 3000;

export const KPR_SUBSIDI = [
  { syarat: "Gaji gabungan", hasil: "Di bawah batas Rp14 juta", ok: true },
  { syarat: "Harga rumah", hasil: "Cek batas harga resmi", ok: false },
];

export const PESAN_VENDOR = {
  isi: "Halo, kami merencanakan pesta untuk 300 tamu di Kabupaten Bogor. Mohon kirim harga lengkap, termasuk biaya yang tidak ada di brosur.",
  ditanyakan: ["Layanan dan pajak", "Listrik", "Lembur", "Kebersihan", "Vendor dari luar"],
  penerima: [
    { nama: "Katering Melati", jenis: "Katering" },
    { nama: "Gedung Kenanga", jenis: "Gedung" },
    { nama: "Cempaka Organizer", jenis: "WO" },
  ],
};

export type KalimatBalasan = { teks: string; tambahan?: number; tanyakan?: boolean };

export const BALASAN_VENDOR: KalimatBalasan[] = [
  { teks: "Paket katering 300 tamu, Rp200.000 per tamu." },
  { teks: "Harga belum termasuk layanan dan pajak 15%.", tambahan: 9_000_000 },
  { teks: "Listrik tambahan dikenakan Rp2.500.000.", tambahan: 2_500_000 },
  { teks: "Acara lewat pukul 21.00 dikenakan lembur Rp3.500.000.", tambahan: 3_500_000 },
  { teks: "Biaya kebersihan menyesuaikan.", tanyakan: true },
];

export const RINCIAN_BIAYA = {
  dasar: [
    { label: "Katering", nilai: 60_000_000 },
    { label: "Kebutuhan lain", nilai: 60_000_000 },
  ],
  brosur: 120_000_000,
  tambahan: [
    { label: "Layanan dan pajak", nilai: 9_000_000 },
    { label: "Listrik", nilai: 2_500_000 },
    { label: "Lembur", nilai: 3_500_000 },
  ],
  sebenarnya: 135_000_000,
  bulanSiap: 23,
};

/** Pilihan setelah agen menyusun ulang. */
export const PILIHAN_AKHIR = [
  { id: "200", judul: "200 tamu, tanpa lembur", biayaPesta: 108_500_000, bulanSiap: 18 },
  { id: "250", judul: "250 tamu, tanpa lembur", biayaPesta: 120_000_000, bulanSiap: 20 },
  { id: "300", judul: "300 tamu, dengan lembur", biayaPesta: 135_000_000, bulanSiap: 23 },
];

export const CICILAN_TERPILIH = { awal: 3_101_196, lanjut: 4_008_736 };

export const RIWAYAT_AGEN = [
  { ikon: "lapis", teks: "Agen menghitung tiga skenario", jam: "19.02", manusia: false },
  { ikon: "orang", teks: "Dina dan Raka menyetujui batas Rp120 juta", jam: "19.10", manusia: true },
  { ikon: "pesan", teks: "Pesan terkirim ke vendor simulasi", jam: "19.11", manusia: false },
  { ikon: "nota", teks: "Agen menemukan biaya tambahan Rp15 juta", jam: "19.14", manusia: false },
  { ikon: "lapis", teks: "Agen menyusun ulang menjadi 250 tamu", jam: "19.15", manusia: false },
] as const;
