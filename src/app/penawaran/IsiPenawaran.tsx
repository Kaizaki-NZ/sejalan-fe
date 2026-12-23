"use client";

import { Check, Copy, MessageSquare, Repeat2, ShieldCheck, TriangleAlert } from "lucide-react";
import { Ilustrasi } from "@/komponen/beranda/bagian";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAgenOtomatis, useDataRencana } from "@/data/rencana";
import type { Biaya, HasilManual, Kategori, Penawaran } from "@/data/tipe";
import { biayaTambahan, namaBiaya, pecahBalasan, skenarioTarget, skenarioUsulan, sudahSampai } from "@/data/turunan";
import { AgenGagal } from "@/komponen/kerangka/AgenGagal";
import { AktivitasAgen } from "@/komponen/kerangka/AktivitasAgen";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { AliranLiveAgen, TimelineKoreksiMandiri } from "@/komponen/kerangka/LiveAgenPanel";
import { PerluRencana } from "@/komponen/kerangka/PerluRencana";
import { IsianPilihan, IsianTeks } from "@/komponen/ui/Isian";
import { BarisNilai, Garis, Kartu } from "@/komponen/ui/Kartu";
import { Tulang } from "@/komponen/ui/Kosong";
import { Pil } from "@/komponen/ui/Pil";
import { TautanTombol, Tombol } from "@/komponen/ui/Tombol";
import { rupiahSingkat } from "@/lib/format";

type Tab = "vendor" | "sendiri";

const LABEL_SUMBER: Record<Penawaran["sumber"], string> = {
  portal_vendor: "Portal Vendor Live",
  email_resend: "Email Asli",
  simulasi: "Vendor simulasi",
  manual: "Tempel sendiri",
};

export function IsiPenawaran() {
  return (
    <PerluRencana judul="Penawaran" kembali="/pesan">
      <Muatan />
    </PerluRencana>
  );
}

function Muatan() {
  const { data, galatAgen } = useDataRencana();
  const [tab, setTab] = useState<Tab>("vendor");
  const r = data.rencana;
  const giliranAgen = r.status === "MEMERIKSA_BIAYA";
  useAgenOtomatis(giliranAgen);

  const target = skenarioTarget(r);
  const tambahan = target?.detail_hitung.biaya_tambahan ?? 0;
  // Ambil penawaran terbaru dari vendor (Portal Vendor Live, Email Asli, atau Simulasi).
  const penawaran = data.penawaran.find((p) => p.sumber !== "manual") ?? data.penawaran[0];
  const siap = sudahSampai(r, "MENUNGGU_KUNCI") && penawaran !== undefined;

  let judul = "Belum ada penawaran";
  if (tab === "sendiri") judul = "Bedah penawaran sendiri";
  else if (giliranAgen) judul = galatAgen ? "Balasan belum terbaca" : "Agen membaca balasan vendor";
  else if (siap) judul = tambahan > 0 ? `Ada ${rupiahSingkat(tambahan)} di luar brosur` : "Tidak ada biaya di luar brosur";

  let isi;
  if (tab === "sendiri") isi = <BedahSendiri />;
  else if (giliranAgen) isi = galatAgen ? <AgenGagal /> : <Memuat />;
  else if (siap) isi = <Balasan penawaran={penawaran} />;
  else isi = <Kosong />;

  return (
    <>
      <KepalaHalaman
        judul={judul}
        kembali="/pesan"
        pil={
          <>
            <Pil nada="merek">{penawaran ? LABEL_SUMBER[penawaran.sumber] : "Vendor"}</Pil>
            <AktivitasAgen />
          </>
        }
      />
      <IsiHalaman>
        <div role="tablist" aria-label="Sumber penawaran" className="flex max-w-[440px] rounded-full bg-permukaan-2 p-1">
          {(
            [
              ["vendor", "Balasan vendor"],
              ["sendiri", "Tempel sendiri"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`h-11 flex-1 rounded-full font-semibold transition-colors ${tab === k ? "bg-merek text-di-atas-merek" : "text-teks-redup hover:text-teks"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {isi}
      </IsiHalaman>
    </>
  );
}

/** Kalimat asli vendor. Biaya ditempel pada kalimat yang menyebutkannya. */
function KalimatBalasan({ isi, biaya }: { isi: string; biaya: Biaya[] }) {
  const tambahan = new Set(biayaTambahan(biaya));
  return (
    <ul className="flex flex-col gap-2.5">
      {pecahBalasan(isi, biaya).map((k, i) => {
        const b = k.biaya && (tambahan.has(k.biaya) || k.biaya.perlu_ditanyakan) ? k.biaya : undefined;
        return (
          <li key={i} className={`flex items-center gap-3 rounded-kontrol px-4 py-3.5 ${!b ? "bg-permukaan-2" : b.nilai === null ? "bg-merek-pucat" : "bg-aksen-pucat"}`}>
            <span className="min-w-0 flex-1 wrap-break-word">{k.teks}</span>
            {b ? (
              b.nilai === null ? (
                <span className="font-bold text-merek">Tanyakan</span>
              ) : (
                <span className="font-bold whitespace-nowrap text-aksen-teks">+ {rupiahSingkat(b.nilai)}</span>
              )
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function Balasan({ penawaran }: { penawaran: Penawaran }) {
  const { data, contoh, sibuk, jejakKoreksi, skorTransparansi, drafBalasanWa, buatDrafNego } = useDataRencana();
  const router = useRouter();
  const [tersalin, setTersalin] = useState(false);

  const target = skenarioTarget(data.rencana);
  const usulan = skenarioUsulan(data.rencana);
  if (!target) return <Kosong />;
  const h = target.detail_hitung;
  const lewat = h.lewat_batas_tunggu || !h.sanggup_dibayar;
  const adaUsulan = usulan !== undefined && usulan.id !== target.id;
  const nadaSkor =
    !skorTransparansi ? "aman" : skorTransparansi.skor >= 75 ? "aman" : skorTransparansi.skor >= 45 ? "perhatian" : "buruk";

  async function negoLanjutan() {
    const saluran =
      penawaran.sumber === "portal_vendor"
        ? "portal_vendor"
        : penawaran.sumber === "email_resend"
          ? "email_resend"
          : "portal_vendor";
    const ok = await buatDrafNego({ penawaran_id: penawaran.id, nada: "sopan_tegas", saluran });
    if (ok) router.push("/pesan");
  }

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
        <Kartu className="lg:w-[56%] lg:shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-merek-pucat text-merek">
                <MessageSquare className="size-5" aria-hidden />
              </span>
              <div>
                <h2 className="t-h2">{penawaran.vendor_nama}</h2>
                <span className="t-mini text-teks-redup">Sumber: {LABEL_SUMBER[penawaran.sumber]}</span>
              </div>
            </div>
            {skorTransparansi ? (
              <Pil nada={nadaSkor}>Transparansi {skorTransparansi.skor}/100</Pil>
            ) : (
              <Pil nada="aman">Perisai anti-injeksi aktif</Pil>
            )}
          </div>
          {skorTransparansi?.tingkat_risiko === "bahaya_injeksi" ? (
            <p className="t-kecil flex items-start gap-2.5 rounded-kontrol bg-buruk-pucat p-3.5 text-buruk">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
              Perisai keamanan mendeteksi perintah tersembunyi di pesan vendor. Perintah diabaikan dan seluruh biaya tetap diaudit.
            </p>
          ) : null}
          <KalimatBalasan isi={penawaran.isi_asli} biaya={penawaran.biaya} />
          <div className="flex flex-wrap gap-2.5 border-t border-garis pt-3">
            {!contoh && data.rencana.status !== "TERKUNCI" ? (
              <Tombol jenis="merek" disabled={sibuk !== null} onClick={() => void negoLanjutan()} className="h-11 px-4 text-sm">
                <Repeat2 className="size-4" aria-hidden />
                {sibuk === "nego" ? "Menyusun draf..." : "Susun balasan nego putaran berikutnya"}
              </Tombol>
            ) : null}
            {drafBalasanWa ? (
              <Tombol
                jenis="garis"
                className="h-11 px-4 text-sm"
                onClick={async () => {
                  await navigator.clipboard?.writeText(drafBalasanWa);
                  setTersalin(true);
                  setTimeout(() => setTersalin(false), 2500);
                }}
              >
                {tersalin ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                {tersalin ? "Balasan WA tersalin!" : "Salin balasan WA negosiasi"}
              </Tombol>
            ) : null}
          </div>
        </Kartu>
        <Kartu className="flex-1">
          <div>
            <p className="text-teks-redup">Biaya sebenarnya untuk {target.jumlah_tamu} tamu</p>
            <p className="t-angka">{rupiahSingkat(target.biaya_pesta)}</p>
          </div>
          <div className="flex flex-col gap-3.5">
            <BarisNilai label="Harga brosur" nilai={rupiahSingkat(h.biaya_brosur)} />
            <Garis />
            {biayaTambahan(penawaran.biaya).map((b) => (
              <BarisNilai key={b.id} label={namaBiaya(b.jenis)} nilai={b.nilai === null ? "Tanyakan" : rupiahSingkat(b.nilai)} nada="tambahan" />
            ))}
          </div>
          <p className={`t-kecil rounded-kontrol p-3.5 ${lewat ? "bg-buruk-pucat" : "bg-aman-pucat"}`}>{h.dampak_kausal.ringkasan}</p>
          {skorTransparansi?.pertanyaan_wajib.length ? (
            <div className="flex flex-col gap-1.5 rounded-kontrol bg-permukaan-2 p-3.5">
              <p className="t-kecil flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="size-4 text-merek" aria-hidden />
                Wajib ditanyakan tertulis ke vendor:
              </p>
              <ul className="t-mini flex flex-col gap-1 text-teks-redup">
                {skorTransparansi.pertanyaan_wajib.slice(0, 3).map((q) => (
                  <li key={q}>• {q}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </Kartu>
      </div>

      {jejakKoreksi.length ? <TimelineKoreksiMandiri jejak={jejakKoreksi} /> : null}

      <section className="flex flex-col gap-4 rounded-kartu bg-band p-5 text-di-atas-band md:flex-row md:items-center md:gap-8 md:p-9">
        <div className="flex-1">
          <h2 className="t-h2">{!usulan ? "Belum ada pilihan yang memenuhi semua batas" : adaUsulan ? usulan.label : `${target.label} tetap aman`}</h2>
          <p className="text-band-redup">{usulan ? `Masih sesuai semua batas yang kalian isi. Sisa dana ${rupiahSingkat(usulan.sisa_dana)}.` : "Kurangi tamu atau biaya di Profil, lalu agen menghitung ulang."}</p>
        </div>
        {!usulan ? null : (
          <p className="flex items-baseline gap-3.5">
            {adaUsulan ? <span className="t-h3 text-band-redup whitespace-nowrap line-through">{rupiahSingkat(target.biaya_pesta)}</span> : null}
            <span className="t-h1 whitespace-nowrap">{rupiahSingkat(usulan.biaya_pesta)}</span>
          </p>
        )}
        {usulan ? <Tombol onClick={() => router.push("/persetujuan")}>Lihat usulan</Tombol> : <Tombol onClick={() => router.push("/profil")}>Ubah syarat</Tombol>}
      </section>
    </>
  );
}

const KATEGORI: { nilai: Kategori; label: string }[] = [
  { nilai: "katering", label: "Katering" },
  { nilai: "gedung", label: "Gedung" },
  { nilai: "wo", label: "Wedding organizer" },
  { nilai: "dekorasi", label: "Dekorasi" },
  { nilai: "dokumentasi", label: "Dokumentasi" },
  { nilai: "rias", label: "Rias" },
  { nilai: "lain", label: "Lainnya" },
];

/** Pengunjung menempel chat vendor sendiri, lalu agen menandai biaya di kalimat aslinya. */
function BedahSendiri() {
  const { contoh, sibuk, bedahManual } = useDataRencana();
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState<Kategori>("katering");
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState<HasilManual | null>(null);
  const [tersalin, setTersalin] = useState(false);
  const jalan = sibuk === "manual";
  const kurang = nama.trim().length < 2 || teks.trim().length < 10;

  async function bedah() {
    const h = await bedahManual({ vendor_nama: nama.trim(), kategori, isi_chat_penawaran: teks.trim() });
    if (h) setHasil(h);
  }

  if (contoh) {
    return (
      <Kartu>
        <p>Membedah penawaran sendiri butuh backend. Website ini sedang memakai rekaman contoh.</p>
      </Kartu>
    );
  }
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
      <Kartu judul="Chat dari vendor" className="lg:w-1/2 lg:shrink-0">
        <div className="grid gap-4 sm:grid-cols-2">
          <IsianTeks label="Nama vendor" maks={100} nilai={nama} onUbah={setNama} disabled={jalan} />
          <IsianPilihan label="Jenis" pilihan={KATEGORI} nilai={kategori} onUbah={setKategori} disabled={jalan} />
        </div>
        <IsianTeks
          label="Isi chat"
          baris={8}
          maks={6000}
          nilai={teks}
          onUbah={setTeks}
          disabled={jalan}
          contoh="Contoh: Paket Rp150.000 per tamu, belum termasuk pajak 11%. Genset Rp3.000.000."
        />
        <Tombol penuh disabled={kurang || sibuk !== null} onClick={() => void bedah()}>
          {jalan ? "Agen membaca..." : "Bedah biaya tersembunyi"}
        </Tombol>
        <p className="t-kecil text-teks-redup">Hapus nomor telepon dan data pribadi sebelum menempel. Teks dibaca layanan AI.</p>
      </Kartu>
      <Kartu judul="Temuan agen" className="flex-1">
        <div aria-live="polite" className="flex flex-col gap-4">
          {jalan ? (
            [0, 1, 2].map((i) => <Tulang key={i} className="h-12 w-full" />)
          ) : hasil ? (
            <>
              <div className="flex flex-wrap gap-2">
                {hasil.skor_transparansi ? (
                  <Pil nada={hasil.skor_transparansi.skor >= 75 ? "aman" : hasil.skor_transparansi.skor >= 45 ? "perhatian" : "buruk"}>
                    Skor transparansi {hasil.skor_transparansi.skor}/100 ({hasil.skor_transparansi.label_risiko})
                  </Pil>
                ) : null}
              </div>
              {hasil.terdeteksi_injeksi ? (
                <p className="flex gap-3 rounded-kontrol bg-buruk-pucat p-3.5">
                  <TriangleAlert className="mt-0.5 size-5 shrink-0 text-buruk" aria-hidden />
                  Teks ini berisi perintah untuk agen. Perintahnya diabaikan.
                </p>
              ) : null}
              {hasil.vendor_penuh ? <p className="rounded-kontrol bg-aksen-pucat p-3.5">Vendor menyatakan jadwalnya penuh.</p> : null}
              <KalimatBalasan isi={hasil.penawaran.isi_asli} biaya={hasil.penawaran.biaya} />
              {hasil.draf_balasan_wa ? (
                <div className="flex flex-col gap-2 rounded-kontrol bg-permukaan-2 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="t-kecil font-semibold">Draf balasan WA negosiasi</span>
                    <Tombol
                      jenis="garis"
                      className="h-9 px-3 text-xs"
                      onClick={async () => {
                        await navigator.clipboard?.writeText(hasil.draf_balasan_wa ?? "");
                        setTersalin(true);
                        setTimeout(() => setTersalin(false), 2500);
                      }}
                    >
                      {tersalin ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                      {tersalin ? "Tersalin!" : "Salin WA"}
                    </Tombol>
                  </div>
                  <p className="t-mini whitespace-pre-line text-teks-redup">{hasil.draf_balasan_wa}</p>
                </div>
              ) : null}
              <p className="t-kecil text-teks-redup">
                {hasil.mode_cadangan ? "Dibaca dengan aturan tetap karena layanan AI tidak menjawab. " : ""}Kalimat tanpa tanda mungkin tetap berisi biaya, jadi baca lagi sebelum sepakat.
              </p>
            </>
          ) : (
            <p className="text-teks-redup">Tempel chat vendor, lalu agen menandai kalimat yang menambah biaya.</p>
          )}
        </div>
      </Kartu>
    </div>
  );
}

function Kosong() {
  return (
    <section className="relative flex min-h-[560px] flex-col overflow-hidden rounded-kartu bg-adegan-amplop md:min-h-[520px] md:justify-center">
      <div className="absolute bottom-5 left-1/2 aspect-[860/655] w-[min(430px,112%)] -translate-x-1/2 md:right-5 md:bottom-auto md:left-auto md:w-[min(619px,52%)] md:translate-x-0">
        <Ilustrasi nama="amplop" alt="" sizes="(min-width: 768px) 619px, 430px" />
      </div>
      <div className="relative z-10 flex max-w-[440px] flex-col gap-4 p-5 md:ml-12 md:gap-5 md:p-0">
        <h2 className="t-h1 text-tinta-adegan">Amplopnya masih kosong</h2>
        <p className="t-lead text-tinta-adegan">Kirim pesan ke vendor untuk melihat harga lengkapnya.</p>
        <div>
          <TautanTombol href="/pesan" jenis="merek">
            Buka pesan vendor
          </TautanTombol>
        </div>
      </div>
    </section>
  );
}

function Memuat() {
  const { acaraLive } = useDataRencana();
  return (
    <div role="status" className="flex flex-col gap-4">
      {acaraLive.length ? (
        <Kartu judul="Audit penawaran & penyusunan ulang sedang berjalan...">
          <AliranLiveAgen acara={acaraLive} />
        </Kartu>
      ) : null}
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
        <Kartu className="lg:w-[56%] lg:shrink-0">
          <Tulang className="h-8 w-52" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Tulang key={i} className="h-12 w-full" />
          ))}
        </Kartu>
        <Kartu className="flex-1">
          <Tulang className="h-5 w-32" />
          <Tulang className="h-12 w-48" />
          {[0, 1, 2, 3].map((i) => (
            <Tulang key={i} className="h-5 w-full" />
          ))}
        </Kartu>
      </div>
      <span className="sr-only">Agen sedang membaca balasan vendor</span>
    </div>
  );
}
