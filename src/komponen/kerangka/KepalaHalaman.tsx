import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { RuangNavbar } from "./Navbar";
import { Pemandangan, type Tema } from "./Pemandangan";
import { SakelarTema } from "./SakelarTema";

/**
 * Kepala halaman dalam: tombol kembali, judul, pil status, dan pemandangan sesuai tema halaman.
 * Tombol kembali dan judul selalu di titik yang sama, berapa pun panjang judul dan banyak pilnya.
 */
export function KepalaHalaman({ judul, kembali, tema, pil }: { judul: string; kembali: string; tema: Tema; pil?: ReactNode }) {
  return (
    <div className="relative">
      <Pemandangan tema={tema} />
      <div className="absolute top-3 right-3 z-30 md:hidden">
        <SakelarTema />
      </div>
      <div className="relative z-10 px-4 pt-3 pb-4 md:min-h-[336px] md:px-8 md:pt-6 md:pb-[84px]">
        <RuangNavbar />
        <div className="mx-auto w-full max-w-[1248px] md:pt-8">
          <div className="flex items-start gap-3 md:max-w-[56%] md:gap-4 xl:max-w-[660px]">
            <Link
              href={kembali}
              transitionTypes={["mundur"]}
              aria-label="Kembali"
              className="group inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-garis-kuat bg-permukaan text-teks transition-colors hover:bg-permukaan-2"
            >
              <ChevronLeft className="size-5 transition-transform duration-200 group-hover:-translate-x-0.5" strokeWidth={2.25} aria-hidden />
            </Link>
            <div className="flex min-w-0 flex-col gap-3 pt-1 md:gap-3.5 md:pt-0">
              <h1 key={judul} className="t-h1 muncul">
                {judul}
              </h1>
              {pil ? <div className="flex flex-wrap items-center gap-2.5">{pil}</div> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Wadah isi halaman dalam dengan jarak bawah untuk tab bar ponsel. */
export function IsiHalaman({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex w-full max-w-[1312px] flex-col gap-4 px-4 pb-[calc(var(--ruang-tab)+28px)] md:gap-7 md:px-8 md:pt-2 md:pb-16">{children}</main>;
}
