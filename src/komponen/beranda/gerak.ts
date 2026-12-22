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
  kotak: [686, 609.4, 798, 806],
  titik: [
    [742, 806],
    [800, 802],
    [866, 795],
    [940, 783],
    [1043, 765],
    [1128, 740],
    [1175, 712],
    [1200, 684],
    [1211, 656],
    [1213, 636],
  ],
  skala: [
    [806, 1],
    [636, 0.47],
  ],
  dalam: [1213, 629],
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
  /** Benar saat kaki sedang melangkah, salah saat kedua kaki sejajar di tengah langkah. */
  melangkah: boolean;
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
  return { dx, dy, skala, putar: m > 0 ? 0 : putar, melangkah: aktif === 0 || Math.abs(fase) > 0.5, tampak: 1 - batasi(m * 1.15), cahaya: m };
}

/** Tepi bawah kantong amplop. Lembar dipotong di sini supaya tidak keluar dari bawah amplop. */
export const DASAR_AMPLOP = 765;

/** Lembar tagihan di adegan amplop. Atas akhir sama dengan adegan Amplop di Figma. */
export const LEMBAR = [
  { label: "Layanan dan pajak", kiri: 807, kanan: 1355, atas: 92, tinggi: 500, terselip: 392, teks: 35, sisi: [28, 28] },
  { label: "Lembur", kiri: 793, kanan: 1369, atas: 196, tinggi: 400, terselip: 400, teks: 34, sisi: [29, 29] },
  { label: "Listrik", kiri: 781, kanan: 1381, atas: 300, tinggi: 403, terselip: 408, teks: 38, sisi: [64, 64] },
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

/** Banyak bab di adegan fitur, serta bagian gulir untuk berhenti di satu bab dan untuk pindah bab. */
export const BANYAK_BAB = 4;
const BERHENTI = 0.13;
const PINDAH = (1 - BERHENTI * BANYAK_BAB) / (BANYAK_BAB - 1);

/** Posisi panorama fitur dalam satuan petak: 0 di bab pertama, 3 di bab terakhir. */
export function posisiFitur(p: number) {
  let pos = 0;
  for (let i = 0; i < BANYAK_BAB - 1; i++) {
    const mulai = BERHENTI * (i + 1) + PINDAH * i;
    pos += halusMasukKeluar(rentang(p, mulai, mulai + PINDAH));
  }
  return pos;
}

/** Kemajuan gulir di tengah pemberhentian sebuah bab. */
export const titikBab = (i: number) => i * (BERHENTI + PINDAH) + BERHENTI / 2;

/** Isi garis kemajuan sebuah bab: penuh saat panorama setengah jalan ke bab berikutnya. */
export const kemajuanBab = (p: number, i: number) => rentang(p, i * (BERHENTI + PINDAH) - (i ? PINDAH / 2 : 0), i === BANYAK_BAB - 1 ? 1 : (i + 1) * (BERHENTI + PINDAH) - PINDAH / 2);

/** Teks bab lama sudah hilang sebelum teks bab baru muncul, jadi tidak pernah bertumpuk. */
export const tampakBab = (pos: number, i: number) => batasi(1 - Math.abs(pos - i) * 2.2);

/** Kartu ikut bergeser bersama gambar, lalu hilang sebelum bab tetangga berhenti di layar. */
export const tampakKartu = (pos: number, i: number) => batasi((0.9 - Math.abs(pos - i)) * 2.5);

/** Ayunan pasangan saat panorama bergeser. Diam dengan kaki rapat di setiap bab. */
export function langkahFitur(pos: number) {
  const pecahan = pos - Math.floor(pos);
  const fase = pecahan < 0.002 || pecahan > 0.998 ? 0 : Math.sin(Math.PI * 10 * pecahan);
  return { naik: -Math.abs(fase) * 1.6, putar: fase * 1.1, melangkah: Math.abs(fase) > 0.5 };
}

/** Satuan gambar ke cqw dari panggung (lebar panggung = 100cqw). */
export const keCqw = (n: number) => (n * 100) / LEBAR_GAMBAR;
