# NOTES Frontend V7.6 Theme Fixed Full Features

Versi ini memperbaiki masalah mode gelap/terang.

## Perbaikan utama
- `assets/js/integration/theme-fix.js` mengontrol theme secara konsisten.
- `assets/css/00-theme-fix.css` memperbaiki komponen yang sebelumnya tetap terang saat dark mode.
- Mendukung key lama `notes_dark` dan key baru `notes_theme`.
- Menambahkan class `dark` ke `<html>` dan `<body>`.
- Sinkron antar tab lewat event storage.

## Cara pakai
Upload seluruh isi folder ke GitHub Pages. Jika ingin konek backend, edit `assets/js/config.js`.
