import type { Metadata } from "next";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiPersetujuan } from "./IsiPersetujuan";

export const metadata: Metadata = { title: "Persetujuan", robots: { index: false, follow: false } };

export default function HalamanPersetujuan() {
  return (
    <Transisi>
      <IsiPersetujuan />
    </Transisi>
  );
}
