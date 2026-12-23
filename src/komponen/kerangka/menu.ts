export const MENU = [
  { href: "/", label: "Beranda", pendek: "Beranda", cocok: ["/"] },
  { href: "/rumah", label: "Rumah", pendek: "Rumah", cocok: ["/rumah"] },
  { href: "/profil", label: "Profil", pendek: "Profil", cocok: ["/profil"] },
  { href: "/skenario", label: "Skenario", pendek: "Skenario", cocok: ["/skenario"] },
  { href: "/penawaran", label: "Penawaran", pendek: "Vendor", cocok: ["/pesan", "/penawaran"] },
  { href: "/persetujuan", label: "Persetujuan", pendek: "Setujui", cocok: ["/persetujuan"] },
] as const;

export function aktif(pathname: string, cocok: readonly string[]) {
  return cocok.some((c) => (c === "/" ? pathname === "/" : pathname === c || pathname.startsWith(c + "/")));
}
