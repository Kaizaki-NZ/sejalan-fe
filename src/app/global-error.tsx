"use client";

import { useEffect } from "react";
import { Tombol } from "@/komponen/ui/Tombol";
import { NAMA_PRODUK } from "@/konfigurasi";
import { laporkanGalat } from "@/lib/lapor";
import "./globals.css";

/** Pengganti seluruh halaman bila layout sendiri yang gagal, jadi tidak memakai navbar atau data rencana. */
export default function GalatMenyeluruh({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
    laporkanGalat(error);
  }, [error]);
  // tema yang dipasang skrip awal masih menempel di <html> sebelum halaman diganti
  const tema = typeof document === "undefined" ? "light" : (document.documentElement.dataset.theme ?? "light");
  return (
    <html lang="id" data-theme={tema}>
      <body className="min-h-dvh antialiased">
        <title>{`Halaman bermasalah · ${NAMA_PRODUK}`}</title>
        <main className="mx-auto flex min-h-dvh max-w-[560px] flex-col items-start justify-center gap-5 p-6">
          <div role="alert">
            <h1 className="t-h1">{NAMA_PRODUK} sedang bermasalah</h1>
            <p className="mt-2 text-teks-redup">Rencana yang sudah disimpan tidak hilang. Coba lagi, atau buka ulang halaman ini beberapa saat lagi.</p>
          </div>
          <Tombol onClick={() => retry()}>Coba lagi</Tombol>
        </main>
      </body>
    </html>
  );
}
