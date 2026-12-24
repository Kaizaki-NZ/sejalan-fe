"use client";

import { TriangleAlert, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRencana } from "@/data/rencana";

/** Pesan gagal dari tindakan terakhir, dengan kalimat dari backend, dan kabar berhasil untuk pembaca layar. */
export function Pemberitahuan() {
  const { galat, kabar, tutupGalat } = useRencana();
  return (
    <>
      <p role="status" className="sr-only">
        {kabar}
      </p>
      <div aria-live="assertive" className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--ruang-tab)+8px)] z-50 flex justify-center md:bottom-8 print:hidden">
        <AnimatePresence>
          {galat ? (
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              className="pointer-events-auto flex max-w-[560px] items-center gap-3 rounded-kartu border border-garis bg-permukaan-atas py-2 pr-2 pl-4 shadow-kertas"
            >
              <TriangleAlert className="size-5 shrink-0 text-buruk" aria-hidden />
              <p className="flex-1">{galat}</p>
              <button
                type="button"
                onClick={tutupGalat}
                aria-label="Tutup pesan"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-permukaan-2"
              >
                <X className="size-5" aria-hidden />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </>
  );
}
