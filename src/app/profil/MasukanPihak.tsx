"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import { Kartu } from "@/komponen/ui/Kartu";
import { MASUKAN, PERAN_PENGUNJUNG, PIHAK, type Pihak } from "@/data/contoh";
import { rupiahSingkat } from "@/lib/format";

export function MasukanPihak() {
  const [aktif, setAktif] = useState<Pihak["id"]>(PERAN_PENGUNJUNG);
  const m = MASUKAN[aktif];
  const nama = PIHAK.find((p) => p.id === aktif)?.nama ?? "";
  const milikSendiri = aktif === PERAN_PENGUNJUNG;

  return (
    <Kartu judul="Masukan">
      <div role="tablist" aria-label="Pilih pengisi" className="flex rounded-full bg-permukaan-2 p-1">
        {PIHAK.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={aktif === p.id}
            onClick={() => setAktif(p.id)}
            className={`t-kecil h-11 flex-1 rounded-full font-semibold transition-colors ${
              aktif === p.id ? "bg-merek text-di-atas-merek" : "text-teks-redup hover:text-teks"
            }`}
          >
            {p.nama}
            {p.id === PERAN_PENGUNJUNG ? " (kamu)" : ""}
          </button>
        ))}
      </div>
      <dl className="flex flex-col gap-4">
        {[
          ["Wajib ada", m.wajib],
          ["Bisa ditawar", m.bisaDitawar],
        ].map(([label, isi]) => (
          <div key={label} className="flex flex-col gap-2">
            <dt className="t-kecil text-teks-redup">{label}</dt>
            <dd className="flex h-[52px] items-center rounded-kontrol border border-garis-kuat bg-permukaan px-4 font-semibold">{isi}</dd>
          </div>
        ))}
      </dl>
      {aktif === "keluarga" ? null : (
        <div className="flex items-center gap-3 rounded-kontrol bg-merek-pucat p-3.5">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-merek text-di-atas-merek">
            <Lock className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            {milikSendiri && m.batasRahasia ? (
              <>
                <p className="font-semibold">Batas kamu {rupiahSingkat(m.batasRahasia)}</p>
                <p className="t-kecil text-teks-redup">Hanya kamu yang melihat angka ini.</p>
              </>
            ) : (
              <>
                <p className="font-semibold">Batas {nama} dirahasiakan</p>
                <p className="t-kecil text-teks-redup">Agen hanya memberi tahu jika rencana melewatinya.</p>
              </>
            )}
          </div>
        </div>
      )}
    </Kartu>
  );
}
