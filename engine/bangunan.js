// bangunan.js — reusable Indonesian village buildings for story Shorts.
// Builders (each returns a Group at the origin, front facing +z, so a shot can
// place/rotate/scale it freely): rumahPanggung (stilt house, plank walls, zinc
// roof, porch + stairs), rumahTembok (plaster house, tile roof, terrace),
// pondokBambu (bamboo hut, woven walls, thatch roof), warung (kiosk with
// counter, striped awning, stocked shelves, hanging lamp, WARUNG sign),
// musholla (tiered roof + crescent, arched openings, bedug drum), pagarBambu
// (bamboo fence run), sumur (stone well with roof, rope + bucket), jemuran
// (clothesline with swaying laundry), kandangAyam (raised chicken coop with
// wire front, ramp and pecking chickens). buildBangunan(scene) arranges all
// nine as a village cluster and returns { update(t), pieces } — update(t) is
// deterministic (same t, same frame): doors sway, laundry flaps, the well
// bucket bobs, chickens peck, the warung lamp flickers gently.
// Everything is procedural (canvas textures, no external assets) and pairs
// with kampung.js sunset sky/lights/ground.
import * as THREE from 'three';

let _sd = 11; const R = () => (_sd = (_sd * 9301 + 49297) % 233280) / 233280;
const rr = (a, b) => a + R() * (b - a);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.rough ?? 0.95, metalness: o.metal ?? 0, flatShading: !!o.flat, side: o.side || THREE.FrontSide, transparent: !!o.transparent, opacity: o.opacity ?? 1, map: o.map || null, emissive: o.emissive || '#000000', emissiveIntensity: o.ei ?? 1 });
function mesh(g, m, cast = true, recv = true) { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = recv; return x; }
function box(w, h, d, m, x = 0, y = 0, z = 0) { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; }
function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 10) { const c = mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y, z); return c; }
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const grain = (g, w, h, cols, n, horiz = false) => { for (let i = 0; i < n; i++) { g.strokeStyle = cols[i % cols.length]; g.lineWidth = 1 + R() * 1.6; g.globalAlpha = 0.25 + R() * 0.4; g.beginPath(); if (horiz) { const y = R() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rr(-3, 3), w * 0.7, y + rr(-3, 3), w, y); } else { const x = R() * w; g.moveTo(x, 0); g.bezierCurveTo(x + rr(-3, 3), h * 0.3, x + rr(-3, 3), h * 0.7, x, h); } g.stroke(); } g.globalAlpha = 1; };

// ---------- procedural surface textures ----------
const texPlankV = (base, dark, light) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const pw = w / 6;
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? light : base; g.globalAlpha = 0.55; g.fillRect(i * pw, 0, pw, h); g.globalAlpha = 1; g.fillStyle = dark; g.fillRect(i * pw - 1.5, 0, 3, h); }
  grain(g, w, h, [dark, light], 90);
}, 2, 1);
const texPlankH = (base, dark, light) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const ph = h / 7;
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? light : base; g.globalAlpha = 0.5; g.fillRect(0, i * ph, w, ph); g.globalAlpha = 1; g.fillStyle = dark; g.fillRect(0, i * ph - 1.5, w, 3); }
  grain(g, w, h, [dark, light], 80, true);
}, 2, 1);
const texThatch = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#8a6f3c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.strokeStyle = ['#77592c', '#a07f45', '#b89458', '#66491f'][i % 4]; g.lineWidth = 1.6; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-4, 4), y + rr(18, 42)); g.stroke(); }
  for (let y = 0; y < h; y += 42) { g.fillStyle = 'rgba(70,48,18,0.45)'; g.fillRect(0, y, w, 5); }   // layered rows
}, 3, 2);
const texZinc = (base = '#9aa4a8') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(0,0,0,0.34)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.30)'); gr.addColorStop(1, 'rgba(0,0,0,0.34)'); g.fillStyle = gr; g.fillRect(x, 0, 32, h); }
  for (let i = 0; i < 260; i++) { g.fillStyle = i % 3 ? 'rgba(140,90,50,0.20)' : 'rgba(90,70,50,0.22)'; g.beginPath(); g.ellipse(R() * w, R() * h, rr(2, 9), rr(1, 5), 0, 0, 7); g.fill(); }  // rust freckles
}, 4, 2);
const texTiles = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#9c4a30'; g.fillRect(0, 0, w, h);
  const tw = 32, th = 36;
  for (let row = 0; row < h / th + 1; row++) for (let col = -1; col < w / tw + 1; col++) {
    const x = col * tw + (row % 2 ? tw / 2 : 0), y = row * th;
    const gr = g.createLinearGradient(x, y, x + tw, y); gr.addColorStop(0, '#7e3822'); gr.addColorStop(0.5, '#b85c3a'); gr.addColorStop(1, '#7e3822');
    g.fillStyle = gr; g.beginPath(); g.roundRect(x + 1, y, tw - 2, th + 6, 7); g.fill();
    g.fillStyle = 'rgba(60,25,12,0.5)'; g.fillRect(x, y + th - 3, tw, 4);
  }
}, 4, 3);
const texPlaster = (base) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2400; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.07)'; g.fillRect(R() * w, R() * h, rr(1, 4), rr(1, 4)); }
  for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(120,95,60,0.10)'; g.beginPath(); g.ellipse(R() * w, h - R() * 40, rr(10, 42), rr(4, 14), 0, 0, 7); g.fill(); }  // damp foot stains
}, 2, 1);
const texWoven = () => canvasTex(256, 256, (g, w, h) => {   // anyaman bambu: checker weave
  const s = 32;
  for (let y = 0; y < h / s; y++) for (let x = 0; x < w / s; x++) {
    const over = (x + y) % 2 === 0;
    const gr = over ? g.createLinearGradient(x * s, 0, (x + 1) * s, 0) : g.createLinearGradient(0, y * s, 0, (y + 1) * s);
    gr.addColorStop(0, '#a87f42'); gr.addColorStop(0.5, '#d9b878'); gr.addColorStop(1, '#a87f42');
    g.fillStyle = gr; g.fillRect(x * s, y * s, s, s);
    g.strokeStyle = 'rgba(90,62,24,0.55)'; g.strokeRect(x * s + 0.5, y * s + 0.5, s - 1, s - 1);
  }
}, 3, 2);
const texAwning = (a, b) => canvasTex(256, 128, (g, w, h) => {
  for (let x = 0, i = 0; x < w; x += 32, i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(x, 0, 32, h); }
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(90,70,40,0.08)'; g.fillRect(R() * w, R() * h, 3, 3); }
}, 2, 1);
const texWire = () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(70,72,70,0.95)'; g.lineWidth = 2;
  for (let i = -h; i < w + h; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); }
}, 6, 3);

// shared materials (built once)
let M = null;
function mats() {
  if (M) return M;
  M = {
    plankWarm: std('#ffffff', { map: texPlankV('#9c6b3f', '#6e4826', '#b98a54') }),
    plankPale: std('#ffffff', { map: texPlankH('#c49a62', '#96703e', '#dcbc86') }),
    plankDark: std('#ffffff', { map: texPlankV('#7a5230', '#52341a', '#96683e') }),
    thatch: std('#ffffff', { map: texThatch() }),
    zinc: std('#ffffff', { map: texZinc(), rough: 0.55, metal: 0.35 }),
    zincRed: std('#ffffff', { map: texZinc('#a86a58'), rough: 0.6, metal: 0.3 }),
    tiles: std('#ffffff', { map: texTiles() }),
    plasterCream: std('#ffffff', { map: texPlaster('#f2e3c2') }),
    plasterWhite: std('#ffffff', { map: texPlaster('#f6f1e2') }),
    woven: std('#ffffff', { map: texWoven() }),
    bamboo: std('#c8a860', { flat: true }), bambooDark: std('#a8843f', { flat: true }),
    post: std('#6e4a2c', { flat: true }), beam: std('#7d5734', { flat: true }),
    stone: std('#8d8578', { flat: true }), concrete: std('#b9b2a2'),
    greenTrim: std('#2e7d5b'), tealTrim: std('#1f7a72'), redTrim: std('#b23a2e'),
    glassWarm: std('#ffd9a0', { emissive: '#ffb85e', ei: 1.15, rough: 0.4 }),
    glassCool: std('#9fc4d8', { emissive: '#5e86a0', ei: 0.35, rough: 0.25, metal: 0.2 }),
    dark: std('#3a2a1c'),
  };
  return M;
}

// gable roof: two sloped slabs + triangular gable ends; ridge along z if alongZ
function gableRoof(w, d, h, mat, gableMat, alongZ = false) {
  const g = new THREE.Group();
  const slope = Math.hypot(w / 2, h) + 0.12, ang = Math.atan2(h, w / 2);
  for (const s of [-1, 1]) {
    const slab = box(slope, 0.07, d, mat, s * w / 4, h / 2, 0);
    slab.rotation.z = -s * ang; g.add(slab);
  }
  const shape = new THREE.Shape([new THREE.Vector2(-w / 2 + 0.28, 0), new THREE.Vector2(w / 2 - 0.28, 0), new THREE.Vector2(0, h - 0.04)]);
  for (const s of [-1, 1]) {
    const tri = mesh(new THREE.ShapeGeometry(shape), gableMat);
    tri.position.z = s * (d / 2 - 0.30); if (s < 0) tri.rotation.y = Math.PI; g.add(tri);
  }
  const ridge = cyl(0.055, 0.055, d, mat, 0, h + 0.02, 0, 8); ridge.rotation.x = Math.PI / 2; g.add(ridge);
  if (alongZ) g.rotation.y = Math.PI / 2;
  return g;
}
function pyramidRoof(w, d, h, mat) {
  const cone = mesh(new THREE.ConeGeometry(1, h, 4, 1), mat);
  cone.scale.set(w / Math.SQRT2, 1, d / Math.SQRT2); cone.rotation.y = Math.PI / 4; cone.position.y = h / 2;
  const g = new THREE.Group(); g.add(cone); return g;
}
// framed window with warm/cool glass + mullions, on a wall facing +z
function windowUnit(w, h, trim, glass) {
  const g = new THREE.Group();
  g.add(box(w + 0.12, h + 0.12, 0.07, trim));
  const pane = box(w, h, 0.04, glass, 0, 0, 0.03); pane.castShadow = false; g.add(pane);
  g.add(box(0.045, h, 0.05, trim, 0, 0, 0.055), box(w, 0.045, 0.05, trim, 0, 0, 0.055));
  g.add(box(w + 0.22, 0.07, 0.16, trim, 0, -h / 2 - 0.08, 0.05));   // sill
  return g;
}
// door on a hinge pivot (userData.door animates); returns group, pivot at hinge
function doorUnit(w, h, mat, trim) {
  const pivot = new THREE.Group();
  const leaf = box(w, h, 0.06, mat, w / 2, h / 2, 0); pivot.add(leaf);
  for (const fy of [0.22, 0.55, 0.85]) pivot.add(box(w - 0.08, 0.09, 0.03, trim, w / 2, h * fy, 0.045));
  const knob = mesh(new THREE.SphereGeometry(0.045, 10, 8), std('#d9a84e', { metal: 0.7, rough: 0.35 }));
  knob.position.set(w - 0.11, h * 0.5, 0.08); pivot.add(knob);
  const frame = new THREE.Group();
  frame.add(box(0.09, h + 0.09, 0.1, trim, -0.045, h / 2, 0), box(0.09, h + 0.09, 0.1, trim, w + 0.045, h / 2, 0), box(w + 0.18, 0.09, 0.1, trim, w / 2, h + 0.045, 0));
  const g = new THREE.Group(); g.add(frame, pivot); g.userData.door = pivot;
  return g;
}
function stairs(w, rise, steps, mat) {
  const g = new THREE.Group();
  for (let i = 0; i < steps; i++) g.add(box(w, 0.07, 0.30, mat, 0, rise * (i + 0.5) / steps, (steps - i - 0.5) * 0.30));
  for (const s of [-1, 1]) { const rail = box(0.06, 0.06, steps * 0.34, mat, s * (w / 2 - 0.03), rise * 0.62, steps * 0.15); rail.rotation.x = Math.atan2(rise, steps * 0.30); g.add(rail); }
  return g;
}

// ---------- rumah panggung: stilt house, plank walls, zinc roof, porch ----------
export function rumahPanggung(o = {}) {
  const m = mats(), g = new THREE.Group();
  const W = o.w ?? 4.6, D = o.d ?? 3.8, floorY = 1.05, wallH = 2.15;
  for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) for (const z of [-D / 2 + 0.3, D / 2 - 0.3, D / 2 + 0.75])
    g.add(cyl(0.09, 0.11, floorY, m.post, x, floorY / 2, z, 8));
  g.add(box(W + 0.3, 0.14, D + 1.25, m.plankPale, 0, floorY, 0.55));                       // floor + porch deck
  const walls = box(W, wallH, D, m.plankWarm, 0, floorY + wallH / 2, 0); g.add(walls);
  g.add(box(W + 0.16, 0.16, D + 0.16, m.beam, 0, floorY + 0.1, 0));                        // skirt beam
  const roof = gableRoof(W + 1.1, D + 1.7, 1.45, m.zinc, m.plankDark, true);
  roof.position.set(0, floorY + wallH, 0.25); g.add(roof);
  // porch: posts, railing, hanging lamp
  for (const x of [-W / 2 + 0.15, W / 2 - 0.15]) g.add(cyl(0.06, 0.07, wallH + 0.35, m.post, x, floorY + (wallH + 0.35) / 2, D / 2 + 1.05, 8));
  for (const s of [-1, 1]) {
    g.add(box(1.55, 0.06, 0.06, m.beam, s * (W / 2 - 0.85), floorY + 0.78, D / 2 + 1.05));
    for (let i = 0; i < 5; i++) g.add(box(0.045, 0.72, 0.045, m.beam, s * (W / 2 - 0.85) + (i - 2) * 0.34, floorY + 0.4, D / 2 + 1.05));
  }
  const lamp = mesh(new THREE.SphereGeometry(0.09, 12, 10), std('#ffe2b0', { emissive: '#ffc06a', ei: 2.2 }));
  lamp.position.set(1.35, floorY + wallH - 0.12, D / 2 + 0.95); g.add(lamp);
  const lampLight = new THREE.PointLight('#ffb066', 5, 6, 1.8); lampLight.position.copy(lamp.position); g.add(lampLight);
  const door = doorUnit(0.86, 1.85, m.plankDark, m.beam); door.position.set(-0.95, floorY + 0.07, D / 2 + 0.02); g.add(door);
  for (const x of [-1.75, 1.35]) { const win = windowUnit(0.78, 0.92, m.beam, m.glassWarm); win.position.set(x, floorY + 1.35, D / 2 + 0.02); g.add(win); }
  const side = windowUnit(0.7, 0.85, m.beam, m.glassCool); side.position.set(W / 2 + 0.02, floorY + 1.35, -0.4); side.rotation.y = Math.PI / 2; g.add(side);
  const st = stairs(1.0, floorY, 4, m.plankPale); st.position.set(0.35, 0, D / 2 + 1.15); g.add(st);
  // firewood + basket under the house
  for (let i = 0; i < 7; i++) { const log = cyl(0.07, 0.07, 0.9, m.post, -1.7 + (i % 3) * 0.16, 0.12 + Math.floor(i / 3) * 0.15, D / 2 - 0.5, 7); log.rotation.x = Math.PI / 2; g.add(log); }
  const basket = cyl(0.30, 0.22, 0.42, m.woven, 1.8, 0.21, D / 2 - 0.4, 12); g.add(basket);
  g.userData.update = (t) => { door.userData.door.rotation.y = -0.55 + Math.sin(t * 0.7) * 0.10; lampLight.intensity = 5 + Math.sin(t * 9.1) * 0.35 + Math.sin(t * 23.7) * 0.2; };
  g.userData.update(0);
  return g;
}

// ---------- rumah tembok: plaster house, tile roof, terrace ----------
export function rumahTembok(o = {}) {
  const m = mats(), g = new THREE.Group();
  const W = o.w ?? 4.8, D = o.d ?? 3.9, wallH = 2.5;
  g.add(box(W + 0.35, 0.32, D + 0.35, m.concrete, 0, 0.16, 0));                            // foundation
  g.add(box(W, wallH, D, m.plasterCream, 0, 0.32 + wallH / 2, 0));
  g.add(box(W + 0.14, 0.5, D + 0.14, m.tealTrim, 0, 0.55, 0));                             // painted foot band
  const roof = gableRoof(W + 1.15, D + 1.35, 1.55, m.tiles, m.plasterCream, true);
  roof.position.set(0, 0.32 + wallH, 0); g.add(roof);
  // terrace: slab, pillars, low wall
  g.add(box(W - 0.5, 0.14, 1.35, m.concrete, 0, 0.36, D / 2 + 0.68));
  for (const x of [-W / 2 + 0.45, W / 2 - 0.45]) g.add(box(0.17, wallH - 0.15, 0.17, m.plasterWhite, x, 0.43 + (wallH - 0.15) / 2, D / 2 + 1.22));
  const tRoof = box(W - 0.1, 0.09, 1.75, m.tiles, 0, 0.32 + wallH - 0.12, D / 2 + 0.72); tRoof.rotation.x = 0.16; g.add(tRoof);
  for (const s of [-1, 1]) g.add(box(1.35, 0.55, 0.14, m.plasterCream, s * (W / 2 - 1.05), 0.68, D / 2 + 1.28));
  const door = doorUnit(0.9, 1.95, m.tealTrim, m.plasterWhite); door.position.set(-1.15, 0.43, D / 2 + 0.02); g.add(door);
  for (const x of [-1.95, 1.15]) { const win = windowUnit(0.85, 1.0, m.tealTrim, m.glassWarm); win.position.set(x, 1.85, D / 2 + 0.02); g.add(win); }
  const vent = box(0.7, 0.34, 0.06, m.tealTrim, 0.1, 2.48, D / 2 + 0.02); g.add(vent);
  for (let i = 0; i < 4; i++) g.add(box(0.62, 0.045, 0.03, m.dark, 0.1, 2.37 + i * 0.08, D / 2 + 0.06));
  // potted plants on the terrace
  for (const x of [-2.0, 1.95]) {
    g.add(cyl(0.17, 0.13, 0.30, std('#b85c3a', { flat: true }), x, 0.58, D / 2 + 1.05, 10));
    const leaf = mesh(new THREE.IcosahedronGeometry(0.27, 1), std('#4d8439', { flat: true })); leaf.position.set(x, 0.92, D / 2 + 1.05); leaf.scale.y = 0.85; g.add(leaf);
  }
  g.userData.update = (t) => { door.userData.door.rotation.y = -0.28 + Math.sin(t * 0.55 + 1.4) * 0.07; };
  g.userData.update(0);
  return g;
}

// ---------- pondok bambu: bamboo hut, woven walls, thatch roof ----------
export function pondokBambu(o = {}) {
  const m = mats(), g = new THREE.Group();
  const W = o.w ?? 3.1, D = o.d ?? 2.7, floorY = 0.55;
  for (const x of [-W / 2 + 0.2, W / 2 - 0.2]) for (const z of [-D / 2 + 0.2, D / 2 - 0.2])
    g.add(cyl(0.075, 0.09, floorY + 1.9, m.bambooDark, x, (floorY + 1.9) / 2, z, 9));
  // bamboo slat floor
  for (let i = 0; i < 11; i++) { const slat = cyl(0.055, 0.055, D - 0.05, i % 2 ? m.bamboo : m.bambooDark, -W / 2 + 0.15 + i * (W - 0.3) / 10, floorY, 0.05, 8); slat.rotation.x = Math.PI / 2; g.add(slat); }
  // woven back + side walls (open front like a saung)
  g.add(box(W - 0.15, 1.45, 0.06, m.woven, 0, floorY + 0.78, -D / 2 + 0.12));
  for (const s of [-1, 1]) g.add(box(0.06, 1.45, D - 0.5, m.woven, s * (W / 2 - 0.12), floorY + 0.78, -0.35));
  g.add(box(W - 0.1, 0.09, 0.09, m.bambooDark, 0, floorY + 1.52, -D / 2 + 0.12));
  const roof = gableRoof(W + 1.25, D + 1.35, 1.35, m.thatch, m.woven, true);
  roof.position.set(0, floorY + 1.85, 0); g.add(roof);
  // bench + low table + kettle
  g.add(box(W - 0.7, 0.09, 0.55, m.plankPale, 0, floorY + 0.42, -D / 2 + 0.55));
  for (const x of [-W / 2 + 0.55, W / 2 - 0.55]) g.add(box(0.09, 0.42, 0.45, m.bambooDark, x, floorY + 0.21, -D / 2 + 0.55));
  g.add(box(0.95, 0.07, 0.6, m.plankPale, -0.4, floorY + 0.34, 0.35));
  for (const [x, z] of [[-0.8, 0.15], [0, 0.15], [-0.8, 0.55], [0, 0.55]]) g.add(cyl(0.04, 0.04, 0.34, m.bambooDark, x, floorY + 0.17, z, 7));
  const kettle = mesh(new THREE.SphereGeometry(0.14, 12, 10), std('#7d868c', { metal: 0.75, rough: 0.35 }));
  kettle.scale.y = 0.85; kettle.position.set(-0.55, floorY + 0.5, 0.35); g.add(kettle);
  const st = stairs(0.85, floorY, 2, m.bambooDark); st.position.set(0.75, 0, D / 2 + 0.28); g.add(st);
  // hanging woven lamp
  const lamp = cyl(0.10, 0.15, 0.22, std('#e8c98a', { emissive: '#d99a4e', ei: 0.9 }), 0, floorY + 1.55, 0.3, 10); g.add(lamp);
  g.userData.update = (t) => { lamp.rotation.z = Math.sin(t * 1.1) * 0.06; lamp.rotation.x = Math.cos(t * 0.9) * 0.05; };
  g.userData.update(0);
  return g;
}

// ---------- warung: kiosk, counter, awning, stocked shelves, sign ----------
export function warung(o = {}) {
  const m = mats(), g = new THREE.Group();
  const W = o.w ?? 3.6, D = o.d ?? 2.5, wallH = 2.25;
  g.add(box(W + 0.3, 0.16, D + 0.9, m.concrete, 0, 0.08, 0.3));
  g.add(box(W, wallH, 0.12, m.plankPale, 0, wallH / 2 + 0.14, -D / 2));                    // back wall
  for (const s of [-1, 1]) g.add(box(0.12, wallH, D, s < 0 ? m.plankPale : m.woven, s * W / 2, wallH / 2 + 0.14, 0));
  const roof = gableRoof(W + 0.9, D + 1.5, 0.95, m.zincRed, m.plankDark, true);
  roof.position.set(0, wallH + 0.14, 0.25); g.add(roof);
  // counter with plank front + top board
  g.add(box(W - 0.25, 0.95, 0.55, m.plankWarm, 0, 0.62, D / 2 - 0.1));
  g.add(box(W - 0.05, 0.07, 0.75, m.plankPale, 0, 1.13, D / 2 - 0.05));
  // striped awning on bamboo poles
  const awn = box(W + 0.5, 0.05, 1.5, std('#ffffff', { map: texAwning('#c94f38', '#f6ead2'), side: THREE.DoubleSide }), 0, 2.28, D / 2 + 0.72);
  awn.rotation.x = 0.30; g.add(awn);
  for (const x of [-W / 2 - 0.05, W / 2 + 0.05]) g.add(cyl(0.04, 0.05, 2.05, m.bambooDark, x, 1.02, D / 2 + 1.32, 8));
  // sign board
  const signTex = canvasTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1f7a72'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f6ead2'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 64px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('WARUNG', w / 2, h / 2 + 2);
  });
  signTex.wrapS = signTex.wrapT = THREE.ClampToEdgeWrapping;
  const sign = box(1.9, 0.48, 0.06, std('#ffffff', { map: signTex }), 0, 2.72, D / 2 + 1.18); sign.rotation.x = -0.10; g.add(sign);
  // shelves of jars, tins and packets on the back wall
  const jarCols = ['#e2543e', '#f2b705', '#2e9e6b', '#3e7cc9', '#e87fa8', '#f6ead2', '#8a5ac9', '#e8823e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 1.22 + shelf * 0.47;
    g.add(box(W - 0.6, 0.05, 0.34, m.beam, 0, y, -D / 2 + 0.30));
    for (let i = 0; i < 9; i++) {
      const x = -W / 2 + 0.55 + i * (W - 1.1) / 8, col = jarCols[(i + shelf * 3) % jarCols.length];
      if ((i + shelf) % 3 === 2) g.add(box(0.27, 0.42, 0.18, std(col), x, y + 0.24, -D / 2 + 0.32));                    // packet
      else { g.add(cyl(0.115, 0.115, 0.38, std(col, { rough: 0.5 }), x, y + 0.22, -D / 2 + 0.32, 10)); g.add(cyl(0.12, 0.12, 0.06, m.redTrim, x, y + 0.44, -D / 2 + 0.32, 10)); }
    }
  }
  // hanging snack strips + bananas from the awning edge
  const strips = [];
  for (let i = 0; i < 4; i++) {
    const strip = new THREE.Group(); strip.position.set(-1.35 + i * 0.9, 2.06, D / 2 + 1.28);
    for (let k = 0; k < 5; k++) strip.add(box(0.17, 0.15, 0.03, std(jarCols[(i * 2 + k) % jarCols.length]), 0, -0.12 - k * 0.17, 0));
    g.add(strip); strips.push(strip);
  }
  // crates + gas canister beside the counter
  for (const [x, y, z, c] of [[-W / 2 - 0.45, 0.28, D / 2 + 0.4, '#c94f38'], [-W / 2 - 0.45, 0.82, D / 2 + 0.4, '#2e7d5b'], [W / 2 + 0.45, 0.28, D / 2 + 0.35, '#3e7cc9']])
    g.add(box(0.62, 0.5, 0.62, std(c, { flat: true }), x, y, z));
  const gas = cyl(0.19, 0.19, 0.52, std('#2e9e6b', { rough: 0.5, metal: 0.3 }), W / 2 + 0.45, 0.80, D / 2 + 0.35, 14); g.add(gas);
  // hanging bulb
  const bulb = mesh(new THREE.SphereGeometry(0.075, 12, 10), std('#ffe9c0', { emissive: '#ffbe6a', ei: 2.6 }));
  bulb.position.set(0, 1.98, D / 2 + 0.45); g.add(bulb);
  g.add(cyl(0.012, 0.012, 0.35, m.dark, 0, 2.18, D / 2 + 0.45, 5));
  const light = new THREE.PointLight('#ffb066', 6, 7, 1.8); light.position.copy(bulb.position); g.add(light);
  g.userData.update = (t) => {
    strips.forEach((s, i) => { s.rotation.x = Math.sin(t * 1.6 + i * 1.3) * 0.09; s.rotation.z = Math.cos(t * 1.25 + i) * 0.05; });
    light.intensity = 6 + Math.sin(t * 11.3) * 0.4;
  };
  g.userData.update(0);
  return g;
}

// ---------- musholla: tiered roof, crescent, arched openings, bedug ----------
export function musholla(o = {}) {
  const m = mats(), g = new THREE.Group();
  const W = o.w ?? 3.9, D = o.d ?? 3.5, wallH = 2.35;
  g.add(box(W + 0.7, 0.30, D + 1.15, m.concrete, 0, 0.15, 0.3));                           // terrace slab
  g.add(box(W, wallH, D, m.plasterWhite, 0, 0.30 + wallH / 2, 0));
  g.add(box(W + 0.12, 0.62, D + 0.12, m.greenTrim, 0, 0.60, 0));                           // green foot band
  g.add(box(W + 0.18, 0.14, D + 0.18, m.greenTrim, 0, 0.30 + wallH - 0.05, 0));            // cornice
  // two-tier pyramid roof (tumpang) + crescent finial
  const lower = pyramidRoof(W + 1.25, D + 1.25, 1.05, m.tiles); lower.position.y = 0.30 + wallH + 0.02; g.add(lower);
  g.add(box(W * 0.52, 0.42, D * 0.52, m.plasterWhite, 0, 0.30 + wallH + 0.78, 0));
  const upper = pyramidRoof(W * 0.72, D * 0.72, 0.95, m.tiles); upper.position.y = 0.30 + wallH + 0.95; g.add(upper);
  const finial = cyl(0.03, 0.03, 0.55, std('#d9a84e', { metal: 0.8, rough: 0.3 }), 0, 0.30 + wallH + 2.05, 0, 8); g.add(finial);
  const crescent = mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 20, Math.PI * 1.45), std('#e8bc5e', { metal: 0.85, rough: 0.28 }));
  crescent.position.set(0, 0.30 + wallH + 2.42, 0); crescent.rotation.z = Math.PI * 0.78; g.add(crescent);
  // arched door + windows (shape with semicircle top)
  const arch = (w, h, mat) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath();
    return mesh(new THREE.ShapeGeometry(s, 14), mat);
  };
  const doorFrame = arch(1.06, 2.06, m.greenTrim); doorFrame.position.set(0, 0.30, D / 2 + 0.015); g.add(doorFrame);
  const doorLeaf = arch(0.92, 1.96, m.plankDark); doorLeaf.position.set(0, 0.32, D / 2 + 0.035); g.add(doorLeaf);
  g.add(box(0.04, 1.7, 0.03, m.beam, 0, 1.15, D / 2 + 0.05));
  for (const x of [-1.32, 1.32]) {
    const frame = arch(0.72, 1.45, m.greenTrim); frame.position.set(x, 0.95, D / 2 + 0.015); g.add(frame);
    const glass = arch(0.60, 1.36, m.glassWarm); glass.position.set(x, 0.99, D / 2 + 0.035); glass.castShadow = false; g.add(glass);
    g.add(box(0.04, 1.15, 0.03, m.greenTrim, x, 1.55, D / 2 + 0.05));
  }
  // porch pillars + steps
  for (const x of [-W / 2 + 0.25, W / 2 - 0.25]) g.add(cyl(0.09, 0.10, wallH - 0.25, m.plasterWhite, x, 0.30 + (wallH - 0.25) / 2, D / 2 + 0.72, 10));
  for (let i = 0; i < 3; i++) g.add(box(1.5, 0.11, 0.34, m.concrete, 0, 0.24 - i * 0.10, D / 2 + 1.0 + i * 0.30));
  // bedug drum on a stand beside the porch
  const bedug = new THREE.Group(); bedug.position.set(W / 2 + 0.85, 0, D / 2 + 0.35); bedug.rotation.y = -0.5;
  for (const s of [-1, 1]) { const leg = box(0.08, 0.85, 0.5, m.beam, s * 0.42, 0.42, 0); leg.rotation.z = s * 0.18; bedug.add(leg); }
  const drum = cyl(0.34, 0.34, 1.05, m.plankDark, 0, 0.92, 0, 16); drum.rotation.z = Math.PI / 2; bedug.add(drum);
  for (const s of [-1, 1]) { const skin = cyl(0.325, 0.325, 0.04, std('#e8d9b8'), s * 0.54, 0.92, 0, 16); skin.rotation.z = Math.PI / 2; bedug.add(skin); }
  for (const fx of [-0.34, 0, 0.34]) { const rope = mesh(new THREE.TorusGeometry(0.35, 0.022, 6, 20), std('#c9b088')); rope.position.set(fx, 0.92, 0); rope.rotation.y = Math.PI / 2; bedug.add(rope); }
  g.add(bedug);
  return g;
}

// ---------- pagar bambu: bamboo fence run (length along x) ----------
export function pagarBambu(o = {}) {
  const m = mats(), g = new THREE.Group();
  const len = o.len ?? 4.2, h = o.h ?? 1.05;
  const n = Math.max(6, Math.round(len / 0.17));
  for (let i = 0; i <= n; i++) {
    const x = -len / 2 + (i / n) * len, hh = h * rr(0.92, 1.05);
    const slat = cyl(0.035, 0.04, hh, i % 3 ? m.bamboo : m.bambooDark, x, hh / 2, rr(-0.015, 0.015), 7);
    slat.rotation.z = rr(-0.03, 0.03); g.add(slat);
  }
  for (const fy of [0.32, 0.78]) {
    const rail = cyl(0.032, 0.032, len + 0.1, m.bambooDark, 0, h * fy, 0.055, 7);
    rail.rotation.z = Math.PI / 2; g.add(rail);
  }
  for (const x of [-len / 2, 0, len / 2]) g.add(cyl(0.06, 0.07, h + 0.14, m.post, x, (h + 0.14) / 2, -0.05, 8));
  return g;
}

// ---------- sumur: stone well, little roof, rope + bucket ----------
export function sumur(o = {}) {
  const m = mats(), g = new THREE.Group();
  const ring = cyl(0.62, 0.68, 0.78, m.stone, 0, 0.39, 0, 18); g.add(ring);
  const rim = mesh(new THREE.TorusGeometry(0.60, 0.09, 9, 22), m.concrete); rim.rotation.x = Math.PI / 2; rim.position.y = 0.80; g.add(rim);
  const inner = cyl(0.52, 0.52, 0.1, m.dark, 0, 0.72, 0, 18); inner.castShadow = false; g.add(inner);
  const water = mesh(new THREE.CircleGeometry(0.50, 22), std('#3e6e7a', { emissive: '#c97a3e', ei: 0.35, rough: 0.2, metal: 0.3 }), false, false);
  water.rotation.x = -Math.PI / 2; water.position.y = 0.62; g.add(water);
  // scattered stones around the base
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + rr(-0.2, 0.2); const st = mesh(new THREE.IcosahedronGeometry(rr(0.09, 0.16), 0), m.stone); st.position.set(Math.cos(a) * rr(0.75, 0.95), 0.06, Math.sin(a) * rr(0.75, 0.95)); st.scale.y = 0.6; g.add(st); }
  for (const s of [-1, 1]) g.add(cyl(0.055, 0.07, 1.95, m.post, s * 0.78, 0.97, 0, 8));
  const axle = cyl(0.05, 0.05, 1.7, m.beam, 0, 1.72, 0, 9); axle.rotation.z = Math.PI / 2; g.add(axle);
  const crank = cyl(0.028, 0.028, 0.42, m.beam, 0.92, 1.56, 0.14, 7); crank.rotation.x = 0.5; g.add(crank);
  const roof = gableRoof(2.05, 1.55, 0.55, m.thatch, m.woven, true); roof.position.y = 1.95; g.add(roof);
  // rope + bucket (animated bob)
  const bucketG = new THREE.Group(); bucketG.position.set(0, 1.72, 0); g.add(bucketG);
  const rope = cyl(0.016, 0.016, 0.85, std('#c9b088'), 0, -0.42, 0, 6); bucketG.add(rope);
  const bucket = cyl(0.17, 0.13, 0.30, std('#3e7cc9', { rough: 0.55 }), 0, -0.98, 0, 14); bucketG.add(bucket);
  const bWater = mesh(new THREE.CircleGeometry(0.15, 16), std('#7ab8c9', { rough: 0.2 }), false, false);
  bWater.rotation.x = -Math.PI / 2; bWater.position.y = -0.85; bucketG.add(bWater);
  const handle = mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 16, Math.PI), m.dark); handle.position.y = -0.84; bucketG.add(handle);
  g.userData.update = (t) => { bucketG.position.y = 1.72 + Math.sin(t * 0.8) * 0.10; bucketG.rotation.z = Math.sin(t * 1.15) * 0.045; };
  g.userData.update(0);
  return g;
}

// ---------- jemuran: clothesline with swaying laundry ----------
export function jemuran(o = {}) {
  const m = mats(), g = new THREE.Group();
  const span = o.span ?? 3.6, h = 1.85;
  for (const s of [-1, 1]) {
    g.add(cyl(0.05, 0.065, h, m.bambooDark, s * span / 2, h / 2, 0, 8));
    const cross = cyl(0.035, 0.035, 0.85, m.bamboo, s * span / 2, h - 0.08, 0, 7); cross.rotation.x = Math.PI / 2; g.add(cross);
  }
  const cloths = [];
  const cols = ['#e2543e', '#f6ead2', '#3e7cc9', '#f2b705', '#2e9e6b', '#e87fa8', '#f6ead2', '#7a5ac9'];
  for (const [lineZ, drop] of [[-0.30, 0], [0.30, 0.16]]) {
    // sagging line
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-span / 2, h - 0.08 - drop, lineZ), new THREE.Vector3(0, h - 0.34 - drop, lineZ), new THREE.Vector3(span / 2, h - 0.08 - drop, lineZ));
    g.add(mesh(new THREE.TubeGeometry(curve, 20, 0.012, 5), std('#e8e2d2'), false, false));
    for (let i = 0; i < 4; i++) {
      const f = 0.16 + i * 0.23, p = curve.getPoint(f);
      const w = rr(0.52, 0.72), ch = rr(0.55, 0.85);
      const pivot = new THREE.Group(); pivot.position.copy(p);
      const cloth = mesh(new THREE.PlaneGeometry(w, ch, 6, 4), std(cols[(i + (lineZ > 0 ? 4 : 0)) % cols.length], { side: THREE.DoubleSide, rough: 1 }));
      cloth.position.y = -ch / 2 - 0.02; pivot.add(cloth);
      if (i % 2 === 0) for (const s of [-1, 1]) pivot.add(box(0.16, 0.26, 0.02, cloth.material, s * (w / 2 + 0.05), -0.17, 0));  // shirt sleeves
      for (const s of [-1, 1]) pivot.add(box(0.035, 0.09, 0.035, std('#e8c95e'), s * w * 0.36, -0.02, 0));                    // pegs
      pivot.userData = { ph: R() * 6.3, cloth, ch };
      g.add(pivot); cloths.push(pivot);
    }
  }
  g.userData.update = (t) => cloths.forEach((p) => {
    p.rotation.x = Math.sin(t * 1.7 + p.userData.ph) * 0.16 + 0.05;
    p.rotation.z = Math.cos(t * 1.3 + p.userData.ph) * 0.05;
  });
  g.userData.update(0);
  return g;
}

// ---------- kandang ayam: raised coop, wire front, ramp, chickens ----------
function chicken(col, comb = '#d63a2e') {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.17, 14, 11), std(col, { flat: true })); body.scale.set(1, 0.88, 1.25); body.position.y = 0.24; g.add(body);
  const tail = mesh(new THREE.ConeGeometry(0.11, 0.30, 8), std(col, { flat: true })); tail.position.set(0, 0.36, -0.20); tail.rotation.x = -0.85; g.add(tail);
  const headG = new THREE.Group(); headG.position.set(0, 0.34, 0.16); g.add(headG);
  const head = mesh(new THREE.SphereGeometry(0.095, 12, 10), std(col, { flat: true })); head.position.y = 0.10; headG.add(head);
  const beak = mesh(new THREE.ConeGeometry(0.04, 0.11, 8), std('#f2a03e', { flat: true })); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.09, 0.13); headG.add(beak);
  for (let i = 0; i < 3; i++) { const c = mesh(new THREE.SphereGeometry(0.038, 8, 7), std(comb, { flat: true })); c.position.set(0, 0.20, 0.03 - i * 0.055); headG.add(c); }
  for (const s of [-1, 1]) g.add(cyl(0.014, 0.014, 0.16, std('#f2a03e'), s * 0.06, 0.08, 0.02, 6));
  g.userData.head = headG;
  return g;
}
export function kandangAyam(o = {}) {
  const m = mats(), g = new THREE.Group();
  const W = o.w ?? 2.3, D = o.d ?? 1.7, floorY = 0.72, wallH = 1.05;
  for (const x of [-W / 2 + 0.18, W / 2 - 0.18]) for (const z of [-D / 2 + 0.18, D / 2 - 0.18])
    g.add(cyl(0.06, 0.075, floorY, m.post, x, floorY / 2, z, 8));
  g.add(box(W + 0.15, 0.10, D + 0.15, m.plankPale, 0, floorY, 0));
  g.add(box(W, wallH, 0.09, m.plankWarm, 0, floorY + wallH / 2, -D / 2));                  // back
  for (const s of [-1, 1]) g.add(box(0.09, wallH, D, m.woven, s * W / 2, floorY + wallH / 2, 0));
  // wire-mesh front with frame + little door
  const wire = mesh(new THREE.PlaneGeometry(W - 0.1, wallH - 0.08),
    new THREE.MeshStandardMaterial({ map: texWire(), transparent: true, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.4, alphaTest: 0.15 }), false, false);
  wire.position.set(0, floorY + wallH / 2, D / 2); g.add(wire);
  g.add(box(W, 0.08, 0.08, m.beam, 0, floorY + wallH - 0.02, D / 2), box(W, 0.08, 0.08, m.beam, 0, floorY + 0.06, D / 2));
  g.add(box(0.62, 0.78, 0.05, m.plankDark, -W / 2 + 0.45, floorY + 0.45, D / 2 + 0.02));
  const roof = gableRoof(W + 0.75, D + 0.85, 0.72, m.zinc, m.plankDark, true);
  roof.position.set(0, floorY + wallH, 0); g.add(roof);
  // ramp with cleats down to the yard
  const ramp = new THREE.Group(); ramp.position.set(0.55, floorY, D / 2); ramp.rotation.x = 0.62;
  ramp.add(box(0.55, 0.05, 1.55, m.plankPale, 0, 0, 0.72));
  for (let i = 0; i < 6; i++) ramp.add(box(0.55, 0.045, 0.07, m.beam, 0, 0.045, 0.18 + i * 0.24));
  g.add(ramp);
  // perch + nesting box inside, feeder + water bowl outside
  const perch = cyl(0.03, 0.03, W - 0.5, m.bambooDark, 0, floorY + 0.62, -D / 2 + 0.45, 7); perch.rotation.z = Math.PI / 2; g.add(perch);
  g.add(box(0.55, 0.34, 0.45, m.woven, W / 2 - 0.42, floorY + 0.24, -D / 2 + 0.38));
  const feeder = cyl(0.20, 0.15, 0.13, std('#c94f38', { flat: true }), -1.15, 0.07, D / 2 + 0.85, 12); g.add(feeder);
  const bowl = cyl(0.17, 0.12, 0.11, std('#3e7cc9', { flat: true }), -0.55, 0.06, D / 2 + 1.05, 12); g.add(bowl);
  // chickens: one on the ramp, two pecking in the yard, one inside
  const hens = [];
  const spots = [[0.55, 0.42, D / 2 + 0.62, 0.3, '#f2ead8'], [-1.35, 0, D / 2 + 1.15, 2.4, '#c98a4e'], [0.15, 0, D / 2 + 1.35, -0.8, '#8a5a34'], [-0.45, floorY + 0.06, -0.15, 0.9, '#e8dcc2']];
  for (const [x, y, z, rot, col] of spots) { const hen = chicken(col); hen.position.set(x, y, z); hen.rotation.y = rot; hen.userData.ph = R() * 6.3; g.add(hen); hens.push(hen); }
  g.userData.update = (t) => hens.forEach((hen, i) => {
    const peck = Math.max(0, Math.sin(t * 2.6 + hen.userData.ph)) ** 3;
    hen.userData.head.rotation.x = peck * (i === 3 ? 0.35 : 0.75);
    hen.rotation.y += Math.sin(t * 0.35 + hen.userData.ph) * 0.0006;
  });
  g.userData.update(0);
  return g;
}

// ---------- village cluster: all nine pieces arranged ----------
export const BANGUNAN_LAYOUT = [
  ['rumahPanggung', 'Rumah Panggung', -9.0, -5.6, 0.16],
  ['musholla', 'Musholla', -3.3, -7.9, 0.06],
  ['rumahTembok', 'Rumah Tembok', 8.6, -5.8, -0.16],
  ['pondokBambu', 'Pondok Bambu', -8.3, 0.7, 0.30],
  ['warung', 'Warung', 1.3, 0.1, 0],
  ['kandangAyam', 'Kandang Ayam', 8.3, 0.8, -0.28],
  ['sumur', 'Sumur', -3.9, 4.1, 0.4],
  ['jemuran', 'Jemuran', 4.1, 4.3, -0.15],
  ['pagarBambu', 'Pagar Bambu', 0, 7.0, 0],
];
const BUILDERS = { rumahPanggung, rumahTembok, pondokBambu, warung, musholla, pagarBambu, sumur, jemuran, kandangAyam };
export function buildBangunan(scene, opts = {}) {
  _sd = opts.seed ?? 11;
  const pieces = {}, updaters = [];
  for (const [key, , x, z, rot] of BANGUNAN_LAYOUT) {
    if (key === 'pagarBambu') {
      // front fence in two runs with a gate gap in the middle
      const runs = [];
      for (const [fx, len] of [[-5.6, 8.6], [5.6, 8.6]]) {
        const run = pagarBambu({ len }); run.position.set(fx, 0, z); scene.add(run); runs.push(run);
      }
      const gate = pagarBambu({ len: 1.7, h: 0.95 }); gate.position.set(-0.85, 0, z); gate.rotation.y = -0.55; scene.add(gate); runs.push(gate);
      pieces[key] = runs;
      continue;
    }
    const piece = BUILDERS[key]();
    piece.position.set(x, 0, z); piece.rotation.y = rot;
    scene.add(piece); pieces[key] = piece;
    if (piece.userData.update) updaters.push(piece.userData.update);
  }
  function update(t) { for (const u of updaters) u(t); }
  update(0);
  return { update, pieces };
}
