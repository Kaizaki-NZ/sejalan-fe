"use client";

import { Lock, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAgenOtomatis, useDataRencana } from "@/data/rencana";
import type { PesanVendor } from "@/data/tipe";
import { pesanAktif, setujuBerdua, sudahSampai } from "@/data/turunan";
import { AgenGagal } from "@/komponen/kerangka/AgenGagal";
import { AktivitasAgen } from "@/komponen/kerangka/AktivitasAgen";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { PerluRencana } from "@/komponen/kerangka/PerluRencana";
import { IsianTeks } from "@/komponen/ui/Isian";
import { Kartu } from "@/komponen/ui/Kartu";
import { Tulang } from "@/komponen/ui/Kosong";
import { DaftarSetuju, TombolSetuju } from "@/komponen/ui/Persetujuan";
import { Pil } from "@/komponen/ui/Pil";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";

const JUDUL = "Baca dulu, baru kirim";

export function IsiPesan() {
  return (
    <PerluRencana judul={JUDUL} kembali="/skenario">
      <Muatan />
    </PerluRencana>
  );
}

function Muatan() {
  const { data, galatAgen } = useDataRencana();
  const r = data.rencana;
  const terkirim = sudahSampai(r, "MENUNGGU_BALASAN");
  // versi bisa naik setelah batas pesta disetujui, jadi izinnya diperiksa lagi untuk versi ini
  const batasSetuju = terkirim || (sudahSampai(r, "MENYUSUN_PESAN") && setujuBerdua(r, "batas_pesta"));
  const giliranAgen = batasSetuju && r.status === "MENYUSUN_PESAN";
  useAgenOtomatis(giliranAgen);
  const pesan = pesanAktif(r);

  let isi;
  if (!batasSetuju) isi = <BelumBoleh />;
  else if (pesan && !giliranAgen) isi = <Surat key={pesan.id} pesan={pesan} terkirim={terkirim} />;
  else isi = galatAgen ? <AgenGagal /> : <Menyusun />;

  return (
    <>
      <KepalaHalaman
        judul={JUDUL}
        kembali="/skenario"
        pil={
          <>
            <Pil nada="merek">Vendor simulasi</Pil>
            <AktivitasAgen />
          </>
        }
      />
      <IsiHalaman>{isi}</IsiHalaman>
    </>
  );
}

function Surat({ pesan, terkirim }: { pesan: PesanVendor; terkirim: boolean }) {
  const { data, contoh, sibuk, gantiPesan, kirimPesan } = useDataRencana();
  const router = useRouter();
  const [draf, setDraf] = useState<string | null>(null);
  const vendor = data.vendor.find((v) => v.id === pesan.vendor_id)?.nama ?? "vendor simulasi";
  const berdua = setujuBerdua(data.rencana, "pesan_vendor", pesan.id);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
      <Kartu className="lg:w-[61%] lg:shrink-0">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-merek-pucat text-merek">
            <MessageSquare className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="t-h2">Permintaan harga</h2>
            <p className="t-kecil text-teks-redup">Untuk {vendor}</p>
          </div>
        </div>
        {draf === null ? (
          <p className="t-lead rounded-kontrol bg-permukaan-2 p-4 whitespace-pre-line md:p-6 lg:flex-1">{pesan.isi}</p>
        ) : (
          <>
            <IsianTeks label="Isi pesan" baris={7} maks={2000} nilai={draf} onUbah={setDraf} disabled={sibuk !== null} />
            <div className="flex flex-wrap gap-3">
              <Tombol jenis="merek" disabled={sibuk !== null || draf.trim().length < 10} onClick={() => void gantiPesan(draf.trim())}>
                {sibuk === "pesan" ? "Menyimpan..." : "Simpan pesan"}
              </Tombol>
              <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => setDraf(null)}>
                Batal
              </Tombol>
            </div>
          </>
        )}
        <p className="t-kecil flex items-center gap-3 rounded-kontrol bg-aman-pucat p-3.5">
          <Lock className="size-5 shrink-0 text-aman" aria-hidden />
          Tabungan, gaji, dan batas dana kalian tidak ikut dikirim.
        </p>
      </Kartu>

      <Kartu judul="Izin kirim" className="flex-1">
        <DaftarSetuju objek="pesan_vendor" objekId={pesan.id} />
        {terkirim ? (
          <Tombol penuh onClick={() => router.push("/penawaran")}>
            Lihat balasan
          </Tombol>
        ) : berdua ? (
          <Tombol penuh disabled={sibuk !== null} onClick={() => void kirimPesan(pesan.id)}>
            {sibuk === "kirim" ? "Mengirim..." : "Kirim sekarang"}
          </Tombol>
        ) : draf === null ? (
          <TombolSetuju objek="pesan_vendor" objekId={pesan.id} kata="Setujui" penuh />
        ) : null}
        {terkirim ? null : <p className="t-kecil text-teks-redup">Pesan terkirim begitu kalian berdua setuju. Mengubah isi pesan mengulang persetujuan.</p>}
        {terkirim || contoh || draf !== null ? null : (
          <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => setDraf(pesan.isi)}>
            Ubah pesan
          </Tombol>
        )}
      </Kartu>
    </div>
  );
}

function BelumBoleh() {
  return (
    <Kartu className="items-start">
      <div>
        <h2 className="t-h2">Sepakati batas pesta dulu</h2>
        <p className="text-teks-redup">Agen baru boleh menyusun pesan ke vendor setelah kalian berdua setuju dengan besar pestanya.</p>
      </div>
      <TautanTombol href="/skenario">Buka skenario</TautanTombol>
    </Kartu>
  );
}

function Menyusun() {
  return (
    <div role="status" className="flex flex-col gap-4 lg:flex-row lg:gap-5">
      <Kartu className="lg:w-[61%] lg:shrink-0">
        <p className="t-h3">Agen memilih vendor dan menulis pesan</p>
        <Tulang className="h-40 w-full" />
      </Kartu>
      <Kartu className="flex-1">
        <Tulang className="h-8 w-32" />
        <Tulang className="h-10 w-full" />
        <Tulang className="h-10 w-full" />
      </Kartu>
    </div>
  );
}
