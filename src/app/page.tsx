import type { Metadata } from "next";
import { AdeganAmplop } from "@/komponen/beranda/AdeganAmplop";
import { AdeganBukti } from "@/komponen/beranda/AdeganBukti";
import { AdeganFitur } from "@/komponen/beranda/AdeganFitur";
import { AdeganPulang } from "@/komponen/beranda/AdeganPulang";
import { AdeganRumah } from "@/komponen/beranda/AdeganRumah";
import { GulirHalus } from "@/komponen/beranda/GulirHalus";
import { Lanjut } from "@/komponen/beranda/Lanjut";
import { Ilustrasi, Papan, TepiKertas } from "@/komponen/beranda/bagian";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { Muncul } from "@/komponen/ui/Muncul";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { NAMA_PRODUK } from "@/konfigurasi";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const LANGKAH = ["Batas pesta", "Pesan ke vendor", "Rencana akhir"];

export default function Beranda() {
  return (
    <Transisi>
      <GulirHalus />
      <main className="overflow-x-clip">
        <AdeganPulang />
        <AdeganRumah />
        <AdeganFitur />
        <AdeganAmplop />
        <AdeganBukti />
        <AdeganSetuju />
        <AdeganMalam />
      </main>
      <Lanjut />
    </Transisi>
  );
}

function AdeganSetuju() {
  return (
    <section aria-labelledby="judul-setuju" className="relative z-30 bg-adegan-langit">
      <TepiKertas warna="var(--adegan-langit)" />
      <div className="relative hidden aspect-[1440/980] md:block">
        <Ilustrasi nama="setuju" alt="Pasangan pengantin berdiri berdampingan di jalan setapak" />
        <h2 id="judul-setuju" className="t-display absolute top-[8.6%] left-[6.7%] z-10 text-teks">
          {["Setiap langkah,", "kalian berdua", "yang setuju"].map((baris, i) => (
            <Muncul key={baris} tunda={i * 0.12}>
              {baris}
            </Muncul>
          ))}
        </h2>
        <ul className="absolute right-[6.7%] bottom-[5%] left-[6.7%] z-10 grid grid-cols-3 gap-6">
          {LANGKAH.map((l, i) => (
            <Muncul key={l} sebagai="li" tunda={0.1 + i * 0.12}>
              <Papan judul={l} besar />
            </Muncul>
          ))}
        </ul>
      </div>

      <div className="md:hidden">
        <div className="relative aspect-[390/690]">
          <Ilustrasi nama="setuju-ponsel" alt="Pasangan pengantin berdiri berdampingan di jalan setapak" />
          <h2 className="t-display relative z-10 px-5 pt-10 text-teks">
            <Muncul>Setiap langkah, kalian berdua yang setuju</Muncul>
          </h2>
        </div>
        <div className="relative bg-adegan-langit">
          <TepiKertas warna="var(--adegan-langit)" />
          <ul className="relative z-10 flex flex-col gap-3 px-5 pt-3 pb-12">
            {LANGKAH.map((l, i) => (
              <Muncul key={l} sebagai="li" tunda={i * 0.08}>
                <Papan judul={l} />
              </Muncul>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function AdeganMalam() {
  return (
    <section aria-labelledby="judul-malam" className="relative z-40 bg-adegan-malam">
      <TepiKertas warna="var(--adegan-malam)" className="max-md:gelap:hidden" />
      <div className="relative hidden aspect-[1536/864] md:block">
        <Ilustrasi nama="rumah" alt="Rumah dengan jendela menyala di malam hari" />
        <div className="relative z-10 flex flex-col items-center gap-6 px-8 pt-[9%] text-center">
          <h2 id="judul-malam" className="t-display text-di-atas-band">
            <Muncul>Keputusannya di tangan kalian</Muncul>
          </h2>
          <Muncul tunda={0.14}>
            <TautanTombol href="/profil">Coba contoh</TautanTombol>
          </Muncul>
        </div>
        <Kaki />
      </div>

      <div className="md:hidden">
        <div className="flex flex-col gap-5 px-5 pt-12">
          <h2 className="t-display text-di-atas-band">
            <Muncul>Keputusannya di tangan kalian</Muncul>
          </h2>
          <Muncul tunda={0.1}>
            <TautanTombol href="/profil">Coba contoh</TautanTombol>
          </Muncul>
        </div>
        <div aria-hidden className="relative aspect-[390/520] sm:hidden">
          <Ilustrasi nama="rumah-ponsel" alt="" />
        </div>
        <div aria-hidden className="relative hidden aspect-[1536/864] sm:block">
          <Ilustrasi nama="rumah" alt="" />
        </div>
        <p className="t-kecil px-5 pt-4 pb-[calc(var(--ruang-tab)+36px)] text-band-redup">Hasil hitungan adalah perkiraan, bukan persetujuan KPR.</p>
      </div>
    </section>
  );
}

function Kaki() {
  return (
    <footer className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-b from-transparent to-adegan-malam px-8 pt-24 pb-8">
      <div className="mx-auto flex max-w-[1248px] items-center justify-between text-di-atas-band">
        <span className="font-semibold">{NAMA_PRODUK}</span>
        <span className="t-kecil text-band-redup">Hasil hitungan adalah perkiraan, bukan persetujuan KPR.</span>
      </div>
    </footer>
  );
}
