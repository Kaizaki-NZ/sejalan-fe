"use client";

import Link from "next/link";
import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from "react";
import { selamatkanFokus } from "@/lib/fokus";

type Jenis = "utama" | "merek" | "garis" | "band";

const gaya: Record<Jenis, string> = {
  utama: "bg-aksen text-di-atas-aksen hover:brightness-95",
  merek: "bg-merek text-di-atas-merek hover:brightness-110",
  garis: "bg-permukaan text-teks border-[1.5px] border-garis-kuat hover:bg-permukaan-2",
  band: "border-[1.5px] border-band-redup text-di-atas-band hover:bg-band-2",
};

function kelas(jenis: Jenis, penuh?: boolean, tambahan = "") {
  return [
    "inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-3xl px-[min(1.5rem,6.2vw)] py-2 text-center text-base leading-snug font-semibold wrap-anywhere [&>svg]:shrink-0",
    "transition-[filter,background-color,transform] duration-150 active:scale-[0.97] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:scale-100",
    gaya[jenis],
    penuh ? "w-full" : "",
    tambahan,
  ].join(" ");
}

type Umum = { jenis?: Jenis; penuh?: boolean; children: ReactNode; className?: string };

export function TautanTombol({ href, jenis = "utama", penuh, children, className }: Umum & { href: string }) {
  return (
    <Link href={href} className={kelas(jenis, penuh, className)}>
      {children}
    </Link>
  );
}

/**
 * Tombol mati memakai `aria-disabled`, bukan `disabled`. Tombol `disabled` kehilangan fokus keyboard,
 * padahal hampir semua tombol di sini mati sebentar tepat setelah ditekan.
 */
export function Tombol({ jenis = "utama", penuh, children, className, disabled, onClick, ...sisa }: Umum & Omit<ComponentProps<"button">, "children" | "ref" | "type">) {
  const acuan = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const el = acuan.current;
    return () => {
      if (el && el === document.activeElement) selamatkanFokus(el);
    };
  }, []);
  return (
    <button ref={acuan} type="button" className={kelas(jenis, penuh, className)} aria-disabled={disabled || undefined} onClick={disabled ? undefined : onClick} {...sisa}>
      {children}
    </button>
  );
}
