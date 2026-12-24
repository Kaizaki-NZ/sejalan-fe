import { describe, expect, it } from "vitest";
import { BUKTI, orangDisorot } from "@/data/bukti";
import { CONTOH_CHAT } from "@/data/contoh-chat";
import type { HasilManual, Kategori } from "@/data/tipe";
import { bandingkanVendor, tanpaIstilah } from "@/data/turunan";
import { menyebutPenuh, rapikanChatVendor } from "@/lib/teks-vendor";

const hasil = (nama: string, paket: number, tambahan: number, lain: { kategori?: Kategori; belumJelas?: number; bulan?: number } = {}): HasilManual => ({
  penawaran: { id: nama, vendor_nama: nama, kategori: lain.kategori ?? "katering", sumber: "manual", isi_asli: "", biaya: [] },
  mode_cadangan: false,
  vendor_penuh: false,
  terdeteksi_injeksi: false,
  total_biaya_terbongkar: paket + tambahan,
  dampak_kpr: { tambahanBulanMenunggu: lain.bulan ?? null, ringkasan: "" },
  skor_transparansi: {
    skor: 70,
    tingkat_risiko: "sedang",
    total_paket_utama: paket,
    total_biaya_tambahan: tambahan,
    jumlah_biaya_tersembunyi: 0,
    jumlah_perlu_ditanyakan: lain.belumJelas ?? 0,
    pertanyaan_wajib: [],
  },
});

describe("perbandingan vendor", () => {
  it("mengurutkan dari total sebenarnya dan menandai yang termurah di brosur", () => {
    const [p] = bandingkanVendor([hasil("Melati", 51_000_000, 15_210_000, { bulan: 4 }), hasil("Kenanga", 58_500_000, 1_000_000), hasil("Cempaka", 54_000_000, 8_100_000, { belumJelas: 1 })]);
    expect(p.vendor.map((v) => [v.nama, v.total])).toEqual([
      ["Kenanga", 59_500_000],
      ["Cempaka", 62_100_000],
      ["Melati", 66_210_000],
    ]);
    expect(p.termurahDiBrosur?.nama).toBe("Melati");
    expect(p.vendor[1].belumJelas).toBe(1);
    expect(p.vendor[2].bulanMundur).toBe(4);
  });

  it("hanya menyejajarkan vendor sejenis yang harganya terbaca", () => {
    const katering = hasil("A", 50_000_000, 0);
    expect(bandingkanVendor([])).toEqual([]);
    expect(bandingkanVendor([katering])).toEqual([]);
    expect(bandingkanVendor([katering, hasil("B", 20_000_000, 0, { kategori: "gedung" })])).toEqual([]);
    expect(bandingkanVendor([katering, { ...hasil("C", 0, 0), total_biaya_terbongkar: 0 }])).toEqual([]);
    expect(bandingkanVendor([katering, { ...hasil("D", 40_000_000, 0), skor_transparansi: undefined }])).toEqual([]);
  });
});

it("harga paket yang tidak dikenali backend tidak disebut biaya di luar brosur", () => {
  const [p] = bandingkanVendor([hasil("All in", 0, 63_000_000, { bulan: 13 }), hasil("Biasa", 60_000_000, 9_000_000, { bulan: 2 })]);
  expect(p.vendor[0]).toMatchObject({ nama: "All in", total: 63_000_000, paket: null, tambahan: null, bulanMundur: null });
  expect(p.termurahDiBrosur?.nama).toBe("Biasa");
});

describe("chat vendor", () => {
  it.each([
    ["paket Rp185.000/pax minimal 300 pax", "paket Rp185.000 per pax minimal 300 pax"],
    ["Rp 185.000 / orang", "Rp185.000 per orang"],
    ["185.000/tamu", "Rp185.000 per tamu"],
    ["185rb/pax", "185rb per pax"],
    ["185k/porsi", "185k per porsi"],
    ["Rp185.000 perpax", "Rp185.000 per pax"],
  ])("menulis ulang %s", (asal, rapi) => expect(rapikanChatVendor(asal)).toBe(rapi));

  it.each([
    ["Rp210.000 per orang all in, sudah termasuk pajak dan layanan.", "Rp210.000 per orang all in. Sudah termasuk pajak dan layanan."],
    ["Paket Rp200.000/pax include service 10%.", "Paket Rp200.000 per pax. Sudah termasuk service 10%."],
    ["Rp195.000/pax (termasuk PPN)", "Rp195.000 per pax. Sudah termasuk PPN)"],
  ])("memisahkan keterangan yang sudah termasuk: %s", (asal, rapi) => expect(rapikanChatVendor(asal)).toBe(rapi));

  it.each(["Lembur Rp1.750.000/jam.", "Harga belum termasuk pajak 11%.", "Rp50.000.000, belum termasuk PPN 11%.", "Harga tidak termasuk service charge.", "Sudah termasuk pajak.", "Harga ini sudah termasuk pajak dan layanan.", "Jam 10.00/11.00, 300 pax/undangan", "Service 11%. Genset Rp4.500.000.", "Rp200.000 per tamu"])("tidak mengubah %s", (teks) =>
    expect(rapikanChatVendor(teks)).toBe(teks));

  it("angka di chat tidak pernah berubah", () => {
    const angka = (t: string) => t.match(/\d+/g);
    for (const c of [...CONTOH_CHAT.map((x) => x.isi_chat_penawaran), "Rp1.250.000/pax, DP 50%/2 minggu, 0812/3456"]) expect(angka(rapikanChatVendor(c))).toEqual(angka(c));
  });

  it("jadwal penuh hanya dipercaya bila vendor menulisnya", () => {
    expect(menyebutPenuh("Maaf Kak, tanggal itu sudah penuh.")).toBe(true);
    expect(menyebutPenuh("We are fully booked")).toBe(true);
    for (const c of CONTOH_CHAT) expect(menyebutPenuh(c.isi_chat_penawaran)).toBe(false);
  });
});

it("jumlah orang yang disorot sesuai kata hampir", () => {
  for (const b of BUKTI) {
    const n = orangDisorot(b.persen);
    expect(n * 10).toBeGreaterThan(b.persen);
    expect(n * 10 - b.persen).toBeLessThan(5);
  }
});

it("istilah teknis dalam kurung tidak ikut tampil", () => {
  expect(tanpaIstilah("Agen Mediator Pasangan (Zero-Knowledge)")).toBe("Agen Mediator Pasangan");
  expect(tanpaIstilah("Agen Auditor & Negosiator Vendor (Red-Team)")).toBe("Agen Auditor & Negosiator Vendor");
  expect(tanpaIstilah("Gedung (aula)")).toBe("Gedung (aula)");
});
