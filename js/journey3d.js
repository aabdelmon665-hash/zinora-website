// ZINORA journey: one scroll-driven 3D story.
// Packing line → pallets into a 40 ft container → gantry onto a truck → road to the port
// → ship-to-shore crane → ship at sea → samples by air.
// Everything is deterministic in the scroll position p (0..1), so scrolling back replays it.
import * as THREE from './three.module.js';
import { RoomEnvironment } from './RoomEnvironment.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const span = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function loadImg(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }

// ---------------- brand palette ----------------
const C = {
  green: 0x123222, green2: 0x1E5536, green3: 0x2A6A45, gold: 0xC9A45C, cream: 0xF1EBDD,
  white: 0xF2F1EC, steel: 0xA9B0B4, dark: 0x2A2F33, asphalt: 0x3B3E42, concrete: 0xD9D2C3, sand: 0xE6DDC9,
};

export async function journeyScene({ wrap, stick, canvas, ui, SMALL, REDUCED, DPR, runWhenVisible }) {
  const [wordmark, ...bagImgs] = await Promise.all(['img/wordmark.png', 'img/bbq.webp', 'img/honey.webp', 'img/cheese.webp', 'img/thyme.webp'].map(loadImg));

  // ---------------- renderer / scene ----------------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const HORIZON = new THREE.Color(0xECE3D0);
  scene.fog = new THREE.Fog(HORIZON, 70, 330);
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55; pm.dispose(); }
  const camera = new THREE.PerspectiveCamera(34, 1.6, 0.1, 1400);

  // sky dome: warm cream horizon to soft blue zenith
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x8DB4D0) }, mid: { value: new THREE.Color(0xCFDCE0) }, hor: { value: HORIZON } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h < 0.0 ? hor : mix(mix(hor, mid, smoothstep(0.0, 0.12, h)), top, smoothstep(0.12, 0.6, h)); gl_FragColor = vec4(c, 1.); }',
  }));
  scene.add(sky);

  // lights
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xB8A888, 1.15));
  const sun = new THREE.DirectionalLight(0xFFF0D8, 2.4);
  sun.castShadow = true;
  const SH = SMALL ? 1024 : 2048; sun.shadow.mapSize.set(SH, SH);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 160 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const SUN_OFF = new THREE.Vector3(28, 46, 22);

  // ---------------- helpers ----------------
  const texCache = [];
  function tex(w, h, draw, { srgb = true, repeat = null } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    texCache.push(t); return t;
  }
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1, ...o });
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  }
  const drawWordmark = (g, x, y, w) => { if (!wordmark) { g.font = `700 ${w * 0.2}px Montserrat, Arial`; g.fillStyle = '#fff'; g.fillText('ZINORA', x, y + w * 0.16); return w * 0.2; } const h = w * wordmark.height / wordmark.width; g.drawImage(wordmark, x, y, w, h); return h; };
  // a brand panel: green with gold rules and the white wordmark
  const brandPanel = (w, h, sub) => tex(w, h, (g, W, H) => {
    g.fillStyle = '#123222'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#C9A45C'; g.fillRect(0, H * 0.08, W, H * 0.025); g.fillRect(0, H * 0.895, W, H * 0.025);
    const lw = Math.min(W * 0.62, H * 2.2); const lh = lw * (wordmark ? wordmark.height / wordmark.width : 0.25);
    drawWordmark(g, (W - lw) / 2, (H - lh) / 2 - (sub ? H * 0.07 : 0), lw);
    if (sub) { g.fillStyle = '#D9BC7E'; g.font = `600 ${Math.round(H * 0.1)}px Montserrat, Arial`; g.textAlign = 'center'; g.fillText(sub, W / 2, H * 0.8); }
  });
  // corrugated container wall normal map
  const ribN = tex(128, 8, (g, W, H) => {
    const prof = u => { u = ((u % 1) + 1) % 1; if (u < 0.15) return u / 0.15; if (u < 0.5) return 1; if (u < 0.65) return 1 - (u - 0.5) / 0.15; return 0; };
    const img = g.createImageData(W, H);
    for (let x = 0; x < W; x++) { const d = (prof((x + 1) / W) - prof((x - 1 + W) / W)) * W / 2 * 0.06; const n = new THREE.Vector3(-d, 0, 1).normalize();
      for (let y = 0; y < H; y++) { const i = (y * W + x) * 4; img.data[i] = (n.x * .5 + .5) * 255; img.data[i + 1] = (n.y * .5 + .5) * 255; img.data[i + 2] = (n.z * .5 + .5) * 255; img.data[i + 3] = 255; } }
    g.putImageData(img, 0, 0);
  }, { srgb: false, repeat: [1, 1] });
  const ribbed = (color, rep, o = {}) => { const n = ribN.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(rep, 1); n.needsUpdate = true; texCache.push(n);
    return std(color, { normalMap: n, normalScale: new THREE.Vector2(1, 1), roughness: 0.5, metalness: 0.45, ...o }); };
  const noiseTex = (base, amt, rep, seed) => tex(256, 256, (g, W, H) => { const R = rand(seed); g.fillStyle = base; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${R() * amt})`; g.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 3); } }, { repeat: rep });

  // ======================================================================
  // GROUND, ROADS, WATER
  // ======================================================================
  const QUAY = 78; // land ends here; sea beyond
  const groundMat = std(0xffffff, { map: noiseTex('#E3D9C4', 0.05, [40, 40], 2), roughness: 0.95 });
  mesh(box(QUAY + 90, 2, 220), groundMat, (QUAY - 90) / 2, -1, 0, scene, false).castShadow = false;
  // quay edge: concrete face + yellow edge line + bollards
  mesh(box(0.6, 2.2, 220), std(C.concrete, { roughness: 0.9 }), QUAY - 0.3, -0.9, 0, scene, false);
  mesh(box(0.25, 0.04, 220), std(0xE1B12C), QUAY - 0.6, 0.02, 0, scene, false);
  { const bg = new THREE.CylinderGeometry(0.12, 0.15, 0.35, 10), bm = std(0x2B2F33, { metalness: 0.5 });
    for (let z = -60; z <= 60; z += 6) mesh(bg, bm, QUAY - 0.9, 0.17, z); }
  // pads
  const padMat = std(0xffffff, { map: noiseTex('#D5CFC2', 0.06, [12, 8], 4), roughness: 0.9 });
  mesh(box(30, 0.04, 22), padMat, -1, 0.02, 0, scene, false).castShadow = false;               // factory yard
  mesh(box(22, 0.04, 70), padMat, QUAY - 11, 0.02, 0, scene, false).castShadow = false;        // port yard
  // safety lines in the factory
  { const ym = std(0xE1B12C, { roughness: 0.7 });
    for (const z of [-2.2, 2.0]) mesh(box(20, 0.01, 0.08), ym, -2, 0.045, z, scene, false); }
  // main road along x at z = 3.6, cross road along z at x = 44
  const ROADZ = 3.6;
  const roadTex = (len, rep) => tex(512, 64, (g, W, H) => { g.fillStyle = '#3B3E42'; g.fillRect(0, 0, W, H);
    const R = rand(8); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.05})`; g.fillRect(R() * W, R() * H, 2, 1); }
    g.fillStyle = '#EDE6D6'; g.fillRect(0, 2, W, 2); g.fillRect(0, H - 4, W, 2); g.fillStyle = '#F2C94C'; for (let x = 0; x < W; x += 64) g.fillRect(x, H / 2 - 1.5, 36, 3); }, { repeat: [rep, 1] });
  const road = mesh(new THREE.PlaneGeometry(QUAY - 12, 3.2), std(0xffffff, { map: roadTex(QUAY - 12, 14), roughness: 0.85 }), (QUAY + 12) / 2 - 0.5, 0.05, ROADZ, scene, false);
  road.rotation.x = -Math.PI / 2; road.castShadow = false;
  const cross = mesh(new THREE.PlaneGeometry(200, 3.2), std(0xffffff, { map: roadTex(200, 40), roughness: 0.85 }), 44, 0.06, 0, scene, false);
  cross.rotation.x = -Math.PI / 2; cross.rotation.z = Math.PI / 2; cross.castShadow = false;
  mesh(box(3.2, 0.01, 3.2), std(C.asphalt, { roughness: 0.85 }), 44, 0.065, ROADZ, scene, false); // junction patch (no dashes)
  // zebra crossing near the junction
  { const zm = std(0xEDE6D6); for (let i = 0; i < 6; i++) mesh(box(0.35, 0.01, 2.6), zm, 41.4 - i * 0.55 * 0 - 0.2 * 0, 0.07, ROADZ, scene, false).position.x = 41.6 - i * 0.6; }

  // water: deep blue with moving normal detail
  const waterN = tex(256, 256, (g, W, H) => {
    const R = rand(21), hgt = new Float32Array(W * H);
    for (let k = 0; k < 60; k++) { const fx = (1 + Math.floor(R() * 6)), fy = (1 + Math.floor(R() * 6)), ph = R() * 6.28, a = 1 / (fx + fy);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) hgt[y * W + x] += a * Math.sin((x / W * fx + y / H * fy) * 6.2832 + ph); }
    const img = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = hgt[y * W + (x + 1) % W] - hgt[y * W + (x - 1 + W) % W], dy = hgt[((y + 1) % H) * W + x] - hgt[((y - 1 + H) % H) * W + x];
      const n = new THREE.Vector3(-dx * 2.2, -dy * 2.2, 1).normalize(), i = (y * W + x) * 4;
      img.data[i] = (n.x * .5 + .5) * 255; img.data[i + 1] = (n.y * .5 + .5) * 255; img.data[i + 2] = (n.z * .5 + .5) * 255; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { srgb: false, repeat: [260, 260] });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x0C4A78, roughness: 0.22, metalness: 0.15, normalMap: waterN, normalScale: new THREE.Vector2(0.4, 0.4) });
  const water = mesh(new THREE.PlaneGeometry(1600, 1600), waterMat, 300, -0.35, -300, scene, false);
  water.rotation.x = -Math.PI / 2; water.castShadow = false;

  // ======================================================================
  // FACTORY: wall with sign, packing machine, conveyor, case packer, palletizer
  // ======================================================================
  const F = new THREE.Group(); scene.add(F);
  const wallMat = std(0xF4EEE2, { roughness: 0.85 });
  mesh(box(22, 5, 0.3), wallMat, -3, 2.5, -4.6, F);
  mesh(box(0.3, 5, 9.4), wallMat, -14, 2.5, 0, F);
  { const sign = mesh(new THREE.PlaneGeometry(9, 2.2), std(0xffffff, { map: brandPanel(1024, 250, 'PREMIUM SNACKS & CONFECTIONERY'), roughness: 0.5 }), -4.5, 3.4, -4.44, F, false); sign.castShadow = false; }
  mesh(box(22, 0.25, 0.32), std(C.green2), -3, 5.1, -4.6, F);
  // roof trusses (open roof keeps the view)
  { const tm = std(0xBFC4C6, { metalness: 0.6, roughness: 0.4 });
    for (let x = -12; x <= 6; x += 4.5) { mesh(box(0.14, 0.14, 9.4), tm, x, 5.15, 0, F); mesh(box(0.14, 5.1, 0.14), tm, x, 2.55, -4.3, F); } }

  // packing machine (vertical form-fill-seal)
  const M = new THREE.Group(); M.position.set(-8.2, 0, 0); F.add(M);
  const machWhite = std(0xEDEEEB, { metalness: 0.35, roughness: 0.35 });
  const steel = std(0xC3C9CC, { metalness: 0.85, roughness: 0.25 });
  mesh(box(1.7, 2.2, 1.5), machWhite, 0, 1.1, 0, M);
  mesh(box(1.72, 0.12, 1.52), std(C.green2), 0, 0.06, 0, M);
  mesh(new THREE.CylinderGeometry(0.55, 0.12, 0.9, 24), steel, 0, 2.75, 0, M);        // hopper
  mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.12, 24), steel, 0, 3.22, 0, M);
  mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.8, 10), steel, 0.95, 1.4, 0.2, M).rotation.z = Math.PI / 2;
  { const panel = mesh(new THREE.PlaneGeometry(1.4, 0.62), std(0xffffff, { map: brandPanel(512, 228, 'PACKING LINE · 60 g'), roughness: 0.4 }), 0, 1.55, 0.755, M, false); panel.castShadow = false;
    const scr = mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshBasicMaterial({ map: tex(160, 108, (g, W, H) => { g.fillStyle = '#0D2418'; g.fillRect(0, 0, W, H); g.fillStyle = '#7CE0A0'; g.font = '700 18px Montserrat, Arial'; g.fillText('RUN', 10, 26); g.fillStyle = '#D9BC7E'; g.font = '700 28px Montserrat, Arial'; g.fillText('120/min', 10, 66); g.fillStyle = '#9BB'; g.font = '600 14px Montserrat, Arial'; g.fillText('60 g ±0.5', 10, 94); }) }), 0.55, 0.88, 0.756, M, false); void scr;
    // window showing the forming tube
    mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshPhysicalMaterial({ color: 0x9FB7C0, transmission: 0, transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.2 }), -0.45, 0.85, 0.756, M, false); }
  // warning light
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 12), std(0x3FBF6A, { emissive: 0x2FAF5A, emissiveIntensity: 0.9 }), 0.7, 2.37, 0.6, M);

  // conveyor from the machine to the case packer
  const BELT_X0 = -7.25, BELT_X1 = -1.35, BELT_Y = 0.92, BELT_W = 0.62;
  const beltLen = BELT_X1 - BELT_X0;
  const beltTex = tex(64, 256, (g, W, H) => { g.fillStyle = '#2B2E30'; g.fillRect(0, 0, W, H); g.fillStyle = '#34383B'; for (let y = 0; y < H; y += 16) g.fillRect(0, y, W, 6); }, { repeat: [1, 8] });
  beltTex.rotation = Math.PI / 2;
  const belt = mesh(box(beltLen, 0.06, BELT_W), std(0xffffff, { map: beltTex, roughness: 0.8 }), (BELT_X0 + BELT_X1) / 2, BELT_Y, 0, F);
  for (const z of [-BELT_W / 2 - 0.04, BELT_W / 2 + 0.04]) mesh(box(beltLen, 0.12, 0.05), steel, (BELT_X0 + BELT_X1) / 2, BELT_Y + 0.02, z, F);
  for (let x = BELT_X0 + 0.4; x < BELT_X1; x += 1.3) for (const z of [-0.3, 0.3]) mesh(box(0.06, BELT_Y, 0.06), steel, x, BELT_Y / 2, z, F);
  void belt;
  // bags on the belt: one instanced plane per flavour
  const BAG_W = 0.34, BAG_L = 0.47, SPACING = 0.56;
  const nBags = Math.ceil(beltLen / SPACING) + 1;
  const bagGeo = new THREE.PlaneGeometry(BAG_W, BAG_L); bagGeo.rotateX(-Math.PI / 2); bagGeo.rotateY(Math.PI / 2);
  const bagSets = bagImgs.map((img, k) => {
    const map = img ? new THREE.Texture(img) : null; if (map) { map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true; texCache.push(map); }
    const im = new THREE.InstancedMesh(bagGeo, new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : [0x8B2E1E, 0xD9A520, 0xE07A1F, 0x2A4A34][k], alphaTest: 0.5, roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), nBags);
    im.castShadow = false; im.receiveShadow = true; F.add(im); return im;
  });
  // case packer at the end of the belt
  const CP = new THREE.Group(); CP.position.set(-0.55, 0, 0); F.add(CP);
  mesh(box(1.6, 1.75, 1.5), machWhite, 0, 0.875, 0, CP);
  mesh(box(1.62, 0.12, 1.52), std(C.green2), 0, 0.06, 0, CP);
  mesh(box(0.7, 0.4, 0.02), new THREE.MeshPhysicalMaterial({ color: 0x9FB7C0, transparent: true, opacity: 0.5, roughness: 0.05 }), -0.81, 1.05, 0, CP, false).rotation.y = Math.PI / 2;
  { const pl = mesh(new THREE.PlaneGeometry(1.2, 0.5), std(0xffffff, { map: brandPanel(512, 214, 'CASE PACKER · 10 BAGS'), roughness: 0.4 }), 0, 1.25, 0.755, CP, false); pl.castShadow = false; }
  // kraft carton texture
  const kraft = (label) => tex(512, 384, (g, w, h) => {
    const R = rand(label ? 3 : 4); g.fillStyle = '#C49A66'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${R() < .5 ? '90,60,30' : '230,200,160'},${R() * 0.12})`; g.fillRect(R() * w, R() * h, 1 + R() * 6, 1); }
    g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    if (label) { g.fillStyle = '#123222'; g.fillRect(0, h * 0.3, w, h * 0.4); g.fillStyle = '#C9A45C'; g.fillRect(0, h * 0.3, w, 5); g.fillRect(0, h * 0.7 - 5, w, 5);
      drawWordmark(g, w * 0.08, h * 0.5 - w * 0.42 * 0.13, w * 0.42);
      g.fillStyle = '#F1EBDD'; g.font = '700 30px Montserrat, Arial'; g.fillText('10 × 60 g', w * 0.58, h * 0.55); }
  });
  const cartonMat = [std(0xffffff, { map: kraft(true), roughness: 0.9 }), std(0xffffff, { map: kraft(true), roughness: 0.9 }), std(0xffffff, { map: kraft(false), roughness: 0.95 }), std(0xffffff, { map: kraft(false), roughness: 0.95 }), std(0xffffff, { map: kraft(true), roughness: 0.9 }), std(0xffffff, { map: kraft(true), roughness: 0.9 })];
  // roller conveyor out of the case packer
  const RX0 = 0.25, RX1 = 2.15, RY = 0.62;
  for (const z of [-0.33, 0.33]) mesh(box(RX1 - RX0, 0.08, 0.05), steel, (RX0 + RX1) / 2, RY, z, F);
  { const rg = new THREE.CylinderGeometry(0.035, 0.035, 0.62, 10); rg.rotateX(Math.PI / 2); for (let x = RX0 + 0.05; x < RX1; x += 0.12) mesh(rg, steel, x, RY, 0, F, false); }
  for (const x of [RX0 + 0.2, RX1 - 0.2]) for (const z of [-0.3, 0.3]) mesh(box(0.05, RY, 0.05), steel, x, RY / 2, z, F);
  const cartonGeo = box(0.34, 0.26, 0.42);
  const movingCartons = []; for (let i = 0; i < 4; i++) movingCartons.push(mesh(cartonGeo, cartonMat, 0, RY + 0.16, 0, F));

  // ======================================================================
  // CONTAINER (40 ft, ZINORA green), pallets
  // ======================================================================
  const CL = 6.06, CW = 1.22, CH = 1.3, CT = 0.03;
  const CONT0 = new THREE.Vector3(8, 0.02, 0);
  const cont = new THREE.Group(); cont.position.copy(CONT0); scene.add(cont);
  const sideTex = tex(2048, 440, (g, W, H) => {
    const R = rand(5); g.fillStyle = '#1E5536'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${R() < .5 ? '10,30,20' : '70,110,80'},${R() * 0.07})`; g.fillRect(R() * W, R() * H, 2 + R() * 30, 20 + R() * 200); }
    const lw = W * 0.42; drawWordmark(g, (W - lw) / 2, H * 0.32, lw);
    g.fillStyle = '#C9A45C'; g.fillRect(W * 0.29, H * 0.8, W * 0.42, 6);
    g.fillStyle = 'rgba(241,235,221,.9)'; g.font = '600 30px Montserrat, Arial'; g.fillText('ZNRU 260012 7', W - 300, 60); g.font = '600 22px Montserrat, Arial'; g.fillText("40' · 45G1", W - 300, 92);
  });
  const contSide = ribbed(0xffffff, 1, { map: sideTex });
  { const n = contSide.normalMap; n.repeat.set(44, 1); }
  const contPlain = ribbed(C.green2, 10);
  const contRoofMat = std(C.green2, { roughness: 0.55, metalness: 0.4, transparent: true });
  const railMat = std(0x16422A, { metalness: 0.6, roughness: 0.4 });
  const contFar = mesh(box(CL, CH, CT), contSide, 0, CH / 2, -CW / 2, cont);
  const contNear = mesh(box(CL, CH, CT), contSide.clone(), 0, CH / 2, CW / 2, cont); contNear.material.transparent = true;
  mesh(box(CT, CH, CW), contPlain, CL / 2, CH / 2, 0, cont);
  const contRoof = mesh(box(CL, CT, CW), contRoofMat, 0, CH, 0, cont);
  mesh(box(CL, 0.06, CW), std(0x6E4A2C, { roughness: 0.85 }), 0, 0.03, 0, cont);
  for (const z of [-CW / 2, CW / 2]) { mesh(box(CL + 0.04, 0.07, 0.07), railMat, 0, 0.035, z, cont); mesh(box(CL + 0.04, 0.07, 0.07), railMat, 0, CH, z, cont); }
  for (const x of [-CL / 2, CL / 2]) for (const z of [-CW / 2, CW / 2]) mesh(box(0.08, CH + 0.06, 0.08), railMat, x, CH / 2, z, cont);
  const doors = [-1, 1].map(s => {
    const hinge = new THREE.Group(); hinge.position.set(-CL / 2 - 0.02, 0, s * CW / 2); cont.add(hinge);
    mesh(box(CT, CH, CW / 2), ribbed(C.green2, 6), 0, CH / 2, -s * CW / 4, hinge);
    for (const f of [0.3, 0.7]) mesh(new THREE.CylinderGeometry(0.012, 0.012, CH * 1.02, 8), std(0xB9B4A4, { metalness: 0.9, roughness: 0.3 }), -0.03, CH / 2, -s * CW / 2 * f, hinge);
    return { hinge, s };
  });

  // pallets: carton block + wooden base, 24 of them
  const PW = 0.46, PD = 0.56, PH = 0.92;
  const palletBlockGeo = box(PW, PH, PD), palletBaseGeo = box(PW + 0.02, 0.1, PD + 0.02);
  const blockMat = [std(0xffffff, { map: kraft(true), roughness: 0.9 }), std(0xffffff, { map: kraft(true), roughness: 0.9 }), std(0xffffff, { map: kraft(false) }), std(0xffffff, { map: kraft(false) }), std(0xffffff, { map: kraft(true), roughness: 0.9 }), std(0xffffff, { map: kraft(true), roughness: 0.9 })];
  for (const m of blockMat) if (m.map) { m.map = m.map.clone(); m.map.repeat.set(1, 1); m.map.needsUpdate = true; }
  const woodMat = std(0xB08A5A, { roughness: 0.85 });
  const pallets = [];
  const STAGE = new THREE.Vector3(3.05, 0.02, 0);
  for (let k = 0; k < 24; k++) {
    const g = new THREE.Group();
    const base = mesh(palletBaseGeo, woodMat, 0, 0.05, 0, g); void base;
    const blk = mesh(palletBlockGeo, blockMat, 0, 0.1 + PH / 2, 0, g);
    const row = Math.floor(k / 2), slot = new THREE.Vector3(CL / 2 - 0.3 - row * 0.48, 0.06, (k % 2 ? 0.29 : -0.29));
    g.visible = false; scene.add(g);
    pallets.push({ g, blk, slot });
  }

  // ======================================================================
  // YARD GANTRY (lifts the container onto the truck)
  // ======================================================================
  const GZ0 = -1.7, GZ1 = 5.4, GY = 3.7;
  const gantryMat = std(C.green, { metalness: 0.4, roughness: 0.45 });
  const goldMat = std(C.gold, { metalness: 0.7, roughness: 0.35 });
  for (const x of [4.3, 11.7]) { for (const z of [GZ0, GZ1]) mesh(box(0.22, GY, 0.22), gantryMat, x, GY / 2, z); mesh(box(0.3, 0.32, GZ1 - GZ0 + 0.3), gantryMat, x, GY, (GZ0 + GZ1) / 2);
    for (const z of [GZ0, GZ1]) mesh(box(0.5, 0.18, 0.6), std(C.dark), x, 0.09, z); }
  { const sign = mesh(new THREE.PlaneGeometry(2.6, 0.32), std(0xffffff, { map: brandPanel(512, 64), roughness: 0.5 }), 11.86, GY, (GZ0 + GZ1) / 2, scene, false); sign.rotation.y = Math.PI / 2; }
  const trolley = new THREE.Group(); scene.add(trolley);
  mesh(box(7.7, 0.22, 0.5), goldMat, 8, GY + 0.27, 0, trolley);
  const spreader = new THREE.Group(); trolley.add(spreader);
  mesh(box(CL, 0.1, 0.5), std(0xE1B12C, { metalness: 0.4 }), 8, 0, 0, spreader);
  const cables = []; for (const x of [5.6, 10.4]) { const c = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), std(0x222222), x, 0, 0, trolley, false); cables.push(c); }

  // ======================================================================
  // TRUCK
  // ======================================================================
  const truck = new THREE.Group(); scene.add(truck);
  const TR_BED = 0.66;
  const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.24, 20); wheelGeo.rotateX(Math.PI / 2);
  const tyre = std(0x1E1F21, { roughness: 0.9 }), hub = std(0xC9CDD0, { metalness: 0.8, roughness: 0.3 });
  const hubGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.25, 12); hubGeo.rotateX(Math.PI / 2);
  const wheels = [];
  const wheel = (x, z) => { const w = new THREE.Group(); w.position.set(x, 0.3, z); truck.add(w); mesh(wheelGeo, tyre, 0, 0, 0, w); mesh(hubGeo, hub, 0, 0, 0, w, false); wheels.push(w); };
  // trailer
  mesh(box(6.3, 0.16, 1.1), std(0x2D3236, { metalness: 0.5 }), 0, TR_BED - 0.08, 0, truck);
  mesh(box(6.3, 0.12, 0.12), std(C.gold, { metalness: 0.5 }), 0, TR_BED - 0.2, 0.5, truck);
  mesh(box(6.3, 0.12, 0.12), std(C.gold, { metalness: 0.5 }), 0, TR_BED - 0.2, -0.5, truck);
  for (const x of [-2.6, -1.95, -1.3]) for (const z of [-0.5, 0.5]) wheel(x, z);
  mesh(box(0.08, 0.5, 0.08), std(0x666), 1.6, 0.25, 0.4, truck); mesh(box(0.08, 0.5, 0.08), std(0x666), 1.6, 0.25, -0.4, truck);
  // tractor
  const cabMat = std(C.green, { metalness: 0.35, roughness: 0.35 });
  mesh(box(2.0, 0.35, 1.0), std(0x2D3236, { metalness: 0.5 }), 3.7, 0.5, 0, truck);
  mesh(box(1.35, 1.45, 1.22), cabMat, 4.35, 1.38, 0, truck);
  mesh(box(0.5, 0.35, 1.2), cabMat, 4.95, 0.72, 0, truck);
  mesh(box(0.02, 0.6, 1.05), std(0x16252E, { metalness: 0.6, roughness: 0.1 }), 5.03, 1.62, 0, truck, false);
  for (const z of [-0.62, 0.62]) { mesh(box(0.65, 0.45, 0.02), std(0x16252E, { metalness: 0.6, roughness: 0.1 }), 4.65, 1.7, z, truck, false); }
  mesh(box(1.36, 0.08, 1.24), goldMat, 4.35, 0.98, 0, truck);
  for (const z of [-1, 1]) { const d = mesh(new THREE.PlaneGeometry(0.9, 0.2), std(0xffffff, { map: brandPanel(256, 56), transparent: true }), 4.2, 1.25, z * 0.615, truck, false); if (z < 0) d.rotation.y = Math.PI; }
  mesh(box(0.06, 0.12, 1.0), std(0xFFF2C8, { emissive: 0xFFE7A8, emissiveIntensity: 0.6 }), 5.21, 0.72, 0, truck, false);
  wheel(4.75, -0.55); wheel(4.75, 0.55); wheel(3.35, -0.55); wheel(3.35, 0.55);
  const TRUCK0 = new THREE.Vector3(8, 0, ROADZ), TRUCK_PORT = 74.2;

  // ======================================================================
  // LANDSCAPE: trees, lamps, buildings, other traffic
  // ======================================================================
  {
    const R = rand(31), N = SMALL ? 90 : 170, pos = [];
    while (pos.length < N) {
      const x = 14 + R() * 54, z = R() < 0.72 ? ROADZ - 3 - R() * 26 : ROADZ + 17 + R() * 14;
      if (Math.abs(x - 44) < 3.2) continue; pos.push([x, z, 0.7 + R() * 0.7]);
    }
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.1, 1, 6), std(0x7A5A3A), N);
    const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.75, 1), std(0xffffff, { roughness: 0.9, flatShading: true }), N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
    pos.forEach(([x, z, s], i) => {
      m4.compose(new THREE.Vector3(x, 0.5 * s, z), q, new THREE.Vector3(s, s, s)); trunk.setMatrixAt(i, m4);
      m4.compose(new THREE.Vector3(x, 1.35 * s, z), q, new THREE.Vector3(s, s * 1.15, s)); crown.setMatrixAt(i, m4);
      crown.setColorAt(i, col.setHSL(0.28 + R() * 0.07, 0.32 + R() * 0.15, 0.32 + R() * 0.12));
    });
    trunk.castShadow = crown.castShadow = true; crown.receiveShadow = true; scene.add(trunk, crown);
    // lamp posts
    const lamps = [];
    for (let x = 15; x < 72; x += 7) if (Math.abs(x - 44) > 3) lamps.push(x);
    const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 6), std(0x8E9599, { metalness: 0.6 }), lamps.length);
    const arm = new THREE.InstancedMesh(box(0.6, 0.06, 0.12), std(0x8E9599, { metalness: 0.6 }), lamps.length);
    lamps.forEach((x, i) => { m4.makeTranslation(x, 1.3, ROADZ - 1.9); pole.setMatrixAt(i, m4); m4.makeTranslation(x, 2.58, ROADZ - 1.65); m4.multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)); arm.setMatrixAt(i, m4); });
    pole.castShadow = arm.castShadow = true; scene.add(pole, arm);
    // low warehouses
    const NB = 18, bld = new THREE.InstancedMesh(box(1, 1, 1), std(0xffffff, { roughness: 0.8 }), NB);
    for (let i = 0; i < NB; i++) {
      const w = 3 + R() * 5, d = 3 + R() * 4, h = 1.6 + R() * 3.2, x = 16 + R() * 50, side = i % 2 ? -1 : 1;
      if (Math.abs(x - 44) < 5) continue;
      m4.compose(new THREE.Vector3(x, h / 2, ROADZ + side * (16 + R() * 14)), q, new THREE.Vector3(w, h, d)); bld.setMatrixAt(i, m4);
      bld.setColorAt(i, col.set([0xF3EEE4, 0xE5E1D8, 0xD8DDE0, 0xEDE3CF][i % 4]));
    }
    bld.castShadow = bld.receiveShadow = true; scene.add(bld);
  }
  // cars on the cross road (time-based loop, purely decorative)
  const cars = [0xF2F1EC, 0x9AA3A8, 0x2A6A45, 0xC9A45C].map((c, i) => {
    const g = new THREE.Group(); scene.add(g);
    mesh(box(0.55, 0.32, 1.1), std(c, { metalness: 0.5, roughness: 0.3 }), 0, 0.3, 0, g);
    mesh(box(0.5, 0.22, 0.6), std(0x1A2630, { metalness: 0.6, roughness: 0.15 }), 0, 0.55, -0.05, g);
    g.userData = { lane: i % 2 ? 0.75 : -0.75, dir: i % 2 ? 1 : -1, off: i * 31 };
    return g;
  });

  // ======================================================================
  // PORT: container stacks and a ship-to-shore crane
  // ======================================================================
  const PALETTE = [0xB03A2E, 0x2A5D8F, 0xD0782A, 0x8D9399, 0xE6E4DE, 0x1E5536, 0x3D7EA6, 0x7A2D3B, 0xC9A45C];
  const boxRib = ribbed(0xffffff, 6);
  function stackGrid(n, place) {
    const im = new THREE.InstancedMesh(box(1, 1, 1), boxRib, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
    let i = 0; place((x, y, z, sx, sy, sz, c) => { if (i >= n) return; m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz)); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(c)); i++; });
    im.count = i; im.castShadow = im.receiveShadow = true; return im;
  }
  { const R = rand(44);
    scene.add(stackGrid(220, put => {
      for (const zone of [[-30, -9], [11, 30]]) for (let z = zone[0]; z < zone[1]; z += 1.35) for (let x = 60; x < 73; x += 3.1) {
        const tiers = 1 + Math.floor(R() * 4); for (let t = 0; t < tiers; t++) put(x, 0.65 + t * 1.3, z, 3.0, 1.28, 1.2, PALETTE[Math.floor(R() * PALETTE.length)]);
      }
    })); }
  // STS crane
  const crane = new THREE.Group(); crane.position.set(0, 0, ROADZ); scene.add(crane);
  const craneMat = std(C.green, { metalness: 0.4, roughness: 0.45 }), craneMat2 = std(C.green3, { metalness: 0.4, roughness: 0.45 });
  const CRY = 9.4;
  for (const x of [72.4, 77.0]) for (const z of [-2.6, 2.6]) mesh(box(0.42, CRY, 0.42), craneMat, x, CRY / 2, z, crane);
  for (const x of [72.4, 77.0]) mesh(box(0.42, 0.42, 5.6), craneMat, x, 4.2, 0, crane);
  for (const z of [-2.6, 2.6]) { mesh(box(4.9, 0.5, 0.5), craneMat, 74.7, CRY, z, crane); mesh(box(0.8, 0.3, 0.8), std(C.dark), 72.4, 0.15, z, crane); mesh(box(0.8, 0.3, 0.8), std(C.dark), 77, 0.15, z, crane); }
  for (const z of [-1.1, 1.1]) mesh(box(28, 0.5, 0.5), craneMat2, 79.5, CRY + 0.5, z, crane);           // boom (back-reach to out-reach)
  mesh(box(3.6, 1.6, 3.2), std(0xEDEEEB, { metalness: 0.3 }), 73.2, CRY + 1.55, 0, crane);              // machinery house
  { const s = mesh(new THREE.PlaneGeometry(3.4, 0.9), std(0xffffff, { map: brandPanel(512, 136), roughness: 0.5 }), 73.2, CRY + 1.55, 1.61, crane, false); s.castShadow = false;
    const s2 = s.clone(); s2.rotation.y = Math.PI; s2.position.z = -1.61; crane.add(s2); }
  mesh(box(0.25, 3.6, 0.25), craneMat, 74.6, CRY + 2.1, 0, crane);                                      // A-frame apex
  for (const s of [-1, 1]) { const st = mesh(new THREE.CylinderGeometry(0.04, 0.04, 14.5, 6), std(0x333), 80.5, CRY + 2.2, s * 0.9, crane, false); st.rotation.z = Math.PI / 2 - 0.19; }
  const sts = new THREE.Group(); crane.add(sts);                                                         // trolley + spreader
  mesh(box(1.4, 0.5, 2.6), goldMat, 0, CRY + 0.05, 0, sts);
  const stsSpreader = mesh(box(0.5, 0.12, CL), std(0xE1B12C, { metalness: 0.4 }), 0, 0, 0, sts);
  const stsCables = [-1, 1].map(s => mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), std(0x222222), 0, 0, s * 2.2, sts, false));

  // ======================================================================
  // SHIP
  // ======================================================================
  const ship = new THREE.Group(); scene.add(ship);
  const SHIP0 = new THREE.Vector3(84.6, 0, -7);
  const BEAM = 5.6, LEN = 32, DECK = 1.05;   // ship length along z, bow at -z
  {
    const hw = BEAM / 2, sh = new THREE.Shape();
    // outline in (x, -z): stern at y = -LEN/2 (z = +), bow tip at y = +LEN/2 (z = -)
    sh.moveTo(-hw, -LEN / 2); sh.lineTo(hw, -LEN / 2); sh.lineTo(hw, LEN / 2 - 6);
    sh.quadraticCurveTo(hw, LEN / 2 - 1.5, 0, LEN / 2 + 0.6); sh.quadraticCurveTo(-hw, LEN / 2 - 1.5, -hw, LEN / 2 - 6); sh.lineTo(-hw, -LEN / 2);
    const g = new THREE.ExtrudeGeometry(sh, { depth: DECK + 1.6, bevelEnabled: false, curveSegments: 16 });
    g.rotateX(-Math.PI / 2); g.translate(0, -1.6, 0);
    const hull = mesh(g, std(0x183A2B, { roughness: 0.5, metalness: 0.3 }), 0, 0, 0, ship);
    void hull;
    // red boot topping just above the waterline, gold sheer line
    const g2 = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false, curveSegments: 16 }); g2.rotateX(-Math.PI / 2); g2.scale(1.004, 1, 1.004); g2.translate(0, -0.5, 0);
    mesh(g2, std(0x8E2B22, { roughness: 0.6 }), 0, 0, 0, ship, false);
    const g3 = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false, curveSegments: 16 }); g3.rotateX(-Math.PI / 2); g3.scale(1.006, 1, 1.006); g3.translate(0, DECK - 0.22, 0);
    mesh(g3, goldMat, 0, 0, 0, ship, false);
    // name on both sides
    const nameTex = tex(1024, 160, (g, W, H) => { g.clearRect(0, 0, W, H); const lw = W * 0.6; drawWordmark(g, (W - lw) / 2, H * 0.12, lw); });
    for (const s of [-1, 1]) { const n = mesh(new THREE.PlaneGeometry(9, 1.4), new THREE.MeshStandardMaterial({ map: nameTex, transparent: true, roughness: 0.5 }), s * (BEAM / 2 + 0.01), 0.05, -2, ship, false); n.rotation.y = s * Math.PI / 2; }
    // bridge, funnel
    const bw = std(0xF2F1EC, { roughness: 0.5 });
    mesh(box(BEAM - 0.4, 3.4, 2.6), bw, 0, DECK + 1.7, 12.6, ship);
    mesh(box(BEAM + 0.8, 0.5, 1.2), bw, 0, DECK + 3.2, 12.0, ship);
    mesh(box(BEAM - 0.6, 0.35, 0.05), std(0x16252E, { metalness: 0.6, roughness: 0.1 }), 0, DECK + 3.05, 11.28, ship, false);
    mesh(box(1.2, 1.6, 1.4), std(C.green2), 0, DECK + 4.2, 13.4, ship);
    mesh(box(1.22, 0.3, 1.42), goldMat, 0, DECK + 4.6, 13.4, ship);
    // deck hatch covers
    mesh(box(BEAM - 0.5, 0.1, 25), std(0x2B3A33, { roughness: 0.7 }), 0, DECK + 0.05, -2.5, ship);
  }
  // cargo: 20 ft containers in bays along the ship, plus our 40 ft slot left open
  const BAYS = [-14.5, -11.4, -8.3, -5.2, -2.1, 1.0, 4.1, 7.2], ROWS = [-1.95, -0.65, 0.65, 1.95];
  const OUR_ROW = 0.65, OUR_Z = 2.55, OUR_TIER = 2; // our container spans bays 1.0 and 4.1 at row +0.65
  { const R = rand(77);
    ship.add(stackGrid(140, put => {
      BAYS.forEach((z, bi) => ROWS.forEach(x => {
        const ours = Math.abs(x - OUR_ROW) < 0.01 && (bi === 5 || bi === 6);
        const max = bi === 0 ? 2 : bi === 1 ? 3 : 4;
        const tiers = ours ? OUR_TIER : 1 + Math.floor(R() * max);
        for (let t = 0; t < tiers; t++) put(x, DECK + 0.1 + 0.65 + t * 1.3, z, 1.2, 1.28, 2.95, PALETTE[Math.floor(R() * PALETTE.length)]);
      }));
    })); }
  // wake and bow foam
  const foam = (w, h, draw) => new THREE.MeshBasicMaterial({ map: tex(w, h, draw), transparent: true, depthWrite: false, opacity: 0 });
  const wakeMat = foam(256, 1024, (g, W, H) => { const R = rand(9);
    for (let i = 0; i < 2200; i++) { const y = R() * H, spread = 0.12 + (y / H) * 0.85, x = W / 2 + (R() - 0.5) * W * spread * (R() < 0.7 ? 0.5 : 1); const a = (1 - y / H) * 0.55 * R();
      g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, 1 + R() * 4, 0, 7); g.fill(); } });
  const wake = mesh(new THREE.PlaneGeometry(14, 60), wakeMat, 0, -0.3, 16.5 + 30, ship, false); wake.rotation.x = -Math.PI / 2;
  const sideFoamMat = foam(64, 512, (g, W, H) => { const R = rand(3); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.5})`; g.beginPath(); g.arc(R() * W * (0.3 + 0.7 * (1 - i / 700)), R() * H, 1 + R() * 3, 0, 7); g.fill(); } });
  for (const s of [-1, 1]) { const f = mesh(new THREE.PlaneGeometry(1.6, LEN), sideFoamMat, s * (BEAM / 2 + 0.7), -0.31, 0, ship, false); f.rotation.x = -Math.PI / 2; if (s < 0) f.rotation.z = Math.PI; }
  const bowFoam = mesh(new THREE.PlaneGeometry(6, 4), foam(256, 256, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H * 0.35, 4, W / 2, H * 0.35, W / 2); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), 0, -0.3, -LEN / 2 - 1.2, ship, false);
  bowFoam.rotation.x = -Math.PI / 2;

  // ======================================================================
  // AIRCRAFT (samples by air)
  // ======================================================================
  const plane = new THREE.Group(); scene.add(plane);
  {
    const body = std(0xF4F3EF, { metalness: 0.3, roughness: 0.35 });
    const fus = new THREE.CapsuleGeometry(0.75, 9, 8, 20); fus.rotateX(Math.PI / 2); mesh(fus, body, 0, 0, 0, plane);
    const wingShape = new THREE.Shape(); wingShape.moveTo(0, 1.6); wingShape.lineTo(7.4, -1.4); wingShape.lineTo(7.4, -2.2); wingShape.lineTo(0, -1.6);
    for (const s of [-1, 1]) { const wg = new THREE.ExtrudeGeometry(wingShape, { depth: 0.14, bevelEnabled: false }); wg.rotateX(-Math.PI / 2); if (s < 0) wg.scale(-1, 1, 1); mesh(wg, body, 0, -0.35, 0.6, plane);
      const eng = new THREE.CylinderGeometry(0.36, 0.3, 1.6, 16); eng.rotateX(Math.PI / 2); mesh(eng, std(C.green2, { metalness: 0.5 }), s * 2.6, -0.7, -0.4, plane); }
    const tailShape = new THREE.Shape(); tailShape.moveTo(0, 0); tailShape.lineTo(2.2, 0); tailShape.lineTo(3.0, 2.6); tailShape.lineTo(2.1, 2.6);
    const tg = new THREE.ExtrudeGeometry(tailShape, { depth: 0.12, bevelEnabled: false }); tg.rotateY(-Math.PI / 2); tg.translate(0.06, 0.4, 3.0);
    mesh(tg, std(C.green, { metalness: 0.3 }), 0, 0, 0, plane);
    const stab = new THREE.Shape(); stab.moveTo(0, 0.9); stab.lineTo(2.6, -0.4); stab.lineTo(2.6, -0.9); stab.lineTo(0, -0.6);
    for (const s of [-1, 1]) { const sg = new THREE.ExtrudeGeometry(stab, { depth: 0.1, bevelEnabled: false }); sg.rotateX(-Math.PI / 2); if (s < 0) sg.scale(-1, 1, 1); mesh(sg, body, 0, 0.3, 5.1, plane); }
    mesh(box(0.13, 0.25, 1.4), goldMat, 0, 2.6, 5.5, plane, false);
    // ZINORA on the fuselage
    const nm = tex(512, 96, (g, W) => { const lw = W * 0.8; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, W, 96);
      if (wordmark) { const c = document.createElement('canvas'); c.width = wordmark.width; c.height = wordmark.height; const cg = c.getContext('2d'); cg.drawImage(wordmark, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = '#123222'; cg.fillRect(0, 0, c.width, c.height); g.drawImage(c, (W - lw) / 2, 10, lw, lw * c.height / c.width); } });
    for (const s of [-1, 1]) { const n = mesh(new THREE.PlaneGeometry(3.6, 0.68), new THREE.MeshStandardMaterial({ map: nm, transparent: true, roughness: 0.4 }), s * 0.77, 0.15, -0.6, plane, false); n.rotation.y = s * Math.PI / 2; }
    plane.scale.setScalar(1.6);
  }

  // ======================================================================
  // TIMELINE
  // ======================================================================
  const CH_RANGES = [[0, 0.17], [0.17, 0.35], [0.35, 0.63], [0.63, 0.76], [0.76, 0.91], [0.91, 1.001]];
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const tmpP = new THREE.Vector3(), tmpT = new THREE.Vector3();
  const st = { truckX: TRUCK0.x, shipDZ: 0, planeP: 0 };

  function shotAt(i, p, out) {
    // each shot returns [pos, target]; positions may follow moving objects
    switch (i) {
      case 0: { const t = ease(span(0.0, 0.17, p)); return out(v3(lerp(-11.2, -1.6, t), lerp(3.3, 3.6, t), lerp(7.6, 7.8, t)), v3(lerp(-6.4, 1.6, t), lerp(1.3, 0.8, t), 0)); }
      case 1: { const t = ease(span(0.17, 0.35, p)); return out(v3(lerp(3.6, 5.2, t), lerp(4.9, 5.2, t), lerp(8.2, 8.8, t)), v3(lerp(6.6, 8.2, t), 0.4, 0)); }
      case 2: { return out(v3(9, 4.2, 16.5), v3(8.2, 1.6, 1.8)); }                                   // gantry lift, wide
      case 3: { const x = st.truckX; return out(v3(x - 3.5, 2.2, ROADZ + 10.5), v3(x + 1.5, 1.0, ROADZ)); } // side tracking
      case 4: { const x = st.truckX; return out(v3(x - 1, 34, ROADZ + 9), v3(x + 3, 0, ROADZ)); }    // top-down road
      case 5: { return out(v3(63, 13, 30), v3(80, 4.5, -1)); }                                    // port wide
      case 6: { const z = SHIP0.z + st.shipDZ; return out(v3(SHIP0.x - 3, 36, z + 22), v3(SHIP0.x, 0, z - 3)); } // sea, near top-down
      case 7: { const z = SHIP0.z + st.shipDZ; const pp = plane.position;
        return out(v3(SHIP0.x + 16, 9, z + 34), v3(lerp(SHIP0.x, pp.x, 0.85), lerp(4, pp.y, 0.85), lerp(z, pp.z, 0.85))); }
    }
  }
  // shot i is held on [a, b]; blends into the next one between b and the next a
  const SHOTS = [[0, 0.155], [0.19, 0.335], [0.36, 0.425], [0.455, 0.515], [0.555, 0.615], [0.65, 0.745], [0.785, 0.895], [0.925, 1]];
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
  const capture = (P, T) => { tmpP.copy(P); tmpT.copy(T); };
  function cameraAt(p) {
    let i = SHOTS.findIndex(([, b], k) => p <= b || k === SHOTS.length - 1);
    const [a] = SHOTS[i];
    if (i > 0 && p < a) { // blending from shot i-1 to shot i
      const t = ease(span(SHOTS[i - 1][1], a, p));
      shotAt(i - 1, p, capture); const P0 = tmpP.clone(), T0 = tmpT.clone();
      shotAt(i, p, capture); camPos.lerpVectors(P0, tmpP, t); camTgt.lerpVectors(T0, tmpT, t);
    } else { shotAt(i, p, capture); camPos.copy(tmpP); camTgt.copy(tmpT); }
  }

  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1), pv = new THREE.Vector3();
  let lastBags = -1;
  function update(p, time) {
    const m = REDUCED ? 0 : 1;

    // --- production: bags run on the belt, cartons roll out, first pallet builds up
    const run = time * 0.55 * m + p * 6;
    let n = 0;
    for (let i = 0; i < nBags; i++) {
      const u = ((i * SPACING + run) % (nBags * SPACING)), x = BELT_X0 + u;
      const fl = i % 4, set = bagSets[fl];
      const vis = x < BELT_X1 + 0.2 ? 1 : 0;
      m4.compose(pv.set(x, BELT_Y + 0.04, 0), q4, vis ? s1 : pv.clone().set(0, 0, 0)); set.setMatrixAt(Math.floor(i / 4), m4); n++;
    }
    bagSets.forEach(s => { s.count = Math.ceil(nBags / 4); s.instanceMatrix.needsUpdate = true; });
    movingCartons.forEach((c, i) => { const u = ((time * 0.35 * m + p * 4 + i / movingCartons.length) % 1); c.position.set(lerp(RX0 + 0.1, RX1 - 0.05, u), RY + 0.16, 0); c.visible = p < 0.36; });

    // --- loading: pallets glide from the stage into the container
    const lp = span(0.165, 0.315, p);
    let loaded = 0;
    pallets.forEach((pl, k) => {
      const t0 = k / 24 * 0.86, t = clamp((lp - t0) / 0.14, 0, 1);
      const build = k === 0 ? ss(0.04, 0.16, p) : 1;
      if (t <= 0) { // waiting on the stage: only the next pallet is shown
        const next = k === 0 || clamp((lp - (k - 1) / 24 * 0.86) / 0.14, 0, 1) >= 0.35;
        pl.g.visible = next && p < 0.34; pl.g.position.copy(STAGE); pl.blk.scale.y = Math.max(0.02, build); pl.blk.position.y = 0.1 + PH / 2 * Math.max(0.02, build);
        return;
      }
      pl.blk.scale.y = 1; pl.blk.position.y = 0.1 + PH / 2;
      const door = v3(CONT0.x - CL / 2 - 0.2, CONT0.y + 0.06, CONT0.z + pl.slot.z);
      const slotW = v3(CONT0.x + pl.slot.x, CONT0.y + pl.slot.y, CONT0.z + pl.slot.z);
      const e = ease(t);
      if (e < 0.3) pl.g.position.lerpVectors(STAGE, door, e / 0.3); else pl.g.position.lerpVectors(door, slotW, (e - 0.3) / 0.7);
      pl.g.visible = p < 0.335 || false; if (t >= 1) loaded++;
    });
    // during the lift the pallets ride inside the container: hide them once doors shut
    const doorT = ease(span(0.305, 0.335, p));
    doors.forEach(({ hinge, s }) => { hinge.rotation.y = s * lerp(1.95, 0, doorT); });
    const open = 1 - ss(0.3, 0.335, p);
    const see = ss(0.16, 0.2, p) * open;          // make near wall + roof see-through while loading
    contNear.material.opacity = 1 - 0.85 * see; contRoof.material.opacity = 1 - 0.9 * see;
    contNear.material.depthWrite = see < 0.5; contRoof.material.depthWrite = see < 0.5;
    const bags = Math.round(loaded * 880 + (lp > 0 ? 0 : 0));
    if (bags !== lastBags && ui.bags) { ui.bags.textContent = bags.toLocaleString('en-US'); lastBags = bags; }
    if (ui.hud) ui.hud.style.opacity = ss(0.17, 0.2, p) * (1 - ss(0.33, 0.36, p));

    // --- gantry lift onto the truck
    const gl = span(0.345, 0.43, p), up = ease(span(0, 0.32, gl)), across = ease(span(0.32, 0.72, gl)), down = ease(span(0.72, 1, gl));
    const liftY = 2.1;
    const contOnTruck = p >= 0.43;
    // truck drive
    const drive = ease(span(0.44, 0.625, p));
    st.truckX = p < 0.44 ? lerp(-13, TRUCK0.x, ease(span(0.305, 0.345, p))) : lerp(TRUCK0.x, TRUCK_PORT, drive);
    truck.position.set(st.truckX, 0, TRUCK0.z);
    wheels.forEach(w => { w.rotation.z = -(st.truckX - TRUCK0.x) / 0.3; });
    // port crane
    const pc = span(0.655, 0.75, p), cUp = ease(span(0, 0.25, pc)), cAcross = ease(span(0.25, 0.75, pc)), cDown = ease(span(0.75, 1, pc));
    const PORT_LIFT = 8.0;
    // sea
    const sea = span(0.765, 0.93, p); st.shipDZ = -170 * (sea * sea * (3 - 2 * sea) * 0.6 + sea * 0.4);
    const bob = Math.sin(time * 0.8) * 0.05 * m;
    // container position, by phase
    const shipSlot = v3(SHIP0.x + OUR_ROW, DECK + 0.1 + OUR_TIER * 1.3, SHIP0.z + OUR_Z);
    let cx = CONT0.x, cy = CONT0.y, cz = CONT0.z, ry = 0;
    if (p < 0.43) { cy = CONT0.y + liftY * up - (liftY + CONT0.y - TR_BED) * down; cz = lerp(CONT0.z, ROADZ, across); }
    else if (p < 0.655) { cx = st.truckX; cy = TR_BED; cz = ROADZ; }
    else if (pc < 1) {
      cx = lerp(TRUCK_PORT, shipSlot.x, cAcross); cz = lerp(ROADZ, shipSlot.z, cAcross); ry = lerp(0, -Math.PI / 2, cAcross);
      cy = lerp(TR_BED, PORT_LIFT, cUp); if (cDown > 0) cy = lerp(PORT_LIFT, shipSlot.y, cDown);
    } else { cx = shipSlot.x; cy = shipSlot.y + bob; cz = shipSlot.z + st.shipDZ; ry = -Math.PI / 2; }
    cont.position.set(cx, cy, cz); cont.rotation.y = ry;
    void contOnTruck;
    // gantry trolley follows the container until it sits on the truck
    const tz = p < 0.43 ? cz : (p < 0.47 ? lerp(ROADZ, 0, ease(span(0.43, 0.47, p))) : 0);
    trolley.position.z = tz;
    const spreaderY = p < 0.43 ? cy + CH + 0.08 : lerp(TR_BED + CH + 0.08, liftY + 1.4, ease(span(0.43, 0.47, p)));
    spreader.position.y = spreaderY; spreader.position.z = 0;
    cables.forEach(c => { const L = GY + 0.2 - spreaderY; c.scale.y = Math.max(0.01, L); c.position.y = spreaderY + L / 2; });
    // STS crane: gantry moves along the quay with the container; trolley runs out over the ship
    const inPort = p >= 0.6;
    crane.position.z = inPort ? (pc < 1 ? cz : shipSlot.z) : ROADZ;
    sts.position.x = inPort ? (pc > 0 && pc < 1 ? cx : (pc >= 1 ? lerp(shipSlot.x, 74, ease(span(0.75, 0.78, p))) : TRUCK_PORT)) : TRUCK_PORT;
    const sY = inPort && pc > 0 && pc < 1 ? cy + CH + 0.08 : (pc >= 1 ? lerp(shipSlot.y + CH + 0.08, PORT_LIFT + 1.4, ease(span(0.75, 0.78, p))) : PORT_LIFT + 1.4);
    stsSpreader.position.y = sY - 0; stsSpreader.rotation.y = 0;
    stsSpreader.position.x = 0;
    sts.rotation.y = 0; stsSpreader.rotation.y = (inPort && pc > 0 && pc < 1) ? ry + Math.PI / 2 : (pc >= 1 ? 0 : Math.PI / 2);
    stsCables.forEach(c => { const L = CRY - sY; c.scale.y = Math.max(0.01, L); c.position.y = sY + L / 2; });
    // ship
    ship.position.set(SHIP0.x, 0, SHIP0.z + st.shipDZ);
    ship.rotation.z = Math.sin(time * 0.6) * 0.012 * m * (0.3 + sea);
    ship.rotation.x = Math.sin(time * 0.45 + 1) * 0.006 * m * (0.3 + sea);
    ship.position.y = bob;
    const moving = ss(0.765, 0.79, p) * (1 - ss(0.985, 1.0, p) * 0);
    wakeMat.opacity = 0.9 * moving; sideFoamMat.opacity = 0.75 * moving; bowFoam.material.opacity = 0.8 * moving;
    if (pc >= 1) { cont.rotation.z = ship.rotation.z; }
    // aircraft
    const ap = span(0.885, 1.0, p), z0 = SHIP0.z + st.shipDZ;
    plane.position.set(SHIP0.x + lerp(8, 22, ap), lerp(13, 40, ap * ap), lerp(z0 + 44, z0 - 150, ap));
    plane.rotation.set(0.1 + 0.1 * ap, 0, Math.sin(time * 0.7) * 0.02 * m);
    plane.visible = p > 0.86;
    // cars on the cross road
    cars.forEach(c => { const u = c.userData; const z = ((time * 2.4 * m + u.off + p * 140) % 120) - 60; c.position.set(44 + u.lane, 0, u.dir * z); c.rotation.y = u.dir > 0 ? 0 : Math.PI; });
    // water detail drifts
    waterN.offset.set(time * 0.004 * m, time * 0.006 * m);

    // camera + sun
    cameraAt(p);
    camera.position.copy(camPos); camera.lookAt(camTgt);
    sun.target.position.copy(camTgt); sun.position.copy(camTgt).add(SUN_OFF);
    const reach = clamp(camPos.distanceTo(camTgt) * 0.75, 14, 46);
    const sc = sun.shadow.camera; if (Math.abs(sc.right - reach) > 0.5) { sc.left = -reach; sc.right = reach; sc.top = reach; sc.bottom = -reach; sc.updateProjectionMatrix(); }
    scene.fog.near = p > 0.76 ? 120 : 70; scene.fog.far = p > 0.76 ? 520 : 330;

    // --- UI: chapter cards, rail
    const idx = CH_RANGES.findIndex(([a, b]) => p >= a && p < b);
    ui.cards.forEach((el, i) => {
      const [a, b] = CH_RANGES[i];
      const o = i === 0 ? 1 - ss(b - 0.02, b, p) : i === CH_RANGES.length - 1 ? ss(a, a + 0.02, p) : ss(a, a + 0.02, p) * (1 - ss(b - 0.02, b, p));
      el.style.opacity = o.toFixed(3); el.style.transform = `translateY(${(1 - o) * 14}px)`; el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    });
    ui.rail.forEach((el, i) => el.classList.toggle('on', i <= idx));
    if (ui.hint) ui.hint.style.opacity = (0.75 * (1 - ss(0.01, 0.04, p))).toFixed(3);
  }

  // ---------------- scroll + loop ----------------
  const progress = () => { const r = wrap.getBoundingClientRect(), s = r.height - stick.clientHeight; return clamp(-r.top / Math.max(1, s), 0, 1); };
  let pS = progress();
  const resize = () => { const w = stick.clientWidth, h = stick.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 64 : 34;
    // on tall screens the chapter card sits at the bottom: lift the subject into the upper part
    if (w / h < 0.8) camera.setViewOffset(w, h * 1.4, 0, h * 0.4, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); };
  resize();
  stick.classList.add('is3d');
  runWhenVisible(stick, (dt, t) => {
    const target = progress();
    pS = dt === 0 ? target : lerp(pS, target, 1 - Math.exp(-dt * 7));
    if (Math.abs(pS - target) < 0.0004) pS = target;
    update(pS, t);
    renderer.render(scene, camera);
  }, resize);
  // allow tests / debugging to jump to a position
  window.__zinoraJourney = { render(p, t = 0) { update(p, t); renderer.render(scene, camera); } };
}
