import type { ReactNode } from "react";
import type { Calon } from "@/data/tipe";
import { Muncul } from "./Muncul";

/** Kartu isi halaman. Naik dan muncul sekali saat masuk layar; `tunda` (detik) untuk kartu yang berjajar. */
export function Kartu({ children, className = "", judul, tunda }: { children: ReactNode; className?: string; judul?: string; tunda?: number }) {
  return (
    <Muncul sebagai="section" tunda={tunda} className={`flex min-w-0 flex-col gap-4 rounded-kartu border border-garis bg-permukaan p-[18px] shadow-kertas md:gap-5 md:p-7 ${className}`}>
      {judul ? <h2 className="t-h2">{judul}</h2> : null}
      {children}
    </Muncul>
  );
}

export function BarisNilai({ label, nilai, nada = "biasa" }: { label: string; nilai: string; nada?: "biasa" | "tambahan" | "buruk" | "aman" }) {
  const warnaNilai = nada === "tambahan" ? "text-aksen-teks" : nada === "buruk" ? "text-buruk" : nada === "aman" ? "text-aman" : "text-teks";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={`min-w-0 wrap-anywhere ${nada === "tambahan" ? "text-teks" : "text-teks-redup"}`}>{label}</span>
      <span className={`text-right font-semibold tabular-nums ${warnaNilai}`}>{nilai}</span>
    </div>
  );
}

export function Garis() {
  return <hr className="border-0 border-t border-garis" />;
}

export function Avatar({ inisial, peran, ukuran = "size-10" }: { inisial: string; peran: Calon; ukuran?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex ${ukuran} shrink-0 items-center justify-center rounded-full border-2 border-permukaan-atas t-kecil font-semibold ${
        peran === "calon_a" ? "bg-merek text-di-atas-merek" : "bg-aksen text-di-atas-aksen"
      }`}
    >
      {inisial}
    </span>
  );
}

export function Pasangan({ ukuran = "size-9" }: { ukuran?: string }) {
  return (
    <span role="img" className="inline-flex -space-x-2" aria-label="Laki-Laki dan Perempuan">
      <Avatar inisial="P" peran="calon_a" ukuran={ukuran} />
      <Avatar inisial="L" peran="calon_b" ukuran={ukuran} />
    </span>
  );
}
