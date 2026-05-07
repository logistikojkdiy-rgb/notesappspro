# Catatan Perbaikan Mode Gelap/Terang

Masalah sebelumnya kemungkinan karena:
1. Theme hanya mengubah class `dark` pada `documentElement`, sementara beberapa komponen hasil pack tambahan tidak mengikuti selector dark.
2. Ada lebih dari satu fungsi `toggleModeGelap()` akibat script dipisah dan override pack.
3. Beberapa menu bootstrap baru menggunakan class custom seperti `v72-menu-card` yang belum memiliki styling dark lengkap.

Solusi V7.6:
- Override final `toggleModeGelap()` dan `terapkanModeGelap()` setelah semua script utama dimuat.
- Simpan theme ke `notes_theme` dan tetap kompatibel dengan `notes_dark`.
- CSS fix loaded paling akhir.
