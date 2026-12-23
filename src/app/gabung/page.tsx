import type { Metadata } from "next";
import { Suspense } from "react";
import { IsiGabung } from "./IsiGabung";

export const metadata: Metadata = { title: "Gabung ruang pasangan" };

export default function HalamanGabung() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-teks-redup">Memuat halaman undangan...</div>}>
      <IsiGabung />
    </Suspense>
  );
}
