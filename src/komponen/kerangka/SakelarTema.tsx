"use client";

import { Moon, Sun } from "lucide-react";

export const SKRIP_TEMA = `(function(){try{var t=localStorage.getItem("tema");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

function ganti() {
  const html = document.documentElement;
  const baru = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", baru);
  try {
    localStorage.setItem("tema", baru);
  } catch {}
}

/** Posisi knob dibaca dari atribut html lewat CSS, jadi tidak ada beda antara server dan browser. */
export function SakelarTema() {
  const segmen = "inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300";
  return (
    <button
      type="button"
      onClick={ganti}
      aria-label="Ganti tema terang atau gelap"
      className="inline-flex h-11 items-center gap-0 rounded-full bg-permukaan-2 p-1"
    >
      <span className={`${segmen} bg-aksen text-di-atas-aksen gelap:bg-transparent gelap:text-teks-redup`}>
        <Sun className="size-[18px]" aria-hidden />
      </span>
      <span className={`${segmen} text-teks-redup gelap:bg-aksen gelap:text-di-atas-aksen`}>
        <Moon className="size-[18px]" aria-hidden />
      </span>
    </button>
  );
}
