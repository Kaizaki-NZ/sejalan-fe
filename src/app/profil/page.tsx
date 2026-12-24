import type { Metadata } from "next";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiProfil } from "./IsiProfil";

export const metadata: Metadata = { title: "Kondisi kalian", robots: { index: false, follow: false } };

export default function HalamanProfil() {
  return (
    <Transisi>
      <IsiProfil />
    </Transisi>
  );
}
