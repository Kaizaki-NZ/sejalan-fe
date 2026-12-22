"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ALAMAT_API } from "@/konfigurasi";
import { GalatApi, buatKlienLangsung, type Klien, type Masukan } from "./klien";
import { klienTanpaNama } from "./nama-peran";
import { sesiTamu } from "./sesi";
import type { Calon, CekSubsidi, HasilManual, Kategori, Komparasi, LangkahAgen, Objek, Penawaran, PengaturanPesta, ProfilDana, Rencana, RencanaKpr, Vendor } from "./tipe";
import { pesanAktif, pihakDenganPeran, setujuBerdua } from "./turunan";

/**
 * Satu-satunya penghubung halaman dengan backend. Setelah setiap tindakan, rencana
 * dimuat ulang dari server, jadi versi dan persetujuan di layar selalu yang terbaru.
 */

export type DataRencana = {
  rencana: Rencana;
  penawaran: Penawaran[];
  riwayat: LangkahAgen[];
  vendor: Vendor[];
  komparasi: Komparasi | null;
  subsidi: CekSubsidi | null;
};

export type Perubahan = { pesta?: PengaturanPesta; profil?: ProfilDana; kpr?: RencanaKpr; masukan?: Masukan };

type NilaiRencana = {
  data: DataRencana | null;
  /** true bila website memakai rekaman contoh, bukan backend. */
  contoh: boolean;
  peran: Calon;
  /** Nama tindakan yang sedang berjalan. */
  sibuk: string | null;
  galat: string | null;
  galatMuat: string | null;
  galatAgen: string | null;
  modeCadangan: boolean;
  mulai: () => void;
  tutupGalat: () => void;
  gantiPeran: (peran: Calon) => Promise<boolean>;
  jalankanAgen: () => Promise<boolean>;
  simpan: (p: Perubahan) => Promise<boolean>;
  setujui: (objek: Objek, objekId?: string | null) => Promise<boolean>;
  kirimPesan: (pesanId: string) => Promise<boolean>;
  gantiPesan: (isi: string) => Promise<boolean>;
  kunci: () => Promise<boolean>;
  bedahManual: (isi: { vendor_nama: string; kategori: Kategori; isi_chat_penawaran: string }) => Promise<HasilManual | null>;
  bukaVersiBaru: () => Promise<boolean>;
  aturUlang: () => Promise<boolean>;
};

const Konteks = createContext<NilaiRencana | null>(null);
const pesanGalat = (e: unknown) => (e instanceof GalatApi ? e.message : "Ada kendala di halaman ini. Coba lagi.");

let klienBersama: Promise<Klien> | null = null;
/** Klien dan rencana dibuka sekali per kunjungan, termasuk saat React memasang komponen dua kali. */
function ambilKlien() {
  klienBersama ??= (ALAMAT_API ? Promise.resolve(buatKlienLangsung(sesiTamu)) : import("./klien-contoh").then((m) => m.buatKlienContoh())).then(klienTanpaNama);
  return klienBersama;
}

export function PenyediaRencana({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataRencana | null>(null);
  const [peran, setPeran] = useState<Calon>("calon_b");
  const [sibuk, setSibuk] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatMuat, setGalatMuat] = useState<string | null>(null);
  const [galatAgen, setGalatAgen] = useState<string | null>(null);
  const [modeCadangan, setModeCadangan] = useState(false);

  const idRencana = useRef<string | null>(null);
  const terkini = useRef<{ data: DataRencana | null; peran: Calon }>({ data: null, peran: "calon_b" });
  const berjalan = useRef<Promise<unknown> | null>(null);

  const muat = useCallback(async (klien: Klien, untuk: Calon): Promise<Rencana> => {
    idRencana.current ??= await klien.bukaRencana();
    const id = idRencana.current;
    const lama = terkini.current.data;
    const pihak = lama?.rencana.id === id ? lama.rencana : await klien.rencana(id, null);
    const [rencana, penawaran, riwayat] = await Promise.all([klien.rencana(id, pihakDenganPeran(pihak, untuk).id), klien.penawaran(id), klien.riwayat(id)]);
    const samaVersi = lama !== null && lama.rencana.id === id && lama.rencana.versi === rencana.versi && lama.komparasi !== null;
    const lengkap = rencana.profil_dana !== null && rencana.rencana_kpr !== null;
    const [komparasi, subsidi, vendor] = samaVersi
      ? [lama.komparasi, lama.subsidi, lama.vendor]
      : await Promise.all([lengkap ? klien.komparasi(id) : null, lengkap ? klien.subsidi(rencana) : null, klien.vendor(rencana.kota_kab)]);
    const baru = { rencana, penawaran, riwayat, komparasi, subsidi, vendor };
    terkini.current = { data: baru, peran: untuk };
    setData(baru);
    setPeran(untuk);
    return rencana;
  }, []);

  /** Jalankan satu tindakan pada satu waktu, lalu muat ulang rencana dari server. */
  const kerjakan = useCallback(
    async (nama: string, kerja: (klien: Klien, d: DataRencana) => Promise<unknown>, saatGagal: (pesan: string) => void = setGalat) => {
      if (berjalan.current) return false;
      const tugas = (async () => {
        const klien = await ambilKlien();
        const d = terkini.current.data;
        if (!d) return false;
        try {
          await kerja(klien, d);
          await muat(klien, terkini.current.peran);
          return true;
        } catch (e) {
          saatGagal(pesanGalat(e));
          // status di server bisa sudah berubah walau tindakan gagal
          await muat(klien, terkini.current.peran).catch(() => undefined);
          return false;
        }
      })();
      berjalan.current = tugas;
      setSibuk(nama);
      setGalat(null);
      try {
        return await tugas;
      } finally {
        berjalan.current = null;
        setSibuk(null);
      }
    },
    [muat],
  );

  const mulai = useCallback(() => {
    if (terkini.current.data || berjalan.current) return;
    const tugas = ambilKlien().then((k) => muat(k, terkini.current.peran));
    berjalan.current = tugas;
    setGalatMuat(null);
    tugas.catch((e) => setGalatMuat(pesanGalat(e))).finally(() => {
      berjalan.current = null;
    });
  }, [muat]);

  const nilai = useMemo<NilaiRencana>(() => {
    const suara = (klien: Klien, r: Rencana, objek: Objek, objekId: string | null, keputusan: "setuju" | "ubah") =>
      klien.setujui(r.id, { pihak_id: pihakDenganPeran(r, terkini.current.peran).id, versi: r.versi, objek, objek_id: objekId, keputusan });

    return {
      data,
      contoh: !ALAMAT_API,
      peran,
      sibuk,
      galat,
      galatMuat,
      galatAgen,
      modeCadangan,
      mulai,
      tutupGalat: () => setGalat(null),
      gantiPeran: (untuk) =>
        kerjakan("peran", async (klien) => {
          await muat(klien, untuk);
        }),
      jalankanAgen: () => {
        setGalatAgen(null);
        return kerjakan(
          "agen",
          async (klien, d) => {
            const h = await klien.jalankanAgen(d.rencana.id);
            setModeCadangan(h.mode_cadangan);
          },
          setGalatAgen,
        );
      },
      simpan: (p) =>
        kerjakan("simpan", async (klien, { rencana: { id } }) => {
          if (p.pesta) await klien.simpanPesta(id, p.pesta);
          if (p.profil) await klien.simpanProfil(id, p.profil);
          if (p.kpr) await klien.simpanKpr(id, p.kpr);
          if (p.masukan) await klien.simpanMasukan(id, p.masukan);
          if (!p.pesta && !p.profil && !p.kpr && !p.masukan) return;
          setGalatAgen(null);
          // versi naik: langkah yang sudah lewat diulang memakai angka baru
          const r = await klien.rencana(id, null);
          if (r.status === "MENUNGGU_KUNCI") await suara(klien, r, "rencana_akhir", null, "ubah");
          if (r.status === "MENUNGGU_IZIN_KIRIM") {
            const draf = r.pesan_vendor.filter((x) => x.status === "draf").at(-1);
            await suara(klien, r, "pesan_vendor", draf?.id ?? null, "ubah");
          }
          if (["MENUNGGU_BATAS", "MENYUSUN_PESAN", "MENUNGGU_IZIN_KIRIM"].includes(r.status)) await klien.hitungSkenario(id);
        }),
      setujui: (objek, objekId = null) =>
        kerjakan("setujui", async (klien, d) => {
          await suara(klien, d.rencana, objek, objekId, "setuju");
          const r = await klien.rencana(d.rencana.id, null);
          if (!setujuBerdua(r, objek, objekId)) return;
          if (objek === "pesan_vendor" && objekId && r.status === "MENUNGGU_IZIN_KIRIM") await klien.kirimPesan(objekId);
          if (objek === "rencana_akhir" && r.status === "MENUNGGU_KUNCI") await klien.kunci(r.id, r.versi);
        }),
      kirimPesan: (pesanId) => kerjakan("kirim", (klien) => klien.kirimPesan(pesanId)),
      gantiPesan: (isi) =>
        kerjakan("pesan", async (klien, { rencana: r }) => {
          const p = pesanAktif(r);
          if (p) await klien.buatPesan(r.id, { vendor_id: p.vendor_id, isi, jumlah_tamu: p.jumlah_tamu });
        }),
      kunci: () => kerjakan("kunci", (klien, { rencana: r }) => klien.kunci(r.id, r.versi)),
      bedahManual: async (isi) => {
        let hasil: HasilManual | null = null;
        await kerjakan("manual", async (klien, d) => {
          hasil = await klien.penawaranManual(d.rencana.id, isi);
        });
        return hasil;
      },
      bukaVersiBaru: () => kerjakan("versi", (klien, d) => klien.bukaVersiBaru(d.rencana.id)),
      aturUlang: () => {
        setGalatAgen(null);
        setModeCadangan(false);
        return kerjakan("ulang", async (klien, d) => {
          await klien.aturUlang(d.rencana.id);
          // pihak dibuat ulang di server, jadi pengenal lama tidak berlaku
          idRencana.current = null;
          terkini.current = { ...terkini.current, data: null };
        });
      },
    };
  }, [data, peran, sibuk, galat, galatMuat, galatAgen, modeCadangan, mulai, kerjakan, muat]);

  return <Konteks.Provider value={nilai}>{children}</Konteks.Provider>;
}

export function useRencana() {
  const n = useContext(Konteks);
  if (!n) throw new Error("useRencana harus dipakai di dalam PenyediaRencana");
  return n;
}

/** Untuk isi halaman di dalam PerluRencana, yang datanya pasti sudah ada. */
export function useDataRencana() {
  const n = useRencana();
  if (!n.data) throw new Error("useDataRencana harus dipakai di dalam PerluRencana");
  return { ...n, data: n.data };
}

/** Jalankan agen sekali saat halaman dibuka dan rencana memang menunggu giliran agen. */
export function useAgenOtomatis(giliran: boolean) {
  const { jalankanAgen, galatAgen, sibuk } = useRencana();
  useEffect(() => {
    if (giliran && !galatAgen && !sibuk) void jalankanAgen();
  }, [giliran, galatAgen, sibuk, jalankanAgen]);
}
