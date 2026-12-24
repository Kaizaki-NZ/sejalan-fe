"use client";

import { useLayoutEffect, useRef } from "react";
import { KUERI_DIAM } from "@/komponen/kerangka/skrip-awal";
import { judulSudahTampil, tungguIntro } from "./Intro";
import { pasangkanHuruf } from "./huruf";

type Huruf = { huruf: string; x: number; y: number; tinggi: number };

const HALUS = "cubic-bezier(0.22, 1, 0.36, 1)";
const GESER = "cubic-bezier(0.65, 0, 0.2, 1)";
const jeda = (ms: number) => new Promise<void>((lanjut) => setTimeout(lanjut, ms));

/** Letak tiap huruf yang terlihat, dihitung dari sudut kiri atas judul. */
function ukurHuruf(teks: Element, asal: DOMRect): Huruf[] {
  const hasil: Huruf[] = [];
  const jalan = document.createTreeWalker(teks, NodeFilter.SHOW_TEXT);
  const rentang = document.createRange();
  for (let simpul = jalan.nextNode(); simpul; simpul = jalan.nextNode()) {
    const isi = simpul.textContent ?? "";
    for (let i = 0; i < isi.length; i++) {
      if (!isi[i].trim()) continue;
      rentang.setStart(simpul, i);
      rentang.setEnd(simpul, i + 1);
      const k = rentang.getBoundingClientRect();
      hasil.push({ huruf: isi[i], x: k.left - asal.left, y: k.top - asal.top, tinggi: k.height });
    }
  }
  return hasil;
}

function buatSpan(h: Huruf) {
  const span = document.createElement("span");
  span.textContent = h.huruf;
  span.style.cssText = `position:absolute;display:block;left:${h.x}px;top:${h.y}px;line-height:${h.tinggi}px;will-change:transform,opacity`;
  return span;
}

/**
 * Judul yang dibuka dengan kalimat `awal`, lalu hurufnya berpindah menjadi kalimat `akhir`.
 * Huruf yang ada di kedua kalimat bergeser ke tempat barunya, sisanya memudar atau muncul.
 * Pembaca layar dan mesin pencari selalu mendapat kalimat akhir.
 */
export function JudulBerubah({
  awal,
  akhir,
  kelasBaris = "",
  className = "",
}: {
  awal: readonly [string, string];
  akhir: readonly [string, string];
  kelasBaris?: string;
  className?: string;
}) {
  const judul = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = judul.current;
    const teksAwal = el?.querySelector("[data-teks=awal]");
    const teksAkhir = el?.querySelector("[data-teks=akhir]");
    const lapis = el?.querySelector("[data-teks=gerak]");
    // judul versi ponsel dan desktop ada di halaman yang sama, dan hanya yang terlihat yang bergerak
    if (!el || !teksAwal || !teksAkhir || !lapis || !el.getClientRects().length) return;
    if (judulSudahTampil() || window.matchMedia(KUERI_DIAM).matches) return;

    let batal = false;
    const animasi: Animation[] = [];
    const selesai = () => {
      batal = true;
      window.removeEventListener("resize", selesai);
      animasi.forEach((a) => a.cancel());
      lapis.replaceChildren();
      delete el.dataset.berubah;
    };
    const gerakkan = (span: HTMLElement, bingkai: Keyframe[], opsi: KeyframeAnimationOptions) => {
      const a = span.animate(bingkai, opsi);
      animasi.push(a);
      return a.finished;
    };

    async function mainkan() {
      if (!el || !teksAwal || !teksAkhir || !lapis) return;
      await Promise.all([Promise.race([document.fonts.ready, jeda(1500)]), tungguIntro()]);
      if (batal) return;

      const asal = el.getBoundingClientRect();
      const dari = ukurHuruf(teksAwal, asal);
      const ke = ukurHuruf(teksAkhir, asal);
      const pasangan = new Map(pasangkanHuruf(dari.map((h) => h.huruf).join(""), ke.map((h) => h.huruf).join("")));
      const terpakai = new Set(pasangan.values());
      // huruf yang bersambung bergeser bersama, supaya kata tidak berdempet di tengah jalan
      const kelompok = new Map<number, number>();
      let nomor = -1;
      for (const [i, j] of pasangan) {
        if (pasangan.get(i - 1) !== j - 1) nomor++;
        kelompok.set(i, nomor);
      }

      const spanAwal = dari.map(buatSpan);
      const spanBaru = ke.flatMap((h, i) => (terpakai.has(i) ? [] : [{ i, span: buatSpan(h) }]));
      lapis.append(...spanAwal, ...spanBaru.map((s) => s.span));
      spanAwal.forEach((span, i) =>
        gerakkan(
          span,
          [
            { opacity: 0, transform: "translateY(0.35em)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 420, delay: i * 16, easing: HALUS, fill: "backwards" },
        ),
      );

      const mulai = 420 + dari.length * 16 + 650;
      const tunggu = [
        ...spanAwal.map((span, i) => {
          const j = pasangan.get(i);
          if (j === undefined) {
            return gerakkan(
              span,
              [
                { opacity: 1, transform: "none" },
                { opacity: 0, transform: "translateY(-0.16em)" },
              ],
              { duration: 260, delay: mulai + i * 7, easing: "ease-in", fill: "forwards" },
            );
          }
          return gerakkan(span, [{ transform: "none" }, { transform: `translate(${ke[j].x - dari[i].x}px, ${ke[j].y - dari[i].y}px)` }], {
            duration: 760,
            delay: mulai + 60 + (kelompok.get(i) ?? 0) * 45,
            easing: GESER,
            fill: "forwards",
          });
        }),
        ...spanBaru.map(({ i, span }) =>
          gerakkan(
            span,
            [
              { opacity: 0, transform: "translateY(0.16em)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 460, delay: mulai + 420 + i * 12, easing: HALUS, fill: "both" },
          ),
        ),
      ];
      await Promise.all(tunggu);
      if (!batal) selesai();
    }

    el.dataset.berubah = "";
    window.addEventListener("resize", selesai);
    // animasi yang dibatalkan menolak janjinya, dan itu memang akhir yang benar
    mainkan().catch(() => undefined);
    return selesai;
  }, []);

  const isi = ([a, b]: readonly [string, string]) => (
    <>
      {a} <br className={kelasBaris} />
      {b}
    </>
  );
  return (
    <h1 ref={judul} className={`relative ${className}`}>
      <span data-teks="akhir" className="block">
        {isi(akhir)}
      </span>
      <span data-teks="awal" aria-hidden className="invisible absolute inset-x-0 top-0 block">
        {isi(awal)}
      </span>
      <span data-teks="gerak" aria-hidden className="pointer-events-none absolute inset-0 block" />
    </h1>
  );
}
