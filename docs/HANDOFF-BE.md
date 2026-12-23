# Handoff Frontend ke Backend (`sejalan-fe` ke `sejalan-be`)

Tanggal: 23 Desember 2026
Diperiksa terhadap: `sejalan-be` main `0975b0c` dan server produksi (v0.5.0, kontrak 2.2.0)

Empat poin di handoff sebelumnya sudah kamu perbaiki di `f14a503`, jadi berkas patch pajak tidak dipakai lagi.

## 1. Mendesak: pengunjung baru tidak bisa membuat rencana di produksi

**Masalah.** `POST /api/rencana` menjawab 500 "Terjadi kendala saat mengakses basis data." untuk setiap akun tamu baru. Dicoba dua kali dengan akun berbeda.

**Bukti.** Insert langsung ke tabel `rencana` memakai token tamu:

| Permintaan | Hasil |
| --- | --- |
| `Prefer: return=minimal` | 201 |
| `Prefer: return=representation` | 403, `42501 new row violates row-level security policy for table "rencana"` |

**Penyebab.** Migrasi `202612230003_perketat_helper_rls_private.sql` memakai `private.adalah_peserta_rencana_saya(id)` di bagian `using`. Fungsi itu `stable`, jadi tidak melihat baris yang baru dimasukkan oleh perintah yang sama. Insert yang meminta barisnya dikembalikan selalu ditolak.

**Perbaikan.** Buat migrasi baru yang memeriksa pemilik langsung dari barisnya:

```sql
drop policy if exists "rencana_pemilik_semua" on public.rencana;
create policy "rencana_pemilik_semua" on public.rencana
  for all to authenticated
  using (pemilik = (select auth.uid()) or private.adalah_peserta_rencana_saya(id))
  with check (pemilik = (select auth.uid()) or private.adalah_peserta_rencana_saya(id));
```

SQL ini belum dijalankan di mana pun. Coba dulu di basis data lokal atau branch.

**Selesai jika** akun tamu baru mendapat 201 dari `POST /api/rencana`, dan akun lain tetap tidak bisa membaca rencana itu.

Pemeriksaan ini meninggalkan satu baris `rencana` kosong tanpa pihak dan beberapa akun tamu di basis data produksi.

## 2. Email belum aktif di produksi

`GET /api/kesehatan` menjawab `email_resend.aktif: false`. Pesan lewat email tetap ditandai `terkirim` dan rencana menunggu balasan, padahal tidak ada email yang keluar.

- Isi kunci Resend di server bila email mau dipakai saat demo.
- Bila pengiriman gagal, lebih aman pesan tetap `draf` daripada ditandai `terkirim`.

Untuk sementara website menyembunyikan pilihan email selama `aktif` bernilai `false`, dan memberi peringatan bila `email.terkirim` bernilai `false`.

## 3. Ruang percakapan di `/pesan`

Sudah dibuat dari data yang ada, jadi **tidak perlu event SSE atau endpoint baru**.

- `simulasi`: status "Mengirim", "Menunggu balasan", lalu "Vendor sedang mengetik" tampil selama `POST /pesan/:id/kirim` berjalan.
- `portal_vendor` dan `email_resend`: website memuat ulang data setiap 4 detik selama `MENUNGGU_BALASAN`.
- Balasan putaran 1 diambil dari `penawaran.pesan_id`. Putaran berikutnya dari pesan `arah: "masuk"`. Mohon hubungan ini jangan berubah.

Diuji dengan backend `0975b0c` di komputer lokal, penyimpanan memori, dan AI mati. Balasan vendor dari AI sungguhan belum diuji karena terhalang poin 1.

## 4. Kecil: draf tawaran tanpa isi

Bila penawaran terakhir tidak punya biaya tambahan, `POST /pesan/nego` (dengan AI mati) menulis "ada beberapa komponen tambahan yang perlu kami pastikan secara tertulis:" lalu daftarnya kosong. Mohon beri kalimat lain untuk keadaan itu.
