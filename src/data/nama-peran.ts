import { GalatApi, type Klien } from "./klien";
import type { Calon, Pihak, Rencana } from "./tipe";

/** Di mode contoh, website menyebut kedua calon dengan perannya. Di mode nyata, nama asli pasangan tetap dipakai. */
export const LABEL_CALON: Record<Calon, string> = { calon_a: "Perempuan", calon_b: "Laki-Laki" };

const labelPihak = (p: Pihak) => (p.peran === "keluarga" ? p.nama : LABEL_CALON[p.peran]);

/** Pengganti nama calon di dalam kalimat dari backend, misalnya "Batas dana pribadi Raka". Hanya kata utuh yang diganti. */
export function penggantiNama(pihak: Pihak[]): (teks: string) => string {
  const peta = new Map(pihak.filter((p) => p.peran !== "keluarga" && p.nama).map((p) => [p.nama, labelPihak(p)]));
  if (!peta.size) return (teks) => teks;
  const pilihan = [...peta.keys()].map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const pola = new RegExp(`(?<![\\p{L}\\p{N}])(?:${pilihan})(?![\\p{L}\\p{N}])`, "gu");
  return (teks) => teks.replace(pola, (n) => peta.get(n) ?? n);
}

export function labeliRencana(r: Rencana): Rencana {
  if (r.mode_demo === false) return r;
  const ganti = penggantiNama(r.pihak);
  return {
    ...r,
    pihak: r.pihak.map((p) => ({ ...p, nama: labelPihak(p) })),
    skenario: r.skenario.map((s) => ({
      ...s,
      detail_hitung: {
        ...s.detail_hitung,
        benturan: s.detail_hitung.benturan.map((b) => ({ ...b, pihak_terkait: ganti(b.pihak_terkait), penjelasan: ganti(b.penjelasan) })),
      },
    })),
  };
}

/** Bungkus klien supaya rencana contoh, riwayat agen, dan pesan galat memakai sebutan peran. */
export function klienTanpaNama(klien: Klien): Klien {
  let ganti = (teks: string) => teks;
  const aman =
    <A extends unknown[], T>(kerja: (...a: A) => Promise<T>) =>
    async (...a: A): Promise<T> => {
      try {
        return await kerja(...a);
      } catch (e) {
        throw e instanceof GalatApi ? new GalatApi(e.kode, ganti(e.message), e.status) : e;
      }
    };
  const bungkus = Object.fromEntries(Object.entries(klien).map(([nama, kerja]) => [nama, aman(kerja as (...a: unknown[]) => Promise<unknown>)])) as unknown as Klien;
  return {
    ...bungkus,
    rencana: aman(async (id, sebagai) => {
      const r = await klien.rencana(id, sebagai);
      ganti = r.mode_demo === false ? (teks) => teks : penggantiNama(r.pihak);
      return labeliRencana(r);
    }),
    riwayat: aman(async (id) => (await klien.riwayat(id)).map((l) => ({ ...l, sub_tugas: ganti(l.sub_tugas) }))),
  };
}
