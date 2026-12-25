"use client";

import { TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import { useRencana } from "@/data/rencana";

/** Pesan gagal dari tindakan terakhir, dengan kalimat dari backend, dan kabar berhasil untuk pembaca layar. */
export function Pemberitahuan() {
  const { galat, kabar, tutupGalat } = useRencana();
  // pesan terakhir tetap digambar sebentar selama geraknya menghilang
  const [tampil, setTampil] = useState<string | null>(null);
  if (galat && galat !== tampil) setTampil(galat);
  const isi = galat ?? tampil;
  return (
    <>
      <p role="status" className="sr-only">
        {kabar}
      </p>
      <div aria-live="assertive" className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--ruang-tab)+8px)] z-50 flex justify-center md:bottom-8 print:hidden">
        {isi ? (
          <div
            inert={!galat}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && !galat) setTampil(null);
            }}
            className={`flex max-w-[560px] items-center gap-3 rounded-kartu border border-garis bg-permukaan-atas py-2 pr-2 pl-4 shadow-kertas ${galat ? "muncul pointer-events-auto" : "hilang"}`}
          >
            <TriangleAlert className="size-5 shrink-0 text-buruk" aria-hidden />
            <p className="flex-1">{isi}</p>
            <button
              type="button"
              onClick={tutupGalat}
              aria-label="Tutup pesan"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-permukaan-2"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}
