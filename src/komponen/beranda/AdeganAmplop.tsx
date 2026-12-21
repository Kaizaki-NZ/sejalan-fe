"use client";

import Image from "next/image";
import { useCallback, useRef } from "react";
import { TepiKertas } from "@/komponen/beranda/bagian";
import { LEBAR_GAMBAR, LEMBAR, TINGGI_GAMBAR, keCqw, poseLembar, tampakTotal } from "@/komponen/beranda/gerak";
import { useGulirTambat } from "@/komponen/beranda/useGulirTambat";
import { RINCIAN_BIAYA } from "@/data/contoh";
import { rupiahSingkat } from "@/lib/format";

const persenX = (n: number) => `${(n * 100) / LEBAR_GAMBAR}%`;
const persenY = (n: number) => `${(n * 100) / TINGGI_GAMBAR}%`;

/** Nilai tiap lembar diambil dari rincian biaya, bukan dihitung di sini. */
const NILAI: Record<string, string> = Object.fromEntries(RINCIAN_BIAYA.tambahan.map((b) => [b.label, rupiahSingkat(b.nilai)]));
for (const l of LEMBAR) {
  if (!(l.label in NILAI)) throw new Error(`Rincian biaya untuk lembar "${l.label}" tidak ada`);
}

/** Saku depan amplop di gambar asli: x0, y0, lebar, tinggi. */
const SAKU = [770, 340, 636, 450] as const;

/** Adegan amplop: saat digulir, tiga lembar biaya tambahan keluar satu per satu. */
export function AdeganAmplop() {
  const jalur = useRef<HTMLDivElement>(null);
  const bingkai = useRef<HTMLDivElement>(null);

  const terapkan = useCallback((q: number) => {
    const akar = jalur.current;
    if (!akar) return;
    akar.querySelectorAll<HTMLElement>("[data-lembar]").forEach((el) => {
      const pose = poseLembar(Number(el.dataset.lembar), q);
      el.style.transform = `translateY(${keCqw(pose.geser)}cqw)`;
      const tulisan = el.querySelector<HTMLElement>("[data-tulisan]");
      if (tulisan) tulisan.style.opacity = String(pose.tulisan);
    });
    akar.querySelectorAll<HTMLElement>("[data-baris]").forEach((el) => {
      const i = Number(el.dataset.baris);
      const t = i < LEMBAR.length ? poseLembar(i, q).tulisan : tampakTotal(q);
      el.style.opacity = String(t);
      el.style.transform = `translateY(${(1 - t) * 12}px)`;
    });
    const total = tampakTotal(q);
    akar.querySelectorAll<HTMLElement>("[data-total]").forEach((el) => {
      el.style.opacity = String(total);
      el.style.transform = `translateY(${(1 - total) * 1.2}cqw)`;
    });
  }, []);

  useGulirTambat(jalur, bingkai, terapkan, 1);

  return (
    <section aria-labelledby="judul-amplop" className="relative z-20 bg-adegan-amplop">
      <TepiKertas warna="var(--adegan-amplop)" />
      <div ref={jalur} className="relative h-[240svh] md:h-[260svh] motion-reduce:h-auto md:motion-reduce:h-auto">
        <div
          ref={bingkai}
          className="sticky top-0 flex h-svh flex-col overflow-hidden pb-[84px] md:block md:pb-0 motion-reduce:static motion-reduce:h-auto motion-reduce:pb-0"
        >
          <div className="px-5 pt-10 md:hidden">
            <h2 className="t-display text-tinta-adegan">Yang tidak tertulis di brosur</h2>
            <p className="t-h3 mt-3 text-tinta-adegan">Harga brosur {rupiahSingkat(RINCIAN_BIAYA.brosur)}</p>
          </div>

          <div className="bingkai-adegan relative min-h-[150px] flex-1 overflow-hidden md:absolute md:inset-0 motion-reduce:h-[260px] motion-reduce:flex-none md:motion-reduce:relative md:motion-reduce:inset-auto md:motion-reduce:aspect-[1536/864] md:motion-reduce:h-auto">
            <div className="panggung panggung-amplop-ponsel md:panggung-muat">
              <Image src="/gambar/amplop-latar.webp" alt="Amplop berisi tiga lembar biaya tambahan" fill sizes="(min-width: 768px) 100vw, 180vw" className="object-cover" />

              {LEMBAR.map((l, i) => (
                <div
                  key={l.label}
                  data-lembar={i}
                  className="absolute bg-[url(/gambar/amplop-lembar.webp)] bg-[length:100%_100%] shadow-kertas will-change-transform"
                  style={{ left: persenX(l.kiri), width: persenX(l.kanan - l.kiri), top: persenY(l.atas), height: persenY(l.tinggi) }}
                >
                  <div
                    data-tulisan
                    className="absolute hidden items-center justify-between text-[1.75cqw] leading-tight font-bold md:flex"
                    style={{ top: `${keCqw(l.teks)}cqw`, left: `${keCqw(l.sisi[0])}cqw`, right: `${keCqw(l.sisi[1])}cqw` }}
                  >
                    <span className="text-tinta-adegan">{l.label}</span>
                    <span className="text-tinta-adegan-aksen">{NILAI[l.label]}</span>
                  </div>
                </div>
              ))}

              <div className="pointer-events-none absolute" style={{ left: persenX(SAKU[0]), top: persenY(SAKU[1]), width: persenX(SAKU[2]), height: persenY(SAKU[3]) }}>
                <Image src="/gambar/amplop-saku.webp" alt="" fill sizes="(min-width: 768px) 42vw, 75vw" className="object-fill" />
              </div>

              <div className="absolute top-[26%] left-[11%] z-10 hidden w-[37.5%] md:block">
                <h2 id="judul-amplop" className="text-[5.25cqw] leading-none font-extrabold tracking-[-0.035em] text-tinta-adegan">
                  Yang tidak tertulis di brosur
                </h2>
                <p className="mt-[3cqw] text-[1.75cqw] font-bold text-tinta-adegan">Harga brosur {rupiahSingkat(RINCIAN_BIAYA.brosur)}</p>
              </div>
              <div data-total className="absolute top-[63%] left-[71%] z-10 hidden w-[36%] -translate-x-1/2 text-center text-di-atas-band md:block">
                <p className="text-[1.1cqw]">Biaya sebenarnya</p>
                <p className="text-[5.25cqw] leading-none font-extrabold tracking-[-0.035em]">{rupiahSingkat(RINCIAN_BIAYA.sebenarnya)}</p>
              </div>
            </div>
          </div>

          <ul className="flex flex-col gap-2 px-5 pb-4 md:hidden">
            {LEMBAR.map((l, i) => (
              <li key={l.label} data-baris={i} className="flex items-center justify-between rounded-[5px] bg-permukaan-atas px-4 py-2.5 shadow-kertas">
                <span className="font-semibold text-teks">{l.label}</span>
                <span className="font-bold text-aksen-teks">+ {NILAI[l.label]}</span>
              </li>
            ))}
            <li data-baris={LEMBAR.length} className="mt-1 flex items-center justify-between rounded-[5px] bg-band px-4 py-3 text-di-atas-band">
              <span>Biaya sebenarnya</span>
              <span className="t-h2">{rupiahSingkat(RINCIAN_BIAYA.sebenarnya)}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
