import { jalankanBackendTiruan } from "./backend-tiruan";

/** Dijalankan Playwright sekali sebelum semua pengujian. Fungsi yang dikembalikan mematikannya di akhir. */
export default function persiapan() {
  return jalankanBackendTiruan(Number(process.env.E2E_PORT_BACKEND ?? 8799));
}
