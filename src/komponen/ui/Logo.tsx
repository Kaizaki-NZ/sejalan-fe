import { NAMA_PRODUK } from "@/konfigurasi";

/** Dua belahan rumah, satu untuk tiap calon, yang bertemu di puncak atap. */
export function LogoTanda({ className = "size-9", terang = false }: { className?: string; terang?: boolean }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden className={className}>
      <path
        d="M6 31V16.5L16 7.5"
        pathLength={1}
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`goresan ${terang ? "text-di-atas-band" : "text-merek"}`}
      />
      <path d="M30 31V16.5L20 7.5" pathLength={1} stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="goresan text-aksen" />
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
