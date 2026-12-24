"use client";

import { createContext, useCallback, useContext, useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { ALAMAT_API } from "@/konfigurasi";
import { rapikanChatVendor } from "@/lib/teks-vendor";
import { GalatApi, buatKlienLangsung, type BuatRencanaBaru, type FilterKatalog, type Klien, type Masukan, type OpsiKirimPesan } from "./klien";
import { klienTanpaNama } from "./nama-peran";
import { sesiTamu } from "./sesi";
import type {
  AcaraStreamAgen,
  AksiDisarankan,
  Calon,
  CekSubsidi,
  DewanAgen,
  HasilAgen,
  HasilKatalogRumah,
  HasilKopilot,
  HasilManual,
  HasilRumahTerdekat,
  InfoPortalVendor,
  JejakKoreksi,
  Kategori,
  Komparasi,
  KomparasiSkemaRumah,
  LangkahAgen,
  NadaNegosiasi,
  Objek,
  Penawaran,
  PengaturanPesta,
  ProfilDana,
  Rencana,
  RencanaKpr,
  RingkasanDaftarRencana,
  RingkasanKeluarga,
  SaluranPesan,
  SkorTransparansi,
  TautanKeluarga,
  UndanganPasangan,
  Vendor,
} from "./tipe";
import { pesanAktif, pihakDenganPeran, setujuBerdua, sudahSetuju } from "./turunan";

/**
 * Satu-satunya penghubung halaman dengan backend. Setelah setiap tindakan, rencana
 * dimuat ulang dari server, jadi versi dan persetujuan di layar selalu yang terbaru.
 */

const KUNCI_RENCANA_AKTIF = "sejalan.rencana_aktif";

export type DataRencana = {
  rencana: Rencana;
  penawaran: Penawaran[];
  riwayat: LangkahAgen[];
  vendor: Vendor[];
  komparasi: Komparasi | null;
  komparasiSkema: KomparasiSkemaRumah | null;
  /** Rumah yang masih terjangkau setelah tiap skenario pesta. Null sebelum skenario ada. */
  rumahTerdekat: HasilRumahTerdekat | null;
  subsidi: CekSubsidi | null;
};

export type Perubahan = { pesta?: PengaturanPesta; profil?: ProfilDana; kpr?: RencanaKpr; masukan?: Masukan };

type NilaiRencana = {
  data: DataRencana | null;
  daftarRencana: RingkasanDaftarRencana[];
  /** true bila website memakai rekaman contoh, bukan backend. */
  contoh: boolean;
  peran: Calon;
  /** true bila sedang dalam Mode Nyata 2 perangkat (peran terkunci pada akun perangkat). */
  modeNyata: boolean;
  /** Nama tindakan yang sedang berjalan. */
  sibuk: string | null;
  galat: string | null;
  galatMuat: string | null;
  galatAgen: string | null;
  modeCadangan: boolean;
  acaraLive: AcaraStreamAgen[];
  dewanAgen: DewanAgen | null;
  aksiDisarankan: AksiDisarankan[];
  jejakKoreksi: JejakKoreksi[];
  skorTransparansi: SkorTransparansi | null;
  drafBalasanWa: string | null;
  infoPortal: InfoPortalVendor | null;
  /** Alasan email tidak benar-benar terkirim, per pesan. Backend tetap mencatat pesannya sebagai terkirim. */
  emailGagal: { pesanId: string; alasan: string } | null;
  mulai: () => void;
  segarkanDiam: () => Promise<void>;
  tutupGalat: () => void;
  gantiPeran: (peran: Calon) => Promise<boolean>;
  pilihRencana: (rencanaId: string) => Promise<boolean>;
  mulaiRencanaNyata: (isi: BuatRencanaBaru) => Promise<boolean>;
  buatUndanganPasangan: () => Promise<UndanganPasangan | null>;
  buatTautanKeluarga: (nama?: string) => Promise<TautanKeluarga | null>;
  buatKodePortalVendor: () => Promise<InfoPortalVendor | null>;
  ambilKatalogRumah: (filter?: FilterKatalog) => Promise<HasilKatalogRumah | null>;
  ambilRingkasanKeluarga: () => Promise<RingkasanKeluarga | null>;
  jalankanAgen: () => Promise<boolean>;
  tanyaKopilot: (pertanyaan: string, nada?: NadaNegosiasi, onAcara?: (a: AcaraStreamAgen) => void) => Promise<HasilKopilot | null>;
  terapkanAksi: (aksi: AksiDisarankan) => Promise<boolean>;
  simpan: (p: Perubahan) => Promise<boolean>;
  setujui: (objek: Objek, objekId?: string | null, opsi?: OpsiKirimPesan) => Promise<boolean>;
  /** Skip untuk demo satu perangkat: mencatat persetujuan calon yang belum setuju. Tidak berlaku di Mode Nyata. */
  lewatiPersetujuan: (objek: Objek, objekId?: string | null, opsi?: OpsiKirimPesan) => Promise<boolean>;
  kirimPesan: (pesanId: string, opsi?: OpsiKirimPesan) => Promise<boolean>;
  gantiPesan: (isi: string, opsi?: { saluran?: SaluranPesan; email_tujuan?: string; vendor_nama_bebas?: string }) => Promise<boolean>;
  buatDrafNego: (isi?: { penawaran_id?: string; nada?: NadaNegosiasi; catatan_tambahan?: string; saluran?: SaluranPesan; email_tujuan?: string }) => Promise<boolean>;
  kunci: () => Promise<boolean>;
  /** Penawaran tempelan yang dihitung dengan angka rencana saat ini. Kosong lagi begitu rencana berubah versi. */
  bandingan: HasilManual[];
  hapusBandingan: (penawaranId: string) => void;
  bedahManual: (isi: { vendor_nama: string; kategori: Kategori; isi_chat_penawaran: string }) => Promise<HasilManual | null>;
  bukaVersiBaru: () => Promise<boolean>;
  aturUlang: () => Promise<boolean>;
};

const Konteks = createContext<NilaiRencana | null>(null);
const pesanGalat = (e: unknown) => (e instanceof GalatApi ? e.message : "Ada kendala di halaman ini. Coba lagi.");

let klienBersama: Promise<Klien> | null = null;
/** Klien dan rencana dibuka sekali per kunjungan, termasuk saat React memasang komponen dua kali. */
export function ambilKlien() {
  klienBersama ??= (ALAMAT_API ? Promise.resolve(buatKlienLangsung(sesiTamu)) : import("./klien-contoh").then((m) => m.buatKlienContoh())).then(klienTanpaNama);
  return klienBersama;
}

export function simpanRencanaAktifLokal(id: string) {
  try {
    sessionStorage.setItem(KUNCI_RENCANA_AKTIF, id);
  } catch {
    // abaikan bila storage tidak tersedia
  }
}

function bacaRencanaAktifLokal(): string | null {
  try {
    return sessionStorage.getItem(KUNCI_RENCANA_AKTIF);
  } catch {
    return null;
  }
}

export function PenyediaRencana({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataRencana | null>(null);
  const [daftarRencana, setDaftarRencana] = useState<RingkasanDaftarRencana[]>([]);
  const [peran, setPeran] = useState<Calon>("calon_b");
  const [sibuk, setSibuk] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatMuat, setGalatMuat] = useState<string | null>(null);
  const [galatAgen, setGalatAgen] = useState<string | null>(null);
  const [modeCadangan, setModeCadangan] = useState(false);
  const [acaraLive, setAcaraLive] = useState<AcaraStreamAgen[]>([]);
  const [dewanAgen, setDewanAgen] = useState<DewanAgen | null>(null);
  const [aksiDisarankan, setAksiDisarankan] = useState<AksiDisarankan[]>([]);
  const [jejakKoreksi, setJejakKoreksi] = useState<JejakKoreksi[]>([]);
  const [skorTransparansi, setSkorTransparansi] = useState<SkorTransparansi | null>(null);
  const [drafBalasanWa, setDrafBalasanWa] = useState<string | null>(null);
  const [infoPortal, setInfoPortal] = useState<InfoPortalVendor | null>(null);
  const [emailGagal, setEmailGagal] = useState<NilaiRencana["emailGagal"]>(null);
  const [tempelan, setTempelan] = useState<{ kunci: string; hasil: HasilManual }[]>([]);

  const idRencana = useRef<string | null>(null);
  const terkini = useRef<{ data: DataRencana | null; peran: Calon }>({ data: null, peran: "calon_b" });
  const berjalan = useRef<Promise<unknown> | null>(null);
  const nomorMuat = useRef(0);

  const muat = useCallback(async (klien: Klien, untuk: Calon, paksaId?: string): Promise<Rencana> => {
    const nomor = ++nomorMuat.current;
    if (paksaId) {
      idRencana.current = paksaId;
      simpanRencanaAktifLokal(paksaId);
    }
    const daftar = await klien.daftarRencana().catch(() => [] as RingkasanDaftarRencana[]);
    setDaftarRencana(daftar);

    if (!idRencana.current) {
      const tersimpan = bacaRencanaAktifLokal();
      if (tersimpan && daftar.some((x) => x.id === tersimpan)) {
        idRencana.current = tersimpan;
      } else {
        idRencana.current = await klien.bukaRencana();
      }
    }

    const id = idRencana.current;
    const lama = terkini.current.data;
    const pratinjau = lama?.rencana.id === id ? lama.rencana : await klien.rencana(id, null);

    // Di Mode Nyata, perangkat otomatis terkunci pada peran miliknya sendiri.
    const peranEfektif: Calon = pratinjau.mode_demo === false && pratinjau.peran_saya ? pratinjau.peran_saya : untuk;
    const pihakAktifId = pratinjau.mode_demo === false ? null : pihakDenganPeran(pratinjau, peranEfektif).id;

    const [rencana, penawaran, riwayat] = await Promise.all([
      klien.rencana(id, pihakAktifId),
      klien.penawaran(id),
      klien.riwayat(id),
    ]);
    const samaVersi = lama !== null && lama.rencana.id === id && lama.rencana.versi === rencana.versi && lama.komparasi !== null;
    const lengkap = rencana.profil_dana !== null && rencana.rencana_kpr !== null;
    const [komparasi, komparasiSkema, subsidi, vendor] = samaVersi
      ? [lama.komparasi, lama.komparasiSkema, lama.subsidi, lama.vendor]
      : await Promise.all([
          lengkap ? klien.komparasi(id) : null,
          lengkap && ALAMAT_API ? klien.komparasiSkemaRumah(id).catch(() => null) : null,
          lengkap ? klien.subsidi(rencana) : null,
          klien.vendor(rencana.kota_kab),
        ]);
    // skenario bisa baru muncul tanpa versi berubah, yaitu setelah agen selesai menghitung
    const kunciSkenario = (r: Rencana) => r.skenario.map((s) => s.id).join();
    const rumahTerdekat =
      samaVersi && lama.rumahTerdekat && kunciSkenario(lama.rencana) === kunciSkenario(rencana)
        ? lama.rumahTerdekat
        : lengkap && rencana.skenario.length
          ? await klien.rumahTerdekat(id).catch(() => null)
          : null;
    // pemuatan yang lebih baru sudah berjalan, jadi hasil lama ini tidak boleh menimpanya
    if (nomor !== nomorMuat.current) return rencana;
    const baru: DataRencana = { rencana, penawaran, riwayat, komparasi, komparasiSkema, rumahTerdekat, subsidi, vendor };
    terkini.current = { data: baru, peran: peranEfektif };
    setData(baru);
    setPeran(peranEfektif);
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

  /** Muat ulang diam-diam untuk sinkronisasi 2 perangkat atau menunggu balasan live Portal Vendor. */
  const segarkanDiam = useCallback(async () => {
    if (berjalan.current || !idRencana.current) return;
    try {
      const klien = await ambilKlien();
      await muat(klien, terkini.current.peran);
    } catch {
      // abaikan gangguan sementara saat polling
    }
  }, [muat]);

  const terapkanHasilAgen = useCallback((h: HasilAgen) => {
    setModeCadangan(Boolean(h.mode_cadangan));
    if (h.dewan_agen) setDewanAgen(h.dewan_agen);
    if (h.aksi_disarankan) setAksiDisarankan(h.aksi_disarankan);
    if (h.data?.jejak_koreksi) setJejakKoreksi(h.data.jejak_koreksi);
    const audit = h.data?.audit_vendor;
    if (audit) {
      const skor = audit.skor_transparansi ?? null;
      // backend menandai perintah tersembunyi terpisah dari tingkat risikonya
      setSkorTransparansi(skor && audit.terdeteksi_injeksi ? { ...skor, tingkat_risiko: "bahaya_injeksi" } : skor);
      setDrafBalasanWa(audit.draf_balasan_wa ?? null);
    }
  }, []);

  const modeNyata = data?.rencana.mode_demo === false;
  const kunciHitungan = data ? `${data.rencana.id}-${data.rencana.versi}` : "";
  const bandingan = useMemo(() => tempelan.filter((x) => x.kunci === kunciHitungan).map((x) => x.hasil), [tempelan, kunciHitungan]);

  const nilai = useMemo<NilaiRencana>(() => {
    const kirim = async (klien: Klien, pesanId: string, opsi?: OpsiKirimPesan) => {
      const h = await klien.kirimPesan(pesanId, opsi);
      setEmailGagal(h?.email && !h.email.terkirim ? { pesanId, alasan: h.email.alasan ?? "" } : null);
    };
    const suara = (klien: Klien, r: Rencana, objek: Objek, objekId: string | null, keputusan: "setuju" | "ubah", oleh: Calon = terkini.current.peran) =>
      klien.setujui(r.id, { pihak_id: pihakDenganPeran(r, oleh).id, versi: r.versi, objek, objek_id: objekId, keputusan });
    /** Langkah yang menyusul begitu kedua calon setuju. */
    const sesudahSetuju = async (klien: Klien, id: string, objek: Objek, objekId: string | null, opsi?: OpsiKirimPesan) => {
      const r = await klien.rencana(id, null);
      if (!setujuBerdua(r, objek, objekId)) return;
      // Hanya vendor simulasi di mode contoh yang langsung terkirim. Selain itu, pengguna menekan tombol kirim sendiri.
      if (objek === "pesan_vendor" && objekId && r.status === "MENUNGGU_IZIN_KIRIM") {
        const pesan = r.pesan_vendor.find((x) => x.id === objekId);
        if (r.mode_demo !== false && (opsi?.saluran ?? pesan?.saluran ?? "simulasi") === "simulasi") {
          setSibuk("kirim");
          await kirim(klien, objekId, opsi);
        }
      }
      if (objek === "rencana_akhir" && r.status === "MENUNGGU_KUNCI") await klien.kunci(r.id, r.versi);
    };

    return {
      data,
      daftarRencana,
      contoh: !ALAMAT_API,
      peran,
      modeNyata,
      sibuk,
      galat,
      galatMuat,
      galatAgen,
      modeCadangan,
      acaraLive,
      dewanAgen,
      aksiDisarankan,
      jejakKoreksi,
      skorTransparansi,
      drafBalasanWa,
      infoPortal,
      emailGagal,
      mulai,
      segarkanDiam,
      tutupGalat: () => setGalat(null),
      gantiPeran: (untuk) =>
        kerjakan("peran", async (klien, d) => {
          if (d.rencana.mode_demo === false) return;
          await muat(klien, untuk);
        }),
      pilihRencana: (rencanaId) =>
        kerjakan("pilih", async (klien) => {
          setDewanAgen(null);
          setAksiDisarankan([]);
          setJejakKoreksi([]);
          setSkorTransparansi(null);
          setDrafBalasanWa(null);
          setInfoPortal(null);
          setAcaraLive([]);
          await muat(klien, "calon_a", rencanaId);
        }),
      mulaiRencanaNyata: (isi) =>
        kerjakan("buat_nyata", async (klien) => {
          const baru = await klien.buatRencanaBaru({ ...isi, contoh: false });
          setDewanAgen(null);
          setAksiDisarankan([]);
          setJejakKoreksi([]);
          setSkorTransparansi(null);
          setDrafBalasanWa(null);
          setInfoPortal(null);
          setAcaraLive([]);
          await muat(klien, "calon_a", baru.id);
        }),
      buatUndanganPasangan: async () => {
        let hasil: UndanganPasangan | null = null;
        await kerjakan("undangan", async (klien, d) => {
          hasil = await klien.undanganPasangan(d.rencana.id);
        });
        return hasil;
      },
      buatTautanKeluarga: async (nama = "Keluarga") => {
        let hasil: TautanKeluarga | null = null;
        await kerjakan("tautan_keluarga", async (klien, d) => {
          hasil = await klien.tautanKeluarga(d.rencana.id, nama);
        });
        return hasil;
      },
      buatKodePortalVendor: async () => {
        let hasil: InfoPortalVendor | null = null;
        await kerjakan("portal_vendor", async (klien, d) => {
          hasil = await klien.buatKodePortalVendor(d.rencana.id);
          setInfoPortal(hasil);
        });
        return hasil;
      },
      ambilKatalogRumah: async (filter) => {
        try {
          const klien = await ambilKlien();
          return await klien.katalogRumah(filter);
        } catch {
          // daftar yang tampil tetap rekaman terakhir, lengkap dengan tanggalnya
          return null;
        }
      },
      ambilRingkasanKeluarga: async () => {
        const d = terkini.current.data;
        if (!d) return null;
        try {
          const klien = await ambilKlien();
          return await klien.ringkasanKeluarga(d.rencana.id);
        } catch (e) {
          setGalat(pesanGalat(e));
          return null;
        }
      },
      jalankanAgen: () => {
        setGalatAgen(null);
        setAcaraLive([]);
        return kerjakan(
          "agen",
          async (klien, d) => {
            const h = await klien.jalankanAgenStream(d.rencana.id, (acara) => {
              setAcaraLive((lalu) => [...lalu.slice(-40), acara]);
            });
            terapkanHasilAgen(h);
            // Skenario pertama dihitung ulang dari isian pasangan, supaya angka yang keliru ditulis AI tidak pernah tampil.
            if (ALAMAT_API && d.rencana.status === "DRAF") await klien.hitungSkenario(d.rencana.id).catch(() => undefined);
          },
          setGalatAgen,
        );
      },
      tanyaKopilot: async (pertanyaan, nada = "sopan_tegas", onAcara) => {
        const d = terkini.current.data;
        if (!d) return null;
        let hasil: HasilKopilot | null = null;
        setSibuk("kopilot");
        setGalat(null);
        try {
          const klien = await ambilKlien();
          const pihakSaya = pihakDenganPeran(d.rencana, terkini.current.peran).id;
          hasil = await klien.tanyaKopilotStream(
            d.rencana.id,
            pertanyaan,
            { sebagai_pihak_id: pihakSaya, nada_negosiasi: nada },
            (a) => {
              setAcaraLive((lalu) => [...lalu.slice(-40), a]);
              onAcara?.(a);
            },
          );
          if (hasil.aksi_disarankan.length) setAksiDisarankan(hasil.aksi_disarankan);
          await muat(klien, terkini.current.peran);
        } catch (e) {
          setGalat(pesanGalat(e));
        } finally {
          setSibuk(null);
        }
        return hasil;
      },
      terapkanAksi: (aksi) =>
        kerjakan("aksi", async (klien, d) => {
          if (aksi.jenis === "salin_teks" && aksi.teks_salin) {
            await navigator.clipboard?.writeText(aksi.teks_salin);
            return;
          }
          if (aksi.jenis === "api_mutasi" && aksi.method && aksi.endpoint) {
            await klien.jalankanMutasiMentah(aksi.method, aksi.endpoint, aksi.payload);
            const r = await klien.rencana(d.rencana.id, null);
            if (["DRAF", "MENUNGGU_BATAS", "MENYUSUN_PESAN", "MENUNGGU_IZIN_KIRIM"].includes(r.status)) {
              await klien.hitungSkenario(d.rencana.id).catch(() => undefined);
            }
          }
        }),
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
            const draf = r.pesan_vendor.filter((x) => x.arah !== "masuk" && x.status === "draf").at(-1);
            await suara(klien, r, "pesan_vendor", draf?.id ?? null, "ubah");
          }
          if (["MENUNGGU_BATAS", "MENYUSUN_PESAN", "MENUNGGU_IZIN_KIRIM"].includes(r.status)) await klien.hitungSkenario(id);
        }),
      setujui: (objek, objekId = null, opsi) =>
        kerjakan("setujui", async (klien, d) => {
          await suara(klien, d.rencana, objek, objekId, "setuju");
          await sesudahSetuju(klien, d.rencana.id, objek, objekId, opsi);
        }),
      lewatiPersetujuan: (objek, objekId = null, opsi) =>
        kerjakan("lewati", async (klien, { rencana: r }) => {
          if (r.mode_demo === false) throw new GalatApi("TIDAK_BERWENANG", "Di Mode Nyata, pasangan menyetujui dari perangkatnya sendiri.", 403);
          for (const p of ["calon_a", "calon_b"] as const) if (!sudahSetuju(r, p, objek, objekId)) await suara(klien, r, objek, objekId, "setuju", p);
          await sesudahSetuju(klien, r.id, objek, objekId, opsi);
        }),
      kirimPesan: (pesanId, opsi) => kerjakan("kirim", (klien) => kirim(klien, pesanId, opsi)),
      gantiPesan: (isi, opsi) =>
        kerjakan("pesan", async (klien, { rencana: r }) => {
          const p = pesanAktif(r);
          await klien.buatPesan(r.id, {
            vendor_id: p?.vendor_id ?? undefined,
            vendor_nama_bebas: opsi?.vendor_nama_bebas ?? p?.vendor_nama_bebas ?? undefined,
            email_tujuan: opsi?.email_tujuan ?? p?.email_tujuan ?? undefined,
            saluran: opsi?.saluran ?? p?.saluran ?? (r.mode_demo === false ? "portal_vendor" : "simulasi"),
            isi,
            jumlah_tamu: p?.jumlah_tamu ?? r.target_tamu,
          });
        }),
      buatDrafNego: (isi = {}) =>
        kerjakan("nego", async (klien, d) => {
          await klien.buatDrafNego(d.rencana.id, isi);
        }),
      kunci: () => kerjakan("kunci", (klien, { rencana: r }) => klien.kunci(r.id, r.versi)),
      bedahManual: async (isi) => {
        let hasil: HasilManual | null = null;
        await kerjakan("manual", async (klien, d) => {
          const h = await klien.penawaranManual(d.rencana.id, { ...isi, isi_chat_penawaran: rapikanChatVendor(isi.isi_chat_penawaran) });
          hasil = h;
          const sama = (x: HasilManual) => x.penawaran.vendor_nama === h.penawaran.vendor_nama && x.penawaran.kategori === h.penawaran.kategori;
          setTempelan((lalu) => [...lalu.filter((x) => !sama(x.hasil)), { kunci: `${d.rencana.id}-${d.rencana.versi}`, hasil: h }].slice(-8));
        });
        return hasil;
      },
      bandingan,
      hapusBandingan: (penawaranId) => setTempelan((lalu) => lalu.filter((x) => x.hasil.penawaran.id !== penawaranId)),
      bukaVersiBaru: () => kerjakan("versi", (klien, d) => klien.bukaVersiBaru(d.rencana.id)),
      aturUlang: () => {
        setGalatAgen(null);
        setModeCadangan(false);
        setDewanAgen(null);
        setAksiDisarankan([]);
        setJejakKoreksi([]);
        setSkorTransparansi(null);
        setDrafBalasanWa(null);
        setInfoPortal(null);
        setAcaraLive([]);
        return kerjakan("ulang", async (klien, d) => {
          await klien.aturUlang(d.rencana.id);
          // pihak dibuat ulang di server, jadi pengenal lama tidak berlaku
          idRencana.current = null;
          terkini.current = { ...terkini.current, data: null };
        });
      },
    };
  }, [
    data,
    daftarRencana,
    peran,
    modeNyata,
    sibuk,
    galat,
    galatMuat,
    galatAgen,
    modeCadangan,
    acaraLive,
    dewanAgen,
    aksiDisarankan,
    jejakKoreksi,
    skorTransparansi,
    drafBalasanWa,
    infoPortal,
    emailGagal,
    bandingan,
    mulai,
    segarkanDiam,
    kerjakan,
    muat,
    terapkanHasilAgen,
  ]);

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

/** Di mode nyata, perangkat kedua hanya mengambil alih bila perangkat pertama tidak menjalankan agen. */
const TUNDA_PERANGKAT_KEDUA_MS = 30_000;

/** Jalankan agen sekali saat halaman dibuka dan rencana memang menunggu giliran agen. */
export function useAgenOtomatis(giliran: boolean) {
  const { jalankanAgen, galatAgen, sibuk, modeNyata, peran } = useRencana();
  const jalan = useEffectEvent(() => void jalankanAgen());
  const siap = giliran && !galatAgen && !sibuk;
  const tunda = modeNyata && peran === "calon_b";
  useEffect(() => {
    if (!siap) return;
    if (!tunda) return jalan();
    const id = setTimeout(() => jalan(), TUNDA_PERANGKAT_KEDUA_MS);
    return () => clearTimeout(id);
  }, [siap, tunda]);
}

/** Muat ulang diam-diam selama masih ada yang ditunggu, misalnya balasan vendor atau pasangan di perangkat lain. */
export function usePantau(menunggu: boolean) {
  const { segarkanDiam } = useRencana();
  useEffect(() => {
    if (!menunggu) return;
    const id = setInterval(() => void segarkanDiam(), 4000);
    return () => clearInterval(id);
  }, [menunggu, segarkanDiam]);
}
