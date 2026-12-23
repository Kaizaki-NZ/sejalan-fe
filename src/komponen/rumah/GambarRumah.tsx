import { Ilustrasi } from "@/komponen/beranda/bagian";
import type { GambarRumah as Nama } from "@/data/katalog";

/** Lebar di layar saat skala 1, lalu lebar dan tinggi asli. Perbandingannya dijaga supaya rumah besar memang terlihat besar. */
const UKURAN: Record<Nama, [lebar: number, w: number, h: number]> = {
  "rumah-kecil": [146, 520, 467],
  "rumah-sedang": [222, 640, 295],
  "rumah-besar": [186, 560, 545],
  apartemen: [84, 360, 878],
};

/** Rumah kertas yang berdiri di atas tanah. */
export function GambarRumah({ nama, skala = 1, balik = false }: { nama: Nama; skala?: number; balik?: boolean }) {
  const [lebar, w, h] = UKURAN[nama];
  const l = Math.round(lebar * skala);
  return (
    <span aria-hidden className="relative block shrink-0" style={{ width: l, aspectRatio: `${w} / ${h}` }}>
      <span className="bayangan-kaki absolute -bottom-[4px] left-1/2 h-[10px] w-[96%] -translate-x-1/2" />
      <Ilustrasi nama={`elemen/${nama}`} alt="" sizes={`${l}px`} className={`object-contain object-bottom ${balik ? "-scale-x-100" : ""}`} />
    </span>
  );
}
