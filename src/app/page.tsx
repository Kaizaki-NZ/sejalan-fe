import { Ilustrasi, LabelKertas, Papan, TepiKertas, TitikLabel } from "@/komponen/beranda/bagian";
import { LogoTanda } from "@/komponen/ui/Logo";
import { Navbar } from "@/komponen/kerangka/Navbar";
import { SakelarTema } from "@/komponen/kerangka/SakelarTema";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { NAMA_PRODUK } from "@/konfigurasi";
import { RINCIAN_BIAYA } from "@/data/contoh";
import { rupiahSingkat } from "@/lib/format";

const TENDA = [
  { tamu: "300 tamu", bulan: "23 bulan", x: 16.7, y: 24 },
  { tamu: "250 tamu", bulan: "20 bulan", x: 53.8, y: 35.8 },
  { tamu: "200 tamu", bulan: "18 bulan", x: 78.3, y: 41.3 },
];

const SLIP = [
  { label: "Layanan dan pajak", nilai: "Rp9 juta", kiri: 58, kanan: 84.2, atas: 18 },
  { label: "Lembur", nilai: "Rp3,5 juta", kiri: 56, kanan: 86.3, atas: 30.8 },
  { label: "Listrik", nilai: "Rp2,5 juta", kiri: 60.7, kanan: 81.8, atas: 42 },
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

function AdeganPulang() {
  return (
    <section className="relative z-0 bg-adegan-pulang gelap:bg-adegan-malam">
      {/* desktop: ilustrasi penuh dengan judul di langit */}
      <div className="relative hidden aspect-[1536/864] min-h-[600px] md:block">
        <Ilustrasi terang="/gambar/pulang.webp" gelap="/gambar/malam.webp" alt="Pengantin berjalan dari tenda pesta menuju rumah mereka" preload posisi="center bottom" />
        <div className="relative z-10 px-8 pt-6">
          <Navbar />
        </div>
        <div className="muncul relative z-10 mx-auto mt-[3vw] flex max-w-[1040px] flex-col items-center gap-6 px-8 text-center">
          <h1 className="t-display text-teks">
            Pulang dari pesta,
            <br />
            ke rumah sendiri
          </h1>
          <TautanTombol href="/profil" jenis="merek">
            Coba contoh
          </TautanTombol>
        </div>
        <TitikLabel x={19.7} y={25} className="hanya-terang hidden xl:block">
          <LabelKertas label="Biaya sebenarnya" nilai={rupiahSingkat(RINCIAN_BIAYA.sebenarnya)} />
        </TitikLabel>
        <TitikLabel x={78.8} y={31} className="hanya-terang hidden xl:block">
          <LabelKertas label="Rumah pertama" nilai={`${RINCIAN_BIAYA.bulanSiap} bulan lagi`} />
        </TitikLabel>
        <TitikLabel x={13.4} y={29.8} className="hanya-gelap hidden xl:block">
          <LabelKertas label="Biaya sebenarnya" nilai={rupiahSingkat(RINCIAN_BIAYA.sebenarnya)} />
        </TitikLabel>
        <TitikLabel x={82.2} y={22.9} className="hanya-gelap hidden xl:block">
          <LabelKertas label="Rumah pertama" nilai={`${RINCIAN_BIAYA.bulanSiap} bulan lagi`} />
        </TitikLabel>
      </div>

      {/* ponsel: judul di atas, potongan pasangan dan rumah di bawah */}
      <div className="md:hidden">
        <div className="muncul flex flex-col gap-5 px-5 pt-6 pb-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2.5">
              <LogoTanda />
              <span className="t-h3">{NAMA_PRODUK}</span>
            </span>
            <SakelarTema />
          </div>
          <h1 className="t-display text-teks">Pulang dari pesta, ke rumah sendiri</h1>
          <div>
            <TautanTombol href="/profil" jenis="merek">
              Coba contoh
            </TautanTombol>
          </div>
        </div>
        <div aria-hidden className="relative h-[440px]">
          <div className="hanya-terang absolute inset-0 bg-[url(/gambar/pulang.webp)] bg-[length:768px_auto] bg-right-bottom bg-no-repeat" />
          <div className="hanya-gelap absolute inset-0 bg-[url(/gambar/malam.webp)] bg-[length:522px_auto] bg-right-bottom bg-no-repeat" />
        </div>
      </div>
    </section>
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

function AdeganAmplop() {
  return (
    <section aria-labelledby="judul-amplop" className="relative z-20 bg-adegan-amplop">
      <TepiKertas warna="var(--adegan-amplop)" />
      <div className="@container relative hidden aspect-[1536/864] md:block">
        <Ilustrasi terang="/gambar/amplop.webp" alt="Amplop berisi tiga lembar biaya tambahan" />
        <div className="absolute top-[26%] left-[11%] z-10 w-[37.5%]">
          <h2 id="judul-amplop" className="text-[5.25cqw] leading-none font-extrabold tracking-[-0.035em] text-tinta-adegan">
            Yang tidak tertulis di brosur
          </h2>
          <p className="mt-[3cqw] text-[1.75cqw] font-bold text-tinta-adegan">Harga brosur {rupiahSingkat(RINCIAN_BIAYA.brosur)}</p>
        </div>
        {SLIP.map((s) => (
          <div
            key={s.label}
            className="absolute z-10 flex items-center justify-between text-[1.75cqw] leading-tight font-bold"
            style={{ left: `${s.kiri}%`, width: `${s.kanan - s.kiri}%`, top: `${s.atas}%` }}
          >
            <span className="text-tinta-adegan">{s.label}</span>
            <span className="text-tinta-adegan-aksen">{s.nilai}</span>
          </div>
        ))}
        <div className="absolute top-[63%] left-[71%] z-10 w-[36%] -translate-x-1/2 text-center text-di-atas-band">
          <p className="text-[1.1cqw]">Biaya sebenarnya</p>
          <p className="text-[5.25cqw] leading-none font-extrabold tracking-[-0.035em]">{rupiahSingkat(RINCIAN_BIAYA.sebenarnya)}</p>
        </div>
      </div>

      <div className="px-5 pt-10 pb-12 md:hidden">
        <h2 className="t-display text-tinta-adegan">Yang tidak tertulis di brosur</h2>
        <p className="t-h3 mt-3 text-tinta-adegan">Harga brosur {rupiahSingkat(RINCIAN_BIAYA.brosur)}</p>
        <div aria-hidden className="mt-4 h-[230px] bg-[url(/gambar/amplop.webp)] bg-[length:640px_auto] bg-[position:84%_30%] bg-no-repeat" />
        <ul className="-mt-6 flex flex-col gap-2">
          {SLIP.map((s) => (
            <li key={s.label} className="flex items-center justify-between rounded-[5px] bg-permukaan-atas px-4 py-3 shadow-kertas">
              <span className="font-semibold text-teks">{s.label}</span>
              <span className="font-bold text-aksen-teks">+ {s.nilai}</span>
            </li>
          ))}
          <li className="mt-2 flex items-center justify-between rounded-[5px] bg-band px-4 py-4 text-di-atas-band">
            <span>Biaya sebenarnya</span>
            <span className="t-h2">{rupiahSingkat(RINCIAN_BIAYA.sebenarnya)}</span>
          </li>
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
