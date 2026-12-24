# Sejalan

Vendor termurah di brosur belum tentu termurah sebenarnya. Sejalan membantu calon pengantin membongkar biaya vendor di luar brosur, menyepakati pesta yang sanggup dibayar, dan melihat dampaknya ke rencana keuangan, termasuk KPR bila mereka mempertimbangkannya. Cakupannya Jabodetabek. Sejalan menunjukkan pilihan dan akibatnya; membeli rumah atau tidak tetap keputusan pasangan.

Karya untuk Tech League 2026, cabang Software Development, GDGoC IPB University. Repo ini berisi **frontend**. Backend ada di [sejalan-be](https://github.com/masean24/sejalan-be).

**Coba langsung:** <https://sejalan-fe.vercel.app>, tanpa akun. Tanpa alamat backend, website memutar rekaman contoh.

## Fitur utama

Rinciannya ada di [PRD](docs/prd/PRD.md). SDLC dan desain Figma masih memakai nama lama, JanjiSama.

- Menghitung biaya pesta, sisa dana, dan waktu dana awal KPR siap.
- Membandingkan KPR biasa dan memeriksa syarat awal KPR subsidi.
- Meminta penawaran ke vendor simulasi setelah disetujui pengguna.
- Membongkar biaya tambahan dari balasan vendor, lalu menyusun ulang rencana.
- Membandingkan chat beberapa vendor dari total sebenarnya, bukan dari harga brosurnya.
- Menampilkan langkah nyata agen AI di panel "Aktivitas agen".
- Mengirim pesan dan mengunci rencana hanya setelah kedua calon pengantin setuju.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Website | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Login tamu | Supabase Anonymous Sign-Ins |
| Font | Plus Jakarta Sans lewat `next/font` |
| Ikon | Lucide |
| Pengujian | Vitest |
| Hosting | Vercel |

## Kebutuhan sistem

- Node.js 24 atau lebih baru
- npm

## Variabel lingkungan

Salin `.env.example` menjadi `.env.local`, lalu isi nilainya.

| Nama | Kegunaan |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Alamat backend `sejalan-be`, misalnya `https://sejalan-be.vercel.app`. Jika kosong, website memutar rekaman contoh |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase, untuk login tamu |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Kunci publishable Supabase |

## Cara memulai

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>. Setelah mengubah `.env.local`, jalankan ulang perintahnya.

Browser memanggil `/api-sejalan/...` di website ini, lalu Next.js meneruskannya ke backend. Karena itu alamat website tidak perlu didaftarkan di CORS backend.

| Perintah | Kegunaan |
| --- | --- |
| `npm run lint` | Memeriksa gaya kode |
| `npm run typecheck` | Memeriksa tipe data |
| `npm test` | Menjalankan pengujian |
| `npm run build` | Membuat versi produksi |

## Contoh penggunaan

Cara tercepat: buka **Penawaran**, pilih **Bandingkan vendor**, lalu tekan **Coba 3 vendor contoh**. Kalian juga bisa menempel chat vendor sendiri.

Alur lengkap:

1. Buka **Profil**, periksa angkanya, lalu tekan **Susun skenario**.
2. Setujui batas pesta sebagai Laki-Laki, tekan **Lanjut sebagai Perempuan**, lalu setujui juga.
3. Di **Pesan**, setujui pesan sebagai keduanya. Pesan terkirim ke vendor simulasi.
4. Di **Penawaran**, lihat biaya di luar brosur dan usulan baru dari agen.
5. Di **Persetujuan**, setujui pilihan yang sama sebagai keduanya. Rencana terkunci.

Di mode contoh, tombol **Skip** mencatat persetujuan keduanya sekaligus. Di Mode Nyata tombol ini tidak ada, karena tiap calon menyetujui dari perangkatnya sendiri.

Kasus demo ada di [PRD bagian 3](docs/prd/PRD.md).

## Akun demo

Tanpa pendaftaran. Sesi tamu dibuat otomatis saat membuka Profil, dan pengunjung bisa berpindah peran antara Laki-Laki dan Perempuan.

## Lisensi dan penghargaan

Lisensi proyek belum dipilih tim. Daftar pustaka beserta lisensinya dilengkapi sebelum pengumpulan.

## Dokumen tim

- [PRD](docs/prd/PRD.md) dan [SDLC](docs/sdlc/SDLC.md)
- [Struktur folder](docs/STRUKTUR.md)
- [Rencana backend](https://github.com/masean24/sejalan-be/blob/main/docs/rencana/00-MULAI-DI-SINI.md)
- [Catatan keputusan](docs/KEPUTUSAN.md)
- [Catatan penggunaan AI](docs/CATATAN-AI.md)
- [Panduan wawancara](docs/wawancara/PANDUAN.md)
- [Handoff frontend terbaru](docs/HANDOFF-FE-2026-12-24.md)
- [Daftar periksa lomba](docs/lomba/DAFTAR-PERIKSA.md)
