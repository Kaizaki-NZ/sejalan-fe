"use client";

import { useRencana, type Objek } from "@/data/rencana";
import { Avatar } from "./Kartu";
import { Pil } from "./Pil";

/** Baris status persetujuan Dina dan Raka untuk satu objek. */
export function DaftarSetuju({ objek }: { objek: Objek }) {
  const { persetujuan } = useRencana();
  const s = persetujuan[objek];
  return (
    <ul className="flex flex-col gap-3">
      {([
        ["D", "Dina", s.dina],
        ["R", "Raka", s.raka],
      ] as const).map(([inisial, nama, ok]) => (
        <li key={nama} className="flex items-center gap-3">
          <Avatar inisial={inisial} />
          <span className="flex-1 font-semibold">{nama}</span>
          <Pil nada={ok ? "aman" : "perhatian"}>{ok ? "Setuju" : "Menunggu"}</Pil>
        </li>
      ))}
    </ul>
  );
}
