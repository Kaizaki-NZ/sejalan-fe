"use client";

import { useDataRencana } from "@/data/rencana";
import type { Calon, Objek } from "@/data/tipe";
import { pihakDenganPeran, sudahSetuju } from "@/data/turunan";
import { Pil } from "@/komponen/ui/Pil";

export function PilSetuju({ objek, objekId = null }: { objek: Objek; objekId?: string | null }) {
  const { data } = useDataRencana();
  const belum = (["calon_a", "calon_b"] as Calon[]).filter((p) => !sudahSetuju(data.rencana, p, objek, objekId)).map((p) => pihakDenganPeran(data.rencana, p).nama);
  if (!belum.length) return <Pil nada="aman">Disetujui berdua</Pil>;
  return <Pil nada="perhatian">Menunggu {belum.join(" dan ")}</Pil>;
}

export function PilVersi() {
  const { data } = useDataRencana();
  return <Pil nada="merek">Versi {data.rencana.versi}</Pil>;
}
