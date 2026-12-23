"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Ilustrasi, LabelKertas, TepiKertas } from "@/komponen/beranda/bagian";
import { Tanah, type Bukit } from "@/komponen/kerangka/Pemandangan";
import { GambarRumah } from "@/komponen/rumah/GambarRumah";
import { Muncul } from "@/komponen/ui/Muncul";
import { TautanTombol } from "@/komponen/ui/Tombol";
import { KATALOG_REKAMAN, WILAYAH, gambarRumah, kunciRumah, namaTipe, saringKatalog } from "@/data/katalog";
import { rupiahSingkat, tanggalPendek } from "@/lib/format";

/** Bukit, rumput, lalu jalan tempat rumah berdiri. */
const TANAH: Bukit[] = [
  {
    warna: "var(--bukit-jauh)",
    titik: [
      [-1100, 190],
      [-600, 238],
      [-100, 196],
      [360, 244],
      [900, 200],
      [1400, 236],
    ],
  },
  {
    warna: "var(--rumput)",
    titik: [
      [-1100, 176],
      [-500, 152],
      [0, 174],
      [500, 150],
      [1000, 176],
      [1400, 158],
    ],
  },
  {
    warna: "var(--jalan)",
    titik: [
      [-1100, 112],
      [-400, 122],
      [300, 112],
      [900, 122],
      [1400, 114],
    ],
  },
];

/** Pohon di belakang deretan rumah: jarak dari tengah layar, dari dasar, lebar, dan perbandingan sisinya. */
const POHON = [
  { nama: "pohon", kiri: -640, dasar: 150, lebar: 150, rasio: "460 / 471" },
  { nama: "pisang", kiri: -196, dasar: 146, lebar: 104, rasio: "280 / 271" },
  { nama: "pohon", kiri: 330, dasar: 140, lebar: 132, rasio: "460 / 471" },
  { nama: "pohon", kiri: 660, dasar: 150, lebar: 168, rasio: "460 / 471" },
];

const alamat = (wilayah: string) => `/rumah?${new URLSearchParams({ wilayah })}`;

/** Section kedua: deretan rumah dari katalog, berganti sesuai wilayah yang dipilih. */
export function AdeganKatalog() {
  const [wilayah, setWilayah] = useState("Kab. Bogor");
  // rumah hanya tumbuh saat wilayah diganti, bukan saat halaman dimuat ulang
  const [diganti, setDiganti] = useState(false);
  const rumah = saringKatalog(KATALOG_REKAMAN, { wilayah, kondisi: "", mulaiDiBawah: 0 });
  const tanggal = KATALOG_REKAMAN[0].diambil_pada;

  return (
    // di ponsel naik setinggi ruang tab bar, supaya tepi kertas menutup dasar tanah adegan pertama
    <section aria-labelledby="judul-katalog" className="relative z-10 -mt-[84px] bg-langit-rumah md:mt-0 motion-reduce:mt-0">
      <TepiKertas warna="var(--langit-rumah)" />
      <div className="mx-auto max-w-[1312px] px-5 pt-10 md:px-8 md:pt-20">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 id="judul-katalog" className="t-display text-teks lg:max-w-[720px]">
            <Muncul>Pulang ke rumah yang mana?</Muncul>
          </h2>
          <Muncul tunda={0.12} className="flex flex-col items-start gap-5 lg:max-w-[400px] lg:pb-1.5">
            <p className="t-lead text-teks">
              Lihat kisaran harga {KATALOG_REKAMAN.length} tipe rumah di Jabodetabek, lalu cek apakah pestanya masih sejalan dengan rumah itu.
            </p>
            <TautanTombol href="/rumah">Buka katalog rumah</TautanTombol>
          </Muncul>
        </div>

        <div role="group" aria-label="Pilih wilayah" className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:mt-10 md:flex-wrap md:px-0">
          {WILAYAH.map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={w === wilayah}
              onClick={() => {
                setWilayah(w);
                setDiganti(true);
              }}
              className="t-kecil h-11 shrink-0 rounded-full bg-permukaan px-4 font-semibold whitespace-nowrap text-teks transition-colors hover:bg-permukaan-2 aria-pressed:bg-merek aria-pressed:text-di-atas-merek"
            >
              {w.replace("Kota Tangerang Selatan", "Tangerang Selatan")}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[430px] overflow-hidden md:h-[456px]">
        <div aria-hidden className="absolute bottom-0 left-1/2 h-0 w-[720px] -translate-x-1/2">
          <Tanah bukit={TANAH.slice(0, 2)} />
          {POHON.map((p) => (
            <span key={p.kiri} className="absolute" style={{ left: 360 + p.kiri, bottom: p.dasar, width: p.lebar, aspectRatio: p.rasio }}>
              <Ilustrasi nama={`elemen/${p.nama}`} alt="" sizes={`${p.lebar}px`} className="object-contain object-bottom" />
            </span>
          ))}
          <Tanah bukit={TANAH.slice(2)} />
        </div>
        {/* tinggi wadah tetap, jadi halaman tidak bergeser saat wilayah diganti */}
        <ul key={wilayah} className="relative flex h-full snap-x items-end justify-center-safe gap-4 overflow-x-auto overflow-y-hidden px-5 pb-[104px] [scrollbar-width:none] md:gap-5 md:px-8 md:pb-[112px]">
          {rumah.map((x, i) => (
            <li key={kunciRumah(x)} className={`shrink-0 snap-center ${diganti ? "benda-tumbuh" : ""}`} style={{ "--tunda": `${i * 70}ms` } as CSSProperties}>
              <Link href={alamat(wilayah)} className="group/rumah flex min-w-[156px] flex-col items-center gap-4 rounded-kontrol">
                <LabelKertas label={x.kecamatan_contoh.split(" / ")[0]} nilai={`Mulai ${rupiahSingkat(x.harga_min, 2)}`} catatan={namaTipe(x)} kecil />
                <span className="transition-transform duration-300 ease-out group-hover/rumah:-translate-y-1.5">
                  <GambarRumah nama={gambarRumah(x)} balik={i % 2 === 1} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="t-kecil absolute inset-x-5 bottom-11 text-center text-tinta-adegan md:bottom-[76px] gelap:text-teks">
          Kisaran harga per tipe{tanggal ? `, dicatat ${tanggalPendek(tanggal)}` : ""}. Bukan iklan rumah.
        </p>
      </div>
    </section>
  );
}
