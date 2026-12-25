import Image from "next/image";
import type { ReactNode } from "react";
import { Pasangan } from "@/komponen/ui/Kartu";

/** Label kertas kecil yang ditempel di atas ilustrasi. */
export function LabelKertas({ label, nilai, catatan, kecil = false }: { label: string; nilai: string; catatan?: string; kecil?: boolean }) {
  return (
    <span className={`inline-flex flex-col rounded-[5px] bg-permukaan-atas shadow-kertas ${kecil ? "px-3.5 py-2" : "px-[18px] py-[11px]"}`}>
      <span className="t-kecil text-teks-redup">{label}</span>
      <span className={`${kecil ? "t-h3" : "t-h2"} text-teks whitespace-nowrap`}>{nilai}</span>
      {catatan ? <span className="t-kecil whitespace-nowrap text-teks-redup">{catatan}</span> : null}
    </span>
  );
}

/** Label yang tengah bawahnya menempel di satu titik ilustrasi (persen lebar dan tinggi gambar). */
export function TitikLabel({ x, y, children, className = "" }: { x: number; y: number; children: ReactNode; className?: string }) {
  return (
    <div className={`absolute z-10 -translate-x-1/2 -translate-y-full ${className}`} style={{ left: `${x}%`, top: `${y}%` }}>
      {children}
    </div>
  );
}

/**
 * Tepi kertas bergelombang di atas sebuah adegan, menutup dasar adegan sebelumnya.
 * Bayangan hanya boleh jatuh ke atas. Tanpa clip-path, bayangan juga keluar dari sisi bawah
 * yang lurus dan terlihat sebagai garis di antara dua section.
 */
export function TepiKertas({ warna, className = "" }: { warna: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 68"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[5] h-[30px] w-full -translate-y-[calc(100%-4px)] drop-shadow-[0_-3px_5px_rgb(42_18_38/0.28)] [clip-path:inset(-24px_0_2px_0)] md:h-16 ${className}`}
    >
      <path d="M0 45C230 3 432 7 691 41C922 69 1181 14 1440 24V68H0Z" style={{ fill: warna }} />
    </svg>
  );
}

/**
 * Gambar adegan dari pustaka Figma, memenuhi wadahnya.
 * `nama` menunjuk ke /gambar/<nama>-terang.webp dan /gambar/<nama>-malam.webp yang bentuknya sama persis.
 */
export function Ilustrasi({
  nama,
  alt,
  sizes = "100vw",
  preload = false,
  segera = false,
  className = "object-cover object-bottom",
}: {
  nama: string;
  alt: string;
  sizes?: string;
  preload?: boolean;
  /** Gambar di layar pertama: diunduh tanpa menunggu tata letak, tetapi tidak didahulukan seperti `preload`. */
  segera?: boolean;
  className?: string;
}) {
  return (
    <>
      <Image src={`/gambar/${nama}-terang.webp`} alt={alt} fill sizes={sizes} preload={preload} loading={segera && !preload ? "eager" : undefined} fetchPriority={segera && !preload ? "low" : undefined} className={`hanya-terang ${className}`} />
      <Image src={`/gambar/${nama}-malam.webp`} alt={alt} fill sizes={sizes} className={`hanya-gelap ${className}`} />
    </>
  );
}

export function Papan({ judul, besar = false }: { judul: string; besar?: boolean }) {
  return (
    <div className={`flex items-center justify-between rounded-[5px] bg-permukaan-atas shadow-kertas ${besar ? "h-[92px] px-6" : "h-[68px] px-[18px]"}`}>
      <span className={`${besar ? "t-h2" : "t-h3"} text-teks`}>{judul}</span>
      <Pasangan ukuran="size-9" />
    </div>
  );
}
