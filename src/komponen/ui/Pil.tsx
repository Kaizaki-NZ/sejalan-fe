import { Check, Clock, Star, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

type Nada = "aman" | "terbaik" | "perhatian" | "buruk" | "merek";

const gaya: Record<Nada, string> = {
  aman: "bg-aman-pucat text-aman",
  terbaik: "bg-aman text-permukaan",
  perhatian: "bg-aksen-pucat text-aksen-teks",
  buruk: "bg-buruk-pucat text-buruk",
  merek: "bg-merek-pucat text-merek",
};

const ikon: Record<Nada, ReactNode> = {
  aman: <Check className="size-[15px]" strokeWidth={2.5} aria-hidden />,
  terbaik: <Star className="size-[15px] fill-current" aria-hidden />,
  perhatian: <Clock className="size-[15px]" strokeWidth={2.25} aria-hidden />,
  buruk: <TriangleAlert className="size-[15px]" strokeWidth={2.25} aria-hidden />,
  merek: null,
};

export function Pil({ nada, children }: { nada: Nada; children: ReactNode }) {
  return (
    <span className={`t-kecil inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full px-3 font-semibold ${gaya[nada]}`}>
      {ikon[nada]}
      {children}
    </span>
  );
}
