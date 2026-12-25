import { gambarRumah, hargaTunggal, namaTipe } from "@/data/katalog";
import type { ItemKatalogRumah } from "@/data/tipe";
import { Tab } from "@/komponen/ui/Tab";
import { rupiahSingkat } from "@/lib/format";
import { GambarRumah } from "./GambarRumah";

/** Rumah yang sedang dipilih. Bila harganya berupa rentang, harga bawah atau harga atas bisa dijadikan target. */
export function RumahDipilih({ rumah: x, harga, onHarga }: { rumah: ItemKatalogRumah; harga: number; onHarga?: (harga: number) => void }) {
  const bisaPilihHarga = onHarga && !hargaTunggal(x);
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <span className="hidden w-[76px] shrink-0 justify-center sm:flex">
          <GambarRumah nama={gambarRumah(x)} skala={gambarRumah(x) === "apartemen" ? 0.25 : 0.34} />
        </span>
        <div className="min-w-0">
          <p className="font-bold">
            {namaTipe(x)}
            {bisaPilihHarga ? "" : `, ${rupiahSingkat(harga, 2)}`}
          </p>
          <p className="t-kecil truncate text-teks-redup">
            {x.kecamatan_contoh}, {x.kota_kab}
          </p>
        </div>
      </div>
      {bisaPilihHarga ? (
        <Tab
          label="Harga yang dipakai sebagai target"
          className="sm:w-[300px]"
          pilihan={[x.harga_min, x.harga_maks].map((n) => ({ nilai: String(n), label: rupiahSingkat(n, 2) }))}
          nilai={String(harga)}
          onUbah={(n) => onHarga(Number(n))}
        />
      ) : null}
    </div>
  );
}
