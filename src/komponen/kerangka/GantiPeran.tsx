"use client";

import { Lock } from "lucide-react";
import { useRencana } from "@/data/rencana";
import type { Calon } from "@/data/tipe";
import { pihakDenganPeran } from "@/data/turunan";
import { Avatar, Pasangan } from "@/komponen/ui/Kartu";

/**
 * Di mode contoh, pengunjung bisa berpindah peran antara kedua calon.
 * Di mode nyata 2 perangkat, peran terkunci pada akun perangkat masing-masing.
 */
export function GantiPeran() {
  const { data, peran, modeNyata, sibuk, gantiPeran } = useRencana();
  if (!data) return <Pasangan ukuran="size-11" />;

  if (modeNyata) {
    const saya = pihakDenganPeran(data.rencana, peran);
    const lainPeran: Calon = peran === "calon_a" ? "calon_b" : "calon_a";
    const lain = pihakDenganPeran(data.rencana, lainPeran);
    const terhubung = Boolean(lain.terhubung_perangkat);
    return (
      <div
        title={`Mode Nyata: kamu masuk sebagai ${saya.nama}. ${terhubung ? `${lain.nama} sudah terhubung.` : `Menunggu ${lain.nama} bergabung.`}`}
        className="t-kecil inline-flex h-11 items-center gap-2 rounded-full border border-garis-kuat bg-permukaan py-1 pr-3.5 pl-1.5 font-semibold"
      >
        <Avatar inisial={saya.nama.charAt(0)} peran={peran} ukuran="size-8" />
        <span className="max-w-[96px] truncate">{saya.nama}</span>
        <Lock className={`size-3.5 shrink-0 ${terhubung ? "text-aman" : "text-aksen-teks"}`} aria-hidden />
      </div>
    );
  }

  return (
    <div role="group" aria-label="Kamu sedang menjadi" className="flex gap-1">
      {(["calon_a", "calon_b"] as Calon[]).map((p) => {
        const nama = pihakDenganPeran(data.rencana, p).nama;
        const ya = p === peran;
        return (
          <button
            key={p}
            type="button"
            aria-pressed={ya}
            disabled={sibuk !== null}
            title={ya ? `Kamu menjadi ${nama}` : `Ganti menjadi ${nama}`}
            aria-label={ya ? `Kamu menjadi ${nama}` : `Ganti menjadi ${nama}`}
            onClick={() => !ya && void gantiPeran(p)}
            className={`rounded-full p-0.5 transition-opacity ${ya ? "ring-2 ring-merek" : "opacity-55 hover:opacity-100"}`}
          >
            <Avatar inisial={nama.charAt(0)} peran={p} />
          </button>
        );
      })}
    </div>
  );
}
