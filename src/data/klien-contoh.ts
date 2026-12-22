import { GalatApi, type Klien } from "./klien";
import rekaman from "./rekaman.json";
import type { CekSubsidi, Komparasi, LangkahAgen, Penawaran, Persetujuan, Rencana, Skenario, StatusRencana } from "./tipe";

/**
 * Pengganti backend saat NEXT_PUBLIC_API_URL kosong. Semua angka adalah rekaman
 * jawaban sejalan-be untuk contoh Dina dan Raka, jadi isian tidak bisa diubah.
 * Urutan status dan syarat persetujuannya sama dengan backend.
 */
export function buatKlienContoh(jeda = 900): Klien {
  const d = structuredClone(rekaman) as unknown as {
    rencana: Rencana;
    skenarioAwal: Skenario[];
    skenarioAkhir: Skenario[];
    pesan: Rencana["pesan_vendor"][number];
    vendor: { id: string; nama: string; kategori: "katering" }[];
    penawaran: Penawaran;
    komparasi: Komparasi;
    subsidi: CekSubsidi;
    riwayat: LangkahAgen[];
  };
  let r: Rencana;
  let penawaran: Penawaran[];
  let langkah: number;
  const mulai = () => {
    r = structuredClone(d.rencana);
    penawaran = [];
    langkah = 0;
  };
  mulai();

  const tunggu = () => new Promise((s) => setTimeout(s, jeda));
  const tetap = async () => {
    throw new GalatApi("DATA_CONTOH", "Mode data contoh: angka tidak bisa diubah. Sambungkan backend untuk memakai angka kalian.");
  };
  const setujuBerdua = (objek: Persetujuan["objek"], objekId?: string) =>
    ["calon_a", "calon_b"].every((p) => r.persetujuan.some((s) => s.pihak_id === p && s.versi === r.versi && s.objek === objek && (!objekId || s.objek_id === objekId)));
  const belum = () => new GalatApi("BELUM_DISETUJUI", "Kedua calon pengantin wajib setuju dulu.", 409);

  // banyak langkah agen yang sudah tercatat pada akhir tiap status
  const sampai = (alat: string) => d.riwayat.findIndex((x) => x.alat === alat);

  return {
    bukaRencana: async () => r.id,
    rencana: async (_, sebagai) => {
      const salin = structuredClone(r);
      for (const p of salin.pihak) if (p.masukan && p.id === sebagai && p.peran === "calon_b") p.masukan.batas_rahasia = 120_000_000;
      return salin;
    },
    simpanPesta: tetap,
    simpanProfil: tetap,
    simpanKpr: tetap,
    simpanMasukan: tetap,
    hitungSkenario: tetap,
    komparasi: async () => d.komparasi,
    subsidi: async () => d.subsidi,
    vendor: async () => d.vendor,
    buatPesan: tetap,
    async kirimPesan() {
      if (!setujuBerdua("pesan_vendor", d.pesan.id)) throw belum();
      r.pesan_vendor = [{ ...d.pesan, status: "terkirim" }];
      penawaran = [{ ...d.penawaran, biaya: [] }];
      r.status = "MEMERIKSA_BIAYA";
    },
    penawaran: async () => structuredClone(penawaran),
    penawaranManual: tetap,
    async setujui(_, isi) {
      if (isi.versi !== r.versi) throw new GalatApi("VERSI_BERUBAH", "Rencana sudah berubah. Muat ulang halaman.", 409);
      r.persetujuan = [...r.persetujuan, { ...isi, objek_id: isi.objek_id ?? null }];
      if (isi.objek === "batas_pesta" && r.status === "MENUNGGU_BATAS" && setujuBerdua("batas_pesta")) r.status = "MENYUSUN_PESAN";
    },
    async kunci() {
      if (!setujuBerdua("rencana_akhir")) throw belum();
      r.status = "TERKUNCI";
    },
    async bukaVersiBaru() {
      const versi = r.versi + 1;
      mulai();
      r.versi = versi;
    },
    aturUlang: async () => mulai(),
    async jalankanAgen() {
      await tunggu();
      const lanjut: Partial<Record<StatusRencana, () => void>> = {
        DRAF: () => {
          r.skenario = d.skenarioAwal.map((s) => ({ ...s, versi: r.versi }));
          r.status = "MENUNGGU_BATAS";
          langkah = sampai("susun_vendor");
        },
        MENYUSUN_PESAN: () => {
          r.pesan_vendor = [{ ...d.pesan, versi_rencana: r.versi }];
          r.status = "MENUNGGU_IZIN_KIRIM";
          langkah = sampai("kirim_permintaan");
        },
        MEMERIKSA_BIAYA: () => {
          penawaran = [d.penawaran];
          r.skenario = d.skenarioAkhir.map((s) => ({ ...s, versi: r.versi }));
          r.status = "MENUNGGU_KUNCI";
          langkah = d.riwayat.length;
        },
      };
      lanjut[r.status]?.();
      return { mode_cadangan: true };
    },
    riwayat: async () => d.riwayat.slice(0, langkah),
  };
}
