import type { Metadata } from "next";
import { Suspense } from "react";
import { IsiHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { IsiPenawaran } from "./IsiPenawaran";

export const metadata: Metadata = { title: "Penawaran" };

export default function HalamanPenawaran() {
  return (
    <Suspense fallback={<IsiHalaman>{null}</IsiHalaman>}>
      <IsiPenawaran />
    </Suspense>
  );
}
