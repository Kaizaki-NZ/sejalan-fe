/** Kerangka abu-abu saat isi sedang dimuat. Ukurannya sama dengan isi aslinya. */
export function Tulang({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`denyut block rounded-[4px] bg-permukaan-2 ${className}`} />;
}
