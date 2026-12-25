import { describe, expect, it, vi } from "vitest";
import { periksaIsian, ubahan } from "@/data/isian-profil";
import { KPR_KOSONG } from "@/data/katalog";
import { KODE_TERPUTUS, buatKlienLangsung } from "@/data/klien";
import { buatKlienContoh } from "@/data/klien-contoh";
import type { Calon, PesanVendor, RuangPortalVendor } from "@/data/tipe";
import { barisCicilan, emailBelumSampai, isianLengkap, keteranganBunga, vendorDituju } from "@/data/turunan";
import { salinTeks } from "@/lib/salin";

const jawab = (isi: unknown, status = 200) => new Response(JSON.stringify(isi), { status });
const sesi = () => ({ token: vi.fn(async () => "lama"), segarkan: vi.fn(async () => "baru") });

/** Klien yang mencatat setiap permintaan, supaya permintaan ganda ke agen terlihat. */
function klienTercatat(balas: (url: string) => Promise<Response>) {
  const jalur: string[] = [];
  const isi: unknown[] = [];
  const klien = buatKlienLangsung(sesi(), async (url, init) => {
    jalur.push(`${init?.method} ${url}`);
    isi.push(init?.body);
    return balas(String(url));
  });
  return { klien, jalur, isi };
}

const aliran = (teks: string, putus = false) =>
  new Response(
    new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode(teks));
        if (putus) c.error(new TypeError("network error"));
        else c.close();
      },
    }),
    { headers: { "Content-Type": "text/event-stream" } },
  );

describe("T1-10: agen tidak dijalankan dua kali saat sambungan putus", () => {
  const langkah = 'event: langkah_mulai\ndata: {"mode":"orkestrator"}\n\n';

  it.each([
    ["jaringan putus sebelum ada jawaban", async () => Promise.reject(new TypeError("fetch failed"))],
    ["jaringan putus di tengah aliran", async () => aliran(langkah, true)],
    ["aliran berhenti tanpa hasil", async () => aliran(langkah)],
    ["perantara menjawab 504 tanpa isi yang dikenal", async () => new Response("<html>504</html>", { status: 504 })],
  ])("%s", async (_, balas) => {
    const { klien, jalur } = klienTercatat(balas);
    await expect(klien.jalankanAgenStream("r1")).rejects.toMatchObject({ kode: KODE_TERPUTUS });
    expect(jalur).toEqual(["POST /api-sejalan/rencana/r1/agen/stream"]);
  });

  it("memakai jalur biasa hanya bila alamat stream tidak ada", async () => {
    const { klien, jalur } = klienTercatat(async (url) => (url.endsWith("/stream") ? new Response("<html>404</html>", { status: 404 }) : jawab({ ok: true, data: { mode_cadangan: false } })));
    await expect(klien.jalankanAgenStream("r1")).resolves.toMatchObject({ mode_cadangan: false });
    expect(jalur).toEqual(["POST /api-sejalan/rencana/r1/agen/stream", "POST /api-sejalan/rencana/r1/agen/jalankan"]);
  });

  it("galat dari backend diteruskan tanpa mengulang", async () => {
    const { klien, jalur } = klienTercatat(async () => jawab({ ok: false, kode: "BATAS_PEMAKAIAN", pesan: "Jatah hari ini habis." }, 429));
    await expect(klien.jalankanAgenStream("r1")).rejects.toMatchObject({ kode: "BATAS_PEMAKAIAN", message: "Jatah hari ini habis." });
    expect(jalur).toHaveLength(1);
  });
});

describe("T1-01: penerima hanya berasal dari draf yang disetujui", () => {
  it("permintaan kirim tidak membawa penerima", async () => {
    const { klien, isi } = klienTercatat(async () => jawab({ ok: true, data: { status: "terkirim" } }));
    await klien.kirimPesan("p1");
    expect(isi).toEqual([undefined]);
  });
});

describe("T1-02: data contoh mengikuti aturan kunci backend", () => {
  it("menolak kunci saat pilihannya berbeda", async () => {
    const k = buatKlienContoh(0);
    const { versi } = await k.rencana("contoh", null);
    const pilih = (pihak_id: Calon, objek_id: string) => k.setujui("contoh", { pihak_id, versi, objek: "rencana_akhir", objek_id, keputusan: "setuju" });
    await pilih("calon_a", "s1");
    await pilih("calon_b", "s2");
    await expect(k.kunci("contoh", versi)).rejects.toMatchObject({ kode: "BELUM_DISETUJUI" });
    await pilih("calon_b", "s1");
    await k.kunci("contoh", versi);
    expect((await k.rencana("contoh", null)).status).toBe("TERKUNCI");
  });
});

describe("T1-04 dan T1-08: isian profil", () => {
  const pesta = { target_tamu: 300, harga_per_tamu: 200_000, kebutuhan_lain: 0, kota_kab: "Kota Depok", batas_tunggu_bulan: 20 };
  const profil = { tabungan: 100_000_000, dana_darurat: 20_000_000, setoran_bulanan: 5_000_000, gaji_gabungan: 15_000_000, cicilan_lain: 0 };
  const kpr = { ...KPR_KOSONG, harga_rumah: 500_000_000 };

  it("ketikan yang belum tersimpan tetap ada saat angka server berubah", () => {
    const u = ubahan(profil, { ...profil, tabungan: 150_000_000 });
    expect(u).toEqual({ tabungan: 150_000_000 });
    // versi baru dari server: setoran diubah pasangan, tabungan tetap ketikan sendiri
    expect({ ...profil, setoran_bulanan: 7_000_000, ...u }).toMatchObject({ tabungan: 150_000_000, setoran_bulanan: 7_000_000 });
    // bagian yang sudah tersimpan tidak dianggap berubah lagi
    expect(ubahan({ ...profil, tabungan: 150_000_000 }, { ...profil, ...u })).toEqual({});
  });

  it("isian lengkap lolos, isian kosong ditolak sebelum ada yang disimpan", () => {
    expect(periksaIsian({ pesta, profil, kpr })).toEqual([]);
    const kosong = { tabungan: 0, dana_darurat: 0, setoran_bulanan: 0, gaji_gabungan: 0, cicilan_lain: 0 };
    expect(periksaIsian({ pesta, profil: kosong, kpr: KPR_KOSONG }).map((x) => x.pesan)).toEqual(["Isi tabungan atau setoran per bulan.", "Isi gaji gabungan.", "Isi harga rumah, atau pilih rumah dari katalog."]);
  });

  it("batas tenor mengikuti jenis KPR", () => {
    const pesan = (jenis: "biasa" | "subsidi", tenor_tahun: number) => periksaIsian({ pesta, profil, kpr: { ...kpr, jenis, tenor_tahun } }).map((x) => x.pesan);
    expect(pesan("subsidi", 40)).toEqual([]);
    expect(pesan("subsidi", 41)).toEqual(["Isi tenor KPR antara 1 dan 40 tahun."]);
    expect(pesan("biasa", 30)).toEqual([]);
    expect(pesan("biasa", 31)).toEqual(["Isi tenor KPR antara 1 dan 30 tahun."]);
  });

  it("keterangan bunga subsidi tidak memakai isian bunga promo", () => {
    expect(keteranganBunga({ ...kpr, jenis: "subsidi" })).toEqual({ judul: "Cicilan per bulan", bunga: "Bunga tetap 5% sampai lunas.", bisaNaik: false });
    expect(keteranganBunga({ ...kpr, jenis: "biasa", bunga_promo_bp: 700, lama_promo_tahun: 3, bunga_lanjut_bp: 1100 })).toEqual({
      judul: "Cicilan setelah promo",
      bunga: "Asumsi bunga 7% selama 3 tahun, lalu 11%.",
      bisaNaik: true,
    });
  });

  it("hanya KPR biasa yang menampilkan cicilan masa promo", () => {
    const baris = (jenis: typeof kpr.jenis, cicilan_awal: number, cicilan_lanjut: number) => barisCicilan({ ...kpr, jenis }, { cicilan_awal, cicilan_lanjut });
    const promo = [
      { label: "Cicilan masa promo", nilai: "Rp3 juta" },
      { label: "Cicilan setelah promo", nilai: "Rp4 juta" },
    ];
    expect(baris("biasa", 3_000_000, 4_000_000)).toEqual(promo);
    expect(barisCicilan(null, { cicilan_awal: 3_000_000, cicilan_lanjut: 4_000_000 })).toEqual(promo);
    for (const jenis of ["subsidi", "cash_bertahap"] as const) expect(baris(jenis, 4_000_000, 4_000_000)).toEqual([{ label: "Cicilan per bulan", nilai: "Rp4 juta" }]);
    expect(baris("cash_keras", 0, 0)).toEqual([{ label: "Cicilan per bulan", nilai: "Rp0 (lunas)" }]);
  });

  it("menangkap nilai yang pasti ditolak backend", () => {
    expect(periksaIsian({ pesta, profil, kpr: { ...kpr, tenor_tahun: 0 } })).toHaveLength(1);
    expect(periksaIsian({ pesta, profil, kpr: { ...kpr, jenis: "cash_bertahap", tenor_bulan: 0 } })).toHaveLength(1);
    expect(periksaIsian({ pesta, profil, kpr: { ...kpr, tipe_rumah: " " } })).toHaveLength(1);
    const masukan = { pihak_id: "a", wajib: ["x".repeat(201)], bisa_ditawar: Array(21).fill("y") };
    expect(periksaIsian({ pesta, profil, kpr, masukan: [masukan] })).toHaveLength(2);
  });

  it("rencana tanpa dana atau rumah belum boleh dihitung", async () => {
    const r = await buatKlienContoh(0).rencana("contoh", null);
    expect(isianLengkap(r)).toBe(true);
    expect(isianLengkap({ ...r, profil_dana: null })).toBe(false);
    expect(isianLengkap({ ...r, rencana_kpr: null })).toBe(false);
  });
});

describe("T1-05: email gagal tetap terlihat setelah halaman dimuat ulang", () => {
  const dikirim = "2026-12-24T10:00:00.000Z";
  const semenitKemudian = Date.parse(dikirim) + 60_000;
  const p = { id: "p1", arah: "keluar", saluran: "email_resend", status: "terkirim", email_message_id: null, dikirim_pada: dikirim } as PesanVendor;

  it("mengenali email yang tidak pernah diterima layanan email", () => {
    expect(emailBelumSampai(p, semenitKemudian)).toBe(true);
    expect(emailBelumSampai({ ...p, email_message_id: "re_1" }, semenitKemudian)).toBe(false);
  });

  it("tidak menuduh gagal bila datanya belum pasti", () => {
    expect(emailBelumSampai(p, Date.parse(dikirim) + 2000)).toBe(false);
    expect(emailBelumSampai({ ...p, email_message_id: undefined }, semenitKemudian)).toBe(false);
    expect(emailBelumSampai({ ...p, saluran: "portal_vendor" }, semenitKemudian)).toBe(false);
    expect(emailBelumSampai({ ...p, status: "draf" }, semenitKemudian)).toBe(false);
  });
});

describe("T1-06: portal vendor", () => {
  const ruang = (isi: Partial<RuangPortalVendor>) => ({ pesan: [], ...isi }) as unknown as RuangPortalVendor;
  const keluar = { arah: "keluar", vendor_nama_bebas: "Katering Melati" } as RuangPortalVendor["pesan"][number];

  it("nama vendor diambil dari pasangan, tidak pernah dikarang", () => {
    expect(vendorDituju(ruang({ vendor_nama: "Gedung Asri", pesan: [keluar] }))).toBe("Gedung Asri");
    expect(vendorDituju(ruang({ pesan: [keluar] }))).toBe("Katering Melati");
    expect(vendorDituju(ruang({}))).toBeNull();
  });

  it("meneruskan pesan galat 409 dan 429 dari backend secara utuh", async () => {
    const klien409 = buatKlienLangsung(sesi(), async () => jawab({ ok: false, kode: "STATUS_TIDAK_SAH", pesan: "Belum ada pesan dari pasangan untuk dibalas." }, 409));
    await expect(
      klien409.balasPortalVendor({ kode: "SJ-1234-5678", vendor_nama: "V", kategori: "katering", isi_balasan: "Halo Kak" }),
    ).rejects.toMatchObject({ status: 409, message: "Belum ada pesan dari pasangan untuk dibalas." });

    const klien429 = buatKlienLangsung(sesi(), async () => jawab({ ok: false, kode: "BATAS_PEMAKAIAN", pesan: "Batas 10 balasan per pesan tercapai." }, 429));
    await expect(
      klien429.balasPortalVendor({ kode: "SJ-1234-5678", vendor_nama: "V", kategori: "katering", isi_balasan: "Halo Kak" }),
    ).rejects.toMatchObject({ status: 429, message: "Batas 10 balasan per pesan tercapai." });
  });
});

describe("T1-11: hapus rencana", () => {
  it("memanggil penghapusan di backend", async () => {
    const { klien, jalur } = klienTercatat(async () => jawab({ ok: true, data: { dihapus: true } }));
    await klien.hapusRencana("r1");
    expect(jalur).toEqual(["DELETE /api-sejalan/rencana/r1"]);
  });
});

describe("T1-12: tombol salin", () => {
  it("hanya melaporkan berhasil bila teksnya benar-benar tersalin", async () => {
    const writeText = vi.fn(async () => undefined);
    expect(await salinTeks("halo", { writeText })).toBe(true);
    expect(writeText).toHaveBeenCalledWith("halo");
    expect(await salinTeks("halo", { writeText: async () => Promise.reject(new DOMException("ditolak", "NotAllowedError")) })).toBe(false);
    expect(await salinTeks("halo", undefined)).toBe(false);
  });
});
