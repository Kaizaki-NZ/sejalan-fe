import { describe, expect, it, vi } from "vitest";
import { barisMasukan, isianDari, kolomBentrok, periksaMasukan } from "@/data/isian-profil";
import { buatKlienLangsung, GalatApi } from "@/data/klien";
import { buatKlienContoh } from "@/data/klien-contoh";
import { galatSementara } from "@/data/sesi";
import type { Biaya, Penawaran } from "@/data/tipe";
import { balasanDihitung, biayaBerlaku, biayaTambahanAktif, labelNilaiBiaya } from "@/data/turunan";
import { bacaAngkaTempelan, posisiKursor } from "@/lib/baca-angka";

describe("T2-05: angka yang ditempel", () => {
  it.each([
    ["50.000.000,00", 50_000_000],
    ["50000000.00", 50_000_000],
    ["50,000,000.00", 50_000_000],
    ["Rp50.000.000", 50_000_000],
    ["Rp 50.000.000,-", 50_000_000],
    ["IDR 50000000", 50_000_000],
    ["  Rp\u00a050.000.000 \n", 50_000_000],
    ["💰 Rp50.000.000", 50_000_000],
    ["Rp 50 juta", 50_000_000],
    ["50jt", 50_000_000],
    ["1,5 miliar", 1_500_000_000],
    ["2.5 juta", 2_500_000],
    ["1.500 juta", 1_500_000_000],
    ["200rb", 200_000],
    ["200 tamu", 200],
    ["5 juta per bulan", 5_000_000],
    ["0", 0],
  ])("%s terbaca %i", (teks, n) => expect(bacaAngkaTempelan(teks)).toBe(n));

  it.each(["1,5", "1e6", "-5000000", "2-3 juta", "Rp50 juta atau Rp60 juta", "5 triliun", "50.00.000", "1.000.50", "11%", "24/12", "", "gratis", "50 million"])(
    "%s ditolak, bukan ditebak",
    (teks) => expect(bacaAngkaTempelan(teks)).toBeNull(),
  );

  it("kursor tetap di tempatnya setelah titik ribuan disusun ulang", () => {
    expect(posisiKursor("Rp1.500.000", 0)).toBe(11);
    expect(posisiKursor("Rp1.500.000", 6)).toBe(3);
    expect(posisiKursor("Rp15.900.000", 5)).toBe(6);
  });
});

describe("T2-02: perubahan pasangan tidak tertimpa", () => {
  const server = async () => isianDari(await buatKlienContoh(0).rencana("contoh", null));

  it("mengenali kolom yang diubah berdua menjadi angka berbeda", async () => {
    const s = await server();
    const kini = { ...s, profil: { ...s.profil, tabungan: 90_000_000 } };
    const ubah = { profil: { tabungan: 70_000_000 }, dasar: { profil: { tabungan: s.profil.tabungan } } };
    expect(kolomBentrok(ubah, kini)).toEqual(["Tabungan (sekarang Rp90.000.000)"]);
    expect(kolomBentrok(ubah, s)).toEqual([]);
  });

  it("kolom yang berbeda, atau angka yang sama, bukan bentrok", async () => {
    const s = await server();
    const kini = { ...s, profil: { ...s.profil, tabungan: 90_000_000 } };
    expect(kolomBentrok({ profil: { gaji_gabungan: 1 }, dasar: { profil: { gaji_gabungan: s.profil.gaji_gabungan } } }, kini)).toEqual([]);
    expect(kolomBentrok({ profil: { tabungan: 90_000_000 }, dasar: { profil: { tabungan: s.profil.tabungan } } }, kini)).toEqual([]);
  });
});

describe("T2-01: semua balasan yang dihitung tampil", () => {
  const biaya = (id: string, digantikan?: boolean): Biaya => ({ id, jenis: "genset", nilai: 1, kutipan: "k", perlu_ditanyakan: false, digantikan });
  const p = (id: string, sumber: Penawaran["sumber"], dihitung?: boolean): Penawaran => ({ id, sumber, dihitung, vendor_nama: "V", kategori: "katering", isi_asli: "x", biaya: [biaya("a", true), biaya("b")] });

  it("mengikuti tanda dari backend", () => {
    const daftar = [p("m", "manual", false), p("2", "portal_vendor", true), p("1", "portal_vendor", true), p("0", "portal_vendor", false)];
    expect(balasanDihitung(daftar).map((x) => x.id)).toEqual(["2", "1"]);
    expect(biayaBerlaku(daftar[1]).map((b) => b.id)).toEqual(["b"]);
  });

  it("backend lama tanpa tanda tetap menampilkan balasan terbaru", () => {
    expect(balasanDihitung([p("m", "manual"), p("2", "simulasi"), p("1", "simulasi")]).map((x) => x.id)).toEqual(["2"]);
    expect(balasanDihitung([])).toEqual([]);
  });

  it("biaya yang digratiskan (nilai 0) disaring, sedangkan biaya bersyarat (nilai null) tetap ditanyakan", () => {
    const b1: Penawaran = {
      id: "b1",
      sumber: "portal_vendor",
      dihitung: true,
      vendor_nama: "V",
      kategori: "katering",
      isi_asli: "Balasan 1",
      biaya: [
        { id: "k", jenis: "katering", nilai: 60_000_000, kutipan: "katering", perlu_ditanyakan: false },
        { id: "g-lama", jenis: "genset", nilai: 5_000_000, kutipan: "genset lama", perlu_ditanyakan: false, digantikan: true },
        { id: "l", jenis: "listrik", nilai: 2_500_000, kutipan: "listrik", perlu_ditanyakan: false },
        { id: "o", jenis: "lembur", nilai: null, kutipan: "lembur", perlu_ditanyakan: true },
      ],
    };
    const b2: Penawaran = {
      id: "b2",
      sumber: "portal_vendor",
      dihitung: true,
      vendor_nama: "V",
      kategori: "katering",
      isi_asli: "Balasan 2",
      biaya: [
        { id: "g-gratis", jenis: "genset", nilai: 0, kutipan: "genset jadi gratis", perlu_ditanyakan: false },
        { id: "load-syarat", jenis: "loading", nilai: null, kutipan: "loading gratis jika 500 tamu", perlu_ditanyakan: true },
      ],
    };
    // Urutan dari backend: terbaru lebih dulu
    const daftar = [b2, b1];
    expect(biayaTambahanAktif(balasanDihitung(daftar)).map((b) => [b.id, b.nilai])).toEqual([
      ["l", 2_500_000],
      ["o", null],
      ["load-syarat", null],
    ]);
    expect(labelNilaiBiaya(0)).toBe("Gratis");
    expect(labelNilaiBiaya(null)).toBe("Tanyakan");
    expect(labelNilaiBiaya(2_500_000)).toBe("Rp2,5 juta");
  });
});

describe("T2-07: sesi lama tidak diganti diam-diam", () => {
  it("gangguan jaringan, kuota, dan server tidak dianggap sesi berakhir", () => {
    expect(galatSementara({ name: "AuthRetryableFetchError", status: 0 })).toBe(true);
    expect(galatSementara({ status: 429 })).toBe(true);
    expect(galatSementara({ status: 503 })).toBe(true);
    expect(galatSementara({ name: "AuthApiError", status: 400 })).toBe(false);
    expect(galatSementara(null)).toBe(false);
  });

  it("permintaan tidak diulang dengan sesi tamu baru", async () => {
    const ambil = vi.fn(async () => new Response("{}", { status: 401 }));
    const segarkan = async () => {
      throw new GalatApi("SESI_BERAKHIR", "Sesi berakhir.", 401);
    };
    const klien = buatKlienLangsung({ token: async () => "lama", segarkan }, ambil);
    await expect(klien.rencana("r1", null)).rejects.toMatchObject({ kode: "SESI_BERAKHIR" });
    expect(ambil).toHaveBeenCalledTimes(1);
  });
});

describe("T2-11: masukan diperiksa sebelum dikirim", () => {
  it("menyebut batas baris dan huruf", () => {
    expect(barisMasukan(" a \n\n b ")).toEqual(["a", "b"]);
    expect(periksaMasukan({ wajib: Array(21).fill("x"), bisa_ditawar: [] })).toEqual(["Kurangi masukan menjadi paling banyak 20 baris."]);
    expect(periksaMasukan({ wajib: [], bisa_ditawar: ["x".repeat(201)] })).toHaveLength(1);
    expect(periksaMasukan({ wajib: ["x".repeat(200)], bisa_ditawar: [] })).toEqual([]);
  });
});
