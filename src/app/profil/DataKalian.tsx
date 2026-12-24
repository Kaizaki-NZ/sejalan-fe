"use client";

import { LogOut, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDataRencana } from "@/data/rencana";
import { Kartu } from "@/komponen/ui/Kartu";
import { Tombol } from "@/komponen/ui/Tombol";
import { fokuskanNanti } from "@/lib/fokus";

/** Berapa lama data disimpan, cara menghapusnya, dan cara meninggalkan perangkat yang dipakai bersama. */
export function DataKalian() {
  const { contoh, modeNyata, peran, sibuk, hapusRencana, keluarPerangkat } = useDataRencana();
  const [yakin, setYakin] = useState<"hapus" | "keluar" | null>(null);
  if (contoh) return null;

  // backend juga menolak penghapusan oleh selain pembuat rencana
  const pembuat = modeNyata && peran === "calon_a";
  const mati = sibuk !== null;

  return (
    <Kartu judul="Data kalian">
      <p className="text-teks-redup">
        {modeNyata
          ? `Rencana ini disimpan sampai ${pembuat ? "kamu" : "pasanganmu, sebagai pembuatnya,"} menghapusnya.`
          : "Ini rencana contoh. Isinya dihapus otomatis 7 hari setelah dibuat, jadi pakai rencana nyata untuk angka kalian sendiri."}
      </p>

      {yakin ? (
        <div role="group" aria-labelledby="judul-yakin" className="flex flex-col gap-4 rounded-kontrol bg-buruk-pucat p-4">
          <div>
            <p id="judul-yakin" className="font-semibold">
              {yakin === "hapus" ? "Hapus rencana ini untuk selamanya?" : "Keluar dari perangkat ini?"}
            </p>
            <p className="t-kecil">
              {yakin === "hapus"
                ? "Angka, pesan vendor, dan persetujuan kalian berdua ikut terhapus dan tidak bisa dikembalikan."
                : `Sejalan tidak memakai kata sandi, jadi semua rencana di browser ini tidak bisa kamu buka lagi.${pembuat ? " Datanya tetap ada di server. Hapus rencananya dulu bila tidak ingin disimpan." : ""}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Tombol jenis="merek" disabled={mati} onClick={() => void (yakin === "hapus" ? hapusRencana() : keluarPerangkat())}>
              {sibuk === "hapus" ? "Menghapus..." : sibuk === "keluar" ? "Keluar..." : yakin === "hapus" ? "Ya, hapus rencana" : "Ya, keluar"}
            </Tombol>
            <Tombol
              jenis="garis"
              autoFocus
              disabled={mati}
              onClick={() => {
                setYakin(null);
                fokuskanNanti(`tombol-${yakin}`);
              }}
            >
              Batal
            </Tombol>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {pembuat ? (
            <Tombol id="tombol-hapus" jenis="garis" disabled={mati} onClick={() => setYakin("hapus")}>
              <Trash2 className="size-4" aria-hidden />
              Hapus rencana
            </Tombol>
          ) : null}
          <Tombol id="tombol-keluar" jenis="garis" disabled={mati} onClick={() => setYakin("keluar")}>
            <LogOut className="size-4" aria-hidden />
            Keluar dari perangkat ini
          </Tombol>
        </div>
      )}
    </Kartu>
  );
}
