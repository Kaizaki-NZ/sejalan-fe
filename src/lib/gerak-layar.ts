/** Gerak yang dijalankan browser sendiri, tanpa pustaka animasi. Gerak dikurangi diatur di `globals.css`. */

export const gerakDikurangi = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Memberi `data-masuk` sekali saja, saat elemen pertama kali masuk layar. CSS yang menggerakkannya. */
export function tandaiSaatMasuk(el: HTMLElement | null, jarakBawah: string) {
  if (!el || el.dataset.masuk !== undefined) return;
  const pengamat = new IntersectionObserver(
    (catatan) => {
      if (!catatan.some((c) => c.isIntersecting)) return;
      el.dataset.masuk = "";
      pengamat.disconnect();
    },
    { rootMargin: `0px 0px -${jarakBawah} 0px` },
  );
  pengamat.observe(el);
  return () => pengamat.disconnect();
}
