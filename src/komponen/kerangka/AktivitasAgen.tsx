"use client";

import { Check, ExternalLink, Send, Sparkles, TriangleAlert, Workflow, X } from "lucide-react";
import { useRef, useState } from "react";
import { useRencana } from "@/data/rencana";
import type { HasilKopilot, LangkahAgen, NadaNegosiasi, StatusRencana } from "@/data/tipe";
import { kalimatLangkah } from "@/data/turunan";
import { CatatanAi } from "@/komponen/ui/CatatanAi";
import { IsianPilihan, IsianTeks } from "@/komponen/ui/Isian";
import { Pil } from "@/komponen/ui/Pil";
import { Tab } from "@/komponen/ui/Tab";
import { Tombol } from "@/komponen/ui/Tombol";
import { AgenKecil } from "./AgenBerjalan";
import { AliranLiveAgen, DaftarAksiDisarankan, KartuDewanAgen } from "./LiveAgenPanel";

const GERBANG: Partial<Record<StatusRencana, string>> = {
  MENUNGGU_BATAS: "Menunggu persetujuan batas pesta",
  MENUNGGU_IZIN_KIRIM: "Menunggu izin kirim pesan",
  MENUNGGU_KUNCI: "Menunggu persetujuan rencana akhir",
};

const TAB = [
  { nilai: "pantauan", label: "Pantauan" },
  { nilai: "kopilot", label: "Tanya agen" },
] as const;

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
const lama = (ms: number) => (ms < 1000 ? `${ms} md` : `${(ms / 1000).toFixed(1).replace(".", ",")} dtk`);

/** Tombol dan panel samping berisi pantauan langsung, pendapat tiga agen, tanya jawab, dan riwayat alat. */
export function AktivitasAgen() {
  const { data, sibuk, modeCadangan, contoh, modeNyata, acaraLive, dewanAgen, aksiDisarankan, galat, kabar, tutupGalat, tanyaKopilot } = useRencana();
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<(typeof TAB)[number]["nilai"]>("pantauan");
  const [pertanyaan, setPertanyaan] = useState("");
  const [nada, setNada] = useState<NadaNegosiasi>("sopan_tegas");
  const [jawaban, setJawaban] = useState<HasilKopilot | null>(null);

  if (!data) return null;
  const { riwayat, rencana } = data;
  const gerbang = GERBANG[rencana.status];
  const sedangKerja = sibuk === "agen" || sibuk === "kopilot";

  async function kirimTanya(teks?: string) {
    const q = (teks ?? pertanyaan).trim();
    if (q.length < 3 || sedangKerja) return;
    if (teks) setPertanyaan(teks);
    const h = await tanyaKopilot(q, nada);
    if (h) setJawaban(h);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="t-kecil inline-flex min-h-11 items-center gap-2 rounded-3xl border border-garis-kuat bg-permukaan px-[min(1rem,4.2vw)] font-semibold transition-colors hover:bg-permukaan-2"
      >
        <Workflow className={`size-[18px] shrink-0 text-merek ${sedangKerja ? "denyut" : ""}`} aria-hidden />
        Aktivitas agen
        <span className="tabular-nums text-teks-redup">{riwayat.length}</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Aktivitas agen"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="panel-samping fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[540px] bg-permukaan text-teks shadow-kertas"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-garis py-4 pr-3 pl-5 md:pl-7">
            <div>
              <h2 className="t-h2">Aktivitas agen</h2>
              <p className="t-mini text-teks-redup">{modeNyata ? "Mode Nyata · 2 Perangkat" : contoh ? "Rekaman contoh" : "Mode Contoh · 1 Perangkat"}</p>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Tutup" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-permukaan-2">
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="border-b border-garis px-5 py-3 md:px-7">
            <Tab label="Bagian panel agen" pilihan={TAB} nilai={tab} onUbah={setTab} />
          </div>

          {/* Di luar panel yang terbuka, halaman tidak dibacakan. Hanya kabar singkat, supaya jawaban panjang tidak dibacakan sekaligus. */}
          <p role="status" className="sr-only">
            {sibuk === "kopilot" ? "Agen mencari jawaban." : kabar}
          </p>

          {/* Pemberitahuan biasa berada di belakang panel ini, jadi galatnya ditampilkan juga di sini */}
          {galat ? (
            <div role="alert" className="flex items-center gap-3 border-b border-garis bg-buruk-pucat py-2 pr-3 pl-5 md:pl-7">
              <TriangleAlert className="size-5 shrink-0 text-buruk" aria-hidden />
              <p className="flex-1">{galat}</p>
              <button type="button" onClick={tutupGalat} aria-label="Tutup pesan" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-permukaan-2">
                <X className="size-5" aria-hidden />
              </button>
            </div>
          ) : null}

          <div key={tab} className="muncul flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-5 md:p-7">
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
                  <h3 className="t-h3">Riwayat alat tercatat ({riwayat.length})</h3>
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
                      onClick={() => void kirimTanya(c)}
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
                  <Tombol disabled={sedangKerja || pertanyaan.trim().length < 3} onClick={() => void kirimTanya()}>
                    <Send className="size-4" aria-hidden />
                    {sibuk === "kopilot" ? "Menganalisis..." : "Tanyakan"}
                  </Tombol>
                </div>

                {sibuk === "kopilot" ? (
                  <div className="flex items-center gap-4 rounded-kontrol bg-merek-pucat px-4 py-3 font-semibold">
                    <AgenKecil className="w-14" />
                    Agen mencari jawaban untuk kalian
                  </div>
                ) : null}
                {sibuk === "kopilot" && acaraLive.length ? <AliranLiveAgen acara={acaraLive} ringkas /> : null}

                {jawaban ? (
                  <div data-fokus className="flex flex-col gap-3 rounded-kartu border border-garis bg-permukaan-2 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="t-mini font-semibold text-merek">Jawaban agen</h3>
                      <div className="flex flex-wrap gap-1.5">
                        <Pil nada="merek">{jawaban.penyedia_ai === "cadangan_deterministik" ? "Aturan tetap" : `AI · ${jawaban.penyedia_ai}`}</Pil>
                        {jawaban.alat_dipanggil.length ? <Pil nada="aman">{jawaban.alat_dipanggil.length} alat dipanggil</Pil> : null}
                      </div>
                    </div>
                    <p className="whitespace-pre-line">{jawaban.jawaban}</p>
                    {jawaban.alat_dipanggil.length ? (
                      <p className="t-mini text-teks-redup">
                        Alat: {jawaban.alat_dipanggil.map((a) => `${a.alat} (${lama(a.durasi_ms)})`).join(", ")}
                      </p>
                    ) : null}
                    {jawaban.sumber_referensi?.filter((s) => s.url.startsWith("https://")).length ? (
                      <div className="flex flex-col gap-1.5 border-t border-garis pt-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="t-mini font-semibold text-teks">Sumber referensi</span>
                          <Pil
                            nada={
                              jawaban.alat_dipanggil.some((a) => a.alat === "cari_referensi_pasar_live") &&
                              !jawaban.mode_cadangan
                                ? "aman"
                                : "merek"
                            }
                          >
                            {jawaban.alat_dipanggil.some((a) => a.alat === "cari_referensi_pasar_live") &&
                            !jawaban.mode_cadangan
                              ? "Live Web Search"
                              : "Katalog Terkurasi"}
                          </Pil>
                        </div>
                        <ul className="flex flex-col gap-1">
                          {jawaban.sumber_referensi
                            .filter((s) => s.url.startsWith("https://"))
                            .map((s) => (
                              <li key={s.url}>
                                <a
                                  href={s.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="t-mini inline-flex items-center gap-1 font-semibold text-aksen-teks underline underline-offset-2"
                                >
                                  <span>{s.judul}</span>
                                  <span className="font-normal text-teks-redup">({s.domain})</span>
                                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                                </a>
                              </li>
                            ))}
                        </ul>
                      </div>
                    ) : null}
                    {!jawaban.aksi_disarankan.length ? null : jawaban.versi === rencana.versi ? (
                      <DaftarAksiDisarankan aksi={jawaban.aksi_disarankan} />
                    ) : (
                      <p className="t-kecil text-teks-redup">Rencana sudah berubah sejak jawaban ini. Tanyakan lagi untuk saran terbaru.</p>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

function DaftarLangkah({ riwayat }: { riwayat: LangkahAgen[] }) {
  return (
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
              <code className="font-mono">{l.alat}</code>
              <span>{l.hasil?.sumber_pemicu === "tool_call_llm" ? "Dipilih AI" : "Aturan tetap"}</span>
              <span className="tabular-nums">{lama(l.durasi_ms)}</span>
              <time dateTime={l.dibuat} className="tabular-nums">
                {jam.format(new Date(l.dibuat))}
              </time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
