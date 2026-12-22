"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDataRencana, type Perubahan } from "@/data/rencana";
import type { PengaturanPesta, ProfilDana, RencanaKpr } from "@/data/tipe";
import { pihakDenganPeran, sudahSampai } from "@/data/turunan";
import { AktivitasAgen } from "@/komponen/kerangka/AktivitasAgen";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { PerluRencana } from "@/komponen/kerangka/PerluRencana";
import { IsianAngka, IsianPilihan } from "@/komponen/ui/Isian";
import { Kartu } from "@/komponen/ui/Kartu";
import { Tombol } from "@/komponen/ui/Tombol";
import { rupiahSingkat } from "@/lib/format";
import { MasukanPihak, type DrafMasukan } from "./MasukanPihak";

const JUDUL = "Kondisi kalian";
const MAKS_RUPIAH = 100_000_000_000;
const WILAYAH = ["DKI Jakarta", "Kota Bogor", "Kab. Bogor", "Kota Depok", "Kota Tangerang", "Kab. Tangerang", "Kota Tangerang Selatan", "Kota Bekasi", "Kab. Bekasi"].map((w) => ({ nilai: w, label: w }));

const PROFIL_KOSONG: ProfilDana = { tabungan: 0, dana_darurat: 0, setoran_bulanan: 0, gaji_gabungan: 0, cicilan_lain: 0 };
const KPR_KOSONG: RencanaKpr = {
  jenis: "biasa",
  harga_rumah: 0,
  biaya_awal: 0,
  uang_muka_bp: 2000,
  tenor_tahun: 20,
  bunga_promo_bp: 700,
  lama_promo_tahun: 3,
  bunga_lanjut_bp: 1100,
  batas_rasio_bp: 3000,
};

const beda = (a: object, b: object) => JSON.stringify(a) !== JSON.stringify(b);

export function IsiProfil() {
  return (
    <PerluRencana judul={JUDUL} kembali="/">
      <Muatan />
    </PerluRencana>
  );
}

function Muatan() {
  const { data } = useDataRencana();
  // versi baru dari server berarti isian lama sudah tidak berlaku
  return <Formulir key={`${data.rencana.id}-${data.rencana.versi}`} />;
}

function Formulir() {
  const { data, contoh, peran, sibuk, simpan, bukaVersiBaru, aturUlang } = useDataRencana();
  const router = useRouter();
  const r = data.rencana;
  const pestaAwal: PengaturanPesta = {
    target_tamu: r.target_tamu,
    harga_per_tamu: r.harga_per_tamu,
    kebutuhan_lain: r.kebutuhan_lain,
    kota_kab: r.kota_kab,
    batas_tunggu_bulan: r.batas_tunggu_bulan,
  };
  const [pesta, setPesta] = useState(pestaAwal);
  const [profil, setProfil] = useState(r.profil_dana ?? PROFIL_KOSONG);
  const [kpr, setKpr] = useState(r.rencana_kpr ?? KPR_KOSONG);
  const [draf, setDraf] = useState<DrafMasukan | null>(null);

  const terkunci = r.status === "TERKUNCI";
  const mati = terkunci || contoh || sibuk !== null;

  async function lanjut() {
    const p: Perubahan = {};
    if (beda(pesta, pestaAwal)) p.pesta = pesta;
    if (beda(profil, r.profil_dana ?? {})) p.profil = profil;
    if (beda(kpr, r.rencana_kpr ?? {})) p.kpr = kpr;
    // draf hanya disimpan untuk peran yang menulisnya
    if (draf && draf.pihakId === pihakDenganPeran(r, peran).id) {
      const baris = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);
      p.masukan = { pihak_id: draf.pihakId, wajib: baris(draf.wajib), bisa_ditawar: baris(draf.bisaDitawar), batas_rahasia: draf.batas };
    }
    const berubah = Object.keys(p).length > 0;
    if (berubah && !(await simpan(p))) return;
    router.push(berubah && sudahSampai(r, "MEMERIKSA_BIAYA") ? "/penawaran" : "/skenario");
  }

  const rupiah = { satuan: "rupiah" as const, maks: MAKS_RUPIAH, disabled: mati };
  const dana = (k: keyof ProfilDana) => ({ ...rupiah, nilai: profil[k], onUbah: (n: number) => setProfil((s) => ({ ...s, [k]: n })) });
  return (
    <>
      <KepalaHalaman judul={JUDUL} kembali="/" pil={<AktivitasAgen />} />
      <IsiHalaman>
        {terkunci || contoh ? (
          <div className="flex flex-col gap-3 rounded-kartu bg-merek-pucat p-4 md:flex-row md:items-center md:px-5">
            <p className="flex-1">{contoh ? "Ini rekaman contoh, jadi angkanya tidak bisa diubah." : "Rencana sudah terkunci. Buat versi baru untuk mengubah angka."}</p>
            {contoh ? null : (
              <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => void bukaVersiBaru()}>
                Buat versi baru
              </Tombol>
            )}
          </div>
        ) : null}
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-7">
          <div className="flex flex-col gap-4 lg:w-[60%] lg:shrink-0 md:gap-7">
            <Kartu judul="Dana">
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-5">
                <IsianAngka label="Tabungan" {...dana("tabungan")} />
                <IsianAngka label="Dana darurat" {...dana("dana_darurat")} />
                <IsianAngka label="Setoran per bulan" {...dana("setoran_bulanan")} />
                <IsianAngka label="Gaji gabungan" {...dana("gaji_gabungan")} />
                <IsianAngka label="Cicilan lain" {...dana("cicilan_lain")} />
                <IsianAngka label="Batas menunggu dana rumah" satuan="bulan" maks={240} disabled={mati} nilai={pesta.batas_tunggu_bulan} onUbah={(n) => setPesta((s) => ({ ...s, batas_tunggu_bulan: n }))} />
              </div>
            </Kartu>
            <Kartu judul="Pesta">
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-5">
                <IsianAngka label="Jumlah tamu" satuan="tamu" maks={5000} disabled={mati} nilai={pesta.target_tamu} onUbah={(n) => setPesta((s) => ({ ...s, target_tamu: n }))} />
                <IsianPilihan label="Lokasi" pilihan={WILAYAH} disabled={mati} nilai={pesta.kota_kab} onUbah={(n) => setPesta((s) => ({ ...s, kota_kab: n }))} />
                <IsianAngka label="Harga per tamu" {...rupiah} nilai={pesta.harga_per_tamu} onUbah={(n) => setPesta((s) => ({ ...s, harga_per_tamu: n }))} />
                <IsianAngka label="Kebutuhan lain" {...rupiah} nilai={pesta.kebutuhan_lain} onUbah={(n) => setPesta((s) => ({ ...s, kebutuhan_lain: n }))} />
              </div>
            </Kartu>
            <Kartu judul="Rencana rumah">
              <p className="text-teks-redup">Dipakai untuk melihat dampak pesta ke KPR. Ini simulasi, bukan anjuran membeli rumah.</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-5">
                <IsianAngka label="Harga rumah" {...rupiah} nilai={kpr.harga_rumah} onUbah={(n) => setKpr((s) => ({ ...s, harga_rumah: n }))} />
                <IsianAngka label="Biaya awal" {...rupiah} nilai={kpr.biaya_awal} onUbah={(n) => setKpr((s) => ({ ...s, biaya_awal: n }))} />
                <IsianAngka label="Uang muka" satuan="%" maks={100} disabled={mati} nilai={Math.trunc(kpr.uang_muka_bp / 100)} onUbah={(n) => setKpr((s) => ({ ...s, uang_muka_bp: n * 100 }))} />
                <IsianAngka label="Tenor" satuan="tahun" maks={30} disabled={mati} nilai={kpr.tenor_tahun} onUbah={(n) => setKpr((s) => ({ ...s, tenor_tahun: n }))} />
              </div>
            </Kartu>
          </div>
          <div className="flex flex-1 flex-col gap-4 md:gap-7">
            <section className="flex flex-col gap-3.5 rounded-kartu bg-band p-5 text-di-atas-band md:gap-[18px] md:p-7">
              <p className="text-band-redup">Dana darurat yang dijaga</p>
              <p className="t-angka">{rupiahSingkat(profil.dana_darurat)}</p>
              <div aria-hidden className="flex h-6 gap-1">
                <span className="min-w-1 rounded-l-lg rounded-r-[3px] bg-band-redup" style={{ flexGrow: Math.max(0, profil.tabungan - profil.dana_darurat), flexBasis: 0 }} />
                <span className="min-w-1 rounded-l-[3px] rounded-r-lg bg-aksen" style={{ flexGrow: profil.dana_darurat, flexBasis: 0 }} />
              </div>
              <p className="t-kecil text-band-redup">Dari tabungan {rupiahSingkat(profil.tabungan)}. Pesta tidak boleh memakainya.</p>
            </section>
            <MasukanPihak draf={draf} onUbah={setDraf} mati={mati} />
            <Tombol penuh disabled={sibuk !== null} onClick={() => void lanjut()}>
              {sibuk === "simpan" ? "Menyimpan..." : "Susun skenario"}
            </Tombol>
            <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => void aturUlang()}>
              Mulai ulang contoh
            </Tombol>
          </div>
        </div>
      </IsiHalaman>
    </>
  );
}
