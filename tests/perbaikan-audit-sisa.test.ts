import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/lapor/route";
import { periksaIsian } from "@/data/isian-profil";
import { KPR_KOSONG } from "@/data/katalog";
import { buatKlienLangsung } from "@/data/klien";
import { MAKS_HURUF_LAPORAN, MAKS_LAPORAN, letakGalat, rapikanLaporan, samarkan } from "@/lib/lapor";

const sesi = () => ({ token: async () => "t", segarkan: async () => "t" });

describe("T11-3: laporan tidak memuat data rencana", () => {
  it.each([
    ["Gagal memuat https://sejalan.example/portal-vendor?kode=RAHASIA", "RAHASIA"],
    ['Unexpected token "Nadia dan Raihan" di JSON', "Nadia"],
    ["Batas pesta 185.000.000 lewat", "185"],
    ["kode 3f0c9a52-7a51-4d7e-9a55-0f6f4a1c2b3d tidak dikenal", "3f0c9a52"],
    ["email nadia@contoh.id ditolak", "nadia"],
  ])("menyamarkan %s", (teks, rahasia) => {
    expect(samarkan(teks)).not.toContain(rahasia);
  });

  it("hanya bentuk yang dikenal yang lolos, tanpa kolom tambahan", () => {
    expect(rapikanLaporan({ jenis: "vital", nama: "LCP", nilai: 1234.56789, nilaian: "good", halaman: "/profil", kode: "RAHASIA" })).toEqual({ jenis: "vital", nama: "LCP", nilai: 1234.568, nilaian: "good", halaman: "/profil" });
    expect(rapikanLaporan({ jenis: "jawaban_keliru", nama: "gemini", alat: ["hitung_skenario", { x: 1 }], jawaban: "250 tamu", halaman: "/portal-vendor?kode=ABC" })).toEqual({ jenis: "jawaban_keliru", nama: "gemini", alat: ["hitung_skenario", "lain"], halaman: "lain" });
    for (const x of [null, "teks", {}, { jenis: "lain" }, { jenis: "vital", nilai: "1" }, { jenis: "vital", nilai: Infinity }]) expect(rapikanLaporan(x)).toBeNull();
  });

  it("letak galat hanya nama berkas dan barisnya", () => {
    expect(letakGalat("Error: x\n    at f (https://sejalan.example/_next/static/chunks/ab12.js:3:45)")).toBe("ab12.js:3:45");
    expect(letakGalat(undefined)).toBe("");
  });
});

describe("T11-3: penerima laporan", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  afterEach(() => log.mockClear());
  const kirim = (isi: string, kepala: Record<string, string> = { "sec-fetch-site": "same-origin" }) => POST(new Request("http://situs.test/lapor", { method: "POST", body: isi, headers: kepala }));
  const galat = { jenis: "galat", nama: "TypeError", pesan: "x\ny", letak: "a.js:1:2", halaman: "/" };

  it("menulis satu baris per laporan, sebanyak-banyaknya batas yang ditentukan", async () => {
    expect((await kirim(JSON.stringify([galat]))).status).toBe(204);
    expect(log).toHaveBeenCalledOnce();
    expect(String(log.mock.calls[0][0])).not.toContain("\n");
    log.mockClear();
    await kirim(JSON.stringify(Array(MAKS_LAPORAN + 5).fill(galat)));
    expect(log).toHaveBeenCalledTimes(MAKS_LAPORAN);
  });

  it("menolak situs lain, isi terlalu besar, dan isi yang rusak", async () => {
    expect((await kirim("[]", { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect((await kirim("[]", {})).status).toBe(403);
    expect((await kirim("[]", { origin: "http://lain.test", host: "situs.test" })).status).toBe(403);
    expect((await kirim("[]", { origin: "http://situs.test", host: "situs.test" })).status).toBe(204);
    expect((await kirim(`["${"x".repeat(MAKS_HURUF_LAPORAN)}"]`)).status).toBe(413);
    expect((await kirim("bukan json")).status).toBe(400);
    expect((await kirim("{}")).status).toBe(400);
    expect(log).not.toHaveBeenCalled();
  });
});

describe("T6-1: daftar rencana tidak diminta dua kali", () => {
  it("memakai daftar yang sudah diambil", async () => {
    const minta = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { id: "baru", pihak: [{ id: "a", peran: "calon_a" }, { id: "b", peran: "calon_b" }] } })));
    const klien = buatKlienLangsung(sesi(), minta);
    expect(await klien.bukaRencana([{ id: "lama" }])).toEqual({ id: "lama", pihakId: null });
    expect(minta).not.toHaveBeenCalled();
    expect(await klien.bukaRencana([])).toEqual({ id: "baru", pihakId: "b" });
    expect(minta).toHaveBeenCalledOnce();
  });
});

describe("T9-2: pertanyaan ke agen bisa dihentikan", () => {
  it("memutus permintaan dan tidak mengirim ulang", async () => {
    const minta = vi.fn((_: unknown, init?: RequestInit) => new Promise<Response>((_, gagal) => init?.signal?.addEventListener("abort", () => gagal(new DOMException("berhenti", "AbortError")))));
    const kendali = new AbortController();
    const jawaban = buatKlienLangsung(sesi(), minta as typeof fetch).tanyaKopilotStream("r", "halo", undefined, undefined, kendali.signal);
    const hasil = expect(jawaban).rejects.toThrow();
    await vi.waitFor(() => expect(minta).toHaveBeenCalledOnce());
    kendali.abort();
    await hasil;
    expect(minta).toHaveBeenCalledOnce();
  });
});

describe("T5-3: setiap kesalahan menunjuk kolomnya", () => {
  it("menyebut kolom untuk angka dan masukan pihak", () => {
    const pesta = { kota_kab: "Kab. Bogor", batas_tunggu_bulan: 20, target_tamu: 0, harga_per_tamu: 200_000, kebutuhan_lain: 0 };
    const profil = { tabungan: 1, dana_darurat: 0, setoran_bulanan: 0, gaji_gabungan: 0, cicilan_lain: 0 };
    const kpr = { ...KPR_KOSONG, harga_rumah: 500_000_000, tipe_rumah: "36/60" };
    const masukan = [{ pihak_id: "a", wajib: ["x".repeat(201)], bisa_ditawar: [] }];
    expect(periksaIsian({ pesta, profil, kpr, masukan }).map((x) => x.kolom)).toEqual(["gaji_gabungan", "target_tamu", "wajib-a"]);
  });
});
