import { describe, expect, it } from "vitest";
import { pasangkanHuruf } from "@/komponen/beranda/huruf";

describe("pasangkanHuruf", () => {
  it("memasangkan semua huruf bila teksnya sama", () => {
    expect(pasangkanHuruf("nikah", "nikah")).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 4],
    ]);
  });

  it("menjaga urutan, jadi huruf tidak saling menyilang", () => {
    const awal = "Biayanikahterusbertambah?";
    const akhir = "Sepakatibiayanikahsebelummembayar";
    const pasangan = pasangkanHuruf(awal, akhir);
    pasangan.forEach(([i, j], n) => {
      expect(awal[i]).toBe(akhir[j]);
      if (n > 0) {
        expect(i).toBeGreaterThan(pasangan[n - 1][0]);
        expect(j).toBeGreaterThan(pasangan[n - 1][1]);
      }
    });
    // "iayanikah" di judul lama harus pindah utuh ke judul baru
    expect(pasangan.slice(0, 9)).toEqual(Array.from({ length: 9 }, (_, n) => [n + 1, n + 9]));
  });

  it("kosong bila tidak ada huruf yang sama atau teksnya kosong", () => {
    expect(pasangkanHuruf("abc", "xyz")).toEqual([]);
    expect(pasangkanHuruf("", "abc")).toEqual([]);
    expect(pasangkanHuruf("abc", "")).toEqual([]);
  });
});
