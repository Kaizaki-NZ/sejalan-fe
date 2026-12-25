import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buatKlienLangsung } from "@/data/klien";

const KUNCI_SESI = "sb-uji-auth-token";
const TERAKHIR = "sejalan.rencana_terakhir";
const AKTIF = "sejalan.rencana_aktif";

function penyimpanan() {
  const isi = new Map<string, string>();
  return { getItem: (k: string) => isi.get(k) ?? null, setItem: (k: string, v: string) => void isi.set(k, v), removeItem: (k: string) => void isi.delete(k) };
}

const jawab = (data: unknown) => new Response(JSON.stringify({ ok: true, data }));
const ambil = vi.fn<typeof fetch>(async (alamat) => jawab(String(alamat).endsWith("/rencana") ? { daftar: [] } : { daftar: [], alamat }));
const alamatDiminta = () => ambil.mock.calls.map(([alamat]) => String(alamat));

/** Modulnya membaca setelan saat dimuat, jadi dimuat ulang setelah setelannya dipasang. */
async function muatModul() {
  const [pembuka, sesi] = await Promise.all([import("@/data/pembuka"), import("@/data/sesi")]);
  return { ...pembuka, ...sesi };
}

const simpanSesi = (sisaDetik: number) => localStorage.setItem(KUNCI_SESI, JSON.stringify({ access_token: "tok", expires_at: Math.floor(Date.now() / 1000) + sisaDetik }));
/** Menjalankan skrip di <head> seperti yang dilakukan browser. */
const jalankan = (skrip: string) => new Function(skrip)();

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://uji.supabase.co");
  vi.stubGlobal("localStorage", penyimpanan());
  vi.stubGlobal("sessionStorage", penyimpanan());
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("location", { pathname: "/skenario" });
  vi.stubGlobal("fetch", ambil);
});

afterEach(() => {
  delete (globalThis as { __rencanaAwal?: unknown }).__rencanaAwal;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  ambil.mockClear();
});

describe("T6-1: sesi yang masih berlaku dibaca tanpa pustaka login", () => {
  it("sesi yang hampir habis, rusak, atau tidak ada diserahkan ke pustaka login", async () => {
    const { tokenTersimpan } = await muatModul();
    expect(tokenTersimpan()).toBeNull();
    simpanSesi(3600);
    expect(tokenTersimpan()).toBe("tok");
    // pustaka login memperpanjang sesi 90 detik sebelum habis, jadi batas di sini harus lebih awal
    simpanSesi(100);
    expect(tokenTersimpan()).toBeNull();
    for (const rusak of ["bukan json", "null", "{}", '{"access_token":"tok"}', '{"access_token":1,"expires_at":99999999999}']) {
      localStorage.setItem(KUNCI_SESI, rusak);
      expect(tokenTersimpan()).toBeNull();
    }
  });
});

describe("T6-1: tamu baru", () => {
  it("hanya dianggap baru sekali, dan sesi lama tidak pernah dianggap baru", async () => {
    simpanSesi(3600);
    expect(await (await muatModul()).tamuBaru()).toBe(false);

    vi.resetModules();
    localStorage.removeItem(KUNCI_SESI);
    const data = { session: { access_token: "tamu" } };
    vi.doMock("@supabase/auth-js", () => ({
      AuthClient: class {
        getSession = async () => ({ data: { session: null }, error: null });
        signInAnonymously = async () => {
          // pustaka aslinya menyimpan sesi baru di browser
          simpanSesi(3600);
          return { data, error: null };
        };
      },
    }));
    const { tamuBaru } = await muatModul();
    expect(await tamuBaru()).toBe(true);
    expect(await tamuBaru()).toBe(false);
    vi.doUnmock("@supabase/auth-js");
  });
});

describe("T6-1: permintaan pertama berangkat sebelum kode website siap", () => {
  it("alamatnya sama persis dengan yang diminta website, jadi tidak ada permintaan ganda", async () => {
    const { SKRIP_RENCANA, ambilDenganAwal, buka, sasaranAwal } = await muatModul();
    simpanSesi(3600);
    localStorage.setItem(TERAKHIR, JSON.stringify({ id: "r1", pihakId: "p-b" }));
    jalankan(SKRIP_RENCANA);
    const awal = ["/api-sejalan/rencana", "/api-sejalan/rencana/r1?sebagai=p-b", "/api-sejalan/rencana/r1/penawaran", "/api-sejalan/rencana/r1/riwayat-agen"];
    expect(alamatDiminta()).toEqual(awal);

    const klien = buatKlienLangsung({ token: async () => "tok", segarkan: async () => "tok" }, ambilDenganAwal);
    const pembuka = buka(klien, sasaranAwal());
    await Promise.all([pembuka.daftar, pembuka.isi]);
    expect(alamatDiminta()).toEqual(awal);

    // tiap jawaban hanya dipakai sekali, jadi pemuatan berikutnya selalu dari server
    await klien.daftarRencana();
    expect(ambil).toHaveBeenCalledTimes(awal.length + 1);
  });

  it("rencana yang dipilih di tab ini didahulukan", async () => {
    const { SKRIP_RENCANA, sasaranAwal } = await muatModul();
    simpanSesi(3600);
    localStorage.setItem(TERAKHIR, JSON.stringify({ id: "r1", pihakId: "p-b" }));
    sessionStorage.setItem(AKTIF, "r2");
    jalankan(SKRIP_RENCANA);
    expect(alamatDiminta()).toContain("/api-sejalan/rencana/r2");
    expect(alamatDiminta().join()).not.toContain("r1");
    expect(sasaranAwal()).toEqual({ id: "r2", pihakId: null });
  });

  it("tidak meminta apa pun di halaman lain, tanpa sesi, atau dengan sesi yang hampir habis", async () => {
    const { SKRIP_RENCANA } = await muatModul();
    jalankan(SKRIP_RENCANA);
    simpanSesi(100);
    jalankan(SKRIP_RENCANA);
    simpanSesi(3600);
    for (const pathname of ["/", "/portal-vendor", "/gabung", "/keluarga"]) {
      vi.stubGlobal("location", { pathname });
      jalankan(SKRIP_RENCANA);
    }
    expect(ambil).not.toHaveBeenCalled();
  });

  it.each([
    ["ada yang diubah", async (kirim: typeof fetch) => void (await kirim("/api-sejalan/rencana/r1/pesta", { method: "PUT" })), "tok"],
    ["sesinya berganti", async () => undefined, "lain"],
    ["sudah terlalu lama", async () => void vi.setSystemTime(Date.now() + 60_000), "tok"],
  ])("jawaban awal dibuang bila %s", async (_, kejadian, token) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const { SKRIP_RENCANA, ambilDenganAwal } = await muatModul();
    simpanSesi(3600);
    jalankan(SKRIP_RENCANA);
    await kejadian(ambilDenganAwal);
    ambil.mockClear();
    await ambilDenganAwal("/api-sejalan/rencana", { method: "GET", headers: { Authorization: `Bearer ${token}` } });
    expect(ambil).toHaveBeenCalledOnce();
  });

  it("website contoh tanpa backend tidak memuat skripnya", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect((await muatModul()).SKRIP_RENCANA).toBe("");
  });
});
