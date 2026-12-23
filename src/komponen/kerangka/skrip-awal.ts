/**
 * Skrip kecil di <head> yang jalan sebelum halaman digambar.
 * Berada di berkas tanpa "use client" supaya nilainya berupa teks saat dibaca layout di server.
 */

/** Memasang tema tersimpan. */
const TEMA = `(function(){try{var t=localStorage.getItem("tema");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;

/**
 * Menandai pembukaan beranda dengan `data-intro` berisi waktu mulainya. Selama tanda itu ada,
 * intro di `globals.css` berjalan tanpa menunggu React siap. Gambar adegan yang baru selesai diunduh
 * setelah gilirannya lewat dimunculkan perlahan, supaya tidak muncul mendadak di jaringan lambat.
 */
const INTRO = `(function(){try{if(location.pathname!=="/"||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var m=Math.round(performance.now())+1;document.documentElement.setAttribute("data-intro",String(m));document.addEventListener("load",function(e){var g=e.target;if(g.tagName==="IMG"&&performance.now()-m>1200&&g.closest(".intro-lapis"))g.animate([{opacity:0},{opacity:1}],{duration:600,easing:"ease-out"})},true)}catch(e){}})();`;

export const SKRIP_AWAL = TEMA + INTRO;
