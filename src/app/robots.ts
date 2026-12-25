import type { MetadataRoute } from "next";
import { ALAMAT_SITUS } from "@/konfigurasi";

/** Halaman rencana memakai `noindex`. Halaman itu tetap boleh dibuka robot, sebab larangannya hanya terbaca bila halamannya dibuka. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api-sejalan/", "/lapor"] }, sitemap: `${ALAMAT_SITUS}/sitemap.xml` };
}
