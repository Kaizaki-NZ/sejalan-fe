import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { TautanTombol } from "@/komponen/ui/Tombol";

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
