import { AdeganAmplop } from "@/komponen/beranda/AdeganAmplop";
import { AdeganPulang } from "@/komponen/beranda/AdeganPulang";
import { Ilustrasi, LabelKertas, Papan, TepiKertas, TitikLabel } from "@/komponen/beranda/bagian";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { NAMA_PRODUK } from "@/konfigurasi";

const TENDA = [
  { tamu: "300 tamu", bulan: "23 bulan", x: 16.7, y: 24 },
  { tamu: "250 tamu", bulan: "20 bulan", x: 53.8, y: 35.8 },
  { tamu: "200 tamu", bulan: "18 bulan", x: 78.3, y: 41.3 },
];

const LANGKAH = ["Batas pesta", "Pesan ke vendor", "Rencana akhir"];

export default function Beranda() {
  return (
    <main className="overflow-x-clip pb-24 md:pb-0">
      <AdeganPulang />
      <AdeganTenda />
      <AdeganAmplop />
      <AdeganSetuju />
      <AdeganMalam />
    </main>
  );
}

function AdeganTenda() {
  return (
    <section aria-labelledby="judul-tenda" className="relative z-10 bg-adegan-tenda">
      <TepiKertas warna="var(--adegan-tenda)" />
      <div className="senja relative hidden bg-adegan-tenda-asli pt-[6.25vw] md:block">
        <h2 id="judul-tenda" className="t-display absolute top-[5.8vw] left-[6.7%] z-20 max-w-[70%] text-teks">
          Makin sedikit tamu,
          <br />
          makin dekat rumahnya
        </h2>
        <div className="relative aspect-[1536/864]">
          <Ilustrasi terang="/gambar/tenda.webp" alt="Tiga tenda pesta di sepanjang jalan menuju rumah, makin kecil makin dekat" />
          {TENDA.map((t) => (
            <TitikLabel key={t.tamu} x={t.x} y={t.y} className="z-20">
              <LabelKertas label={t.tamu} nilai={t.bulan} />
            </TitikLabel>
          ))}
        </div>
      </div>

      <div className="px-5 pt-10 pb-12 md:hidden">
        <h2 className="t-display text-teks">Makin sedikit tamu, makin dekat rumahnya</h2>
        <ul className="mt-6 flex flex-col gap-4">
          {[
            { ...TENDA[0], ukuran: "968px", posisi: "0% 55%", label: "right" },
            { ...TENDA[1], ukuran: "1352px", posisi: "56% 61%", label: "left" },
            { ...TENDA[2], ukuran: "1229px", posisi: "100% 57%", label: "left" },
          ].map((t) => (
            <li key={t.tamu} className="senja relative mx-auto h-[224px] w-full max-w-[350px] overflow-hidden rounded-kartu bg-no-repeat" style={{ backgroundImage: "url(/gambar/tenda.webp)", backgroundSize: `${t.ukuran} auto`, backgroundPosition: t.posisi }}>
              <span className={`absolute top-2.5 z-10 ${t.label === "right" ? "right-2.5" : "left-2.5"}`}>
                <LabelKertas label={t.tamu} nilai={t.bulan} kecil />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function AdeganSetuju() {
  return (
    <section aria-labelledby="judul-setuju" className="relative z-30 bg-adegan-pulang">
      <TepiKertas warna="var(--tepi-setuju)" />
      <div className="senja relative hidden aspect-[1440/980] bg-[url(/gambar/pulang.webp)] bg-[length:181.3%_auto] bg-right-bottom bg-no-repeat md:block">
        <h2 id="judul-setuju" className="t-display absolute top-[8.6%] left-[6.7%] z-10 text-teks">
          Setiap langkah,
          <br />
          kalian berdua
          <br />
          yang setuju
        </h2>
        <ul className="absolute right-[6.7%] bottom-[5%] left-[6.7%] z-10 grid grid-cols-3 gap-6">
          {LANGKAH.map((l) => (
            <li key={l}>
              <Papan judul={l} besar />
            </li>
          ))}
        </ul>
      </div>

      <div className="md:hidden">
        <div className="senja relative aspect-[390/690] bg-[url(/gambar/pulang.webp)] bg-[length:394%_auto] bg-[position:60.6%_63%] bg-no-repeat">
          <h2 className="t-display relative z-10 px-5 pt-10 text-teks">Setiap langkah, kalian berdua yang setuju</h2>
        </div>
        <ul className="relative z-10 -mt-7 flex flex-col gap-3 px-5 pb-12">
          {LANGKAH.map((l) => (
            <li key={l}>
              <Papan judul={l} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function AdeganMalam() {
  return (
    <section aria-labelledby="judul-malam" className="relative z-40 bg-adegan-malam">
      <TepiKertas warna="var(--adegan-malam)" />
      <div className="relative hidden aspect-[1536/864] md:block">
        <Ilustrasi terang="/gambar/malam.webp" alt="Rumah dengan jendela menyala di malam hari" />
        <div className="relative z-10 flex flex-col items-center gap-6 px-8 pt-[9%] text-center">
          <h2 id="judul-malam" className="t-display text-di-atas-band">
            Rumahnya sudah menunggu
          </h2>
          <TautanTombol href="/profil">Coba contoh</TautanTombol>
        </div>
        <Kaki />
      </div>

      <div className="md:hidden">
        <div className="flex flex-col gap-5 px-5 pt-12">
          <h2 className="t-display text-di-atas-band">Rumahnya sudah menunggu</h2>
          <div>
            <TautanTombol href="/profil">Coba contoh</TautanTombol>
          </div>
        </div>
        <div aria-hidden className="h-[520px] bg-[url(/gambar/malam.webp)] bg-[length:1106px_auto] bg-[position:86%_100%] bg-no-repeat" />
        <p className="t-kecil px-5 pt-4 pb-6 text-band-redup">Hasil hitungan adalah perkiraan, bukan persetujuan KPR.</p>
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
