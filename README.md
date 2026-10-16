# Magic Portfolio

Portofolio pribadi berbasis Next.js untuk menampilkan profil, proyek, tulisan,
dan galeri. Versi di repositori ini adalah kustomisasi dari template
[Magic Portfolio](https://github.com/once-ui-system/magic-portfolio) milik
[Once UI System](https://once-ui.com), dengan tambahan halaman admin, editor
konten WYSIWYG, penyimpanan lokal berbasis JSON, dan integrasi Supabase.

## Isi proyek

- Halaman publik: `/`, `/about`, `/project`, `/blog`, dan `/gallery`.
- Admin: login di `/admin/login`, panel pengelolaan di `/admin`
  (dashboard, blog, proyek, galeri, about, sosial media, media, settings).
- Konten blog dan proyek dikelola lewat editor admin dan disimpan sebagai HTML.
- Profil, pengalaman, keahlian, sosial media, dan galeri dapat diedit melalui
  panel admin.
- Tema, bahasa, metadata SEO, Open Graph, RSS, sitemap, dan proteksi admin
  sudah disiapkan oleh aplikasi.
- Proteksi admin memakai cookie sesi yang ditandatangani (`src/proxy.ts`),
  sehingga seluruh route `/admin` dan `/api/admin/*` ditolak tanpa sesi valid.

## Menjalankan secara lokal

Persyaratan:

- Node.js 20.9 atau lebih baru (wajib untuk Next.js 16)
- npm

```bash
npm install
copy .env.example .env
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Perintah `copy` berlaku di
Windows. Di macOS atau Linux, gunakan `cp .env.example .env`.

Perintah lain yang tersedia:

```bash
npm run typecheck   # type-check TypeScript tanpa menghasilkan file
npm run lint        # lint ESLint
npm run build       # build produksi
npm run start       # jalankan hasil build
npm run biome-write # format seluruh file dengan Biome
```

## Environment variables

Salin `.env.example` ke `.env`, lalu sesuaikan nilainya:

| Variabel | Wajib | Kegunaan |
| --- | --- | --- |
| `PAGE_ACCESS_PASSWORD` | Ya untuk admin | Sandi `/admin/login` dan kunci penandatanganan cookie sesi admin (berlaku 7 hari). |
| `NEXT_PUBLIC_BASE_URL` | Disarankan | URL publik untuk metadata, sitemap, RSS, dan Open Graph. |
| `SUPABASE_URL` | Opsional | Mengaktifkan penyimpanan Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Opsional | Kunci server untuk mengakses Supabase. Hanya dibaca di server; jangan commit ke Git (sudah masuk `.gitignore`). |
| `BLOB_READ_WRITE_TOKEN` | Opsional | Mengaktifkan Vercel Blob sebagai penyimpanan media. |

Jika dua variabel Supabase tidak diisi, aplikasi memakai penyimpanan lokal:

- Pengaturan: `.magic-portfolio-settings.json`
- Blog dan proyek yang dikelola admin: `.magic-portfolio-posts.json`
- Media lokal: `public/uploads/`

File JSON tersebut memiliki file cadangan `.bak` saat disimpan melalui panel
admin. Kedua file JSON, `.env`, dan `public/uploads/` tidak ikut ter-commit ke
Git. Untuk menggunakan Supabase, jalankan
[`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql)
pada project Supabase terlebih dahulu.

Penyimpanan media diprioritaskan sebagai berikut: Vercel Blob (jika
`BLOB_READ_WRITE_TOKEN` diisi) → Supabase Storage → folder lokal
`public/uploads/`. Upload maksimal 100 MB per file.

## Deployment (Vercel)

1. Import repositori ini ke Vercel (framework preset: Next.js).
2. Set seluruh environment variables dari tabel di atas pada project
   Settings → Environment Variables.
3. Jalankan `supabase/migrations/0001_init.sql` pada project Supabase yang
   sama, atau isi Supabase secara lengkap agar konten tidak hilang antar deploy.
4. Jangan andalkan `public/uploads/` di produksi, karena filesystem serverless
   bersifat sementara. Gunakan Vercel Blob atau Supabase Storage.

## Sumber dan kredit

Proyek ini berasal dari template open-source
[Magic Portfolio](https://github.com/once-ui-system/magic-portfolio) milik
[Once UI System](https://once-ui.com). Kode dan pola dasar aplikasi, integrasi
Once UI, serta dokumentasi awal tetap mengikuti proyek upstream tersebut.

Kredit upstream:

- Magic Portfolio: [once-ui-system/magic-portfolio](https://github.com/once-ui-system/magic-portfolio)
- Once UI: [once-ui.com](https://once-ui.com)
- Next.js: [nextjs.org](https://nextjs.org)
- Dokumentasi Magic Portfolio:
  [docs.once-ui.com/docs/magic-portfolio/quick-start](https://docs.once-ui.com/docs/magic-portfolio/quick-start)
- Demo upstream: [demo.magic-portfolio.com](https://demo.magic-portfolio.com)

Kustomisasi pada repositori ini mencakup identitas konten, terjemahan, rute
`/project`, panel admin, fallback penyimpanan lokal, integrasi Supabase, dan
aset di `public/uploads/`.

Atribusi di footer situs
(`src/components/Footer.tsx`, link "Once UI") **wajib dipertahankan** sesuai
ketentuan lisensi template, kecuali Anda memiliki Once UI Pro license.

## Lisensi

Magic Portfolio didistribusikan dengan lisensi
[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Atribusi
wajib dicantumkan dan penggunaan komersial tidak diizinkan berdasarkan lisensi
tersebut. Lihat [`LICENSE`](./LICENSE).
