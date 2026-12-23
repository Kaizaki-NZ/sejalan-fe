import type { Metadata } from "next";
import { Suspense } from "react";
import { IsiPortalVendor } from "./IsiPortalVendor";

export const metadata: Metadata = { title: "Portal Vendor (Live Simulator)" };

export default function HalamanPortalVendor() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-teks-redup">Memuat Portal Vendor...</div>}>
      <IsiPortalVendor />
    </Suspense>
  );
}
