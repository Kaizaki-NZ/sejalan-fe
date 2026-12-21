"use client";

import { Check, FileText, House, Layers, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU, aktif } from "./menu";

const IKON = [House, Wallet, Layers, FileText, Check];

/** Tab bar ponsel. Di desktop, menu ada di navbar. */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-2 z-40 rounded-[10px] border border-garis bg-permukaan shadow-kertas md:hidden"
      style={{ bottom: "max(8px, env(safe-area-inset-bottom))" }}
    >
      <ul className="flex h-[68px] items-center px-1">
        {MENU.map((m, i) => {
          const ya = aktif(pathname, m.cocok);
          const Ikon = IKON[i];
          return (
            <li key={m.href} className="flex-1">
              <Link
                href={m.href}
                aria-current={ya ? "page" : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-1 rounded-lg t-mini ${ya ? "text-merek" : "text-teks-redup"}`}
              >
                <span className={`inline-flex h-7 w-11 items-center justify-center rounded-full ${ya ? "bg-merek-pucat" : ""}`}>
                  <Ikon className="size-[19px]" aria-hidden />
                </span>
                {m.pendek}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
