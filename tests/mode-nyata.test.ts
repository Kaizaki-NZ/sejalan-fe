import { describe, expect, it, vi } from "vitest";
import { buatKlienLangsung } from "@/data/klien";
import { buatKlienContoh } from "@/data/klien-contoh";
import { klienTanpaNama, labeliRencana } from "@/data/nama-peran";
import type { AcaraStreamAgen, Rencana } from "@/data/tipe";
import { pesanAktif } from "@/data/turunan";

const jawab = (isi: unknown, status = 200) => new Response(JSON.stringify(isi), { status });
const sesi = () => ({ token: vi.fn(async () => "tok-1"), segarkan: vi.fn(async () => "tok-2") });

describe("mode nyata, thread vendor, dan SSE streaming", () => {
  it("mode nyata mempertahankan nama asli pasangan, sedangkan mode contoh memakai peran", async () => {
    const contoh = await buatKlienContoh(0).rencana("contoh", null);
    const nyata: Rencana = {
      ...contoh,
      mode_demo: false,
      pihak: contoh.pihak.map((p) =>
        p.peran === "calon_a" ? { ...p, nama: "Nadia" } : p.peran === "calon_b" ? { ...p, nama: "Raihan" } : p,
      ),
    };

    const hasilNyata = labeliRencana(nyata);
    expect(hasilNyata.pihak.filter((p) => p.peran !== "keluarga").map((p) => p.nama)).toEqual(["Nadia", "Raihan"]);

    const hasilDemo = labeliRencana({ ...nyata, mode_demo: true });
    expect(hasilDemo.pihak.filter((p) => p.peran !== "keluarga").map((p) => p.nama)).toEqual(["Perempuan", "Laki-Laki"]);

    const k = klienTanpaNama(
      buatKlienLangsung(sesi(), async () => jawab({ ok: true, data: nyata })),
    );
    const r = await k.rencana(nyata.id, null);
    expect(r.pihak[0].nama).toBe("Nadia");
  });

  it("pesanAktif mengabaikan balasan masuk dari vendor sehingga tidak dianggap draf keluar", async () => {
    const contoh = await buatKlienContoh(0).rencana("contoh", null);
    const r: Rencana = {
      ...contoh,
      versi: 1,
      pesan_vendor: [
        { id: "p1", vendor_id: "v1", versi_rencana: 1, jumlah_tamu: 300, isi: "Halo putaran 1", status: "terkirim", arah: "keluar", putaran: 1 },
        { id: "p2", vendor_id: null, versi_rencana: 1, jumlah_tamu: 300, isi: "Balasan vendor", status: "terkirim", arah: "masuk", putaran: 1 },
      ],
    };
    expect(pesanAktif(r)?.id).toBe("p1");
  });

  it("jalankanAgenStream mem-parsing event SSE secara bertahap dan mengembalikan hasil selesai", async () => {
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            'id: 1\nevent: langkah_mulai\ndata: {"mode":"orkestrator","target_tamu":250}\n\n' +
              'id: 2\nevent: panggil_alat\ndata: {"agen":"penjaga_hunian","alat":"hitung_skenario"}\n\n',
          ),
        );
        controller.enqueue(
          encoder.encode(
            'id: 3\nevent: selesai\ndata: {"mode_cadangan":false,"status_akhir":"MENUNGGU_BATAS"}\n\n',
          ),
        );
        controller.close();
      },
    });

    const k = buatKlienLangsung(sesi(), async () => new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } }));
    const diterima: AcaraStreamAgen[] = [];
    const hasil = await k.jalankanAgenStream("r1", (a) => diterima.push(a));

    expect(diterima.map((x) => x.tipe)).toEqual(["langkah_mulai", "panggil_alat", "selesai"]);
    expect(hasil).toMatchObject({ mode_cadangan: false, status_akhir: "MENUNGGU_BATAS" });
  });

  it("endpoint publik Portal Vendor tidak mengirim header Authorization Bearer", async () => {
    const headersDipakai: (string | null)[] = [];
    const k = buatKlienLangsung(sesi(), async (_, init) => {
      headersDipakai.push(new Headers(init?.headers).get("Authorization"));
      return jawab({ ok: true, data: { rencana_id: "r1", kota_kab: "Kab. Bogor", target_tamu: 250, nama_pasangan: "Nadia & Raihan", status: "MENUNGGU_BALASAN", pesan: [] } });
    });

    const ruang = await k.ambilRuangPortalVendor("SJ-1234-5678-90AB");
    expect(ruang.nama_pasangan).toBe("Nadia & Raihan");
    expect(headersDipakai).toEqual([null]);
  });

  it("T7-3: kode portal dikirim lewat header, bukan alamat, dan huruf aneh tidak dikira gangguan internet", async () => {
    const minta = vi.fn<typeof fetch>(async () => jawab({ ok: true, data: {} }));
    const k = buatKlienLangsung(sesi(), async (alamat, init) => {
      new Headers(init?.headers);
      return minta(alamat, init);
    });
    await k.ambilRuangPortalVendor("SJ-1234-5678-90AB");
    await k.ambilRuangPortalVendor("SJ–1234“ABCD");
    expect(minta.mock.calls.map(([alamat]) => alamat)).toEqual(["/api-sejalan/portal-vendor/ruang", "/api-sejalan/portal-vendor/ruang"]);
    expect(new Headers(minta.mock.calls[0][1]?.headers).get("X-Kode-Portal")).toBe("SJ-1234-5678-90AB");
  });
});
