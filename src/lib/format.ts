/**
 * Format uang untuk tampilan. Fungsi ini tidak menghitung apa pun: angka
 * datang dari backend atau data contoh dalam bilangan bulat rupiah.
 * Format ditulis manual supaya hasil server dan browser selalu sama.
 */

const titik = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

function pastikanBulat(rupiah: number) {
  if (!Number.isSafeInteger(rupiah)) {
    throw new Error(`Nilai rupiah harus bilangan bulat, didapat ${rupiah}`);
  }
}

/** Rp120.000.000 */
export function rupiahPenuh(rupiah: number): string {
  pastikanBulat(rupiah);
  const tanda = rupiah < 0 ? "-" : "";
  return `${tanda}Rp${titik(Math.abs(rupiah))}`;
}

/** Rp120 juta, Rp108,5 juta, Rp2,5 juta, Rp200 ribu */
export function rupiahSingkat(rupiah: number): string {
  pastikanBulat(rupiah);
  const tanda = rupiah < 0 ? "-" : "";
  const n = Math.abs(rupiah);
  const satuan: [number, string][] = [
    [1_000_000_000, "miliar"],
    [1_000_000, "juta"],
    [1_000, "ribu"],
  ];
  for (const [besar, nama] of satuan) {
    if (n >= besar) {
      const utuh = Math.floor(n / besar);
      // satu angka desimal, dibulatkan ke bawah supaya tidak terlihat lebih murah
      const desimal = Math.floor(((n % besar) * 10) / besar);
      const angka = desimal ? `${titik(utuh)},${desimal}` : titik(utuh);
      return `${tanda}Rp${angka} ${nama}`;
    }
  }
  return `${tanda}Rp${titik(n)}`;
}

/** 2026-12-23T07:32:00Z menjadi "14.32", selalu waktu Jakarta. */
export function jamWib(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 7 * 3_600_000);
  return `${String(d.getUTCHours()).padStart(2, "0")}.${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

/** Basis poin ke persen: 2970 menjadi "29,7%" */
export function persenDariBp(bp: number): string {
  pastikanBulat(bp);
  const utuh = Math.trunc(bp / 100);
  const sisa = Math.abs(bp % 100);
  if (sisa === 0) return `${utuh}%`;
  const teks = String(sisa).padStart(2, "0").replace(/0$/, "");
  return `${utuh},${teks}%`;
}
