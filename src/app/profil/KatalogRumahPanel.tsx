"use client";

import { Building2, ChevronDown, ChevronUp, ExternalLink, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useDataRencana } from "@/data/rencana";
import type { ItemKatalogRumah, JenisHunian, KondisiRumah } from "@/data/tipe";
import { LABEL_KONDISI_RUMAH, LABEL_SKEMA_HUNIAN } from "@/data/turunan";
import { Pil } from "@/komponen/ui/Pil";
import { Tombol } from "@/komponen/ui/Tombol";
import { rupiahSingkat } from "@/lib/format";

const PILIHAN_KONDISI: { nilai: "" | KondisiRumah; label: string }[] = [
  { nilai: "", label: "Semua kondisi" },
  { nilai: "baru_developer", label: LABEL_KONDISI_RUMAH.baru_developer },
  { nilai: "rumah_jadi", label: LABEL_KONDISI_RUMAH.rumah_jadi },
  { nilai: "rumah_second", label: LABEL_KONDISI_RUMAH.rumah_second },
  { nilai: "indent", label: LABEL_KONDISI_RUMAH.indent },
];

/**
 * Panel Katalog 34 Tipe Rumah Jabodetabek dari backend (/api/rumah/katalog).
 * Website tidak menghitung harga: nilai dipakai langsung dari data katalog backend.
 */
export function KatalogRumahPanel({
  kotaDefault,
  disabled,
  onPilih,
}: {
  kotaDefault: string;
  disabled: boolean;
  onPilih: (item: ItemKatalogRumah, pakaiHargaAtas: boolean) => void;
}) {
  const { contoh, ambilKatalogRumah } = useDataRencana();
  const [terbuka, setTerbuka] = useState(false);
  const [kotaPilihan, setKotaPilihan] = useState<string | null>(null);
  const [kondisi, setKondisi] = useState<"" | KondisiRumah>("");
  const [hasil, setHasil] = useState<{ kunci: string; daftar: ItemKatalogRumah[] }>({ kunci: "", daftar: [] });

  const kota = kotaPilihan ?? kotaDefault;
  const kunciFilter = `${kota}|${kondisi}`;
  const memuat = terbuka && hasil.kunci !== kunciFilter;
  const daftar = hasil.daftar;

  useEffect(() => {
    if (!terbuka || contoh) return;
    let aktif = true;
    void ambilKatalogRumah({
      kota_kab: kota || undefined,
      kondisi: kondisi || undefined,
    }).then((res) => {
      if (!aktif) return;
      setHasil({ kunci: kunciFilter, daftar: res?.daftar ?? [] });
    });
    return () => {
      aktif = false;
    };
  }, [terbuka, kota, kondisi, kunciFilter, contoh, ambilKatalogRumah]);

  if (contoh) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-garis pt-4">
      <button
        type="button"
        onClick={() => setTerbuka((v) => !v)}
        className="t-kecil flex items-center justify-between gap-2 rounded-kontrol bg-permukaan-2 px-4 py-3 font-semibold transition-colors hover:bg-merek-pucat"
      >
        <span className="flex items-center gap-2">
          <Building2 className="size-4 text-merek" aria-hidden />
          Cari kisaran harga dari Katalog Rumah Jabodetabek
        </span>
        {terbuka ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
      </button>

      {terbuka ? (
        <div className="flex flex-col gap-3 rounded-kontrol border border-garis bg-permukaan-2 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter wilayah katalog rumah"
              value={kota}
              onChange={(e) => setKotaPilihan(e.target.value)}
              className="t-kecil h-10 rounded-kontrol border border-garis-kuat bg-permukaan px-3 font-semibold text-teks"
            >
              <option value="">Semua Jabodetabek</option>
              {[
                "DKI Jakarta",
                "Kota Bogor",
                "Kab. Bogor",
                "Kota Depok",
                "Kota Tangerang",
                "Kab. Tangerang",
                "Kota Tangerang Selatan",
                "Kota Bekasi",
                "Kab. Bekasi",
              ].map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter kondisi rumah"
              value={kondisi}
              onChange={(e) => setKondisi(e.target.value as "" | KondisiRumah)}
              className="t-kecil h-10 rounded-kontrol border border-garis-kuat bg-permukaan px-3 font-semibold text-teks"
            >
              {PILIHAN_KONDISI.map((p) => (
                <option key={p.nilai} value={p.nilai}>
                  {p.label}
                </option>
              ))}
            </select>
            <span className="t-mini ml-auto flex items-center gap-1 text-teks-redup">
              <Search className="size-3.5" aria-hidden />
              {memuat ? "Mencari..." : `${daftar.length} pilihan ditemukan`}
            </span>
          </div>

          {!memuat && !daftar.length ? (
            <p className="t-kecil text-teks-redup">Tidak ada rumah di filter ini. Coba ubah kota atau kondisi rumah.</p>
          ) : null}

          <ul className="grid max-h-[340px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {daftar.map((item, idx) => (
              <li key={`${item.kota_kab}-${item.tipe_rumah}-${item.kondisi}-${idx}`} className="flex flex-col gap-2 rounded-kontrol border border-garis bg-permukaan p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      Tipe {item.tipe_rumah} · {item.kota_kab}
                    </p>
                    <p className="t-mini text-teks-redup">
                      {item.kecamatan_contoh} · {item.kamar_tidur} KT / {item.kamar_mandi} KM · {LABEL_KONDISI_RUMAH[item.kondisi]}
                    </p>
                  </div>
                  <Pil nada={item.status === "terverifikasi" ? "aman" : "merek"}>
                    {item.status === "terverifikasi" ? "Terverifikasi" : "Perkiraan pasar"}
                  </Pil>
                </div>
                <p className="t-kecil font-bold text-merek">
                  {rupiahSingkat(item.harga_min)} – {rupiahSingkat(item.harga_maks)}
                </p>
                {item.estimasi_renovasi_min > 0 ? (
                  <p className="t-mini text-aksen-teks">Perkiraan renovasi mulai {rupiahSingkat(item.estimasi_renovasi_min)}</p>
                ) : null}
                <div className="flex flex-wrap gap-1">
                  {item.cocok_skema.map((s: JenisHunian) => (
                    <Pil key={s} nada="merek">
                      {LABEL_SKEMA_HUNIAN[s].split(" ")[0]} {s === "cash_bertahap" ? "bertahap" : s === "cash_keras" ? "keras" : s === "subsidi" ? "subsidi" : ""}
                    </Pil>
                  ))}
                </div>
                <p className="t-mini text-teks-redup">{item.catatan}</p>
                {item.sumber_url?.startsWith("https://") || item.diambil_pada ? (
                  <div className="t-mini flex flex-wrap items-center justify-between gap-2 text-teks-redup">
                    {item.diambil_pada ? <span>Diperbarui {item.diambil_pada}</span> : <span />}
                    {item.sumber_url?.startsWith("https://") ? (
                      <a
                        href={item.sumber_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-aksen-teks underline underline-offset-2"
                      >
                        Sumber
                        <ExternalLink className="size-3" aria-hidden />
                      </a>
                    ) : null}
                  </div>
                ) : null}
                <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                  <Tombol
                    jenis="merek"
                    disabled={disabled}
                    onClick={() => {
                      onPilih(item, false);
                      setTerbuka(false);
                    }}
                    className="h-9 flex-1 px-3 text-xs"
                  >
                    Pakai {rupiahSingkat(item.harga_min)}
                  </Tombol>
                  <Tombol
                    jenis="garis"
                    disabled={disabled}
                    onClick={() => {
                      onPilih(item, true);
                      setTerbuka(false);
                    }}
                    className="h-9 flex-1 px-3 text-xs"
                  >
                    Pakai {rupiahSingkat(item.harga_maks)}
                  </Tombol>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
