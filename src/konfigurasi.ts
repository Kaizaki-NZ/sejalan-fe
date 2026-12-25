export const NAMA_PRODUK = "Sejalan";

export const DESKRIPSI_PRODUK =
  "Sepakati pesta yang sanggup dibayar, bongkar biaya vendor yang tersembunyi, dan lihat dampaknya ke rencana keuangan kalian.";

/** Alamat website yang tayang, untuk tautan di mesin pencari dan pratinjau saat dibagikan. */
export const ALAMAT_SITUS = "https://sejalan-fe.vercel.app";

/** Alamat backend sejalan-be. Kosong berarti website memakai data contoh. */
export const ALAMAT_API = process.env.NEXT_PUBLIC_API_URL ?? "";

/** Supabase hanya dipakai untuk login tamu. Data selalu lewat backend. */
export const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const KUNCI_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
