"use client";

import { Check, MessageSquare, TriangleAlert } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { BarisNilai, Garis, Kartu } from "@/komponen/ui/Kartu";
import { Tulang } from "@/komponen/ui/Kosong";
import { Pil } from "@/komponen/ui/Pil";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";
import { BALASAN_VENDOR, PILIHAN_AKHIR, RINCIAN_BIAYA, SKENARIO_BROSUR } from "@/data/contoh";
import { useRencana } from "@/data/rencana";
import { rupiahSingkat } from "@/lib/format";

/**
 * Empat keadaan: kosong (belum ada pesan), memuat (menunggu balasan),
 * gagal (layanan AI tidak menjawab), dan isi. Keadaan gagal bisa dilihat
 * lewat /penawaran?keadaan=gagal untuk pengujian.
 */
export function IsiPenawaran() {
  const { pesanTerkirim, balasanTerbaca, tandai } = useRencana();
  const paksaGagal = useSearchParams().get("keadaan") === "gagal";
  const [cobaLagi, setCobaLagi] = useState(false);

  useEffect(() => {
    if (!pesanTerkirim || balasanTerbaca || (paksaGagal && !cobaLagi)) return;
    const t = setTimeout(() => tandai("balasanTerbaca"), 1600);
    return () => clearTimeout(t);
  }, [pesanTerkirim, balasanTerbaca, paksaGagal, cobaLagi, tandai]);

  if (paksaGagal && !cobaLagi) return <Gagal onCobaLagi={() => setCobaLagi(true)} />;
  if (!pesanTerkirim) return <Kosong />;
  if (!balasanTerbaca) return <Memuat />;
  return <Isi />;
}

function Isi() {
  const router = useRouter();
  const usulan = PILIHAN_AKHIR.find((p) => p.id === "250");
  return (
    <>
      <KepalaHalaman judul="Ada Rp15 juta di luar brosur" kembali="/pesan" pil={<Pil nada="merek">Vendor simulasi</Pil>} />
      <IsiHalaman>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <Kartu className="lg:w-[56%] lg:shrink-0">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-merek-pucat text-merek">
                <MessageSquare className="size-5" aria-hidden />
              </span>
              <h2 className="t-h2">Balasan vendor</h2>
            </div>
            <ul className="flex flex-col gap-2.5">
              {BALASAN_VENDOR.map((k) => (
                <li
                  key={k.teks}
                  className={`flex items-center gap-3 rounded-kontrol px-4 py-3.5 ${
                    k.tambahan ? "bg-aksen-pucat" : k.tanyakan ? "bg-merek-pucat" : "bg-permukaan-2"
                  }`}
                >
                  <span className="flex-1">{k.teks}</span>
                  {k.tambahan ? <span className="font-bold text-aksen-teks whitespace-nowrap">+ {rupiahSingkat(k.tambahan)}</span> : null}
                  {k.tanyakan ? <span className="font-bold text-merek">Tanyakan</span> : null}
                </li>
              ))}
            </ul>
          </Kartu>
          <Kartu className="flex-1">
            <div>
              <p className="text-teks-redup">Biaya sebenarnya</p>
              <p className="t-angka">{rupiahSingkat(RINCIAN_BIAYA.sebenarnya)}</p>
            </div>
            <div className="flex flex-col gap-3.5">
              {RINCIAN_BIAYA.dasar.map((b) => (
                <BarisNilai key={b.label} label={b.label} nilai={rupiahSingkat(b.nilai)} />
              ))}
              <BarisNilai label="Harga brosur" nilai={rupiahSingkat(RINCIAN_BIAYA.brosur)} />
              <Garis />
              {RINCIAN_BIAYA.tambahan.map((b) => (
                <BarisNilai key={b.label} label={b.label} nilai={rupiahSingkat(b.nilai)} nada="tambahan" />
              ))}
            </div>
            <div>
              <Pil nada="buruk">KPR mundur ke {RINCIAN_BIAYA.bulanSiap} bulan</Pil>
            </div>
          </Kartu>
        </div>

        {usulan ? (
          <section className="flex flex-col gap-4 rounded-kartu bg-band p-5 text-di-atas-band md:flex-row md:items-center md:gap-8 md:p-9">
            <div className="flex-1">
              <h2 className="t-h2">{usulan.judul}</h2>
              <p className="text-band-redup">Biaya kembali {rupiahSingkat(usulan.biayaPesta)} dan rumah tetap sesuai batas.</p>
            </div>
            <p className="flex items-baseline gap-3.5">
              <span className="t-h3 text-band-redup line-through">{RINCIAN_BIAYA.bulanSiap} bulan</span>
              <span className="t-h1">{usulan.bulanSiap} bulan</span>
            </p>
            <Tombol onClick={() => router.push("/persetujuan")}>Lihat usulan</Tombol>
          </section>
        ) : null}
      </IsiHalaman>
    </>
  );
}

function Kosong() {
  return (
    <>
      <KepalaHalaman judul="Belum ada penawaran" kembali="/skenario" />
      <IsiHalaman>
        <section className="relative flex min-h-[560px] flex-col overflow-hidden rounded-kartu bg-adegan-amplop md:min-h-[520px] md:justify-center">
          <Image
            src="/gambar/amplop.webp"
            alt=""
            width={1536}
            height={864}
            sizes="(min-width: 768px) 1106px, 640px"
            className="absolute bottom-[-12px] left-1/2 w-[640px] max-w-none -translate-x-[62%] md:top-[-8px] md:bottom-auto md:left-auto md:right-0 md:w-[1106px] md:translate-x-0"
          />
          <div className="relative z-10 flex max-w-[440px] flex-col gap-4 p-5 md:ml-12 md:gap-5 md:p-0">
            <h2 className="t-h1 text-tinta-adegan">Amplopnya masih kosong</h2>
            <p className="t-lead text-tinta-adegan">Tulis pesan ke vendor untuk melihat harga lengkapnya.</p>
            <div>
              <TautanTombol href="/pesan" jenis="merek">
                Tulis pesan vendor
              </TautanTombol>
            </div>
          </div>
        </section>
      </IsiHalaman>
    </>
  );
}

function Memuat() {
  return (
    <>
      <KepalaHalaman judul="Menunggu balasan vendor" kembali="/pesan" pil={<Pil nada="perhatian">Agen bekerja</Pil>} />
      <IsiHalaman>
        <div role="status" aria-live="polite" className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <Kartu className="lg:w-[56%] lg:shrink-0">
            <Tulang className="h-8 w-52" />
            {[0, 1, 2, 3, 4].map((i) => (
              <Tulang key={i} className="h-12 w-full" />
            ))}
          </Kartu>
          <Kartu className="flex-1">
            <Tulang className="h-5 w-32" />
            <Tulang className="h-12 w-48" />
            {[0, 1, 2, 3].map((i) => (
              <Tulang key={i} className="h-5 w-full" />
            ))}
          </Kartu>
          <span className="sr-only">Agen sedang membaca balasan vendor</span>
        </div>
      </IsiHalaman>
    </>
  );
}

function Gagal({ onCobaLagi }: { onCobaLagi: () => void }) {
  const terpilih = SKENARIO_BROSUR.find((s) => s.id === "300");
  return (
    <>
      <KepalaHalaman judul="Balasan belum terbaca" kembali="/pesan" pil={<Pil nada="buruk">Gagal dibaca</Pil>} />
      <IsiHalaman>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <Kartu className="lg:w-[61%] lg:shrink-0">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-buruk-pucat text-buruk">
              <TriangleAlert className="size-7" aria-hidden />
            </span>
            <div>
              <h2 className="t-h2">Layanan AI tidak menjawab</h2>
              <p className="text-teks-redup">Balasan vendor sudah tersimpan. Kalian bisa mencoba lagi atau melihat contoh rekaman.</p>
            </div>
            <div className="flex flex-col gap-3 md:flex-row">
              <Tombol onClick={onCobaLagi}>Coba lagi</Tombol>
              <Tombol jenis="garis" onClick={onCobaLagi}>
                Lihat contoh rekaman
              </Tombol>
            </div>
          </Kartu>
          {terpilih ? (
            <Kartu judul="Rencana tersimpan" className="flex-1">
              <BarisNilai label="Jumlah tamu" nilai={String(terpilih.tamu)} />
              <BarisNilai label="Biaya pesta" nilai={rupiahSingkat(terpilih.biayaPesta)} />
              <BarisNilai label="Dana awal KPR siap" nilai={`${terpilih.bulanSiap} bulan`} />
              <p className="t-kecil flex items-center gap-2 font-semibold text-aman">
                <Check className="size-[18px]" aria-hidden />
                Hitungan tidak berubah
              </p>
            </Kartu>
          ) : null}
        </div>
      </IsiHalaman>
    </>
  );
}
