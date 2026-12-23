"use client";

import { MotionConfig, motion } from "motion/react";
import type { ReactNode } from "react";

/** Aturan gerak untuk semua komponen Motion di website. Mengikuti pilihan gerak dikurangi di perangkat. */
export function PenyediaGerak({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", visualDuration: 0.4, bounce: 0.14 }}>
      {children}
    </MotionConfig>
  );
}

const ELEMEN = { div: motion.div, section: motion.section, li: motion.li } as const;

/** Isi yang naik dan muncul sekali saat masuk layar. `tunda` dalam detik, untuk isi yang berjajar. */
export function Muncul({ sebagai = "div", tunda = 0, className, children }: { sebagai?: keyof typeof ELEMEN; tunda?: number; className?: string; children: ReactNode }) {
  const Elemen = ELEMEN[sebagai] as typeof motion.div;
  return (
    <Elemen
      data-muncul
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -5% 0px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: tunda }}
      className={className}
    >
      {children}
    </Elemen>
  );
}
