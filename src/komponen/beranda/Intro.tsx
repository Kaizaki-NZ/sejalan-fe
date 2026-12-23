"use client";

import { useEffect } from "react";

/*
 * Gerak intro murni CSS di `globals.css`, dimulai oleh `skrip-awal.ts`, dan hanya berlaku selama
 * <html> punya atribut `data-intro`. Berkas ini mengatur kapan intro berakhir.
 */

/** Lama intro sampai semua lapisan di tempatnya, dan saat judul boleh mulai muncul (ms sejak halaman dibuka). */
const LAMA = 2700;
const SAAT_JUDUL = 1800;
const SAAT_CADANGAN = 3900;
const SELESAI = "intro-selesai";

const sejakMulai = () => performance.now() - Number(document.documentElement.dataset.intro);

/** Benar bila JavaScript baru siap setelah CSS cadangan menampilkan judul akhir. Judul itu dibiarkan saja. */
export const judulSudahTampil = () => Boolean(document.documentElement.dataset.intro) && sejakMulai() > SAAT_CADANGAN;

/** Selesai saat judul boleh muncul: langsung bila tidak ada intro, atau saat intro dilewati. */
export function tungguIntro() {
  if (!document.documentElement.dataset.intro) return Promise.resolve();
  return new Promise<void>((lanjut) => {
    setTimeout(lanjut, Math.max(0, SAAT_JUDUL - sejakMulai()));
    window.addEventListener(SELESAI, () => lanjut(), { once: true });
  });
}

/** Mengakhiri intro tepat waktu, atau mempercepatnya saat pengunjung menggulir, menekan tombol, atau mengetuk. */
export function Intro() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.dataset.intro) return;
    const isyarat = ["wheel", "touchmove", "pointerdown", "keydown", "scroll"] as const;
    let jam = 0;

    const akhiri = () => {
      delete html.dataset.intro;
      window.dispatchEvent(new Event(SELESAI));
      lepas();
    };
    const percepat = () => {
      isyarat.forEach((i) => window.removeEventListener(i, percepat));
      clearTimeout(jam);
      for (const a of document.getAnimations()) {
        if (a instanceof CSSAnimation && a.animationName.startsWith("intro-")) a.updatePlaybackRate(5);
      }
      jam = window.setTimeout(akhiri, Math.max(0, LAMA - sejakMulai()) / 5);
    };
    const lepas = () => {
      clearTimeout(jam);
      isyarat.forEach((i) => window.removeEventListener(i, percepat));
    };

    jam = window.setTimeout(akhiri, Math.max(0, LAMA - sejakMulai()));
    isyarat.forEach((i) => window.addEventListener(i, percepat, { passive: true }));
    return lepas;
  }, []);
  return null;
}
