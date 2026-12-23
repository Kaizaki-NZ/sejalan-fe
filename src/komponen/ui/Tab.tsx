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
  pilihan: readonly { nilai: T; label: string }[];
  nilai: T;
  onUbah: (n: T) => void;
  kecil?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className={`flex rounded-full bg-permukaan-2 p-1 ${className}`}>
      {pilihan.map((p) => {
        const ya = p.nilai === nilai;
        return (
          <button
            key={p.nilai}
            type="button"
            role="tab"
            aria-selected={ya}
            onClick={() => onUbah(p.nilai)}
            className={`relative h-11 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ${kecil ? "t-kecil flex-auto px-1" : "flex-1"} ${ya ? "text-di-atas-merek" : "text-teks-redup hover:text-teks"}`}
          >
            {ya ? <motion.span layoutId={id} aria-hidden className="absolute inset-0 bg-merek" style={{ borderRadius: 9999 }} /> : null}
            <span className="relative">{p.label}</span>
          </button>
        );
      })}
    </div>
  );
}
