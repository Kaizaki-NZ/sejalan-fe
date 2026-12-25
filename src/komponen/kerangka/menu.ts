export const MENU = [
  { href: "/", label: "Beranda", cocok: ["/"] },
  { href: "/profil", label: "Profil", cocok: ["/profil"] },
  { href: "/skenario", label: "Skenario", cocok: ["/skenario"] },
  { href: "/penawaran", label: "Penawaran", cocok: ["/pesan", "/penawaran"] },
  { href: "/persetujuan", label: "Setujui", cocok: ["/persetujuan"] },
] as const;

export function aktif(pathname: string, cocok: readonly string[]) {
  return cocok.some((c) => (c === "/" ? pathname === "/" : pathname === c || pathname.startsWith(c + "/")));
}
