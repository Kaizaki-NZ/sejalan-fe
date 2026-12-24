import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import konfigurasi from "../next.config";
import { perubahanSaran, sasaranSaran } from "@/data/isian-profil";
import rekaman from "@/data/rekaman.json";
import type { AksiDisarankan, Rencana } from "@/data/tipe";
import { kabarSetuju, pihakDenganPeran } from "@/data/turunan";

const r = { ...rekaman.rencana, target_tamu: 300 } as unknown as Rencana;
const saran = (ubah: Partial<AksiDisarankan>): AksiDisarankan => ({ id: "x", label: "x", deskripsi: "x", jenis: "api_mutasi", method: "PUT", endpoint: `/api/rencana/${r.id}/pesta`, payload: {}, ...ubah });

describe("T9-1 saran agen dibaca dulu sebelum diterapkan", () => {
  it("menulis hanya angka yang berubah, dari berapa menjadi berapa", () => {
    const aksi = saran({ payload: { target_tamu: 220, harga_per_tamu: r.harga_per_tamu, kebutuhan_lain: r.kebutuhan_lain } });
    expect(perubahanSaran(aksi, r)).toEqual([{ kolom: "Jumlah tamu", dari: "300 tamu", ke: "220 tamu" }]);
  });
  it("persen, skema, dan kolom kosong memakai kata yang dimengerti", () => {
    const kpr = { jenis: "biasa" as const, harga_rumah: 1, biaya_awal: 1, uang_muka_bp: 2000, tenor_tahun: 20, tenor_bulan: null, bunga_promo_bp: 0, lama_promo_tahun: 0, bunga_lanjut_bp: 0, batas_rasio_bp: 0 };
    const aksi = saran({ endpoint: `/api/rencana/${r.id}/kpr`, payload: { ...kpr, jenis: "cash_bertahap", uang_muka_bp: 2250, tenor_bulan: 24 } });
    expect(perubahanSaran(aksi, { ...r, rencana_kpr: kpr }).map((p) => `${p.kolom}: ${p.dari} > ${p.ke}`)).toEqual([
      "Cara beli: KPR komersial > Cash bertahap (0% bunga bank)",
      "Uang muka: 20% > 22,5%",
      "Lama cicilan developer: belum diisi > 24 bulan",
    ]);
  });
  it("hanya tiga bagian rencana ini yang boleh diubah", () => {
    expect(sasaranSaran(saran({}), r.id)).toBe("pesta");
    for (const salah of [
      saran({ endpoint: `/api/rencana/${r.id}/kunci` }),
      saran({ endpoint: "/api/rencana/rencana-lain/pesta" }),
      saran({ endpoint: `/api/rencana/${r.id}/pesta/../kunci` }),
      saran({ endpoint: undefined }),
      saran({ method: "POST" }),
      saran({ jenis: "salin_teks" }),
    ])
      expect(sasaranSaran(salah, r.id)).toBeNull();
  });
});

describe("T5-2 kabar persetujuan", () => {
  const setuju = (peran: "calon_a" | "calon_b") => ({ id: peran, pihak_id: pihakDenganPeran(r, peran).id, versi: r.versi, objek: "batas_pesta" as const, objek_id: null, keputusan: "setuju" as const, dibuat: "" });
  it("menyebut siapa yang ditunggu, lalu bahwa keduanya sudah setuju", () => {
    expect(kabarSetuju({ ...r, persetujuan: [setuju("calon_a")] } as Rencana, "calon_a", "batas_pesta")).toContain(`Menunggu ${pihakDenganPeran(r, "calon_b").nama}`);
    expect(kabarSetuju({ ...r, persetujuan: [setuju("calon_a"), setuju("calon_b")] } as Rencana, "calon_b", "batas_pesta")).toContain("berdua sudah setuju");
  });
});

describe("T7-2 header keamanan", () => {
  it("terpasang di semua halaman, tetapi tidak menimpa header API", async () => {
    const [aturan] = await konfigurasi.headers!();
    const cocok = (jalur: string) => new RegExp(`^${aturan.source}$`).test(jalur);
    expect(["/", "/profil", "/portal-vendor"].every(cocok)).toBe(true);
    expect(cocok("/api-sejalan/rencana")).toBe(false);
    const isi = Object.fromEntries(aturan.headers.map((h) => [h.key, h.value]));
    expect(isi["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(isi["X-Content-Type-Options"]).toBe("nosniff");
    expect(konfigurasi.poweredByHeader).toBe(false);
  });
});

describe("T8-1 halaman pribadi tidak diindeks", () => {
  const halaman = readdirSync("src/app", { recursive: true, encoding: "utf8" }).filter((f) => /[\\/]page\.tsx$/.test(f));
  it.each(halaman)("%s", (f) => {
    expect(readFileSync(`src/app/${f}`, "utf8")).toContain("robots: { index: false, follow: false }");
  });
});
