import { describe, expect, it } from "vitest";
import {
  BANYAK_BAB,
  kemajuanBab,
  langkahFitur,
  posisiFitur,
  tampakBab,
  tampakKartu,
  titikBab,
  BABAK_AMPLOP,
  DASAR_AMPLOP,
  LEMBAR,
  RUTE_PULANG,
  posePasangan,
  poseLembar,
  skalaPada,
  tampakTotal,
  titikPadaJejak,
} from "@/komponen/beranda/gerak";

describe("jejak pasangan", () => {
  it("mulai tepat di posisi gambar asli", () => {
    const rute = RUTE_PULANG;
    const pose = posePasangan(rute, 0);
    expect(pose.dx).toBe(0);
    expect(pose.dy).toBe(0);
    expect(pose.skala).toBe(1);
    expect(pose.putar).toBe(0);
    expect(pose.tampak).toBe(1);
    expect(pose.cahaya).toBe(0);
  });

  it("kaki awal sama dengan tengah bawah kotak potongan", () => {
    const rute = RUTE_PULANG;
    const [x0, , x1, y1] = rute.kotak;
    expect(rute.titik[0]).toEqual([(x0 + x1) / 2, y1]);
  });

  it("akhir masuk pintu dan tidak tampak", () => {
    const rute = RUTE_PULANG;
    const pose = posePasangan(rute, 1);
    expect(pose.tampak).toBe(0);
    expect(pose.cahaya).toBe(1);
    expect(pose.dx).toBeCloseTo(rute.dalam[0] - rute.titik[0][0]);
    expect(pose.dy).toBeCloseTo(rute.dalam[1] - rute.titik[0][1]);
  });

  it("skala mengecil makin jauh dan tidak pernah negatif", () => {
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const a = posePasangan(RUTE_PULANG, p);
      expect(a.skala).toBeGreaterThan(0.3);
      expect(a.skala).toBeLessThanOrEqual(1);
    }
    expect(skalaPada(RUTE_PULANG, 636)).toBeCloseTo(0.47);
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
    let lalu = posePasangan(RUTE_PULANG, 0);
    for (let p = 0.002; p <= 1; p += 0.002) {
      const kini = posePasangan(RUTE_PULANG, p);
      expect(Math.hypot(kini.dx - lalu.dx, kini.dy - lalu.dy)).toBeLessThan(8);
      expect(Math.abs(kini.skala - lalu.skala)).toBeLessThan(0.02);
      lalu = kini;
    }
  });

  it("kaki berganti pose saat berjalan dan diam di awal dan akhir", () => {
    expect(posePasangan(RUTE_PULANG, 0).melangkah).toBe(true);
    expect(posePasangan(RUTE_PULANG, 1).melangkah).toBe(true);
    const pose = Array.from({ length: 200 }, (_, i) => posePasangan(RUTE_PULANG, 0.05 + (i / 200) * 0.7).melangkah);
    expect(pose.filter((x, i) => i > 0 && x !== pose[i - 1]).length).toBeGreaterThan(20);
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

  it("lembar tertutup kantong saat terselip dan menutup mulut amplop saat keluar", () => {
    for (const l of LEMBAR) {
      // sisi kantong di letak lembar paling rendah ada di y 386, ujung V ada di y 568
      expect(l.terselip).toBeGreaterThanOrEqual(386);
      expect(l.terselip).toBeLessThan(568);
      expect(l.atas + l.tinggi).toBeGreaterThanOrEqual(568);
      expect(l.atas + l.tinggi).toBeLessThanOrEqual(DASAR_AMPLOP);
    }
  });
});

describe("panorama fitur", () => {
  it("mulai di bab pertama, berakhir di bab terakhir, dan tidak pernah mundur", () => {
    expect(posisiFitur(0)).toBe(0);
    expect(posisiFitur(1)).toBeCloseTo(BANYAK_BAB - 1, 6);
    for (let p = 0; p < 1; p += 0.01) expect(posisiFitur(p + 0.01)).toBeGreaterThanOrEqual(posisiFitur(p) - 1e-9);
  });

  it("berhenti tepat di tiap bab dengan teksnya terlihat penuh dan kaki rapat", () => {
    for (let i = 0; i < BANYAK_BAB; i++) {
      const pos = posisiFitur(titikBab(i));
      expect(pos).toBeCloseTo(i, 6);
      expect(tampakBab(pos, i)).toBeCloseTo(1, 6);
      for (let k = 0; k < BANYAK_BAB; k++) expect(tampakKartu(pos, k)).toBe(k === i ? 1 : 0);
      expect(langkahFitur(pos).melangkah).toBe(false);
    }
  });

  it("teks dua bab tidak pernah terlihat bersamaan", () => {
    for (let pos = 0; pos <= BANYAK_BAB - 1; pos += 0.01) {
      const terlihat = Array.from({ length: BANYAK_BAB }, (_, i) => tampakBab(pos, i)).filter((t) => t > 0);
      expect(terlihat.length).toBeLessThanOrEqual(1);
    }
  });

  it("garis kemajuan penuh sebelum bab berikutnya mulai terisi", () => {
    for (let i = 0; i < BANYAK_BAB - 1; i++) {
      expect(kemajuanBab(titikBab(i + 1), i)).toBe(1);
      expect(kemajuanBab(titikBab(i), i + 1)).toBe(0);
    }
    expect(kemajuanBab(1, BANYAK_BAB - 1)).toBe(1);
  });
});
