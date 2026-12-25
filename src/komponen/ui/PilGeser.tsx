"use client";

import { useLayoutEffect, useRef } from "react";
import { gerakDikurangi } from "@/lib/gerak-layar";

/** Letak terakhir penanda tiap grup, supaya penanda berikutnya bisa bergeser dari sana. */
const LETAK = new Map<string, { kotak: DOMRect; pada: number }>();

/**
 * Penanda pilihan aktif, misalnya latar tab. Dipasang di dalam pilihan yang aktif saja.
 * Saat pilihan berpindah, penanda baru mulai dari letak penanda lama di `grup` yang sama.
 */
export function PilGeser({ grup, className }: { grup: string; className: string }) {
  const acuan = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = acuan.current;
    if (!el) return;
    const lama = LETAK.get(grup);
    const kini = el.getBoundingClientRect();
    // letak yang sudah lama berasal dari kunjungan sebelumnya, bukan dari perpindahan ini
    if (lama && performance.now() - lama.pada < 200 && kini.width && lama.kotak.width && !gerakDikurangi()) {
      const dari = `translate(${lama.kotak.left - kini.left}px, ${lama.kotak.top - kini.top}px) scale(${lama.kotak.width / kini.width}, ${lama.kotak.height / kini.height})`;
      el.animate([{ transform: dari }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.3, 1.15, 0.4, 1)" });
    }
    return () => {
      LETAK.set(grup, { kotak: el.getBoundingClientRect(), pada: performance.now() });
    };
  }, [grup]);
  return <span ref={acuan} aria-hidden className={`absolute origin-top-left rounded-full ${className}`} />;
}
