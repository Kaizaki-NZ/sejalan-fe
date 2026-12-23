"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useDataRencana } from "@/data/rencana";
import type { NadaNegosiasi, PesanVendor } from "@/data/tipe";
import { AliranLiveAgen } from "@/komponen/kerangka/LiveAgenPanel";
import { IsianPilihan } from "@/komponen/ui/Isian";
import { Kartu } from "@/komponen/ui/Kartu";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";

const TAHAP = ["Agen menulis pesan", "Kalian berdua setuju", "Vendor membalas", "Agen memeriksa biaya"];

/** Posisi putaran yang sedang berjalan. `tahap` sama dengan TAHAP.length bila semuanya selesai. */
export function KartuTahap({ putaran, tahap }: { putaran: number; tahap: number }) {
  const { acaraLive } = useDataRencana();
  return (
    <Kartu judul={`Putaran ${putaran}`}>
      <ol className="flex flex-col gap-3">
        {TAHAP.map((nama, i) => {
          const selesai = i < tahap;
          const kini = i === tahap;
          return (
            <li key={nama} aria-current={kini ? "step" : undefined} className={`flex items-center gap-3 ${kini ? "font-semibold" : selesai ? "" : "text-teks-redup"}`}>
              <span
                aria-hidden
                className={`t-kecil inline-flex size-7 shrink-0 items-center justify-center rounded-full font-semibold transition-colors duration-300 ${
                  selesai ? "bg-aman-pucat text-aman" : kini ? "bg-merek text-di-atas-merek" : "border border-garis-kuat"
                }`}
              >
                {selesai ? <Check className="letup size-4" strokeWidth={2.5} /> : i + 1}
              </span>
              {nama}
              {selesai ? <span className="sr-only">(selesai)</span> : null}
            </li>
          );
        })}
      </ol>
      {tahap === 3 && acaraLive.length ? <AliranLiveAgen acara={acaraLive.slice(-3)} /> : null}
    </Kartu>
  );
}

const NADA: { nilai: NadaNegosiasi; label: string }[] = [
  { nilai: "sopan_tegas", label: "Sopan dan tegas" },
  { nilai: "hemat_maksimal", label: "Tekan harga serendah mungkin" },
  { nilai: "minta_rincian", label: "Minta rincian biaya dulu" },
];

/** Pilihan setelah balasan diperiksa: lihat rinciannya, atau tawar lagi. */
export function KartuLanjut({ pesan, penawaranId }: { pesan?: PesanVendor; penawaranId?: string }) {
  const { data, contoh, sibuk, buatDrafNego } = useDataRencana();
  const [nada, setNada] = useState<NadaNegosiasi>("sopan_tegas");
  const bisaTawar = !contoh && data.rencana.status !== "TERKUNCI" && penawaranId !== undefined;
  return (
    <Kartu judul="Langkah berikutnya">
      <TautanTombol href="/penawaran" penuh>
        Lihat rincian biaya
      </TautanTombol>
      {bisaTawar ? (
        <div className="flex flex-col gap-3 border-t border-garis pt-5">
          <IsianPilihan label="Cara menawar" pilihan={NADA} nilai={nada} onUbah={setNada} disabled={sibuk !== null} />
          <Tombol
            jenis="garis"
            penuh
            disabled={sibuk !== null}
            onClick={() => void buatDrafNego({ penawaran_id: penawaranId, nada, saluran: pesan?.saluran, email_tujuan: pesan?.email_tujuan ?? undefined })}
          >
            {sibuk === "nego" ? "Agen menulis tawaran..." : "Tawar lagi"}
          </Tombol>
          <p className="t-kecil text-teks-redup">Agen hanya menulis draf. Kalian berdua tetap menyetujuinya dulu.</p>
        </div>
      ) : null}
    </Kartu>
  );
}

/** Ruang untuk membalas sebagai vendor dari tab atau HP lain. */
export function KartuPortal() {
  const { sibuk, infoPortal, buatKodePortalVendor } = useDataRencana();
  const [tersalin, setTersalin] = useState(false);
  return (
    <Kartu judul="Portal vendor">
      <p className="text-teks-redup">Buka di tab atau HP lain untuk membalas sebagai vendor. Data keuangan kalian tidak terlihat di sana.</p>
      {infoPortal ? (
        <>
          <p>
            <span className="t-kecil block text-teks-redup">Kode ruang</span>
            <span className="t-h3 tabular-nums">{infoPortal.kode_portal}</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={infoPortal.jalur_portal}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-merek px-6 font-semibold whitespace-nowrap text-di-atas-merek hover:brightness-110"
            >
              <ExternalLink className="size-4" aria-hidden />
              Buka portal
            </a>
            <Tombol
              jenis="garis"
              onClick={async () => {
                await navigator.clipboard?.writeText(`${window.location.origin}${infoPortal.jalur_portal}`);
                setTersalin(true);
                setTimeout(() => setTersalin(false), 2500);
              }}
            >
              {tersalin ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {tersalin ? "Tersalin" : "Salin tautan"}
            </Tombol>
          </div>
        </>
      ) : (
        <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => void buatKodePortalVendor()}>
          {sibuk === "portal_vendor" ? "Membuat kode..." : "Buat kode portal"}
        </Tombol>
      )}
    </Kartu>
  );
}
