"use client";

import { useId, type ReactNode } from "react";
import { rupiahPenuh } from "@/lib/format";

const kelas =
  "h-[52px] w-full rounded-kontrol border border-garis-kuat bg-permukaan px-4 text-base font-semibold text-teks outline-none focus-visible:border-merek disabled:opacity-70";

function Bingkai({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <label htmlFor={id} className="t-kecil text-teks-redup">
        {label}
      </label>
      {children}
    </div>
  );
}

type Angka = { label: string; nilai: number; onUbah: (n: number) => void; satuan: "rupiah" | "bulan" | "tahun" | "tamu" | "%"; maks: number; disabled?: boolean };

/** Isian bilangan bulat. Huruf dan tanda baca diabaikan, dan angka dibatasi `maks`. */
export function IsianAngka({ label, nilai, onUbah, satuan, maks, disabled }: Angka) {
  const id = useId();
  const rupiah = satuan === "rupiah";
  return (
    <Bingkai id={id} label={label}>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={rupiah ? rupiahPenuh(nilai) : String(nilai)}
          onChange={(e) => onUbah(Math.min(maks, Number(e.target.value.replace(/\D/g, "").slice(0, 13) || 0)))}
          className={`${kelas} tabular-nums ${rupiah ? "" : "pr-16"}`}
        />
        {rupiah ? null : <span className="t-kecil pointer-events-none absolute inset-y-0 right-4 flex items-center text-teks-redup">{satuan}</span>}
      </div>
    </Bingkai>
  );
}

export function IsianPilihan<T extends string>({ label, nilai, pilihan, onUbah, disabled }: { label: string; nilai: T; pilihan: { nilai: T; label: string }[]; onUbah: (n: T) => void; disabled?: boolean }) {
  const id = useId();
  return (
    <Bingkai id={id} label={label}>
      <select id={id} value={nilai} disabled={disabled} onChange={(e) => onUbah(e.target.value as T)} className={kelas}>
        {pilihan.map((p) => (
          <option key={p.nilai} value={p.nilai}>
            {p.label}
          </option>
        ))}
      </select>
    </Bingkai>
  );
}

export function IsianTeks({ label, nilai, onUbah, baris, maks, contoh, disabled }: { label: string; nilai: string; onUbah: (n: string) => void; baris?: number; maks: number; contoh?: string; disabled?: boolean }) {
  const id = useId();
  const umum = { id, value: nilai, maxLength: maks, placeholder: contoh, disabled };
  return (
    <Bingkai id={id} label={label}>
      {baris ? (
        <textarea {...umum} rows={baris} onChange={(e) => onUbah(e.target.value)} className={`${kelas} h-auto resize-y py-3 font-normal`} />
      ) : (
        <input {...umum} onChange={(e) => onUbah(e.target.value)} className={kelas} />
      )}
    </Bingkai>
  );
}
