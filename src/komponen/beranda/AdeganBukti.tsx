"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { BUKTI, SUMBER_BUKTI, orangDisorot } from "@/data/bukti";
import { Tanah, type Bukit } from "@/komponen/kerangka/Pemandangan";
import { Muncul } from "@/komponen/ui/Muncul";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { Ilustrasi, TepiKertas } from "./bagian";

const LANGIT = "var(--langit-keluarga)";

const TANAH: Bukit[] = [
  {
    warna: "var(--bukit-kunyit)",
    titik: [
      [-1100, 216],
      [-500, 254],
      [60, 220],
      [560, 252],
      [1100, 212],
      [1400, 234],
    ],
  },
  {
    warna: "var(--rumput)",
    titik: [
      [-1100, 164],
      [-400, 148],
      [260, 166],
      [900, 146],
      [1400, 162],
    ],
  },
];

/** Sepuluh tamu. Urutan ini menyebar orang yang disorot, jadi barisnya tidak terbelah dua. */
const URUTAN = [4, 7, 1, 9, 2, 6, 0, 8, 3, 5];

/** Hasil survei sebagai barisan tamu: yang disorot maju, sisanya memudar. Tiap kesulitan dijawab satu fitur. */
export function AdeganBukti() {
  const [ke, setKe] = useState(0);
  const b = BUKTI[ke];
  const disorot = new Set(URUTAN.slice(0, orangDisorot(b.persen)));

  return (
    <section aria-labelledby="judul-bukti" className="relative z-[25]" style={{ background: LANGIT }}>
      <TepiKertas warna={LANGIT} />
      <div className="mx-auto max-w-[1312px] px-5 pt-10 md:px-8 md:pt-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <Muncul className="lg:max-w-[780px]">
            {/* tinggi barisnya disiapkan, supaya halaman tidak bergeser saat pilihan diganti */}
            <h2 id="judul-bukti" aria-live="polite" className="t-display flex min-h-[4em] items-end text-teks md:min-h-[3em]">
              <span>
                Hampir {`${orangDisorot(b.persen)}\u00a0dari\u00a010`} {b.judul}
              </span>
            </h2>
          </Muncul>
          <Muncul tunda={0.12} className="flex flex-col items-start gap-5 lg:w-[380px] lg:shrink-0 lg:pb-1.5">
            <p className="t-lead min-h-[4.65em] text-teks">{b.jawaban}</p>
            <TautanTombol href={b.aksi.href}>{b.aksi.label}</TautanTombol>
          </Muncul>
        </div>

        <div role="group" aria-label="Pilih kesulitan" className="mt-8 grid grid-cols-2 gap-2 md:mt-10 md:flex">
          {BUKTI.map((x, i) => (
            <button
              key={x.tombol}
              type="button"
              aria-pressed={i === ke}
              onClick={() => setKe(i)}
              className="t-kecil h-11 rounded-full bg-permukaan px-4 font-semibold whitespace-nowrap text-teks transition-colors hover:bg-permukaan-2 aria-pressed:bg-merek aria-pressed:text-di-atas-merek md:px-5"
            >
              {x.tombol} {x.persen}%
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[318px] overflow-hidden md:h-[448px]">
        <div aria-hidden className="absolute bottom-0 left-1/2 h-0 w-[720px] -translate-x-1/2">
          <Tanah bukit={TANAH} />
        </div>
        <ul aria-hidden className="absolute inset-x-3 bottom-[118px] mx-auto flex max-w-[1080px] items-end justify-between md:inset-x-8 md:bottom-[136px]">
          {Array.from({ length: 10 }, (_, i) => {
            const maju = disorot.has(i);
            return (
              <li key={i} className={`relative h-[118px] flex-1 origin-bottom transition-[translate,scale,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-[262px] ${maju ? "translate-y-2 md:translate-y-5" : "scale-[0.92] opacity-30"}`} style={{ transitionDelay: `${i * 22}ms` }}>
                <span className="bayangan-kaki absolute -bottom-[4px] left-1/2 h-[10px] w-[70%] -translate-x-1/2" />
                <Ilustrasi nama={`elemen/tamu-${(i % 5) + 1}`} alt="" sizes="(min-width: 768px) 84px, 38px" className={`object-contain object-bottom ${i > 4 ? "-scale-x-100" : ""}`} />
              </li>
            );
          })}
        </ul>
        <p className="t-kecil absolute inset-x-5 bottom-[46px] text-center text-tinta-adegan md:bottom-[82px] gelap:text-teks">
          {SUMBER_BUKTI.dasar}{" "}
          <a href={SUMBER_BUKTI.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">
            {SUMBER_BUKTI.nama}
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </p>
      </div>
    </section>
  );
}
