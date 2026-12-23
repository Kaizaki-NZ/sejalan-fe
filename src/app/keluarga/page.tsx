import type { Metadata } from "next";
import { Suspense } from "react";
import { IsiKeluarga } from "./IsiKeluarga";

export const metadata: Metadata = { title: "Masukan keluarga" };

export default function HalamanKeluarga() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-teks-redup">Memuat formulir keluarga...</div>}>
      <IsiKeluarga />
    </Suspense>
  );
}
