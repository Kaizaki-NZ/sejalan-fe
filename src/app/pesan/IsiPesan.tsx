"use client";

import { Check, Copy, ExternalLink, Lock, Mail, MessageSquare, RefreshCw, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAgenOtomatis, useDataRencana } from "@/data/rencana";
import type { PesanVendor, SaluranPesan } from "@/data/tipe";
import { pesanAktif, setujuBerdua, sudahSampai } from "@/data/turunan";
import { AgenGagal } from "@/komponen/kerangka/AgenGagal";
import { AktivitasAgen } from "@/komponen/kerangka/AktivitasAgen";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { PerluRencana } from "@/komponen/kerangka/PerluRencana";
import { IsianPilihan, IsianTeks } from "@/komponen/ui/Isian";
import { Kartu } from "@/komponen/ui/Kartu";
import { Tulang } from "@/komponen/ui/Kosong";
import { DaftarSetuju, TombolSetuju } from "@/komponen/ui/Persetujuan";
import { Pil } from "@/komponen/ui/Pil";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";

const JUDUL = "Baca dulu, baru kirim";

const LABEL_SALURAN: Record<SaluranPesan, string> = {
  portal_vendor: "Portal Cosplay Vendor (Live 2 Tab / HP)",
  email_resend: "Email Asli Vendor (Resend)",
  simulasi: "Vendor Simulasi Otomatis (Instan)",
};

export function IsiPesan() {
  return (
    <PerluRencana judul={JUDUL} kembali="/skenario">
      <Muatan />
    </PerluRencana>
  );
}

function Muatan() {
  const { data, galatAgen, segarkanDiam } = useDataRencana();
  const r = data.rencana;
  const menungguBalasan = r.status === "MENUNGGU_BALASAN";
  const pesan = pesanAktif(r);
  const sedangDraf = pesan?.status === "draf";
  const terkirim = !sedangDraf && sudahSampai(r, "MENUNGGU_BALASAN");
  // versi bisa naik setelah batas pesta disetujui, jadi izinnya diperiksa lagi untuk versi ini
  const batasSetuju = terkirim || sedangDraf || (sudahSampai(r, "MENYUSUN_PESAN") && setujuBerdua(r, "batas_pesta"));
  const giliranAgen = batasSetuju && r.status === "MENYUSUN_PESAN";
  useAgenOtomatis(giliranAgen);

  // Saat menunggu balasan live dari Portal Vendor atau Email Resend, cek otomatis setiap 4 detik.
  useEffect(() => {
    if (!menungguBalasan) return;
    const id = setInterval(() => {
      void segarkanDiam();
    }, 4000);
    return () => clearInterval(id);
  }, [menungguBalasan, segarkanDiam]);

  let isi;
  if (!batasSetuju) isi = <BelumBoleh />;
  else if (pesan && !giliranAgen) isi = <Surat key={pesan.id} pesan={pesan} terkirim={terkirim} menungguBalasan={menungguBalasan} />;
  else isi = galatAgen ? <AgenGagal /> : <Menyusun />;

  const saluranAktif: SaluranPesan = pesan?.saluran ?? (r.mode_demo === false ? "portal_vendor" : "simulasi");

  return (
    <>
      <KepalaHalaman
        judul={JUDUL}
        kembali="/skenario"
        pil={
          <>
            <Pil nada="merek">
              {saluranAktif === "portal_vendor" ? "Portal Vendor Live" : saluranAktif === "email_resend" ? "Email Asli" : "Vendor simulasi"}
            </Pil>
            <AktivitasAgen />
          </>
        }
      />
      <IsiHalaman>{isi}</IsiHalaman>
    </>
  );
}

function Surat({ pesan, terkirim, menungguBalasan }: { pesan: PesanVendor; terkirim: boolean; menungguBalasan: boolean }) {
  const { data, contoh, modeNyata, sibuk, infoPortal, gantiPesan, kirimPesan, buatKodePortalVendor, segarkanDiam } = useDataRencana();
  const router = useRouter();
  const [draf, setDraf] = useState<string | null>(null);
  const [saluran, setSaluran] = useState<SaluranPesan>(pesan.saluran ?? (modeNyata ? "portal_vendor" : "simulasi"));
  const [emailTujuan, setEmailTujuan] = useState(pesan.email_tujuan ?? "");
  const [vendorBebas, setVendorBebas] = useState(
    pesan.vendor_nama_bebas ?? data.vendor.find((v) => v.id === pesan.vendor_id)?.nama ?? "Vendor Pernikahan",
  );
  const [tersalin, setTersalin] = useState(false);

  const r = data.rencana;
  const berdua = setujuBerdua(r, "pesan_vendor", pesan.id);
  const putaran = pesan.putaran ?? 1;
  const thread = r.pesan_vendor.filter((p) => p.status !== "ditolak" && p.id !== pesan.id);

  const pilihanSaluran: { nilai: SaluranPesan; label: string }[] = contoh
    ? [{ nilai: "simulasi", label: LABEL_SALURAN.simulasi }]
    : [
        { nilai: "portal_vendor", label: LABEL_SALURAN.portal_vendor },
        { nilai: "email_resend", label: LABEL_SALURAN.email_resend },
        { nilai: "simulasi", label: LABEL_SALURAN.simulasi },
      ];

  const asal = typeof window !== "undefined" ? window.location.origin : "";
  const urlPortal = infoPortal ? `${asal}${infoPortal.jalur_portal}` : "";

  async function kirimSekarang() {
    await kirimPesan(pesan.id, {
      saluran,
      email_tujuan: saluran === "email_resend" ? emailTujuan.trim() || undefined : undefined,
      vendor_nama_bebas: vendorBebas.trim() || undefined,
    });
    if (saluran === "portal_vendor" && !infoPortal) {
      await buatKodePortalVendor();
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {thread.length ? (
        <Kartu judul="Riwayat percakapan sebelumnya">
          <ol className="flex flex-col gap-3">
            {thread.map((p) => {
              const masuk = p.arah === "masuk";
              return (
                <li
                  key={p.id}
                  className={`flex flex-col gap-1.5 rounded-kontrol p-4 ${masuk ? "border border-garis bg-permukaan-2" : "bg-merek-pucat"}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="t-kecil font-bold">
                      {masuk ? `Balasan ${p.vendor_nama_bebas ?? "Vendor"}` : `Pesan kalian · Putaran #${p.putaran ?? 1}`}
                    </span>
                    <Pil nada={masuk ? "perhatian" : "aman"}>{masuk ? "Masuk" : p.status === "terkirim" ? "Terkirim" : "Draf"}</Pil>
                  </div>
                  <p className="t-kecil whitespace-pre-line">{p.isi}</p>
                </li>
              );
            })}
          </ol>
        </Kartu>
      ) : null}

      <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
        <Kartu className="lg:w-[61%] lg:shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-merek-pucat text-merek">
                <MessageSquare className="size-5" aria-hidden />
              </span>
              <div>
                <h2 className="t-h2">{putaran > 1 ? `Balasan negosiasi · Putaran #${putaran}` : "Permintaan harga"}</h2>
                <p className="t-kecil text-teks-redup">Untuk {vendorBebas}</p>
              </div>
            </div>
            <Pil nada="merek">Putaran #{putaran}</Pil>
          </div>

          {draf === null ? (
            <p className="t-lead rounded-kontrol bg-permukaan-2 p-4 whitespace-pre-line md:p-6 lg:flex-1">{pesan.isi}</p>
          ) : (
            <>
              <IsianTeks label="Isi pesan" baris={7} maks={2000} nilai={draf} onUbah={setDraf} disabled={sibuk !== null} />
              <div className="flex flex-wrap gap-3">
                <Tombol
                  jenis="merek"
                  disabled={sibuk !== null || draf.trim().length < 10}
                  onClick={async () => {
                    const ok = await gantiPesan(draf.trim(), {
                      saluran,
                      email_tujuan: saluran === "email_resend" ? emailTujuan.trim() || undefined : undefined,
                      vendor_nama_bebas: vendorBebas.trim() || undefined,
                    });
                    if (ok) setDraf(null);
                  }}
                >
                  {sibuk === "pesan" ? "Menyimpan..." : "Simpan pesan"}
                </Tombol>
                <Tombol jenis="garis" disabled={sibuk !== null} onClick={() => setDraf(null)}>
                  Batal
                </Tombol>
              </div>
            </>
          )}

          {!terkirim && !contoh ? (
            <div className="flex flex-col gap-3 rounded-kontrol border border-garis bg-permukaan-2 p-4">
              <IsianPilihan label="Saluran kirim pesan" pilihan={pilihanSaluran} nilai={saluran} onUbah={setSaluran} disabled={sibuk !== null} />
              <div className="grid gap-3 sm:grid-cols-2">
                <IsianTeks label="Nama vendor tujuan" maks={100} nilai={vendorBebas} onUbah={setVendorBebas} disabled={sibuk !== null} />
                {saluran === "email_resend" ? (
                  <IsianTeks
                    label="Email vendor asli"
                    maks={160}
                    nilai={emailTujuan}
                    onUbah={setEmailTujuan}
                    contoh="sales@vendorcatering.id"
                    disabled={sibuk !== null}
                  />
                ) : null}
              </div>
              {saluran === "email_resend" ? (
                <p className="t-mini flex items-center gap-1.5 text-teks-redup">
                  <Mail className="size-3.5 shrink-0 text-merek" aria-hidden />
                  Subjek email otomatis memuat kode pelacak agar balasan vendor langsung masuk ke halaman Penawaran.
                </p>
              ) : null}
            </div>
          ) : null}

          <p className="t-kecil flex items-center gap-3 rounded-kontrol bg-aman-pucat p-3.5">
            <Lock className="size-5 shrink-0 text-aman" aria-hidden />
            Tabungan, gaji, dan batas dana kalian tidak ikut dikirim.
          </p>
        </Kartu>

        <div className="flex flex-1 flex-col gap-4">
          <Kartu judul="Izin kirim">
            <DaftarSetuju objek="pesan_vendor" objekId={pesan.id} />
            {menungguBalasan ? (
              <div className="flex flex-col gap-3 rounded-kontrol bg-aksen-pucat p-3.5">
                <p className="t-kecil font-semibold text-aksen-teks">
                  Pesan sudah terkirim! Menunggu balasan live dari vendor (diperiksa otomatis tiap 4 detik)...
                </p>
                <Tombol jenis="garis" penuh onClick={() => void segarkanDiam()}>
                  <RefreshCw className="size-4" aria-hidden />
                  Cek balasan sekarang
                </Tombol>
              </div>
            ) : terkirim ? (
              <Tombol penuh onClick={() => router.push("/penawaran")}>
                Lihat & bedah balasan vendor
              </Tombol>
            ) : berdua ? (
              <Tombol
                penuh
                disabled={sibuk !== null || (saluran === "email_resend" && !emailTujuan.includes("@"))}
                onClick={() => void kirimSekarang()}
              >
                {sibuk === "kirim" ? "Mengirim..." : saluran === "email_resend" ? "Kirim email asli sekarang" : "Kirim sekarang"}
              </Tombol>
            ) : draf === null ? (
              <TombolSetuju objek="pesan_vendor" objekId={pesan.id} kata="Setujui" penuh />
            ) : null}
            {terkirim ? null : (
              <p className="t-kecil text-teks-redup">
                Pesan baru boleh terkirim setelah kalian berdua setuju. Mengubah isi pesan mengulang persetujuan.
              </p>
            )}
            {terkirim || contoh || draf !== null ? null : (
              <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => setDraf(pesan.isi)}>
                Ubah pesan
              </Tombol>
            )}
          </Kartu>

          {!contoh && (saluran === "portal_vendor" || menungguBalasan || infoPortal) ? (
            <Kartu>
              <div className="flex items-center gap-2.5">
                <Store className="size-5 text-merek" aria-hidden />
                <h3 className="t-h3">Portal Cosplay Vendor (Demo Live)</h3>
              </div>
              <p className="t-kecil text-teks-redup">
                Buka portal ini di tab lain atau HP temanmu untuk berpura-pura menjadi vendor dan membalas pesan secara langsung!
              </p>
              {infoPortal ? (
                <div className="flex flex-col gap-2.5">
                  <div className="rounded-kontrol bg-permukaan-2 px-3.5 py-2.5">
                    <span className="t-mini block text-teks-redup">Kode ruang portal vendor</span>
                    <span className="t-h3 font-mono tracking-wider">{infoPortal.kode_portal}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={infoPortal.jalur_portal}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-merek px-4 text-sm font-semibold text-di-atas-merek hover:brightness-110"
                    >
                      <ExternalLink className="size-4" aria-hidden />
                      Buka Portal Vendor
                    </a>
                    <Tombol
                      jenis="garis"
                      className="h-11 px-4 text-sm"
                      onClick={async () => {
                        await navigator.clipboard?.writeText(urlPortal);
                        setTersalin(true);
                        setTimeout(() => setTersalin(false), 2500);
                      }}
                    >
                      {tersalin ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                      {tersalin ? "Tersalin" : "Salin"}
                    </Tombol>
                  </div>
                </div>
              ) : (
                <Tombol jenis="garis" penuh disabled={sibuk !== null} onClick={() => void buatKodePortalVendor()}>
                  <Store className="size-4" aria-hidden />
                  {sibuk === "portal_vendor" ? "Membuat ruang..." : "Buat kode Portal Vendor"}
                </Tombol>
              )}
            </Kartu>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function BelumBoleh() {
  return (
    <Kartu className="items-start">
      <div>
        <h2 className="t-h2">Sepakati batas pesta dulu</h2>
        <p className="text-teks-redup">Agen baru boleh menyusun pesan ke vendor setelah kalian berdua setuju dengan besar pestanya.</p>
      </div>
      <TautanTombol href="/skenario">Buka skenario</TautanTombol>
    </Kartu>
  );
}

function Menyusun() {
  return (
    <div role="status" className="flex flex-col gap-4 lg:flex-row lg:gap-5">
      <Kartu className="lg:w-[61%] lg:shrink-0">
        <p className="t-h3">Agen memilih vendor dan menulis pesan</p>
        <Tulang className="h-40 w-full" />
      </Kartu>
      <Kartu className="flex-1">
        <Tulang className="h-8 w-32" />
        <Tulang className="h-10 w-full" />
        <Tulang className="h-10 w-full" />
      </Kartu>
    </div>
  );
}
