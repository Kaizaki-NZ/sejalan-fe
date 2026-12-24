import type { Metadata } from "next";
import { Suspense } from "react";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiGabung } from "./IsiGabung";

export const metadata: Metadata = { title: "Gabung ruang pasangan", robots: { index: false, follow: false } };

export default function HalamanGabung() {
  return (
    <Transisi>
      <Suspense fallback={<div className="p-8 text-center text-teks-redup">Memuat halaman undangan...</div>}>
        <IsiGabung />
      </Suspense>
    </Transisi>
  );
}
