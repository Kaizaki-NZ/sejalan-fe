"use client";

import { motion } from "motion/react";
import { useId } from "react";

/** Pilihan tab berbentuk pil. Latar tab aktif bergeser ke tab yang dipilih. */
export function Tab<T extends string>({
  label,
  pilihan,
  nilai,
  onUbah,
  kecil = false,
  className = "",
}: {
  label: string;
  /** `catatan` tetap utuh saat `label` yang panjang (misalnya nama orang) dipotong. */
  pilihan: readonly { nilai: T; label: string; catatan?: string }[];
  nilai: T;
  onUbah: (n: T) => void;
  kecil?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className={`flex min-w-0 rounded-full bg-permukaan-2 p-1 ${className}`}>
      {pilihan.map((p) => {
        const ya = p.nilai === nilai;
        return (
          <button
            key={p.nilai}
            type="button"
            role="tab"
            aria-selected={ya}
            title={p.label}
            onClick={() => onUbah(p.nilai)}
            className={`relative flex h-11 items-center justify-center gap-1 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ${kecil ? "min-w-[min(4.5rem,27%)] flex-auto px-1 text-[min(0.875rem,max(12px,3.7vw))]" : "min-w-0 flex-1 px-1 text-[min(1rem,max(13px,4.2vw))]"} ${ya ? "text-di-atas-merek" : "text-teks-redup hover:text-teks"}`}
          >
            {ya ? <motion.span layoutId={id} aria-hidden className="absolute inset-0 bg-merek" style={{ borderRadius: 9999 }} /> : null}
            <span className="relative truncate">{p.label}</span>
            {p.catatan ? <span className="relative shrink-0">{p.catatan}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
