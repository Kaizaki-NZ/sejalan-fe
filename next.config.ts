import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
