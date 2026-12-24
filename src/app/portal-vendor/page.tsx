import type { Metadata } from "next";
import { Suspense } from "react";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiPortalVendor } from "./IsiPortalVendor";

export const metadata: Metadata = { title: "Portal vendor", robots: { index: false, follow: false } };

export default function HalamanPortalVendor() {
  return (
    <Transisi>
      <Suspense fallback={<div className="p-8 text-center text-teks-redup">Memuat Portal Vendor...</div>}>
        <IsiPortalVendor />
      </Suspense>
    </Transisi>
  );
}
