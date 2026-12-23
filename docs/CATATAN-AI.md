# Catatan penggunaan AI

Guidebook mewajibkan penggunaan AI dideklarasikan di Surat Pernyataan Orisinalitas. Kegunaan yang disebut boleh adalah *brainstorming*, dokumentasi, *debugging*, dan *refactoring*.

Penulisan kode fitur oleh AI tidak disebut di daftar itu. Tanyakan ke narahubung lomba sebelum memakainya.

| Tanggal | Anggota | Alat | Dipakai untuk | Bagian yang terpengaruh | Diperiksa oleh |
| --- | --- | --- | --- | --- | --- |
| 19–20 Des 2026 | (isi) | Claude | *Brainstorming*, penyusunan PRD dan SDLC | `docs/prd`, `docs/sdlc` | (isi) |
| 20 Des 2026 | (isi) | Claude | Kerangka proyek dari `create-next-app`, halaman kosong, konfigurasi, dan dokumen tim | Seluruh kerangka awal | (isi) |
| 20 Des 2026 | (isi) | Claude dan Figma MCP | Rancangan antarmuka awal: warna, komponen, dan lima layar di Figma | Desain Figma JanjiSama, belum ada perubahan kode | (isi) |
| 20 Des 2026 | (isi) | Claude, Figma MCP, dan gpt-image-2.5-flare | Tiga arah visual beranda dan empat gambar utamanya | Halaman "Eksplorasi Beranda" di Figma, belum ada perubahan kode | (isi) |
| 20 Des 2026 | (isi) | Claude, Figma MCP, dan gpt-image-2.5-flare | Gaya panorama kertas, tiga gambar tambahan, dan penyesuaian semua layar | Halaman "Layar" di Figma, belum ada perubahan kode | (isi) |
| 20 Des 2026 | (isi) | Claude dan Figma MCP | Layar izin pesan vendor, memuat, kosong, gagal, dan terkunci, serta tautan klik | Halaman "Layar" di Figma, belum ada perubahan kode | (isi) |
| 21 Des 2026 | (isi) | Claude | Rencana backend Supabase dan prompt Antigravity | `docs/backend`, README, STRUKTUR, KEPUTUSAN, `.env.example` | (isi) |
| 21 Des 2026 | (isi) | Claude | Kode frontend: token desain, kerangka tampilan, dan layar dari desain Figma | `src/`, `public/gambar/` | (isi) |
| 21 Des 2026 | (isi) | Claude | Animasi gulir tertambat di beranda: pasangan berjalan masuk rumah dan lembar biaya keluar dari amplop. Pasangan dipotong dari gambar, latar di belakangnya diisi ulang | `src/komponen/beranda/`, `src/app/globals.css`, `public/gambar/`, `tests/gerak.test.ts` | (isi) |
| 22 Des 2026 | (isi) | Claude | Menyambungkan website ke backend dan Supabase, panel aktivitas agen, bedah chat vendor, serta tes alurnya | `src/data/`, `src/app/`, `src/komponen/`, `next.config.ts`, `tests/data.test.ts` | (isi) |
| 23 Des 2026 | (isi) | Claude, Figma MCP, dan pembuat gambar Figma AI | Pustaka gambar seragam (21 elemen, 11 adegan, versi terang dan gelap) dan komponen antarmuka | Halaman "Pustaka gambar", "Komponen", dan "Layar" di Figma, belum ada perubahan kode | (isi) |
| 23 Des 2026 | (isi) | Claude | Memasang pustaka gambar baru ke website, menyesuaikan animasi beranda, dan menghilangkan garis di antara section | `public/gambar/`, `src/app/`, `src/komponen/beranda/`, `src/komponen/kerangka/KepalaHalaman.tsx`, `tests/gerak.test.ts` | (isi) |
| 23 Des 2026 | (isi) | Claude | Navbar berubah menjadi kapsul melayang saat digulir memakai pustaka Motion, dan halaman 404 berbahasa Indonesia | `src/komponen/kerangka/Navbar.tsx`, `src/app/layout.tsx`, `src/app/not-found.tsx`, `package.json` | (isi) |
| 23 Des 2026 | (isi) | Claude | Section fitur berupa panorama yang bergeser saat digulir, kapsul navbar baru muncul di section kedua tanpa menggeser isinya, dan narasi dibuat netral soal membeli rumah | `src/komponen/beranda/`, `src/komponen/kerangka/Navbar.tsx`, `src/app/`, `src/data/contoh.ts`, `public/gambar/`, `tests/` | (isi) |
| 23 Des 2026 | (isi) | Claude, Figma MCP, dan gpt-image-2.5-flare | Gambar pasangan menghadap kanan (dua pose, terang dan gelap), disetujui tim di Figma lalu dipasang di section fitur | Halaman "Pustaka gambar" di Figma, `public/gambar/`, `src/komponen/beranda/AdeganFitur.tsx` | (isi) |
| 23 Des 2026 | (isi) | Claude | Nama Dina dan Raka diganti sebutan Laki-Laki dan Perempuan di seluruh tampilan | `src/data/nama-peran.ts`, `src/data/rencana.tsx`, `src/komponen/`, `src/app/profil/`, README, `tests/data.test.ts` | (isi) |
| 23 Des 2026 | raihan | Antigravity | Implementasi fitur Agentic v2.1 (Live SSE, Dewan 3 Sub-Agen, Ko-Pilot interaktif & 1-klik aksi, Timeline *Self-Correction*, Skor Transparansi Vendor), Katalog 34 Tipe Rumah Jabodetabek & 4 Skema Beli Rumah, Mode Nyata 2 Perangkat (`/gabung`, `/keluarga`), Portal Cosplay Vendor (`/portal-vendor`) + Email Resend, Ringkasan Keluarga siap cetak, serta 4 tes baru di branch `fitur/agen-v2-mode-nyata` | `src/data/`, `src/komponen/`, `src/app/`, `tests/mode-nyata.test.ts`, `docs/HANDOFF-PERUBAHAN-TIM-2026-12-23.md` | raihan |
| 23 Des 2026 | raihan | Antigravity | Menampilkan bukti sumber terverifikasi (`Terverifikasi` / `Perkiraan pasar`, `diambil_pada`, tautan `Sumber ↗`) pada Katalog Rumah Jabodetabek serta blok tautan sumber & lencana `Live Web Search` / `Katalog Terkurasi` pada jawaban Ko-Pilot (`cari_referensi_pasar_live`) | `src/data/tipe.ts`, `src/data/turunan.ts`, `src/app/profil/KatalogRumahPanel.tsx`, `src/komponen/kerangka/AktivitasAgen.tsx`, `docs/HANDOFF-PERUBAHAN-TIM-2026-12-23.md` | raihan |
