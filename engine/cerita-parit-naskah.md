# Kenapa Ayah Selalu Berhenti di Parit Ini?

Cerita pendek vertikal 9:16 (±58 detik) dari aset yang sudah ada di repo ini:
preset `ayah`, `anakLaki`, `ibuWarung`, lingkungan `kampung.js` (senja, parit,
jalan tanah, kelapa, rumput bergoyang), bangunan `rumahPanggung` + `warung`
dari `bangunan.js`. Subtitle kata per kata (kata aktif kuning) mengikuti narasi. Lip-sync: mulut pembicara buka-tutup per suku kata mengikuti timeline kata (bentuk per vokal), yang tidak bicara mulutnya tertutup — anak narator utama, Ibu Warung bicara baris 5–7, Ayah diam cuma senyum.

Render: `node engine/shoot-cerita-parit.cjs stills <dir> <t...>` untuk cek
framing, `node engine/shoot-cerita-parit.cjs render out.mp4 20` untuk video
(720×1280; `RW`/`RH` menurunkan resolusi render, `F0`/`F1`/`FRAMEDIR`
merender rentang frame saja). Halaman adegannya `engine/cerita-parit.html`
(`window.seek(t)` deterministik, timeline subtitle tertanam di file).

## Naskah narasi

1. Setiap pulang, ayah selalu berhenti di parit ini. Selalu.
2. Padahal rumah kami tinggal sepuluh langkah lagi.
3. Aku tanya, Yah, lihat apa sih? Ayah cuma senyum.
4. Tangannya menunjuk air yang berkilau kena matahari sore.
5. Kata Ibu Warung, dulu ayah kecil sering main perahu kertas di sini.
6. Setiap sore, sebelum azan, mereka balapan perahu sampai jembatan papan itu.
7. Air paritnya jernih, ikannya kecil-kecil, katanya.
8. Sekarang paritnya masih sama, tapi ayah sudah jadi ayah.
9. Ternyata orang dewasa juga punya tempat pulang yang kecil.
10. Sebentar saja. Lima menit. Lalu jalan lagi seperti biasa.
11. Bukan rumahnya. Tapi ingatannya.
12. Besok kalau lewat sini lagi, aku yang akan berhenti duluan.
13. Karena sekarang, ini juga paritku.

## Adegan

- 0–9 dtk: establish kampung senja, ayah + anak jalan pulang di jalan tanah.
- 9–18 dtk: berhenti di tepi parit, close air berkilau kena matahari.
- 18–29 dtk: ibu warung bercerita di depan warung.
- 29–38 dtk: rumah panggung + warung, paritnya masih sama.
- 38–50 dtk: berdua menatap parit/senja.
- 50–58 dtk: anak melangkah ke jembatan papan, kamera pull-back penutup.
