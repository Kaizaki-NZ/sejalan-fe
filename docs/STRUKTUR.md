# Struktur folder

Repo ini (`sejalan-fe`) berisi website Sejalan. Backend, basis data, rumus, dan agen ada di repo [sejalan-be](https://github.com/masean24/sejalan-be).

| Folder | Isi |
| --- | --- |
| `src/app/` | Halaman dan tata letak |
| `src/komponen/kerangka/` | Navbar, tab bar ponsel, sakelar tema, dan kepala halaman |
| `src/komponen/ui/` | Tombol, pil status, kartu, isian, dan label kertas |
| `src/komponen/beranda/` | Lima adegan beranda. Adegan pulang dan amplop ditambat saat digulir; hitungan geraknya di `gerak.ts` |
| `src/data/` | Data contoh demo dan penyimpanan status rencana di browser |
| `src/lib/` | Format rupiah dan bantuan kecil lain. Tidak ada rumus uang di sini |
| `public/gambar/` | Ilustrasi kertas dalam format WebP |
| `tests/` | Pengujian frontend |
| `docs/` | Dokumen tim |

## Layar

| Alamat | Layar |
| --- | --- |
| `/` | Beranda lima adegan |
| `/profil` | Kondisi dana, rumah, dan masukan tiap pihak |
| `/skenario` | Tiga skenario pesta dan rencana KPR |
| `/pesan` | Pesan ke vendor dan izin kirim |
| `/penawaran` | Balasan vendor dan biaya sebenarnya |
| `/persetujuan` | Pilihan akhir, persetujuan berdua, riwayat agen, dan rencana terkunci |

## Batas antarfolder

1. Website tidak menghitung uang. Angka di layar datang dari backend, atau dari data contoh sampai backend siap.
2. Komponen tidak memanggil API langsung. Semua pemanggilan lewat `src/data/`.
3. Batas dana rahasia pihak lain tidak pernah disimpan di browser.
4. Warna hanya dari token di `src/app/globals.css`.
