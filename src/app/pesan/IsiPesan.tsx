"use client";

import { Check, Lock, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Kartu } from "@/komponen/ui/Kartu";
import { DaftarSetuju } from "@/komponen/ui/Persetujuan";
import { Pil } from "@/komponen/ui/Pil";
import { Tombol } from "@/komponen/ui/Tombol";
import { PESAN_VENDOR } from "@/data/contoh";
import { useRencana } from "@/data/rencana";

export function IsiPesan() {
  const router = useRouter();
  const { sudahLengkap, setujui, kirimPesan, pesanTerkirim } = useRencana();
  const [dipilih, setDipilih] = useState(() => PESAN_VENDOR.penerima.map(() => true));
  const batasDisetujui = sudahLengkap("batas_pesta");
  const adaPenerima = dipilih.some(Boolean);

  function kirim() {
    // izin Raka dicatat dulu, lalu pesan dikirim hanya jika izin kedua calon lengkap
    setujui("pesan_vendor");
    kirimPesan();
    router.push("/penawaran");
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
      <Kartu className="lg:w-[61%] lg:shrink-0">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-merek-pucat text-merek">
            <MessageSquare className="size-5" aria-hidden />
          </span>
          <h2 className="t-h2">Permintaan harga</h2>
        </div>
        <p className="t-lead rounded-kontrol bg-permukaan-2 p-4 md:p-6 lg:flex-1">{PESAN_VENDOR.isi}</p>
        <div className="flex flex-col gap-2.5">
          <p className="font-semibold">Biaya yang ditanyakan</p>
          <ul className="flex flex-wrap gap-2">
            {PESAN_VENDOR.ditanyakan.map((d) => (
              <li key={d}>
                <Pil nada="merek">{d}</Pil>
              </li>
            ))}
          </ul>
        </div>
        <p className="t-kecil flex items-center gap-3 rounded-kontrol bg-aman-pucat p-3.5">
          <Lock className="size-5 shrink-0 text-aman" aria-hidden />
          Tabungan, gaji, dan batas dana kalian tidak ikut dikirim.
        </p>
      </Kartu>

      <div className="flex flex-1 flex-col gap-4 md:gap-5">
        <Kartu judul="Penerima">
          <ul className="flex flex-col gap-1">
            {PESAN_VENDOR.penerima.map((p, i) => (
              <li key={p.nama}>
                <label className="flex h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={dipilih[i]}
                    disabled={pesanTerkirim}
                    onChange={() => setDipilih((d) => d.map((v, j) => (j === i ? !v : v)))}
                    className="peer sr-only"
                  />
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-garis-kuat text-di-atas-merek peer-checked:border-merek peer-checked:bg-merek peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-merek">
                    {dipilih[i] ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
                  </span>
                  <span className="flex-1 font-semibold">{p.nama}</span>
                  <span className="t-kecil text-teks-redup">{p.jenis}</span>
                </label>
              </li>
            ))}
          </ul>
        </Kartu>

        <Kartu judul="Izin kirim">
          <DaftarSetuju objek="pesan_vendor" />
          {pesanTerkirim ? (
            <Tombol penuh onClick={() => router.push("/penawaran")}>
              Lihat balasan
            </Tombol>
          ) : batasDisetujui ? (
            <>
              <Tombol penuh onClick={kirim} disabled={!adaPenerima}>
                Setujui dan kirim
              </Tombol>
              {!adaPenerima ? <p className="t-kecil text-buruk">Pilih minimal satu penerima.</p> : null}
            </>
          ) : (
            <p className="t-kecil rounded-kontrol bg-aksen-pucat p-3.5">
              Setujui batas pesta dulu sebelum menghubungi vendor.{" "}
              <Link href="/skenario" className="font-semibold text-aksen-teks underline underline-offset-2">
                Buka skenario
              </Link>
            </p>
          )}
          <Tombol jenis="garis" penuh onClick={() => router.push("/skenario")} disabled={pesanTerkirim}>
            Ubah pesan
          </Tombol>
        </Kartu>
      </div>
    </div>
  );
}
