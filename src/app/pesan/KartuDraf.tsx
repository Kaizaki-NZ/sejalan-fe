"use client";

import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { ambilKlien, useDataRencana } from "@/data/rencana";
import type { PesanVendor, SaluranPesan } from "@/data/tipe";
import { setujuBerdua } from "@/data/turunan";
import { IsianPilihan, IsianTeks } from "@/komponen/ui/Isian";
import { CATATAN_SKIP, DaftarSetuju, TombolSetuju, TombolSkip, useBisaSkip } from "@/komponen/ui/Persetujuan";
import { Tombol } from "@/komponen/ui/Tombol";
import { PesanKeluar, ProsesKirim } from "./Percakapan";

const PILIHAN: { nilai: SaluranPesan; label: string }[] = [
  { nilai: "simulasi", label: "Vendor simulasi, langsung dibalas" },
  { nilai: "portal_vendor", label: "Portal vendor, dibalas dari tab atau HP lain" },
  { nilai: "email_resend", label: "Email vendor" },
];

/** Draf agen di dalam percakapan. Tidak ada yang terkirim sebelum kedua calon setuju. */
export function KartuDraf({ pesan }: { pesan: PesanVendor }) {
  const { data, contoh, modeNyata, sibuk, infoPortal, gantiPesan, kirimPesan, buatKodePortalVendor } = useDataRencana();
  const bisaSkip = useBisaSkip("pesan_vendor", pesan.id);
  const [draf, setDraf] = useState<string | null>(null);
  const [saluran, setSaluran] = useState<SaluranPesan>(pesan.saluran ?? "simulasi");
  const [email, setEmail] = useState(pesan.email_tujuan ?? "");
  const [vendor, setVendor] = useState(pesan.vendor_nama_bebas ?? data.vendor.find((v) => v.id === pesan.vendor_id)?.nama ?? "Vendor");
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
        <ProsesKirim saluran={saluran} vendor={vendor} />
      </>
    );
  }

  const berdua = setujuBerdua(data.rencana, "pesan_vendor", pesan.id);
  const lewatEmail = saluran === "email_resend";
  const emailSalah = lewatEmail && !/^\S+@\S+\.\S+$/.test(email.trim());
  const opsi = {
    saluran,
    email_tujuan: lewatEmail ? email.trim() || undefined : undefined,
    vendor_nama_bebas: vendor.trim() || undefined,
  };

  async function kirim() {
    const ok = await kirimPesan(pesan.id, opsi);
    if (ok && saluran === "portal_vendor" && !infoPortal) await buatKodePortalVendor();
  }

  return (
    <li className="muncul flex flex-col gap-5 rounded-kartu border-2 border-dashed border-merek bg-permukaan p-4 md:ml-14 md:p-6">
      <div>
        <h2 className="t-h3">{(pesan.putaran ?? 1) > 1 ? "Draf tawaran untuk disetujui" : "Draf pesan untuk disetujui"}</h2>
        <p className="t-kecil text-teks-redup">Ditulis agen untuk {vendor}. Belum terkirim.</p>
      </div>

      {draf === null ? (
        <p className="rounded-kontrol bg-merek-pucat p-4 whitespace-pre-line wrap-break-word">{pesan.isi}</p>
      ) : (
        <IsianTeks label="Isi pesan" baris={8} maks={2000} nilai={draf} onUbah={setDraf} disabled={sibuk !== null} />
      )}

      {contoh ? null : (
        <div className="grid gap-4 sm:grid-cols-2">
          <IsianPilihan
            label="Kirim lewat"
            pilihan={PILIHAN.filter((p) => p.nilai !== "email_resend" || emailAktif || lewatEmail)}
            nilai={saluran}
            onUbah={setSaluran}
            disabled={sibuk !== null}
          />
          <IsianTeks label="Nama vendor" maks={100} nilai={vendor} onUbah={setVendor} disabled={sibuk !== null} />
          {lewatEmail ? <IsianTeks label="Alamat email vendor" maks={160} nilai={email} onUbah={setEmail} contoh="nama@vendor.id" disabled={sibuk !== null} /> : null}
        </div>
      )}
      {lewatEmail && emailAktif === false ? (
        <p className="t-kecil rounded-kontrol bg-aksen-pucat p-3.5 text-aksen-teks">Server belum bisa mengirim email. Pilih portal vendor atau vendor simulasi.</p>
      ) : null}

      <p className="t-kecil flex items-center gap-3">
        <Lock className="size-5 shrink-0 text-aman" aria-hidden />
        Tabungan, gaji, dan batas dana kalian tidak ikut dikirim.
      </p>

      {draf !== null ? (
        <div className="flex flex-wrap gap-3">
          <Tombol
            jenis="merek"
            disabled={sibuk !== null || draf.trim().length < 10}
            onClick={async () => {
              if (await gantiPesan(draf.trim(), opsi)) setDraf(null);
            }}
          >
            {sibuk === "pesan" ? "Menyimpan..." : "Simpan pesan"}
          </Tombol>
          <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => setDraf(null)}>
            Batal
          </Tombol>
        </div>
      ) : (
        <div className="flex flex-col gap-4 border-t border-garis pt-5">
          <DaftarSetuju objek="pesan_vendor" objekId={pesan.id} />
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {berdua ? (
              <Tombol disabled={sibuk !== null || emailSalah || (lewatEmail && emailAktif === false)} onClick={() => void kirim()}>
                Kirim sekarang
              </Tombol>
            ) : (
              <TombolSetuju objek="pesan_vendor" objekId={pesan.id} kata="Setujui" opsiKirim={opsi} />
            )}
            <TombolSkip objek="pesan_vendor" objekId={pesan.id} opsiKirim={opsi} />
            {contoh ? null : (
              <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => setDraf(pesan.isi)}>
                Ubah pesan
              </Tombol>
            )}
          </div>
          <p className="t-kecil text-teks-redup">
            {saluran === "simulasi" && !modeNyata ? "Pesan langsung terkirim begitu kalian berdua setuju." : "Setelah kalian berdua setuju, tombol kirim muncul di sini."}
            {contoh ? null : " Mengubah isi pesan mengulang persetujuan."}
            {bisaSkip ? ` ${CATATAN_SKIP}` : ""}
          </p>
        </div>
      )}
    </li>
  );
}
