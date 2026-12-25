"use client";

import { Check, ExternalLink, Flag, Send, Sparkles, Square, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useDataRencana } from "@/data/rencana";
import type { HasilKopilot, LangkahAgen, NadaNegosiasi, StatusRencana } from "@/data/tipe";
import { NAMA_ALAT, kalimatLangkah } from "@/data/turunan";
import { CatatanAi } from "@/komponen/ui/CatatanAi";
import { IsianPilihan, IsianTeks } from "@/komponen/ui/Isian";
import { Pil } from "@/komponen/ui/Pil";
import { Tombol } from "@/komponen/ui/Tombol";
import { laporkan } from "@/lib/lapor";
import { AgenKecil } from "./AgenBerjalan";
import { AliranLiveAgen, DaftarAksiDisarankan, KartuDewanAgen } from "./LiveAgenPanel";

const GERBANG: Partial<Record<StatusRencana, string>> = {
  MENUNGGU_BATAS: "Menunggu persetujuan batas pesta",
  MENUNGGU_IZIN_KIRIM: "Menunggu izin kirim pesan",
  MENUNGGU_KUNCI: "Menunggu persetujuan rencana akhir",
};

const CONTOH_TANYA = [
  "Cari rumah second Depok yang cocok cash bertahap",
  "Kalau bunga naik 2%, batas tamu aman kami berapa?",
  "Susun balasan WA nego vendor yang sopan tapi tegas",
  "Cek promo bunga KPR BCA, Mandiri, dan BTN terbaru",
];

const PILIHAN_NADA: { nilai: NadaNegosiasi; label: string }[] = [
  { nilai: "sopan_tegas", label: "Sopan & tegas" },
  { nilai: "hemat_maksimal", label: "Hemat maksimal" },
  { nilai: "minta_rincian", label: "Minta rincian tertulis" },
];

const jam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const lama = (ms: number) => `${(ms / 1000).toFixed(ms < 1000 ? 2 : 1).replace(".", ",")} detik`;

/** Isi panel aktivitas agen. Dimuat terpisah saat panelnya dibuka, supaya halaman lebih ringan. */
export default function IsiAktivitasAgen({ tab }: { tab: "pantauan" | "kopilot" }) {
  const { data, sibuk, modeCadangan, contoh, acaraLive, dewanAgen, aksiDisarankan, tanyaJawab, tanyaKopilot, hentikanKopilot } = useDataRencana();
  const [pertanyaan, setPertanyaan] = useState(tanyaJawab?.pertanyaan ?? "");
  const [nada, setNada] = useState<NadaNegosiasi>("sopan_tegas");

  const { riwayat, rencana } = data;
  const gerbang = GERBANG[rencana.status];
  const sedangKerja = sibuk === "agen" || sibuk === "kopilot";

  function kirimTanya(teks?: string) {
    const q = (teks ?? pertanyaan).trim();
    if (q.length < 3 || sedangKerja) return;
    if (teks) setPertanyaan(teks);
    void tanyaKopilot(q, nada);
  }

  return (
    <>
      {tab === "pantauan" ? (
        <>
          {gerbang || modeCadangan || contoh ? (
            <div className="flex flex-wrap gap-2">
              {gerbang ? <Pil nada="perhatian">{gerbang}</Pil> : null}
              {contoh ? <Pil nada="merek">Rekaman contoh</Pil> : modeCadangan ? <Pil nada="merek">Mode cadangan</Pil> : null}
            </div>
          ) : null}
          {modeCadangan && !contoh ? (
            <p className="t-kecil text-teks-redup">Layanan AI tidak menjawab di langkah terakhir, jadi agen memakai aturan tetap. Hitungan uangnya tetap sama.</p>
          ) : null}
          {acaraLive.length ? (
            <div className="flex flex-col gap-2">
              <h3 className="t-h3 flex items-center gap-2">
                <Sparkles className={`size-4 text-merek ${sedangKerja ? "denyut" : ""}`} aria-hidden />
                Aliran proses langsung
              </h3>
              <AliranLiveAgen acara={acaraLive} />
            </div>
          ) : null}
          {dewanAgen ? (
            <div className="flex flex-col gap-2">
              <h3 className="t-h3">Pendapat tiga agen</h3>
              <KartuDewanAgen dewan={dewanAgen} kolom={1} />
            </div>
          ) : null}
          {aksiDisarankan.length ? <DaftarAksiDisarankan aksi={aksiDisarankan} /> : null}
          <div className="flex flex-col gap-3">
            <h3 className="t-h3">Riwayat kerja agen ({riwayat.length})</h3>
            {riwayat.length ? <DaftarLangkah riwayat={riwayat} /> : <p className="text-teks-redup">Agen belum bekerja. Susun skenario untuk memulai.</p>}
          </div>
        </>
      ) : contoh ? (
        <p className="rounded-kontrol bg-merek-pucat p-4 text-teks">
          Tanya jawab butuh backend. Website ini sedang memakai rekaman contoh.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="t-kecil text-teks-redup">
            Coba angka lain, cari rumah di Jabodetabek, bandingkan KPR dan cash bertahap, atau minta draf balasan untuk vendor. Angkanya dihitung rumus, bukan ditebak AI.
          </p>
          <CatatanAi awal="Pertanyaanmu, angka dana dan rumah, serta masukan di rencana ini" />
          <div className="flex flex-wrap gap-2">
            {CONTOH_TANYA.map((c) => (
              <button
                key={c}
                type="button"
                aria-disabled={sedangKerja || undefined}
                onClick={() => kirimTanya(c)}
                className="t-mini rounded-full border border-garis-kuat bg-permukaan-2 px-3 py-1.5 text-left transition-colors hover:border-merek aria-disabled:opacity-50"
              >
                {c}
              </button>
            ))}
          </div>
          <IsianTeks
            label="Pertanyaan untuk agen"
            baris={3}
            maks={1500}
            nilai={pertanyaan}
            onUbah={setPertanyaan}
            disabled={sedangKerja}
            contoh="Contoh: Kalau tamu diturunkan jadi 220 dan rumah pakai cash bertahap, siap dalam berapa bulan?"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <IsianPilihan label="Nada negosiasi (jika minta draf WA)" pilihan={PILIHAN_NADA} nilai={nada} onUbah={setNada} disabled={sedangKerja} />
            <Tombol disabled={sedangKerja || pertanyaan.trim().length < 3} onClick={() => kirimTanya()}>
              <Send className="size-4" aria-hidden />
              {sibuk === "kopilot" ? "Menganalisis..." : "Tanyakan"}
            </Tombol>
          </div>

          {sibuk === "kopilot" ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-kontrol bg-merek-pucat px-4 py-3 font-semibold">
              <AgenKecil className="w-14" />
              <span className="flex-1">Agen mencari jawaban untuk kalian</span>
              <Tombol jenis="garis" onClick={hentikanKopilot}>
                <Square className="size-4" aria-hidden />
                Berhenti
              </Tombol>
            </div>
          ) : null}
          {sibuk === "kopilot" && acaraLive.length ? <AliranLiveAgen acara={acaraLive} ringkas /> : null}

          {tanyaJawab?.dihentikan ? <p className="rounded-kontrol bg-permukaan-2 p-4 text-teks-redup">Dihentikan sebelum ada jawaban. Rencana kalian tidak berubah.</p> : null}
          {tanyaJawab?.jawaban ? <KartuJawaban key={tanyaJawab.jawaban.jawaban} pertanyaan={tanyaJawab.pertanyaan} jawaban={tanyaJawab.jawaban} versi={rencana.versi} /> : null}
        </div>
      )}
    </>
  );
}

function KartuJawaban({ pertanyaan, jawaban, versi }: { pertanyaan: string; jawaban: HasilKopilot; versi: number }) {
  const [dilaporkan, setDilaporkan] = useState(false);
  const sumber = (jawaban.sumber_referensi ?? []).filter((s) => s.url.startsWith("https://"));
  const dariWeb = jawaban.alat_dipanggil.some((a) => a.alat === "cari_referensi_pasar_live") && !jawaban.mode_cadangan;
  const pakaiAi = jawaban.penyedia_ai !== "cadangan_deterministik";
  const isi = jawaban.jawaban.trim();

  return (
    <div data-fokus className="flex flex-col gap-3 rounded-kartu border border-garis bg-permukaan-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="t-mini font-semibold text-merek">Jawaban agen</h3>
        <Pil nada="merek">{pakaiAi ? `AI · ${jawaban.penyedia_ai}` : "Aturan tetap"}</Pil>
      </div>
      <p className="t-kecil wrap-anywhere text-teks-redup">Pertanyaan: {pertanyaan}</p>
      <p className="wrap-anywhere whitespace-pre-line">{isi || "Agen tidak menemukan jawaban. Coba tulis pertanyaannya dengan cara lain."}</p>
      {sumber.length ? (
        <div className="flex flex-col gap-1.5 border-t border-garis pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="t-mini font-semibold text-teks">Sumber</span>
            <Pil nada={dariWeb ? "aman" : "merek"}>{dariWeb ? "Dari pencarian web" : "Dari katalog Sejalan"}</Pil>
          </div>
          <ul className="flex flex-col gap-1">
            {sumber.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="t-mini inline-flex min-h-6 items-center gap-1 font-semibold text-aksen-teks underline underline-offset-2">
                  <span>{s.judul}</span>
                  <span className="font-normal text-teks-redup">({s.domain})</span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {!jawaban.aksi_disarankan.length ? null : jawaban.versi === versi ? (
        <DaftarAksiDisarankan aksi={jawaban.aksi_disarankan} />
      ) : (
        <p className="t-kecil text-teks-redup">Rencana sudah berubah sejak jawaban ini. Tanyakan lagi untuk saran terbaru.</p>
      )}
      {jawaban.alat_dipanggil.length ? (
        <details className="t-mini text-teks-redup">
          <summary className="flex min-h-8 cursor-pointer items-center font-semibold">Detail teknis</summary>
          <ul className="flex flex-col gap-1">
            {jawaban.alat_dipanggil.map((a, i) => (
              <li key={i}>
                {NAMA_ALAT[a.alat] ?? a.alat} (<code className="font-mono">{a.alat}</code>, {lama(a.durasi_ms)})
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {pakaiAi && isi ? (
        <div className="flex flex-col gap-2 border-t border-garis pt-2.5">
          <p className="t-kecil text-teks-redup">Jawaban AI bisa keliru. Cek lagi sebelum mengambil keputusan.</p>
          <p role="status" className="t-kecil">
            {dilaporkan ? "Laporan terkirim. Terima kasih." : ""}
          </p>
          {dilaporkan ? null : (
            <button
              type="button"
              onClick={() => {
                laporkan({ jenis: "jawaban_keliru", nama: jawaban.penyedia_ai, alat: jawaban.alat_dipanggil.map((a) => a.alat) });
                setDilaporkan(true);
              }}
              className="t-kecil inline-flex min-h-11 items-center gap-2 self-start font-semibold text-aksen-teks underline underline-offset-2"
            >
              <Flag className="size-4 shrink-0" aria-hidden />
              Laporkan jawaban ini keliru
            </button>
          )}
          {dilaporkan ? null : <p className="t-mini text-teks-redup">Yang dikirim hanya nama layanan AI dan alat yang dipakai, bukan pertanyaan atau angka kalian.</p>}
        </div>
      ) : null}
    </div>
  );
}

function DaftarLangkah({ riwayat }: { riwayat: LangkahAgen[] }) {
  const [rinci, setRinci] = useState(false);
  return (
    <>
    <button type="button" aria-pressed={rinci} onClick={() => setRinci(!rinci)} className="t-kecil min-h-11 self-start font-semibold text-aksen-teks underline underline-offset-2">
      Detail teknis
    </button>
    <ol className="flex flex-col">
      {riwayat.map((l, i) => (
        <li key={l.id} className="relative flex gap-3.5 pb-6 last:pb-0">
          {i < riwayat.length - 1 ? <span aria-hidden className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-garis" /> : null}
          <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full ${l.galat ? "bg-buruk-pucat text-buruk" : "bg-aman-pucat text-aman"}`}>
            {l.galat ? <TriangleAlert className="size-[18px]" aria-hidden /> : <Check className="size-[18px]" strokeWidth={2.5} aria-hidden />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{kalimatLangkah(l)}</p>
            {l.galat ? <p className="t-kecil text-buruk">{l.galat}</p> : null}
            <p className="t-kecil flex flex-wrap gap-x-3 text-teks-redup">
              <span>{l.hasil?.sumber_pemicu === "tool_call_llm" ? "Dipilih AI" : "Aturan tetap"}</span>
              <time dateTime={l.dibuat} className="tabular-nums">
                {jam.format(new Date(l.dibuat))}
              </time>
              {rinci ? (
                <span className="tabular-nums">
                  <code className="font-mono">{l.alat}</code>, {lama(l.durasi_ms)}
                </span>
              ) : null}
            </p>
          </div>
        </li>
      ))}
    </ol>
    </>
  );
}
