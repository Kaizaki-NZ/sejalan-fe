"use client";

import { Bot, Check, Mail, Store, TriangleAlert } from "lucide-react";
import { useEffect, useState, type ReactNode, type Ref } from "react";
import type { Penawaran, PesanVendor, SaluranPesan, SkorTransparansi } from "@/data/tipe";
import { biayaTambahan, namaBiaya, type BarisThread } from "@/data/turunan";
import { AgenKecil, useKabarAgen } from "@/komponen/kerangka/AgenBerjalan";
import { jamWib, rupiahSingkat } from "@/lib/format";

export const NAMA_SALURAN: Record<SaluranPesan, string> = {
  simulasi: "Vendor simulasi",
  portal_vendor: "Portal vendor",
  email_resend: "Email",
};

/** Satu giliran bicara. Pesan kalian di kanan, vendor di kiri. */
function Giliran({ dari, nama, keterangan, children }: { dari: "kami" | "vendor"; nama: string; keterangan?: ReactNode; children: ReactNode }) {
  const kami = dari === "kami";
  const Ikon = kami ? Bot : Store;
  return (
    <li className={`muncul flex max-w-full gap-3 ${kami ? "flex-row-reverse md:pl-14" : "md:pr-14"}`}>
      <span aria-hidden className={`hidden size-10 shrink-0 items-center justify-center rounded-full md:inline-flex ${kami ? "bg-merek text-di-atas-merek" : "bg-aksen text-di-atas-aksen"}`}>
        <Ikon className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className={`t-kecil flex flex-wrap items-center gap-x-2 text-teks-redup ${kami ? "justify-end" : ""}`}>
          <span className="min-w-0 font-semibold text-teks">{nama}</span>
          {keterangan}
        </p>
        {children}
      </div>
    </li>
  );
}

const gayaIsi = "rounded-kartu p-4 whitespace-pre-line wrap-break-word";

export function PesanKeluar({ pesan, untuk, proses = false, gagal = false }: { pesan: PesanVendor; untuk?: string[]; proses?: boolean; gagal?: boolean }) {
  const waktu = pesan.dikirim_pada ?? pesan.dibuat;
  return (
    <Giliran
      dari="kami"
      nama="Agen Sejalan"
      keterangan={
        proses ? null : (
          <>
            {pesan.saluran === "email_resend" ? <Mail className="size-3.5" aria-label="Lewat email" /> : null}
            {waktu ? <span className="tabular-nums">{jamWib(waktu)}</span> : null}
            <span className={`inline-flex items-center gap-1 ${gagal ? "text-buruk" : "text-aman"}`}>
              {gagal ? <TriangleAlert className="size-3.5" aria-hidden /> : <Check className="size-3.5" strokeWidth={2.5} aria-hidden />}
              {gagal ? "Email belum sampai" : "Terkirim"}
            </span>
          </>
        )
      }
    >
      <div className={`${gayaIsi} flex flex-col gap-3 bg-merek-pucat`}>
        <p>{pesan.isi}</p>
        {untuk ? <p className="t-kecil border-t border-garis pt-3">Dikirim ke {untuk.join(", ")}.</p> : null}
      </div>
    </Giliran>
  );
}

type Cek = { memeriksa: boolean; skor: SkorTransparansi | null };

function PesanMasuk({ baris, cek }: { baris: Extract<BarisThread, { jenis: "masuk" }>; cek: Cek }) {
  return (
    <Giliran dari="vendor" nama={baris.vendor} keterangan={baris.waktu ? <span className="tabular-nums">{jamWib(baris.waktu)}</span> : null}>
      <div className={`${gayaIsi} flex flex-col gap-3 border border-garis bg-permukaan-2`}>
        <p>{baris.isi}</p>
        <HasilPeriksa penawaran={baris.penawaran} cek={cek} />
      </div>
    </Giliran>
  );
}

const gayaTanda = "t-kecil inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold";

function SedangDiperiksa() {
  const { kalimat } = useKabarAgen("periksa");
  return (
    <div role="status" className="flex items-center gap-3 border-t border-garis pt-3 font-semibold">
      <AgenKecil />
      {kalimat}
    </div>
  );
}

/** Temuan biaya dari agen, ditempel tepat di bawah balasan yang diperiksa. */
function HasilPeriksa({ penawaran, cek }: { penawaran?: Penawaran; cek: Cek }) {
  if (cek.memeriksa) return <SedangDiperiksa />;
  if (!penawaran?.biaya.length) return null;
  const tambahan = biayaTambahan(penawaran.biaya).filter((b) => b.nilai !== 0);
  return (
    <div className="flex flex-col gap-2 border-t border-garis pt-3">
      <p className="t-kecil text-teks-redup">Hasil periksa agen</p>
      <ul className="flex flex-wrap gap-2">
        {tambahan.map((b) => (
          <li key={b.id} className={`${gayaTanda} ${b.nilai === null ? "bg-merek-pucat text-merek" : "bg-aksen-pucat text-aksen-teks"}`}>
            {b.nilai === null ? `Tanyakan: ${namaBiaya(b.jenis)}` : `${namaBiaya(b.jenis)} +${rupiahSingkat(b.nilai)}`}
          </li>
        ))}
        {tambahan.length ? null : <li className={`${gayaTanda} bg-aman-pucat text-aman`}>Tidak ada biaya di luar harga paket</li>}
        {cek.skor ? <li className={`${gayaTanda} bg-permukaan text-teks`}>Transparansi {cek.skor.skor}/100</li> : null}
        {cek.skor?.tingkat_risiko === "bahaya_injeksi" ? <li className={`${gayaTanda} bg-buruk-pucat text-buruk`}>Perintah tersembunyi diabaikan</li> : null}
      </ul>
    </div>
  );
}

/** Percakapan per putaran. `cek` hanya berlaku untuk balasan vendor yang terakhir. */
export function DaftarPercakapan({ acuan, baris, cek, emailGagal, children }: { acuan: Ref<HTMLOListElement>; baris: BarisThread[]; cek: Cek; emailGagal: (p: PesanVendor) => boolean; children?: ReactNode }) {
  const terakhir = baris.findLast((b) => b.jenis === "masuk")?.id;
  return (
    <ol ref={acuan} aria-label="Percakapan dengan vendor" className="flex flex-col gap-5 *:scroll-mb-28 md:*:scroll-mb-8">
      {baris.map((b, i) => {
        const cekIni = b.id === terakhir ? cek : { memeriksa: false, skor: null };
        return [
          b.putaran !== baris[i - 1]?.putaran ? <BatasPutaran key={`p${b.putaran}`} putaran={b.putaran} /> : null,
          b.jenis === "keluar" ? <PesanKeluar key={b.id} pesan={b.pesan} untuk={b.untuk} gagal={emailGagal(b.pesan)} /> : <PesanMasuk key={b.id} baris={b} cek={cekIni} />,
        ];
      })}
      {children}
    </ol>
  );
}

export function BatasPutaran({ putaran }: { putaran: number }) {
  return (
    <li className="t-kecil flex items-center gap-3 font-semibold text-teks-redup before:h-px before:flex-1 before:bg-garis after:h-px after:flex-1 after:bg-garis">
      Putaran {putaran}
    </li>
  );
}

/** Kalimat status selama belum ada pesan. Agen terlihat melangkah, sedangkan vendor memakai tiga titik mengetik. */
export function Menunggu({ dari = "vendor", nama, children }: { dari?: "kami" | "vendor"; nama: string; children: ReactNode }) {
  return (
    <Giliran dari={dari} nama={nama}>
      <div role="status" className={`flex w-fit max-w-full items-center gap-3 rounded-kartu p-4 ${dari === "kami" ? "self-end bg-merek-pucat" : "border border-garis bg-permukaan-2"}`}>
        {dari === "kami" ? (
          <AgenKecil />
        ) : (
          <span aria-hidden className="flex shrink-0 gap-1">
            {[0, 200, 400].map((jeda) => (
              <span key={jeda} className="titik-ketik size-2 rounded-full bg-merek" style={{ animationDelay: `${jeda}ms` }} />
            ))}
          </span>
        )}
        <div className="min-w-0">{children}</div>
      </div>
    </Giliran>
  );
}

const TAHAP_SIMULASI = ["Mengirim pesan", "Menunggu balasan vendor", "Vendor sedang mengetik"];

/** Tampil selama permintaan kirim berjalan. Vendor simulasi menjawab di permintaan yang sama. */
export function ProsesKirim({ saluran, vendor }: { saluran: SaluranPesan; vendor: string }) {
  const [tahap, setTahap] = useState(0);
  const simulasi = saluran === "simulasi";
  useEffect(() => {
    if (!simulasi) return;
    const jam = [setTimeout(() => setTahap(1), 700), setTimeout(() => setTahap(2), 1800)];
    return () => jam.forEach(clearTimeout);
  }, [simulasi]);
  return <Menunggu nama={vendor}>{TAHAP_SIMULASI[tahap]}</Menunggu>;
}
