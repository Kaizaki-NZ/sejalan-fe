"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const kunci = (nama: string) => `sejalan.kode_${nama}`;

/** Panggil setelah kodenya selesai dipakai. */
export function lupakanKodeTautan(nama: string) {
  try {
    sessionStorage.removeItem(kunci(nama));
  } catch {
    // abaikan bila storage tidak tersedia
  }
}

/**
 * Kode rahasia dari tautan `?kode=`. Setelah dibaca, kodenya dihapus dari alamat supaya tidak ikut
 * tersimpan di riwayat browser, tangkapan layar, atau alamat yang disalin. Selama tab ini terbuka,
 * kodenya disimpan di `sessionStorage`, jadi memuat ulang halaman tetap berhasil.
 */
export function useKodeTautan(nama: string): string {
  const params = useSearchParams();
  const [kode] = useState(() => {
    const dariAlamat = params.get("kode");
    if (dariAlamat) return dariAlamat;
    try {
      return sessionStorage.getItem(kunci(nama)) ?? "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    const alamat = new URL(window.location.href);
    if (!alamat.searchParams.has("kode")) return;
    try {
      sessionStorage.setItem(kunci(nama), alamat.searchParams.get("kode") ?? "");
    } catch {
      // tanpa penyimpanan, kode dibiarkan di alamat supaya memuat ulang tidak kehilangan ruangnya
      return;
    }
    alamat.searchParams.delete("kode");
    window.history.replaceState(null, "", alamat);
  }, [nama]);
  return kode;
}
