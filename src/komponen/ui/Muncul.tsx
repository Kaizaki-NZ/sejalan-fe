"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { tandaiSaatMasuk } from "@/lib/gerak-layar";

/** Isi yang naik dan muncul sekali saat masuk layar. `tunda` dalam detik, untuk isi yang berjajar. */
export function Muncul({ sebagai: Elemen = "div", tunda = 0, className, children }: { sebagai?: "div" | "section" | "li"; tunda?: number; className?: string; children: ReactNode }) {
  const acuan = useRef<HTMLElement | null>(null);
  useEffect(() => tandaiSaatMasuk(acuan.current, "5%"), []);
  return (
    <Elemen
      ref={(el: HTMLElement | null) => {
        acuan.current = el;
      }}
      data-muncul
      style={tunda ? ({ "--tunda-muncul": `${tunda}s` } as CSSProperties) : undefined}
      className={className}
    >
      {children}
    </Elemen>
  );
}

/** Batang grafik yang memanjang dari kiri sekali saat masuk layar. */
export function BatangTumbuh({ tunda = 0, lebar, className, children }: { tunda?: number; lebar: string; className?: string; children: ReactNode }) {
  const acuan = useRef<HTMLDivElement>(null);
  useEffect(() => tandaiSaatMasuk(acuan.current, "10%"), []);
  return (
    <div ref={acuan} data-tumbuh style={{ width: lebar, "--tunda-muncul": `${tunda}s` } as CSSProperties} className={className}>
      {children}
    </div>
  );
}
