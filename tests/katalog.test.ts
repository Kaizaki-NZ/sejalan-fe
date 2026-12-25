import { describe, expect, it } from "vitest";
import { PILIHAN_PESTA, RUMAH_CONTOH } from "@/data/contoh";
import katalogRumahRaw from "@/data/katalog-rumah.json";
import rumahContohRaw from "@/data/rumah-contoh.json";
import { KATALOG_REKAMAN, KPR_KOSONG, WILAYAH, gambarRumah, kprDariKatalog, kprDariRumahTerdekat, kunciRumah, saringKatalog } from "@/data/katalog";
import { buatKlienContoh } from "@/data/klien-contoh";

const BI_URL = "https://www.bi.go.id/id/publikasi/laporan/Pages/SHPR_Tw_III_2026.aspx";
const CATATAN_BI = "; rentang harga perkiraan tim dan tautan hanya acuan tren harga BI";

const semua = { wilayah: "", kondisi: "", mulaiDiBawah: 0 } as const;
const cari = (tipe: string, wilayah: string) => {
  const x = KATALOG_REKAMAN.find((r) => r.tipe_rumah === tipe && r.kota_kab === wilayah);
  if (!x) throw new Error("tidak ada di rekaman");
  return x;
};

describe("katalog rumah", () => {
  it("setiap wilayah punya rumah, dan tidak ada kunci kembar", () => {
    for (const w of WILAYAH) expect(saringKatalog(KATALOG_REKAMAN, { ...semua, wilayah: w }).length, w).toBeGreaterThan(0);
    expect(new Set(KATALOG_REKAMAN.map(kunciRumah)).size).toBe(KATALOG_REKAMAN.length);
    expect(KATALOG_REKAMAN.every((x) => WILAYAH.includes(x.kota_kab))).toBe(true);
  });

  it("tidak memuat tautan rumah123 dan sumber data mengikuti konvensi backend", () => {
    expect(JSON.stringify(katalogRumahRaw)).not.toMatch(/rumah123/i);
    expect(JSON.stringify(rumahContohRaw)).not.toMatch(/rumah123/i);

    const semuaRumahContoh = [
      ...rumahContohRaw.awal.pilihan.flatMap((p) => p.rumah),
      ...rumahContohRaw.akhir.pilihan.flatMap((p) => p.rumah),
    ];
    for (const item of [...katalogRumahRaw, ...semuaRumahContoh]) {
      if (item.status === "terverifikasi") {
        expect(item.sumber_url).toBe("https://sikumbang.tapera.go.id/");
        expect(item.diambil_pada).toBe("2026-12-23");
      } else if (item.status === "perkiraan") {
        expect(item.sumber_url).toBe(BI_URL);
        expect(item.diambil_pada).toBe("2026-12-24");
        expect(item.catatan.endsWith(CATATAN_BI)).toBe(true);
      }
    }
  });

  it("urut dari yang termurah dan mengikuti saringan", () => {
    const h = saringKatalog(KATALOG_REKAMAN, { wilayah: "Kota Depok", kondisi: "rumah_second", mulaiDiBawah: 500_000_000 });
    expect(h.map((x) => x.tipe_rumah)).toEqual(["45/72"]);
    const harga = saringKatalog(KATALOG_REKAMAN, semua).map((x) => x.harga_min);
    expect(harga).toEqual([...harga].sort((a, b) => a - b));
  });

  it("memilih gambar menurut luas bangunan", () => {
    expect(gambarRumah(cari("36/60", "Kota Depok"))).toBe("rumah-kecil");
    expect(gambarRumah(cari("45/72", "Kota Depok"))).toBe("rumah-sedang");
    expect(gambarRumah(cari("70/105", "Kota Depok"))).toBe("rumah-besar");
    expect(gambarRumah(cari("Apartemen 2BR (36 m2)", "DKI Jakarta"))).toBe("apartemen");
  });

  it("mengisi rencana rumah tanpa mengubah isian lain", () => {
    const lama = { ...KPR_KOSONG, biaya_awal: 30_000_000, tenor_tahun: 15 };
    const x = cari("36/72", "Kab. Bogor");
    expect(kprDariKatalog(lama, x, x.harga_maks)).toEqual({ ...lama, kondisi_rumah: "rumah_second", tipe_rumah: "36/72", harga_rumah: 430_000_000, biaya_renovasi: 25_000_000 });
  });

  it("mempertahankan cara beli yang didukung, dan mengganti yang tidak", () => {
    const bertahap = { ...KPR_KOSONG, jenis: "cash_bertahap" as const, tenor_bulan: 24 };
    expect(kprDariKatalog(bertahap, cari("36/60", "Kota Depok"), 1)).toMatchObject({ jenis: "cash_bertahap", tenor_bulan: 24 });
    expect(kprDariKatalog(bertahap, cari("36/72", "Kab. Bogor"), 1)).toMatchObject({ jenis: "biasa", tenor_bulan: null });
    expect(kprDariKatalog(KPR_KOSONG, cari("30/60", "Kab. Bogor"), 1).jenis).toBe("subsidi");
  });
});

describe("rumah yang masih terjangkau setelah pesta", () => {
  it("rekaman beranda memakai ukuran dan biaya pesta yang sama dengan angka contoh lain", () => {
    const pesta = RUMAH_CONTOH.pilihan.map((p) => ({ tamu: p.jumlah_tamu, biaya: p.biaya_pesta }));
    expect(pesta).toEqual([...PILIHAN_PESTA].reverse().map(({ tamu, biaya }) => ({ tamu, biaya })));
    expect(RUMAH_CONTOH.jumlah_katalog).toBe(KATALOG_REKAMAN.length);
  });

  it("semua rumah di rekaman memenuhi batas tunggu dan batas cicilan", () => {
    for (const x of RUMAH_CONTOH.pilihan.flatMap((p) => p.rumah)) {
      expect(x.bulan_menunggu).toBeLessThanOrEqual(RUMAH_CONTOH.batas_tunggu_bulan);
      expect(x.rasio_lanjut_bp).toBeLessThanOrEqual(RUMAH_CONTOH.batas_rasio_bp);
    }
  });

  it("menjadi target dengan harga, biaya awal, dan cara beli dari backend", () => {
    const x = RUMAH_CONTOH.pilihan[0].rumah[0];
    expect(kprDariRumahTerdekat({ ...KPR_KOSONG, biaya_awal: 30_000_000 }, x)).toMatchObject({ jenis: x.skema, tipe_rumah: x.tipe_rumah, harga_rumah: x.harga_acuan, biaya_awal: x.biaya_awal });
  });

  it("mode contoh memakai biaya perkiraan sebelum vendor membalas", async () => {
    const h = await buatKlienContoh(0).rumahTerdekat("contoh");
    expect(h.pilihan.map((p) => p.biaya_pesta)).toEqual([100_000_000, 110_000_000, 120_000_000]);
  });
});
