"use client";

import { Check, Lock, Printer, X } from "lucide-react";
import { Ilustrasi } from "@/komponen/beranda/bagian";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useDataRencana } from "@/data/rencana";
import type { RingkasanKeluarga } from "@/data/tipe";
import { namaBiaya, pihakDenganPeran, setujuBerdua, skenarioSepakat, skenarioTarget, skenarioUsulan, sudahSampai } from "@/data/turunan";
import { AktivitasAgen } from "@/komponen/kerangka/AktivitasAgen";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { PerluRencana } from "@/komponen/kerangka/PerluRencana";
import { PilVersi } from "@/komponen/kerangka/PilStatus";
import { Pil } from "@/komponen/ui/Pil";
import { BarisNilai, Garis, Kartu } from "@/komponen/ui/Kartu";
import { CATATAN_SKIP, DaftarSetuju, TombolSetuju, TombolSkip, useBisaSkip } from "@/komponen/ui/Persetujuan";
import { Muncul } from "@/komponen/ui/Muncul";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";
import { persenDariBp, rupiahSingkat } from "@/lib/format";

export function IsiPersetujuan() {
  return (
    <PerluRencana judul="Persetujuan" kembali="/penawaran" tema="persetujuan">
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

function Kepala({ judul }: { judul: string }) {
  return (
    <KepalaHalaman
      judul={judul}
      kembali="/penawaran"
      tema="persetujuan"
      pil={
        <>
          <PilVersi />
          <AktivitasAgen />
        </>
      }
    />
  );
}

function TombolRingkasanKeluarga() {
  const { ambilRingkasanKeluarga } = useDataRencana();
  const dialog = useRef<HTMLDialogElement>(null);
  const [ringkasan, setRingkasan] = useState<RingkasanKeluarga | null>(null);
  const [memuat, setMemuat] = useState(false);

  async function buka() {
    setMemuat(true);
    const h = await ambilRingkasanKeluarga();
    setMemuat(false);
    if (h) {
      setRingkasan(h);
      dialog.current?.showModal();
    }
  }

  return (
    <>
      <Tombol jenis="garis" penuh disabled={memuat} onClick={() => void buka()}>
        <Printer className="size-4" aria-hidden />
        {memuat ? "Menyiapkan..." : "Cetak ringkasan keluarga"}
      </Tombol>
      <dialog
        ref={dialog}
        aria-label="Ringkasan untuk keluarga"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="panel-samping fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[600px] bg-permukaan text-teks shadow-kertas"
      >
        {ringkasan ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-garis py-4 pr-3 pl-5 md:pl-7">
              <div>
                <h2 className="t-h2">{ringkasan.judul}</h2>
                <p className="t-mini text-teks-redup">
                  Versi {ringkasan.versi} · {ringkasan.kota_kab} · Target {ringkasan.target_tamu} tamu
                </p>
              </div>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                aria-label="Tutup"
                className="inline-flex size-11 items-center justify-center rounded-full hover:bg-permukaan-2"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5 md:p-7">
              <p className="t-kecil flex items-center gap-2.5 rounded-kontrol bg-aman-pucat p-3.5 text-aman">
                <Lock className="size-4 shrink-0" aria-hidden />
                {ringkasan.catatan_privasi}
              </p>

              <div className="flex flex-col gap-2">
                <h3 className="t-h3">Perbandingan skenario</h3>
                <ul className="flex flex-col gap-2">
                  {ringkasan.skenario.map((s) => (
                    <li key={s.id} className="rounded-kontrol bg-permukaan-2 p-3.5">
                      <BarisNilai label={`${s.label} (${s.jumlah_tamu} tamu)`} nilai={rupiahSingkat(s.biaya_pesta)} />
                      <p className="t-mini mt-1 text-teks-redup">
                        Sisa dana {rupiahSingkat(s.sisa_dana)} · Siap dana rumah {s.bulan_menunggu === null ? "belum cukup" : `${s.bulan_menunggu} bulan`}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {ringkasan.temuan_penawaran_vendor.length ? (
                <div className="flex flex-col gap-2">
                  <h3 className="t-h3">Rincian penawaran vendor</h3>
                  {ringkasan.temuan_penawaran_vendor.map((v, idx) => (
                    <div key={`${v.vendor_nama}-${idx}`} className="flex flex-col gap-1.5 rounded-kontrol border border-garis p-3.5">
                      <p className="font-semibold">{v.vendor_nama}</p>
                      {v.biaya.map((b) => (
                        <BarisNilai key={b.id} label={namaBiaya(b.jenis)} nilai={b.nilai === null ? "Tanyakan" : rupiahSingkat(b.nilai)} />
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-col gap-2">
                <h3 className="t-h3">Hal yang dijaga tiap pihak</h3>
                {ringkasan.pihak.map((p) => (
                  <div key={p.id} className="rounded-kontrol bg-permukaan-2 p-3.5">
                    <p className="font-semibold">{p.nama}</p>
                    <p className="t-mini text-teks-redup">Wajib: {p.masukan?.wajib.length ? p.masukan.wajib.join(", ") : "-"}</p>
                    <p className="t-mini text-teks-redup">Bisa ditawar: {p.masukan?.bisa_ditawar.length ? p.masukan.bisa_ditawar.join(", ") : "-"}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-garis p-4 md:px-7">
              <Tombol penuh onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden />
                Cetak / Simpan sebagai PDF
              </Tombol>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

function Memilih() {
  const { data, peran, sibuk, kunci } = useDataRencana();
  const router = useRouter();
  const r = data.rencana;
  // pilihan yang sudah disetujui salah satu calon ditampilkan lebih dulu supaya calon lain menilai hal yang sama
  const sudahDipilih = r.persetujuan.findLast((s) => s.versi === r.versi && s.objek === "rencana_akhir" && s.keputusan === "setuju")?.objek_id;
  // Pilihan awal ditetapkan sekali. Persetujuan pasangan yang datang belakangan tidak boleh mengganti
  // angka di layar tepat sebelum tombol setuju ditekan.
  const [pilihan, setPilihan] = useState<string | null>(() => sudahDipilih ?? skenarioUsulan(r)?.id ?? null);
  const s = r.skenario.find((x) => x.id === pilihan) ?? skenarioUsulan(r) ?? skenarioTarget(r);
  const bisaSkip = useBisaSkip("rencana_akhir", s?.id ?? null);
  if (!s) return null;
  const usulan = skenarioUsulan(r);
  const danaKurang = !s.detail_hitung.sanggup_dibayar;
  const lain = pihakDenganPeran(r, peran === "calon_a" ? "calon_b" : "calon_a");
  const pilihanLain = r.persetujuan.findLast((x) => x.versi === r.versi && x.objek === "rencana_akhir" && x.keputusan === "setuju" && x.pihak_id === lain.id)?.objek_id;
  const bedaPilihan = pilihanLain === s.id ? undefined : r.skenario.find((x) => x.id === pilihanLain);
  return (
    <>
      <Kepala judul="Pilih, lalu setujui berdua" />
      <IsiHalaman>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <fieldset className="flex flex-col gap-3 lg:w-[59%] lg:shrink-0 md:gap-4">
            <legend className="sr-only">Pilih besar pesta</legend>
            {r.skenario.map((x, i) => {
              const ya = x.id === s.id;
              const terbaik = x.id === usulan?.id;
              return (
                <Muncul key={x.id} tunda={i * 0.07} className="flex flex-1">
                  <label
                    className={`flex flex-1 cursor-pointer items-center gap-3 rounded-kartu p-4 shadow-kertas transition-colors md:gap-[18px] md:px-7 md:py-6 ${
                      terbaik ? `bg-aman-pucat border-aman ${ya ? "border-[2.5px]" : "border"}` : `bg-permukaan ${ya ? "border-[2.5px] border-merek" : "border border-garis hover:border-garis-kuat"}`
                    }`}
                  >
                    <input type="radio" name="pilihan" value={x.id} checked={ya} disabled={sibuk !== null} onChange={() => setPilihan(x.id)} className="peer sr-only" />
                    <span
                      className={`inline-flex size-[26px] shrink-0 items-center justify-center rounded-full transition-colors duration-200 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-merek ${
                        ya ? "bg-merek text-di-atas-merek" : "border-2 border-garis-kuat"
                      }`}
                    >
                      {ya ? <Check className="letup size-4" strokeWidth={3} aria-hidden /> : null}
                    </span>
                    <span className="flex-1">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold md:t-h3">{x.label}</span>
                        {terbaik ? <Pil nada="terbaik">Usulan agen</Pil> : null}
                      </span>
                      <span className="text-teks-redup">
                        Sisa dana {rupiahSingkat(x.sisa_dana)}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className={`block t-h3 md:t-h2 whitespace-nowrap ${x.detail_hitung.sanggup_dibayar ? (ya ? "text-merek" : "") : "text-buruk"}`}>
                        {rupiahSingkat(x.biaya_pesta)}
                      </span>
                      <span className={`t-kecil block ${x.bulan_menunggu === null || x.detail_hitung.lewat_batas_tunggu ? "text-buruk" : "text-teks-redup"}`}>
                        {x.bulan_menunggu === null ? "Dana kurang" : `Dana rumah ${x.bulan_menunggu} bulan`}
                      </span>
                    </span>
                  </label>
                </Muncul>
              );
            })}
          </fieldset>

          <Kartu tunda={0.12} className="flex-1">
            <h2 key={s.id} className="muncul t-h2">
              {rupiahSingkat(s.biaya_pesta)}, {s.jumlah_tamu} tamu
            </h2>
            <DaftarSetuju objek="rencana_akhir" objekId={s.id} />
            {bedaPilihan ? (
              <p role="status" className="t-kecil rounded-kontrol bg-merek-pucat p-3.5">
                {lain.nama} menyetujui pilihan lain: {bedaPilihan.label} ({rupiahSingkat(bedaPilihan.biaya_pesta)}).
              </p>
            ) : null}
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
              <TombolSkip objek="rencana_akhir" objekId={s.id} penuh mati={danaKurang} />
              <TombolRingkasanKeluarga />
              <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => router.push("/profil")}>
                Ubah syarat
              </Tombol>
            </div>
            <p className={`t-kecil ${danaKurang ? "rounded-kontrol bg-buruk-pucat p-3.5" : "text-teks-redup"}`}>
              {danaKurang
                ? "Pilihan ini memakai dana darurat, jadi belum bisa disetujui. Ubah syarat dulu."
                : `Rencana terkunci setelah kalian berdua menyetujui pilihan yang sama.${bisaSkip ? ` ${CATATAN_SKIP}` : ""}`}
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
      <Kepala judul="Rencana terkunci" />
      <IsiHalaman>
        <Muncul sebagai="section" className="relative h-[420px] overflow-hidden rounded-kartu bg-adegan-malam md:h-[540px]">
          <div className="absolute bottom-0 left-1/2 aspect-[1536/864] w-[768px] -translate-x-[70%] md:w-full md:-translate-x-1/2">
            <Ilustrasi nama="rumah" alt="Rumah dengan jendela menyala di malam hari" sizes="(min-width: 768px) 1248px, 768px" />
          </div>
          <div className="relative z-10 flex max-w-[560px] flex-col gap-2 p-5 md:p-12">
            <h2 className="t-h1 text-di-atas-band">Kalian sudah sepakat</h2>
            {!s ? null : (
              <p className="t-lead text-band-redup">
                Biaya pesta {rupiahSingkat(s.biaya_pesta)}, sisa dana {rupiahSingkat(s.sisa_dana)}.
              </p>
            )}
          </div>
        </Muncul>
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          <Kartu judul="Isi rencana" className="lg:w-[61%] lg:shrink-0">
            {s ? (
              <>
                <BarisNilai label="Pilihan" nilai={s.label} />
                <BarisNilai label="Biaya pesta" nilai={rupiahSingkat(s.biaya_pesta)} />
                {s.bulan_menunggu === null ? null : <BarisNilai label="Dana awal rumah siap" nilai={`${s.bulan_menunggu} bulan`} />}
                <BarisNilai label="Cicilan setelah promo" nilai={rupiahSingkat(s.cicilan_lanjut)} />
              </>
            ) : null}
            {r.rencana_kpr ? <BarisNilai label="Uang muka rumah" nilai={persenDariBp(r.rencana_kpr.uang_muka_bp)} /> : null}
          </Kartu>
          <Kartu judul="Persetujuan" tunda={0.08} className="flex-1">
            <DaftarSetuju objek="rencana_akhir" objekId={s?.id ?? null} />
            <TombolRingkasanKeluarga />
            <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => void versiBaru()}>
              Buat versi baru
            </Tombol>
          </Kartu>
        </div>
      </IsiHalaman>
    </>
  );
}
