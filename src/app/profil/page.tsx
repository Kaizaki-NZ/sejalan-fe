import type { Metadata } from "next";
import { IsiProfil } from "./IsiProfil";

export const metadata: Metadata = { title: "Kondisi kalian" };

export default function HalamanProfil() {
  return <IsiProfil />;
}
