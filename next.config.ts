import type { NextConfig } from "next";

/**
 * Header keamanan untuk semua halaman. `script-src` belum dibatasi karena halaman statis Next.js memakai
 * skrip di dalam HTML. API tidak ikut, sebab backend memasang headernya sendiri.
 */
const HEADER_KEAMANAN = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Gzip dari server Next menahan kabar agen (SSE) sampai semuanya selesai. Di Vercel, berkas tetap dikompresi oleh CDN-nya.
  compress: false,
  poweredByHeader: false,
  headers: async () => [{ source: "/((?!api-sejalan/).*)", headers: HEADER_KEAMANAN }],
  // Browser memanggil alamat website sendiri, lalu Next.js meneruskannya ke backend sejalan-be.
  rewrites: async () => {
    const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
    return api ? [{ source: "/api-sejalan/:jalur*", destination: `${api}/api/:jalur*` }] : [];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
