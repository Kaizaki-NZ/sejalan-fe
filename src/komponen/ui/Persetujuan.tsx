"use client";

import { ChevronsRight, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import type { OpsiKirimPesan } from "@/data/klien";
import { useDataRencana } from "@/data/rencana";
import type { Calon, Objek } from "@/data/tipe";
import { pihakDenganPeran, setujuBerdua, sudahSetuju } from "@/data/turunan";
import { Avatar } from "./Kartu";
import { Pil } from "./Pil";
import { Tombol } from "./Tombol";

const CALON: Calon[] = ["calon_a", "calon_b"];

/** Baris status persetujuan kedua calon untuk satu objek pada versi yang tampil. */
export function DaftarSetuju({ objek, objekId = null }: { objek: Objek; objekId?: string | null }) {
  const { data, modeNyata } = useDataRencana();
  return (
    <ul className="flex flex-col gap-3">
      {CALON.map((p) => {
        const pihak = pihakDenganPeran(data.rencana, p);
        const ok = sudahSetuju(data.rencana, p, objek, objekId);
        return (
          <li key={p} className="flex items-center gap-3">
            <Avatar inisial={pihak.nama.charAt(0)} peran={p} />
            <div className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{pihak.nama}</span>
              {modeNyata ? (
                <span className="t-mini block text-teks-redup">
                  {pihak.terhubung_perangkat ? "Perangkat terhubung" : "Belum bergabung"}
                </span>
              ) : null}
            </div>
            <span key={String(ok)} className="letup inline-flex">
              <Pil nada={ok ? "aman" : "perhatian"}>{ok ? "Setuju" : "Menunggu"}</Pil>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Tombol persetujuan untuk peran yang sedang dipakai.
 * - Mode contoh: setelah satu calon setuju, tombol berubah menjadi ajakan berpindah peran.
 * - Mode nyata 2 perangkat: menunggu perangkat pasangan dan menyegarkan status otomatis tiap 4 detik.
 */
export function TombolSetuju({ objek, objekId = null, kata, penuh, mati = false, opsiKirim }: { objek: Objek; objekId?: string | null; kata: string; penuh?: boolean; mati?: boolean; opsiKirim?: OpsiKirimPesan }) {
  const { data, peran, modeNyata, sibuk, setujui, gantiPeran, segarkanDiam } = useDataRencana();
  const r = data.rencana;
  const sudahSemua = setujuBerdua(r, objek, objekId);
  const sayaSudah = sudahSetuju(r, peran, objek, objekId);
  const menungguPasanganNyata = modeNyata && sayaSudah && !sudahSemua;

  useEffect(() => {
    if (!menungguPasanganNyata) return;
    const id = setInterval(() => {
      void segarkanDiam();
    }, 4000);
    return () => clearInterval(id);
  }, [menungguPasanganNyata, segarkanDiam]);

  if (sudahSemua) return null;

  if (!sayaSudah) {
    return (
      <Tombol penuh={penuh} disabled={mati || sibuk !== null} onClick={() => void setujui(objek, objekId, opsiKirim)}>
        {sibuk === "setujui" ? "Menyimpan..." : `${kata} sebagai ${pihakDenganPeran(r, peran).nama}`}
      </Tombol>
    );
  }

  const lain: Calon = peran === "calon_a" ? "calon_b" : "calon_a";
  const namaLain = pihakDenganPeran(r, lain).nama;

  if (modeNyata) {
    return (
      <Tombol jenis="garis" penuh={penuh} disabled={sibuk !== null} onClick={() => void segarkanDiam()}>
        <RefreshCw className="size-4" aria-hidden />
        Menunggu {namaLain} · Segarkan
      </Tombol>
    );
  }

  return (
    <Tombol penuh={penuh} disabled={sibuk !== null} onClick={() => void gantiPeran(lain)}>
      Lanjut sebagai {namaLain}
    </Tombol>
  );
}

/** Skip hanya ada di mode contoh. Di Mode Nyata, tiap calon menyetujui dari perangkatnya sendiri. */
export function useBisaSkip(objek: Objek, objekId: string | null = null) {
  const { data, modeNyata } = useDataRencana();
  return !modeNyata && !setujuBerdua(data.rencana, objek, objekId);
}

export const CATATAN_SKIP = "Sedang mencoba? Skip mencatat persetujuan untuk kalian berdua.";

/** Untuk demo satu perangkat: mencatat persetujuan kedua calon sekaligus, lalu melanjutkan seperti biasa. */
export function TombolSkip({ objek, objekId = null, jenis = "garis", penuh, mati = false, opsiKirim, sesudah }: { objek: Objek; objekId?: string | null; jenis?: "garis" | "band"; penuh?: boolean; mati?: boolean; opsiKirim?: OpsiKirimPesan; sesudah?: () => void }) {
  const { sibuk, lewatiPersetujuan } = useDataRencana();
  if (!useBisaSkip(objek, objekId)) return null;
  return (
    <Tombol
      jenis={jenis}
      penuh={penuh}
      disabled={mati || sibuk !== null}
      onClick={async () => {
        if (await lewatiPersetujuan(objek, objekId, opsiKirim)) sesudah?.();
      }}
    >
      {sibuk === "lewati" ? "Menyimpan..." : "Skip"}
      <ChevronsRight className="size-5" aria-hidden />
    </Tombol>
  );
}
