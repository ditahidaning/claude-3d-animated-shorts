// kampung.js — reusable Indonesian village environment assets for story Shorts.
// buildKampung(scene) adds: coconut palms, a shade tree, wind-swayed grass,
// falling leaves, flowering bushes, a dirt road, sand, rocks, an irrigation
// ditch (parit) with flowing sun-glittered water, morning mist, drifting
// clouds, and a cinematic sunset sky + warm low sun with soft shadows.
// Everything is procedural (no external assets) and animated by update(t),
// which is deterministic: update(2.5) always draws the same frame, so stills
// and frame-by-frame renders match. Individual builders are exported too, so
// a shot can place single pieces: palm(), shadeTree(), bush(), rock(), grass().
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// deterministic RNG so every render of a scene is identical
let _sd = 7; const R = () => (_sd = (_sd * 9301 + 49297) % 233280) / 233280;
const rr = (a, b) => a + R() * (b - a);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.rough ?? 0.95, metalness: 0, flatShading: !!o.flat, side: o.side || THREE.FrontSide, transparent: !!o.transparent, opacity: o.opacity ?? 1, map: o.map || null, vertexColors: !!o.vc });
function mesh(g, m, cast = true, recv = true) { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = recv; return x; }
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const speckle = (cols, n, rMax) => (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const r = 1 + R() * rMax; g.beginPath(); g.ellipse(R() * w, R() * h, r, r * 0.7, R() * 3, 0, 7); g.fill(); } };

// ---------- sky: sunset gradient dome with sun glow ----------
export function sunsetSky(scene) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vp; void main(){ float h = vp.y;
      vec3 sd = normalize(vec3(-0.34, 0.13, -0.93));
      float sunAmt = max(0.0, dot(normalize(vp), sd));
      vec3 c = mix(vec3(1.0,0.62,0.34), vec3(0.98,0.45,0.42), smoothstep(0.0,0.16,h));       // orange -> rose
      c = mix(c, vec3(0.42,0.36,0.62), smoothstep(0.14,0.45,h));                              // rose -> violet
      c = mix(c, vec3(0.13,0.28,0.52), smoothstep(0.42,0.9,h));                               // violet -> deep blue
      c = mix(vec3(0.45,0.30,0.28), c, smoothstep(-0.06,0.01,h));                             // below horizon
      c += vec3(1.0,0.55,0.22) * pow(sunAmt, 6.0) * 0.55;                                     // warm halo
      c += vec3(1.0,0.72,0.38) * pow(sunAmt, 90.0) * 1.1;                                     // inner glow
      c += vec3(1.0,0.88,0.62) * smoothstep(0.9993,0.9997,sunAmt) * 2.2;                      // sun disc
      gl_FragColor = vec4(c,1.0); }` }));
  sky.renderOrder = -2; scene.add(sky);
  scene.fog = new THREE.Fog('#e8a37c', 34, 150);   // warm haze eats the horizon
  return sky;
}

// ---------- lights: low warm sun (soft shadows) + peach sky / green ground bounce ----------
export function sunsetLights(scene) {
  scene.add(new THREE.HemisphereLight('#ffd9b0', '#4a5a34', 1.05));
  const sun = new THREE.DirectionalLight('#ffb066', 2.9);
  sun.position.set(-11, 8, -27); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 6;  // PCFSoft blur -> soft long sunset shadows
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -14, near: 1, far: 80 });
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#7d9cc9', 0.5); fill.position.set(10, 8, 14); scene.add(fill); // cool sky fill from camera side
  return sun;
}

// ---------- ground: green meadow with warm patch variation + distant hills ----------
export function ground(scene) {
  const geo = new THREE.PlaneGeometry(160, 160, 64, 64); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const cA = new THREE.Color('#4e7d33'), cB = new THREE.Color('#679c3e'), cC = new THREE.Color('#8fae4c'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), d = Math.hypot(x, z + 6);
    pos.setY(i, d > 26 ? (d - 26) * 0.05 + Math.sin(x * 0.08) * Math.max(0, d - 30) * 0.06 : 0);
    const k = 0.5 + 0.5 * Math.sin(x * 0.35 + Math.sin(z * 0.3) * 2.1) * Math.sin(z * 0.28 + 1.7);
    c.copy(cA).lerp(cB, k); if (k > 0.78) c.lerp(cC, (k - 0.78) * 2.2);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const g = mesh(geo, std('#ffffff', { vc: true }), false, true); g.position.z = -8; scene.add(g);
  // layered hill silhouettes in the haze
  for (const [x, z, w, h, cc] of [[-38, -84, 70, 9, '#9a7a6a'], [34, -92, 84, 11, '#8a6f72'], [0, -110, 120, 14, '#74657e']]) {
    const hill = mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ color: cc }), false, false);
    hill.scale.set(w, h, 18); hill.position.set(x, -h * 0.35, z); scene.add(hill);
  }
  return g;
}

// ---------- dirt road: gently curving ribbon with speckled earth texture ----------
export const roadX = (z) => Math.sin(z * 0.045) * 1.6 - 0.6;
export function dirtRoad(scene) {
  const tex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#9a6b42'; g.fillRect(0, 0, w, h);
    speckle(['#8a5c36', '#ab7c4e', '#7c512e', '#bb8d5a', '#6e4828'], 2600, 4)(g, w, h);
    g.fillStyle = 'rgba(90,58,32,0.35)'; g.fillRect(w * 0.16, 0, w * 0.13, h); g.fillRect(w * 0.71, 0, w * 0.13, h); // wheel/foot tracks
    g.fillStyle = 'rgba(210,170,120,0.25)'; g.fillRect(w * 0.44, 0, w * 0.12, h);                                    // worn centre
  }, 1, 16);
  const N = 60, pts = [], uvs = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const z = 16 - (i / N) * 58, x = roadX(z), wdt = 1.55;
    pts.push(x - wdt, 0.015, z, x + wdt, 0.015, z); uvs.push(0, i / N * 16, 1, i / N * 16);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const road = mesh(geo, std('#ffffff', { map: tex }), false, true); road.material.polygonOffset = true; road.material.polygonOffsetFactor = -1;
  scene.add(road); return road;
}

// ---------- sand patch + pebbles ----------
export function sandPatch(scene, x, z, r = 2.2) {
  const tex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e3c491'; g.fillRect(0, 0, w, h); speckle(['#d4b078', '#f0d6a4', '#c6a066', '#eedaB2'], 3200, 2.4)(g, w, h); }, 3, 3);
  const s = mesh(new THREE.CircleGeometry(r, 28), std('#ffffff', { map: tex }), false, true);
  s.rotation.x = -Math.PI / 2; s.position.set(x, 0.02, z); s.scale.set(1, 0.72, 1); scene.add(s);
  for (let i = 0; i < 26; i++) { const p = rock(rr(0.04, 0.11)); p.position.set(x + rr(-r, r) * 0.85, 0.03, z + rr(-r, r) * 0.55); scene.add(p); }
  return s;
}

// ---------- rocks: deformed icosahedra, warm grey ----------
export function rock(r = 0.4, col = '#8d8578') {
  const geo = new THREE.IcosahedronGeometry(r, 1), pos = geo.attributes.position, v = new THREE.Vector3();
  const seed = R() * 10;
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const k = 1 + 0.28 * Math.sin(v.x * 5 + seed) * Math.cos(v.y * 4 - seed); pos.setXYZ(i, v.x * k, v.y * k * 0.72, v.z * k); }
  geo.computeVertexNormals();
  const m = mesh(geo, std(col, { flat: true, rough: 1 })); m.rotation.y = R() * 6.3; return m;
}

// ---------- coconut palm: leaning segmented trunk, arching fronds, coconuts ----------
const frondMats = ['#3f7d33', '#4c8f3a', '#5da244', '#356b2c'].map(c => std(c, { side: THREE.DoubleSide, flat: true }));
function frond(len) {
  const seg = 7, geo = new THREE.PlaneGeometry(0.62, len, 2, seg), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const cTip = new THREE.Color('#8fbf4d'), cBase = new THREE.Color('#ffffff'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) + len / 2, f = y / len;                       // 0 base -> 1 tip
    pos.setX(i, pos.getX(i) * (1 - f * 0.92) * (0.55 + Math.sin(f * Math.PI) * 0.45)); // taper to a point
    pos.setY(i, y); pos.setZ(i, -f * f * len * 0.42 - Math.abs(pos.getX(i)) * 0.55);                   // arch downward
    c.copy(cBase).lerp(cTip, f * 0.55); col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = mesh(geo, frondMats[Math.floor(R() * frondMats.length)].clone()); m.material.vertexColors = true; return m;
}
export function palm(x, z, h = 6.5, lean = 0.16, phase = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const bark = std('#8a6a4a', { flat: true }), bark2 = std('#75573c', { flat: true });
  let px = 0, py = 0; const steps = 9;
  for (let i = 0; i < steps; i++) {
    const f = i / steps, segH = h / steps, r = 0.17 * (1 - f * 0.45);
    const s = mesh(new THREE.CylinderGeometry(r * 0.92, r, segH * 1.06, 7), i % 2 ? bark : bark2);
    px += lean * segH * (0.4 + f); s.position.set(px, py + segH / 2, 0); s.rotation.z = -lean * (0.4 + f) * 0.9; g.add(s); py += segH;
  }
  const crown = new THREE.Group(); crown.position.set(px + lean * 0.3, py, 0); g.add(crown);
  for (let i = 0; i < 13; i++) {
    const holder = new THREE.Group(); holder.rotation.y = (i / 13) * Math.PI * 2 + rr(-0.15, 0.15);
    const f = frond(rr(2.6, 3.4)); f.rotation.x = rr(1.02, 1.42); f.position.y = 0.08; holder.add(f);
    const f2 = f.clone(); f2.rotation.y = 1.05; holder.add(f2); crown.add(holder);
  }
  for (let i = 0; i < 6; i++) { const nut = mesh(new THREE.SphereGeometry(0.14, 10, 8), std(i % 2 ? '#6d8f3a' : '#7fa344', { flat: true })); const a = R() * 6.3; nut.position.set(Math.cos(a) * 0.24, -0.22 - R() * 0.14, Math.sin(a) * 0.24); crown.add(nut); }
  g.userData = { crown, phase };
  return g;
}

// ---------- shade tree: branching trunk + layered canopy blobs ----------
export function shadeTree(x, z, s = 1, phase = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  const bark = std('#6b4a30', { flat: true });
  const trunk = mesh(new THREE.CylinderGeometry(0.20, 0.34, 2.6, 8), bark); trunk.position.y = 1.3; g.add(trunk);
  const canopy = new THREE.Group(); canopy.position.y = 2.6; g.add(canopy);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.5, br = mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.7, 6), bark);
    br.position.set(Math.cos(a) * 0.55, 0.55, Math.sin(a) * 0.55); br.rotation.set(Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85); canopy.add(br);
  }
  const greens = ['#4d8439', '#5f9843', '#6fae4c', '#82bc58', '#558c3e'];
  const blobs = [[0, 1.75, 0, 1.65], [-1.25, 1.15, 0.3, 1.15], [1.3, 1.25, -0.2, 1.2], [0.4, 1.05, 1.05, 1.0], [-0.5, 1.0, -1.0, 1.05], [0.15, 2.5, 0.25, 1.15], [-1.7, 0.75, -0.5, 0.8], [1.75, 0.85, 0.55, 0.85]];
  blobs.forEach(([bx, by, bz, br], i) => {
    const b = mesh(new THREE.IcosahedronGeometry(br, 1), std(greens[i % greens.length], { flat: true }));
    b.position.set(bx, by, bz); b.scale.y = 0.78; b.rotation.set(R() * 3, R() * 3, 0); canopy.add(b);
  });
  g.userData = { canopy, phase };
  return g;
}

// ---------- flowering bush ----------
export function bush(x, z, s = 1, flowers = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  const greens = ['#477a35', '#558c3e', '#3e7031'];
  for (let i = 0; i < 4; i++) {
    const b = mesh(new THREE.IcosahedronGeometry(rr(0.34, 0.52), 1), std(greens[i % 3], { flat: true }));
    b.position.set(rr(-0.3, 0.3), rr(0.28, 0.5), rr(-0.25, 0.25)); b.scale.y = 0.75; g.add(b);
  }
  if (flowers) {
    const cols = ['#ff7d9c', '#ffd166', '#ffffff', '#ff9e5e', '#e86a92'];
    const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), std('#ffffff', { rough: 0.6 }), 42);
    const m4 = new THREE.Matrix4(), cc = new THREE.Color();
    for (let i = 0; i < 42; i++) { const a = R() * 6.3, e = rr(-0.2, 1.1), rad = rr(0.4, 0.62); m4.makeTranslation(Math.cos(a) * rad, 0.42 + Math.sin(e) * 0.34, Math.sin(a) * rad * 0.85); inst.setMatrixAt(i, m4); inst.setColorAt(i, cc.set(cols[i % cols.length])); }
    inst.castShadow = true; g.add(inst);
  }
  return g;
}

// ---------- grass: thousands of instanced blades bending in the wind (shader) ----------
export function grass(scene, count = 3200) {
  const blade = new THREE.PlaneGeometry(0.095, 1, 1, 3); blade.translate(0, 0.5, 0);
  { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) * 0.85)); }
  const mat = std('#ffffff', { side: THREE.DoubleSide, rough: 1 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = grassUniforms.uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float swayPh = instanceMatrix[3][0] * 0.7 + instanceMatrix[3][2] * 0.55;
        float bend = pow(position.y, 2.0);
        transformed.x += (sin(uTime * 1.7 + swayPh) * 0.10 + sin(uTime * 0.6 + swayPh * 0.4) * 0.07) * bend;
        transformed.z += cos(uTime * 1.3 + swayPh * 1.3) * 0.05 * bend;
      #endif`);
  };
  const inst = new THREE.InstancedMesh(blade, mat, count);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), cc = new THREE.Color();
  const cols = ['#5d9440', '#6fa84a', '#4e8438', '#86bc54', '#a9b554'];
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 8) {
    const x = rr(-17, 17), z = rr(-30, 13);
    if (Math.abs(x - roadX(z)) < 1.75) continue;                 // keep the road clear
    if (Math.abs(x - 3.4) < 1.05 && z < 12) continue;            // keep the parit clear
    const hgt = rr(0.22, 0.52) * (Math.abs(x - 3.4) < 1.8 ? 1.45 : 1);  // taller reeds by the water
    e.set(rr(-0.12, 0.12), R() * Math.PI, rr(-0.12, 0.12)); q.setFromEuler(e);
    sc.set(rr(0.8, 1.5), hgt, 1); pv.set(x, 0, z); m4.compose(pv, q, sc);
    inst.setMatrixAt(placed, m4); inst.setColorAt(placed, cc.set(cols[Math.floor(R() * cols.length)])); placed++;
  }
  inst.count = placed; inst.receiveShadow = true; scene.add(inst);
  return inst;
}
const grassUniforms = { uTime: { value: 0 } };

// ---------- parit: irrigation ditch, flowing water with sun glitter, plank bridge ----------
const waterUniforms = { uTime: { value: 0 } };
export function parit(scene) {
  const g = new THREE.Group(); const X = 3.4;
  const soil = std('#6e4f30', { flat: true }), soil2 = std('#7d5a36', { flat: true });
  const bed = mesh(new THREE.BoxGeometry(1.5, 0.08, 46), std('#4c3a26'), false, true); bed.position.set(X, 0.005, -9); g.add(bed);
  for (const s of [-1, 1]) {  // sloped banks
    const bank = mesh(new THREE.BoxGeometry(0.85, 0.10, 46), s < 0 ? soil : soil2, false, true);
    bank.position.set(X + s * 0.95, 0.10, -9); bank.rotation.z = -s * 0.62; g.add(bank);
    const lip = mesh(new THREE.BoxGeometry(0.85, 0.05, 46), std('#678f3c', { flat: true }), false, true);
    lip.position.set(X + s * 1.42, 0.005, -9); g.add(lip);
  }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 46, 1, 64), new THREE.ShaderMaterial({
    transparent: true, fog: false, uniforms: waterUniforms,
    vertexShader: `varying vec2 vUv; varying float vZ; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vZ = w.z;
      gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv; varying float vZ;
      void main(){
        float flow = vUv.y * 52.0 + uTime * 1.1;                       // current running toward camera
        float ripple = sin(flow + sin(vUv.x * 22.0 + uTime * 0.8) * 1.6) * 0.5 + 0.5;
        float ripple2 = sin(flow * 2.7 - vUv.x * 30.0 + uTime * 2.2) * 0.5 + 0.5;
        vec3 deep = vec3(0.16, 0.38, 0.40), sky = vec3(1.05, 0.60, 0.34), sky2 = vec3(0.58, 0.44, 0.62);
        vec3 c = mix(deep, sky2, 0.5 + ripple * 0.3);                 // reflected violet sky
        c = mix(c, sky, pow(ripple * ripple2, 2.2) * 0.85);             // orange sun glitter
        float glint = smoothstep(0.965, 1.0, sin(flow * 3.4 + sin(vUv.x * 60.0) * 3.0 + uTime * 3.0));
        c += vec3(1.0, 0.8, 0.55) * glint * 0.55;                        // sparkle points
        float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        gl_FragColor = vec4(c, 0.94 * edge + 0.06);
      }` }));
  water.rotation.x = -Math.PI / 2; water.position.set(X, 0.055, -9); g.add(water);
  // stepping stones + a bamboo plank bridge
  for (const [sx, sz, sr] of [[3.15, 5.6, 0.34], [3.62, 4.7, 0.28], [3.2, -4.4, 0.4], [3.66, -5.5, 0.3]]) { const st = rock(sr, '#7e7668'); st.position.set(sx, 0.03, sz); g.add(st); }
  const plankM = std('#b08a52', { flat: true });
  for (let i = 0; i < 5; i++) { const p = mesh(new THREE.BoxGeometry(2.9, 0.06, 0.30), plankM); p.position.set(X, 0.17 + Math.sin(i / 4 * Math.PI) * 0.05, 1.15 + i * 0.34); p.rotation.y = rr(-0.02, 0.02); g.add(p); }
  for (const s of [-1, 1]) { const post = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 7), std('#8a6a4a', { flat: true })); post.position.set(X + s * 1.32, 0.42, 1.8); g.add(post); }
  const rail = mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.8, 7), std('#a37c4c', { flat: true })); rail.rotation.z = Math.PI / 2; rail.position.set(X, 0.82, 1.8); g.add(rail);
  scene.add(g); return g;
}

// ---------- falling leaves (instanced, deterministic loop) ----------
function fallingLeaves(scene, count = 60) {
  const geo = new THREE.PlaneGeometry(0.09, 0.13);
  const inst = new THREE.InstancedMesh(geo, std('#ffffff', { side: THREE.DoubleSide, rough: 0.9 }), count);
  const cols = ['#c98a44', '#a8b554', '#7fa845', '#d9a84e', '#8fae4c'], cc = new THREE.Color(), seeds = [];
  for (let i = 0; i < count; i++) { seeds.push({ x: rr(-9, 6), z: rr(-14, 6), h: rr(2.6, 5.2), sp: rr(0.28, 0.5), ph: R() * 6.3, rot: rr(1, 3) }); inst.setColorAt(i, cc.set(cols[i % cols.length])); }
  inst.castShadow = true; scene.add(inst);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), pv = new THREE.Vector3();
  return (t) => {
    seeds.forEach((s, i) => {
      const f = ((t * s.sp + s.ph) % 1 + 1) % 1;                       // 0 top -> 1 ground
      pv.set(s.x + Math.sin(t * 1.4 + s.ph * 3) * 0.55 + f * 1.1, s.h * (1 - f) + 0.04, s.z + Math.cos(t * 1.1 + s.ph) * 0.3);
      e.set(t * s.rot + s.ph, t * s.rot * 0.7, s.ph); q.setFromEuler(e);
      m4.compose(pv, q, one); inst.setMatrixAt(i, m4);
    });
    inst.instanceMatrix.needsUpdate = true;
  };
}

// ---------- clouds: warm-lit puffs drifting ----------
function clouds(scene) {
  const g = new THREE.Group(); const puffs = [];
  const mats = ['#ffd2b8', '#ffb59d', '#efa8bc'].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, fog: false }));
  for (let i = 0; i < 9; i++) {
    const cl = new THREE.Group(), n = 5 + Math.floor(R() * 4);
    for (let k = 0; k < n; k++) {
      const p = mesh(new THREE.IcosahedronGeometry(rr(1.1, 2.4), 1), mats[k % 3], false, false);
      p.position.set(k * rr(1.2, 1.9) - n * 0.8, rr(-0.3, 0.5), rr(-0.7, 0.7)); p.scale.y = 0.55; cl.add(p);
    }
    cl.position.set(rr(-42, 42), rr(13, 21), rr(-58, -34)); cl.userData = { x0: cl.position.x, sp: rr(0.25, 0.55) };
    g.add(cl); puffs.push(cl);
  }
  scene.add(g);
  return (t) => puffs.forEach(cl => { cl.position.x = ((cl.userData.x0 + t * cl.userData.sp + 48) % 96 + 96) % 96 - 48; });
}

// ---------- morning mist: soft drifting veils over the parit and field ----------
function mist(scene) {
  const tex = canvasTex(256, 128, (g, w, h) => {
    g.save(); g.translate(w / 2, h / 2); g.scale(1, h / w); g.translate(-w / 2, -h / 2);
    const grad = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(255,232,214,0.85)'); grad.addColorStop(0.6, 'rgba(255,220,198,0.38)'); grad.addColorStop(1, 'rgba(255,220,198,0)');
    g.fillStyle = grad; g.fillRect(0, -h, w, h * 3); g.restore();
  });
  const veils = [];
  for (const [x, y, z, w, h, op] of [[3.4, 0.55, -6, 7, 1.5, 0.30], [0, 0.7, -15, 20, 2.2, 0.26], [-4, 0.5, -3, 9, 1.3, 0.20], [2, 0.9, -24, 26, 2.8, 0.30], [5, 0.45, 3, 6, 1.1, 0.18]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, fog: false }));
    m.position.set(x, y, z); m.renderOrder = 5; m.userData = { x0: x, ph: R() * 6.3 }; scene.add(m); veils.push(m);
  }
  return (t) => veils.forEach(m => { m.position.x = m.userData.x0 + Math.sin(t * 0.16 + m.userData.ph) * 1.6; });
}

// ---------- full kampung set ----------
export function buildKampung(scene, opts = {}) {
  _sd = opts.seed ?? 7;
  sunsetSky(scene); const sun = sunsetLights(scene);
  ground(scene); dirtRoad(scene); parit(scene);
  sandPatch(scene, 5.6, 4.6, 2.3); sandPatch(scene, -3.4, 6.8, 1.5);
  const swayers = [];
  const palms = [palm(-4.6, -6.5, 7.2, 0.20, 0), palm(6.2, -11, 8.0, -0.15, 2.1), palm(-6.8, -16, 7.6, 0.13, 4.0), palm(8.6, -3.5, 6.4, -0.22, 1.2), palm(-9.5, -9, 8.4, 0.18, 5.3), palm(11, -19, 8.8, -0.12, 3.2)];
  palms.forEach(p => { scene.add(p); swayers.push(p); });
  const trees = [shadeTree(-5.6, -1.5, 1.25, 0.7), shadeTree(7.8, -16.5, 1.45, 2.6), shadeTree(-10.5, -20, 1.7, 4.4)];
  trees.forEach(t => { scene.add(t); swayers.push(t); });
  [[-2.9, 3.4, 1.1], [5.3, 0.6, 1.0], [-3.3, -3.8, 1.25], [5.6, -7.5, 1.15], [-2.6, -9.5, 1.0], [1.9, -13, 1.3], [-4.2, -13.5, 1.2], [6.4, 6.2, 0.95], [-5.2, 5.4, 0.9], [2.0, 8.2, 0.85]]
    .forEach(([x, z, s]) => scene.add(bush(x, z, s)));
  [[-2.2, 6.4, 0.5], [5.9, 2.2, 0.65], [-3.8, -6.2, 0.8], [6.8, -5.2, 0.45], [1.6, -8.6, 0.55], [-1.8, -12.4, 0.7], [7.4, 7.6, 0.5]]
    .forEach(([x, z, r]) => { const rk = rock(r); rk.position.set(x, r * 0.32, z); scene.add(rk); });
  grass(scene, opts.grass ?? 5400);
  const updLeaves = fallingLeaves(scene), updClouds = clouds(scene), updMist = mist(scene);
  function update(t) {
    grassUniforms.uTime.value = t; waterUniforms.uTime.value = t;
    updLeaves(t); updClouds(t); updMist(t);
    for (const s of swayers) {
      const top = s.userData.crown || s.userData.canopy, ph = s.userData.phase || 0;
      top.rotation.z = Math.sin(t * 0.9 + ph) * 0.022 + Math.sin(t * 0.37 + ph * 2) * 0.014;  // breeze
      top.rotation.x = Math.cos(t * 0.7 + ph) * 0.016;
    }
  }
  update(0);
  return { update, sun, palms, trees };
}
