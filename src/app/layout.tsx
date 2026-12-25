import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SKRIP_RENCANA } from "@/data/pembuka";
import { PenyediaRencana } from "@/data/rencana";
import { Intro } from "@/komponen/beranda/Intro";
import { Navbar } from "@/komponen/kerangka/Navbar";
import { PantauKecepatan } from "@/komponen/kerangka/PantauKecepatan";
import { Pemberitahuan } from "@/komponen/kerangka/Pemberitahuan";
import { SKRIP_AWAL } from "@/komponen/kerangka/skrip-awal";
import { TabBar } from "@/komponen/kerangka/TabBar";
import { ALAMAT_SITUS, DESKRIPSI_PRODUK, NAMA_PRODUK } from "@/konfigurasi";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: NAMA_PRODUK, template: `%s · ${NAMA_PRODUK}` },
  description: DESKRIPSI_PRODUK,
  metadataBase: new URL(ALAMAT_SITUS),
  // judul dan deskripsi pratinjau mengikuti judul dan deskripsi tiap halaman
  openGraph: { siteName: NAMA_PRODUK, locale: "id_ID", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  // supaya jarak aman iPhone (`env(safe-area-inset-*)`) bernilai; warna bilah browser dipasang di `skrip-awal.ts`
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-theme="light" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKRIP_AWAL + SKRIP_RENCANA }} />
      </head>
      <body className="min-h-dvh antialiased">
        <PantauKecepatan />
        <PenyediaRencana>
          <Navbar />
          {children}
          <Pemberitahuan />
          <TabBar />
          <Intro />
        </PenyediaRencana>
      </body>
    </html>
  );
}
