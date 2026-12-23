import type { AcaraStreamAgen, NamaSubAgen } from "./tipe";
import { NAMA_ALAT } from "./turunan";

/** Pekerjaan agen yang ditunggu pengguna. Setiap pekerjaan punya pos yang didatangi berurutan. */
export type KerjaAgen = "hitung" | "tulis" | "periksa";

const AWAL: Record<KerjaAgen, string> = {
  hitung: "Agen menghitung pesta dan rumah kalian",
  tulis: "Agen memilih vendor dan menulis pesan",
  periksa: "Agen membaca balasan vendor",
};

const SAAT_BEKERJA: Record<KerjaAgen, Partial<Record<NamaSubAgen, string>>> = {
  hitung: { penjaga_hunian: AWAL.hitung, mediator_pasangan: "Agen mencocokkan syarat kalian berdua" },
  tulis: { auditor_vendor: AWAL.tulis },
  periksa: { auditor_vendor: AWAL.periksa, penjaga_hunian: "Agen menghitung ulang pesta dan rumah" },
};

/** Sub-agen yang selesainya berarti tinggal menyiapkan hasil. */
const TERAKHIR: Record<KerjaAgen, NamaSubAgen> = { hitung: "mediator_pasangan", tulis: "auditor_vendor", periksa: "penjaga_hunian" };
const POS_AKHIR = 2;

/**
 * Pos agen saat ini dan kalimat statusnya, dibaca dari kabar yang dikirim backend.
 * Pos tidak pernah mundur. Tanpa kabar, agen tetap di pos pertama.
 */
export function posisiAgen(kerja: KerjaAgen, acara: AcaraStreamAgen[]): { pos: number; kalimat: string } {
  let pos = 0;
  let kalimat = AWAL[kerja];
  for (const { tipe, data } of acara) {
    if (tipe === "sub_agen") {
      const agen = data.agen as NamaSubAgen;
      if (data.status !== "selesai") {
        kalimat = SAAT_BEKERJA[kerja][agen] ?? kalimat;
        if (agen === TERAKHIR[kerja]) pos = Math.max(pos, 1);
      } else if (agen === TERAKHIR[kerja]) {
        pos = POS_AKHIR;
        kalimat = "Agen menyiapkan hasilnya";
      }
    } else if (tipe === "panggil_alat" || tipe === "hasil_alat") {
      kalimat = NAMA_ALAT[String(data.alat)] ?? kalimat;
    } else if (tipe === "perisai_keamanan" && data.terdeteksi) {
      kalimat = "Perintah tersembunyi di balasan vendor diabaikan";
    } else if (tipe === "revisi_mandiri") {
      kalimat = "Agen menyesuaikan rencana dengan biaya tambahan";
    }
  }
  return { pos, kalimat };
}
