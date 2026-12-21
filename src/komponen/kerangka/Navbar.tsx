"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/komponen/ui/Logo";
import { Pasangan } from "@/komponen/ui/Kartu";
import { SakelarTema } from "./SakelarTema";
import { MENU, aktif } from "./menu";

/** Navbar desktop. Di ponsel, menu pindah ke tab bar bawah. */
export function Navbar() {
  const pathname = usePathname();
  return (
    <header className="relative z-20 mx-auto hidden h-[68px] w-full max-w-[1248px] items-center justify-between md:flex">
      <Link href="/" className="w-[220px] rounded-md" aria-label="Beranda">
        <Logo />
      </Link>
      <nav aria-label="Menu utama">
        <ul className="flex items-center gap-1">
          {MENU.map((m) => {
            const ya = aktif(pathname, m.cocok);
            return (
              <li key={m.href}>
                <Link
                  href={m.href}
                  aria-current={ya ? "page" : undefined}
                  className={`t-kecil relative inline-flex h-11 items-center px-4 transition-colors hover:text-merek ${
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
      <div className="flex w-[220px] items-center justify-end gap-3.5">
        <SakelarTema />
        <Pasangan ukuran="size-11" />
      </div>
    </header>
  );
}
