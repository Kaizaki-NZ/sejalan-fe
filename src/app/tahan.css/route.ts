import { connection } from "next/server";
import { setTimeout as jeda } from "node:timers/promises";

/**
 * Lembar gaya kosong yang sengaja lama dijawab. Dipakai `skrip-awal.ts` saat beranda dimuat ulang dalam
 * keadaan tergulir: selama berkas ini ditunggu, browser tetap menampilkan halaman lama. `Lanjut.tsx`
 * membatalkannya begitu halaman baru siap, biasanya jauh sebelum dijawab.
 */
export async function GET() {
  await connection();
  await jeda(1300);
  return new Response("", { headers: { "Content-Type": "text/css", "Cache-Control": "no-store" } });
}
