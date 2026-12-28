# Lampu Seberang Parit

Cerita pendek vertikal 9:16 (±59 detik) dari aset yang sudah ada di repo ini:
preset `anakLaki` (Damar), `tetanggaLaki` skala anak (Teman), `ayah`,
`nenek` (Nek Timah), lingkungan `kampung.js` yang dimatikan jadi malam
(kubah langit malam + bintang + bulan, cahaya bulan, kunang-kunang, parit),
bangunan `rumahTembok` (rumah Damar) + `rumahPanggung` (rumah Nek Timah di
seberang parit) + `pagarBambu` dari `bangunan.js`. Lampu jendela Nek berkedip
tiga kali dan Damar membalas dengan senter; malam itu cuma dua kali, lalu
satu, lalu gelap (jendela + lampu teras bawaan rumah ikut padam). Penutup
fajar: langit malam memudar ke senja hangat dan Damar + Ayah menyeberang
jembatan papan di siang hari. Subtitle kata per kata (kata aktif kuning)
mengikuti audio asli 13 file (Damar Puck, Teman Fenrir, Ayah Orus,
Nek Timah Gacrux) + backsound piano pelan. Lip-sync: mulut pembicara
buka-tutup per suku kata mengikuti timeline kata (bentuk per vokal), yang
tidak bicara mulutnya tertutup.

Render: `node engine/shoot-cerita-lampu.cjs stills <dir> <t...>` untuk cek
framing, `node engine/shoot-cerita-lampu.cjs render out.mp4 20` untuk video
(720×1280; `RW`/`RH` menurunkan resolusi render, `F0`/`F1`/`FRAMEDIR`
merender rentang frame saja). Halaman adegannya `engine/cerita-lampu.html`
(`window.seek(t)` deterministik, timeline subtitle tertanam di file).

## Naskah

1. Damar: "Tiap jam sembilan, rumah kosong di seberang parit menyalakan lampu tiga kali."
2. Damar: "Cuma aku yang berani membalas."
3. Damar: "Awalnya cuma iseng. Lama-lama, itu permainan rahasiaku."
4. Teman: "Itu hantu, Mar! Nek Timah kan sudah dibawa anaknya ke kota."
5. Damar: "Aku tidak membantah. Hantu pun boleh punya teman."
6. Damar: "Malam itu, lampunya cuma menyala dua kali. Lalu satu. Lalu gelap."
7. Damar: "Ayah! Lampunya tidak dibalas!"
8. Ayah: "Lampu apa, Mar?"
9. Damar: "Untuk pertama kalinya, aku menyeberang."
10. Ayah: "Nek! Nek Timah!"
11. Nek Timah: "Tiga kali itu artinya... aku masih hidup."
12. Nek Timah: "Dulu suamiku yang membalas. Kukira dia datang lagi."
13. Damar: "Sekarang tiap jam sembilan, aku tidak cuma membalas. Siangnya, aku dan Ayah menyeberang."

## Adegan

- Pembuka lebar malam: Damar di jalan tanah, parit di tengah, rumah Nek di
  seberang; lampu berkedip 3x, Damar membalas senter 3x.
- Teman menakut-nakuti di samping Damar, lampu redup bergetar.
- Kamera mendorong ke rumah Nek: lampu 2x, 1x redup, gelap.
- Damar berlari memanggil Ayah di depan rumahnya.
- Menyeberang jembatan papan dengan senter, Ayah memanggil Nek di teras.
- Nek Timah muncul, menjelaskan arti tiga kedipan.
- Fajar: menyeberang lagi berdua di terang pagi, kamera menarik mundur.
