"use client";

import { Bath, BedDouble, Check, ExternalLink, Ruler } from "lucide-react";
import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { KATALOG_REKAMAN, WILAYAH, gambarRumah, kunciRumah, namaTipe, saringKatalog, type Saringan } from "@/data/katalog";
import { useRencana } from "@/data/rencana";
import type { ItemKatalogRumah, KondisiRumah } from "@/data/tipe";
import { LABEL_KONDISI_RUMAH } from "@/data/turunan";
import { IsianPilihan } from "@/komponen/ui/Isian";
import { Tombol } from "@/komponen/ui/Tombol";
import { rupiahSingkat, tanggalPendek } from "@/lib/format";
import { GambarRumah } from "./GambarRumah";

const PILIHAN_WILAYAH = [{ nilai: "", label: "Semua Jabodetabek" }, ...WILAYAH.map((w) => ({ nilai: w, label: w }))];
const PILIHAN_KONDISI = [
  { nilai: "" as const, label: "Semua" },
  ...(["baru_developer", "rumah_jadi", "rumah_second", "indent"] as KondisiRumah[]).map((k) => ({ nilai: k, label: LABEL_KONDISI_RUMAH[k] })),
];
const PILIHAN_HARGA = [
  { nilai: "0", label: "Semua" },
  ...[300_000_000, 500_000_000, 800_000_000, 1_000_000_000].map((n) => ({ nilai: String(n), label: rupiahSingkat(n) })),
];
/** Banyak kartu sebelum tombol "Tampilkan semua". */
const AWAL = 9;

type Props = { wilayahAwal?: string; /** Untuk wadah sempit: dua kolom, digulir di dalam wadahnya. */ padat?: boolean; mati?: boolean; terpilih?: string | null; onPilih: (x: ItemKatalogRumah) => void };

/** Saringan dan kartu katalog rumah. Harga dipakai langsung dari backend, tanpa hitungan. */
export function DaftarKatalog({ wilayahAwal = "", padat = false, mati = false, terpilih = null, onPilih }: Props) {
  const { ambilKatalogRumah } = useRencana();
  const [daftar, setDaftar] = useState(KATALOG_REKAMAN);
  const [saringan, setSaringan] = useState<Saringan>({ wilayah: wilayahAwal, kondisi: "", mulaiDiBawah: 0 });
  const [semua, setSemua] = useState(false);

  const ambil = useEffectEvent(() => ambilKatalogRumah());
  useEffect(() => {
    let terpasang = true;
    void ambil().then((h) => {
      if (terpasang && h?.daftar.length) setDaftar(h.daftar);
    });
    return () => {
      terpasang = false;
    };
  }, []);

  const ubah = (s: Partial<Saringan>) => {
    setSaringan((lalu) => ({ ...lalu, ...s }));
    setSemua(false);
  };
  const cocok = saringKatalog(daftar, saringan);
  const tampil = semua || padat ? cocok : cocok.slice(0, AWAL);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className={`grid grid-cols-2 gap-3 *:first:col-span-2 ${padat ? "" : "rounded-kartu border border-garis bg-permukaan p-[18px] shadow-kertas md:grid-cols-3 md:gap-5 md:p-6 md:*:first:col-span-1"}`}>
        <IsianPilihan label="Wilayah" pilihan={PILIHAN_WILAYAH} nilai={saringan.wilayah} onUbah={(wilayah) => ubah({ wilayah })} />
        <IsianPilihan label="Kondisi" pilihan={PILIHAN_KONDISI} nilai={saringan.kondisi} onUbah={(kondisi) => ubah({ kondisi })} />
        <IsianPilihan label="Harga mulai di bawah" pilihan={PILIHAN_HARGA} nilai={String(saringan.mulaiDiBawah)} onUbah={(n) => ubah({ mulaiDiBawah: Number(n) })} />
      </div>

      <p className="text-teks-redup">
        <span aria-live="polite" className="font-semibold text-teks">
          {cocok.length} tipe rumah.
        </span>{" "}
        Ini kisaran harga per tipe, bukan iklan rumah.
      </p>

      {cocok.length ? (
        <ul className={`grid gap-4 ${padat ? "max-h-[560px] overflow-y-auto overscroll-contain pr-1 sm:grid-cols-2" : "md:grid-cols-2 md:gap-6 lg:grid-cols-3"}`} data-lenis-prevent={padat || undefined}>
          {tampil.map((x) => (
            <KartuRumah key={kunciRumah(x)} rumah={x} mati={mati} dipilih={kunciRumah(x) === terpilih} onPilih={onPilih} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-kartu bg-merek-pucat p-5">
          <p>Tidak ada rumah yang cocok. Coba wilayah atau harga lain.</p>
          <Tombol jenis="garis" onClick={() => ubah({ wilayah: "", kondisi: "", mulaiDiBawah: 0 })}>
            Hapus saringan
          </Tombol>
        </div>
      )}

      {tampil.length < cocok.length ? (
        <Tombol jenis="garis" className="self-center" onClick={() => setSemua(true)}>
          Tampilkan semua {cocok.length} tipe
        </Tombol>
      ) : null}
    </div>
  );
}

function KartuRumah({ rumah: x, mati, dipilih, onPilih }: { rumah: ItemKatalogRumah; mati: boolean; dipilih: boolean; onPilih: (x: ItemKatalogRumah) => void }) {
  const sumber = x.sumber_url?.startsWith("https://") ? x.sumber_url : null;
  return (
    <li className={`group/rumah flex flex-col overflow-hidden rounded-kartu border bg-permukaan shadow-kertas ${dipilih ? "border-merek outline-2 outline-merek" : "border-garis"}`}>
      <div className="relative flex h-[196px] items-end justify-center overflow-hidden bg-langit-rumah">
        <span aria-hidden className="absolute -inset-x-[12%] -bottom-[74px] h-[132px] rounded-[50%] bg-rumput" />
        <div className="relative mb-6 transition-transform duration-300 ease-out group-hover/rumah:-translate-y-1">
          <GambarRumah nama={gambarRumah(x)} skala={gambarRumah(x) === "apartemen" ? 0.6 : 0.78} />
        </div>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Label>{LABEL_KONDISI_RUMAH[x.kondisi]}</Label>
          {x.cocok_skema.includes("subsidi") ? <Label>Bisa KPR subsidi</Label> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-[18px]">
        <div>
          <h3 className="t-h3">{namaTipe(x)}</h3>
          <p className="text-teks-redup">
            {x.kecamatan_contoh}, {x.kota_kab}
          </p>
        </div>
        <p className="text-[1.25rem] leading-tight font-extrabold tracking-[-0.02em] text-merek tabular-nums">
          {rupiahSingkat(x.harga_min, 2)} – {rupiahSingkat(x.harga_maks, 2)}
        </p>
        <ul className="t-kecil flex flex-wrap gap-x-4 gap-y-1 font-semibold">
          <Ciri ikon={BedDouble}>{x.kamar_tidur} kamar tidur</Ciri>
          <Ciri ikon={Bath}>{x.kamar_mandi} kamar mandi</Ciri>
          <Ciri ikon={Ruler}>{x.luas_bangunan_m2} m²</Ciri>
        </ul>
        <p className="t-kecil text-teks-redup">
          {x.catatan}
          {x.estimasi_renovasi_min > 0 ? `. Perkiraan renovasi mulai ${rupiahSingkat(x.estimasi_renovasi_min)}` : ""}.
        </p>
        <p className="t-kecil mt-auto text-teks-redup">
          {x.status === "terverifikasi" ? "Acuan resmi" : "Perkiraan pasar"}
          {x.diambil_pada ? `, ${tanggalPendek(x.diambil_pada)}` : ""}
          {sumber ? (
            <>
              {" · "}
              <a href={sumber} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-aksen-teks underline underline-offset-2">
                Sumber
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </>
          ) : null}
        </p>
        <Tombol jenis={dipilih ? "merek" : "garis"} penuh disabled={mati} aria-pressed={dipilih} onClick={() => onPilih(x)}>
          {dipilih ? <Check className="size-5" aria-hidden /> : null}
          {dipilih ? "Dipilih" : "Pilih rumah ini"}
        </Tombol>
      </div>
    </li>
  );
}

function Label({ children }: { children: string }) {
  return <span className="t-mini rounded-[4px] bg-permukaan-atas px-2 py-1 text-teks shadow-kertas">{children}</span>;
}

function Ciri({ ikon: Ikon, children }: { ikon: typeof Bath; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <Ikon className="size-4 text-merek" aria-hidden />
      <span>{children}</span>
    </li>
  );
}
