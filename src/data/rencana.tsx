"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Status rencana demo di browser. Nanti diganti panggilan ke backend
 * sejalan-be; komponen cukup memakai hook useRencana tanpa berubah.
 * Batas dana rahasia pihak lain tidak disimpan di sini.
 */

export type Objek = "batas_pesta" | "pesan_vendor" | "rencana_akhir";
export type Calon = "dina" | "raka";
type SetujuPer = Record<Calon, boolean>;

type Keadaan = {
  versi: number;
  persetujuan: Record<Objek, SetujuPer>;
  skenarioDihitung: boolean;
  pesanTerkirim: boolean;
  balasanTerbaca: boolean;
  pilihan: string;
};

const awal = (): Keadaan => ({
  versi: 3,
  // Dina sudah menyetujui setiap langkah di contoh demo. Pengunjung berperan sebagai Raka.
  persetujuan: {
    batas_pesta: { dina: true, raka: false },
    pesan_vendor: { dina: true, raka: false },
    rencana_akhir: { dina: true, raka: false },
  },
  skenarioDihitung: false,
  pesanTerkirim: false,
  balasanTerbaca: false,
  pilihan: "250",
});

type NilaiRencana = Keadaan & {
  setujui: (objek: Objek, oleh?: Calon) => void;
  kirimPesan: () => void;
  tandai: (kunci: "skenarioDihitung" | "balasanTerbaca") => void;
  pilih: (id: string) => void;
  aturUlang: () => void;
  sudahLengkap: (objek: Objek) => boolean;
};

const Konteks = createContext<NilaiRencana | null>(null);

export function PenyediaRencana({ children }: { children: ReactNode }) {
  const [k, setK] = useState<Keadaan>(awal);

  const setujui = useCallback((objek: Objek, oleh: Calon = "raka") => {
    setK((s) => ({ ...s, persetujuan: { ...s.persetujuan, [objek]: { ...s.persetujuan[objek], [oleh]: true } } }));
  }, []);

  const kirimPesan = useCallback(() => {
    setK((s) => {
      const izin = s.persetujuan.pesan_vendor;
      // aturan yang sama dengan backend: tanpa izin kedua calon, pesan tidak terkirim, dan hanya sekali
      if (!izin.dina || !izin.raka || s.pesanTerkirim) return s;
      return { ...s, pesanTerkirim: true };
    });
  }, []);

  const tandai = useCallback((kunci: "skenarioDihitung" | "balasanTerbaca") => {
    setK((s) => (s[kunci] ? s : { ...s, [kunci]: true }));
  }, []);

  const pilih = useCallback((id: string) => {
    setK((s) => {
      if (s.pilihan === id) return s;
      // isi berubah: versi naik dan persetujuan akhir yang lama tidak berlaku lagi
      return { ...s, pilihan: id, versi: s.versi + 1, persetujuan: { ...s.persetujuan, rencana_akhir: { dina: false, raka: false } } };
    });
  }, []);

  const aturUlang = useCallback(() => setK(awal()), []);

  const nilai = useMemo<NilaiRencana>(
    () => ({
      ...k,
      setujui,
      kirimPesan,
      tandai,
      pilih,
      aturUlang,
      sudahLengkap: (objek) => k.persetujuan[objek].dina && k.persetujuan[objek].raka,
    }),
    [k, setujui, kirimPesan, tandai, pilih, aturUlang],
  );

  return <Konteks.Provider value={nilai}>{children}</Konteks.Provider>;
}

export function useRencana() {
  const n = useContext(Konteks);
  if (!n) throw new Error("useRencana harus dipakai di dalam PenyediaRencana");
  return n;
}
