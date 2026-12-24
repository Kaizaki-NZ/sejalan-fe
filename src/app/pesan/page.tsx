import type { Metadata } from "next";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiPesan } from "./IsiPesan";

export const metadata: Metadata = { title: "Baca dulu, baru kirim", robots: { index: false, follow: false } };

export default function HalamanPesan() {
  return (
    <Transisi>
      <IsiPesan />
    </Transisi>
  );
}
