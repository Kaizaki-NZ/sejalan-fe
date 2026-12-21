import type { Metadata } from "next";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { Pil } from "@/komponen/ui/Pil";
import { IsiPesan } from "./IsiPesan";

export const metadata: Metadata = { title: "Baca dulu, baru kirim" };

export default function HalamanPesan() {
  return (
    <>
      <KepalaHalaman judul="Baca dulu, baru kirim" kembali="/skenario" pil={<Pil nada="merek">Vendor simulasi</Pil>} />
      <IsiHalaman>
        <IsiPesan />
      </IsiHalaman>
    </>
  );
}
