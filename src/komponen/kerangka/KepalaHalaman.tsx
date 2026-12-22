import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { SakelarTema } from "./SakelarTema";

/**
 * Kepala halaman dalam: navbar, tombol kembali, judul, dan potongan ilustrasi
 * rumah di kanan atas. Tanah ilustrasi berakhir tepat di atas kartu pertama.
 */
export function KepalaHalaman({
  judul,
  kembali,
  pil,
  pemandangan = true,
}: {
  judul: string;
  kembali: string;
  pil?: ReactNode;
  pemandangan?: boolean;
}) {
  return (
    <div className="relative">
      {pemandangan ? (
        <>
          {/* desktop */}
          <div aria-hidden className="absolute top-0 right-0 hidden h-[294px] w-[591px] xl:block">
            <div className="hanya-terang absolute inset-0 bg-[url(/gambar/pulang.webp)] bg-[length:1014px_auto] bg-[position:right_-138px] bg-no-repeat" />
            <div className="hanya-gelap absolute inset-0 left-[66px] bg-[url(/gambar/malam.webp)] bg-[length:722px_auto] bg-[position:right_-51px] bg-no-repeat" />
            <div className="absolute inset-y-0 left-0 w-[90px] bg-gradient-to-r from-kertas to-transparent gelap:left-[66px]" />
          </div>
          {/* ponsel */}
          <div aria-hidden className="relative h-[176px] md:hidden">
            <div className="hanya-terang absolute inset-0 bg-[url(/gambar/pulang.webp)] bg-[length:708px_auto] bg-[position:right_-147px] bg-no-repeat" />
            <div className="hanya-gelap absolute inset-0 bg-[url(/gambar/malam.webp)] bg-[length:562px_auto] bg-[position:right_-102px] bg-no-repeat" />
          </div>
        </>
      ) : null}
      <div className="absolute top-3 right-3 z-30 md:hidden">
        <SakelarTema />
      </div>
      <div className="relative px-4 pt-5 md:px-8 md:pt-6">
        <Navbar />
        <div className="mx-auto flex w-full max-w-[1248px] flex-col gap-3 py-4 md:min-h-[202px] md:flex-row md:items-center md:gap-5 md:py-0 md:pb-4">
          <div className={`flex items-center gap-3 md:gap-4 ${pemandangan ? "" : "max-md:pt-12"}`}>
            <Link
              href={kembali}
              aria-label="Kembali"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-garis-kuat bg-permukaan text-teks transition-colors hover:bg-permukaan-2"
            >
              <ChevronLeft className="size-5" strokeWidth={2.25} aria-hidden />
            </Link>
            <h1 className="t-h1">{judul}</h1>
          </div>
          {pil ? <div className="flex flex-wrap items-center gap-2.5">{pil}</div> : null}
        </div>
      </div>
    </div>
  );
}

/** Wadah isi halaman dalam dengan jarak bawah untuk tab bar ponsel. */
export function IsiHalaman({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex w-full max-w-[1312px] flex-col gap-4 px-4 pb-28 md:gap-7 md:px-8 md:pb-16">{children}</main>;
}
