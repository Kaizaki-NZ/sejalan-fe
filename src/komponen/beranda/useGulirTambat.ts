"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";
import { KUERI_DIAM, SIAPKAN } from "@/komponen/kerangka/skrip-awal";

/**
 * Hitung kemajuan gulir (0..1) sebuah jalur tinggi yang berisi satu bingkai sticky,
 * lalu panggil `terapkan` paling banyak sekali per frame.
 * Saat beranda tampil diam (gerak dikurangi atau layar sangat pendek), `terapkan` hanya dipanggil dengan `nilaiDiam`.
 */
export function useGulirTambat(
  jalur: RefObject<HTMLElement | null>,
  bingkai: RefObject<HTMLElement | null>,
  terapkan: (kemajuan: number) => void,
  nilaiDiam: number,
) {
  const panggil = useEffectEvent(terapkan);

  useEffect(() => {
    const elJalur = jalur.current;
    const elBingkai = bingkai.current;
    if (!elJalur || !elBingkai) return;
    const diam = window.matchMedia(KUERI_DIAM);
    let frame = 0;

    const hitung = () => {
      frame = 0;
      if (diam.matches) {
        panggil(nilaiDiam);
        return;
      }
      const kotak = elJalur.getBoundingClientRect();
      const jarak = kotak.height - elBingkai.offsetHeight;
      panggil(jarak > 0 ? Math.min(1, Math.max(0, -kotak.top / jarak)) : nilaiDiam);
    };
    const minta = () => {
      if (!frame) frame = requestAnimationFrame(hitung);
    };

    hitung();
    window.addEventListener("scroll", minta, { passive: true });
    window.addEventListener("resize", minta);
    window.addEventListener(SIAPKAN, hitung);
    diam.addEventListener("change", minta);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", minta);
      window.removeEventListener("resize", minta);
      window.removeEventListener(SIAPKAN, hitung);
      diam.removeEventListener("change", minta);
    };
  }, [jalur, bingkai, nilaiDiam]);
}
