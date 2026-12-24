import type { Kategori } from "./tipe";

/**
 * Tiga chat vendor karangan untuk mencoba perbandingan tanpa mengetik.
 * Harga satuannya sengaja berlawanan dengan total akhirnya. Totalnya tetap dihitung backend.
 */
export const CONTOH_CHAT: { vendor_nama: string; kategori: Kategori; isi_chat_penawaran: string }[] = [
  {
    vendor_nama: "Melati Catering (contoh)",
    kategori: "katering",
    isi_chat_penawaran:
      "Halo Kak, paket prasmanan Rp170.000 per pax. Harga belum termasuk service charge 10%. Pajak 11% dihitung dari total katering. Listrik tambahan Rp3.000.000. Lembur lewat pukul 14.00 dikenakan Rp1.500.000.",
  },
  {
    vendor_nama: "Kenanga Catering (contoh)",
    kategori: "katering",
    isi_chat_penawaran:
      "Halo Kak, paket prasmanan Rp195.000 per pax. Harga ini sudah final, tidak ada tambahan lain. Lembur lewat pukul 14.00 dikenakan Rp1.000.000.",
  },
  {
    vendor_nama: "Cempaka Catering (contoh)",
    kategori: "katering",
    isi_chat_penawaran:
      "Halo Kak, paket prasmanan Rp180.000 per pax. Layanan dan pajak 15% dari total katering. Biaya kebersihan menyesuaikan kondisi acara.",
  },
];
