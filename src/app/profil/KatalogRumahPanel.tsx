"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { kunciRumah } from "@/data/katalog";
import type { ItemKatalogRumah } from "@/data/tipe";
import { DaftarKatalog } from "@/komponen/rumah/DaftarKatalog";
import { GambarRumah } from "@/komponen/rumah/GambarRumah";
import { RumahDipilih } from "@/komponen/rumah/RumahDipilih";

/** Katalog rumah di dalam isian Profil. Rumah yang dipilih langsung mengisi rencana rumah di bawahnya. */
export function KatalogRumahPanel({ wilayah, mati, harga, onPilih }: { wilayah: string; mati: boolean; harga: number; onPilih: (rumah: ItemKatalogRumah, harga: number) => void }) {
  const [terbuka, setTerbuka] = useState(false);
  const [rumah, setRumah] = useState<ItemKatalogRumah | null>(null);
  // harga yang diketik sendiri berarti tidak lagi memakai harga katalog
  const dipakai = rumah && [rumah.harga_min, rumah.harga_maks].includes(harga) ? rumah : null;

  return (
    <div className="overflow-hidden rounded-kartu border border-garis">
      <button
        type="button"
        aria-expanded={terbuka}
        onClick={() => setTerbuka((v) => !v)}
        className="relative flex w-full items-center gap-4 overflow-hidden bg-langit-rumah px-4 py-3 text-left md:gap-5 md:px-5"
      >
        <span aria-hidden className="absolute -inset-x-[6%] -bottom-[52px] h-[72px] rounded-[50%] bg-rumput" />
        <span className="relative">
          <GambarRumah nama="rumah-kecil" skala={0.5} />
        </span>
        <span className="relative min-w-0 flex-1 pb-3">
          <span className="block font-bold">Pilih dari katalog rumah</span>
          <span className="t-kecil block">Harga dan tipenya langsung terisi.</span>
        </span>
        <span className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-permukaan">
          <ChevronDown className={`size-5 transition-transform duration-200 ${terbuka ? "rotate-180" : ""}`} aria-hidden />
        </span>
      </button>
      {dipakai ? (
        <div className="border-t border-garis p-4 md:px-5">
          <RumahDipilih rumah={dipakai} harga={harga} onHarga={mati ? undefined : (n) => onPilih(dipakai, n)} />
        </div>
      ) : null}
      {terbuka ? (
        <div className="border-t border-garis p-4 md:p-5">
          <DaftarKatalog
            padat
            wilayahAwal={wilayah}
            mati={mati}
            terpilih={dipakai ? kunciRumah(dipakai) : null}
            onPilih={(x) => {
              setRumah(x);
              onPilih(x, x.harga_maks);
              setTerbuka(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
