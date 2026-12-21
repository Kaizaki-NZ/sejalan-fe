import { describe, expect, it } from "vitest";
import {
  BABAK_AMPLOP,
  LEMBAR,
  RUTE_MALAM,
  RUTE_PULANG,
  posePasangan,
  poseLembar,
  skalaPada,
  tampakTotal,
  titikPadaJejak,
} from "@/komponen/beranda/gerak";

describe("jejak pasangan", () => {
  it.each([
    ["pulang", RUTE_PULANG],
    ["malam", RUTE_MALAM],
  ] as const)("%s: mulai tepat di posisi gambar asli", (_, rute) => {
    const pose = posePasangan(rute, 0);
    expect(pose.dx).toBe(0);
    expect(pose.dy).toBe(0);
    expect(pose.skala).toBe(1);
    expect(pose.putar).toBe(0);
    expect(pose.tampak).toBe(1);
    expect(pose.cahaya).toBe(0);
  });

  it.each([
    ["pulang", RUTE_PULANG],
    ["malam", RUTE_MALAM],
  ] as const)("%s: kaki awal sama dengan tengah bawah kotak potongan", (_, rute) => {
    const [x0, , x1, y1] = rute.kotak;
    expect(rute.titik[0]).toEqual([(x0 + x1) / 2, y1]);
  });

  it.each([
    ["pulang", RUTE_PULANG],
    ["malam", RUTE_MALAM],
  ] as const)("%s: akhir masuk pintu dan tidak tampak", (_, rute) => {
    const pose = posePasangan(rute, 1);
    expect(pose.tampak).toBe(0);
    expect(pose.cahaya).toBe(1);
    expect(pose.dx).toBeCloseTo(rute.dalam[0] - rute.titik[0][0]);
    expect(pose.dy).toBeCloseTo(rute.dalam[1] - rute.titik[0][1]);
  });

  it("skala mengecil makin jauh dan tidak pernah negatif", () => {
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const a = posePasangan(RUTE_PULANG, p);
      const b = posePasangan(RUTE_MALAM, p);
      expect(a.skala).toBeGreaterThan(0.3);
      expect(a.skala).toBeLessThanOrEqual(1);
      expect(b.skala).toBeGreaterThan(0.3);
      expect(b.skala).toBeLessThanOrEqual(1);
    }
    expect(skalaPada(RUTE_PULANG, 614)).toBeCloseTo(0.49);
  });

  it("titik pada jejak mengikuti ujung-ujungnya", () => {
    const jejak = [
      [0, 0],
      [10, 0],
      [10, 10],
    ] as const;
    expect(titikPadaJejak(jejak, 0)).toEqual([0, 0]);
    expect(titikPadaJejak(jejak, 0.5)).toEqual([10, 0]);
    expect(titikPadaJejak(jejak, 0.75)).toEqual([10, 5]);
    expect(titikPadaJejak(jejak, 1)).toEqual([10, 10]);
    expect(titikPadaJejak(jejak, 2)).toEqual([10, 10]);
  });

  it("gerak bersambung tanpa lompatan besar antar langkah gulir", () => {
    for (const rute of [RUTE_PULANG, RUTE_MALAM]) {
      let lalu = posePasangan(rute, 0);
      for (let p = 0.002; p <= 1; p += 0.002) {
        const kini = posePasangan(rute, p);
        expect(Math.hypot(kini.dx - lalu.dx, kini.dy - lalu.dy)).toBeLessThan(8);
        expect(Math.abs(kini.skala - lalu.skala)).toBeLessThan(0.02);
        lalu = kini;
      }
    }
  });
});

describe("lembar amplop", () => {
  it("terselip di awal dan tepat di posisi gambar asli di akhir", () => {
    LEMBAR.forEach((l, i) => {
      expect(poseLembar(i, 0).geser).toBe(l.terselip - l.atas);
      expect(poseLembar(i, 0).tulisan).toBe(0);
      expect(poseLembar(i, 1).geser).toBe(0);
      expect(poseLembar(i, 1).tulisan).toBe(1);
    });
  });

  it("lembar keluar berurutan, total paling akhir", () => {
    const akhirLembar = BABAK_AMPLOP.lembar.map(([, s]) => s);
    expect([...akhirLembar].sort()).toEqual(akhirLembar);
    expect(BABAK_AMPLOP.total[0]).toBeGreaterThanOrEqual(akhirLembar[2]);
    expect(tampakTotal(0)).toBe(0);
    expect(tampakTotal(1)).toBe(1);
  });

  it("bawah lembar tetap di dalam saku saat terselip dan saat keluar", () => {
    for (const l of LEMBAR) {
      // tepi bawah saku di gambar asli ada di y 770, ujung V paling bawah di y 522
      expect(l.terselip + l.tinggi).toBeLessThanOrEqual(770);
      expect(l.atas + l.tinggi).toBeGreaterThanOrEqual(522);
    }
  });
});
