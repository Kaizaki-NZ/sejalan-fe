"use client";

import { Lock, Store, X } from "lucide-react";
import { useDataRencana } from "@/data/rencana";
import type { Vendor } from "@/data/tipe";
import { isiBersama, kateringBersama, pesanKelompok, setujuBerdua } from "@/data/turunan";
import { CATATAN_SKIP, DaftarSetuju, TombolSetuju, TombolSkip, useBisaSkip } from "@/komponen/ui/Persetujuan";
import { Tombol } from "@/komponen/ui/Tombol";
import { PesanKeluar, ProsesKirim } from "./Percakapan";

const BILANGAN = ["", "satu", "dua", "tiga"];
export const sebutKatering = (jumlah: number) => `${BILANGAN[jumlah] ?? jumlah} katering`;

const gayaKartu = "muncul flex flex-col gap-5 rounded-kartu border-2 border-dashed border-merek bg-permukaan p-4 md:ml-14 md:p-6";

/** Sebelum agen menulis: tanya beberapa katering sekaligus, atau satu saja. */
export function PilihKatering({ katering }: { katering: Vendor[] }) {
  const { data, sibuk, jalankanAgen } = useDataRencana();
  return (
    <li className={gayaKartu}>
      <div>
        <h2 className="t-h3">Mau tanya berapa katering?</h2>
        <p className="text-teks-redup">Agen menulis pertanyaan yang sama untuk semuanya, lalu membandingkan total sebenarnya. Tidak ada yang terkirim sebelum kalian berdua setuju.</p>
      </div>
      <div className="flex flex-col gap-2">
        <p className="t-kecil text-teks-redup">Katering simulasi di {data.rencana.kota_kab}</p>
        <ul className="flex flex-col gap-2">
          {katering.map((v) => (
            <BarisKatering key={v.id} nama={v.nama} />
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Tombol disabled={sibuk !== null} onClick={() => void jalankanAgen(katering.length)}>
          Tanya {sebutKatering(katering.length)}
        </Tombol>
        <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => void jalankanAgen(1)}>
          Satu vendor saja
        </Tombol>
      </div>
    </li>
  );
}

function BarisKatering({ nama, onKeluarkan, mati }: { nama: string; onKeluarkan?: () => void; mati?: boolean }) {
  return (
    <li className="flex min-h-12 items-center gap-3 rounded-kontrol bg-permukaan-2 py-1.5 pr-2 pl-3.5">
      <Store className="size-5 shrink-0 text-merek" aria-hidden />
      <span className="min-w-0 flex-1 font-semibold wrap-break-word">{nama}</span>
      {onKeluarkan ? (
        <Tombol jenis="garis" disabled={mati} onClick={onKeluarkan} aria-label={`Keluarkan ${nama}`} className="w-12 shrink-0 px-0 text-sm sm:w-auto sm:px-4">
          <X className="size-4" aria-hidden />
          <span className="hidden sm:inline">Keluarkan</span>
        </Tombol>
      ) : null}
    </li>
  );
}

/** Satu pertanyaan untuk beberapa katering. Disetujui dan dikirim sekaligus, tetapi tiap katering bisa dikeluarkan dulu. */
export function KartuKelompok({ kelompokId }: { kelompokId: string }) {
  const { data, sibuk, kirimKelompok, keluarkanVendor, jalankanAgen } = useDataRencana();
  const r = data.rencana;
  const pesan = pesanKelompok(r, kelompokId);
  const dituju = { kelompokId };
  const bisaSkip = useBisaSkip("pesan_vendor", dituju);
  const nama = pesan.map((p) => p.vendor_nama_bebas ?? "Vendor");
  const isi = isiBersama(pesan);
  const jumlahAwal = kateringBersama(r, data.vendor).length;
  const adaYangKeluar = pesan.length < jumlahAwal;

  if (sibuk === "kirim") {
    return (
      <>
        <PesanKeluar pesan={{ ...pesan[0], isi: isi ?? pesan[0].isi }} untuk={nama} proses />
        <ProsesKirim saluran="simulasi" vendor={nama.join(", ")} />
      </>
    );
  }

  return (
    <li className={gayaKartu}>
      <div>
        <h2 className="t-h3">Pertanyaan untuk {sebutKatering(pesan.length)}</h2>
        <p className="t-kecil text-teks-redup">Lewat vendor simulasi. Belum terkirim.</p>
      </div>

      <ul aria-label="Katering yang akan ditanyai" className="flex flex-col gap-2">
        {pesan.map((p, i) => (
          <BarisKatering key={p.id} nama={nama[i]} mati={sibuk !== null} onKeluarkan={() => void keluarkanVendor(p)} />
        ))}
      </ul>

      {isi !== null ? (
        <div className="flex flex-col gap-2">
          <p className="rounded-kontrol bg-merek-pucat p-4 whitespace-pre-line wrap-break-word">{isi}</p>
          {pesan.length > 1 ? <p className="t-kecil text-teks-redup">Isinya sama untuk semua. Hanya nama kateringnya yang berbeda.</p> : null}
        </div>
      ) : (
        pesan.map((p, i) => (
          <div key={p.id} className="flex flex-col gap-2">
            <p className="t-kecil font-semibold">{nama[i]}</p>
            <p className="rounded-kontrol bg-merek-pucat p-4 whitespace-pre-line wrap-break-word">{p.isi}</p>
          </div>
        ))
      )}

      <p className="t-kecil flex items-center gap-3">
        <Lock className="size-5 shrink-0 text-aman" aria-hidden />
        Tabungan, gaji, dan batas dana kalian tidak ikut dikirim.
      </p>

      <div className="flex flex-col gap-4 border-t border-garis pt-5">
        <DaftarSetuju objek="pesan_vendor" objekId={dituju} />
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {setujuBerdua(r, "pesan_vendor", dituju) ? (
            <Tombol disabled={sibuk !== null} onClick={() => void kirimKelompok(kelompokId)}>
              Kirim ke {sebutKatering(pesan.length)}
            </Tombol>
          ) : (
            <TombolSetuju objek="pesan_vendor" objekId={dituju} kata={pesan.length > 1 ? "Setujui semua" : "Setujui"} />
          )}
          <TombolSkip objek="pesan_vendor" objekId={dituju} />
          {adaYangKeluar ? (
            <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => void jalankanAgen(jumlahAwal)}>
              Tanya {sebutKatering(jumlahAwal)} lagi
            </Tombol>
          ) : null}
        </div>
        <p className="t-kecil text-teks-redup">
          Setelah kalian berdua setuju, tombol kirim muncul di sini.{adaYangKeluar ? " Menambah katering lagi membuat pesan baru, jadi persetujuannya diulang." : ""}
          {bisaSkip ? ` ${CATATAN_SKIP}` : ""}
        </p>
      </div>
    </li>
  );
}
