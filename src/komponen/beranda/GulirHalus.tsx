"use client";

import Lenis from "lenis";
import { useEffect } from "react";

let gulir: Lenis | null = null;

/**
 * Gulir halus untuk beranda: tiap putaran roda mouse diluncurkan pelan-pelan, sehingga adegan yang
 * mengikuti gulir ikut bergerak mulus. Layar sentuh tetap memakai gulir bawaan ponsel, dan Lenis
 * mematikan peluncurannya sendiri saat pengguna memilih gerak dikurangi.
 */
export function GulirHalus() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, stopInertiaOnNavigate: true });
    gulir = lenis;
    // Sisa luncuran menimpa gulir bawaan, jadi dihentikan saat keyboard, scrollbar, atau tautan dipakai.
    const hentikan = () => lenis.reset();
    const opsi = { capture: true, passive: true };
    window.addEventListener("keydown", hentikan, opsi);
    window.addEventListener("pointerdown", hentikan, opsi);
    return () => {
      window.removeEventListener("keydown", hentikan, opsi);
      window.removeEventListener("pointerdown", hentikan, opsi);
      lenis.destroy();
      if (gulir === lenis) gulir = null;
    };
  }, []);
  return null;
}

/** Gulir ke posisi `y` (px) dengan peluncuran yang sama, supaya tidak berebut dengan roda mouse. */
export function gulirKe(y: number) {
  if (gulir) gulir.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}
