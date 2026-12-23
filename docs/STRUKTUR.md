# Struktur folder

Repo ini (`sejalan-fe`) berisi website Sejalan. Backend, basis data, rumus, dan agen ada di repo [sejalan-be](https://github.com/masean24/sejalan-be).

| Folder | Isi |
| --- | --- |
| `src/app/` | Halaman dan tata letak |
| `src/komponen/kerangka/` | Navbar, tab bar ponsel, sakelar tema, kepala halaman, transisi antarhalaman (`Transisi.tsx`), agen yang berjalan saat menunggu (`AgenBerjalan.tsx`), dan skrip awal di `<head>`. Pemandangan tiap halaman ditulis sebagai data di `Pemandangan.tsx` |
| `src/komponen/ui/` | Tombol, pil status, kartu, isian, tab bergeser (`Tab.tsx`), dan gerak saat masuk layar (`Muncul.tsx`) |
| `src/komponen/rumah/` | Katalog rumah: saringan dan kartu (`DaftarKatalog.tsx`), rumah yang dipilih, dan gambarnya. Dipakai di `/rumah` dan Profil |
| `src/komponen/beranda/` | Enam adegan beranda. Deretan rumah ada di `AdeganKatalog.tsx`. Adegan pulang, fitur, dan amplop ditambat saat digulir; hitungan geraknya di `gerak.ts`, gulir halusnya di `GulirHalus.tsx`, tampilan saat dimuat ulang di `Lanjut.tsx`. Intro diatur `Intro.tsx` dan `globals.css`, judul yang hurufnya berpindah di `JudulBerubah.tsx` dan `huruf.ts` |
| `src/data/` | Penghubung ke backend: `klien.ts` memanggil API, `sesi.ts` login tamu, `rencana.tsx` menyimpan status untuk halaman, `nama-peran.ts` mengganti nama calon dengan Laki-Laki dan Perempuan, `langkah-agen.ts` mengubah kabar agen menjadi pos dan kalimat di layar tunggu, `tipe.ts` bentuk data kontrak 1.1.0, `katalog.ts` saringan dan isian dari katalog rumah (`katalog-rumah.json` rekamannya), `klien-contoh.ts` dan `rekaman.json` pengganti saat backend tidak dipasang |
| `src/lib/` | Format rupiah dan bantuan kecil lain. Tidak ada rumus uang di sini |
| `public/gambar/` | Ilustrasi kertas dalam format WebP. `pulang-1` sampai `pulang-4` adalah lapisan satu adegan, dan `elemen/` berisi benda satuan untuk pemandangan halaman |
| `tests/` | Pengujian frontend |
| `docs/` | Dokumen tim |

## Layar

| Alamat | Layar |
| --- | --- |
| `/` | Beranda enam adegan |
| `/rumah` | Katalog kisaran harga rumah, bisa dibuka tanpa rencana. Rumah yang dipilih menjadi target di rencana |
| `/profil` | Kondisi dana, rumah, dan masukan tiap pihak |
| `/skenario` | Tiga skenario pesta dan rencana KPR |
| `/pesan` | Pesan ke vendor dan izin kirim |
| `/penawaran` | Balasan vendor, biaya sebenarnya, dan bedah chat sendiri |
| `/persetujuan` | Pilihan akhir, persetujuan berdua, dan rencana terkunci |

## Batas antarfolder

1. Website tidak menghitung uang. Angka di layar datang dari backend, atau dari rekaman jawaban backend.
2. Komponen tidak memanggil API langsung. Semua pemanggilan lewat `src/data/`.
3. Batas dana rahasia pihak lain tidak pernah disimpan di browser.
4. Warna hanya dari token di `src/app/globals.css`.
