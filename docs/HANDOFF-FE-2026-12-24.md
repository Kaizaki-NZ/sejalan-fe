# Handoff frontend Sejalan

Tanggal: 24 Desember 2026
Untuk: siapa pun di tim yang melanjutkan `sejalan-fe`
Kode terakhir: `30744ce` di `main`, sudah tayang di <https://sejalan-fe.vercel.app>

## 1. Keadaan sekarang

- Semua fitur P0 di [PRD](prd/PRD.md) berjalan. Alur contoh selesai dari Profil sampai rencana terkunci.
- Website memakai backend live `https://sejalan-be.vercel.app` (kode `e61c143`).
- 85 tes, lint, pemeriksaan tipe, build, dan GitHub Actions lulus.
- Setiap push ke `main` langsung tayang lewat Vercel.

Yang baru sejak handoff 23 Desember:

| Fitur | Berkas utama |
| --- | --- |
| Bandingkan vendor dari chat yang ditempel | `src/app/penawaran/BandingkanVendor.tsx`, `src/data/turunan.ts` |
| Hasil survei di beranda | `src/komponen/beranda/AdeganBukti.tsx`, `src/data/bukti.ts` |
| Rumah yang masih terjangkau setelah pesta | `src/app/skenario/RumahTerjangkau.tsx`, `src/komponen/beranda/AdeganRumah.tsx` |
| Tombol Skip untuk demo satu perangkat | `src/komponen/ui/Persetujuan.tsx`, `lewatiPersetujuan` di `src/data/rencana.tsx` |
| Kartu rekomendasi hijau dan mode gelap tanpa ungu | `src/komponen/ui/Pil.tsx`, `src/app/globals.css` |

## 2. Mulai bekerja

Butuh Node.js 24 atau lebih baru.

```bash
git clone https://github.com/masean24/sejalan-fe.git
cd sejalan-fe
npm install
npm run dev
```

Sebelum `npm run dev`, salin `.env.example` menjadi `.env.local` dan isi tiga nilainya. URL dan kunci publishable Supabase ada di dashboard Supabase milik backend. Tanpa `NEXT_PUBLIC_API_URL`, website memutar rekaman dari `src/data/rekaman.json`, jadi tampilan tetap bisa dikerjakan tanpa backend.

Baca dulu `AGENTS.md`, [STRUKTUR](STRUKTUR.md), dan PRD. Alur data singkatnya:

1. `src/data/klien.ts` memanggil API lewat `/api-sejalan/...`, yang diteruskan Next.js ke backend.
2. `src/data/rencana.tsx` menyimpan status untuk semua halaman (`useDataRencana`).
3. `src/data/turunan.ts` menyiapkan data untuk ditampilkan, tanpa rumus uang.

## 3. Menunggu backend

Branch [`perbaiki-jejak-agen`](https://github.com/masean24/sejalan-be/compare/main...perbaiki-jejak-agen) di `sejalan-be` (`24a3e9f`) belum digabung. Sampai branch itu tayang, website live masih menampilkan tiga kesalahan:

| Yang salah di layar | Hasil yang benar |
| --- | --- |
| Penawaran, putaran 2: Rp131,5 juta siap dalam 20 bulan, "Lolos batas" | 23 bulan, "Dicoba lagi" |
| Putaran 1 kadang menyebut vendor "penuh" | Menyebut biaya sebenarnya melewati batas |
| Rias "Rp400.000 per orang" dikali jumlah tamu | Ditandai "Tanyakan", tidak masuk total |

Website tidak perlu diubah untuk ketiganya. Setelah backend di-deploy:

- [ ] Jalankan alur contoh sampai Penawaran. Tiga putarannya harus Rp135 juta (23 bulan), Rp131,5 juta (23 bulan), lalu Rp120 juta (20 bulan, 250 tamu).
- [ ] Di Bandingkan vendor, pilih jenis Rias dan tempel `Paket rias pengantin 10 juta. Tambah rias ibu Rp400.000 per orang.` Totalnya harus Rp10 juta.
- [ ] Ulangi alur contoh minimal 3 kali dengan AI asli. Perbaikan ini baru diuji dengan AI tiruan.

## 4. Pekerjaan frontend berikutnya

Urut dari yang paling terasa bagi juri.

### 4.1 Profil di ponsel: tombol utama terlalu jauh

Di layar 375 px, "Susun skenario" ada sekitar 3.000 px dari atas, hampir 4 layar. Tombol paling menonjol di layar pertama justru "Mulai rencana nyata".

- Berkas: `src/app/profil/IsiProfil.tsx`, `src/app/profil/ModeNyataKartu.tsx`
- Selesai jika: di mode contoh, "Susun skenario" terlihat tanpa menggulir di 375 dan 1440 px, dan Mode Nyata tetap bisa dibuka.

### 4.2 Istilah teknis di jejak agen

Kalimat putaran datang dari backend dan masih memuat "Goal-Seeking Solver" dan "Audit". `tanpaIstilah` di `src/data/turunan.ts` baru dipakai untuk judul, belum untuk `strategi`.

- Berkas: `src/komponen/kerangka/LiveAgenPanel.tsx` (dua tempat yang menampilkan `strategi`), `src/data/turunan.ts`
- Selesai jika: tidak ada istilah Inggris di jejak penyusunan ulang, dan ada tesnya.

### 4.3 Gambar pratinjau saat tautan dibagikan

Tautan website belum punya gambar pratinjau di WhatsApp atau Instagram. Poster lomba juga akan memuat kode QR ke alamat ini.

- Berkas: `src/app/layout.tsx`, ditambah berkas `opengraph-image`. Baca panduannya di `node_modules/next/dist/docs/` dulu, karena versi Next.js ini berbeda dari yang umum.
- Selesai jika: `og:image` muncul di HTML beranda, ukuran 1200 × 630.

### 4.4 Sinkronkan katalog rumah

Data rumah di frontend adalah salinan dari backend. Saat ini 31 dari 34 baris masih memakai tautan Rumah123, dan sumbernya akan diganti di backend.

- Berkas: `src/data/katalog-rumah.json` dan `src/data/rumah-contoh.json`
- Kerjakan setelah CSV di backend final. Ambil ulang dari API, jangan mengedit angkanya dengan tangan.
- Selesai jika: tidak ada tautan `rumah123.com` di `src/data/`, dan harganya memang ada di sumber yang ditulis. Baris tanpa sumber yang cocok diberi label "perkiraan".

### 4.5 Hasil perbandingan hilang saat halaman dimuat ulang

Hasilnya hanya disimpan di memori (`tempelan` di `src/data/rencana.tsx`). Daftar penawaran dari backend belum memuat total dan skornya, padahal website tidak boleh menghitung uang. Jadi perlu tambahan dari backend dulu: `total_biaya_terbongkar` dan `skor_transparansi` di `GET /api/rencana/:id/penawaran`.

### 4.6 Uji yang belum dilakukan

- [ ] Mode Nyata dengan dua ponsel setelah perubahan terakhir
- [ ] 5 orang di luar tim mencoba website, lalu menjelaskan ulang mengapa satu vendor lebih hemat
- [ ] Waktu tunggu agen. Pengukuran terakhir: 25 detik untuk skenario, 10 detik untuk draf pesan, dan 13 detik untuk balasan. Video lomba paling lama 3 menit

## 5. Hal yang mudah salah

- **Website tidak menghitung uang.** Kalau angka salah, perbaiki di backend.
- **Persetujuan berlaku untuk satu versi.** Hasil perbandingan juga sengaja kosong lagi saat versi rencana berubah.
- **Batas dana rahasia** pihak lain tidak pernah ditampilkan atau disimpan di browser.
- **`rapikanChatVendor`** di `src/lib/teks-vendor.ts` hanya merapikan tulisan, misalnya "/pax" menjadi "per pax". Jangan mengubah angkanya.
- **Skip hanya ada di mode contoh.** Backend menolak persetujuan atas nama pasangan di Mode Nyata.
- **Mengganti gambar** harus dengan nama berkas baru, karena Next.js menyimpan gambar lama berdasarkan namanya. Tiap gambar punya versi `-terang` dan `-malam`.
- **Warna** hanya dari token di `src/app/globals.css`. Periksa 1440 dan 375 px, mode terang dan gelap.
- **Beranda** memakai adegan yang ditambat saat digulir. Setelah mengubahnya, muat ulang halaman di tengah adegan dan pastikan tidak berkedip atau melompat.
- **`docs/wawancara/privat/`** tidak dibaca dan tidak dimasukkan ke Git.

## 6. Sebelum push

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

- Tambahkan satu baris di [CATATAN-AI](CATATAN-AI.md) jika memakai AI.
- Jangan menambahkan AI sebagai co-author atau kontributor.
- Perbarui [STRUKTUR](STRUKTUR.md) jika ada folder atau layar baru.

## 7. Berkas dan tenggat lomba

| Tanggal | Yang harus selesai |
| --- | --- |
| 1 Januari | Fitur dibekukan (jadwal tim) |
| **4 Januari** | **Pendaftaran ditutup** |
| **6 Januari, 23.59 WIB** | **Pengumpulan ditutup.** Setelah itu kode tidak boleh diubah |

Semua kotak di [daftar periksa](lomba/DAFTAR-PERIKSA.md) masih kosong. Di repo belum ada proposal, poster, video, surat orisinalitas, maupun lisensi.

Kolom nama yang masih "(isi)" di [CATATAN-AI](CATATAN-AI.md) perlu dilengkapi, karena catatan itu menjadi bahan deklarasi AI di surat orisinalitas.

Yang masih harus diputuskan tim: lisensi repositori, nama Sejalan setelah merek dan domainnya dicek, dan apakah panitia menerima dua repositori.
