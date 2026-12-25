"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { Kartu } from "@/komponen/ui/Kartu";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";
import { laporkanGalat } from "@/lib/lapor";

/** Galat tak terduga di satu halaman. Navigasi tetap tampil karena letaknya di layout. */
export default function HalamanGalat({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
    laporkanGalat(error);
  }, [error]);
  return (
    <>
      <KepalaHalaman judul="Halaman ini bermasalah" kembali="/" tema="tersesat" />
      <IsiHalaman>
        <Kartu className="items-start">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-buruk-pucat text-buruk">
            <TriangleAlert className="size-7" aria-hidden />
          </span>
          <div role="alert">
            <h2 className="t-h2">Halaman gagal ditampilkan</h2>
            <p className="text-teks-redup">Rencana yang sudah disimpan tidak hilang. Coba buka lagi halaman ini.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Tombol onClick={() => retry()}>Coba lagi</Tombol>
            <TautanTombol href="/" jenis="garis">
              Ke beranda
            </TautanTombol>
          </div>
        </Kartu>
      </IsiHalaman>
    </>
  );
}
