/**
 * Merapikan tulisan harga di chat vendor sebelum dibaca backend. Angkanya tidak pernah diubah.
 * "Rp185.000/pax" dan "185.000 / orang" ditulis ulang menjadi "Rp185.000 per pax", karena
 * pembaca biaya di backend mengenali harga satuan dari kata "per". Keterangan "sudah termasuk pajak"
 * dipisah menjadi kalimat sendiri, supaya harga paket di depannya tidak dikira biaya pajak.
 */
const SATUAN = "(tamu|pax|porsi|orang)";
const ANGKA_RIBUAN = "([0-9]{1,3}(?:[.][0-9]{3})+)";

const SUDAH_TERMASUK = /(?:\s*[,(-]\s*|\s+)(?:sudah |udah |telah )?(?:termasuk|include|inc) (?=(?:semua |biaya )?(?:pajak|ppn|pb1|service|layanan|tax))/gi;

export function rapikanChatVendor(teks: string): string {
  return teks
    .replace(new RegExp(`(?<![0-9.,])(?:rp[.]? ?)?${ANGKA_RIBUAN} ?(?:/|per) ?${SATUAN}(?![a-z])`, "gi"), "Rp$1 per $2")
    .replace(new RegExp(`(?<=[0-9](?:rb|ribu|k)?) ?/ ?${SATUAN}(?![a-z])`, "gi"), " per $1")
    .replace(SUDAH_TERMASUK, (cocok: string, posisi: number, utuh: string) => {
      const depan = utuh.slice(0, posisi).split(/[.!?]\s|\n/).at(-1) ?? "";
      return /\d/.test(depan) && !/(?:belum|tidak|tdk|blm|bukan)$/i.test(depan) ? ". Sudah termasuk " : cocok;
    });
}

/** Klaim "jadwal penuh" dari AI hanya ditampilkan bila vendornya memang menulis itu. */
export const menyebutPenuh = (teks: string) => /penuh|full(?:y)? ?book|tidak tersedia|sudah terisi/i.test(teks);
