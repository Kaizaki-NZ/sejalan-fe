import { describe, expect, it } from "vitest";
import type { HasilKopilot } from "@/data/tipe";
import { asalSumber } from "@/data/turunan";

const jawaban = (alat: string[], data_simulasi: Record<string, unknown> = {}) => ({
  alat_dipanggil: alat.map((a): HasilKopilot["alat_dipanggil"][number] => ({ alat: a, durasi_ms: 1, sumber_pemicu: "tool_call_llm" })),
  data_simulasi,
});
const WEB = "cari_referensi_pasar_live";
const KATALOG = "cari_katalog_rumah";

describe("asal sumber di jawaban agen", () => {
  it("menyebut web hanya bila pencarian webnya berhasil", () => {
    expect(asalSumber(jawaban([WEB], { [WEB]: { mode_cadangan: false, topik: "vendor_pesta" } }))).toEqual({ label: "Dari pencarian web", dariWeb: true });
  });

  it("menyebut keduanya bila hasil web digabung dengan daftar bank atau katalog rumah", () => {
    const gabungan = { label: "Dari web dan catatan Sejalan", dariWeb: false };
    expect(asalSumber(jawaban([WEB], { [WEB]: { mode_cadangan: false, topik: "bunga_kpr" } }))).toEqual(gabungan);
    expect(asalSumber(jawaban([WEB, KATALOG], { [WEB]: { mode_cadangan: false, topik: "rumah" }, [KATALOG]: { daftar: [{}] } }))).toEqual(gabungan);
    // katalog yang tidak menemukan rumah tidak menambah sumber
    expect(asalSumber(jawaban([WEB, KATALOG], { [WEB]: { mode_cadangan: false, topik: "rumah" }, [KATALOG]: { daftar: [] } })).dariWeb).toBe(true);
  });

  it("menyebut catatan Sejalan bila pencarian web gagal atau tidak dipakai", () => {
    const catatan = { label: "Dari catatan Sejalan", dariWeb: false };
    expect(asalSumber(jawaban([WEB], { [WEB]: { mode_cadangan: true, topik: "bunga_kpr" } }))).toEqual(catatan);
    expect(asalSumber(jawaban([KATALOG], { [KATALOG]: { daftar: [{}] } }))).toEqual(catatan);
  });

  it("tidak menebak bila penandanya tidak ada", () => {
    const belumPasti = { label: "Dari web atau catatan Sejalan", dariWeb: false };
    expect(asalSumber(jawaban([WEB]))).toEqual(belumPasti);
    expect(asalSumber({ ...jawaban([WEB]), data_simulasi: undefined as unknown as Record<string, unknown> })).toEqual(belumPasti);
  });

  it("tidak terpengaruh penanda AI di jawaban", () => {
    const berhasil = jawaban([WEB], { [WEB]: { mode_cadangan: false, topik: "umum" } });
    const gagal = jawaban([WEB], { [WEB]: { mode_cadangan: true, topik: "umum" } });
    expect(asalSumber({ ...berhasil, mode_cadangan: true } as HasilKopilot).dariWeb).toBe(true);
    expect(asalSumber({ ...gagal, mode_cadangan: false } as HasilKopilot).dariWeb).toBe(false);
  });
});
