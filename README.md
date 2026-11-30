# Ucapan Ulang Tahun untuk Aisyah

Web statis ucapan ulang tahun romantis berbasis **Vite + Three.js + Lenis** dengan palet editorial lembut (*ivory, dusty rose, champagne, & sage*), animasi paralaks, galeri foto kenangan, kue ulang tahun 3D interaktif, dan kotak musik Web Audio API.

## Cara Menggunakan Gambar Custom

1. Masukkan 4 foto kenangan ke folder `public/photos/` dengan nama:
   - `public/photos/foto-1.jpg`
   - `public/photos/foto-2.jpg`
   - `public/photos/foto-3.jpg`
   - `public/photos/foto-4.jpg`
2. Jika menggunakan nama file atau ekstensi lain (`.png` / `.webp`), sesuaikan properti `src` di `src/config.js` bagian `galeriFoto`.
3. Kamu juga bisa mengubah teks ucapan, alasan cinta, dan surat cinta di `src/config.js`.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Web Statis

```bash
npm run build
```

Hasil build tersedia di folder `dist/` dan juga sudah dilengkapi workflow GitHub Pages di `.github/workflows/deploy.yml` (aktifkan **Settings → Pages → Source: GitHub Actions** di repositori GitHub).
