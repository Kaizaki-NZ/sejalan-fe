"use client";

import { useReportWebVitals } from "next/web-vitals";
import { laporkan } from "@/lib/lapor";

type Ukuran = Parameters<Parameters<typeof useReportWebVitals>[0]>[0];

// fungsinya harus tetap sama di setiap penggambaran, supaya ukurannya tidak dilaporkan dua kali
const catat = (u: Ukuran) => laporkan({ jenis: "vital", nama: u.name, nilai: u.value, nilaian: u.rating });

/** Kecepatan halaman yang dialami pengguna sungguhan (Core Web Vitals). */
export function PantauKecepatan() {
  useReportWebVitals(catat);
  return null;
}
