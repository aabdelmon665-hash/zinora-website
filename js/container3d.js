// ZINORA cinematic container scene: dark studio, real materials, soft shadows, gold glow.
import * as THREE from './three.module.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from './jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './jsm/postprocessing/OutputPass.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
function tex(w, h, draw, { srgb = true, repeat = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
// normal map from a 1-D height profile (vertical ribs)
function ribNormal(profile, w = 128) {
  return tex(w, 8, (g, W, H) => {
    const img = g.createImageData(W, H);
    for (let x = 0; x < W; x++) {
      const d = (profile((x + 1) / W) - profile((x - 1 + W) / W)) * W / 2 * 0.06;
      const n = new THREE.Vector3(-d, 0, 1).normalize();
      for (let y = 0; y < H; y++) { const i = (y * W + x) * 4; img.data[i] = (n.x * .5 + .5) * 255; img.data[i + 1] = (n.y * .5 + .5) * 255; img.data[i + 2] = (n.z * .5 + .5) * 255; img.data[i + 3] = 255; }
    }
    g.putImageData(img, 0, 0);
  }, { srgb: false, repeat: [1, 1] });
}
// trapezoid corrugation like an ISO container wall
const trapezoid = u => { u = ((u % 1) + 1) % 1; if (u < 0.15) return u / 0.15; if (u < 0.5) return 1; if (u < 0.65) return 1 - (u - 0.5) / 0.15; return 0; };

export async function containerScene(opts) {
  const { wrap, stick, canvas, out, SMALL, REDUCED, DPR, runWhenVisible } = opts;
  const [wordmark] = await Promise.all([loadImg('img/wordmark.png')]);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const BG = new THREE.Color(0x0A1D13);
  const scene = new THREE.Scene(); scene.background = BG; scene.fog = new THREE.Fog(BG, 13, 32);
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35; pm.dispose(); }
  const camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 100);

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xE8F0E0, 0x0A1D13, 0.35));
  const key = new THREE.SpotLight(0xFFE7C4, 230, 40, 0.55, 0.75, 1.6);
  key.position.set(5, 8.5, 7); key.target.position.set(0, 0.4, 0); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight(0xD9BC7E, 2.6); rim.position.set(-6, 3.5, -5); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xBFD8C8, 0.5); fill.position.set(-4, 2, 6); scene.add(fill);
  const inner = new THREE.PointLight(0xFFE2B0, 0, 5, 2); inner.position.set(0.5, 1.15, 0); scene.add(inner); // warm light inside while loading

  // ---------- floor ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x0A1A11, roughness: 0.7, metalness: 0.1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true; scene.add(floor);
  // soft gold pool of light on the floor
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    map: tex(256, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h / 2); gr.addColorStop(0, 'rgba(201,164,92,.22)'); gr.addColorStop(1, 'rgba(201,164,92,0)'); g.save(); g.scale(2, 1); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore(); }) }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.001; scene.add(pool);

  // ---------- container ----------
  const L = 6.0, W = 1.17, H = 1.22, T = 0.025;
  const C = new THREE.Group(); scene.add(C);
  const ribN = ribNormal(trapezoid); ribN.repeat.set(43, 1);
  const grime = (w, h, logo) => tex(w, h, (g, W2, H2) => {
    const R = rand(5);
    g.fillStyle = '#1D4A33'; g.fillRect(0, 0, W2, H2);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() < .5 ? '10,30,20' : '60,95,70'},${R() * 0.08})`; g.fillRect(R() * W2, R() * H2, 2 + R() * 30, 20 + R() * 200); }
    const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,12,4,.35)');
    g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(120,70,30,${R() * 0.25})`; g.beginPath(); g.arc(R() * W2, H2 - R() * H2 * 0.15, R() * 3, 0, 7); g.fill(); }
    if (logo) {
      const lw = W2 * 0.4, lh = lw * logo.height / logo.width; g.globalAlpha = 0.96; g.drawImage(logo, (W2 - lw) / 2, (H2 - lh) / 2 + 6, lw, lh); g.globalAlpha = 1;
      g.fillStyle = 'rgba(241,235,221,.85)'; g.font = '600 22px Montserrat, Arial'; g.fillText('ZNRU 260012 7', W2 - 240, 52); g.font = '600 16px Montserrat, Arial'; g.fillText("40' · 45G1", W2 - 240, 78);
    }
  });
  const metal = (map, nRepeat) => { const n = ribN.clone(); n.repeat.set(nRepeat, 1); n.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map, normalMap: n, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.48, metalness: 0.55, side: THREE.DoubleSide }); };
  const wallMat = metal(grime(1024, 256), 43);
  const nearMat = metal(grime(2048, 512, wordmark), 43); nearMat.transparent = true;
  const endMat = metal(grime(256, 256), 8);
  const roofMat = new THREE.MeshStandardMaterial({ map: grime(1024, 256), roughness: 0.5, metalness: 0.55, transparent: true });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x143A27, roughness: 0.4, metalness: 0.7 });
  const castMat = new THREE.MeshStandardMaterial({ color: 0x2A3A30, roughness: 0.55, metalness: 0.8 });
  const woodFloor = tex(1024, 128, (g, w, h) => { const R = rand(9); g.fillStyle = '#6E4A2C'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { g.fillStyle = `hsl(28,${35 + R() * 15}%,${22 + R() * 10}%)`; g.fillRect(0, y, w, 15); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y + 15, w, 1); }
    for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(30,15,5,${R() * .25})`; g.beginPath(); const y = R() * h; g.moveTo(R() * w, y); g.lineTo(R() * w, y + (R() - .5) * 3); g.stroke(); } }, { repeat: [3, 1] });
  const floorMat = new THREE.MeshStandardMaterial({ map: woodFloor, roughness: 0.8 });
  const add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; C.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  add(box(L, 0.06, W), floorMat, 0, 0.03, 0);
  const far = add(box(L, H, T), wallMat, 0, H / 2 + 0.03, -W / 2);
  add(box(T, H, W), endMat, -L / 2, H / 2 + 0.03, 0);
  const near = add(box(L, H, T), nearMat, 0, H / 2 + 0.03, W / 2);
  const roof = add(box(L, T, W), roofMat, 0, H + 0.04, 0);
  // rails, posts, corner castings
  for (const z of [-W / 2, W / 2]) { add(box(L + 0.05, 0.07, 0.07), railMat, 0, 0.035, z); add(box(L + 0.05, 0.06, 0.07), railMat, 0, H + 0.04, z); }
  for (const x of [-L / 2, L / 2]) for (const z of [-W / 2, W / 2]) { add(box(0.07, H + 0.08, 0.07), railMat, x, H / 2 + 0.04, z); for (const y of [0.03, H + 0.05]) add(box(0.09, 0.08, 0.09), castMat, x, y, z); }
  // open doors with locking bars
  const barMat = new THREE.MeshStandardMaterial({ color: 0xB9B4A4, roughness: 0.35, metalness: 0.9 });
  const doors = [];
  [-1, 1].forEach(s => {
    const hinge = new THREE.Group(); hinge.position.set(L / 2 + 0.03, 0.04, s * W / 2); C.add(hinge);
    const d = new THREE.Mesh(box(T, H, W / 2), metal(grime(256, 256), 6)); d.position.set(0, H / 2, -s * W / 4); d.castShadow = d.receiveShadow = true; hinge.add(d);
    for (const f of [0.28, 0.72]) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, H * 1.04, 10), barMat); bar.position.set(0.035, H / 2, -s * W / 2 * f); bar.castShadow = true; hinge.add(bar); }
    hinge.rotation.y = s * -1.95; doors.push(hinge);
  });
  // glowing gold outline of the container (shows while loading)
  const glowLine = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L + 0.08, H + 0.1, W + 0.08)), new THREE.LineBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.7), transparent: true, opacity: 0, toneMapped: false }));
  glowLine.position.set(0, H / 2 + 0.04, 0); C.add(glowLine);

  // ---------- pallets with ZINORA cartons ----------
  const kraft = (label) => tex(512, 384, (g, w, h) => {
    const R = rand(label ? 3 : 4); g.fillStyle = '#C49A66'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${R() < .5 ? '90,60,30' : '230,200,160'},${R() * 0.12})`; g.fillRect(R() * w, R() * h, 1 + R() * 6, 1); }
    g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    if (label) {
      g.fillStyle = '#123222'; g.fillRect(0, h * 0.30, w, h * 0.40);
      g.fillStyle = '#C9A45C'; g.fillRect(0, h * 0.30, w, 5); g.fillRect(0, h * 0.70 - 5, w, 5);
      const lw = w * 0.46, lh = lw * wordmark.height / wordmark.width; g.drawImage(wordmark, w * 0.06, h * 0.5 - lh / 2, lw, lh);
      g.fillStyle = '#F1EBDD'; g.font = '700 30px Montserrat, Arial'; g.fillText('RICE CHIPS', w * 0.58, h * 0.48); g.font = '600 24px Montserrat, Arial'; g.fillStyle = '#D9BC7E'; g.fillText('10 × 60 g', w * 0.58, h * 0.6);
      g.fillStyle = 'rgba(40,25,10,.7)'; g.font = '600 18px Montserrat, Arial'; g.fillText('MADE IN TÜRKİYE', w * 0.06, h * 0.9);
    }
  });
  const labelMat = new THREE.MeshStandardMaterial({ map: kraft(true), roughness: 0.9, envMapIntensity: 0.4 });
  const plainMat = new THREE.MeshStandardMaterial({ map: kraft(false), roughness: 0.95, envMapIntensity: 0.4 });
  const palletWood = tex(256, 64, (g, w, h) => { const R = rand(12); g.fillStyle = '#B08A5A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(90,60,30,${R() * .4})`; g.beginPath(); const y = R() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (R() - .5) * 6, w * .6, y + (R() - .5) * 6, w, y); g.stroke(); } });
  const woodMat = new THREE.MeshStandardMaterial({ map: palletWood, roughness: 0.85 });
  const pw = 0.46, pd = 0.52, ph = 0.13; // pallet footprint + deck height
  const CX = 2, CZ = 3, CY = 6, cw = pw / CX, cd = pd / CZ, chh = 0.85 / CY;
  const cartonGeo = new RoundedBoxGeometry(cw - 0.006, chh - 0.004, cd - 0.006, 2, 0.006);
  const perPallet = CX * CZ * CY;
  const cartons = new THREE.InstancedMesh(cartonGeo, [labelMat, labelMat, plainMat, plainMat, labelMat, labelMat], 24 * perPallet);
  cartons.castShadow = cartons.receiveShadow = true; cartons.instanceMatrix.setUsage(THREE.DynamicDrawUsage); C.add(cartons);
  const boardTop = box(pw, 0.022, pd / 5 - 0.012), block = box(0.07, 0.07, 0.07), runner = box(pw, 0.022, 0.09);
  const filmMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0, transparent: true, opacity: 0.1, clearcoat: 0.4, clearcoatRoughness: 0.45, depthWrite: false });
  const pallets = [];
  for (let i = 0; i < 24; i++) {
    const g = new THREE.Group();
    for (let b = 0; b < 5; b++) { const m = new THREE.Mesh(boardTop, woodMat); m.position.set(0, ph - 0.011, -pd / 2 + (b + 0.5) * pd / 5); m.castShadow = m.receiveShadow = true; g.add(m); }
    for (const x of [-pw / 2 + 0.035, 0, pw / 2 - 0.035]) for (const z of [-pd / 2 + 0.045, 0, pd / 2 - 0.045]) { const m = new THREE.Mesh(block, woodMat); m.position.set(x, 0.022 + 0.035, z); m.castShadow = true; g.add(m); }
    for (const z of [-pd / 2 + 0.045, 0, pd / 2 - 0.045]) { const m = new THREE.Mesh(runner, woodMat); m.position.set(0, 0.011, z); m.castShadow = true; g.add(m); }
    const film = new THREE.Mesh(box(pw + 0.01, 0.86, pd + 0.01), filmMat); film.position.y = ph + 0.43; g.add(film);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(box(pw + 0.02, 0.88 + ph, pd + 0.02)), new THREE.LineBasicMaterial({ color: new THREE.Color(1.7, 1.35, 0.75), transparent: true, opacity: 0, toneMapped: false }));
    edge.position.y = (0.88 + ph) / 2; g.add(edge);
    const col = Math.floor(i / 2), row = i % 2;
    g.userData = { home: new THREE.Vector3(-L / 2 + 0.29 + col * 0.49, 0.06, row ? pd / 2 + 0.035 : -pd / 2 - 0.035), edge, landed: -1 };
    g.visible = false; C.add(g); pallets.push(g);
  }
  const m4 = new THREE.Matrix4(), tmp = new THREE.Vector3(), hide = new THREE.Matrix4().makeScale(0, 0, 0);
  const placeCartons = (i, pos, visible) => {
    let n = i * perPallet;
    for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) for (let z = 0; z < CZ; z++) {
      if (!visible) { cartons.setMatrixAt(n++, hide); continue; }
      tmp.set(pos.x - pw / 2 + (x + 0.5) * cw, pos.y + ph + (y + 0.5) * chh, pos.z - pd / 2 + (z + 0.5) * cd);
      m4.makeTranslation(tmp.x, tmp.y, tmp.z); cartons.setMatrixAt(n++, m4);
    }
  };

  // ---------- gold dust in the light ----------
  const DN = SMALL ? 140 : 320, dg = new THREE.BufferGeometry(), da = new Float32Array(DN * 3), R = rand(21);
  for (let i = 0; i < DN; i++) { da[i * 3] = (R() - .5) * 10; da[i * 3 + 1] = R() * 4; da[i * 3 + 2] = (R() - .5) * 5; }
  dg.setAttribute('position', new THREE.BufferAttribute(da, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.03, color: new THREE.Color(1.6, 1.3, 0.8), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    map: tex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }) }));
  scene.add(dust);

  // ---------- post-processing (bloom on desktop) ----------
  let composer = null, bloom = null;
  if (!SMALL) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.5, 1.0); composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  const resize = () => {
    const w = stick.clientWidth, h = stick.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(DPR); composer.setSize(w, h); }
  };
  resize();
  wrap.classList.add('is3d');

  let prog = 0, shown = -1;
  const progress = () => { const r = wrap.getBoundingClientRect(), span = r.height - stick.clientHeight; return clamp(-r.top / Math.max(1, span), 0, 1); };
  runWhenVisible(stick, (dt, t) => {
    prog = lerp(prog, progress(), dt ? 1 - Math.pow(0.00005, dt) : 1);
    const p = prog, m = REDUCED ? 0 : 1;
    const open = clamp((p - 0.01) / 0.07, 0, 1) * (1 - clamp((p - 0.84) / 0.08, 0, 1)), eo = ease(open);
    near.material.opacity = 1 - 0.97 * eo; roof.material.opacity = 1 - eo;
    near.material.depthWrite = roof.material.depthWrite = open < 0.5;
    near.castShadow = roof.castShadow = open < 0.5;
    glowLine.material.opacity = 0.55 * eo * (0.75 + 0.25 * Math.sin(t * 2.2));
    inner.intensity = 0.5 * eo;
    let n = 0, loaded = 0;
    pallets.forEach((g, i) => {
      const s = 0.06 + i * (0.72 / 24), k = clamp((p - s) / 0.07, 0, 1); loaded += k;
      g.visible = k > 0;
      const e = easeOut(k), h = g.userData.home;
      g.position.set(lerp(L / 2 + 2.6, h.x, e), h.y + Math.sin(e * Math.PI) * 0.08, h.z);
      placeCartons(i, g.position, k > 0);
      if (k >= 1 && g.userData.landed < 0) g.userData.landed = t;
      if (k < 1) g.userData.landed = -1;
      const since = g.userData.landed < 0 ? 9 : t - g.userData.landed;
      g.userData.edge.material.opacity = k > 0 && k < 1 ? 0.5 : clamp(1 - since / 0.9, 0, 1) * 0.9;
      if (k >= 0.6) n++;
    });
    cartons.instanceMatrix.needsUpdate = true;
    const lc = Math.round(loaded * 88);
    if (lc !== shown) { shown = lc; out.p.textContent = n; out.c.textContent = lc.toLocaleString('en'); out.b.textContent = (lc * 10).toLocaleString('en'); }
    out.bar.style.width = (loaded / 24 * 100) + '%';
    const pos = dust.geometry.attributes.position;
    if (m) { for (let i = 0; i < DN; i++) { let y = pos.getY(i) + dt * 0.05; if (y > 4) y = 0; pos.setY(i, y); } pos.needsUpdate = true; }
    // cinematic camera
    const portrait = camera.aspect < 1;
    const a = (portrait ? lerp(1.02, 0.95, p) : lerp(0.66, 0.4, p)) + Math.sin(t * 0.2) * 0.015 * m;
    const dist = portrait ? 18.5 : Math.max(8.8, 4.3 / (Math.tan(THREE.MathUtils.degToRad(15)) * camera.aspect));
    if (portrait) camera.position.set(Math.sin(a) * dist, lerp(6.0, 5.2, p), Math.cos(a) * dist);
    else camera.position.set(Math.sin(a) * dist * 0.55 + 0.6, lerp(3.6, 2.9, p), Math.cos(a) * dist);
    camera.lookAt(portrait ? 0.85 : 0.25, 0.55, 0);
    if (composer) composer.render(); else renderer.render(scene, camera);
  }, resize);
}
