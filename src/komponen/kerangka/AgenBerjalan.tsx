"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { posisiAgen, type KerjaAgen } from "@/data/langkah-agen";
import { useRencana } from "@/data/rencana";
import { Ilustrasi } from "@/komponen/beranda/bagian";
import { gerakDikurangi } from "@/lib/gerak-layar";
import type { Tema } from "./Pemandangan";

/** `lebar` dalam piksel layar lebar, `rasio` tinggi dibagi lebar gambar aslinya. */
type Pos = { label: string; benda: string; lebar: number; rasio: number };

const POS: Record<"hitung" | "periksa", Pos[]> = {
  hitung: [
    { label: "Hitung pesta dan rumah", benda: "rumah", lebar: 176, rasio: 382 / 640 },
    { label: "Cocokkan syarat kalian", benda: "pasangan-1", lebar: 66, rasio: 351 / 200 },
    { label: "Siapkan pilihan", benda: "tenda", lebar: 138, rasio: 505 / 560 },
  ],
  periksa: [
    { label: "Baca balasan vendor", benda: "kotak-surat", lebar: 48, rasio: 699 / 270 },
    { label: "Hitung ulang rencana", benda: "rumah", lebar: 176, rasio: 382 / 640 },
    { label: "Siapkan hasil", benda: "tumpukan-koin", lebar: 72, rasio: 264 / 200 },
  ],
};

/** Titik tengah tiap pos dan tempat agen berdiri, dalam persen lebar panggung. */
const TENGAH_POS = [100 / 6, 50, 500 / 6];
const TEMPAT_AGEN = [6, 39, 71];
const LAJU = 95; // piksel per detik
const MUNDUR = 30; // piksel saat mondar-mandir

const LETAK_AWAL = -14;
const geser = (x: number) => `translateX(${x}%)`;

const jeda = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Tokoh agen: rumah kecil berkaki yang membawa kertas, warnanya sama dengan logo.
 * Kakinya melangkah selama leluhurnya punya `data-jalan`, dan kertasnya diangkat saat berhenti.
 */
export function TokohAgen({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 132" aria-hidden className={`tokoh-agen overflow-visible ${className}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g className="kaki kaki-belakang">
        <path d="M46 92V120H56" className="stroke-band-2 gelap:stroke-di-atas-aksen" strokeWidth="10" />
      </g>
      <g className="badan">
        <path d="M80 26V9" className="stroke-merek" strokeWidth="5" />
        <circle cx="80" cy="7" r="6" className="sinyal fill-aksen" />
        <path d="M56 13 97 46V88a9 9 0 0 1-9 9H24a9 9 0 0 1-9-9V46Z" className="fill-merek" />
        <path d="M12 57 56 21 100 57" stroke="rgb(var(--bayangan) / 0.28)" strokeWidth="11" />
        <path d="M10 51 56 14 102 51" className="stroke-aksen" strokeWidth="11" />
        <rect x="38" y="52" width="54" height="31" rx="10" className="fill-band" />
        <g className="mata fill-aksen">
          <ellipse cx="58" cy="67.5" rx="4.5" ry="6.5" />
          <ellipse cx="78" cy="67.5" rx="4.5" ry="6.5" />
        </g>
      </g>
      <g className="kaki kaki-depan">
        <path d="M66 92V120H76" className="stroke-band-2 gelap:stroke-di-atas-aksen" strokeWidth="10" />
      </g>
      <g className="lengan">
        <g className="kertas">
          <rect x="26" y="98" width="25" height="31" rx="2.5" className="fill-di-atas-band stroke-band-2" strokeWidth="1.5" />
          <path d="M31 107H46M31 114H46M31 121H40" className="stroke-band" strokeWidth="2.5" />
        </g>
        <path d="M30 80V103" className="stroke-band-2 gelap:stroke-di-atas-aksen" strokeWidth="9" />
      </g>
    </svg>
  );
}

/** Versi kecil untuk percakapan, panel, dan tombol: agen melangkah di atas jalan yang bergerak. */
export function AgenKecil({ className = "w-11" }: { className?: string }) {
  return (
    <span aria-hidden data-jalan className={`relative inline-flex shrink-0 flex-col overflow-hidden pt-1 ${className}`}>
      <TokohAgen className="w-full px-1" />
      <span className="jalan-bergerak h-[3px] w-full" />
    </span>
  );
}

/** Panggung kertas dengan agen di atasnya. Tanpa `pos`, agen bolak-balik dari kotak surat ke rumah. */
function Panggung({ tema, pos, aktif = 0 }: { tema: Tema; pos?: Pos[]; aktif?: number }) {
  const panggung = useRef<HTMLDivElement>(null);
  const tokoh = useRef<HTMLDivElement>(null);
  const jalur = useRef<HTMLDivElement>(null);
  /** Letak agen dalam persen lebar panggung. */
  const letak = useRef(LETAK_AWAL);
  const berpos = pos !== undefined;

  useEffect(() => {
    const taruh = (x: number) => {
      letak.current = x;
      if (jalur.current) jalur.current.style.transform = geser(x);
    };
    if (gerakDikurangi()) return taruh(berpos ? TEMPAT_AGEN[aktif] : 45);
    let lanjut = true;
    let berhenti: (() => void) | undefined;
    const persen = (px: number) => (px / (panggung.current?.clientWidth || 800)) * 100;

    async function jalanKe(tujuan: number, paling = Infinity) {
      const asal = letak.current;
      const jarak = tujuan - asal;
      const t = tokoh.current;
      const j = jalur.current;
      if (!lanjut || !t || !j || Math.abs(jarak) < 0.2) return;
      t.dataset.jalan = "";
      t.style.setProperty("--arah", jarak > 0 ? "1" : "-1");
      const lama = Math.min(paling, Math.abs(jarak) / persen(LAJU)) * 1000;
      const gerak = j.animate([{ transform: geser(asal) }, { transform: geser(tujuan) }], { duration: lama, fill: "forwards" });
      // pos berikutnya bisa datang di tengah jalan, jadi agen melanjutkan dari letaknya saat itu
      berhenti = () => {
        taruh(asal + jarak * Math.min(1, Number(gerak.currentTime ?? 0) / lama));
        gerak.cancel();
      };
      await gerak.finished.catch(() => undefined);
      if (!lanjut) return;
      berhenti = undefined;
      taruh(tujuan);
      gerak.cancel();
      delete t.dataset.jalan;
    }

    async function mulai() {
      if (!berpos) {
        while (lanjut) {
          await jalanKe(66);
          await jeda(700);
          await jalanKe(21);
          await jeda(700);
        }
        return;
      }
      const tempat = TEMPAT_AGEN[aktif];
      await jalanKe(tempat, 1.8);
      while (lanjut) {
        await jeda(1700);
        await jalanKe(tempat - persen(MUNDUR));
        await jalanKe(tempat);
      }
    }
    void mulai();
    return () => {
      lanjut = false;
      berhenti?.();
    };
  }, [aktif, berpos]);

  return (
    <div ref={panggung} aria-hidden className="relative h-[178px] overflow-hidden rounded-kontrol md:h-[232px]" style={{ background: `var(--langit-${tema})` }}>
      <svg viewBox="0 0 1200 232" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 138C160 96 300 104 450 132S760 150 900 112S1110 92 1200 118V232H0Z" style={{ fill: "var(--bukit-jauh)" }} />
        <path d="M0 172C240 158 420 164 640 168S1010 158 1200 168V232H0Z" style={{ fill: "var(--rumput)" }} />
        <path d="M0 197C260 192 520 199 760 195S1060 192 1200 197V232H0Z" style={{ fill: "var(--jalan)" }} />
      </svg>
      {berpos ? (
        pos.map((p, i) => <BendaPos key={p.label} pos={p} tengah={TENGAH_POS[i]} geser aktif={i === aktif} urutan={i} />)
      ) : (
        <>
          <BendaPos pos={{ label: "", benda: "kotak-surat", lebar: 48, rasio: 699 / 270 }} tengah={16} aktif urutan={0} />
          <BendaPos pos={{ label: "", benda: "pohon", lebar: 118, rasio: 471 / 460 }} tengah={50} aktif urutan={1} />
          <BendaPos pos={{ label: "", benda: "rumah", lebar: 176, rasio: 382 / 640 }} tengah={86} aktif urutan={2} />
        </>
      )}
      <div ref={jalur} className="absolute inset-0" style={{ transform: geser(LETAK_AWAL) }}>
        <div ref={tokoh} className="absolute bottom-[14px] left-[-4%] w-[46px] md:bottom-[17px] md:left-0 md:w-[78px]">
          <span className="bayangan-kaki absolute -bottom-[3px] left-[8%] h-[9px] w-[84%]" />
          <div className="arah-agen">
            <TokohAgen className="relative w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** `geser` memindahkan benda sedikit ke kanan, supaya agen punya tempat berdiri di sebelahnya. */
function BendaPos({ pos, tengah, geser = false, aktif, urutan }: { pos: Pos; tengah: number; geser?: boolean; aktif: boolean; urutan: number }) {
  return (
    <div
      className={`absolute bottom-[38px] w-[calc(var(--lebar-benda)*0.5)] -translate-x-1/2 md:bottom-[44px] md:w-(--lebar-benda) ${geser ? "ml-[6%] md:ml-[3.5%]" : ""}`}
      style={{ left: `${tengah}%`, "--lebar-benda": `${pos.lebar}px`, aspectRatio: `1 / ${pos.rasio}` } as CSSProperties}
    >
      <div className="benda-tumbuh absolute inset-0" style={{ "--tunda": `${120 + urutan * 90}ms` } as CSSProperties}>
        <span className="bayangan-kaki absolute -bottom-[4px] left-[2%] h-[10px] w-[96%]" />
        <div className={`absolute inset-0 origin-bottom transition-transform duration-500 ${aktif ? "" : "scale-[0.86]"}`}>
          <Ilustrasi nama={`elemen/${pos.benda}`} alt="" sizes={`(max-width: 767px) ${pos.lebar / 2}px, ${pos.lebar}px`} className="object-contain object-bottom" />
        </div>
      </div>
    </div>
  );
}

/** Ditampilkan selama agen bekerja. Pos dan kalimatnya mengikuti kabar langsung dari backend. */
export function AgenBekerja({ kerja, tema }: { kerja: "hitung" | "periksa"; tema: Tema }) {
  const { kalimat, pos: aktif } = useKabarAgen(kerja);
  const pos = POS[kerja];
  return (
    <section className="flex flex-col gap-4 rounded-kartu border border-garis bg-permukaan p-[18px] shadow-kertas md:gap-5 md:p-7">
      <p role="status" className="min-h-[2.45em] text-[1.375rem] leading-[1.22] font-bold tracking-[-0.02em] md:min-h-0 md:text-[1.75rem]">
        <span key={kalimat} className="muncul block">
          {kalimat}
        </span>
      </p>
      <Panggung tema={tema} pos={pos} aktif={aktif} />
      <ol className="grid grid-cols-3 gap-2">
        {pos.map((p, i) => {
          const lewat = i < aktif;
          const kini = i === aktif;
          return (
            <li key={p.label} aria-current={kini ? "step" : undefined} className="flex flex-col items-center gap-2 text-center">
              <span
                className={`inline-flex size-7 items-center justify-center rounded-full t-kecil font-semibold tabular-nums transition-colors duration-300 ${
                  lewat ? "bg-aman text-permukaan" : kini ? "bg-aksen text-di-atas-aksen" : "bg-permukaan-2 text-teks-redup"
                }`}
              >
                {lewat ? <Check className="letup size-4" strokeWidth={3} aria-label="Selesai" /> : i + 1}
              </span>
              <span className={`t-kecil ${kini ? "font-semibold text-teks" : "text-teks-redup"}`}>{p.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Dipakai selama rencana dibuka dari server. */
export function MembukaRencana({ tema }: { tema: Tema }) {
  return (
    <section className="layar-tunggu flex flex-col gap-4 rounded-kartu border border-garis bg-permukaan p-[18px] shadow-kertas md:gap-5 md:p-7">
      <p role="status" className="t-h2">
        Agen mengambil rencana kalian
      </p>
      <Panggung tema={tema} />
    </section>
  );
}

/** Kabar agen untuk pekerjaan yang sedang ditunggu. Kabar dari pekerjaan sebelumnya tidak ikut terbaca. */
export function useKabarAgen(kerja: KerjaAgen) {
  const { acaraLive, sibuk } = useRencana();
  return posisiAgen(kerja, sibuk === "agen" ? acaraLive : []);
}
