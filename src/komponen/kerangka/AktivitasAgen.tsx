"use client";

import { TriangleAlert, Workflow, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useId, useRef, useState } from "react";
import { useRencana } from "@/data/rencana";
import { Tab, panelTab } from "@/komponen/ui/Tab";

const TAB = [
  { nilai: "pantauan", label: "Pantauan" },
  { nilai: "kopilot", label: "Tanya agen" },
] as const;

const ambilIsi = () => import("./IsiAktivitasAgen");
const IsiAktivitasAgen = dynamic(ambilIsi, { loading: () => <p className="denyut text-teks-redup">Membuka...</p> });

/** Tombol dan panel samping berisi pantauan langsung, pendapat tiga agen, tanya jawab, dan riwayat alat. */
export function AktivitasAgen() {
  const { data, sibuk, contoh, modeNyata, galat, kabar, tutupGalat } = useRencana();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useId();
  const [tab, setTab] = useState<(typeof TAB)[number]["nilai"]>("pantauan");
  const [pernahDibuka, setPernahDibuka] = useState(false);

  if (!data) return null;
  const { riwayat } = data;
  const sedangKerja = sibuk === "agen" || sibuk === "kopilot";

  return (
    <>
      <button
        type="button"
        onPointerEnter={() => void ambilIsi().catch(() => undefined)}
        onClick={() => {
          setPernahDibuka(true);
          dialog.current?.showModal();
        }}
        className="t-kecil inline-flex min-h-11 items-center gap-2 rounded-3xl border border-garis-kuat bg-permukaan px-[min(1rem,4.2vw)] font-semibold transition-colors hover:bg-permukaan-2"
      >
        <Workflow className={`size-[18px] shrink-0 text-merek ${sedangKerja ? "denyut" : ""}`} aria-hidden />
        Aktivitas agen
        <span className="tabular-nums text-teks-redup">{riwayat.length}</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Aktivitas agen"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="panel-samping fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[540px] bg-permukaan text-teks shadow-kertas"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-garis py-4 pr-3 pl-5 md:pl-7">
            <div>
              <h2 className="t-h2">Aktivitas agen</h2>
              <p className="t-mini text-teks-redup">{modeNyata ? "Mode Nyata · 2 Perangkat" : contoh ? "Rekaman contoh" : "Mode Contoh · 1 Perangkat"}</p>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Tutup" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-permukaan-2">
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="border-b border-garis px-5 py-3 md:px-7">
            <Tab label="Bagian panel agen" pilihan={TAB} nilai={tab} onUbah={setTab} panel={panel} />
          </div>

          {/* Di luar panel yang terbuka, halaman tidak dibacakan. Hanya kabar singkat, supaya jawaban panjang tidak dibacakan sekaligus. */}
          <p role="status" className="sr-only">
            {sibuk === "kopilot" ? "Agen mencari jawaban." : kabar}
          </p>

          {/* Pemberitahuan biasa berada di belakang panel ini, jadi galatnya ditampilkan juga di sini */}
          {galat ? (
            <div role="alert" className="flex items-center gap-3 border-b border-garis bg-buruk-pucat py-2 pr-3 pl-5 md:pl-7">
              <TriangleAlert className="size-5 shrink-0 text-buruk" aria-hidden />
              <p className="flex-1">{galat}</p>
              <button type="button" onClick={tutupGalat} aria-label="Tutup pesan" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-permukaan-2">
                <X className="size-5" aria-hidden />
              </button>
            </div>
          ) : null}

          <div key={tab} {...panelTab(panel, tab)} tabIndex={0} className="muncul flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-5 md:p-7">
            {pernahDibuka ? <IsiAktivitasAgen tab={tab} /> : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
