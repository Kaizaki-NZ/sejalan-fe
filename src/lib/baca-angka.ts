const PENGALI: Record<string, number> = {
  k: 1_000, rb: 1_000, ribu: 1_000,
  jt: 1_000_000, juta: 1_000_000,
  m: 1_000_000_000, miliar: 1_000_000_000, milyar: 1_000_000_000,
};

/**
 * Membaca satu angka dari teks tempelan, misalnya "Rp50.000.000,00", "50 juta", atau "1,5 miliar".
 * Null bila angkanya tidak jelas, supaya tidak ada angka uang yang ditebak.
 */
export function bacaAngkaTempelan(teks: string): number | null {
  const t = teks.toLowerCase().replace(/\s+/g, " ").trim();
  const angka = t.match(/\d[\d.,]*/g);
  if (angka?.length !== 1 || /triliun|trilyun|thousand|million|billion/.test(t)) return null;
  // huruf, tanda minus, atau garis miring yang menempel di depan berarti bukan nominal biasa
  const cocok = t.match(/(?:^|rp\.?\s?|idr\s?|[^a-z\d.,/−-])(\d[\d.,]*)(?: ?(k|rb|ribu|jt|juta|m|miliar|milyar))?(?![a-z\d%/])/);
  if (!cocok) return null;

  const [, mentah, satuan] = cocok;
  const bersih = mentah.replace(/[.,]+$/, "");
  const pola = bersih.match(/^(\d{1,3}(?:\.\d{3})+|\d{1,3}(?:,\d{3})+|\d+)(?:([.,])(\d{1,2}))?$/);
  if (!pola) return null;
  const [, utuhTeks, pemisah, pecahan = ""] = pola;
  // "1.000.50" bukan penulisan yang dikenal: pemisah ribuan dan desimal harus berbeda
  if (pemisah && utuhTeks.includes(pemisah)) return null;
  const utuh = Number(utuhTeks.replace(/[.,]/g, ""));
  const pengali = satuan ? PENGALI[satuan] : 1;
  // Tanpa satuan, dua angka di belakang koma adalah sen dan diabaikan. "1,5" tidak jelas maksudnya.
  if (!satuan) return pecahan === "" || (pecahan.length === 2 && utuh >= 100) ? aman(utuh) : null;
  return aman(utuh * pengali + (pecahan ? (Number(pecahan) * pengali) / 10 ** pecahan.length : 0));
}

const aman = (n: number) => (Number.isSafeInteger(n) ? n : null);

/** Posisi kursor yang menyisakan sejumlah angka di kanannya. Kursor diletakkan sebelum titik pemisah. */
export function posisiKursor(teks: string, angkaDiKanan: number): number {
  let posisi = teks.length;
  for (let sisa = angkaDiKanan; posisi > 0 && sisa > 0; posisi--) if (/\d/.test(teks[posisi - 1])) sisa--;
  while (posisi > 1 && teks[posisi - 1] === ".") posisi--;
  return posisi;
}
