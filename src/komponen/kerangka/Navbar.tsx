"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo, LogoTanda } from "@/komponen/ui/Logo";
import { GantiPeran } from "./GantiPeran";
import { SakelarTema } from "./SakelarTema";
import { MENU, aktif } from "./menu";

/** Ruang kosong setinggi navbar di puncak halaman, karena navbar melayang di atas isi. */
export function RuangNavbar() {
  return <div aria-hidden className="hidden h-[68px] md:block" />;
}

/** Selisih gulir (px) antara muncul dan hilangnya kapsul, supaya tidak berkedip di batas. */
const JEDA = 8;

/**
 * Titik gulir saat isi halaman mulai bergeser di bawah navbar.
 * Adegan pembuka beranda (`data-navbar-menyatu`) diam selama ditambat, jadi titiknya
 * adalah saat section kedua mulai muncul. Di halaman lain, titiknya awal gulir.
 */
function titikKapsul() {
  const pembuka = document.querySelector("[data-navbar-menyatu]");
  if (!pembuka || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return JEDA;
  return Math.max(JEDA, pembuka.getBoundingClientRect().bottom + window.scrollY - window.innerHeight);
}

/**
 * Navbar desktop. Isinya tidak pernah berpindah. Saat isi halaman mulai lewat di bawahnya,
 * latar kapsul muncul di sekelilingnya. Di ponsel, menu pindah ke tab bar bawah.
 */
export function Navbar() {
  const pathname = usePathname();
  const [kapsul, setKapsul] = useState(false);

  useEffect(() => {
    const periksa = () => setKapsul((lalu) => window.scrollY > titikKapsul() - (lalu ? JEDA : 0));
    const frame = requestAnimationFrame(periksa);
    window.addEventListener("scroll", periksa, { passive: true });
    window.addEventListener("resize", periksa);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", periksa);
      window.removeEventListener("resize", periksa);
    };
  }, [pathname]);

  return (
    <header data-kapsul={kapsul} className="pointer-events-none fixed inset-x-7 top-6 z-50 hidden justify-center md:flex lg:inset-x-8">
      <div className="pointer-events-auto relative grid h-[68px] w-full max-w-[1248px] grid-cols-[auto_1fr_196px] items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
        <MotionConfig reducedMotion="user" transition={{ type: "spring", visualDuration: 0.4, bounce: 0.14 }}>
          <motion.span
            aria-hidden
            initial={false}
            animate={kapsul ? { opacity: 1, scaleX: 1, scaleY: 1 } : { opacity: 0, scaleX: 0.96, scaleY: 0.8 }}
            className="absolute -inset-x-4 inset-y-0 rounded-full border border-garis bg-permukaan shadow-kertas lg:-inset-x-5"
          />
        </MotionConfig>
        <div className="relative justify-self-start">
          <Link href="/" className="inline-flex rounded-md" aria-label="Beranda">
            <span className="hidden lg:inline-flex">
              <Logo />
            </span>
            <LogoTanda className="size-9 lg:hidden" />
          </Link>
        </div>
        <nav aria-label="Menu utama" className="relative justify-self-center">
          <ul className="flex items-center gap-1">
            {MENU.map((m) => {
              const ya = aktif(pathname, m.cocok);
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    aria-current={ya ? "page" : undefined}
                    className={`t-kecil relative inline-flex h-11 items-center px-3 transition-colors hover:text-merek lg:px-4 ${
                      ya ? "font-semibold text-merek" : "text-teks"
                    }`}
                  >
                    {m.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-aksen transition-opacity ${ya ? "opacity-100" : "opacity-0"}`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="relative flex items-center gap-3 justify-self-end">
          <SakelarTema />
          <GantiPeran />
        </div>
      </div>
    </header>
  );
}
