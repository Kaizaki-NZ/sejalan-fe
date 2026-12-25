import type { Metadata } from "next";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { TautanTombol } from "@/komponen/ui/Tombol";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function TidakDitemukan() {
  return (
    <>
      <KepalaHalaman judul="Halaman tidak ditemukan" kembali="/" tema="tersesat" />
      <IsiHalaman>
        <div>
          <TautanTombol href="/">Ke beranda</TautanTombol>
        </div>
      </IsiHalaman>
    </>
  );
}
