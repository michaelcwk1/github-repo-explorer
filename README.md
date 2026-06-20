# GitHub Repositories Explorer

Project ini dibuat buat tes rekrutmen IT Developer di Maspion. Intinya: cari user GitHub, terus lihat repo publiknya.

## Tentang aplikasi ini

Ketik username di kolom pencarian, nanti muncul maksimal 5 user GitHub yang namanya mirip dengan yang diketik. Klik salah satu user, accordion-nya kebuka dan nampilin semua repo publik miliknya — judul, deskripsi, bahasa pemrograman, sama jumlah star. Nggak ada batas jumlah repo yang ditampilkan; semua di-load lewat pagination, jadi bukan cuma 30 repo pertama doang kalau usernya punya banyak repo.

Demo: https://<username-kamu>.github.io/github-repositories-explorer/ (sesuaikan link-nya setelah deploy sendiri, lihat bagian Deploy di bawah)

## Stack yang dipakai

- React 19 + TypeScript, pakai Vite buat setup & build
- Tailwind CSS v4 buat styling
- GitHub REST API (search users + list repos) — nggak pakai token/autentikasi, jadi rawan kena rate limit kalau dipakai terus-terusan (lihat catatan di bawah)

## Cara jalanin di lokal

Butuh Node.js (versi 18 ke atas) dan npm.

```
npm install
npm run dev
```

Buka di browser: http://localhost:5173

Build production:
```
npm run build
npm run preview
```

## Struktur folder

Logic API, state management, dan komponen sengaja dipisah biar gampang ditelusuri:

```
src/
├── api/
│   ├── github.ts          # searchUsers() & getAllUserRepos()
│   └── githubApiError.ts  # error custom (rate-limited / not-found / network)
├── components/
│   ├── SearchBar.tsx
│   ├── UserAccordionItem.tsx
│   ├── RepoCard.tsx
│   ├── StatusMessage.tsx
│   └── Spinner.tsx
├── hooks/
│   └── useGithubExplorer.ts   #semua state management pencarian & accordion ada di sini
├── types/
│   └── github.ts
├── App.tsx
└── main.tsx
```

## Beberapa keputusan yang aku ambil

- Search baru jalan kalau tombol Search diklik atau tekan Enter, bukan auto-search tiap ketik huruf. GitHub API tanpa token limitnya ketat (60 request/jam, khusus search cuma 10/menit), jadi kalau auto-search bisa cepat habis jatahnya.
- Repo sebuah user baru di-fetch pas accordion-nya dibuka pertama kali, nggak langsung semua di-load di awal — biar hemat request.
- Tiap user di hasil pencarian punya status loading/error/success masing-masing. Jadi kalau salah satu gagal ambil repo-nya, user lain di list tetap bisa dibuka normal, nggak ikut error semua.
- Ada token/penanda di tiap request repo biar kalau user buka-tutup-buka accordion dengan cepat, response yang "telat" nggak nimpa state yang udah lebih baru.

## Penanganan error

- User nggak ketemu → pesan jelas + tombol coba lagi
- Rate limit GitHub kelewat (403) → pesan khusus, dikasih estimasi kapan bisa coba lagi, bukan error generik
- Koneksi/jaringan gagal → pesan beda lagi, supaya jelas masalahnya di mana
- Kolom pencarian kosong → divalidasi dulu sebelum kirim request

## Soal rate limit GitHub API

Karena API call-nya nggak pakai token, batasnya ngikutin limit publik GitHub: sekitar 60 request/jam buat REST API umum dan 10 request/menit khusus endpoint search, per IP. Kalau pas testing tiba-tiba muncul pesan rate limit, itu beneran dari GitHub-nya, bukan bug — sudah ditangani supaya nggak crash, cuma nampilin pesan dan tombol coba lagi. Kalau mau limit yang lebih longgar, bisa pakai personal access token, tapi sengaja nggak aku pasang di sini karena nggak ada cara aman nyimpen token di kode frontend tanpa backend.

## Deploy ke GitHub Pages

Udah disiapin GitHub Actions workflow (`.github/workflows/deploy.yml`) yang otomatis build & deploy tiap kali push ke branch `main`. Tinggal:

1. Push project ke GitHub
2. Buka Settings → Pages di repo, set Source ke "GitHub Actions"
3. Tunggu workflow-nya selesai jalan di tab Actions

Satu hal yang perlu diingat: di `vite.config.ts` ada setting `base` yang nilainya harus persis sama dengan nama repo GitHub. Kalau kamu kasih nama repo beda dari `github-repositories-explorer`, ubah dulu nilai itu sebelum build/deploy, kalau enggak nanti asetnya nggak ke-load pas dibuka.

Mau deploy manual tanpa Actions juga bisa, pakai `gh-pages` yang udah ada di devDependencies:
```
npm run deploy
```

## Yang masih bisa dikembangin lagi

- Pakai personal access token biar limit request-nya lebih longgar
- Infinite scroll buat list repo kalau jumlahnya sangat banyak
- Dark mode
 
