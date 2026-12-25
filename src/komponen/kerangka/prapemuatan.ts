"use client";

import { useEffect, useState } from "react";
import { useRencana } from "@/data/rencana";

/** Halaman tanpa rencana, misalnya beranda dan portal vendor, menunggu selama ini setelah selesai dimuat (ms). */
const JEDA = 2500;

/**
 * true setelah isi halaman ini tampil. Sebelum itu, kode halaman lain di menu belum diunduh,
 * supaya tidak berebut jaringan dengan rencana yang sedang dibuka.
 */
export function useSiapPrapemuatan() {
  const { data } = useRencana();
  const [lewat, setLewat] = useState(false);
  useEffect(() => {
    let id = 0;
    const mulai = () => {
      id = window.setTimeout(() => setLewat(true), JEDA);
    };
    if (document.readyState === "complete") mulai();
    else window.addEventListener("load", mulai, { once: true });
    return () => {
      clearTimeout(id);
      window.removeEventListener("load", mulai);
    };
  }, []);
  return data !== null || lewat;
}
