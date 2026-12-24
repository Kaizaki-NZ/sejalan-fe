import type { Metadata } from "next";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiPenawaran } from "./IsiPenawaran";

export const metadata: Metadata = { title: "Penawaran", robots: { index: false, follow: false } };

export default function HalamanPenawaran() {
  return (
    <Transisi>
      <IsiPenawaran />
    </Transisi>
  );
}
