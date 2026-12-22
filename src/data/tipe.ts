/**
 * Bentuk data dari backend sejalan-be, kontrak versi 1.1.0
 * (GET /api/kontrak). Hanya bagian yang dipakai website.
 * Uang = bilangan bulat rupiah. Persen dan bunga = basis poin (700 = 7%).
 */

export type StatusRencana =
  | "DRAF"
  | "MENUNGGU_BATAS"
  | "MENYUSUN_PESAN"
  | "MENUNGGU_IZIN_KIRIM"
  | "MENUNGGU_BALASAN"
  | "MEMERIKSA_BIAYA"
  | "MENUNGGU_KUNCI"
  | "TERKUNCI";

export type Peran = "calon_a" | "calon_b" | "keluarga";
export type Calon = Exclude<Peran, "keluarga">;
export type Objek = "batas_pesta" | "pesan_vendor" | "rencana_akhir";
export type Keputusan = "setuju" | "ubah" | "tolak";
export type Kategori = "gedung" | "katering" | "wo" | "dekorasi" | "dokumentasi" | "rias" | "lain";

export type Pihak = {
  id: string;
  peran: Peran;
  nama: string;
  /** batas_rahasia hanya ada pada pihak yang sedang dibuka; backend menghapus milik pihak lain. */
  masukan: { wajib: string[]; bisa_ditawar: string[]; batas_rahasia?: number | null } | null;
};

export type ProfilDana = {
  tabungan: number;
  dana_darurat: number;
  setoran_bulanan: number;
  gaji_gabungan: number;
  cicilan_lain: number;
};

export type RencanaKpr = {
  jenis: "biasa" | "subsidi";
  harga_rumah: number;
  biaya_awal: number;
  uang_muka_bp: number;
  tenor_tahun: number;
  bunga_promo_bp: number;
  lama_promo_tahun: number;
  bunga_lanjut_bp: number;
  batas_rasio_bp: number;
};

export type PengaturanPesta = {
  target_tamu: number;
  harga_per_tamu: number;
  kebutuhan_lain: number;
  kota_kab: string;
  batas_tunggu_bulan: number;
};

export type UjiBunga = { kenaikanBp: number; cicilanLanjut: number; rasioLanjutBp: number | null; lewatBatasRasio: boolean };
export type Benturan = { kode: string; pihak_terkait: string; penjelasan: string };

export type Skenario = {
  id: string;
  versi: number;
  label: string;
  jumlah_tamu: number;
  biaya_pesta: number;
  sisa_dana: number;
  bulan_menunggu: number | null;
  cicilan_awal: number;
  cicilan_lanjut: number;
  rasio_bp: number | null;
  alasan: string;
  detail_hitung: {
    biaya_brosur: number;
    biaya_tambahan: number;
    sanggup_dibayar: boolean;
    lewat_batas_tunggu: boolean;
    lewat_batas_rasio_kpr: boolean;
    dampak_kausal: { ringkasan: string; bulanSebelum: number | null; bulanSesudah: number | null };
    uji_kejut_bunga: UjiBunga[];
    benturan: Benturan[];
  };
};

export type Persetujuan = { pihak_id: string; versi: number; objek: Objek; objek_id: string | null; keputusan: Keputusan };

export type PesanVendor = {
  id: string;
  vendor_id: string;
  versi_rencana: number;
  jumlah_tamu: number;
  isi: string;
  status: "draf" | "terkirim" | "ditolak";
};

export type Rencana = PengaturanPesta & {
  id: string;
  status: StatusRencana;
  versi: number;
  jumlah_susun_ulang: number;
  pihak: Pihak[];
  profil_dana: ProfilDana | null;
  rencana_kpr: RencanaKpr | null;
  skenario: Skenario[];
  persetujuan: Persetujuan[];
  pesan_vendor: PesanVendor[];
};

export type Biaya = { id: string; jenis: string; nilai: number | null; kutipan: string; perlu_ditanyakan: boolean };

export type Penawaran = {
  id: string;
  vendor_nama: string;
  kategori: Kategori;
  sumber: "simulasi" | "manual";
  isi_asli: string;
  biaya: Biaya[];
};

export type Vendor = { id: string; nama: string; kategori: Kategori };

export type Komparasi = {
  batas_rasio_bp: number;
  perbandingan: {
    uang_muka_bp: number;
    bulan_menunggu: number | null;
    cicilan_setelah_promo: number;
    rasio_setelah_promo_bp: number | null;
    lewat_batas_rasio: boolean;
    uji_kejut_bunga: UjiBunga[];
  }[];
};

export type CekSubsidi = {
  hasil: "mungkin_memenuhi" | "tidak_memenuhi" | "perlu_dicek";
  alasan: string[];
  sumberUrl: string | null;
  diambilPada: string | null;
  catatanPenting: string;
};

export type LangkahAgen = {
  id: string;
  langkah_ke: number;
  sub_tugas: string;
  alat: string;
  hasil: { sumber_pemicu?: "tool_call_llm" | "orkestrator_deterministik" } | null;
  durasi_ms: number;
  galat: string | null;
  mode_cadangan: boolean;
  dibuat: string;
};

export type HasilManual = {
  penawaran: Penawaran;
  mode_cadangan: boolean;
  vendor_penuh: boolean;
  terdeteksi_injeksi: boolean;
};
