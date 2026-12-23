import { gambarRumah } from "@/data/katalog";
import type { ItemKatalogRumah } from "@/data/tipe";
import { GambarRumah } from "./GambarRumah";

/** Bagian atas kartu rumah: rumah kertas di atas bukit, dengan label kecil di pojoknya. */
export function PanggungRumah({ rumah, label }: { rumah: ItemKatalogRumah; label: string[] }) {
  const gambar = gambarRumah(rumah);
  return (
    <div className="relative flex h-[196px] items-end justify-center overflow-hidden bg-langit-rumah">
      <span aria-hidden className="absolute -inset-x-[12%] -bottom-[74px] h-[132px] rounded-[50%] bg-rumput" />
      <div className="relative mb-6">
        <GambarRumah nama={gambar} skala={gambar === "apartemen" ? 0.72 : 0.78} />
      </div>
      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
        {label.map((l) => (
          <span key={l} className="t-mini rounded-[4px] bg-permukaan-atas px-2 py-1 text-teks shadow-kertas">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}
