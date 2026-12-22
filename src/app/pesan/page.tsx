import type { Metadata } from "next";
import { IsiPesan } from "./IsiPesan";

export const metadata: Metadata = { title: "Baca dulu, baru kirim" };

export default function HalamanPesan() {
  return <IsiPesan />;
}
