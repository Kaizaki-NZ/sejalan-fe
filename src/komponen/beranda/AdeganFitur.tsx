"use client";

import { Lock } from "lucide-react";
import { useCallback, useRef, type CSSProperties, type ReactNode } from "react";
import { Ilustrasi, LabelKertas, TepiKertas, TitikLabel } from "@/komponen/beranda/bagian";
import { LEBAR_GAMBAR, TINGGI_GAMBAR, kemajuanBab, langkahFitur, posisiFitur, tampakBab, tampakKartu, titikBab } from "@/komponen/beranda/gerak";
import { gulirKe } from "@/komponen/beranda/GulirHalus";
import { useGulirTambat } from "@/komponen/beranda/useGulirTambat";
import { KONDISI, PILIHAN_PESTA, RINCIAN_BIAYA, SIMULASI_KPR } from "@/data/contoh";
import { persenDariBp, rupiahSingkat } from "@/lib/format";

/** Tempat berdiri pasangan di petak gambar: tengah kaki x, y, lalu lebar. Ponsel memotong sisi kiri petak, jadi x-nya lebih ke kanan. */
const PASANGAN = { x: 690, xPonsel: 868, y: 760, lebar: 144 };
const UKURAN_PETAK = "(min-width: 768px) 112vw, 930px";
const UKURAN_PASANGAN = "(min-width: 768px) 12vw, 100px";

type Bab = { pendek: string; judul: string; isi: string; kartu: ReactNode; /** Dasar kartu di petak, dalam persen tinggi. */ dasar: number; /** Jarak dasar kartu dari atas bingkai (px) di ponsel dan desktop. */ ruang: [number, number] };

const BAB: Bab[] = [
  {
    pendek: "Isi kondisi",
    judul: "Isi kondisi kalian",
    isi: "Masukkan tabungan, dana darurat, dan keinginan masing-masing. Batas dana pribadi hanya terlihat oleh pemiliknya.",
    kartu: <KartuKondisi />,
    dasar: 65,
    ruang: [226, 360],
  },
  {
    pendek: "Bandingkan pesta",
    judul: "Bandingkan besar pesta",
    isi: "Ubah jumlah tamu, lalu lihat biaya dan sisa dananya berdampingan.",
    kartu: <KartuPesta />,
    dasar: 49,
    ruang: [220, 370],
  },
  {
    pendek: "Cek rencana rumah",
    judul: "Cek dampak ke rencana rumah",
    isi: "Mempertimbangkan KPR? Lihat kapan dananya siap dan berapa cicilannya. Membeli rumah atau tidak, kalian yang menentukan.",
    kartu: <KartuKpr />,
    dasar: 51,
    ruang: [180, 305],
  },
  {
    pendek: "Cek harga vendor",
    judul: "Cek harga asli vendor",
    isi: "Agen AI bertanya ke vendor setelah kalian izinkan, lalu menandai biaya yang tidak ada di brosur.",
    kartu: <KartuVendor />,
    dasar: 48,
    ruang: [224, 370],
  },
];

/** Garis kemajuan sebelum digulir. */
const KOSONG = { transform: "scaleX(0)" };

const JUDUL = "Yang bisa kalian lakukan di Sejalan";

/** Section kedua: panorama bergeser melewati empat fungsi utama website. */
export function AdeganFitur() {
  const jalur = useRef<HTMLDivElement>(null);
  const bingkai = useRef<HTMLDivElement>(null);

  const terapkan = useCallback((p: number) => {
    const akar = jalur.current;
    if (!akar) return;
    const pos = posisiFitur(p);
    const dunia = akar.querySelector<HTMLElement>("[data-dunia]");
    if (dunia) dunia.style.transform = `translateX(${-pos * 100}%)`;
    akar.querySelectorAll<HTMLElement>("[data-bab]").forEach((el) => {
      const i = Number(el.dataset.bab);
      const t = tampakBab(pos, i);
      el.style.opacity = String(t);
      el.style.transform = `translateX(${(i - pos) * 48}px)`;
    });
    akar.querySelectorAll<HTMLElement>("[data-kartu]").forEach((el) => {
      el.style.opacity = String(tampakKartu(pos, Number(el.dataset.kartu)));
    });
    akar.querySelectorAll<HTMLElement>("[data-isian]").forEach((el) => {
      el.style.transform = `scaleX(${kemajuanBab(p, Number(el.dataset.isian))})`;
    });
    akar.querySelectorAll<HTMLElement>("[data-tombol]").forEach((el) => {
      if (Math.round(pos) === Number(el.dataset.tombol)) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    const pasangan = akar.querySelector<HTMLElement>("[data-pasangan]");
    if (pasangan) {
      const l = langkahFitur(pos);
      pasangan.style.transform = `translateY(${l.naik}%) rotate(${l.putar}deg)`;
      pasangan.dataset.kaki = l.melangkah ? "langkah" : "rapat";
    }
  }, []);

  useGulirTambat(jalur, bingkai, terapkan, 0);

  function keBab(i: number) {
    const j = jalur.current;
    const b = bingkai.current;
    if (!j || !b) return;
    const puncak = j.getBoundingClientRect().top + window.scrollY;
    gulirKe(puncak + titikBab(i) * (j.offsetHeight - b.offsetHeight));
  }

  return (
    // di ponsel naik setinggi ruang tab bar, supaya tepi kertas menutup dasar tanah adegan pertama
    <section aria-label={JUDUL} className="relative z-10 -mt-[84px] bg-adegan-langit md:mt-0 motion-reduce:mt-0">
      <TepiKertas warna="var(--adegan-langit)" />

      <div ref={jalur} className="relative h-[420svh] md:h-[460svh] motion-reduce:hidden">
        <div ref={bingkai} className="sticky top-0 flex h-svh flex-col overflow-hidden pb-[84px] md:block md:pb-0">
          <div className="relative z-10 px-5 pt-7 md:px-8 md:pt-[116px]">
            <div className="mx-auto max-w-[1248px]">
              <h2 className="font-bold text-merek md:text-[1.1875rem]">{JUDUL}</h2>
              <div aria-hidden className="mt-3 flex gap-1.5 md:hidden">
                {BAB.map((b, i) => (
                  <span key={b.pendek} className="h-1 flex-1 overflow-hidden rounded-full bg-garis">
                    <span data-isian={i} className="block h-full origin-left bg-merek" style={KOSONG} />
                  </span>
                ))}
              </div>
              {/* semua teks di satu sel supaya tingginya tidak berubah saat bab berganti */}
              <ol className="mt-4 grid md:max-w-[62%] lg:max-w-[44%] pendek:max-w-[50%]">
                {BAB.map((b, i) => (
                  <li key={b.pendek} data-bab={i} className={`col-start-1 row-start-1 ${i ? "opacity-0" : ""}`}>
                    <h3 className="text-[clamp(2rem,1.1rem+2.9vw,4.25rem)] pendek:text-[min(1.1rem+2.9vw,7svh)] leading-[1.03] font-extrabold tracking-[-0.035em] text-balance text-teks">{b.judul}</h3>
                    <p className="mt-3 max-w-[30rem] pendek:max-w-[36rem] text-teks-redup md:t-lead md:mt-5 pendek:mt-3">{b.isi}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="bingkai-adegan relative min-h-0 flex-1 overflow-hidden md:absolute md:inset-0">
            <div className="panggung panggung-ponsel [--fokus:0.885] [--layar:100cqw] [--tinggi-maks:520px] md:panggung-panorama md:[--fokus:0.75]">
              <div data-dunia className="absolute inset-0 will-change-transform">
                <GambarPetak i={BAB.length - 1} letak={-1} />
                {BAB.map((b, i) => (
                  <Petak key={b.pendek} i={i} />
                ))}
                <GambarPetak i={0} letak={BAB.length} />
              </div>
              <Pasangan />
            </div>
          </div>

          <ol className="absolute inset-x-8 bottom-6 z-10 mx-auto hidden max-w-[1248px] grid-cols-4 overflow-hidden rounded-[5px] bg-permukaan-atas shadow-kertas md:grid">
            {BAB.map((b, i) => (
              <li key={b.pendek}>
                <button
                  type="button"
                  data-tombol={i}
                  onClick={() => keBab(i)}
                  className="relative h-[60px] w-full px-3 lg:px-5 text-left text-[0.875rem] font-semibold text-teks-redup transition-colors hover:text-teks aria-[current=step]:text-merek focus-visible:-outline-offset-4 lg:text-[1.0625rem]"
                >
                  {b.pendek}
                  <span aria-hidden data-isian={i} className="absolute inset-x-0 bottom-0 h-1 origin-left bg-aksen" style={KOSONG} />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* gerak dikurangi: keempat fungsi tampil sekaligus */}
      <div className="hidden px-5 pt-10 pb-24 motion-reduce:block md:px-8 md:pt-16 md:pb-32">
        <div className="mx-auto max-w-[1248px]">
          <h2 className="t-h1 text-teks">{JUDUL}</h2>
          <ol className="mt-6 grid gap-10 md:mt-10 lg:grid-cols-2 lg:gap-x-7">
            {BAB.map((b, i) => (
              <li key={b.pendek} className="flex flex-col">
                <h3 className="t-h2 text-teks">{b.judul}</h3>
                <p className="mt-2 mb-5 max-w-[34rem] text-teks-redup">{b.isi}</p>
                <div className="bingkai-adegan relative mt-auto h-[440px] md:h-[500px] overflow-hidden rounded-kartu">
                  <div className="panggung panggung-ponsel [--fokus:0.885] [--layar:100cqw]">
                    <Petak i={i} diam />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Gambar satu petak. Lebarnya dilebihkan 1 px supaya tidak ada celah dengan petak berikutnya. */
function GambarPetak({ i, letak }: { i: number; letak: number }) {
  return (
    <div className="absolute inset-y-0 w-[calc(100%+1px)]" style={{ left: `${letak * 100}%` }}>
      <Ilustrasi nama={`fitur-${i + 1}`} alt="" sizes={UKURAN_PETAK} className="object-fill" />
    </div>
  );
}

/** Satu petak panorama beserta kartunya. */
function Petak({ i, diam = false }: { i: number; diam?: boolean }) {
  const { kartu, dasar, ruang } = BAB[i];
  const berlabel = i === 1 && !diam;
  return (
    <div className="absolute inset-0" style={{ left: diam ? 0 : `${i * 100}%`, width: "100%" }}>
      <GambarPetak i={i} letak={0} />
      {/* kartu berdiri di atas gambar, di tengah layar ponsel, dan tidak pernah naik melewati tepi atas bingkai */}
      <div
        data-kartu={i}
        className={`absolute left-[calc(var(--layar)/2-(var(--layar)-var(--lebar))*var(--fokus))] -translate-x-1/2 -translate-y-full [--ruang:var(--ruang-ponsel)] md:left-[72%] ${diam ? "" : "md:[--ruang:var(--ruang-desktop)]"} ${berlabel ? "xl:hidden pendek:block" : ""} ${i && !diam ? "opacity-0" : ""}`}
        style={{ "--ruang-ponsel": `${ruang[0]}px`, "--ruang-desktop": `${ruang[1]}px`, top: `max(${dasar}%, calc(100% - 100cqh + var(--ruang)))` } as CSSProperties}
      >
        {kartu}
      </div>
      {berlabel
        ? PILIHAN_PESTA.map((p, n) => (
            <TitikLabel key={p.tamu} x={[57.3, 73, 85.4][n]} y={[49, 58.5, 65.5][n]} className="hidden xl:block pendek:hidden">
              <div data-kartu={i} className="opacity-0">
                <LabelKertas label={`${p.tamu} tamu`} nilai={rupiahSingkat(p.biaya)} catatan={`Sisa ${rupiahSingkat(p.sisa)}`} kecil />
              </div>
            </TitikLabel>
          ))
        : null}
    </div>
  );
}

/** Pasangan tampak samping menghadap kanan, searah jalannya panorama. */
function Pasangan() {
  const persen = (n: number, dari: number) => `${(n * 100) / dari}%`;
  const tinggi = (PASANGAN.lebar * 1018) / 720;
  return (
    <div
      data-pasangan
      data-kaki="rapat"
      aria-hidden
      className="group/kaki absolute left-(--kiri-ponsel) origin-bottom will-change-transform md:left-(--kiri)"
      style={{
        "--kiri": persen(PASANGAN.x - PASANGAN.lebar / 2, LEBAR_GAMBAR),
        "--kiri-ponsel": persen(PASANGAN.xPonsel - PASANGAN.lebar / 2, LEBAR_GAMBAR),
        top: persen(PASANGAN.y - tinggi, TINGGI_GAMBAR),
        width: persen(PASANGAN.lebar, LEBAR_GAMBAR),
        aspectRatio: "720 / 1018",
      } as CSSProperties}
    >
      <span className="bayangan-kaki absolute -bottom-[3%] left-1/2 h-[8%] w-[92%] -translate-x-1/2" />
      <span className="absolute inset-0 group-data-[kaki=rapat]/kaki:invisible">
        <Ilustrasi nama="pasangan-kanan-1" alt="" sizes={UKURAN_PASANGAN} className="object-contain" />
      </span>
      <span className="invisible absolute inset-0 group-data-[kaki=rapat]/kaki:visible">
        <Ilustrasi nama="pasangan-kanan-2" alt="" sizes={UKURAN_PASANGAN} className="object-contain" />
      </span>
    </div>
  );
}

function KartuKertas({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <div className="w-[292px] rounded-[5px] bg-permukaan-atas p-4 shadow-kertas md:w-[372px] md:p-5">
      <p className="font-bold text-teks md:t-h3">{judul}</p>
      <div className="mt-2.5 flex flex-col gap-2 md:mt-3.5 md:gap-2.5">{children}</div>
    </div>
  );
}

function Baris({ label, nilai }: { label: ReactNode; nilai: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[0.9375rem] leading-snug md:text-base">
      <span className="text-teks-redup">{label}</span>
      <span className="text-right font-bold whitespace-nowrap text-teks tabular-nums">{nilai}</span>
    </div>
  );
}

function KartuKondisi() {
  return (
    <KartuKertas judul="Dana berdua">
      <Baris label="Tabungan" nilai={rupiahSingkat(KONDISI.tabungan)} />
      <Baris label="Dana darurat, tidak dipakai" nilai={rupiahSingkat(KONDISI.danaDarurat)} />
      <hr className="border-garis" />
      {["Laki-Laki", "Perempuan"].map((n) => (
        <Baris
          key={n}
          label={`Batas ${n}`}
          nilai={
            <span className="inline-flex items-center gap-1.5 text-merek">
              <Lock className="size-4" strokeWidth={2.25} aria-hidden />
              Rahasia
            </span>
          }
        />
      ))}
    </KartuKertas>
  );
}

function KartuPesta() {
  return (
    <KartuKertas judul="Biaya dan sisa dana">
      {PILIHAN_PESTA.map((p) => (
        <Baris
          key={p.tamu}
          label={`${p.tamu} tamu`}
          nilai={
            <>
              {rupiahSingkat(p.biaya)}
              <span className="block text-[0.8125rem] font-normal text-teks-redup">Sisa {rupiahSingkat(p.sisa)}</span>
            </>
          }
        />
      ))}
    </KartuKertas>
  );
}

function KartuKpr() {
  return (
    <KartuKertas judul="Kalau memilih KPR">
      <Baris label={`Dana awal, uang muka ${persenDariBp(SIMULASI_KPR.uangMukaBp)}`} nilai={`${SIMULASI_KPR.bulanSiap} bulan`} />
      <Baris label="Cicilan masa promo" nilai={rupiahSingkat(SIMULASI_KPR.cicilanPromo)} />
      <Baris label="Cicilan setelah promo" nilai={rupiahSingkat(SIMULASI_KPR.cicilanLanjut)} />
    </KartuKertas>
  );
}

function KartuVendor() {
  const [pajak, listrik] = RINCIAN_BIAYA.tambahan;
  return (
    <KartuKertas judul="Rasa Asri Catering (Simulasi)">
      <p className="self-end rounded-[12px_12px_3px_12px] bg-merek px-3 py-2 text-[0.875rem] leading-snug text-di-atas-merek md:text-[0.9375rem]">Ada biaya di luar harga paket?</p>
      {[
        ["Belum termasuk layanan dan pajak 15%", pajak.nilai],
        ["Listrik tambahan", listrik.nilai],
      ].map(([teks, nilai]) => (
        <p key={teks} className="flex items-center justify-between gap-3 rounded-[3px_12px_12px_12px] bg-aksen-pucat px-3 py-2 text-[0.875rem] leading-snug text-teks md:text-[0.9375rem]">
          {teks}
          <span className="font-bold whitespace-nowrap text-aksen-teks">+ {rupiahSingkat(Number(nilai))}</span>
        </p>
      ))}
    </KartuKertas>
  );
}
