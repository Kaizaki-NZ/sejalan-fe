"use client";

import Image from "next/image";
import { useCallback, useRef } from "react";
import { LabelKertas, TitikLabel } from "@/komponen/beranda/bagian";
import { LEBAR_GAMBAR, RUTE_MALAM, RUTE_PULANG, TINGGI_GAMBAR, keCqw, posePasangan, type RutePasangan } from "@/komponen/beranda/gerak";
import { useGulirTambat } from "@/komponen/beranda/useGulirTambat";
import { Navbar } from "@/komponen/kerangka/Navbar";
import { SakelarTema } from "@/komponen/kerangka/SakelarTema";
import { LogoTanda } from "@/komponen/ui/Logo";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { NAMA_PRODUK } from "@/konfigurasi";
import { RINCIAN_BIAYA } from "@/data/contoh";
import { rupiahSingkat } from "@/lib/format";

const persenX = (n: number) => `${(n * 100) / LEBAR_GAMBAR}%`;
const persenY = (n: number) => `${(n * 100) / TINGGI_GAMBAR}%`;

type Tema = "terang" | "gelap";

const ADEGAN: Record<Tema, { rute: RutePasangan; latar: string; pasangan: string; pintu: readonly [number, number, number, number]; kelas: string }> = {
  terang: {
    rute: RUTE_PULANG,
    latar: "/gambar/pulang-latar.webp",
    pasangan: "/gambar/pasangan-pulang.webp",
    // kotak cahaya pintu: x0, y0, x1, y1
    pintu: [1236, 478, 1336, 628],
    // titik fokus horizontal dan batas tinggi panggung ponsel, supaya jalur sampai pintu selalu terlihat
    kelas: "hanya-terang [--fokus:0.9] [--tinggi-maks:480px] md:[--fokus:0.75]",
  },
  gelap: {
    rute: RUTE_MALAM,
    latar: "/gambar/malam-latar.webp",
    pasangan: "/gambar/pasangan-malam.webp",
    pintu: [1112, 480, 1224, 648],
    kelas: "hanya-gelap [--fokus:0.6] [--tinggi-maks:400px] md:[--fokus:0.5]",
  },
};

/** Adegan pembuka: saat digulir, pasangan berjalan dari tenda pesta masuk ke rumah. */
export function AdeganPulang() {
  const jalur = useRef<HTMLDivElement>(null);
  const bingkai = useRef<HTMLDivElement>(null);

  const terapkan = useCallback((p: number) => {
    const akar = jalur.current;
    if (!akar) return;
    const pose = { terang: posePasangan(RUTE_PULANG, p), gelap: posePasangan(RUTE_MALAM, p) };
    akar.querySelectorAll<HTMLElement>("[data-pasangan]").forEach((el) => {
      const q = pose[el.dataset.pasangan as Tema];
      el.style.transform = `translate(${keCqw(q.dx)}cqw, ${keCqw(q.dy)}cqw) rotate(${q.putar}deg) scale(${q.skala})`;
      el.style.opacity = String(q.tampak);
    });
    akar.querySelectorAll<HTMLElement>("[data-cahaya]").forEach((el) => {
      el.style.opacity = String(pose[el.dataset.cahaya as Tema].cahaya * 0.6);
    });
  }, []);

  useGulirTambat(jalur, bingkai, terapkan, 0);

  return (
    <section className="relative z-0 bg-adegan-pulang gelap:bg-adegan-malam">
      <div ref={jalur} className="relative h-[260svh] md:h-[280svh] motion-reduce:h-auto md:motion-reduce:h-auto">
        <div
          ref={bingkai}
          className="sticky top-0 flex h-svh flex-col overflow-hidden pb-[84px] md:block md:pb-0 motion-reduce:static motion-reduce:h-auto motion-reduce:pb-0"
        >
          {/* ponsel: judul di atas, adegan di ruang yang tersisa */}
          <div className="muncul flex flex-col gap-5 px-5 pt-6 pb-2 md:hidden">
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

          <div className="bingkai-adegan relative min-h-0 flex-1 overflow-hidden md:absolute md:inset-0 motion-reduce:h-[440px] motion-reduce:flex-none md:motion-reduce:relative md:motion-reduce:inset-auto md:motion-reduce:aspect-[1536/864] md:motion-reduce:h-auto md:motion-reduce:min-h-[600px]">
            <Panggung tema="terang" />
            <Panggung tema="gelap" />
          </div>

          {/* desktop: navbar dan judul di langit */}
          <div className="relative z-10 hidden md:block md:motion-reduce:absolute md:motion-reduce:inset-x-0 md:motion-reduce:top-0">
            <div className="px-8 pt-6">
              <Navbar />
            </div>
            <div className="muncul mx-auto mt-[3vw] flex max-w-[1040px] flex-col items-center gap-6 px-8 text-center">
              <h1 className="t-display text-teks">
                Pulang dari pesta,
                <br />
                ke rumah sendiri
              </h1>
              <TautanTombol href="/profil" jenis="merek">
                Coba contoh
              </TautanTombol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Panggung({ tema }: { tema: Tema }) {
  const a = ADEGAN[tema];
  const [x0, y0, x1, y1] = a.rute.kotak;
  const [px0, py0, px1, py1] = a.pintu;
  const terang = tema === "terang";
  return (
    <div className={`panggung panggung-ponsel md:panggung-tutup ${a.kelas}`}>
      <Image
        src={a.latar}
        alt={terang ? "Pengantin berjalan dari tenda pesta menuju rumah mereka" : "Pengantin berjalan pulang ke rumah yang jendelanya menyala di malam hari"}
        fill
        sizes="(min-width: 768px) 112vw, 860px"
        preload={terang}
        className="object-cover"
      />
      <div
        data-cahaya={tema}
        aria-hidden
        className="cahaya-pintu absolute opacity-0"
        style={{ left: persenX(px0), top: persenY(py0), width: persenX(px1 - px0), height: persenY(py1 - py0) }}
      />
      <div
        data-pasangan={tema}
        aria-hidden
        className="absolute origin-bottom will-change-transform"
        style={{ left: persenX(x0), top: persenY(y0), width: persenX(x1 - x0), aspectRatio: `${x1 - x0} / ${y1 - y0}` }}
      >
        <span className="bayangan-kaki absolute -bottom-[3%] left-1/2 h-[8%] w-[92%] -translate-x-1/2" />
        <Image src={a.pasangan} alt="" fill sizes="(min-width: 768px) 12vw, 100px" className="object-contain" />
      </div>

      {terang ? (
        <>
          <TitikLabel x={19.7} y={25} className="hidden xl:block">
            <LabelKertas label="Biaya sebenarnya" nilai={rupiahSingkat(RINCIAN_BIAYA.sebenarnya)} />
          </TitikLabel>
          <TitikLabel x={78.8} y={31} className="hidden xl:block">
            <LabelKertas label="Rumah pertama" nilai={`${RINCIAN_BIAYA.bulanSiap} bulan lagi`} />
          </TitikLabel>
        </>
      ) : (
        <>
          <TitikLabel x={13.4} y={29.8} className="hidden xl:block">
            <LabelKertas label="Biaya sebenarnya" nilai={rupiahSingkat(RINCIAN_BIAYA.sebenarnya)} />
          </TitikLabel>
          <TitikLabel x={82.2} y={22.9} className="hidden xl:block">
            <LabelKertas label="Rumah pertama" nilai={`${RINCIAN_BIAYA.bulanSiap} bulan lagi`} />
          </TitikLabel>
        </>
      )}
    </div>
  );
}
