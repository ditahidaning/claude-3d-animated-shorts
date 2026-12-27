// CC0 asset library loader. Assets live in assets/cc0/<category>/*.glb (+ tekstur/*.jpg),
// listed in assets/cc0/manifest.json with per-file source/licence in CREDITS.md.
//   const lib = await loadCC0();                 // manifest entries
//   const cow = await lib.spawn('hewan', 0);     // THREE.Group, grounded, ~1.6m tall, shadow on
//   lib.byCategory('alam')                       // entries of one category
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

export async function loadCC0(base = 'assets/cc0/') {
  const manifest = await (await fetch(base + 'manifest.json')).json();
  const loader = new GLTFLoader(), cache = new Map();
  async function spawn(entryOrCat, index = 0, height = 1.6) {
    const e = typeof entryOrCat === 'string'
      ? manifest.filter(m => m.category === entryOrCat && m.file.endsWith('.glb'))[index]
      : entryOrCat;
    if (!e) throw new Error('cc0 asset not found: ' + entryOrCat + '/' + index);
    if (!cache.has(e.file)) cache.set(e.file, (await loader.loadAsync(base + e.file)).scene);
    const obj = cloneSkinned(cache.get(e.file));
    const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
    let skinned = false; obj.traverse(o => { if (o.isSkinnedMesh) skinned = true; });
    const s = skinned ? height / 1.5 : height / Math.max(size.y, 0.001); obj.scale.setScalar(s);
    const b2 = new THREE.Box3().setFromObject(obj), c = b2.getCenter(new THREE.Vector3());
    if (!skinned) obj.position.set(-c.x, -b2.min.y, -c.z);
    const g = new THREE.Group(); g.add(obj); g.userData.cc0 = e;
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  return { manifest, spawn, byCategory: c => manifest.filter(m => m.category === c) };
}
