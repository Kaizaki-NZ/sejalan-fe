"use client";

import { Sparkles } from "lucide-react";
import { useDataRencana } from "@/data/rencana";

/** Memberi tahu data yang dibaca layanan AI, sebelum pengguna mengisinya. Isinya mengikuti prompt di backend. */
export function CatatanAi({ awal }: { awal: string }) {
  const { contoh } = useDataRencana();
  // rekaman contoh tidak memanggil layanan AI
  if (contoh) return null;
  return (
    <p className="t-kecil flex gap-2.5 rounded-kontrol bg-merek-pucat p-3.5">
      <Sparkles className="mt-0.5 size-4 shrink-0 text-merek" aria-hidden />
      <span>{awal} dibaca layanan AI, yaitu Agnes AI atau Google Gemini, supaya agen bisa memberi saran. Kolom batas dana pribadi tidak ikut dikirim.</span>
    </p>
  );
}
