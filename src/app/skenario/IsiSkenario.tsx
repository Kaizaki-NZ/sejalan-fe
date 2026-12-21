"use client";

import { Check, Clock, CircleHelp, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BarisNilai, Garis, Kartu } from "@/komponen/ui/Kartu";
import { Tulang } from "@/komponen/ui/Kosong";
import { Pil } from "@/komponen/ui/Pil";
import { Tombol } from "@/komponen/ui/Tombol";
import { BATAS_RASIO_BP, BENTURAN, KPR_SUBSIDI, KPR_UANG_MUKA, SKENARIO_BROSUR } from "@/data/contoh";
import { useRencana } from "@/data/rencana";
import { persenDariBp, rupiahSingkat } from "@/lib/format";

const DIPILIH = "300";
const SKALA_BP = 4000;

export function IsiSkenario() {
  const { skenarioDihitung, tandai, sudahLengkap, setujui } = useRencana();
  const router = useRouter();

  useEffect(() => {
    if (skenarioDihitung) return;
    const t = setTimeout(() => tandai("skenarioDihitung"), 1400);
    return () => clearTimeout(t);
  }, [skenarioDihitung, tandai]);

  if (!skenarioDihitung) return <SedangMenghitung />;

  const setuju = sudahLengkap("batas_pesta");
  return (
    <>
      <div className="flex items-center gap-3.5 rounded-kartu bg-buruk-pucat p-4 md:px-5">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-buruk text-permukaan">
          <Users className="size-[22px]" aria-hidden />
        </span>
        <div>
          <p className="t-h3">{BENTURAN.judul}</p>
          <p className="t-kecil">{BENTURAN.isi}</p>
        </div>
      </div>

      <ul className="grid gap-3 md:grid-cols-3 md:gap-5">
        {SKENARIO_BROSUR.map((s) => {
          const dipilih = s.id === DIPILIH;
          return (
            <li key={s.id}>
              <Kartu className={`h-full ${dipilih ? "border-[2.5px] border-merek" : ""}`}>
                <div className="flex h-[34px] items-center justify-between">
                  <h2 className="t-h2">{s.tamu} tamu</h2>
                  {dipilih ? <Pil nada="merek">Dipilih</Pil> : null}
                </div>
                <div>
                  <p className="t-kecil text-teks-redup">Dana awal KPR siap</p>
                  <p className={`t-angka ${dipilih ? "text-merek" : ""}`}>{s.bulanSiap} bulan</p>
                </div>
                <Garis />
                <BarisNilai label="Biaya pesta" nilai={rupiahSingkat(s.biayaPesta)} />
                <BarisNilai label="Sisa dana" nilai={rupiahSingkat(s.sisaDana)} />
              </Kartu>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
        <Kartu judul="Cicilan setelah promo" className="lg:w-[65%] lg:shrink-0">
          <ul className="flex flex-col gap-4">
            {KPR_UANG_MUKA.map((k) => {
              const lewat = k.rasioBp > BATAS_RASIO_BP;
              return (
                <li key={k.uangMuka} className="flex flex-col gap-2 md:flex-row md:items-center md:gap-5">
                  <div className="flex items-center justify-between md:w-[170px] md:flex-col md:items-start">
                    <span className="font-semibold">Uang muka {k.uangMuka}</span>
                    <span className="t-kecil text-teks-redup">Siap {k.siapBulan} bulan</span>
                  </div>
                  <div className="relative h-11 flex-1 rounded-xl bg-permukaan-2">
                    <div
                      className={`flex h-full items-center gap-2.5 rounded-xl px-3.5 t-kecil font-semibold ${lewat ? "bg-buruk text-permukaan" : "bg-merek text-di-atas-merek"}`}
                      style={{ width: `${(k.rasioBp / SKALA_BP) * 100}%` }}
                    >
                      <span>{rupiahSingkat(k.cicilanLanjut)}</span>
                      <span>{persenDariBp(k.rasioBp)}</span>
                    </div>
                    <span aria-hidden className="absolute -top-1 h-[52px] w-[3px] rounded-full bg-teks" style={{ left: `${(BATAS_RASIO_BP / SKALA_BP) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="t-kecil flex items-center gap-2 text-teks-redup">
            <span aria-hidden className="h-4 w-[3px] rounded-full bg-teks" />
            Batas {persenDariBp(BATAS_RASIO_BP)} gaji. Asumsi bunga 7% tiga tahun, lalu 11%.
          </p>
        </Kartu>
        <Kartu judul="KPR subsidi" className="flex-1">
          <ul className="flex flex-col gap-4">
            {KPR_SUBSIDI.map((s) => (
              <li key={s.syarat} className="flex items-center gap-3">
                <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full ${s.ok ? "bg-aman-pucat text-aman" : "bg-aksen-pucat text-aksen-teks"}`}>
                  {s.ok ? <Check className="size-5" aria-hidden /> : <CircleHelp className="size-5" aria-hidden />}
                </span>
                <div>
                  <p className="font-semibold">{s.syarat}</p>
                  <p className="t-kecil text-teks-redup">{s.hasil}</p>
                </div>
              </li>
            ))}
          </ul>
          <div>
            <Pil nada="perhatian">Perlu dicek</Pil>
          </div>
        </Kartu>
      </div>

      <section className="flex flex-col gap-4 rounded-kartu bg-band p-5 text-di-atas-band md:flex-row md:items-center md:gap-5 md:px-7 md:py-6">
        <div className="flex-1">
          <h2 className="t-h2">Batas pesta {rupiahSingkat(SKENARIO_BROSUR.find((s) => s.id === DIPILIH)?.biayaPesta ?? 0)}</h2>
          <p className="text-band-redup">
            {setuju ? "Kalian berdua sudah setuju. Agen boleh menghubungi vendor." : "Dina sudah setuju. Agen menghubungi vendor setelah kamu setuju."}
          </p>
        </div>
        {setuju ? (
          <Tombol onClick={() => router.push("/pesan")}>Lanjut ke pesan vendor</Tombol>
        ) : (
          <Tombol
            onClick={() => {
              setujui("batas_pesta");
              router.push("/pesan");
            }}
          >
            Setujui sebagai Raka
          </Tombol>
        )}
      </section>
    </>
  );
}

function SedangMenghitung() {
  const langkah = [
    { teks: "Menghitung biaya pesta", st: "selesai" },
    { teks: "Menghitung KPR sebelum dan sesudah promo", st: "jalan" },
    { teks: "Mencari syarat yang berbenturan", st: "antre" },
  ];
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4 md:gap-7">
      <Kartu>
        <ul className="flex flex-col gap-3.5">
          {langkah.map((l) => (
            <li key={l.teks} className="flex items-center gap-3.5">
              <span
                className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full ${
                  l.st === "selesai" ? "bg-aman-pucat text-aman" : l.st === "jalan" ? "bg-aksen text-di-atas-aksen" : "bg-permukaan-2 text-teks-redup"
                }`}
              >
                {l.st === "selesai" ? <Check className="size-5" aria-hidden /> : <Clock className={`size-5 ${l.st === "jalan" ? "denyut" : ""}`} aria-hidden />}
              </span>
              <span className={`flex-1 ${l.st === "jalan" ? "font-semibold" : l.st === "antre" ? "text-teks-redup" : ""}`}>{l.teks}</span>
              {l.st === "selesai" ? <span className="t-kecil text-aman">Selesai</span> : l.st === "jalan" ? <span className="t-kecil text-aksen-teks">Sedang berjalan</span> : null}
            </li>
          ))}
        </ul>
      </Kartu>
      <div className="grid gap-3 md:grid-cols-3 md:gap-5">
        {[0, 1, 2].map((i) => (
          <Kartu key={i}>
            <Tulang className="h-7 w-28" />
            <Tulang className="h-12 w-44" />
            <Garis />
            <Tulang className="h-5 w-full" />
            <Tulang className="h-5 w-full" />
          </Kartu>
        ))}
      </div>
      <span className="sr-only">Agen sedang menyusun skenario</span>
    </div>
  );
}
