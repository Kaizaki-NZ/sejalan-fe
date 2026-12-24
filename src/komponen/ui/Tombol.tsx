import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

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
    "transition-[filter,background-color,transform] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50",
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

export function Tombol({ jenis = "utama", penuh, children, className, ...sisa }: Umum & Omit<ComponentProps<"button">, "children">) {
  return (
    <button type="button" className={kelas(jenis, penuh, className)} {...sisa}>
      {children}
    </button>
  );
}
