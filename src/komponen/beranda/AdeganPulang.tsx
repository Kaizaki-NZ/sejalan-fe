"use client";

import { useCallback, useRef, type CSSProperties } from "react";
import { Ilustrasi, LabelKertas, TitikLabel } from "@/komponen/beranda/bagian";
import { JudulBerubah } from "@/komponen/beranda/JudulBerubah";
import { LEBAR_GAMBAR, RUTE_PULANG, TINGGI_GAMBAR, keCqw, posePasangan } from "@/komponen/beranda/gerak";
import { useGulirTambat } from "@/komponen/beranda/useGulirTambat";
import { RuangNavbar } from "@/komponen/kerangka/Navbar";
import { SakelarTema } from "@/komponen/kerangka/SakelarTema";
import { LogoTanda } from "@/komponen/ui/Logo";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { NAMA_PRODUK } from "@/konfigurasi";
import { PILIHAN_PESTA, RINCIAN_BIAYA } from "@/data/contoh";
import { rupiahSingkat } from "@/lib/format";

const persenX = (n: number) => `${(n * 100) / LEBAR_GAMBAR}%`;
const persenY = (n: number) => `${(n * 100) / TINGGI_GAMBAR}%`;

/** Kotak cahaya pintu rumah di gambar asli: x0, y0, x1, y1. */
const PINTU = [1164, 500, 1263, 648] as const;

/** Judul dibuka dengan pertanyaan, lalu hurufnya berubah menjadi jawabannya. */
const TANYA = ["Biaya nikah", "terus bertambah?"] as const;
const JUDUL = ["Sepakati biaya nikah", "sebelum membayar"] as const;
const PENGANTAR = "Hitung biaya pesta, temukan biaya vendor yang tersembunyi, dan pilih target rumah kalian.";

/** Adegan dipecah menjadi empat lapisan kertas dari belakang ke depan, supaya intro bisa menyusunnya. */
const LAPISAN = [1, 2, 3, 4];

const UKURAN_PASANGAN = "(min-width: 768px) 12vw, 100px";

/** Adegan pembuka: saat digulir, pasangan berjalan pulang dari tenda pesta. */
export function AdeganPulang() {
  const jalur = useRef<HTMLDivElement>(null);
  const bingkai = useRef<HTMLDivElement>(null);

  const terapkan = useCallback((p: number) => {
    const akar = jalur.current;
    if (!akar) return;
    const pose = posePasangan(RUTE_PULANG, p);
    akar.querySelectorAll<HTMLElement>("[data-pasangan]").forEach((el) => {
      el.style.transform = `translate(${keCqw(pose.dx)}cqw, ${keCqw(pose.dy)}cqw) rotate(${pose.putar}deg) scale(${pose.skala})`;
      el.style.opacity = String(pose.tampak);
      el.dataset.kaki = pose.melangkah ? "langkah" : "rapat";
    });
    akar.querySelectorAll<HTMLElement>("[data-cahaya]").forEach((el) => {
      el.style.opacity = String(pose.cahaya * 0.6);
    });
  }, []);

  useGulirTambat(jalur, bingkai, terapkan, 0);

  return (
    <section data-navbar-menyatu className="relative z-0 bg-adegan-langit">
      <div ref={jalur} className="relative h-[260svh] md:h-[280svh] motion-reduce:h-auto md:motion-reduce:h-auto">
        <div ref={bingkai} className="sticky top-0 flex h-svh flex-col overflow-hidden pb-[84px] md:block md:pb-0 motion-reduce:static motion-reduce:h-auto motion-reduce:pb-0">
          {/* ponsel: judul di atas, adegan di ruang yang tersisa */}
          <div className="flex flex-col gap-5 px-5 pt-6 pb-2 md:hidden">
            <div className="flex items-center justify-between">
              <span className="intro-logo inline-flex items-center gap-2.5 [--besar:2.2] [--geser-tanda:45px] [--x:20px] [--y:46px]">
                <LogoTanda className="intro-tanda size-9" />
                <span className="intro-nama t-h3">{NAMA_PRODUK}</span>
              </span>
              <span className="intro-susul inline-flex">
                <SakelarTema />
              </span>
            </div>
            <div>
              <JudulBerubah awal={TANYA} akhir={JUDUL} kelasBaris="hidden" className="t-display text-teks" />
              <p className="intro-susul mt-3 text-teks-redup [--tunda:2s]">{PENGANTAR}</p>
            </div>
            <div className="intro-susul [--tunda:2.1s]">
              <TombolPembuka />
            </div>
          </div>

          <div className="bingkai-adegan relative min-h-0 flex-1 overflow-hidden md:absolute md:inset-0 motion-reduce:h-[440px] motion-reduce:flex-none md:motion-reduce:relative md:motion-reduce:inset-auto md:motion-reduce:aspect-[1536/864] md:motion-reduce:h-auto md:motion-reduce:min-h-[600px]">
            <Panggung />
          </div>

          {/* desktop: judul di langit, di bawah navbar */}
          <div className="relative z-10 hidden md:block md:motion-reduce:absolute md:motion-reduce:inset-x-0 md:motion-reduce:top-0">
            <div className="px-8 pt-6">
              <RuangNavbar />
            </div>
            <div className="mx-auto mt-[3vw] flex max-w-[1040px] flex-col items-center gap-6 px-8 text-center pendek:mt-2 pendek:max-w-none pendek:gap-3">
              <JudulBerubah awal={TANYA} akhir={JUDUL} kelasBaris="pendek:hidden" className="t-display w-full text-teks pendek:text-[min(3.7vw,7.4svh)]" />
              <p className="intro-susul t-lead max-w-[36rem] text-teks [--tunda:2s] pendek:max-w-[34rem]">{PENGANTAR}</p>
              <div className="intro-susul [--tunda:2.1s]">
                <TombolPembuka />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TombolPembuka() {
  return (
    <div className="flex flex-wrap gap-2.5 md:gap-3">
      <TautanTombol href="/profil" jenis="merek">
        Coba contoh
      </TautanTombol>
      <TautanTombol href="/rumah" jenis="garis">
        Katalog rumah
      </TautanTombol>
    </div>
  );
}

function Panggung() {
  const [x0, y0, x1, y1] = RUTE_PULANG.kotak;
  const [px0, py0, px1, py1] = PINTU;
  return (
    // titik fokus dan batas tinggi panggung ponsel dipilih supaya jalur sampai pintu selalu terlihat
    <div className="panggung panggung-ponsel [--fokus:0.9] [--tinggi-maks:480px] md:panggung-tutup md:[--fokus:0.75]">
      {LAPISAN.map((n, i) => (
        <div key={n} className="intro-lapis absolute inset-0" style={{ "--i": i } as CSSProperties}>
          <Ilustrasi nama={`pulang-${n}`} alt={i ? "" : "Pengantin berjalan pulang dari tenda pesta"} sizes="(min-width: 768px) 112vw, 860px" preload className="object-cover" />
        </div>
      ))}
      <div
        data-cahaya
        aria-hidden
        className="cahaya-pintu absolute opacity-0"
        style={{ left: persenX(px0), top: persenY(py0), width: persenX(px1 - px0), height: persenY(py1 - py0) }}
      />
      <div className="intro-susul pointer-events-none absolute inset-0 [--tunda:1.7s]">
        <div
          data-pasangan
          data-kaki="langkah"
          aria-hidden
          className="group/kaki absolute origin-bottom will-change-transform"
          style={{ left: persenX(x0), top: persenY(y0), width: persenX(x1 - x0), aspectRatio: `${x1 - x0} / ${y1 - y0}` }}
        >
          <span className="bayangan-kaki absolute -bottom-[3%] left-1/2 h-[8%] w-[92%] -translate-x-1/2" />
          <span className="absolute inset-0 group-data-[kaki=rapat]/kaki:invisible">
            <Ilustrasi nama="pasangan-1" alt="" sizes={UKURAN_PASANGAN} className="object-contain" />
          </span>
          <span className="invisible absolute inset-0 group-data-[kaki=rapat]/kaki:visible">
            <Ilustrasi nama="pasangan-2" alt="" sizes={UKURAN_PASANGAN} className="object-contain" />
          </span>
        </div>
      </div>

      {/* di layar pendek label tenda turun ke atap supaya tidak menyentuh judul */}
      {[
        { y: 36.2, tampil: "xl:motion-safe:block pendek:hidden" },
        { y: 46, tampil: "xl:pendek:motion-safe:block" },
      ].map((l) => (
        <TitikLabel key={l.y} x={21.6} y={l.y} className={`hidden ${l.tampil}`}>
          <div className="intro-susul [--tunda:1.9s]">
            <LabelKertas label="Biaya sebenarnya" nilai={rupiahSingkat(RINCIAN_BIAYA.sebenarnya)} kecil />
          </div>
        </TitikLabel>
      ))}
      <TitikLabel x={79} y={45} className="hidden xl:block xl:motion-reduce:hidden">
        <div className="intro-susul [--tunda:2s]">
          <LabelKertas label="Sisa dana setelah pesta" nilai={rupiahSingkat(PILIHAN_PESTA[0].sisa)} kecil />
        </div>
      </TitikLabel>
    </div>
  );
}
