"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { PilGeser } from "./PilGeser";

/** Atribut untuk wadah isi tab, supaya pembaca layar tahu isi itu milik tab yang mana. */
export const panelTab = (panel: string, nilai: string) => ({ id: panel, role: "tabpanel", "aria-labelledby": `${panel}-${nilai}` }) as const;

/**
 * Pilihan berbentuk pil. Latar pilihan aktif bergeser ke pilihan baru.
 * Dengan `panel` (id wadah isinya) ini menjadi tab. Tanpa `panel` ini pilihan tunggal, misalnya jumlah tamu.
 * Keduanya memakai satu perhentian Tab, dan tombol panah untuk berpindah pilihan.
 */
export function Tab<T extends string>({
  label,
  pilihan,
  nilai,
  onUbah,
  panel,
  kecil = false,
  className = "",
}: {
  label: string;
  /** `catatan` tetap utuh saat `label` yang panjang (misalnya nama orang) dipotong. */
  pilihan: readonly { nilai: T; label: string; catatan?: string }[];
  nilai: T;
  onUbah: (n: T) => void;
  panel?: string;
  kecil?: boolean;
  className?: string;
}) {
  const id = useId();
  const wadah = useRef<HTMLDivElement>(null);
  const adaAktif = pilihan.some((p) => p.nilai === nilai);

  function tekan(e: KeyboardEvent, i: number) {
    const akhir = pilihan.length - 1;
    const tujuan = { ArrowRight: i === akhir ? 0 : i + 1, ArrowDown: i === akhir ? 0 : i + 1, ArrowLeft: i === 0 ? akhir : i - 1, ArrowUp: i === 0 ? akhir : i - 1, Home: 0, End: akhir }[e.key];
    // tab mendatar tidak mengambil panah atas dan bawah, supaya halaman tetap bisa digulir
    if (tujuan === undefined || (panel && /Up|Down/.test(e.key))) return;
    e.preventDefault();
    onUbah(pilihan[tujuan].nilai);
    (wadah.current?.children[tujuan] as HTMLElement | undefined)?.focus();
  }

  return (
    <div ref={wadah} role={panel ? "tablist" : "radiogroup"} aria-label={label} className={`flex min-w-0 rounded-full bg-permukaan-2 p-1 ${className}`}>
      {pilihan.map((p, i) => {
        const ya = p.nilai === nilai;
        return (
          <button
            key={p.nilai}
            type="button"
            {...(panel ? { role: "tab", id: `${panel}-${p.nilai}`, "aria-selected": ya, "aria-controls": ya ? panel : undefined } : { role: "radio", "aria-checked": ya })}
            tabIndex={ya || (!adaAktif && i === 0) ? 0 : -1}
            title={p.label}
            onClick={() => onUbah(p.nilai)}
            onKeyDown={(e) => tekan(e, i)}
            className={`relative flex h-11 items-center justify-center gap-1 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ${kecil ? "min-w-[min(4.5rem,27%)] flex-auto px-1 text-[min(0.875rem,max(12px,3.7vw))]" : "min-w-0 flex-1 px-1 text-[min(1rem,max(13px,4.2vw))]"} ${ya ? "text-di-atas-merek" : "text-teks-redup hover:text-teks"}`}
          >
            {ya ? <PilGeser grup={id} className="inset-0 bg-merek" /> : null}
            <span className="relative truncate">{p.label}</span>
            {p.catatan ? <span className="relative shrink-0">{p.catatan}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
