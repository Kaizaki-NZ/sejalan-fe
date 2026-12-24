import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { KUERI_DIAM, SKRIP_AWAL, WARNA_BILAH } from "@/komponen/kerangka/skrip-awal";
import { tanggalPendek } from "@/lib/format";

const css = readFileSync("src/app/globals.css", "utf8").replace(/\r\n/g, "\n");

describe("T3-07 tanggal memakai waktu Jakarta", () => {
  it("lewat tengah malam WIB sudah berganti hari", () => {
    expect(tanggalPendek("2027-01-01T18:30:00.000Z")).toBe("2 Jan 2027");
    expect(tanggalPendek("2027-01-01T16:59:59.000Z")).toBe("1 Jan 2027");
    expect(tanggalPendek("2027-01-02T01:30:00+07:00")).toBe("2 Jan 2027");
  });
  it("tanggal tanpa jam tidak digeser", () => {
    expect(tanggalPendek("2026-12-31")).toBe("31 Des 2026");
  });
});

/** Menjalankan skrip <head> dengan browser tiruan. */
function jalankan(tersimpan: string | null, perangkatGelap: boolean) {
  const html: Record<string, string> = {};
  const meta = { name: "", content: "" };
  let saatGanti = () => {};
  const kueri = { matches: perangkatGelap, addEventListener: (_: string, f: () => void) => (saatGanti = f) };
  runInNewContext(SKRIP_AWAL, {
    localStorage: { getItem: () => tersimpan },
    matchMedia: (q: string) => (q.includes("color-scheme") ? kueri : { matches: true }),
    location: { pathname: "/profil" },
    addEventListener: () => {},
    document: {
      documentElement: { setAttribute: (k: string, v: string) => (html[k] = v), hasAttribute: () => false },
      createElement: () => meta,
      head: { appendChild: () => {} },
    },
  });
  return {
    hasil: () => [html["data-theme"], meta.content],
    gantiPerangkat: (gelap: boolean) => {
      kueri.matches = gelap;
      saatGanti();
    },
  };
}

describe("T3-08 tema dan warna bilah browser", () => {
  it("mengikuti perangkat selama pengguna belum memilih", () => {
    const h = jalankan(null, true);
    expect(h.hasil()).toEqual(["dark", WARNA_BILAH.dark]);
    h.gantiPerangkat(false);
    expect(h.hasil()).toEqual(["light", WARNA_BILAH.light]);
  });
  it("pilihan pengguna mengalahkan perangkat", () => {
    const h = jalankan("light", true);
    expect(h.hasil()).toEqual(["light", WARNA_BILAH.light]);
    h.gantiPerangkat(true);
    expect(h.hasil()).toEqual(["light", WARNA_BILAH.light]);
  });
  it("warna bilah sama dengan token kertas", () => {
    const kertas = [...css.matchAll(/--kertas: (#[0-9a-f]{6});/g)].map((m) => m[1]);
    expect(kertas).toEqual([WARNA_BILAH.light, WARNA_BILAH.dark]);
  });
});

describe("aturan gaya yang mudah rusak tanpa terlihat", () => {
  it("T3-04 batas beranda diam sama di CSS dan JavaScript", () => {
    expect(css).toContain(`@media ${KUERI_DIAM} {`);
  });
  it("T3-03 warna gelap tidak ikut tercetak", () => {
    expect(css).toMatch(/@media screen \{\n {2}\[data-theme="dark"\] \{\n {4}--kertas/);
  });
});
