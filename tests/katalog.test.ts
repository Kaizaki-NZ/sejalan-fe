import { describe, expect, it } from "vitest";
import { KATALOG_REKAMAN, KPR_KOSONG, WILAYAH, gambarRumah, kprDariKatalog, kunciRumah, saringKatalog } from "@/data/katalog";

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
