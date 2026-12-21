import type { Metadata } from "next";
import { IsiPersetujuan } from "./IsiPersetujuan";

export const metadata: Metadata = { title: "Persetujuan" };

export default function HalamanPersetujuan() {
  return <IsiPersetujuan />;
}
