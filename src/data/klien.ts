import type {
  CekSubsidi,
  HasilManual,
  Kategori,
  Keputusan,
  Komparasi,
  LangkahAgen,
  Objek,
  Penawaran,
  PengaturanPesta,
  ProfilDana,
  Rencana,
  RencanaKpr,
  Vendor,
} from "./tipe";

/** Galat dari backend. `pesan` sudah berbahasa Indonesia dan boleh ditampilkan langsung. */
export class GalatApi extends Error {
  constructor(
    readonly kode: string,
    pesan: string,
    readonly status = 0,
  ) {
    super(pesan);
    this.name = "GalatApi";
  }
}

export type Masukan = { pihak_id: string; wajib: string[]; bisa_ditawar: string[]; batas_rahasia?: number | null };
export type Setuju = { pihak_id: string; versi: number; objek: Objek; objek_id?: string | null; keputusan: Keputusan };

/** Semua yang dibutuhkan website dari backend. Dipenuhi oleh backend asli dan oleh data contoh. */
export interface Klien {
  /** Rencana terakhir milik sesi ini, atau rencana contoh Dina dan Raka yang baru. */
  bukaRencana(): Promise<string>;
  rencana(id: string, sebagai: string | null): Promise<Rencana>;
  simpanPesta(id: string, isi: PengaturanPesta): Promise<unknown>;
  simpanProfil(id: string, isi: ProfilDana): Promise<unknown>;
  simpanKpr(id: string, isi: RencanaKpr): Promise<unknown>;
  simpanMasukan(id: string, isi: Masukan): Promise<unknown>;
  hitungSkenario(id: string): Promise<unknown>;
  komparasi(id: string): Promise<Komparasi>;
  subsidi(r: Rencana): Promise<CekSubsidi>;
  vendor(kota: string): Promise<Vendor[]>;
  buatPesan(id: string, isi: { vendor_id: string; isi: string; jumlah_tamu: number }): Promise<unknown>;
  kirimPesan(pesanId: string): Promise<unknown>;
  penawaran(id: string): Promise<Penawaran[]>;
  penawaranManual(id: string, isi: { vendor_nama: string; kategori: Kategori; isi_chat_penawaran: string }): Promise<HasilManual>;
  setujui(id: string, isi: Setuju): Promise<unknown>;
  kunci(id: string, versi: number): Promise<unknown>;
  bukaVersiBaru(id: string): Promise<unknown>;
  aturUlang(id: string): Promise<unknown>;
  jalankanAgen(id: string): Promise<{ mode_cadangan: boolean }>;
  riwayat(id: string): Promise<LangkahAgen[]>;
}

/** next.config.ts meneruskan alamat ini ke backend, jadi browser tidak terkena batasan CORS. */
const PANGKAL = "/api-sejalan";
const BATAS_WAKTU_MS = 60_000;

export type Sesi = { token: () => Promise<string>; segarkan: () => Promise<string> };

export function buatKlienLangsung(sesi: Sesi, ambil: typeof fetch = (...a) => fetch(...a)): Klien {
  async function panggil<T>(metode: string, jalur: string, isi?: unknown, kepala: Record<string, string> = {}, ulang = true): Promise<T> {
    const token = ulang ? await sesi.token() : await sesi.segarkan();
    let res: Response;
    try {
      res = await ambil(`${PANGKAL}${jalur}`, {
        method: metode,
        headers: { Authorization: `Bearer ${token}`, ...(isi === undefined ? {} : { "Content-Type": "application/json" }), ...kepala },
        body: isi === undefined ? undefined : JSON.stringify(isi),
        signal: AbortSignal.timeout(BATAS_WAKTU_MS),
      });
    } catch (e) {
      const lama = e instanceof DOMException && e.name === "TimeoutError";
      throw new GalatApi("TIDAK_TERSAMBUNG", lama ? "Server terlalu lama menjawab. Coba lagi." : "Server tidak bisa dihubungi. Periksa internet, lalu coba lagi.");
    }
    // sesi kedaluwarsa: masuk ulang sekali, lalu ulangi permintaan yang sama
    if (res.status === 401 && ulang) return panggil(metode, jalur, isi, kepala, false);
    const j = (await res.json().catch(() => null)) as { ok?: boolean; data?: T; kode?: string; pesan?: string } | null;
    if (!j?.ok) throw new GalatApi(j?.kode ?? "KESALAHAN_SERVER", j?.pesan ?? "Server sedang bermasalah. Coba lagi beberapa saat.", res.status);
    return j.data as T;
  }

  const r = (id: string, akhir = "") => `/rencana/${id}${akhir}`;
  return {
    async bukaRencana() {
      const { daftar } = await panggil<{ daftar: { id: string }[] }>("GET", "/rencana");
      if (daftar[0]) return daftar[0].id;
      return (await panggil<{ id: string }>("POST", "/rencana", { contoh: true })).id;
    },
    rencana: (id, sebagai) => panggil("GET", r(id, sebagai ? `?sebagai=${sebagai}` : "")),
    simpanPesta: (id, isi) => panggil("PUT", r(id, "/pesta"), isi),
    simpanProfil: (id, isi) => panggil("PUT", r(id, "/profil"), isi),
    simpanKpr: (id, isi) => panggil("PUT", r(id, "/kpr"), isi),
    simpanMasukan: (id, isi) => panggil("PUT", r(id, "/masukan"), isi),
    hitungSkenario: (id) => panggil("POST", r(id, "/skenario"), {}),
    komparasi: (id) => panggil("GET", r(id, "/komparasi-dp")),
    subsidi: (x) => {
      const q = new URLSearchParams({
        wilayah: x.kota_kab,
        gaji_gabungan: String(x.profil_dana?.gaji_gabungan ?? 0),
        harga_rumah: String(x.rencana_kpr?.harga_rumah ?? 0),
      });
      return panggil("GET", `/kpr/subsidi?${q}`);
    },
    vendor: async (kota) => (await panggil<{ daftar: Vendor[] }>("GET", `/vendor?${new URLSearchParams({ kota_kab: kota })}`)).daftar,
    buatPesan: (id, isi) => panggil("POST", r(id, "/pesan"), isi),
    // satu kunci per pesan: menekan dua kali atau memuat ulang halaman tidak mengirim dua kali
    kirimPesan: (pesanId) => panggil("POST", `/pesan/${pesanId}/kirim`, undefined, { "Idempotency-Key": `kirim-${pesanId}` }),
    penawaran: async (id) => (await panggil<{ daftar: Penawaran[] }>("GET", r(id, "/penawaran"))).daftar,
    penawaranManual: (id, isi) => panggil("POST", r(id, "/penawaran-manual"), isi),
    setujui: (id, isi) => panggil("POST", r(id, "/persetujuan"), isi),
    kunci: (id, versi) => panggil("POST", r(id, "/kunci"), { versi }),
    bukaVersiBaru: (id) => panggil("POST", r(id, "/buka-versi-baru"), {}),
    aturUlang: (id) => panggil("POST", r(id, "/atur-ulang"), {}),
    jalankanAgen: (id) => panggil("POST", r(id, "/agen/jalankan"), {}),
    riwayat: async (id) => (await panggil<{ daftar: LangkahAgen[] }>("GET", r(id, "/riwayat-agen"))).daftar,
  };
}
