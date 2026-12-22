import type { Metadata } from "next";
import { IsiPenawaran } from "./IsiPenawaran";

export const metadata: Metadata = { title: "Penawaran" };

export default function HalamanPenawaran() {
  return <IsiPenawaran />;
}
