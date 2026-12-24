"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { salinTeks } from "@/lib/salin";
import { Tombol } from "./Tombol";

/** Menyalin teks dan jujur soal hasilnya. Bila browser menolak, teksnya ditampilkan supaya bisa disalin sendiri. */
export function TombolSalin({ teks, label, selesai = "Tersalin", jenis = "garis", className, title }: { teks: string; label: string; selesai?: string; jenis?: "garis" | "merek"; className?: string; title?: string }) {
  const [hasil, setHasil] = useState<"tersalin" | "gagal" | null>(null);
  const tersalin = hasil === "tersalin";
  useEffect(() => {
    if (!tersalin) return;
    const id = setTimeout(() => setHasil(null), 2500);
    return () => clearTimeout(id);
  }, [tersalin]);

  return (
    <>
      <Tombol jenis={jenis} className={className} title={title} onClick={async () => setHasil((await salinTeks(teks)) ? "tersalin" : "gagal")}>
        {tersalin ? <Check className="size-4 shrink-0" aria-hidden /> : <Copy className="size-4 shrink-0" aria-hidden />}
        {tersalin ? selesai : label}
      </Tombol>
      <span role="status" className="sr-only">
        {tersalin ? selesai : ""}
      </span>
      {hasil === "gagal" ? (
        <label className="flex w-full basis-full flex-col gap-1.5">
          <span role="alert" className="t-kecil text-buruk">
            Browser ini tidak bisa menyalin otomatis. Pilih teks di bawah, lalu salin sendiri.
          </span>
          <textarea readOnly rows={3} value={teks} onFocus={(e) => e.target.select()} className="t-kecil w-full rounded-kontrol border border-garis-kuat bg-permukaan p-3 text-teks" />
        </label>
      ) : null}
    </>
  );
}
