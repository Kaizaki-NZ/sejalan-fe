"use client";

import { useDataRencana } from "@/data/rencana";
import type { Calon, Objek } from "@/data/tipe";
import { pihakDenganPeran, setujuBerdua, sudahSetuju } from "@/data/turunan";
import { Avatar } from "./Kartu";
import { Pil } from "./Pil";
import { Tombol } from "./Tombol";

const CALON: Calon[] = ["calon_a", "calon_b"];

/** Baris status persetujuan kedua calon untuk satu objek pada versi yang tampil. */
export function DaftarSetuju({ objek, objekId = null }: { objek: Objek; objekId?: string | null }) {
  const { data } = useDataRencana();
  return (
    <ul className="flex flex-col gap-3">
      {CALON.map((p) => {
        const nama = pihakDenganPeran(data.rencana, p).nama;
        const ok = sudahSetuju(data.rencana, p, objek, objekId);
        return (
          <li key={p} className="flex items-center gap-3">
            <Avatar inisial={nama.charAt(0)} peran={p} />
            <span className="flex-1 font-semibold">{nama}</span>
            <Pil nada={ok ? "aman" : "perhatian"}>{ok ? "Setuju" : "Menunggu"}</Pil>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Tombol persetujuan untuk peran yang sedang dipakai. Setelah satu calon setuju,
 * tombolnya berubah menjadi ajakan berpindah peran, karena keduanya wajib setuju sendiri.
 */
export function TombolSetuju({ objek, objekId = null, kata, penuh, mati = false }: { objek: Objek; objekId?: string | null; kata: string; penuh?: boolean; mati?: boolean }) {
  const { data, peran, sibuk, setujui, gantiPeran } = useDataRencana();
  const r = data.rencana;
  if (setujuBerdua(r, objek, objekId)) return null;
  if (!sudahSetuju(r, peran, objek, objekId)) {
    return (
      <Tombol penuh={penuh} disabled={mati || sibuk !== null} onClick={() => void setujui(objek, objekId)}>
        {sibuk === "setujui" ? "Menyimpan..." : `${kata} sebagai ${pihakDenganPeran(r, peran).nama}`}
      </Tombol>
    );
  }
  const lain: Calon = peran === "calon_a" ? "calon_b" : "calon_a";
  return (
    <Tombol penuh={penuh} disabled={sibuk !== null} onClick={() => void gantiPeran(lain)}>
      Lanjut sebagai {pihakDenganPeran(r, lain).nama}
    </Tombol>
  );
}
