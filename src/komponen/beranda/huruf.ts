/** Nilai tambahan untuk pasangan yang menyambung pasangan sebelumnya, supaya kata pindah utuh. */
const SAMBUNG = 0.5;

/**
 * Memasangkan huruf yang sama di dua teks tanpa mengubah urutannya. Mengutamakan banyak pasangan,
 * dan pasangan yang bersambung dinilai lebih tinggi. Hasilnya [indeks di awal, indeks di akhir].
 */
export function pasangkanHuruf(awal: string, akhir: string): [number, number][] {
  const n = awal.length;
  const m = akhir.length;
  const tabel = () => Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  // terbaik[i][j]: nilai tertinggi dari awal[i..] dan akhir[j..]
  const terbaik = tabel();
  // pasang[i][j]: nilai tertinggi bila awal[i] dipasangkan dengan akhir[j], 0 bila hurufnya beda
  const pasang = tabel();
  const lanjutan = (i: number, j: number) => (pasang[i][j] ? pasang[i][j] + SAMBUNG : 0);

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (awal[i] === akhir[j]) pasang[i][j] = 1 + Math.max(terbaik[i + 1][j + 1], lanjutan(i + 1, j + 1));
      terbaik[i][j] = Math.max(pasang[i][j], terbaik[i + 1][j], terbaik[i][j + 1]);
    }
  }

  const hasil: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (pasang[i][j] && pasang[i][j] === terbaik[i][j]) {
      hasil.push([i, j]);
      // teruskan selama menyambung lebih bernilai daripada mencari pasangan lain
      while (lanjutan(i + 1, j + 1) >= terbaik[i + 1][j + 1] && pasang[i + 1][j + 1]) hasil.push([++i, ++j]);
      i++;
      j++;
    } else if (terbaik[i + 1][j] >= terbaik[i][j + 1]) i++;
    else j++;
  }
  return hasil;
}
