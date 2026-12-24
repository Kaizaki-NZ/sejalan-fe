/**
 * Memindahkan fokus keyboard saat tombol yang sedang difokus dilepas dari halaman, misalnya karena
 * persetujuannya sudah lengkap. Tanpa ini browser melempar fokus ke <body> dan pengguna keyboard
 * harus mulai lagi dari atas. Tidak melakukan apa pun bila fokus sudah punya tempat baru.
 */
export function selamatkanFokus(dilepas: HTMLElement) {
  const wadah: HTMLElement[] = [];
  for (let el = dilepas.parentElement; el; el = el.parentElement) if (el.matches("section, dialog, main, [data-fokus]")) wadah.push(el);
  requestAnimationFrame(() => {
    if (document.activeElement && document.activeElement !== document.body) return;
    const terdekat = wadah.find((el) => el.isConnected);
    if (!terdekat) return;
    const tujuan = terdekat.querySelector<HTMLElement>("h2, h3") ?? terdekat;
    if (!tujuan.hasAttribute("tabindex")) tujuan.tabIndex = -1;
    tujuan.focus({ preventScroll: true });
  });
}

/** Mengembalikan fokus ke tombol yang baru muncul lagi, misalnya setelah "Batal". */
export function fokuskanNanti(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}
