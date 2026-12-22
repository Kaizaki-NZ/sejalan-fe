import type { Metadata } from "next";
import { IsiSkenario } from "./IsiSkenario";

export const metadata: Metadata = { title: "Pilih besar pesta" };

export default function HalamanSkenario() {
  return <IsiSkenario />;
}
