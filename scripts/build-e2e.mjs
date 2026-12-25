// Membangun website yang tersambung ke backend tiruan E2E. Jalankan `npm run build` lagi sebelum memakai hasilnya untuk hal lain.
import { spawnSync } from "node:child_process";

const alamat = `http://localhost:${process.env.E2E_PORT_BACKEND ?? 8799}`;
const env = { ...process.env, NEXT_PUBLIC_API_URL: alamat, NEXT_PUBLIC_SUPABASE_URL: alamat, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "uji" };
const { status } = spawnSync("npx next build", { stdio: "inherit", env, shell: true });
process.exit(status ?? 1);
