import { describe, expect, it } from "vitest";
import { posisiAgen } from "@/data/langkah-agen";
import type { AcaraStreamAgen } from "@/data/tipe";

const acara = (tipe: AcaraStreamAgen["tipe"], data: Record<string, unknown> = {}): AcaraStreamAgen => ({ id: `${tipe}-${JSON.stringify(data)}`, tipe, data, waktu: 0 });
const sub = (agen: string, status: string) => acara("sub_agen", { agen, status });

describe("posisi agen saat menunggu", () => {
  it("mulai di pos pertama saat belum ada kabar", () => {
    expect(posisiAgen("hitung", [])).toEqual({ pos: 0, kalimat: "Agen menghitung pesta dan rumah kalian" });
  });

  it("pindah pos mengikuti sub-agen saat menghitung skenario", () => {
    const kabar = [acara("langkah_mulai"), sub("penjaga_hunian", "bekerja")];
    expect(posisiAgen("hitung", kabar).pos).toBe(0);
    kabar.push(sub("penjaga_hunian", "selesai"), sub("mediator_pasangan", "bekerja"));
    expect(posisiAgen("hitung", kabar)).toEqual({ pos: 1, kalimat: "Agen mencocokkan syarat kalian berdua" });
    kabar.push(sub("mediator_pasangan", "selesai"), acara("gerbang_manusia"));
    expect(posisiAgen("hitung", kabar)).toEqual({ pos: 2, kalimat: "Agen menyiapkan hasilnya" });
  });

  it("menghitung ulang setelah balasan vendor dibaca", () => {
    const kabar = [sub("auditor_vendor", "bekerja")];
    expect(posisiAgen("periksa", kabar)).toEqual({ pos: 0, kalimat: "Agen membaca balasan vendor" });
    kabar.push(sub("auditor_vendor", "selesai"), sub("penjaga_hunian", "bekerja"), acara("revisi_mandiri", { iterasi: 1 }));
    expect(posisiAgen("periksa", kabar)).toEqual({ pos: 1, kalimat: "Agen menyesuaikan rencana dengan biaya tambahan" });
  });

  it("menyebut alat yang sedang dipakai dan mengabaikan alat yang tidak dikenal", () => {
    expect(posisiAgen("tulis", [acara("panggil_alat", { alat: "bandingkan_vendor_kota" })]).kalimat).toBe("Membandingkan estimasi vendor kota");
    expect(posisiAgen("tulis", [acara("panggil_alat", { alat: "alat_baru" })]).kalimat).toBe("Agen memilih vendor dan menulis pesan");
  });

  it("memberi tahu bila ada perintah tersembunyi", () => {
    expect(posisiAgen("periksa", [acara("perisai_keamanan", { terdeteksi: true })]).kalimat).toContain("diabaikan");
    expect(posisiAgen("periksa", [acara("perisai_keamanan", { terdeteksi: false })]).kalimat).toBe("Agen membaca balasan vendor");
  });
});
