"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useRencana } from "@/data/rencana";
import { Kartu } from "@/komponen/ui/Kartu";
import { Tulang } from "@/komponen/ui/Kosong";
import { Tombol } from "@/komponen/ui/Tombol";
import { IsiHalaman, KepalaHalaman } from "./KepalaHalaman";
import type { Tema } from "./Pemandangan";

/** Membuka rencana dari backend, dan menampilkan keadaan memuat atau gagal sampai datanya ada. */
export function PerluRencana({ judul, kembali, tema, children }: { judul: string; kembali: string; tema: Tema; children: ReactNode }) {
  const { data, galatMuat, mulai } = useRencana();
  useEffect(() => mulai(), [mulai]);
  if (data) return children;
  return (
    <>
      <KepalaHalaman judul={judul} kembali={kembali} tema={tema} />
      <IsiHalaman>
        {galatMuat ? (
          <Kartu className="items-start">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-buruk-pucat text-buruk">
              <TriangleAlert className="size-7" aria-hidden />
            </span>
            <div role="alert">
              <h2 className="t-h2">Rencana belum bisa dibuka</h2>
              <p className="text-teks-redup">{galatMuat}</p>
            </div>
            <Tombol onClick={mulai}>Coba lagi</Tombol>
          </Kartu>
        ) : (
          <div role="status" className="grid gap-4 lg:grid-cols-2 lg:gap-5">
            {[0, 1].map((i) => (
              <Kartu key={i} tunda={i * 0.08}>
                <Tulang className="h-8 w-44" />
                {[0, 1, 2, 3].map((j) => (
                  <Tulang key={j} className="h-12 w-full" />
                ))}
              </Kartu>
            ))}
            <span className="sr-only">Membuka rencana</span>
          </div>
        )}
      </IsiHalaman>
    </>
  );
}
