import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { PenyediaRencana } from "@/data/rencana";
import { Intro } from "@/komponen/beranda/Intro";
import { Navbar } from "@/komponen/kerangka/Navbar";
import { Pemberitahuan } from "@/komponen/kerangka/Pemberitahuan";
import { SKRIP_AWAL } from "@/komponen/kerangka/skrip-awal";
import { TabBar } from "@/komponen/kerangka/TabBar";
import { PenyediaGerak } from "@/komponen/ui/Muncul";
import { DESKRIPSI_PRODUK, NAMA_PRODUK } from "@/konfigurasi";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: NAMA_PRODUK, template: `%s · ${NAMA_PRODUK}` },
  description: DESKRIPSI_PRODUK,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f1ea" },
    { media: "(prefers-color-scheme: dark)", color: "#191512" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-theme="light" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKRIP_AWAL }} />
      </head>
      <body className="min-h-dvh antialiased">
        <PenyediaRencana>
          <PenyediaGerak>
            <Navbar />
            {children}
            <Pemberitahuan />
            <TabBar />
            <Intro />
          </PenyediaGerak>
        </PenyediaRencana>
      </body>
    </html>
  );
}
