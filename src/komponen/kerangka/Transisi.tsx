import { ViewTransition, type ReactNode } from "react";

/** Pembungkus isi tiap `page.tsx`: halaman lama memudar, halaman baru masuk dari arah tujuannya. */
export function Transisi({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ mundur: "halaman-mundur", default: "halaman-maju" }}
      exit={{ mundur: "halaman-mundur", default: "halaman-maju" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
