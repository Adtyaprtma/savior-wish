# Genshin Impact Wish Simulator — versi HTML + CSS + JavaScript murni

Hasil konversi dari proyek SvelteKit (`Genshin-Impact-Wish-Simulator-master`) menjadi situs statis
tanpa framework, tanpa Node.js, tanpa proses build.

## Cara menjalankan
Buka `index.html` langsung di browser (klik dua kali). Tidak perlu server.
Untuk hosting, cukup unggah seluruh folder ini ke hosting statis apa pun (GitHub Pages, Netlify, dsb).

## Struktur
```
index.html          halaman utama
css/style.css       seluruh gaya
js/data/data.js     data karakter, senjata, banner semua patch (digabung dari JSON asli)
js/core.js          penyimpanan (localStorage) + mesin gacha (pity, 50/50, Capturing Radiance, Epitomized Path, Chronicled)
js/i18n.js          teks UI (Indonesia/Inggris) + nama item
js/ui.js            render banner, animasi wish, modal (detail, toko, riwayat, inventaris, pengaturan)
assets/             gambar, video, suara, font (disalin dari proyek asli)
```

## Fitur yang dipertahankan
- Banner: Pemula, Event Karakter (1-2 banner), Event Senjata, Chronicled, Standar — untuk patch 1.0 s/d 6.6
- Pity ★5 / ★4, soft & hard pity, jaminan 50/50, Capturing Radiance (v5.0+)
- Epitomized Path (senjata) dan Chronicled Path dengan Fate Point
- Animasi video wish, reveal item satu per satu, daftar hasil, suara
- Konstelasi / refinement, Stardust & Starglitter
- Toko: tukar Primogem/Starglitter/Stardust jadi Fate, konversi Genesis → Primogem
- Riwayat wish, inventaris, editor peluang, mode fate tak terbatas, ekspor/impor cadangan JSON

## Tidak dibawa (butuh server/akun pihak ketiga atau di luar inti simulator)
Chat (Firebase), sinkronisasi Google Drive/File System, editor banner kustom, outfit, Welkin,
iklan/donasi, PWA/service worker, 8 bahasa lain (diganti Indonesia + Inggris).

Proyek penggemar. Tidak berafiliasi dengan HoYoverse. Seluruh aset milik HoYoverse.
