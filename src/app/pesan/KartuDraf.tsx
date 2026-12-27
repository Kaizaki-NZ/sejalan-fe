"use client";

import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { ambilKlien, useDataRencana } from "@/data/rencana";
import type { PesanVendor, SaluranPesan } from "@/data/tipe";
import { kateringBersama, setujuBerdua } from "@/data/turunan";
import { IsianPilihan, IsianTeks } from "@/komponen/ui/Isian";
import { CATATAN_SKIP, DaftarSetuju, TombolSetuju, TombolSkip, useBisaSkip } from "@/komponen/ui/Persetujuan";
import { Tombol } from "@/komponen/ui/Tombol";
import { sebutKatering } from "./KartuKelompok";
import { NAMA_SALURAN, PesanKeluar, ProsesKirim } from "./Percakapan";

const PILIHAN: { nilai: SaluranPesan; label: string }[] = [
  { nilai: "simulasi", label: "Vendor simulasi, langsung dibalas" },
  { nilai: "portal_vendor", label: "Portal vendor, dibalas dari tab atau HP lain" },
  { nilai: "email_resend", label: "Email vendor" },
];

/**
 * Draf agen di dalam percakapan. Tidak ada yang terkirim sebelum kedua calon setuju.
 * Tujuannya ikut disetujui, jadi mengganti isi atau penerima selalu menjadi draf baru.
 */
export function KartuDraf({ pesan }: { pesan: PesanVendor }) {
  const { data, contoh, modeNyata, sibuk, catatanVendor, gantiPesan, kirimPesan, jalankanAgen } = useDataRencana();
  const bisaSkip = useBisaSkip("pesan_vendor", pesan.id);
  const awal = {
    isi: pesan.isi,
    saluran: pesan.saluran ?? ("simulasi" as SaluranPesan),
    vendor: pesan.vendor_nama_bebas ?? data.vendor.find((v) => v.id === pesan.vendor_id)?.nama ?? "Vendor",
    email: pesan.email_tujuan ?? "",
  };
  const [ubah, setUbah] = useState<typeof awal | null>(null);
  const [emailAktif, setEmailAktif] = useState<boolean | null>(null);

  useEffect(() => {
    if (contoh) return;
    let pasang = true;
    void ambilKlien()
      .then((k) => k.emailAktif())
      .catch(() => false)
      .then((x) => pasang && setEmailAktif(x));
    return () => {
      pasang = false;
    };
  }, [contoh]);

  if (sibuk === "kirim") {
    return (
      <>
        <PesanKeluar pesan={pesan} proses />
        <ProsesKirim saluran={awal.saluran} vendor={awal.vendor} />
      </>
    );
  }

  const berdua = setujuBerdua(data.rencana, "pesan_vendor", pesan.id);
  // tawaran lanjutan tetap untuk vendor yang sama
  const katering = contoh || (pesan.putaran ?? 1) > 1 ? [] : kateringBersama(data.rencana, data.vendor);
  const kini = ubah ?? awal;
  const lewatEmail = kini.saluran === "email_resend";
  const emailSalah = lewatEmail && !/^\S+@\S+\.\S+$/.test(kini.email.trim());
  const emailMati = lewatEmail && emailAktif === false;

  async function simpan(baru: typeof awal) {
    const sama = baru.isi.trim() === awal.isi.trim() && baru.saluran === awal.saluran && baru.vendor.trim() === awal.vendor && baru.email.trim() === awal.email;
    // tanpa perubahan, persetujuan yang sudah ada tidak perlu diulang
    const beres =
      sama ||
      (await gantiPesan({
        // sapaan ikut berganti, supaya pesan tidak menyebut vendor yang lama
        isi: baru.isi.trim().replaceAll(awal.vendor, baru.vendor.trim()),
        saluran: baru.saluran,
        vendor_nama_bebas: baru.vendor.trim(),
        email_tujuan: baru.saluran === "email_resend" ? baru.email.trim() : undefined,
      }));
    if (beres) setUbah(null);
  }

  return (
    <li className="muncul flex flex-col gap-5 rounded-kartu border-2 border-dashed border-merek bg-permukaan p-4 md:ml-14 md:p-6">
      <div>
        <h2 className="t-h3">{(pesan.putaran ?? 1) > 1 ? "Draf tawaran untuk disetujui" : "Draf pesan untuk disetujui"}</h2>
        <p className="t-kecil wrap-break-word text-teks-redup">
          Untuk {awal.vendor}, lewat {NAMA_SALURAN[awal.saluran].toLowerCase()}
          {awal.saluran === "email_resend" && awal.email ? ` ${awal.email}` : ""}. Belum terkirim.
        </p>
      </div>

      {catatanVendor ? (
        <p role="status" className="t-kecil rounded-kontrol bg-aksen-pucat p-3.5 text-aksen-teks">
          {catatanVendor}
        </p>
      ) : null}

      {ubah === null ? (
        <p className="rounded-kontrol bg-merek-pucat p-4 whitespace-pre-line wrap-break-word">{pesan.isi}</p>
      ) : (
        <IsianTeks label="Isi pesan" baris={8} maks={2000} nilai={ubah.isi} onUbah={(isi) => setUbah({ ...ubah, isi })} disabled={sibuk !== null} />
      )}

      {ubah === null ? null : (
        <div className="grid gap-4 sm:grid-cols-2">
          <IsianPilihan
            label="Kirim lewat"
            pilihan={PILIHAN.filter((p) => p.nilai !== "email_resend" || emailAktif || lewatEmail)}
            nilai={ubah.saluran}
            onUbah={(saluran) => setUbah({ ...ubah, saluran })}
            disabled={sibuk !== null}
          />
          <IsianTeks label="Nama vendor" maks={100} nilai={ubah.vendor} onUbah={(vendor) => setUbah({ ...ubah, vendor })} disabled={sibuk !== null} />
          {lewatEmail ? <IsianTeks label="Alamat email vendor" maks={160} nilai={ubah.email} onUbah={(email) => setUbah({ ...ubah, email })} contoh="nama@vendor.id" disabled={sibuk !== null} /> : null}
        </div>
      )}
      {emailMati ? (
        <p className="t-kecil rounded-kontrol bg-aksen-pucat p-3.5 text-aksen-teks">Server belum bisa mengirim email. Pilih portal vendor atau vendor simulasi.</p>
      ) : null}

      <p className="t-kecil flex items-center gap-3">
        <Lock className="size-5 shrink-0 text-aman" aria-hidden />
        Tabungan, gaji, dan batas dana kalian tidak ikut dikirim.
      </p>

      {ubah !== null ? (
        <div className="flex flex-wrap gap-3">
          <Tombol
            jenis="merek"
            disabled={sibuk !== null || ubah.isi.trim().length < 10 || ubah.vendor.trim().length < 2 || emailSalah || emailMati}
            onClick={() => void simpan(ubah)}
          >
            {sibuk === "pesan" ? "Menyimpan..." : "Simpan pesan"}
          </Tombol>
          <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => setUbah(null)}>
            Batal
          </Tombol>
        </div>
      ) : (
        <div className="flex flex-col gap-4 border-t border-garis pt-5">
          <DaftarSetuju objek="pesan_vendor" objekId={pesan.id} />
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {berdua ? (
              <Tombol disabled={sibuk !== null || emailSalah || emailMati} onClick={() => void kirimPesan(pesan.id)}>
                Kirim sekarang
              </Tombol>
            ) : (
              <TombolSetuju objek="pesan_vendor" objekId={pesan.id} kata="Setujui" />
            )}
            <TombolSkip objek="pesan_vendor" objekId={pesan.id} />
            {contoh ? null : (
              <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => setUbah(awal)}>
                Ubah pesan atau tujuan
              </Tombol>
            )}
            {katering.length ? (
              <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => void jalankanAgen(katering.length)}>
                Tanya {sebutKatering(katering.length)}
              </Tombol>
            ) : null}
          </div>
          <p className="t-kecil text-teks-redup">
            {awal.saluran === "simulasi" && !modeNyata ? "Pesan langsung terkirim begitu kalian berdua setuju." : "Setelah kalian berdua setuju, tombol kirim muncul di sini."}
            {contoh ? null : " Mengubah isi atau tujuan pesan mengulang persetujuan."}
            {bisaSkip ? ` ${CATATAN_SKIP}` : ""}
          </p>
        </div>
      )}
    </li>
  );
}
