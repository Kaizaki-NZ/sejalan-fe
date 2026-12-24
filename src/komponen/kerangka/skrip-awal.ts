/**
 * Skrip kecil di <head> yang jalan sebelum halaman digambar.
 * Berada di berkas tanpa "use client" supaya nilainya berupa teks saat dibaca layout di server.
 */

export type NamaTema = "light" | "dark";

/** Warna bilah browser di ponsel. Nilainya sama dengan token `--kertas` di `globals.css`. */
export const WARNA_BILAH: Record<NamaTema, string> = { light: "#f8f1ea", dark: "#191512" };

/** Kapan beranda tampil diam. Nilainya sama dengan varian `diam` di `globals.css`. */
export const KUERI_DIAM = "(prefers-reduced-motion: reduce), (max-height: 30rem)";

/**
 * Memasang tema: pilihan yang tersimpan, atau tema perangkat bila pengguna belum pernah memilih.
 * Selama belum memilih, situs ikut berganti saat tema perangkat berganti.
 * Warna bilah browser dipasang di sini, bukan lewat `viewport` Next.js, supaya selalu sama dengan tema situs.
 */
const TEMA = `(function(){var h=document.documentElement,w=${JSON.stringify(WARNA_BILAH)},q=matchMedia("(prefers-color-scheme: dark)"),m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m);function s(){try{var t=localStorage.getItem("tema");return t==="dark"||t==="light"?t:null}catch(e){return null}}function p(t){h.setAttribute("data-theme",t);m.content=w[t]}p(s()||(q.matches?"dark":"light"));q.addEventListener("change",function(){if(!s())p(q.matches?"dark":"light")})})();`;

/** Tempat menyimpan posisi gulir beranda (px) sebelum halaman ditutup. */
export const KUNCI_GULIR = "gulir-beranda";

/** Tautan ke `/tahan.css` yang menahan tampilan lama selama belum selesai dimuat. */
export const ID_TAHAN = "tahan-tampilan";

/** Peristiwa di `window` yang meminta adegan dan navbar langsung menyesuaikan diri dengan posisi gulir. */
export const SIAPKAN = "siapkan-tampilan";

/** Lama paling lama (ms) beranda disembunyikan bila JavaScript terlambat atau gagal dimuat. */
const CADANGAN_SIAP = 1500;

/**
 * Saat beranda dimuat ulang, browser mengembalikan posisi gulirnya, tetapi baru setelah halaman mulai digambar.
 * Posisi itu disimpan sebelum halaman ditutup, lalu ditandai dengan `data-lanjut` bila bukan di puncak,
 * supaya intro tidak dimainkan di atas adegan lain.
 * Tampilan lama ditahan di layar sampai `Lanjut.tsx` memasang `data-siap`.
 */
const LANJUT = `(function(){try{addEventListener("pagehide",function(){try{if(location.pathname==="/")sessionStorage.setItem("${KUNCI_GULIR}",String(Math.round(scrollY)))}catch(e){}});var n=performance.getEntriesByType("navigation")[0];if(location.pathname==="/"&&n&&n.type!=="navigate"&&Number(sessionStorage.getItem("${KUNCI_GULIR}"))>8){document.documentElement.setAttribute("data-lanjut","");var l=document.createElement("link");l.id="${ID_TAHAN}";l.rel="stylesheet";l.setAttribute("blocking","render");l.href="/tahan.css";document.head.appendChild(l);setTimeout(function(){document.documentElement.setAttribute("data-siap","");l.remove()},${CADANGAN_SIAP})}}catch(e){}})();`;

/**
 * Menandai pembukaan beranda dengan `data-intro` berisi waktu mulainya. Selama tanda itu ada,
 * intro di `globals.css` berjalan tanpa menunggu React siap. Gambar adegan yang baru selesai diunduh
 * setelah gilirannya lewat dimunculkan perlahan, supaya tidak muncul mendadak di jaringan lambat.
 */
const INTRO = `(function(){try{if(location.pathname!=="/"||location.hash||document.documentElement.hasAttribute("data-lanjut")||matchMedia("${KUERI_DIAM}").matches)return;var m=Math.round(performance.now())+1;document.documentElement.setAttribute("data-intro",String(m));document.addEventListener("load",function(e){var g=e.target;if(g.tagName==="IMG"&&performance.now()-m>1200&&g.closest(".intro-lapis"))g.animate([{opacity:0},{opacity:1}],{duration:600,easing:"ease-out"})},true)}catch(e){}})();`;

export const SKRIP_AWAL = TEMA + LANJUT + INTRO;

/** Mengganti tema halaman dan warna bilah browser sekaligus. Hanya untuk browser. */
export function pasangTema(tema: NamaTema) {
  document.documentElement.setAttribute("data-theme", tema);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", WARNA_BILAH[tema]);
}

/** Benar selama beranda yang dimuat ulang dalam keadaan tergulir belum ditampilkan. Hanya untuk browser. */
export function sedangLanjut() {
  const { lanjut, siap } = document.documentElement.dataset;
  return lanjut !== undefined && siap === undefined;
}
