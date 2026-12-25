"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import { useDataRencana } from "@/data/rencana";
import type { Calon, Peran } from "@/data/tipe";
import { pihakDenganPeran } from "@/data/turunan";
import { IsianAngka, IsianTeks } from "@/komponen/ui/Isian";
import { Kartu } from "@/komponen/ui/Kartu";
import { Tab, panelTab } from "@/komponen/ui/Tab";
import { Tombol } from "@/komponen/ui/Tombol";

export type DrafMasukan = { pihakId: string; wajib: string; bisaDitawar: string; batas: number | null };

export const PANEL_MASUKAN = "masukan-pihak";

const PERAN: Peran[] = ["calon_a", "calon_b", "keluarga"];

/**
 * Masukan tiap pihak. Hanya milik peran sendiri yang bisa diubah, dan hanya batas dana
 * milik sendiri yang dikirim backend. Batas pihak lain tidak pernah sampai ke browser.
 */
export function MasukanPihak({ draf, onUbah, mati }: { draf: Record<string, DrafMasukan>; onUbah: (d: DrafMasukan) => void; mati: boolean }) {
  const { data, peran, modeNyata, sibuk, gantiPeran } = useDataRencana();
  const [dibuka, setDibuka] = useState<Peran | null>(null);
  const aktif = dibuka ?? peran;
  const p = pihakDenganPeran(data.rencana, aktif);
  const milikSendiri = aktif === peran;
  const m = p.masukan ?? { wajib: [], bisa_ditawar: [] };
  const isi: DrafMasukan =
    milikSendiri && draf[p.id] ? draf[p.id] : { pihakId: p.id, wajib: m.wajib.join("\n"), bisaDitawar: m.bisa_ditawar.join("\n"), batas: m.batas_rahasia ?? null };

  const belumDisimpan = Object.keys(draf).flatMap((id) => (id === pihakDenganPeran(data.rencana, peran).id ? [] : (data.rencana.pihak.find((x) => x.id === id)?.nama ?? [])));

  return (
    <Kartu judul="Masukan">
      <Tab
        kecil
        label="Pilih pengisi"
        pilihan={PERAN.map((x) => ({ nilai: x, label: pihakDenganPeran(data.rencana, x).nama, catatan: x === peran ? "(kamu)" : undefined }))}
        nilai={aktif}
        onUbah={setDibuka}
        panel={PANEL_MASUKAN}
      />

      {milikSendiri ? (
        <div key={aktif} {...panelTab(PANEL_MASUKAN, aktif)} tabIndex={-1} className="muncul flex flex-col gap-4 md:gap-5">
          <IsianTeks kolom={`wajib-${p.id}`} label="Wajib ada, satu per baris" baris={2} maks={1000} disabled={mati} nilai={isi.wajib} onUbah={(n) => onUbah({ ...isi, wajib: n })} />
          <IsianTeks kolom={`bisa_ditawar-${p.id}`} label="Bisa ditawar, satu per baris" baris={2} maks={1000} disabled={mati} nilai={isi.bisaDitawar} onUbah={(n) => onUbah({ ...isi, bisaDitawar: n })} />
          <div className="flex flex-col gap-3 rounded-kontrol bg-merek-pucat p-3.5">
            <IsianAngka label="Batas dana pribadi" satuan="rupiah" maks={100_000_000_000} disabled={mati} nilai={isi.batas ?? 0} onUbah={(n) => onUbah({ ...isi, batas: n || null })} />
            <p className="t-kecil flex items-center gap-2">
              <Lock className="size-4 shrink-0 text-merek" aria-hidden />
              Hanya kamu yang melihat angka ini.
            </p>
          </div>
        </div>
      ) : (
        <div key={aktif} {...panelTab(PANEL_MASUKAN, aktif)} tabIndex={-1} className="muncul flex flex-col gap-4 md:gap-5">
          <dl className="flex flex-col gap-4">
            {[
              ["Wajib ada", m.wajib],
              ["Bisa ditawar", m.bisa_ditawar],
            ].map(([label, daftar]) => (
              <div key={String(label)} className="flex flex-col gap-1">
                <dt className="t-kecil text-teks-redup">{label}</dt>
                {(daftar as string[]).length ? (daftar as string[]).map((t) => <dd key={t} className="font-semibold">{t}</dd>) : <dd className="text-teks-redup">Belum diisi</dd>}
              </div>
            ))}
          </dl>
          {aktif === "keluarga" ? null : (
            <div className="flex flex-col gap-3">
              <p className="t-kecil flex items-center gap-2 rounded-kontrol bg-merek-pucat p-3.5">
                <Lock className="size-4 shrink-0 text-merek" aria-hidden />
                {modeNyata
                  ? `Di Mode Nyata, ${p.nama} mengisi dan merahasiakan batas dananya langsung dari perangkatnya sendiri.`
                  : `Batas dana ${p.nama} dirahasiakan. Agen hanya memberi tahu jika rencana melewatinya.`}
              </p>
              {modeNyata ? null : (
                <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => void gantiPeran(aktif as Calon)}>
                  Ganti menjadi {p.nama}
                </Tombol>
              )}
            </div>
          )}
        </div>
      )}
      {belumDisimpan.length ? <p className="t-kecil text-teks-redup">Masukan {belumDisimpan.join(" dan ")} belum disimpan. Nanti ikut tersimpan saat kalian menekan Susun skenario.</p> : null}
    </Kartu>
  );
}
