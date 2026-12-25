"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Logo, LogoTanda } from "@/komponen/ui/Logo";
import { PilGeser } from "@/komponen/ui/PilGeser";
import { SakelarTema } from "./SakelarTema";
import { MENU, aktif } from "./menu";
import { useSiapPrapemuatan } from "./prapemuatan";
import { KUERI_DIAM, SIAPKAN, sedangLanjut } from "./skrip-awal";

/** Letak logo di layar, supaya intro beranda bisa menaruhnya di tengah lebih dulu. */
const LETAK_LOGO = { "--y": "58px" } as CSSProperties;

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
  if (!pembuka || window.matchMedia(KUERI_DIAM).matches) return JEDA;
  return Math.max(JEDA, pembuka.getBoundingClientRect().bottom + window.scrollY - window.innerHeight);
}

/**
 * Navbar desktop. Isinya tidak pernah berpindah. Saat isi halaman mulai lewat di bawahnya,
 * latar kapsul muncul di sekelilingnya. Di ponsel, menu pindah ke tab bar bawah.
 */
export function Navbar() {
  const pathname = usePathname();
  const prefetch = useSiapPrapemuatan() ? null : false;
  // `langsung`: kapsul sudah ada sebelum halaman dimuat ulang, jadi tidak perlu muncul lagi
  const [{ kapsul, langsung }, setKapsul] = useState({ kapsul: false, langsung: false });

  useEffect(() => {
    const periksa = () =>
      setKapsul((lalu) => {
        const kini = window.scrollY > titikKapsul() - (lalu.kapsul ? JEDA : 0);
        return kini === lalu.kapsul ? lalu : { kapsul: kini, langsung: sedangLanjut() };
      });
    const frame = requestAnimationFrame(periksa);
    window.addEventListener("scroll", periksa, { passive: true });
    window.addEventListener("resize", periksa);
    window.addEventListener(SIAPKAN, periksa);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", periksa);
      window.removeEventListener("resize", periksa);
      window.removeEventListener(SIAPKAN, periksa);
    };
  }, [pathname]);

  return (
    <header data-kapsul={kapsul} style={{ viewTransitionName: "kepala-situs" }} className="pointer-events-none fixed inset-x-7 top-6 z-50 hidden justify-center pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] md:flex lg:inset-x-8 print:hidden">
      <div className="pointer-events-auto relative grid h-[68px] w-full max-w-[1248px] grid-cols-[1fr_auto_1fr] items-center gap-2">
        <span
          aria-hidden
          className={`absolute -inset-x-4 inset-y-0 rounded-full border border-garis bg-permukaan shadow-kertas ease-[cubic-bezier(0.3,1.15,0.4,1)] lg:-inset-x-5 ${langsung ? "" : "transition-[opacity,scale] duration-[420ms]"} ${kapsul ? "" : "scale-x-[0.96] scale-y-[0.8] opacity-0"}`}
        />
        <div className="relative justify-self-start">
          <Link
            href="/"
            aria-label="Sejalan, ke beranda"
            style={LETAK_LOGO}
            className="intro-logo inline-flex rounded-md [--besar:3.2] [--x:28px] lg:[--geser-tanda:45px] lg:[--x:max(32px,calc((100vw-1248px)/2))]"
          >
            <span className="hidden lg:inline-flex">
              <Logo />
            </span>
            <LogoTanda className="size-9 lg:hidden" />
          </Link>
        </div>
        <nav aria-label="Menu utama" className="intro-susul relative justify-self-center [--naik:-14px] [--tunda:1.75s]">
          <ul className="flex items-center gap-1">
            {MENU.map((m) => {
              const ya = aktif(pathname, m.cocok);
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    prefetch={prefetch}
                    aria-current={ya ? "page" : undefined}
                    className={`t-kecil relative inline-flex h-11 items-center px-3 transition-colors hover:text-merek lg:px-4 ${
                      ya ? "font-semibold text-merek" : "text-teks"
                    }`}
                  >
                    {m.label}
                    {ya ? <PilGeser grup="menu-aktif" className="inset-x-2 bottom-0 h-[3px] bg-aksen" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="intro-susul relative justify-self-end [--naik:-14px] [--tunda:1.85s]">
          <SakelarTema />
        </div>
      </div>
    </header>
  );
}
