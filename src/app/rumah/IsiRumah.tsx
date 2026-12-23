"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type ComponentProps } from "react";
import { KPR_KOSONG, WILAYAH, kprDariKatalog, kunciRumah } from "@/data/katalog";
import { useRencana } from "@/data/rencana";
import type { ItemKatalogRumah } from "@/data/tipe";
import { sudahSampai } from "@/data/turunan";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { DaftarKatalog } from "@/komponen/rumah/DaftarKatalog";
import { RumahDipilih } from "@/komponen/rumah/RumahDipilih";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";
import { rupiahSingkat } from "@/lib/format";

/** Katalog bisa dilihat tanpa membuka rencana. Rencana baru dibuka saat sebuah rumah dipilih. */
export function IsiRumah() {
  const { mulai } = useRencana();
  const [dipilih, setDipilih] = useState<{ rumah: ItemKatalogRumah; harga: number; tersimpan: boolean } | null>(null);

  const daftar = {
    terpilih: dipilih ? kunciRumah(dipilih.rumah) : null,
    onPilih: (rumah: ItemKatalogRumah) => {
      mulai();
      setDipilih({ rumah, harga: rumah.harga_maks, tersimpan: false });
    },
  };

  return (
    <>
      <KepalaHalaman judul="Katalog rumah" kembali="/" tema="rumah" />
      <IsiHalaman>
        <Suspense fallback={<DaftarKatalog {...daftar} />}>
          <DaftarSesuaiAlamat {...daftar} />
        </Suspense>
        <AnimatePresence>
          {dipilih ? (
            <motion.section
              aria-label="Rumah yang dipilih"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="sticky bottom-[88px] z-30 rounded-kartu border border-garis-kuat bg-permukaan-atas p-4 shadow-kertas md:bottom-6 md:px-6"
            >
              <Pilihan
                {...dipilih}
                onHarga={(harga) => setDipilih({ ...dipilih, harga })}
                onTersimpan={() => setDipilih({ ...dipilih, tersimpan: true })}
              />
            </motion.section>
          ) : null}
        </AnimatePresence>
      </IsiHalaman>
    </>
  );
}

/** Wilayah awal datang dari tautan di beranda, misalnya `/rumah?wilayah=Kota+Depok`. */
function DaftarSesuaiAlamat(p: ComponentProps<typeof DaftarKatalog>) {
  const w = useSearchParams().get("wilayah") ?? "";
  return <DaftarKatalog key={w} {...p} wilayahAwal={WILAYAH.includes(w) ? w : ""} />;
}

function Pilihan({ rumah, harga, tersimpan, onHarga, onTersimpan }: { rumah: ItemKatalogRumah; harga: number; tersimpan: boolean; onHarga: (n: number) => void; onTersimpan: () => void }) {
  const { data, contoh, galatMuat, sibuk, mulai, simpan } = useRencana();
  const r = data?.rencana;
  const kunci = r?.status === "TERKUNCI";
  const menyetujui = r?.persetujuan.some((p) => p.versi === r.versi && p.keputusan === "setuju");

  async function jadikanTarget() {
    if (!r) return;
    if (await simpan({ kpr: kprDariKatalog({ ...KPR_KOSONG, ...r.rencana_kpr }, rumah, harga) })) onTersimpan();
  }

  const catatan = contoh
    ? "Ini rekaman contoh, jadi target rumah tidak bisa diubah."
    : galatMuat
      ? galatMuat
      : tersimpan && r?.rencana_kpr
        ? `Tersimpan sebagai target. Biaya awal di rencana ${rupiahSingkat(r.rencana_kpr.biaya_awal)}, sesuaikan di Profil bila berbeda.`
        : kunci
          ? "Rencana sudah terkunci. Buat versi baru di Profil untuk mengganti rumah."
          : menyetujui
            ? "Mengganti rumah membuat versi baru, jadi kalian berdua perlu menyetujui lagi."
            : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
        <RumahDipilih rumah={rumah} harga={harga} onHarga={tersimpan ? undefined : onHarga} />
        {tersimpan && r ? (
          <TautanTombol href={sudahSampai(r, "MEMERIKSA_BIAYA") ? "/penawaran" : "/skenario"}>Lihat dampaknya</TautanTombol>
        ) : galatMuat ? (
          <Tombol onClick={mulai}>Coba lagi</Tombol>
        ) : kunci ? (
          <TautanTombol href="/profil">Buka Profil</TautanTombol>
        ) : (
          <Tombol disabled={!r || contoh || sibuk !== null} onClick={() => void jadikanTarget()}>
            {sibuk === "simpan" ? "Menyimpan..." : r || contoh ? "Jadikan target" : "Membuka rencana..."}
          </Tombol>
        )}
      </div>
      {catatan ? (
        <p role="status" className="t-kecil text-teks-redup">
          {catatan}{" "}
          {tersimpan ? (
            <Link href="/profil" className="font-semibold text-aksen-teks underline underline-offset-2">
              Buka Profil
            </Link>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
