"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Ilustrasi, TepiKertas } from "@/komponen/beranda/bagian";

export type Tema = "rumah" | "profil" | "skenario" | "pesan" | "penawaran" | "persetujuan" | "portal" | "gabung" | "keluarga" | "tersesat";

/** Lebar dan tinggi asli tiap elemen, supaya tinggi di layar mengikuti gambarnya. */
const UKURAN = {
  celengan: [480, 436],
  koin: [140, 144],
  "tumpukan-koin": [200, 264],
  tenda: [560, 505],
  penjor: [170, 512],
  "kotak-surat": [270, 699],
  surat: [240, 184],
  nota: [260, 852],
  kaca: [280, 285],
  "kotak-cincin": [440, 473],
  "pasangan-1": [200, 351],
  "pasangan-kanan-2": [300, 424],
  stan: [820, 615],
  meja: [520, 338],
  rumah: [640, 382],
  "rumah-kecil": [520, 467],
  "rumah-sedang": [640, 295],
  "rumah-besar": [560, 545],
  apartemen: [360, 878],
  pohon: [460, 471],
  pisang: [280, 271],
  semak: [260, 146],
  pagar: [260, 130],
  lampion: [120, 217],
  papan: [330, 623],
  "tamu-1": [130, 490],
  "tamu-2": [150, 473],
  "tamu-3": [145, 479],
  "tamu-4": [155, 485],
  "tamu-5": [130, 487],
} as const;

/** Gerak kecil sesuai cerita halaman. Diputar beberapa kali lalu diam. */
type Gerak = "koin" | "terbang" | "sapu" | "ayun" | "jalan";

type Benda = {
  nama: keyof typeof UKURAN;
  /** Jarak dari kiri panggung (lebar 720) dan dari dasar panggung, dalam piksel. */
  kiri: number;
  dasar: number;
  lebar: number;
  gerak?: Gerak;
  miring?: number;
  balik?: boolean;
  /** Benda melayang tidak punya bayangan di tanah. */
  melayang?: boolean;
};

type Titik = [x: number, tinggi: number];
export type Bukit = { warna: string; titik: Titik[] };

type Adegan = { bukit: Bukit[]; benda: Benda[]; /** Bukit di depan benda. */ depan?: Bukit; balikTepi?: boolean };

const TINGGI_TANAH = 260;
const KIRI_TANAH = -2000;
const KANAN_TANAH = 1700;

/** Garis bukit yang mulus lewat semua titik (Catmull-Rom), tertutup sampai dasar. */
function jalurBukit(titik: Titik[]) {
  const t: Titik[] = [[KIRI_TANAH, titik[0][1]], ...titik, [KANAN_TANAH, titik[titik.length - 1][1]]];
  const y = (n: number) => TINGGI_TANAH - n;
  const b = (n: number) => Math.round(n * 10) / 10;
  let d = `M${t[0][0]} ${y(t[0][1])}`;
  for (let i = 0; i < t.length - 1; i++) {
    const [p0, p1, p2, p3] = [t[Math.max(0, i - 1)], t[i], t[i + 1], t[Math.min(t.length - 1, i + 2)]];
    // tarikan mendatar dibatasi jarak titik, supaya garis tidak berbalik di titik yang jaraknya timpang
    const tarik = (p2[0] - p1[0]) / 3;
    const m1 = i === 0 ? 0 : (p2[1] - p0[1]) / (p2[0] - p0[0]);
    const m2 = i === t.length - 2 ? 0 : (p3[1] - p1[1]) / (p3[0] - p1[0]);
    d += `C${b(p1[0] + tarik)} ${b(y(p1[1] + m1 * tarik))} ${b(p2[0] - tarik)} ${b(y(p2[1] - m2 * tarik))} ${p2[0]} ${y(p2[1])}`;
  }
  return `${d}V${TINGGI_TANAH}H${KIRI_TANAH}Z`;
}

const JAUH = "var(--bukit-jauh)";
const TENGAH = "var(--bukit-tengah)";
const RUMPUT = "var(--rumput)";
const JALAN = "var(--jalan)";

/** Satu pemandangan per halaman. Bendanya menceritakan fungsi halaman itu. */
const ADEGAN: Record<Tema, Adegan> = {
  // memilih rumah: dari yang kecil sampai apartemen, berjajar di satu jalan
  rumah: {
    bukit: [
      {
        warna: JAUH,
        titik: [
          [-900, 52],
          [-260, 88],
          [160, 108],
          [460, 156],
          [760, 138],
          [1200, 104],
        ],
      },
      {
        warna: RUMPUT,
        titik: [
          [-900, 46],
          [-200, 54],
          [240, 84],
          [600, 106],
          [1000, 92],
        ],
      },
      {
        warna: JALAN,
        titik: [
          [-900, 26],
          [-100, 38],
          [260, 60],
          [600, 70],
          [1000, 58],
        ],
      },
    ],
    benda: [
      { nama: "pohon", kiri: 190, dasar: 78, lebar: 92 },
      { nama: "pohon", kiri: 622, dasar: 96, lebar: 104 },
      { nama: "apartemen", kiri: 470, dasar: 84, lebar: 54 },
      { nama: "rumah-kecil", kiri: 246, dasar: 58, lebar: 84 },
      { nama: "rumah-sedang", kiri: 334, dasar: 62, lebar: 138 },
      { nama: "rumah-besar", kiri: 532, dasar: 70, lebar: 112 },
      { nama: "semak", kiri: 634, dasar: 66, lebar: 62 },
    ],
  },
  // menabung: koin masuk ke celengan ayam
  profil: {
    bukit: [
      {
        warna: "var(--bukit-senja)",
        titik: [
          [-900, 40],
          [-300, 74],
          [120, 96],
          [420, 128],
          [720, 176],
          [1100, 120],
        ],
      },
      {
        warna: JALAN,
        titik: [
          [-900, 58],
          [-200, 50],
          [200, 82],
          [560, 104],
          [900, 92],
        ],
      },
    ],
    benda: [
      { nama: "pohon", kiri: 594, dasar: 100, lebar: 132 },
      { nama: "koin", kiri: 407, dasar: 178, lebar: 40, gerak: "koin", melayang: true },
      { nama: "celengan", kiri: 320, dasar: 62, lebar: 190 },
      { nama: "tumpukan-koin", kiri: 530, dasar: 66, lebar: 58 },
      { nama: "tumpukan-koin", kiri: 268, dasar: 62, lebar: 40 },
    ],
  },
  // membandingkan: tiga ukuran pesta berjajar
  skenario: {
    bukit: [
      {
        warna: JAUH,
        titik: [
          [-900, 46],
          [-250, 84],
          [180, 120],
          [520, 150],
          [800, 132],
          [1200, 90],
        ],
      },
      {
        warna: RUMPUT,
        titik: [
          [-900, 50],
          [-200, 58],
          [240, 84],
          [620, 108],
          [1000, 96],
        ],
      },
    ],
    benda: [
      { nama: "pisang", kiri: 640, dasar: 96, lebar: 88 },
      { nama: "tenda", kiri: 236, dasar: 64, lebar: 196 },
      { nama: "tenda", kiri: 446, dasar: 74, lebar: 132 },
      { nama: "tenda", kiri: 592, dasar: 84, lebar: 82 },
      { nama: "penjor", kiri: 206, dasar: 62, lebar: 44, gerak: "ayun" },
    ],
    balikTepi: true,
  },
  // berkirim pesan: amplop terbang ke kotak surat
  pesan: {
    bukit: [
      {
        warna: TENGAH,
        titik: [
          [-900, 52],
          [-300, 66],
          [80, 132],
          [360, 150],
          [700, 108],
          [1200, 140],
        ],
      },
      {
        warna: "var(--rumput-depan)",
        titik: [
          [-900, 44],
          [-100, 62],
          [320, 78],
          [640, 100],
          [1000, 78],
        ],
      },
    ],
    benda: [
      { nama: "rumah", kiri: 248, dasar: 92, lebar: 150 },
      { nama: "pagar", kiri: 398, dasar: 78, lebar: 96 },
      { nama: "pagar", kiri: 494, dasar: 82, lebar: 96 },
      { nama: "surat", kiri: 402, dasar: 196, lebar: 46, gerak: "terbang", miring: -8, melayang: true },
      { nama: "surat", kiri: 498, dasar: 176, lebar: 66, gerak: "terbang", miring: 7, melayang: true },
      { nama: "kotak-surat", kiri: 608, dasar: 58, lebar: 60 },
      { nama: "semak", kiri: 658, dasar: 62, lebar: 78 },
    ],
  },
  // memeriksa tagihan: kaca pembesar menyapu nota
  penawaran: {
    bukit: [
      {
        warna: "var(--bukit-anggur)",
        titik: [
          [-900, 62],
          [-300, 48],
          [160, 90],
          [480, 138],
          [760, 118],
          [1200, 150],
        ],
      },
      {
        warna: JAUH,
        titik: [
          [-900, 40],
          [-150, 70],
          [260, 80],
          [600, 98],
          [1000, 70],
        ],
      },
    ],
    benda: [
      { nama: "nota", kiri: 316, dasar: 34, lebar: 48, miring: -9, melayang: true },
      { nama: "nota", kiri: 494, dasar: 30, lebar: 50, miring: 10, melayang: true },
      { nama: "nota", kiri: 392, dasar: 32, lebar: 68, miring: -2, melayang: true },
      { nama: "kaca", kiri: 424, dasar: 118, lebar: 116, gerak: "sapu", melayang: true },
      { nama: "tumpukan-koin", kiri: 590, dasar: 66, lebar: 50 },
      { nama: "koin", kiri: 646, dasar: 62, lebar: 32 },
    ],
    depan: {
      warna: "var(--bukit-anggur)",
      titik: [
        [-900, 24],
        [-100, 34],
        [300, 58],
        [520, 62],
        [800, 48],
        [1200, 58],
      ],
    },
    balikTepi: true,
  },
  // sepakat berdua: kotak cincin dan pasangan di antara penjor
  persetujuan: {
    bukit: [
      {
        warna: "var(--bukit-kunyit)",
        titik: [
          [-900, 50],
          [-260, 92],
          [140, 104],
          [460, 152],
          [760, 128],
          [1200, 96],
        ],
      },
      {
        warna: RUMPUT,
        titik: [
          [-900, 56],
          [-200, 46],
          [260, 86],
          [600, 100],
          [1000, 84],
        ],
      },
    ],
    benda: [
      { nama: "penjor", kiri: 246, dasar: 74, lebar: 52, gerak: "ayun" },
      { nama: "penjor", kiri: 610, dasar: 78, lebar: 52, gerak: "ayun", balik: true },
      { nama: "pasangan-1", kiri: 314, dasar: 64, lebar: 88 },
      { nama: "kotak-cincin", kiri: 434, dasar: 60, lebar: 152 },
    ],
  },
  // dapur vendor: stan katering dan calon pelanggan
  portal: {
    bukit: [
      {
        warna: "var(--bukit-bata)",
        titik: [
          [-900, 70],
          [-300, 54],
          [100, 112],
          [420, 118],
          [740, 160],
          [1200, 110],
        ],
      },
      {
        warna: JALAN,
        titik: [
          [-900, 46],
          [-200, 62],
          [260, 76],
          [640, 96],
          [1000, 74],
        ],
      },
    ],
    benda: [
      { nama: "pisang", kiri: 622, dasar: 90, lebar: 104 },
      { nama: "stan", kiri: 340, dasar: 62, lebar: 240 },
      { nama: "tamu-4", kiri: 288, dasar: 58, lebar: 42 },
      { nama: "tamu-2", kiri: 252, dasar: 62, lebar: 40 },
      { nama: "tamu-3", kiri: 598, dasar: 58, lebar: 40 },
    ],
    balikTepi: true,
  },
  // bergabung: pasangan berjalan ke rumah yang sama
  gabung: {
    bukit: [
      {
        warna: JAUH,
        titik: [
          [-900, 60],
          [-200, 100],
          [200, 86],
          [520, 140],
          [800, 150],
          [1200, 100],
        ],
      },
      {
        warna: TENGAH,
        titik: [
          [-900, 40],
          [-120, 58],
          [280, 102],
          [600, 112],
          [1000, 100],
        ],
      },
      {
        warna: JALAN,
        titik: [
          [-900, 30],
          [-100, 46],
          [240, 68],
          [560, 92],
          [720, 90],
          [1000, 60],
        ],
      },
    ],
    benda: [
      { nama: "pohon", kiri: 606, dasar: 98, lebar: 128 },
      { nama: "rumah", kiri: 420, dasar: 86, lebar: 214 },
      { nama: "semak", kiri: 384, dasar: 84, lebar: 70 },
      { nama: "pasangan-kanan-2", kiri: 282, dasar: 58, lebar: 84, gerak: "jalan" },
    ],
  },
  // berkumpul: keluarga mengelilingi meja, lampion menyala
  keluarga: {
    bukit: [
      {
        warna: "var(--bukit-kunyit)",
        titik: [
          [-900, 44],
          [-240, 70],
          [160, 124],
          [500, 120],
          [800, 156],
          [1200, 120],
        ],
      },
      {
        warna: "var(--rumput-depan)",
        titik: [
          [-900, 56],
          [-160, 50],
          [240, 82],
          [620, 94],
          [1000, 86],
        ],
      },
    ],
    benda: [
      { nama: "lampion", kiri: 296, dasar: 204, lebar: 30, gerak: "ayun", melayang: true },
      { nama: "lampion", kiri: 432, dasar: 212, lebar: 34, gerak: "ayun", melayang: true },
      { nama: "lampion", kiri: 672, dasar: 172, lebar: 28, gerak: "ayun", melayang: true },
      { nama: "tamu-1", kiri: 306, dasar: 70, lebar: 38 },
      { nama: "tamu-2", kiri: 352, dasar: 74, lebar: 42 },
      { nama: "tamu-5", kiri: 520, dasar: 76, lebar: 37 },
      { nama: "tamu-3", kiri: 566, dasar: 74, lebar: 41 },
      { nama: "tamu-4", kiri: 612, dasar: 70, lebar: 43 },
      { nama: "meja", kiri: 368, dasar: 56, lebar: 176 },
    ],
  },
  // tersesat: papan penunjuk di persimpangan
  tersesat: {
    bukit: [
      {
        warna: JAUH,
        titik: [
          [-900, 56],
          [-300, 90],
          [100, 80],
          [440, 146],
          [780, 120],
          [1200, 150],
        ],
      },
      {
        warna: TENGAH,
        titik: [
          [-900, 44],
          [-140, 66],
          [300, 78],
          [640, 106],
          [1000, 80],
        ],
      },
    ],
    benda: [
      { nama: "pohon", kiri: 574, dasar: 90, lebar: 136 },
      { nama: "pisang", kiri: 304, dasar: 80, lebar: 100 },
      { nama: "papan", kiri: 440, dasar: 58, lebar: 92 },
      { nama: "semak", kiri: 536, dasar: 62, lebar: 76 },
    ],
    balikTepi: true,
  },
};

/** Tema yang sedang tampil. Dipakai supaya benda tidak muncul ulang saat isi halaman yang sama diganti. */
let temaTampil: Tema | null = null;

export function Tanah({ bukit, depan = false }: { bukit: Bukit[]; depan?: boolean }) {
  return (
    <svg
      viewBox={`${KIRI_TANAH} 0 ${KANAN_TANAH - KIRI_TANAH} ${TINGGI_TANAH}`}
      width={KANAN_TANAH - KIRI_TANAH}
      height={TINGGI_TANAH}
      className="absolute bottom-0 max-w-none"
      style={{ left: KIRI_TANAH }}
    >
      {bukit.map((b, i) => (
        <path key={i} d={jalurBukit(b.titik)} className="tanah-naik" style={{ fill: b.warna, "--tunda": `${depan ? 200 : i * 90}ms` } as CSSProperties} />
      ))}
    </svg>
  );
}

/**
 * Pemandangan kertas di kepala halaman. Langitnya selebar layar, bendanya menempel di sisi kanan isi halaman.
 * Tepi bawahnya kertas bergelombang berwarna latar halaman, jadi tidak ada garis potong.
 */
export function Pemandangan({ tema }: { tema: Tema }) {
  const { bukit, benda, depan, balikTepi } = ADEGAN[tema];
  const [diam, setDiam] = useState(() => temaTampil === tema);

  useEffect(() => {
    temaTampil = tema;
    return () => {
      temaTampil = null;
      setDiam(false);
    };
  }, [tema]);

  return (
    <div aria-hidden data-diam={diam || undefined} className="pemandangan relative h-[196px] md:absolute md:inset-0 md:h-auto" style={{ background: `var(--langit-${tema})` }}>
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute right-[max(0px,calc(50%-720px))] bottom-0 h-0 w-[720px] origin-bottom-right scale-[0.6] md:scale-[0.72] lg:scale-90 xl:scale-100">
          <Tanah bukit={bukit} />
          {benda.map((b, i) => (
            <BendaKertas key={i} benda={b} urutan={i} />
          ))}
          {depan ? <Tanah bukit={[depan]} depan /> : null}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <TepiKertas warna="var(--kertas)" className={balikTepi ? "-scale-x-100" : ""} />
      </div>
    </div>
  );
}

function BendaKertas({ benda: b, urutan }: { benda: Benda; urutan: number }) {
  const [w, h] = UKURAN[b.nama];
  return (
    <div className="absolute" style={{ left: b.kiri, bottom: b.dasar, width: b.lebar, height: (b.lebar * h) / w, transform: b.miring ? `rotate(${b.miring}deg)` : undefined }}>
      <div className="benda-tumbuh absolute inset-0" style={{ "--tunda": `${180 + urutan * 80}ms` } as CSSProperties}>
        {b.melayang ? null : <span className="bayangan-kaki absolute -bottom-[4px] left-1/2 h-[10px] w-[96%] -translate-x-1/2" />}
        <div className={`absolute inset-0 ${b.gerak ? `gerak-${b.gerak}` : ""}`} style={{ "--fase": `${900 + urutan * 140}ms` } as CSSProperties}>
          <Ilustrasi nama={`elemen/${b.nama}`} alt="" sizes={`${b.lebar}px`} className={`object-contain object-bottom ${b.balik ? "-scale-x-100" : ""}`} />
        </div>
      </div>
    </div>
  );
}
