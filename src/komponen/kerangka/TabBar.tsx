"use client";

import { Check, FileText, House, Layers, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PilGeser } from "@/komponen/ui/PilGeser";
import { MENU, aktif } from "./menu";
import { useSiapPrapemuatan } from "./prapemuatan";

const IKON = [House, Wallet, Layers, FileText, Check];

/** Tab bar ponsel. Di desktop, menu ada di navbar. */
export function TabBar() {
  const pathname = usePathname();
  const prefetch = useSiapPrapemuatan() ? null : false;
  return (
    <nav
      aria-label="Menu utama"
      className="intro-susul fixed right-[max(8px,env(safe-area-inset-right))] bottom-(--jarak-bawah) left-[max(8px,env(safe-area-inset-left))] z-40 rounded-[10px] border border-garis bg-permukaan shadow-kertas md:hidden print:hidden"
      style={{ viewTransitionName: "tab-bar" }}
    >
      <ul className="flex h-[68px] items-center px-1">
        {MENU.map((m, i) => {
          const ya = aktif(pathname, m.cocok);
          const Ikon = IKON[i];
          return (
            <li key={m.href} className="min-w-0 flex-1">
              <Link
                href={m.href}
                prefetch={prefetch}
                aria-current={ya ? "page" : undefined}
                className={`flex h-[56px] flex-col items-center justify-center gap-1 rounded-lg t-mini text-[min(0.75rem,max(11px,3.4vw))] transition-colors duration-200 ${ya ? "text-merek" : "text-teks-redup"}`}
              >
                <span className="relative inline-flex h-[28px] w-[44px] items-center justify-center">
                  {ya ? <PilGeser grup="tab-aktif" className="inset-0 bg-merek-pucat" /> : null}
                  <Ikon className="relative size-[19px]" aria-hidden />
                </span>
                {m.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
