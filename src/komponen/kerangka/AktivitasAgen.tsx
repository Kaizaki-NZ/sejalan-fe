"use client";

import { Check, TriangleAlert, Workflow, X } from "lucide-react";
import { useRef } from "react";
import { useRencana } from "@/data/rencana";
import type { LangkahAgen, StatusRencana } from "@/data/tipe";
import { kalimatLangkah } from "@/data/turunan";
import { Pil } from "@/komponen/ui/Pil";

const GERBANG: Partial<Record<StatusRencana, string>> = {
  MENUNGGU_BATAS: "Menunggu persetujuan batas pesta",
  MENUNGGU_IZIN_KIRIM: "Menunggu izin kirim pesan",
  MENUNGGU_KUNCI: "Menunggu persetujuan rencana akhir",
};

const jam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const lama = (ms: number) => (ms < 1000 ? `${ms} md` : `${(ms / 1000).toFixed(1).replace(".", ",")} dtk`);

/** Tombol dan panel samping berisi langkah nyata agen: alat yang dipanggil, lamanya, dan siapa pemicunya. */
export function AktivitasAgen() {
  const { data, sibuk, modeCadangan, contoh } = useRencana();
  const dialog = useRef<HTMLDialogElement>(null);
  if (!data) return null;
  const { riwayat, rencana } = data;
  const gerbang = GERBANG[rencana.status];
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="t-kecil inline-flex h-11 items-center gap-2 rounded-full border border-garis-kuat bg-permukaan px-4 font-semibold transition-colors hover:bg-permukaan-2"
      >
        <Workflow className={`size-[18px] text-merek ${sibuk === "agen" ? "denyut" : ""}`} aria-hidden />
        Aktivitas agen
        <span className="tabular-nums text-teks-redup">{riwayat.length}</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Aktivitas agen"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="panel-samping fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[480px] bg-permukaan text-teks shadow-kertas"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-garis py-4 pr-3 pl-5 md:pl-7">
            <h2 className="t-h2">Aktivitas agen</h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Tutup" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-permukaan-2">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-5 md:p-7">
            {gerbang || modeCadangan || contoh ? (
              <div className="flex flex-wrap gap-2">
                {gerbang ? <Pil nada="perhatian">{gerbang}</Pil> : null}
                {contoh ? <Pil nada="merek">Rekaman contoh</Pil> : modeCadangan ? <Pil nada="merek">Mode cadangan</Pil> : null}
              </div>
            ) : null}
            {modeCadangan && !contoh ? <p className="t-kecil text-teks-redup">Layanan AI tidak menjawab di langkah terakhir, jadi agen memakai aturan tetap. Hitungan uangnya tetap sama.</p> : null}
            {riwayat.length ? <DaftarLangkah riwayat={riwayat} /> : <p className="text-teks-redup">Agen belum bekerja. Susun skenario untuk memulai.</p>}
          </div>
        </div>
      </dialog>
    </>
  );
}

function DaftarLangkah({ riwayat }: { riwayat: LangkahAgen[] }) {
  return (
    <ol className="flex flex-col">
      {riwayat.map((l, i) => (
        <li key={l.id} className="relative flex gap-3.5 pb-6 last:pb-0">
          {i < riwayat.length - 1 ? <span aria-hidden className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-garis" /> : null}
          <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full ${l.galat ? "bg-buruk-pucat text-buruk" : "bg-aman-pucat text-aman"}`}>
            {l.galat ? <TriangleAlert className="size-[18px]" aria-hidden /> : <Check className="size-[18px]" strokeWidth={2.5} aria-hidden />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{kalimatLangkah(l)}</p>
            {l.galat ? <p className="t-kecil text-buruk">{l.galat}</p> : null}
            <p className="t-kecil flex flex-wrap gap-x-3 text-teks-redup">
              <code className="font-mono">{l.alat}</code>
              <span>{l.hasil?.sumber_pemicu === "tool_call_llm" ? "Dipilih AI" : "Aturan tetap"}</span>
              <span className="tabular-nums">{lama(l.durasi_ms)}</span>
              <time dateTime={l.dibuat} className="tabular-nums">
                {jam.format(new Date(l.dibuat))}
              </time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
