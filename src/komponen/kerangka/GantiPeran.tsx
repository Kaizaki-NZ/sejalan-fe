"use client";

import { useRencana } from "@/data/rencana";
import type { Calon } from "@/data/tipe";
import { pihakDenganPeran } from "@/data/turunan";
import { Avatar, Pasangan } from "@/komponen/ui/Kartu";

/** Demo dipakai satu orang, jadi pengunjung bisa berpindah peran antara Dina dan Raka. */
export function GantiPeran() {
  const { data, peran, sibuk, gantiPeran } = useRencana();
  if (!data) return <Pasangan ukuran="size-11" />;
  return (
    <div role="group" aria-label="Kamu sedang menjadi" className="flex gap-1">
      {(["calon_a", "calon_b"] as Calon[]).map((p) => {
        const nama = pihakDenganPeran(data.rencana, p).nama;
        const ya = p === peran;
        return (
          <button
            key={p}
            type="button"
            aria-pressed={ya}
            disabled={sibuk !== null}
            title={ya ? `Kamu menjadi ${nama}` : `Ganti menjadi ${nama}`}
            aria-label={ya ? `Kamu menjadi ${nama}` : `Ganti menjadi ${nama}`}
            onClick={() => !ya && void gantiPeran(p)}
            className={`rounded-full p-0.5 transition-opacity ${ya ? "ring-2 ring-merek" : "opacity-55 hover:opacity-100"}`}
          >
            <Avatar inisial={nama.charAt(0)} peran={p} />
          </button>
        );
      })}
    </div>
  );
}
