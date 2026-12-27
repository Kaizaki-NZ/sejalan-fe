import { describe, expect, it, vi } from "vitest";
import { saranTawar } from "@/data/isian-profil";
import { buatKlienLangsung } from "@/data/klien";
import rekaman from "@/data/rekaman.json";
import type { AksiDisarankan, Penawaran, PesanVendor, Rencana, Vendor } from "@/data/tipe";
import { isiBersama, kateringBersama, pesanKelompok, setujuBerdua, sudahSetuju, susunThread } from "@/data/turunan";

const dasar = structuredClone(rekaman.rencana) as unknown as Rencana;
const pesan = (id: string, nama: string, lain: Partial<PesanVendor> = {}): PesanVendor => ({
  id, vendor_id: null, versi_rencana: dasar.versi, jumlah_tamu: 300, isi: `Halo ${nama}, berapa harganya?`, status: "draf", arah: "keluar", putaran: 1, saluran: "simulasi", vendor_nama_bebas: nama, kelompok_id: "k", ...lain,
});
const rencana = (pesan_vendor: PesanVendor[], setuju: [string, "calon_a" | "calon_b"][] = []): Rencana => ({
  ...dasar,
  pesan_vendor,
  persetujuan: setuju.map(([objek_id, peran]) => ({ pihak_id: dasar.pihak.find((p) => p.peran === peran)!.id, versi: dasar.versi, objek: "pesan_vendor" as const, objek_id, keputusan: "setuju" as const })),
});

describe("tiga katering: persetujuan kelompok", () => {
  const isi = [pesan("2", "Pawon"), pesan("1", "Asri"), pesan("3", "Saji", { status: "ditolak" }), pesan("4", "Lain", { kelompok_id: null })];

  it("hanya memuat pesan yang masih ikut, urut nama", () => {
    expect(pesanKelompok(rencana(isi), "k").map((p) => p.id)).toEqual(["1", "2"]);
  });

  it("dianggap setuju hanya bila semua pesannya disetujui", () => {
    const k = { kelompokId: "k" };
    const sebagian = rencana(isi, [["1", "calon_a"], ["2", "calon_a"], ["1", "calon_b"]]);
    expect(sudahSetuju(sebagian, "calon_a", "pesan_vendor", k)).toBe(true);
    expect(sudahSetuju(sebagian, "calon_b", "pesan_vendor", k)).toBe(false);
    expect(setujuBerdua(rencana(isi, [["1", "calon_a"], ["2", "calon_a"], ["1", "calon_b"], ["2", "calon_b"]]), "pesan_vendor", k)).toBe(true);
    // kelompok kosong tidak pernah dianggap setuju
    expect(sudahSetuju(sebagian, "calon_a", "pesan_vendor", { kelompokId: "tidak-ada" })).toBe(false);
    expect(sudahSetuju({ ...sebagian, versi: sebagian.versi + 1 }, "calon_a", "pesan_vendor", k)).toBe(false);
  });
});

describe("tiga katering: percakapan", () => {
  it("menyatukan pertanyaan yang sama, dan memisahkan yang isinya berbeda", () => {
    expect(isiBersama([pesan("1", "Asri"), pesan("2", "Pawon")])).toBe("Halo [nama katering], berapa harganya?");
    expect(isiBersama([pesan("1", "Asri"), pesan("2", "Pawon", { isi: "Halo Pawon, ada paket hemat?" })])).toBeNull();
  });

  it("menampilkan satu pertanyaan dengan balasan tiap katering", () => {
    const terkirim = [pesan("1", "Asri", { status: "terkirim" }), pesan("2", "Pawon", { status: "terkirim" })];
    const balasan = terkirim.map((p) => ({ ...rekaman.penawaran, id: `b${p.id}`, pesan_id: p.id, vendor_nama: p.vendor_nama_bebas })) as unknown as Penawaran[];
    const thread = susunThread(rencana(terkirim), balasan);
    expect(thread.map((b) => b.id)).toEqual(["k", "b1", "b2"]);
    expect(thread[0]).toMatchObject({ jenis: "keluar", untuk: ["Asri", "Pawon"] });
  });
});

describe("tiga katering: siapa yang bisa ditanyai", () => {
  const vendor = (["katering", "gedung", "katering"] as const).map((kategori, i): Vendor => ({ id: String(i), nama: `V${i}`, kategori }));

  it("butuh rencana contoh dan minimal dua katering", () => {
    expect(kateringBersama({ ...dasar, mode_demo: true }, vendor)).toHaveLength(2);
    expect(kateringBersama({ ...dasar, mode_demo: false }, vendor)).toEqual([]);
    expect(kateringBersama({ ...dasar, mode_demo: true }, vendor.slice(0, 2))).toEqual([]);
  });

  it("saran menawar hanya diterima untuk rencana yang sedang dibuka", () => {
    const aksi: AksiDisarankan = { id: "tawar_vendor", label: "Tawar", deskripsi: "", jenis: "api_mutasi", method: "POST", endpoint: "/api/rencana/r1/pesan/nego" };
    expect(saranTawar(aksi, "r1")).toBe(true);
    expect(saranTawar(aksi, "r2")).toBe(false);
    expect(saranTawar({ ...aksi, endpoint: "/api/rencana/r1/kunci" }, "r1")).toBe(false);
  });
});

describe("tiga katering: permintaan ke backend", () => {
  const sesi = () => ({ token: async () => "t", segarkan: async () => "t" });
  const jawab = (data: unknown) => vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ ok: true, data })));

  it("hanya mengirim jumlah_vendor bila lebih dari satu", async () => {
    const minta = jawab({});
    const klien = buatKlienLangsung(sesi(), minta);
    await klien.jalankanAgen("r", 3);
    await klien.jalankanAgen("r");
    expect(minta.mock.calls.map(([, i]) => i?.body)).toEqual(['{"jumlah_vendor":3}', "{}"]);
  });

  it("mengirim kelompok dengan kunci yang sama setiap kali ditekan", async () => {
    const minta = jawab({ status: "SUDAH_TERKIRIM" });
    const klien = buatKlienLangsung(sesi(), minta);
    await klien.kirimKelompok("r", "k1");
    await klien.kirimKelompok("r", "k1");
    const kunci = minta.mock.calls.map(([, i]) => new Headers(i?.headers).get("Idempotency-Key"));
    expect(kunci).toEqual(["kirim-k1", "kirim-k1"]);
    expect(String(minta.mock.calls[0][0])).toContain("/rencana/r/kelompok-pesan/k1/kirim");
  });

  it("tidak ada perbandingan berarti null", async () => {
    expect(await buatKlienLangsung(sesi(), jawab({ ada_perbandingan: false, daftar: [] })).perbandinganKatering("r")).toBeNull();
  });
});
