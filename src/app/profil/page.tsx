import type { Metadata } from "next";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { Kartu } from "@/komponen/ui/Kartu";
import { Isian } from "@/komponen/ui/Isian";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { BATAS_TUNGGU_BULAN, DANA_BOLEH_DIPAKAI, DANA_DARURAT, PROFIL_DANA, RENCANA_RUMAH, TABUNGAN } from "@/data/contoh";
import { rupiahSingkat } from "@/lib/format";
import { MasukanPihak } from "./MasukanPihak";

export const metadata: Metadata = { title: "Kondisi kalian" };

export default function HalamanProfil() {
  const dana = [...PROFIL_DANA.map((d) => ({ label: d.label, nilai: rupiahSingkat(d.nilai) })), { label: "Batas menunggu", nilai: `${BATAS_TUNGGU_BULAN} bulan` }];
  const bagianDipakai = Math.round((DANA_BOLEH_DIPAKAI / TABUNGAN) * 1000) / 10;
  return (
    <>
      <KepalaHalaman judul="Kondisi kalian" kembali="/" />
      <IsiHalaman>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-7">
          <div className="flex flex-col gap-4 lg:w-[60%] lg:shrink-0 md:gap-7">
            <Kartu judul="Dana">
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-5">
                {dana.map((d) => (
                  <Isian key={d.label} label={d.label} nilaiAwal={d.nilai} />
                ))}
              </div>
            </Kartu>
            <Kartu judul="Rumah pertama">
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-5">
                {RENCANA_RUMAH.map((d) => (
                  <Isian key={d.label} label={d.label} nilaiAwal={d.nilai} />
                ))}
              </div>
            </Kartu>
          </div>
          <div className="flex flex-1 flex-col gap-4 md:gap-7">
            <section className="flex flex-col gap-3.5 rounded-kartu bg-band p-5 text-di-atas-band md:gap-[18px] md:p-7">
              <p className="text-band-redup">Boleh dipakai</p>
              <p className="t-angka">{rupiahSingkat(DANA_BOLEH_DIPAKAI)}</p>
              <div className="flex h-6 gap-1" role="img" aria-label={`Dari tabungan ${rupiahSingkat(TABUNGAN)}, ${rupiahSingkat(DANA_DARURAT)} adalah dana darurat`}>
                <span className="rounded-l-lg rounded-r-[3px] bg-aksen" style={{ width: `${bagianDipakai}%` }} />
                <span className="flex-1 rounded-l-[3px] rounded-r-lg bg-band-redup" />
              </div>
              <p className="t-kecil text-band-redup">Dana darurat {rupiahSingkat(DANA_DARURAT)} tidak disentuh.</p>
            </section>
            <MasukanPihak />
            <TautanTombol href="/skenario" penuh>
              Susun skenario
            </TautanTombol>
          </div>
        </div>
      </IsiHalaman>
    </>
  );
}
