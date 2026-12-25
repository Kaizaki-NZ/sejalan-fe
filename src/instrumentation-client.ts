import { laporkanGalat } from "@/lib/lapor";

/** Galat yang tidak tertangkap halaman. Dipasang sebelum React berjalan, jadi galat saat memuat ikut tercatat. */
window.addEventListener("error", (e) => {
  // galat dari ekstensi browser atau skrip situs lain tidak punya keterangan yang berguna
  if (e.error) laporkanGalat(e.error);
});
window.addEventListener("unhandledrejection", (e) => laporkanGalat(e.reason));
