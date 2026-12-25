"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { siapkanSesi, usePantau, useRencana } from "@/data/rencana";
import { Kartu } from "@/komponen/ui/Kartu";
import { Tombol } from "@/komponen/ui/Tombol";
import { MembukaRencana } from "./AgenBerjalan";
import { IsiHalaman, KepalaHalaman } from "./KepalaHalaman";
import type { Tema } from "./Pemandangan";

// tidak menunggu komponen dipasang, karena di HP lambat React baru siap sekitar setengah detik kemudian
siapkanSesi();

/** Membuka rencana dari backend, dan menampilkan keadaan memuat atau gagal sampai datanya ada. */
export function PerluRencana({ judul, kembali, tema, children }: { judul: string; kembali: string; tema: Tema; children: ReactNode }) {
  const { data, galatMuat, modeNyata, mulai } = useRencana();
  useEffect(() => mulai(), [mulai]);
  // di Mode Nyata, pasangan bisa mengubah angka atau menyetujui kapan saja dari perangkatnya
  usePantau(modeNyata && data?.rencana.status !== "TERKUNCI");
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
          <MembukaRencana tema={tema} />
        )}
      </IsiHalaman>
    </>
  );
}
