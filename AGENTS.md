<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Aturan proyek Sejalan (frontend)

- Baca `docs/prd/PRD.md`, `docs/sdlc/SDLC.md`, dan `docs/STRUKTUR.md` sebelum mengubah kode.
- Website tidak menghitung uang. Angka datang dari backend `sejalan-be`, atau dari data contoh di `src/data/`.
- Uang berupa bilangan bulat rupiah. Website hanya memformatnya.
- Persetujuan berlaku untuk satu versi. Tampilkan ulang status persetujuan setiap versi berubah.
- Batas dana rahasia pihak lain tidak pernah ditampilkan atau disimpan di browser.
- Teks antarmuka memakai bahasa Indonesia yang sederhana.
- Warna hanya dari token di `src/app/globals.css`, untuk mode terang dan gelap.
- Jangan membaca `docs/wawancara/privat/`, dan jangan memasukkan kunci API atau data narasumber ke Git.
- Catat penggunaan AI di `docs/CATATAN-AI.md`.
- Jangan menambahkan AI sebagai co-author atau kontributor di commit maupun pull request.
