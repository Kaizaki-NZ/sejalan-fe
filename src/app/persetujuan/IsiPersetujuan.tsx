"use client";

import { Check, FileText, Layers, MessageSquare, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { PilVersi } from "@/komponen/kerangka/PilStatus";
import { BarisNilai, Garis, Kartu } from "@/komponen/ui/Kartu";
import { DaftarSetuju } from "@/komponen/ui/Persetujuan";
import { Tombol } from "@/komponen/ui/Tombol";
import { CICILAN_TERPILIH, PILIHAN_AKHIR, RIWAYAT_AGEN } from "@/data/contoh";
import { useRencana } from "@/data/rencana";
import { rupiahSingkat } from "@/lib/format";

const IKON = { lapis: Layers, orang: Users, pesan: MessageSquare, nota: FileText };

export function IsiPersetujuan() {
  const { sudahLengkap, pilihan, persetujuan, setujui } = useRencana();
  const terkunci = sudahLengkap("rencana_akhir");

  // Demo: Dina menyetujui ulang versi baru setelah jeda singkat, seperti pasangan yang membuka tautannya.
  const dinaBelum = !persetujuan.rencana_akhir.dina;
  useEffect(() => {
    if (!dinaBelum) return;
    const t = setTimeout(() => setujui("rencana_akhir", "dina"), 1800);
    return () => clearTimeout(t);
  }, [dinaBelum, pilihan, setujui]);

  return terkunci ? <Terkunci /> : <Memilih />;
}

function Memilih() {
  const { pilihan, pilih, persetujuan, setujui } = useRencana();
  const p = PILIHAN_AKHIR.find((x) => x.id === pilihan) ?? PILIHAN_AKHIR[1];
  const dinaBelum = !persetujuan.rencana_akhir.dina;
  return (
    <>
      <KepalaHalaman judul={dinaBelum ? "Menunggu Dina" : "Tinggal menunggu Raka"} kembali="/penawaran" pil={<PilVersi />} />
      <IsiHalaman>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <fieldset className="flex flex-col gap-3 lg:w-[59%] lg:shrink-0 md:gap-4">
            <legend className="sr-only">Pilih besar pesta</legend>
            {PILIHAN_AKHIR.map((x) => {
              const ya = x.id === pilihan;
              return (
                <label
                  key={x.id}
                  className={`flex flex-1 cursor-pointer items-center gap-3 rounded-kartu border bg-permukaan p-4 shadow-kertas transition-colors md:gap-[18px] md:px-7 md:py-6 ${
                    ya ? "border-[2.5px] border-merek" : "border-garis hover:border-garis-kuat"
                  }`}
                >
                  <input type="radio" name="pilihan" value={x.id} checked={ya} onChange={() => pilih(x.id)} className="peer sr-only" />
                  <span
                    className={`inline-flex size-[26px] shrink-0 items-center justify-center rounded-full peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-merek ${
                      ya ? "bg-merek text-di-atas-merek" : "border-2 border-garis-kuat"
                    }`}
                  >
                    {ya ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold md:t-h3">{x.judul}</span>
                    <span className="text-teks-redup">Pesta {rupiahSingkat(x.biayaPesta)}</span>
                  </span>
                  <span className="text-right">
                    <span className={`block t-h3 md:t-h2 ${ya ? "text-merek" : ""}`}>{x.bulanSiap} bulan</span>
                    <span className="t-kecil hidden text-teks-redup md:block">dana awal KPR siap</span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          <Kartu className="flex-1">
            <h2 className="t-h2">
              {rupiahSingkat(p.biayaPesta)}, {p.judul.split(",")[0]}
            </h2>
            <DaftarSetuju objek="rencana_akhir" />
            {dinaBelum ? <p className="t-kecil rounded-kontrol bg-aksen-pucat p-3">Pilihan berubah, jadi persetujuan diulang dari awal.</p> : null}
            <Garis />
            <BarisNilai label="Cicilan masa promo" nilai={rupiahSingkat(CICILAN_TERPILIH.awal)} />
            <BarisNilai label="Setelah promo" nilai={rupiahSingkat(CICILAN_TERPILIH.lanjut)} />
            <div className="flex flex-col gap-2.5 pt-2">
              <Tombol penuh onClick={() => setujui("rencana_akhir")}>
                Setujui sebagai Raka
              </Tombol>
              <TombolUbah />
            </div>
          </Kartu>
        </div>
        <Riwayat />
      </IsiHalaman>
    </>
  );
}

function TombolUbah() {
  const router = useRouter();
  return (
    <Tombol jenis="garis" penuh onClick={() => router.push("/profil")}>
      Ubah syarat
    </Tombol>
  );
}

function Terkunci() {
  const { pilihan, aturUlang } = useRencana();
  const router = useRouter();
  const p = PILIHAN_AKHIR.find((x) => x.id === pilihan) ?? PILIHAN_AKHIR[1];
  return (
    <>
      <KepalaHalaman judul="Rencana terkunci" kembali="/penawaran" pil={<PilVersi />} pemandangan={false} />
      <IsiHalaman>
        <section className="relative h-[420px] overflow-hidden rounded-kartu bg-adegan-malam md:h-[540px]">
          <Image
            src="/gambar/malam.webp"
            alt="Pengantin berjalan pulang ke rumah yang jendelanya menyala"
            width={1536}
            height={864}
            sizes="(min-width: 768px) 1248px, 768px"
            className="absolute bottom-0 left-1/2 w-[768px] max-w-none -translate-x-[73%] md:w-full md:max-w-full md:translate-x-[-50%]"
          />
          <div className="relative z-10 flex max-w-[560px] flex-col gap-2 p-5 md:p-12">
            <h2 className="t-h1 text-di-atas-band">Kalian sudah sepakat</h2>
            <p className="t-lead text-band-redup">Dana awal KPR siap dalam {p.bulanSiap} bulan.</p>
          </div>
        </section>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <Kartu judul="Isi rencana" className="lg:w-[61%] lg:shrink-0">
            <BarisNilai label="Jumlah tamu" nilai={p.judul.replace(" tamu", "")} />
            <BarisNilai label="Biaya pesta" nilai={rupiahSingkat(p.biayaPesta)} />
            <BarisNilai label="Uang muka rumah" nilai="20%" />
            <BarisNilai label="Cicilan setelah promo" nilai={rupiahSingkat(CICILAN_TERPILIH.lanjut)} />
          </Kartu>
          <Kartu judul="Persetujuan" className="flex-1">
            <DaftarSetuju objek="rencana_akhir" />
            <Tombol
              jenis="garis"
              penuh
              onClick={() => {
                aturUlang();
                router.push("/profil");
              }}
            >
              Buat versi baru
            </Tombol>
          </Kartu>
        </div>
      </IsiHalaman>
    </>
  );
}

function Riwayat() {
  return (
    <Kartu judul="Riwayat agen">
      <ol className="flex flex-col gap-3">
        {RIWAYAT_AGEN.map((r) => {
          const Ikon = IKON[r.ikon];
          return (
            <li key={r.teks} className="flex items-center gap-3.5">
              <span
                className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full ${r.manusia ? "bg-aksen text-di-atas-aksen" : "bg-merek-pucat text-merek"}`}
              >
                <Ikon className="size-5" aria-hidden />
              </span>
              <span className={`flex-1 ${r.manusia ? "font-semibold" : ""}`}>{r.teks}</span>
              <time className="t-kecil text-teks-redup tabular-nums">{r.jam}</time>
            </li>
          );
        })}
      </ol>
    </Kartu>
  );
}
