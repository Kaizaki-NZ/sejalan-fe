import type { Metadata } from "next";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiSkenario } from "./IsiSkenario";

export const metadata: Metadata = { title: "Pilih besar pesta" };

export default function HalamanSkenario() {
  return (
    <Transisi>
      <IsiSkenario />
    </Transisi>
  );
}
