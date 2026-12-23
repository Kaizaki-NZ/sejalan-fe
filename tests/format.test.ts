import { describe, expect, it } from "vitest";
import { jamWib, persenDariBp, rupiahPenuh, rupiahSingkat, tanggalPendek } from "@/lib/format";

describe("jamWib", () => {
  it("selalu memakai waktu Jakarta, juga saat melewati tengah malam", () => {
    expect(jamWib("2026-12-23T07:32:00Z")).toBe("14.32");
    expect(jamWib("2026-12-23T17:05:00Z")).toBe("00.05");
  });
});

describe("rupiahPenuh", () => {
  it("memberi titik ribuan", () => {
    expect(rupiahPenuh(120_000_000)).toBe("Rp120.000.000");
    expect(rupiahPenuh(3_101_196)).toBe("Rp3.101.196");
    expect(rupiahPenuh(0)).toBe("Rp0");
  });
  it("menangani angka negatif", () => {
    expect(rupiahPenuh(-10_000_000)).toBe("-Rp10.000.000");
  });
  it("menolak angka desimal", () => {
    expect(() => rupiahPenuh(1.5)).toThrow();
  });
});

describe("rupiahSingkat", () => {
  it("memakai juta dengan satu desimal", () => {
    expect(rupiahSingkat(120_000_000)).toBe("Rp120 juta");
    expect(rupiahSingkat(108_500_000)).toBe("Rp108,5 juta");
    expect(rupiahSingkat(2_500_000)).toBe("Rp2,5 juta");
    expect(rupiahSingkat(13_500_000)).toBe("Rp13,5 juta");
  });
  it("tidak membulatkan ke atas", () => {
    expect(rupiahSingkat(4_008_736)).toBe("Rp4 juta");
    expect(rupiahSingkat(3_101_196)).toBe("Rp3,1 juta");
  });
  it("memakai ribu dan miliar", () => {
    expect(rupiahSingkat(200_000)).toBe("Rp200 ribu");
    expect(rupiahSingkat(1_250_000_000)).toBe("Rp1,2 miliar");
    expect(rupiahSingkat(500)).toBe("Rp500");
  });
  it("memakai dua desimal untuk harga rumah", () => {
    expect(rupiahSingkat(1_380_000_000, 2)).toBe("Rp1,38 miliar");
    expect(rupiahSingkat(1_050_000_000, 2)).toBe("Rp1,05 miliar");
    expect(rupiahSingkat(1_300_000_000, 2)).toBe("Rp1,3 miliar");
    expect(rupiahSingkat(175_000_000, 2)).toBe("Rp175 juta");
  });
});

describe("tanggalPendek", () => {
  it("menulis bulan dalam bahasa Indonesia", () => {
    expect(tanggalPendek("2026-12-23")).toBe("23 Des 2026");
    expect(tanggalPendek("2026-08-01T00:00:00Z")).toBe("1 Agu 2026");
  });
});

describe("persenDariBp", () => {
  it("mengubah basis poin ke persen", () => {
    expect(persenDariBp(2970)).toBe("29,7%");
    expect(persenDariBp(3000)).toBe("30%");
    expect(persenDariBp(2000)).toBe("20%");
    expect(persenDariBp(3340)).toBe("33,4%");
    expect(persenDariBp(705)).toBe("7,05%");
  });
});
