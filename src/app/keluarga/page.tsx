import type { Metadata } from "next";
import { Suspense } from "react";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiKeluarga } from "./IsiKeluarga";

export const metadata: Metadata = { title: "Masukan keluarga", robots: { index: false, follow: false } };

export default function HalamanKeluarga() {
  return (
    <Transisi>
      <Suspense fallback={<div className="p-8 text-center text-teks-redup">Memuat formulir keluarga...</div>}>
        <IsiKeluarga />
      </Suspense>
    </Transisi>
  );
}
