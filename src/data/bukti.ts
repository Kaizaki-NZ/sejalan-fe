/**
 * Kesulitan menjelang pernikahan menurut survei Populix, September 2024, 1.038 responden.
 * Persentasenya dari responden yang merencanakan pernikahan. Dipakai di beranda dan PRD bagian 1.
 */
export const SUMBER_BUKTI = {
  nama: "Populix, September 2024",
  dasar: "Dari responden yang merencanakan pernikahan.",
  url: "https://mediaasuransinews.co.id/ekonomi-bisnis/riset-populix-ekspektasi-orangtua-dan-biaya-masih-jadi-tantangan-jelang-menikah/",
};

export const BUKTI = [
  {
    tombol: "Vendor",
    persen: 46,
    judul: "sulit sepakat dengan vendor",
    jawaban: "Tempel chat beberapa vendor. Agen menandai biaya di luar brosur, lalu menyejajarkan totalnya.",
    aksi: { href: "/penawaran?bandingkan", label: "Bandingkan vendor" },
  },
  {
    tombol: "Anggaran",
    persen: 59,
    judul: "terbentur anggaran",
    jawaban: "Agen menghitung pesta yang sanggup dibayar tanpa memakai dana darurat kalian.",
    aksi: { href: "/profil", label: "Hitung pesta kalian" },
  },
  {
    tombol: "Pasangan",
    persen: 46,
    judul: "sulit sepakat dengan pasangan",
    jawaban: "Rencana baru terkunci setelah kalian berdua menyetujui angka yang sama.",
    aksi: { href: "/profil", label: "Susun bersama" },
  },
  {
    tombol: "Orang tua",
    persen: 57,
    judul: "memikul harapan orang tua",
    jawaban: "Keluarga menitipkan harapan lewat tautan. Keputusannya tetap di kalian berdua.",
    aksi: { href: "/profil", label: "Undang keluarga" },
  },
];

/** Banyak orang yang disorot dari sepuluh. Semua angkanya dibulatkan ke atas, jadi selalu disebut "hampir". */
export const orangDisorot = (persen: number) => Math.ceil(persen / 10);
