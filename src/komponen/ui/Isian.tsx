"use client";

import { useId, useState } from "react";

export function Isian({ label, nilaiAwal }: { label: string; nilaiAwal: string }) {
  const id = useId();
  const [nilai, setNilai] = useState(nilaiAwal);
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <label htmlFor={id} className="t-kecil text-teks-redup">
        {label}
      </label>
      <input
        id={id}
        value={nilai}
        onChange={(e) => setNilai(e.target.value)}
        className="h-[52px] w-full rounded-kontrol border border-garis-kuat bg-permukaan px-4 text-base font-semibold text-teks outline-none focus-visible:border-merek"
      />
    </div>
  );
}
