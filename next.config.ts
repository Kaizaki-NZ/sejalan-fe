import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Gzip dari server Next menahan kabar agen (SSE) sampai semuanya selesai. Di Vercel, berkas tetap dikompresi oleh CDN-nya.
  compress: false,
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
