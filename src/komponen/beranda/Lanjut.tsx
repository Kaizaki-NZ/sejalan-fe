"use client";

import { useEffect } from "react";
import { ID_TAHAN, KUNCI_GULIR, SIAPKAN, sedangLanjut } from "@/komponen/kerangka/skrip-awal";

/** Batas menunggu (ms sejak halaman dibuka). Lebih dari ini halaman ditampilkan seadanya. */
const BATAS = 1200;

const jeda = (ms: number) => new Promise<void>((lanjut) => setTimeout(lanjut, ms));

function terlihat(el: Element) {
  const k = el.getBoundingClientRect();
  return k.width > 0 && k.bottom > 0 && k.top < window.innerHeight && k.right > 0 && k.left < window.innerWidth;
}

/** Selama tampilan ditahan, browser tidak memulai gambar `lazy` dan tidak menjalankan `decode()`. */
async function gambarSiap(g: HTMLImageElement) {
  g.decoding = "sync";
  g.loading = "eager";
  if (!g.complete) await new Promise((lanjut) => ["load", "error"].forEach((j) => g.addEventListener(j, lanjut, { once: true })));
}

/** Menunggu posisi gulir kembali, menaruh semua adegan di posisinya, lalu menunggu huruf dan gambar yang terlihat. */
async function semuaDiTempat() {
  const tujuan = Number(sessionStorage.getItem(KUNCI_GULIR));
  // memakai jam biasa, karena requestAnimationFrame ikut berhenti selama tampilan ditahan
  while (Math.abs(window.scrollY - tujuan) > 2 && performance.now() < BATAS) await jeda(8);
  window.dispatchEvent(new Event(SIAPKAN));
  await Promise.all([document.fonts.ready, jeda(20), ...Array.from(document.images).filter(terlihat).map(gambarSiap)]);
}

/**
 * Menampilkan beranda sekaligus setelah dimuat ulang dalam keadaan tergulir (`data-lanjut`).
 * `skrip-awal.ts` menahan tampilan lama di layar, lalu berkas ini melepasnya setelah adegan, gambar, dan navbar
 * di posisinya, supaya pergantiannya tidak terlihat. Browser yang tidak bisa menahan tampilan
 * mendapat halaman yang muncul perlahan.
 */
export function Lanjut() {
  useEffect(() => {
    if (!sedangLanjut()) return;
    let batal = false;
    const tampilkan = () => {
      if (batal || !sedangLanjut()) return;
      // isi yang sudah masuk layar tidak perlu muncul lagi
      document.querySelectorAll("[data-muncul]").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.setAttribute("data-langsung", "");
      });
      const tahan = document.getElementById(ID_TAHAN) as HTMLLinkElement | null;
      const ditahan = Boolean(tahan && !tahan.sheet && tahan.blocking?.supports("render"));
      document.documentElement.dataset.siap = "";
      tahan?.remove();
      if (!ditahan) document.body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    };
    Promise.race([semuaDiTempat(), jeda(Math.max(0, BATAS - performance.now()))]).then(tampilkan, tampilkan);
    return () => {
      batal = true;
    };
  }, []);
  return null;
}
