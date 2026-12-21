import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Pasangan } from "@/komponen/ui/Kartu";

/** Label kertas kecil yang ditempel di atas ilustrasi. */
export function LabelKertas({ label, nilai, kecil = false }: { label: string; nilai: string; kecil?: boolean }) {
  return (
    <span className={`inline-flex flex-col rounded-[5px] bg-permukaan-atas shadow-kertas ${kecil ? "px-3.5 py-2" : "px-[18px] py-[11px]"}`}>
      <span className="t-kecil text-teks-redup">{label}</span>
      <span className={`${kecil ? "t-h3" : "t-h2"} text-teks whitespace-nowrap`}>{nilai}</span>
    </span>
  );
}

/** Label yang posisinya dihitung dari titik di ilustrasi asli (persen lebar dan tinggi gambar). */
export function TitikLabel({ x, y, children, className = "" }: { x: number; y: number; children: ReactNode; className?: string }) {
  return (
    <div className={`absolute z-10 -translate-x-1/2 ${className}`} style={{ left: `${x}%`, top: `${y}%` }}>
      {children}
    </div>
  );
}

/** Tepi kertas bergelombang di atas sebuah adegan, menutup dasar adegan sebelumnya. */
export function TepiKertas({ warna }: { warna: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 68"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[30px] w-full -translate-y-[calc(100%-4px)] drop-shadow-[0_-3px_5px_rgb(42_18_38/0.28)] md:h-16"
    >
      <path d="M0 45C230 3 432 7 691 41C922 69 1181 14 1440 24V68H0Z" style={{ fill: warna }} />
    </svg>
  );
}

/** Gambar ilustrasi penuh. Versi terang dan gelap bergantian lewat CSS. */
export function Ilustrasi({
  terang,
  gelap,
  alt,
  preload = false,
  posisi = "center",
  senja = false,
}: {
  terang: string;
  gelap?: string;
  alt: string;
  preload?: boolean;
  posisi?: string;
  senja?: boolean;
}) {
  const gaya: CSSProperties = { objectPosition: posisi };
  return (
    <div className={`absolute inset-0 ${senja ? "senja" : ""}`}>
      <Image src={terang} alt={alt} fill sizes="100vw" preload={preload} className={`object-cover ${gelap ? "hanya-terang" : ""}`} style={gaya} />
      {gelap ? <Image src={gelap} alt={alt} fill sizes="100vw" className="hanya-gelap object-cover" style={gaya} /> : null}
    </div>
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
