import Link from "next/link";

const layar = [
  { href: "/profil", nama: "Profil dan masukan" },
  { href: "/skenario", nama: "Skenario pesta dan KPR" },
  { href: "/penawaran", nama: "Penawaran dan biaya sebenarnya" },
  { href: "/persetujuan", nama: "Persetujuan dan riwayat agen" },
] as const;

export default function Beranda() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-semibold">JanjiSama</h1>
      <p className="mt-3">
        Sepakati pesta yang sanggup dibayar dan jaga rencana KPR rumah pertama.
      </p>
      <p className="mt-3 text-sm">Kerangka awal. Fitur belum dibuat.</p>
      <nav aria-label="Layar" className="mt-8">
        <ul className="space-y-3">
          {layar.map(({ href, nama }) => (
            <li key={href}>
              <Link href={href} className="underline underline-offset-4">
                {nama}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
