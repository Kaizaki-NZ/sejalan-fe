"use client";

import { Check } from "lucide-react";
import { Ilustrasi } from "@/komponen/beranda/bagian";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDataRencana } from "@/data/rencana";
import { setujuBerdua, skenarioSepakat, skenarioTarget, skenarioUsulan, sudahSampai } from "@/data/turunan";
import { AktivitasAgen } from "@/komponen/kerangka/AktivitasAgen";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { PerluRencana } from "@/komponen/kerangka/PerluRencana";
import { PilVersi } from "@/komponen/kerangka/PilStatus";
import { BarisNilai, Garis, Kartu } from "@/komponen/ui/Kartu";
import { DaftarSetuju, TombolSetuju } from "@/komponen/ui/Persetujuan";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";
import { persenDariBp, rupiahSingkat } from "@/lib/format";

export function IsiPersetujuan() {
  return (
    <PerluRencana judul="Persetujuan" kembali="/penawaran">
      <Muatan />
    </PerluRencana>
  );
}

function Muatan() {
  const { data } = useDataRencana();
  const r = data.rencana;
  if (r.status === "TERKUNCI") return <Terkunci />;
  if (r.status === "MENUNGGU_KUNCI") return <Memilih key={r.versi} />;
  const adaBalasan = sudahSampai(r, "MEMERIKSA_BIAYA");
  return (
    <>
      <Kepala judul="Usulan akhir belum ada" />
      <IsiHalaman>
        <Kartu className="items-start">
          <div>
            <h2 className="t-h2">{adaBalasan ? "Agen belum selesai membaca balasan" : "Selesaikan langkah sebelumnya dulu"}</h2>
            <p className="text-teks-redup">Pilihan akhir muncul setelah agen menghitung biaya sebenarnya dari balasan vendor.</p>
          </div>
          <TautanTombol href={adaBalasan ? "/penawaran" : "/skenario"}>{adaBalasan ? "Buka penawaran" : "Buka skenario"}</TautanTombol>
        </Kartu>
      </IsiHalaman>
    </>
  );
}

function Kepala({ judul, pemandangan }: { judul: string; pemandangan?: boolean }) {
  return (
    <KepalaHalaman
      judul={judul}
      kembali="/penawaran"
      pemandangan={pemandangan}
      pil={
        <>
          <PilVersi />
          <AktivitasAgen />
        </>
      }
    />
  );
}

function Memilih() {
  const { data, sibuk, kunci } = useDataRencana();
  const router = useRouter();
  const r = data.rencana;
  // pilihan yang sudah disetujui salah satu calon ditampilkan lebih dulu supaya calon lain menilai hal yang sama
  const sudahDipilih = r.persetujuan.findLast((s) => s.versi === r.versi && s.objek === "rencana_akhir" && s.keputusan === "setuju")?.objek_id;
  const [pilihan, setPilihan] = useState<string | null>(null);
  const s = r.skenario.find((x) => x.id === (pilihan ?? sudahDipilih)) ?? skenarioUsulan(r) ?? skenarioTarget(r);
  if (!s) return null;
  const usulan = skenarioUsulan(r);
  const danaKurang = !s.detail_hitung.sanggup_dibayar;
  return (
    <>
      <Kepala judul="Pilih, lalu setujui berdua" />
      <IsiHalaman>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <fieldset className="flex flex-col gap-3 lg:w-[59%] lg:shrink-0 md:gap-4">
            <legend className="sr-only">Pilih besar pesta</legend>
            {r.skenario.map((x) => {
              const ya = x.id === s.id;
              return (
                <label
                  key={x.id}
                  className={`flex flex-1 cursor-pointer items-center gap-3 rounded-kartu border bg-permukaan p-4 shadow-kertas transition-colors md:gap-[18px] md:px-7 md:py-6 ${
                    ya ? "border-[2.5px] border-merek" : "border-garis hover:border-garis-kuat"
                  }`}
                >
                  <input type="radio" name="pilihan" value={x.id} checked={ya} disabled={sibuk !== null} onChange={() => setPilihan(x.id)} className="peer sr-only" />
                  <span
                    className={`inline-flex size-[26px] shrink-0 items-center justify-center rounded-full peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-merek ${
                      ya ? "bg-merek text-di-atas-merek" : "border-2 border-garis-kuat"
                    }`}
                  >
                    {ya ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold md:t-h3">{x.label}</span>
                    <span className="text-teks-redup">
                      Sisa dana {rupiahSingkat(x.sisa_dana)}
                      {x.id === usulan?.id ? ", usulan agen" : ""}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className={`block t-h3 md:t-h2 whitespace-nowrap ${x.detail_hitung.sanggup_dibayar ? (ya ? "text-merek" : "") : "text-buruk"}`}>{rupiahSingkat(x.biaya_pesta)}</span>
                    <span className={`t-kecil block ${x.bulan_menunggu === null || x.detail_hitung.lewat_batas_tunggu ? "text-buruk" : "text-teks-redup"}`}>{x.bulan_menunggu === null ? "Dana kurang" : `Dana KPR ${x.bulan_menunggu} bulan`}</span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          <Kartu className="flex-1">
            <h2 className="t-h2">
              {rupiahSingkat(s.biaya_pesta)}, {s.jumlah_tamu} tamu
            </h2>
            <DaftarSetuju objek="rencana_akhir" objekId={s.id} />
            <Garis />
            <BarisNilai label="Cicilan masa promo" nilai={rupiahSingkat(s.cicilan_awal)} />
            <BarisNilai label="Setelah promo" nilai={rupiahSingkat(s.cicilan_lanjut)} />
            {s.rasio_bp === null ? null : <BarisNilai label="Bagian dari gaji" nilai={persenDariBp(s.rasio_bp)} />}
            <div className="flex flex-col gap-2.5 pt-2">
              {setujuBerdua(r, "rencana_akhir", s.id) ? (
                <Tombol penuh disabled={sibuk !== null} onClick={() => void kunci()}>
                  Kunci rencana
                </Tombol>
              ) : (
                <TombolSetuju objek="rencana_akhir" objekId={s.id} kata="Setujui" penuh mati={danaKurang} />
              )}
              <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => router.push("/profil")}>
                Ubah syarat
              </Tombol>
            </div>
            <p className={`t-kecil ${danaKurang ? "rounded-kontrol bg-buruk-pucat p-3.5" : "text-teks-redup"}`}>
              {danaKurang ? "Pilihan ini memakai dana darurat, jadi belum bisa disetujui. Ubah syarat dulu." : "Rencana terkunci setelah kalian berdua menyetujui pilihan yang sama."}
            </p>
          </Kartu>
        </div>
      </IsiHalaman>
    </>
  );
}

function Terkunci() {
  const { data, sibuk, bukaVersiBaru } = useDataRencana();
  const router = useRouter();
  const r = data.rencana;
  const s = skenarioSepakat(r) ?? skenarioUsulan(r) ?? skenarioTarget(r);

  async function versiBaru() {
    if (await bukaVersiBaru()) router.push("/profil");
  }

  return (
    <>
      <Kepala judul="Rencana terkunci" pemandangan={false} />
      <IsiHalaman>
        <section className="relative h-[420px] overflow-hidden rounded-kartu bg-adegan-malam md:h-[540px]">
          <div className="absolute bottom-0 left-1/2 aspect-[1536/864] w-[768px] -translate-x-[70%] md:w-full md:-translate-x-1/2">
            <Ilustrasi nama="rumah" malam alt="Rumah dengan jendela menyala di malam hari" sizes="(min-width: 768px) 1248px, 768px" />
          </div>
          <div className="relative z-10 flex max-w-[560px] flex-col gap-2 p-5 md:p-12">
            <h2 className="t-h1 text-di-atas-band">Kalian sudah sepakat</h2>
            {!s ? null : <p className="t-lead text-band-redup">Biaya pesta {rupiahSingkat(s.biaya_pesta)}, sisa dana {rupiahSingkat(s.sisa_dana)}.</p>}
          </div>
        </section>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <Kartu judul="Isi rencana" className="lg:w-[61%] lg:shrink-0">
            {s ? (
              <>
                <BarisNilai label="Pilihan" nilai={s.label} />
                <BarisNilai label="Biaya pesta" nilai={rupiahSingkat(s.biaya_pesta)} />
                {s.bulan_menunggu === null ? null : <BarisNilai label="Dana awal KPR siap" nilai={`${s.bulan_menunggu} bulan`} />}
                <BarisNilai label="Cicilan setelah promo" nilai={rupiahSingkat(s.cicilan_lanjut)} />
              </>
            ) : null}
            {r.rencana_kpr ? <BarisNilai label="Uang muka rumah" nilai={persenDariBp(r.rencana_kpr.uang_muka_bp)} /> : null}
          </Kartu>
          <Kartu judul="Persetujuan" className="flex-1">
            <DaftarSetuju objek="rencana_akhir" objekId={s?.id ?? null} />
            <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => void versiBaru()}>
              Buat versi baru
            </Tombol>
          </Kartu>
        </div>
      </IsiHalaman>
    </>
  );
}
