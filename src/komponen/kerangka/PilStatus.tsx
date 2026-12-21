"use client";

import { useRencana, type Objek } from "@/data/rencana";
import { Pil } from "@/komponen/ui/Pil";

export function PilSetuju({ objek }: { objek: Objek }) {
  const { persetujuan, sudahLengkap } = useRencana();
  if (sudahLengkap(objek)) return <Pil nada="aman">Disetujui berdua</Pil>;
  const s = persetujuan[objek];
  const menunggu = [!s.dina && "Dina", !s.raka && "Raka"].filter(Boolean).join(" dan ");
  return <Pil nada="perhatian">Menunggu {menunggu}</Pil>;
}

export function PilVersi() {
  const { versi } = useRencana();
  return <Pil nada="merek">Versi {versi}</Pil>;
}
