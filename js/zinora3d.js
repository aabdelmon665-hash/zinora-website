// ZINORA 3D scenes: hero bag carousel + floating chips, extruded logo, container loading, export globe.
import * as THREE from './three.module.js';
import { RoomEnvironment } from './RoomEnvironment.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = matchMedia('(max-width: 700px)').matches;
const DPR = Math.min(window.devicePixelRatio || 1, SMALL ? 1.5 : 1.75);
const GOLD = 0xC9A45C, GOLD2 = 0xD9BC7E;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
if (!webglOK()) { document.documentElement.classList.add('no3d'); throw new Error('no webgl'); }
document.documentElement.classList.add('has3d');

// ---------- shared helpers ----------
function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(DPR);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}
function envFor(renderer, scene, intensity = 1) {
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = intensity;
  pm.dispose();
}
// Run a scene's frame function only while its element is on screen.
function runWhenVisible(el, frame, onResize) {
  let visible = false, raf = 0, last = performance.now();
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frame(dt, now / 1000);
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }, { rootMargin: '120px' }).observe(el);
  const ro = new ResizeObserver(() => { onResize(); frame(0, performance.now() / 1000); });
  ro.observe(el);
}
function sizeTo(renderer, camera, el) {
  const w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- rice chip geometry + textures ----------
const CHIP_STYLE = {
  bbq: { base: '#C98840', speck: ['#8A2A17', '#A8461F', '#5E1C10'] },
  honey: { base: '#DDA947', speck: ['#C98E1D', '#F2D27A', '#B07A12'] },
  cheese: { base: '#DE8A30', speck: ['#C4501C', '#F0B85A', '#B33A16'] },
  thyme: { base: '#D8B871', speck: ['#4C6B2A', '#6E8A3A', '#3A5220'] }
};
function chipTextures(style, seed) {
  const R = rand(seed);
  const map = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = style.base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { // puffed rice grains
      const x = R() * w, y = R() * h, rx = 3 + R() * 7, ry = 2 + R() * 4;
      g.fillStyle = R() < 0.5 ? `rgba(255,236,196,${0.10 + R() * 0.16})` : `rgba(150,90,30,${0.10 + R() * 0.16})`;
      g.beginPath(); g.ellipse(x, y, rx, ry, R() * 3.14, 0, 6.29); g.fill();
    }
    for (let i = 0; i < 320; i++) { // seasoning specks
      g.fillStyle = style.speck[i % style.speck.length];
      g.globalAlpha = 0.5 + R() * 0.5;
      g.beginPath(); g.arc(R() * w, R() * h, 0.6 + R() * 1.8, 0, 6.29); g.fill();
    }
    g.globalAlpha = 1;
  });
  const bump = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#777'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1100; i++) {
      const x = R() * w, y = R() * h, r = 3 + R() * 7;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
    }
  }, false);
  for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 2.2); }
  return { map, bump };
}
function chipGeometry(seed) {
  const R = rand(seed), s = new THREE.Shape(), r = 0.2, c = 0.055;
  const P = [0, 1, 2].map(i => { const a = Math.PI / 2 + i * 2 * Math.PI / 3; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); });
  for (let i = 0; i < 3; i++) {
    const p = P[i], prev = P[(i + 2) % 3], next = P[(i + 1) % 3];
    const a = p.clone().lerp(prev, c / p.distanceTo(prev) * 1.6), b = p.clone().lerp(next, c / p.distanceTo(next) * 1.6);
    if (i === 0) s.moveTo(a.x, a.y); else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(p.x, p.y, b.x, b.y);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -0.011);
  const pos = g.attributes.position, k = 1.1 + R() * 1.2, ph = R() * 6;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 61 + ph) * Math.cos(y * 53 - ph) * 0.006 + Math.sin((x + y) * 140) * 0.002;
    pos.setZ(i, z * (1 + Math.sin(x * 90 + y * 70) * 0.25) - k * (x * x + y * y) + n);
  }
  g.computeVertexNormals();
  return g;
}

// =====================================================================
// 1. HERO: four bags on a turning ring + floating chips
// =====================================================================
async function hero() {
  const stage = document.querySelector('.stage'); if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const cap = stage.querySelector('.bagcap');
  const renderer = makeRenderer(canvas);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  envFor(renderer, scene, 0.18);
  const camera = new THREE.PerspectiveCamera(30, 1.45, 0.1, 60);
  camera.position.set(0, 0.55, 6.6); camera.lookAt(0, 0.05, 0);

  scene.add(new THREE.HemisphereLight(0xFFF8EC, 0x1A3A28, 1.6));
  const key = new THREE.DirectionalLight(0xFFF6E8, 1.5); key.position.set(-2, 3, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(GOLD2, 0.6); rim.position.set(4, 2, -3); scene.add(rim);

  const FLV = [
    { k: 'bbq', ar: 'باربكيو', c: '#B03A48' },
    { k: 'honey', ar: 'العسل والخردل', c: '#E2AE14' },
    { k: 'cheese', ar: 'جبن وفلفل حار', c: '#E06A20' },
    { k: 'thyme', ar: 'زعتر وزيتون', c: '#6E9A78' }
  ];
  const nameOf = k => (window.ZT ? window.ZT('flv.' + k) : k);
  const imgs = await Promise.all(FLV.map(f => loadImg(`img/${f.k}.webp`)));
  const ring = new THREE.Group(); ring.position.set(0, 0, -0.35); scene.add(ring);
  const R = 1.6, bags = [];
  FLV.forEach((f, i) => {
    const img = imgs[i], h = 1.62, w = h * img.width / img.height;
    const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
    const geo = new THREE.PlaneGeometry(w, h, 24, 36), p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) { // pillow-shaped pouch
      const u = p.getX(j) / (w / 2), v = p.getY(j) / (h / 2);
      const edgeV = 1 - Math.pow(Math.abs(v), 5);
      p.setZ(j, 0.09 * Math.pow(Math.max(0, 1 - u * u), 0.55) * Math.max(0, edgeV) * (Math.abs(v) > 0.9 ? 0.4 : 1));
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, roughness: 0.82, metalness: 0.0, envMapIntensity: 0.5 });
    const mesh = new THREE.Mesh(geo, mat); mesh.userData.i = i;
    const holder = new THREE.Group(); holder.add(mesh); ring.add(holder);
    bags.push({ holder, mesh, f });
  });
  // soft floor shadow
  const shTex = canvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.2), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.86, -0.35); scene.add(floor);

  // floating chips: cut-outs of the real ZINORA chips, gently curved
  const chipImgs = await Promise.all(['bbq', 'honey', 'cheese', 'thyme'].map(k => loadImg(`img/chips/${k}.webp`)));
  const chipMats = chipImgs.map(img => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.4 }); });
  const chipGeo = (img) => { const w = 0.62, h = w * img.height / img.width, g = new THREE.PlaneGeometry(w, h, 12, 12), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j); p.setZ(j, -0.35 * (x * x + y * y)); }
    g.computeVertexNormals(); return g; };
  const chipGeos = chipImgs.map(chipGeo);
  const chips = [], N = SMALL ? 8 : 13, rnd = rand(7);
  const spots = [[-2.4, 0.95, 0.7], [2.35, 0.8, 0.6], [-1.7, -0.6, 1.35], [1.8, -0.55, 1.4], [-0.15, 1.25, -1.2], [2.9, -0.1, -0.8], [-2.95, -0.05, -0.6], [0.9, 1.15, 0.9], [-0.95, 1.2, 0.5], [3.0, 1.2, -1.6], [-3.1, 1.25, -1.5], [0.4, -0.85, 1.9], [-0.6, -0.9, 1.8]];
  for (let i = 0; i < N; i++) {
    const k = i % 4, m = new THREE.Mesh(chipGeos[k], chipMats[k]);
    const home = new THREE.Vector3(...spots[i]);
    m.position.copy(home); m.scale.setScalar(0.7 + rnd() * 0.45);
    m.userData = { home, ph: rnd() * 6, sp: 0.35 + rnd() * 0.4, rz: (rnd() - 0.5) * 0.5, z0: rnd() * 6, tx: 0.25 + rnd() * 0.35, ty: rnd() * 6 };
    scene.add(m); chips.push(m);
  }

  // interaction: auto-advance, drag, click
  let target = 0, angle = 0, front = -1, idle = 0, drag = null;
  const mouse = new THREE.Vector2(), look = new THREE.Vector2(), ray = new THREE.Raycaster();
  const setFront = i => {
    if (i === front) return; front = i;
    const f = FLV[i], lang = document.documentElement.lang;
    cap.innerHTML = `<b>${nameOf(f.k).replace(/&/g, '&amp;')}</b>`; void lang;
    cap.style.setProperty('--c', f.c);
    cap.classList.remove('on'); void cap.offsetWidth; cap.classList.add('on');
  };
  const step = Math.PI / 2;
  document.addEventListener('zlang', () => { const f = front; front = -1; if (f >= 0) setFront(f); });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (drag) { target = drag.t - (e.clientX - drag.x) / r.width * 3.2; idle = 0; }
    ray.setFromCamera(mouse, camera);
    canvas.style.cursor = drag ? 'grabbing' : (ray.intersectObjects(bags.map(b => b.mesh)).length ? 'pointer' : 'grab');
  });
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: target, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', e => {
    const moved = drag && Math.abs(e.clientX - drag.x) > 6; drag = null;
    if (moved) { target = Math.round(target / step) * step; return; }
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(bags.map(b => b.mesh))[0];
    if (hit) { // rotate the shortest way so the clicked bag comes to the front
      const i = hit.object.userData.i, cur = Math.round(target / step);
      let d = ((i - cur) % 4 + 4) % 4; if (d === 3) d = -1;
      target = (cur + d) * step; idle = 0;
    }
  });
  canvas.addEventListener('pointerleave', () => mouse.set(0, 0));

  const resize = () => sizeTo(renderer, camera, stage);
  resize();
  stage.classList.add('is3d');
  runWhenVisible(stage, (dt, t) => {
    if (!REDUCED && !drag) { idle += dt; if (idle > 3.4) { idle = 0; target += step; } }
    angle = lerp(angle, target, 1 - Math.pow(0.0015, dt || 0.016));
    look.lerp(mouse, 0.05);
    bags.forEach((b, i) => {
      const a = i * step - angle;
      const x = Math.sin(a) * R, z = Math.cos(a) * R * 0.78;
      b.holder.position.set(x, 0, z);
      const frontness = (Math.cos(a) + 1) / 2;
      b.holder.scale.setScalar(0.78 + 0.32 * Math.pow(frontness, 2));
      const wp = b.holder.getWorldPosition(new THREE.Vector3());
      b.holder.rotation.y = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z) * 0.85 + Math.sin(t * 0.8 + i) * 0.06 + look.x * 0.18;
      b.holder.rotation.x = -look.y * 0.08;
      b.mesh.position.y = Math.sin(t * 1.1 + i * 1.7) * 0.025 * (REDUCED ? 0 : 1) + (1 - frontness) * 0.08;
      b.mesh.material.color.setScalar(0.72 + 0.28 * frontness);
    });
    let best = 0, bv = -9; bags.forEach((b, i) => { const v = Math.cos(i * step - angle); if (v > bv) { bv = v; best = i; } });
    setFront(best);
    chips.forEach(c => {
      const u = c.userData, m = REDUCED ? 0 : 1;
      c.position.set(u.home.x + look.x * 0.25 * (u.home.z + 1), u.home.y + Math.sin(t * u.sp + u.ph) * 0.1 * m + look.y * 0.15, u.home.z);
      c.rotation.set(Math.sin(t * 0.5 + u.ty) * u.tx * m - 0.15, Math.sin(t * 0.4 + u.ph) * 0.55 * m, u.z0 + t * u.rz * m);
    });
    camera.position.x = look.x * 0.25; camera.lookAt(0, 0.05, 0);
    renderer.render(scene, camera);
  }, resize);
}

// =====================================================================
// 2. LOGO: extruded ZINORA wordmark
// =====================================================================
async function logo() {
  // Gold-foil ZINORA logo pressed into dark green velvet, with a slow light sweep.
  const box = document.querySelector('.logo3d'); if (!box) return;
  const data = await (await fetch('js/logo-shapes.json')).json();
  const canvas = box.querySelector('canvas');
  // build a crisp mask from the vector logo: R = sharp, G = soft (for emboss height), B = leaf
  const CW = SMALL ? 1400 : 2200, CH = Math.round(CW / data.aspect), PAD = Math.round(CW * 0.04);
  const W = CW + PAD * 2, H = CH + PAD * 2;
  const draw = (list, blur) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (blur) g.filter = `blur(${blur}px)`;
    const path = new Path2D(), P = q => [PAD + (q[0] + 1) * CW / 2, PAD + CH / 2 - q[1] * CW / 2];
    for (const sh of list) for (const ring of [sh.o, ...sh.h]) { ring.forEach((q, i) => { const [x, y] = P(q); i ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
    g.fillStyle = '#fff'; g.fill(path, 'evenodd');
    return g.getImageData(0, 0, W, H).data;
  };
  const all = [...data.letters, ...data.leaf, ...data.swoosh];
  const sharp = draw(all, 0), soft = draw(all, Math.round(CW / 260)), leaf = draw(data.leaf, 0);
  const px = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { px[i * 4] = sharp[i * 4]; px[i * 4 + 1] = soft[i * 4]; px[i * 4 + 2] = leaf[i * 4]; px[i * 4 + 3] = 255; }
  const tex = new THREE.DataTexture(px, W, H, THREE.RGBAFormat); tex.flipY = true; tex.needsUpdate = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(DPR);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const U = { uMask: { value: tex }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uTexAsp: { value: W / H }, uIntro: { value: REDUCED ? 1 : 0 }, uTexel: { value: new THREE.Vector2(1 / W, 1 / H) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `
precision highp float;
varying vec2 vUv; uniform sampler2D uMask; uniform vec2 uRes, uMouse, uTexel; uniform float uTime, uTexAsp, uIntro;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
vec3 srgb(vec3 c){ return pow(c, vec3(1.0/2.2)); }
void main(){
  vec2 p = (vUv - 0.5) * uRes;
  float lw = min(uRes.x * 0.66, uRes.y * 0.86 * uTexAsp);
  vec2 luv = p / vec2(lw, lw / uTexAsp) + 0.5;
  // velvet background
  float grain = noise(gl_FragCoord.xy * 0.9) * 0.5 + noise(gl_FragCoord.xy * 0.23) * 0.5;
  vec2 q = vUv - 0.5; float vig = smoothstep(0.95, 0.15, length(q * vec2(1.0, 1.6)));
  vec3 bg = mix(vec3(0.004, 0.014, 0.009), vec3(0.016, 0.050, 0.032), vig) * (0.90 + grain * 0.2);
  vec2 L2 = normalize(vec2(-0.6 + uMouse.x * 0.5, 0.8 + uMouse.y * 0.3));
  vec3 col = bg;
  if (luv.x > -0.02 && luv.x < 1.02 && luv.y > -0.05 && luv.y < 1.05) {
    vec4 t = texture2D(uMask, luv);
    // pressed-in shadow around the foil (debossed velvet)
    float sh = texture2D(uMask, luv + vec2(-L2.x, L2.y) * uTexel * 9.0).g;
    col *= 1.0 - 0.55 * sh * (1.0 - t.r);
    // emboss normal from the soft height map
    float hx = texture2D(uMask, luv + vec2(uTexel.x * 2.0, 0.)).g - texture2D(uMask, luv - vec2(uTexel.x * 2.0, 0.)).g;
    float hy = texture2D(uMask, luv + vec2(0., uTexel.y * 2.0)).g - texture2D(uMask, luv - vec2(0., uTexel.y * 2.0)).g;
    vec3 n = normalize(vec3(-hx * 5.0, -hy * 5.0, 1.0));
    float a = uTime * 0.35;
    vec3 L = normalize(vec3(cos(a) * 0.6 + uMouse.x * 0.6, 0.45 + uMouse.y * 0.5, 0.75));
    float dif = clamp(dot(n, L), 0.0, 1.0);
    vec3 H = normalize(L + vec3(0, 0, 1)); float spec = pow(clamp(dot(n, H), 0.0, 1.0), 60.0);
    // brushed micro texture
    float brush = noise(vec2(luv.x * 900.0, luv.y * 18.0)) * 0.5 + noise(vec2(luv.x * 2400.0, luv.y * 40.0)) * 0.5;
    vec3 goldD = vec3(0.14, 0.075, 0.015), goldM = vec3(0.62, 0.40, 0.12), goldL = vec3(1.0, 0.80, 0.42);
    vec3 leafM = vec3(0.40, 0.46, 0.12);
    vec3 base = mix(goldM, leafM, t.b * 0.55);
    vec3 foil = mix(goldD, base, 0.35 + 0.65 * dif) * (0.9 + brush * 0.2);
    // slow diagonal light sweep across the foil
    float sweep = fract(uTime * 0.07) * 2.2 - 0.6;
    float band = exp(-pow((luv.x * 0.9 + luv.y * 0.45 - sweep) * 7.0, 2.0));
    foil += goldL * (spec * 0.8 + band * 0.45);
    float edge = smoothstep(0.35, 0.65, t.r);
    float reveal = smoothstep(0.0, 1.0, uIntro * 1.3 - (1.0 - luv.x) * 0.3);
    col = mix(col, foil, edge * reveal);
  }
  gl_FragColor = vec4(srgb(col), 1.0);
}` });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const mouse = new THREE.Vector2(), look = new THREE.Vector2();
  box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); mouse.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); });
  box.addEventListener('pointerleave', () => mouse.set(0, 0));
  const resize = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); U.uRes.value.set(w, h); };
  resize();
  box.classList.add('is3d');
  runWhenVisible(box, (dt, t) => {
    U.uIntro.value = Math.min(1, U.uIntro.value + dt * 0.5);
    look.lerp(mouse, 0.05); U.uMouse.value.copy(look);
    U.uTime.value = REDUCED ? 2.0 : t;
    canvas.style.transform = `perspective(1200px) rotateX(${(-look.y * 3).toFixed(2)}deg) rotateY(${(look.x * 4).toFixed(2)}deg)`;
    renderer.render(scene, camera);
  }, resize);
}

// =====================================================================
// 3. CONTAINER: 24 pallets load as the visitor scrolls
// =====================================================================
async function container() {
  const wrap = document.querySelector('.cscroll'); if (!wrap) return;
  const stick = wrap.querySelector('.cstick'), canvas = stick.querySelector('canvas');
  const out = { p: wrap.querySelector('[data-n=p]'), c: wrap.querySelector('[data-n=c]'), b: wrap.querySelector('[data-n=b]'), bar: wrap.querySelector('.cbar i') };
  const { containerScene } = await import('./container3d.js');
  await containerScene({ wrap, stick, canvas, out, SMALL, REDUCED, DPR, runWhenVisible });
}

// =====================================================================
// 4. GLOBE: dotted earth, routes from İstanbul to the Gulf
// =====================================================================
async function globe() {
  const box = document.querySelector('.globe3d'); if (!box) return;
  const land = await (await fetch('js/land.json')).json();
  const canvas = box.querySelector('canvas'), labels = box.querySelector('.glabels');
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50); camera.position.set(0, 0, 4.0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dl = new THREE.DirectionalLight(0xFFF1D6, 1.6); dl.position.set(-3, 2, 4); scene.add(dl);

  const vec = (lat, lon, r = 1) => { const a = THREE.MathUtils.degToRad(lat), o = THREE.MathUtils.degToRad(lon); return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r); };
  const tilt = new THREE.Group(), spin = new THREE.Group(); tilt.add(spin); scene.add(tilt);
  const LAT0 = 30, LON0 = -6; tilt.rotation.x = THREE.MathUtils.degToRad(LAT0);
  spin.add(new THREE.Mesh(new THREE.SphereGeometry(0.995, 64, 48), new THREE.MeshStandardMaterial({ color: 0x11301F, roughness: 0.85, metalness: 0.1 })));
  // atmosphere
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.0, 64, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vP=mv.xyz; gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vP; void main(){ float f=pow(clamp(abs(dot(normalize(-vP),vN)),0.,1.),3.0); gl_FragColor=vec4(vec3(0.85,0.72,0.42)*f*0.55,f*0.5); }'
  }));
  atm.scale.setScalar(1.1); scene.add(atm);
  // land dots
  const n = land.length / 2, dot = new THREE.CircleGeometry(0.0095, 6);
  const inst = new THREE.InstancedMesh(dot, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9 }), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), zf = new THREE.Vector3(0, 0, 1), col = new THREE.Color();
  const hubs = [vec(50, 10), vec(27, 49), vec(41, -76), vec(41, 29)];
  for (let i = 0; i < n; i++) {
    const p = vec(land[i * 2], land[i * 2 + 1], 1.001);
    q.setFromUnitVectors(zf, p.clone().normalize());
    m4.compose(p, q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(i, m4);
    let near = 0; for (const h of hubs) near = Math.max(near, clamp(1 - p.distanceTo(h) / 0.3, 0, 1));
    col.set(0x6F8F78).lerp(new THREE.Color(GOLD2), near); inst.setColorAt(i, col);
  }
  spin.add(inst);
  // routes
  const IST = { n: 'İstanbul', lat: 41.01, lon: 28.98, o: 'b' };
  const DEST = [{ n: 'Berlin', lat: 52.52, lon: 13.4, o: 't' }, { n: 'Vienna', lat: 48.21, lon: 16.37, o: 'r' }, { n: 'London', lat: 51.51, lon: -0.13, o: 'l' }, { n: 'Paris', lat: 48.86, lon: 2.35, o: 'n' }, { n: 'Amsterdam', lat: 52.37, lon: 4.9, o: 'n' },
    { n: 'Kuwait', lat: 29.37, lon: 47.98, o: 't' }, { n: 'Riyadh', lat: 24.71, lon: 46.68, o: 'b' }, { n: 'Dubai', lat: 25.2, lon: 55.27, o: 'r' }, { n: 'Doha', lat: 25.29, lon: 51.53, o: 'n' },
    { n: 'Cairo', lat: 30.04, lon: 31.24, o: 'l' }, { n: 'New York', lat: 40.71, lon: -74.0, o: 't' }, { n: 'Toronto', lat: 43.65, lon: -79.38, o: 'l' }, { n: 'Lagos', lat: 6.52, lon: 3.38, o: 'n' }, { n: 'Mumbai', lat: 19.08, lon: 72.88, o: 'n' }];
  const arcMat = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uP: { value: 0 }, uA: { value: 1 } },
    vertexShader: 'varying float vU; void main(){ vU=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float uP; uniform float uA; varying float vU; void main(){ if(vU>uP) discard; float head=smoothstep(uP-0.12,uP,vU); vec3 c=mix(vec3(0.79,0.64,0.36),vec3(1.0,0.93,0.75),head); gl_FragColor=vec4(c,(0.55+0.45*head)*uA); }'
  });
  const a0 = vec(IST.lat, IST.lon);
  const arcs = DEST.map((d, i) => {
    const b = vec(d.lat, d.lon), pts = [], ang = a0.angleTo(b), lift = Math.min(0.22, 0.05 + ang * 0.2);
    for (let k = 0; k <= 48; k++) { const t = k / 48; const p = a0.clone().lerp(b, t).normalize().multiplyScalar(1 + Math.sin(Math.PI * t) * lift); pts.push(p); }
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.0055, 6), arcMat());
    spin.add(mesh); return { mesh, delay: i * 0.32 };
  });
  const glow = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(0.3, 'rgba(217,188,126,.8)'); gr.addColorStop(1, 'rgba(217,188,126,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const pins = [IST, ...DEST].map((d, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.copy(vec(d.lat, d.lon, 1.01)); s.scale.setScalar(i ? 0.07 : 0.11); spin.add(s);
    const el = document.createElement('div'); el.className = 'gl o' + d.o + (i ? '' : ' home'); el.textContent = d.n; labels.appendChild(el);
    return { s, el, d, i };
  });

  let rot = 0, drag = null, vel = 0;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: rot }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag) rot = clamp(drag.r + (e.clientX - drag.x) / canvas.clientWidth * 2.4, -1.6, 1.6); });
  canvas.addEventListener('pointerup', () => drag = null);
  const resize = () => sizeTo(renderer, camera, box);
  resize();
  box.classList.add('is3d');
  const wp = new THREE.Vector3(), camDir = new THREE.Vector3();
  runWhenVisible(box, (dt, t) => {
    const m = REDUCED ? 0 : 1;
    if (!drag) rot = lerp(rot, Math.sin(t * 0.15) * 0.55 * m, 0.02);
    spin.rotation.y = THREE.MathUtils.degToRad(-LON0) + rot; void vel;
    arcs.forEach(a => {
      const cyc = REDUCED ? 2 : ((t - a.delay) % 6.5 + 6.5) % 6.5;
      a.mesh.material.uniforms.uP.value = clamp(cyc / 1.6, 0, 1.02);
      a.mesh.material.uniforms.uA.value = 1 - clamp((cyc - 5.6) / 0.8, 0, 1);
    });
    const w = box.clientWidth, h = box.clientHeight;
    pins.forEach(p => {
      p.s.scale.setScalar((p.i ? 0.07 : 0.11) * (1 + 0.25 * Math.sin(t * 3 + p.i) * m));
      p.s.getWorldPosition(wp); camDir.copy(camera.position).sub(wp).normalize();
      const facing = wp.clone().normalize().dot(camDir);
      const v = wp.clone().project(camera);
      p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px)`;
      p.el.style.opacity = facing > 0.25 ? 1 : 0;
    });
    renderer.render(scene, camera);
  }, resize);
}

hero().catch(e => console.warn('hero3d', e));
const lazy = (sel, fn) => { const el = document.querySelector(sel); if (!el) return; const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fn().catch(e => console.warn(sel, e)); } }, { rootMargin: '600px' }); io.observe(el); };
lazy('.logo3d', logo);
lazy('.cscroll', container);
lazy('.globe3d', globe);
