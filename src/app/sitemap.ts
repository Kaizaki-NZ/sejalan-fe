import type { MetadataRoute } from "next";
import { ALAMAT_SITUS } from "@/konfigurasi";

/** Hanya beranda yang untuk umum. Halaman lain berisi rencana milik pengunjungnya. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${ALAMAT_SITUS}/` }];
}
