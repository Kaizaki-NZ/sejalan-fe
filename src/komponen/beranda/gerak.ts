/**
 * Hitungan gerak untuk adegan Beranda yang ditambat saat digulir.
 * Semua koordinat memakai satuan gambar asli (lebar 1536, tinggi 864).
 * Fungsi di sini murni supaya bisa dites tanpa browser.
 */

export const LEBAR_GAMBAR = 1536;
export const TINGGI_GAMBAR = 864;

type Titik = readonly [number, number];

export type RutePasangan = {
  /** Kotak potongan pasangan di gambar asli: x0, y0, x1, y1. */
  kotak: readonly [number, number, number, number];
  /** Jejak kaki (tengah bawah pasangan) dari posisi awal sampai ambang pintu. */
  titik: readonly Titik[];
  /** Skala menurut tinggi kaki: [y, skala] di awal dan di ambang pintu. */
  skala: readonly [Titik, Titik];
  /** Titik kaki saat pasangan sudah di dalam pintu. */
  dalam: Titik;
};

export const RUTE_PULANG: RutePasangan = {
  kotak: [820, 545, 965, 750],
  titik: [
    [892.5, 750],
    [925, 728],
    [965, 708],
    [1010, 695],
    [1060, 688],
    [1120, 674],
    [1180, 658],
    [1232, 646],
    [1262, 632],
    [1280, 614],
  ],
  skala: [
    [750, 1],
    [614, 0.49],
  ],
  dalam: [1288, 604],
};

export const RUTE_MALAM: RutePasangan = {
  kotak: [480, 546, 664, 798],
  titik: [
    [572, 798],
    [620, 782],
    [680, 762],
    [740, 742],
    [800, 725],
    [860, 712],
    [930, 707],
    [1000, 706],
    [1060, 700],
    [1100, 690],
    [1130, 672],
    [1150, 652],
    [1162, 632],
  ],
  skala: [
    [798, 1],
    [632, 0.42],
  ],
  dalam: [1172, 622],
};

export const batasi = (n: number, bawah = 0, atas = 1) => Math.min(atas, Math.max(bawah, n));

/** Kemajuan lokal 0..1 di antara dua titik kemajuan global. */
export const rentang = (p: number, mulai: number, akhir: number) => batasi((p - mulai) / (akhir - mulai));

export const halusMasukKeluar = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
export const halusKeluar = (t: number) => 1 - (1 - t) ** 3;

/** Titik pada jejak berdasarkan panjang lintasan, t 0..1. */
export function titikPadaJejak(titik: readonly Titik[], t: number): Titik {
  const panjang: number[] = [0];
  for (let i = 1; i < titik.length; i++) {
    panjang.push(panjang[i - 1] + Math.hypot(titik[i][0] - titik[i - 1][0], titik[i][1] - titik[i - 1][1]));
  }
  const total = panjang[panjang.length - 1];
  const d = batasi(t) * total;
  let i = 1;
  while (i < titik.length - 1 && panjang[i] < d) i++;
  const u = (d - panjang[i - 1]) / (panjang[i] - panjang[i - 1] || 1);
  return [titik[i - 1][0] + (titik[i][0] - titik[i - 1][0]) * u, titik[i - 1][1] + (titik[i][1] - titik[i - 1][1]) * u];
}

export function skalaPada(rute: RutePasangan, y: number) {
  const [[y0, s0], [y1, s1]] = rute.skala;
  return s0 + ((s1 - s0) * (y - y0)) / (y1 - y0);
}

/** Pembagian kemajuan adegan pulang. */
export const BABAK_PULANG = { mulaiJalan: 0.04, sampaiPintu: 0.8, masuk: 0.93 } as const;
const LANGKAH = 14;

export type PosePasangan = {
  /** Geseran kaki dari posisi awal, satuan gambar. */
  dx: number;
  dy: number;
  skala: number;
  /** Ayunan badan dalam derajat. */
  putar: number;
  tampak: number;
  /** Terang cahaya pintu, 0..1. */
  cahaya: number;
};

export function posePasangan(rute: RutePasangan, p: number): PosePasangan {
  const { mulaiJalan, sampaiPintu, masuk } = BABAK_PULANG;
  const [ax, ay] = rute.titik[0];
  const jalan = halusMasukKeluar(rentang(p, mulaiJalan, sampaiPintu));
  const [x, y] = titikPadaJejak(rute.titik, jalan);
  let skala = skalaPada(rute, y);
  // langkah: badan naik turun dan berayun sedikit, berhenti saat diam
  const fase = Math.sin(Math.PI * LANGKAH * jalan);
  const aktif = jalan > 0 && jalan < 1 ? 1 : 0;
  let dx = x - ax;
  let dy = y - ay - Math.abs(fase) * 3 * skala * aktif;
  const putar = fase * 1.1 * aktif;

  // masuk ke pintu: maju sedikit, mengecil, lalu hilang dalam cahaya
  const m = halusMasukKeluar(rentang(p, sampaiPintu, masuk));
  const [ex, ey] = titikPadaJejak(rute.titik, 1);
  if (m > 0) {
    dx = ex - ax + (rute.dalam[0] - ex) * m;
    dy = ey - ay + (rute.dalam[1] - ey) * m;
    skala = skalaPada(rute, ey) * (1 - 0.22 * m);
  }
  return { dx, dy, skala, putar: m > 0 ? 0 : putar, tampak: 1 - batasi(m * 1.15), cahaya: m };
}

/** Lembar tagihan di adegan amplop. Atas akhir sama dengan gambar asli. */
export const LEMBAR = [
  { label: "Layanan dan pajak", kiri: 857, kanan: 1325, atas: 120, tinggi: 404, terselip: 366, teks: 36, sisi: [34, 32] },
  { label: "Lembur", kiri: 828, kanan: 1357, atas: 220, tinggi: 304, terselip: 376, teks: 46, sisi: [32, 32] },
  { label: "Listrik", kiri: 821, kanan: 1363, atas: 333, tinggi: 200, terselip: 384, teks: 30, sisi: [111, 107] },
] as const;

/** Babak tiap lembar keluar: [mulai, selesai]. Total muncul sesudahnya. */
export const BABAK_AMPLOP = {
  lembar: [
    [0.06, 0.3],
    [0.3, 0.5],
    [0.5, 0.66],
  ],
  total: [0.7, 0.82],
} as const;

export type PoseLembar = { geser: number; tulisan: number };

/** Geseran vertikal lembar (satuan gambar, positif = turun dari posisi akhir) dan tampak tulisannya. */
export function poseLembar(i: number, q: number): PoseLembar {
  const l = LEMBAR[i];
  const [mulai, selesai] = BABAK_AMPLOP.lembar[i];
  const t = halusKeluar(rentang(q, mulai, selesai));
  return { geser: (l.terselip - l.atas) * (1 - t), tulisan: rentang(q, mulai + (selesai - mulai) * 0.7, selesai + 0.02) };
}

export const tampakTotal = (q: number) => halusKeluar(rentang(q, BABAK_AMPLOP.total[0], BABAK_AMPLOP.total[1]));

/** Satuan gambar ke cqw dari panggung (lebar panggung = 100cqw). */
export const keCqw = (n: number) => (n * 100) / LEBAR_GAMBAR;
