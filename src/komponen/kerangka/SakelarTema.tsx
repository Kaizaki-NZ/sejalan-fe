"use client";

import { Moon, Sun } from "lucide-react";
import { pasangTema } from "./skrip-awal";

/** Gambar versi tema tujuan yang akan terlihat di layar. Diunduh dulu supaya tidak muncul terlambat. */
function siapkanGambar(tema: "dark" | "light") {
  const gambar = [...document.querySelectorAll<HTMLImageElement>(tema === "dark" ? "img.hanya-gelap" : "img.hanya-terang")].filter((g) => {
    const kotak = g.parentElement?.getBoundingClientRect();
    return kotak && kotak.width > 0 && kotak.bottom > 0 && kotak.top < window.innerHeight;
  });
  const unduh = gambar.map((g) => {
    g.loading = "eager";
    return g.decode().catch(() => undefined);
  });
  return Promise.race([Promise.all(unduh), new Promise((lanjut) => setTimeout(lanjut, 400))]);
}

async function ganti() {
  const html = document.documentElement;
  const baru = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  const pasang = () => pasangTema(baru);
  try {
    localStorage.setItem("tema", baru);
  } catch {}
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return pasang();
  await siapkanGambar(baru);
  // seluruh halaman, termasuk navbar, memudar ke warna baru sekaligus
  html.dataset.gantiTema = "";
  const transisi = document.startViewTransition(pasang);
  await transisi.finished.catch(() => undefined);
  delete html.dataset.gantiTema;
}

/** Posisi knob dibaca dari atribut html lewat CSS, jadi tidak ada beda antara server dan browser. */
export function SakelarTema() {
  const segmen = "relative inline-flex size-9 items-center justify-center transition-colors duration-300";
  return (
    <button
      type="button"
      onClick={() => void ganti()}
      aria-label="Ganti tema terang atau gelap"
      className="relative inline-flex h-11 items-center gap-0 rounded-full bg-permukaan-2 p-1"
    >
      <span aria-hidden className="absolute top-1 left-1 size-9 rounded-full bg-aksen transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] gelap:translate-x-9" />
      <span className={`${segmen} text-di-atas-aksen gelap:text-teks-redup`}>
        <Sun className="size-[18px]" aria-hidden />
      </span>
      <span className={`${segmen} text-teks-redup gelap:text-di-atas-aksen`}>
        <Moon className="size-[18px]" aria-hidden />
      </span>
    </button>
  );
}
