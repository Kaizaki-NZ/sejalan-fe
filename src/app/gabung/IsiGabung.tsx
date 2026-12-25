"use client";

import { Check, Lock, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GalatApi } from "@/data/klien";
import { ambilKlien, simpanRencanaAktifLokal, useRencana } from "@/data/rencana";
import { IsiHalaman, KepalaHalaman } from "@/komponen/kerangka/KepalaHalaman";
import { IsianTeks } from "@/komponen/ui/Isian";
import { Kartu } from "@/komponen/ui/Kartu";
import { Pil } from "@/komponen/ui/Pil";
import { Tombol } from "@/komponen/ui/Tombol";
import { lupakanKodeTautan, useKodeTautan } from "@/lib/kode-tautan";

export function IsiGabung() {
  const router = useRouter();
  const { pilihRencana } = useRencana();

  const kodeTautan = useKodeTautan("gabung");
  const [kode, setKode] = useState(kodeTautan);
  const [nama, setNama] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<{ nama: string; rencanaId: string } | null>(null);

  async function gabung() {
    if (kode.trim().length < 8 || memuat) return;
    setMemuat(true);
    setGalat(null);
    try {
      const klien = await ambilKlien();
      const res = await klien.gabungPasangan(kode.trim(), nama.trim() || undefined);
      lupakanKodeTautan("gabung");
      simpanRencanaAktifLokal(res.rencana_id);
      setBerhasil({ nama: res.nama, rencanaId: res.rencana_id });
      await pilihRencana(res.rencana_id).catch(() => undefined);
    } catch (e) {
      setGalat(e instanceof GalatApi ? e.message : "Undangan gagal diproses. Periksa kode lalu coba lagi.");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <>
      <KepalaHalaman judul="Gabung ruang pasangan" kembali="/" tema="gabung" pil={<Pil nada="merek">Mode Nyata · 2 Perangkat</Pil>} />
      <IsiHalaman>
        {berhasil ? (
          <Kartu>
            <div className="flex items-center gap-3">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-aman-pucat text-aman">
                <Check className="size-6" strokeWidth={2.5} aria-hidden />
              </span>
              <div>
                <h2 className="t-h2">Berhasil bergabung sebagai {berhasil.nama}!</h2>
                <p className="t-kecil text-teks-redup">Perangkat ini sekarang terhubung sebagai pasangan resmi di rencana bersama.</p>
              </div>
            </div>
            <p className="t-kecil flex items-center gap-2.5 rounded-kontrol bg-merek-pucat p-3.5">
              <Lock className="size-4 shrink-0 text-merek" aria-hidden />
              Kamu sekarang bisa mengisi syarat wajib dan batas dana rahasiamu sendiri tanpa terlihat di perangkat pasanganmu.
            </p>
            <div className="md:w-[320px]">
              <Tombol
                penuh
                onClick={() => {
                  simpanRencanaAktifLokal(berhasil.rencanaId);
                  router.push("/profil");
                }}
              >
                Buka profil & isi batas rahasiamu
              </Tombol>
            </div>
          </Kartu>
        ) : (
          <Kartu>
            <div className="flex items-center gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-merek-pucat text-merek">
                <Users className="size-5" aria-hidden />
              </span>
              <div>
                <h2 className="t-h2">Masuk ke rencana bersama</h2>
                <p className="t-kecil text-teks-redup">Tanpa buat akun atau kata sandi. Perangkatmu otomatis mendapat sesi aman sendiri.</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 md:gap-5">
              <IsianTeks label="Kode undangan dari pasangan" maks={128} nilai={kode} onUbah={setKode} disabled={memuat} contoh="Tempel kode dari tautan pasangan" />
              <IsianTeks label="Nama tampilanmu (opsional)" maks={60} nilai={nama} onUbah={setNama} disabled={memuat} contoh="Kosongkan untuk memakai nama yang diisi pasangan" />
            </div>

            {galat ? (
              <p role="alert" className="t-kecil rounded-kontrol bg-buruk-pucat p-3.5 text-buruk">
                {galat}
              </p>
            ) : null}

            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <p className="t-kecil flex flex-1 items-center gap-2.5 rounded-kontrol bg-aman-pucat p-3.5">
                <Lock className="size-4 shrink-0 text-aman" aria-hidden />
                Batas dana rahasia yang kamu isi nanti hanya tampil di perangkat ini dan dijaga di server.
              </p>

              <div className="md:w-[280px]">
                <Tombol penuh disabled={memuat || kode.trim().length < 8} onClick={() => void gabung()}>
                  {memuat ? "Menghubungkan perangkat..." : "Gabung ke ruang pasangan"}
                </Tombol>
              </div>
            </div>
          </Kartu>
        )}
      </IsiHalaman>
    </>
  );
}
