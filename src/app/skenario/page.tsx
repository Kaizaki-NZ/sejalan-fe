import type { Metadata } from "next";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { PilSetuju } from "@/komponen/kerangka/PilStatus";
import { IsiSkenario } from "./IsiSkenario";

export const metadata: Metadata = { title: "Pilih besar pesta" };

export default function HalamanSkenario() {
  return (
    <>
      <KepalaHalaman judul="Pilih besar pesta" kembali="/profil" pil={<PilSetuju objek="batas_pesta" />} />
      <IsiHalaman>
        <IsiSkenario />
      </IsiHalaman>
    </>
  );
}
