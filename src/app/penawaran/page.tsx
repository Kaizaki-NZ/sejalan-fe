import type { Metadata } from "next";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiPenawaran } from "./IsiPenawaran";

export const metadata: Metadata = { title: "Penawaran" };

export default function HalamanPenawaran() {
  return (
    <Transisi>
      <IsiPenawaran />
    </Transisi>
  );
}
