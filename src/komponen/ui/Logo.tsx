import { NAMA_PRODUK } from "@/konfigurasi";

const SISI_KIRI =
  "M48 5.5C47.01 5.5 46.05 5.87 45.32 6.53L8.32 39.81C7.9 40.19 7.57 40.64 7.34 41.16C7.12 41.67 7 42.22 7 42.78L7 86C7 87.06 7.42 88.08 8.17 88.83C8.92 89.58 9.94 90 11 90L32.9 90C33.97 90 34.95 89.61 35.84 88.84C41.7 83.73 46.89 78.61 47.78 73.5C48.73 68 44.71 62.5 40.25 57C35.78 51.5 31.86 46 33.05 40.5C34.23 35 40.53 29.5 48 24Z";
const SISI_KANAN =
  "M48 5.5C48.99 5.5 49.94 5.87 50.68 6.53L87.68 39.81C88.1 40.19 88.43 40.64 88.66 41.16C88.88 41.67 89 42.22 89 42.78L89 86C89 87.06 88.58 88.08 87.83 88.83C87.08 89.58 86.06 90 85 90L63.1 90C62.03 90 61.82 89.61 62.46 88.84C66.64 83.73 70.11 78.61 69.22 73.5C68.27 68 62.29 62.5 55.75 57C49.22 51.5 43.14 46 41.95 40.5C40.77 35 44.47 29.5 48 24Z";

/**
 * Logo "Jalan Pulang". Dua sisi rumah, satu untuk tiap calon, dipisahkan jalan berbentuk S
 * dan hanya menyatu di puncak atap. Sumbernya halaman "Logo" di Figma, opsi B.
 */
export function LogoTanda({ className = "size-9", terang = false }: { className?: string; terang?: boolean }) {
  return (
    <svg viewBox="0 0 96 96" fill="currentColor" aria-hidden className={`overflow-visible ${className}`}>
      <path d={SISI_KIRI} className={`sisi-kiri ${terang ? "text-di-atas-band" : "text-merek"}`} />
      <path d={SISI_KANAN} className="sisi-kanan text-aksen" />
    </svg>
  );
}

export function Logo({ terang = false }: { terang?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoTanda terang={terang} className="intro-tanda size-9" />
      <span className={`intro-nama t-h3 ${terang ? "text-di-atas-band" : "text-teks"}`}>{NAMA_PRODUK}</span>
    </span>
  );
}
