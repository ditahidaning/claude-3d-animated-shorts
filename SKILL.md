---
name: claude-3d-animated-shorts
description: Make vertical (9:16) animated story Shorts with real 3D cartoon characters in three.js, in the style of the RicksClips YouTube channel. White deadpan heads, pear bodies, noodle limbs, lit 3D sets (office, home, rail), a cinematic darker grade, word-by-word captions and the story-first explainer formula. Use when asked for a 3D animated short, a RicksClips-style video, or to extend this engine.
---

# Claude 3D Animated Shorts

The workflow comes from mromidev/claude-animated-shorts (see `upstream-2d/SKILL-2d.md`): topic, then script, then voice, then shot plan, then stills, then renders. Everything here runs in **true 3D**. Characters are rigged models built by `engine/stickrig.js`, not billboards. The look and story formula follow the RicksClips YouTube channel.

## 1. Story (RicksClips formula)
Story-first explainers did 9–33 M views on the channel. Pure question-hook explainers got 0.1–0.3 M.
1. State an odd act as a fact in line 1. Show the consequence in the first 3 s.
2. Give context: why they were there.
3. A doubter mocks it with one funny quoted line.
4. The hero replies, short and stubborn.
5. Early evidence favours the doubters. Time ticks.
6. The disaster or turn hits the doubter.
7. The science in one line with a real number, then one everyday analogy.
8. Cut the last line mid-sentence ("… then…") so it loops back into line 1.

Target 35–45 s, about 4 words per second. Skits can be 10 s: setup, mistake, reaction.

## 2. Characters (`engine/stickrig.js`, options on `SR.build({...})`)
These values were approved line by line against reference frames.
- **Head:** `headCol '#ffffff'`, `flatHead: true` (flat fill, a soft cel shadow, no gloss), `headShape 'rround'` (round, slightly wide), `headR 0.3`. Every character uses the same head size. Differences come from hats and clothes.
- **Outline:** `inkPx 4.5` is measured in screen pixels on a 1000-px-tall frame, so it looks the same at any zoom. The colour is dark brown `#2a1612`, never pure black. Front details snap onto the body surface so they never float when seen side-on.
- **Face:** small black oval eyes under a heavy flat lid, set close together and high, just under the hat. The mouth is a tiny frown. No nose, no cheeks. All moods are drawn as canvas decals in `FACES`.
- **Body:** `roundBottom: true`, a pear that is wider at the bottom, `bodyW 0.82`. Clothes are flat colours (`flatCloth: true`) with `pattern: [kind, colour2]`. Kinds are stripes, hstripes, pinstripe, plaid, dots, zigzag and vest.
- **Outfits** (as `details`): `hoodie` (hood ring, kangaroo pocket that wraps the belly, drawstrings), `vest` pattern with `tie`, `vestBtn` and `hanky`, `polo` (collar, placket, logo, short sleeves), plus `buttons`, `belt`, `collar`, `tie`, `bow`.
- **Limbs:** `noodle: true` makes each arm and leg one smooth curved tube through the joints. Use `limbK 0.6` (thin), dark `#3a2418` arms, `#2b2230` legs, and `mitten: true` for white mittens with a thumb and outline. Shoes are small and dark.
- **Hats:** `cap` (`capBack` wears it backwards, brim hidden), `nonla` (rides high so the head never pokes through), `boonie`, `beret`, `pith`.
- **Selectable pieces** (mix and recolour freely, each is one option on `SR.build({...})`): `hijab: true | colour` (shell + face frame + shoulder drape), `skirt: true | colour` (long skirt to above the ankles; standing/idle/small steps — a wide stride pokes through), `book: true | coverColour` with `bookHand: 'Left' | 'Right'` (rigid on the hand bone, exposed as `c.book` so a shot can re-aim the cover), and `pattern: ['batik', colour2]` (kawung-style petal motif on the blouse colour).
- **Profession presets** (`SR.PRESETS.*`, ciri pakaian umum profesi yang sering jadi konten — bukan wajah orang asli): `dokter` (jas putih, stetoskop, palang merah, kacamata, sanggul), `polisi` (seragam cokelat, topi pet + lencana, pentungan), `petani` (caping, kemeja kotak, handuk bahu, cangkul), `nelayan` (topi bucket, kaos garis, jaring + ikan), `koki` (topi koki, syal leher, celemek, sendok sayur), `ojol` (helm + jaket hijau strip reflektif, box belakang, HP), `satpam` (seragam navy, topi pet, senter), `pemadam` (helm merah, strip reflektif kuning, gulungan selang), `tentara` (loreng `pattern:['camo', c2]`, helm M1, ransel, senapan), `tukangBakso` (topi terbalik, celemek, handuk bahu, mangkok bakso). Potongan barunya, semua bisa dicampur/diwarnai ulang: `hair:'short'|'bun'` + `hairCol`; `hat:'chef'|'helmet'|'fireHelmet'|'police'` + `hatCol`; details `apron` (`apronCol`), `reflective` (`reflectCol`), `badge`, `cross`, `epaulettes`, `neckerchief`, `towel`, `stethoscope`; `backBox: colour` (box/ransel di punggung); `prop:'baton'|'hoe'|'net'|'ladle'|'phone'|'flashlight'|'hose'|'rifle'|'bowl'` + `propHand` (kaku di tulang tangan, diekspos sebagai `c.prop`). Contoh: `SR.build({ ...SR.PRESETS.ojol, jacket:'#f2b705', hatCol:'#f2b705', backBox:'#f2b705' }, pos, ry)`. Preview grup berlabel: `engine/profesi.html`, render `node engine/shoot-profesi.cjs out.png` (2400×1150).
- **Family/neighbourhood presets** (`SR.PRESETS.*`): `ayah` (kemeja kotak, kacamata, HP), `ibu` (hijab marun, daster polkadot, tas belanja), `kakek` (peci hitam, jenggot putih, sarung kotak, tongkat), `nenek` (kerudung krem, kebaya batik, tongkat), `anakLaki` (topi terbalik, kaos garis, ransel, bola, `scale 0.68`), `anakPerempuan` (kuncir dua, gaun pink pendek, `scale 0.68`), `bayi` (jambul, baju kodok, dot, `scale 0.45`), `tetanggaLaki` (kaos zigzag, topi terbalik, sarung), `tetanggaPerempuan` (daster oranye, rambut panjang, tas belanja), `pakRT` (batik, peci, papan klip), `ibuWarung` (hijab kuning, celemek, sendok sayur), `ustaz` (peci putih, baju koko, sarung kotak, kitab). Potongan barunya: `hat:'peci'`; `hair:'long'|'pigtails'|'tuft'`; sarung = `skirt` + `skirtPattern:['plaid', c2]`, rok pendek `skirtLen:0.55`; `scale` mengecilkan seluruh karakter (anak/bayi); `prop:'cane'|'bag'|'clipboard'|'ball'|'bottle'`. Contoh: `SR.build({ ...SR.PRESETS.ibu, hijab:'#2e7d5b' }, pos, ry)`. Preview grup berlabel 2 baris: `engine/keluarga.html`, render `node engine/shoot-keluarga.cjs out.png` (2400x1320).
- **Preset `SR.PRESETS.buGuru`:** a hijab-wearing teacher — black hijab, brown batik blouse, black long skirt, teal book in the left hand. Recolour by overriding pieces: `SR.build({ ...SR.PRESETS.buGuru, hijab: '#6e2434', jacket: '#1f5f5b', skirt: '#232c4a', book: '#d99a26' }, pos, ry)`. Preview stills: `engine/bu-guru.html` (add `?variants=1` for three colourways), rendered with `node engine/shoot-bu-guru.cjs out.png [variants]`.

Review the cast on `viewer.html` before any render. You can orbit, zoom, change mood and pose, and send OK/fix notes.

## 3. Sets and look
- **Office or home** (`?viewer=1[&set=home]`): walls, floor, windows with sun shafts and a floor patch, a ceiling and lights. Furniture comes from Kenney and KayKit (CC0) through `put(kit, name, x, z, ry, {k, y})`. One scale per kit keeps proportions. Props use real PBR materials with no ink, so the world reads as lit 3D and only the people are flat.
- **Lighting** was measured against 12 reference Shorts (average luma about 112 of 255):
  - exposure 0.42, saturation 1.2, contrast 1.22, warm 0.07, vignette 0.55;
  - warm sun `#ffd29a` through the windows, cool blue hemisphere fill;
  - `RoomEnvironment` at 0.55, n8ao ambient occlusion.
  - Use `&light=bright` for the old bright look.
- **Outdoor rail world** (`world.js`): track, telegraph poles, a day or dusk sky, a train. `?chase=1` adds a desert recolour, mesas, saguaros, a steam train and galloping horses (test only).
- **Avoid:** fast physical action such as riding, fighting, precise hand grips, or animals as leads. Keep it to 2–4 people in one place, around one object or phenomenon.

## 4. Shots
Write each shot as `shot(t0, (t) => { …pose people…; look(camPos, target, fov); })`.
- Every shot moves a little: push in, pan or rise.
- Use 2–3.5 s shots. Over-the-shoulder inserts carry screen content (canvas textures).
- Coworkers react with `face(c, 'wide')`, a head turn (`yawTo`) and "!" bubbles.
- People stand at standing desks: chairs are hidden in skits.
- Long pieces such as a tie lean with the belly.

### Director's shot plan (used in the skit)
Never keep one framing for long. Every shot gets a size, an angle and a motivated move:
1. **Establish:** crane down from a high corner, 24–28 mm. Show where everyone sits.
2. **Hero:** low angle, 38 mm, slow push-in, shallow DOF.
3. **OTS insert:** shoulder in the foreground, the screen sharp, the cursor creeping.
4. **ECU + snap-zoom** on the action (mitten clicks the mouse).
5. **Whip pan** between reactions: hold, a 0.28 s whip with a slight roll, hold.
6. **Dolly-zoom** (vertigo) with a dutch tilt on the "oh no". The camera pulls back while the fov narrows so the face stays the same size.

Set DOF per shot with `post.bokeh.uniforms.focus/aperture`. Check stills at the start, middle and end of each move.

## 5. Voice, captions, render
```bash
cd <work>; node tools/tts.mjs                # ElevenLabs: voice_raw.mp3 + timing_raw.json (ELEVENLABS_API_KEY)
python3 tools/fit.py --target 40             # tempo ≤ ×1.3 + pause before the end line (long videos)
CAP_Y=0.8 python3 tools/captions.py          # word-by-word captions → cap/overlay.mov (move them off screen UI)
XQ="&viewer=1&skit=1" node engine/render.cjs out/video.mp4 1080 1920 30
ffmpeg -i out/video.mp4 -i cap/overlay.mov -i voice.wav … overlay + amix + loudnorm -14
```
`render.cjs out.mp4 W H fps t1 t2 …` writes stills only. Look at them before every full render.

## 6. QA checklist
- [ ] Heads are the same size and the outline is visible at the farthest shot.
- [ ] Nothing floats: buttons, ties, pockets and hats seen from the side.
- [ ] No hat clips through a head. Mittens sit on the wrists.
- [ ] Frame luma is about 100–130. The heads are the brightest thing in frame.
- [ ] Captions never cover screen UI or faces.
- [ ] Every voice line has a matching action on screen.

### Kampung environment (`engine/kampung.js`)
`buildKampung(scene)` builds a reusable Indonesian village set and returns `{ update(t), sun, palms, trees }`; `update(t)` is deterministic (same t, same frame), so call it per rendered frame. Pieces: coconut palms (`palm(x,z,h,lean,phase)`), shade trees (`shadeTree`), flowering bushes (`bush`), rocks (`rock`), sand patches (`sandPatch`), a curving dirt road (`dirtRoad`, centre line `roadX(z)`), an irrigation ditch with flowing sun-glittered water and a plank bridge (`parit`), 5,400 wind-swayed instanced grass blades (shader bend, taller reeds by the water), falling leaves, drifting warm clouds, morning mist veils, layered hazy hills, a sunset gradient sky with sun disc/halo (`sunsetSky`) and a low warm sun with soft PCF shadows + cool fill (`sunsetLights`). Palm crowns and canopies sway in the breeze. Individual builders are exported for placing single pieces in other sets. Preview: `engine/kampung.html` (ayah + anak for scale, `window.seek(t)`), render `node engine/shoot-kampung.cjs out.png [clip.mp4]` (1920x1080 still; optional 5 s 720x1280 vertical clip).

### Village buildings (`engine/bangunan.js`)
`buildBangunan(scene)` arranges nine Indonesian village buildings as a cluster and returns `{ update(t), pieces }`; `update(t)` is deterministic (doors sway, laundry flaps, well bucket bobs, chickens peck, lamps flicker). Individual builders return a Group at the origin facing +z, place/rotate/scale freely: `rumahPanggung` (stilt house: plank walls, zinc gable roof, porch, stairs, lit windows, firewood underneath), `rumahTembok` (plaster walls, clay-tile roof, terrace, potted plants), `pondokBambu` (bamboo posts, woven anyaman walls, thatch roof, bench + kettle), `warung` (counter, striped awning, WARUNG sign, shelves of jars/packets, hanging snack strips, crates, bulb), `musholla` (two-tier tumpang roof, gold crescent, arched door/windows, bedug drum), `pagarBambu({len,h})` (fence run along x), `sumur` (stone well, thatch cap, crank, rope + bucket), `jemuran` (two sagging lines, pegged shirts/cloths), `kandangAyam` (raised coop, wire-mesh front, cleated ramp, perch, nesting box, pecking chickens). All surfaces are procedural canvas textures (planks, thatch, corrugated zinc, tiles, plaster, woven bamboo). Preview: `engine/bangunan.html` (labelled, cast for scale, `?labels=0` hides labels, `window.seek(t)`), render `node engine/shoot-bangunan.cjs out.png [clip.mp4]` (2400x1350 still; optional 5 s 720x1280 vertical clip).

### Cerita contoh: "Kenapa Ayah Selalu Berhenti di Parit Ini?" (`engine/cerita-parit.html`)
Short vertikal ±58 dtk dari aset kampung: preset `ayah`/`anakLaki`/`ibuWarung`, `buildKampung` senja + parit, `rumahPanggung` + `warung` dari `bangunan.js`, subtitle kata per kata (kata aktif kuning, chunk 4 kata, timeline tertanam) dan lip-sync: `lipSync:true` + wajah tanpa mulut statis memberi mulut dinamis `c.setMouth(open, wide, smile)`; pembicara (anak narator, ibu warung baris 5-7, ayah diam senyum) membuka mulut per suku kata mengikuti timeline kata, bentuk mengikuti vokal (a lebar, i pipih lebar, o/u bulat, m/b/p bibir rapat), yang tidak bicara mulutnya tertutup. Naskah + daftar adegan: `engine/cerita-parit-naskah.md`. Render: `node engine/shoot-cerita-parit.cjs stills <dir> <t...>` / `render out.mp4 20` (720x1280; `RW`/`RH` resolusi render, `F0`/`F1`/`FRAMEDIR` rentang frame).

### Cerita contoh: "Lampu Seberang Parit" (`engine/cerita-lampu.html`)
Short vertikal ±59 dtk malam hari dari aset kampung: preset `anakLaki`/`tetanggaLaki` (skala anak)/`ayah`/`nenek`, `buildKampung` dimatikan jadi malam (kubah langit malam berbintang + bulan di atas dome senja, matahari diredupkan jadi cahaya bulan, fog biru gelap, kunang-kunang) lalu memudar ke fajar di penutup, `rumahTembok` + `rumahPanggung` seberang parit. Lampu jendela Nek berkedip 3x (jendela + lampu teras bawaan `rumahPanggung` ikut diskala dari kedipan yang sama, jadi momen "gelap" benar-benar padam), Damar membalas senter. Audio asli 13 file per baris + backsound, subtitle kata per kata dan lip-sync per suku kata seperti cerita parit (pembicara per baris dari timeline). Naskah + adegan: `engine/cerita-lampu-naskah.md`. Render: `node engine/shoot-cerita-lampu.cjs stills <dir> <t...>` / `render out.mp4 20`.
