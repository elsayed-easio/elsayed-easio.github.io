import * as THREE from './vendor/three.module.min.js';

const canvas = document.getElementById('gl');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = innerWidth < 760;
const N = small ? 3200 : 9000;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
} catch (e) { canvas.remove(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight, false);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 100);
camera.position.set(0, 0, 9);

/* ---------- target shapes ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const shapes = [];

// 0: neural globe (fibonacci sphere + inner core)
shapes.push(i => {
  if (i % 7 === 0) { const r = Math.cbrt(Math.random()) * 1.1, t = rnd(0, Math.PI * 2), p = Math.acos(rnd(-1, 1)); return [r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)]; }
  const k = i / N, y = 1 - k * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963;
  const R = 2.6 + rnd(-.04, .04);
  return [Math.cos(th) * rr * R, y * R, Math.sin(th) * rr * R];
});

// 1: "EAS" made of particles
const textPts = (() => {
  const c = document.createElement('canvas'), w = 600, h = 220; c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = '800 190px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('EAS', w / 2, h / 2 + 8);
  const d = g.getImageData(0, 0, w, h).data, pts = [];
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 128) pts.push([(x - w / 2) / 62, -(y - h / 2) / 62]);
  return pts;
})();
shapes.push(() => { const p = textPts[(Math.random() * textPts.length) | 0]; return [p[0] + rnd(-.03, .03), p[1] + rnd(-.03, .03), rnd(-.35, .35)]; });

// 2: flowing wave field (data stream)
shapes.push(i => { const cols = Math.round(Math.sqrt(N * 2.2)); const x = (i % cols) / cols * 16 - 8, z = Math.floor(i / cols) / (N / cols) * 8 - 6; return [x, -2.2, z]; });

// 3: double helix (DNA of a project)
shapes.push(i => { const t = (i / N) * Math.PI * 14 - Math.PI * 7, s = i % 2 ? Math.PI : 0, r = 1.4; return [t * .55, Math.cos(t + s) * r + rnd(-.06, .06), Math.sin(t + s) * r + rnd(-.06, .06)]; });

// 4: rising timeline column
shapes.push(i => { const a = rnd(0, Math.PI * 2), r = Math.pow(Math.random(), 2) * 2.4; return [Math.cos(a) * r, rnd(-5, 5), Math.sin(a) * r]; });

// 5: galaxy spiral
shapes.push(i => { const arm = i % 3, d = Math.pow(Math.random(), .6) * 4.6, a = d * 1.15 + arm * (Math.PI * 2 / 3) + rnd(-.25, .25); return [Math.cos(a) * d, rnd(-.18, .18) * (5 - d) * .3, Math.sin(a) * d]; });

const targets = shapes.map(f => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const p = f(i); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } return a; });

/* per-shape placement: x offset, y offset, scale, rotation speed, opacity */
const place = [
  { x: small ? 0 : 2.6, y: small ? 1.6 : 0, s: small ? .72 : 1, rot: .12, o: 1, tilt: .25 },
  { x: small ? 0 : 3.2, y: small ? 2.4 : 0, s: small ? .55 : 1, rot: 0, o: .95, tilt: 0 },
  { x: 0, y: 0, s: 1, rot: 0, o: .55, tilt: 0 },
  { x: 0, y: 0, s: small ? .6 : 1, rot: .05, o: .5, tilt: .2 },
  { x: small ? 0 : -3.8, y: 0, s: 1, rot: .08, o: .45, tilt: 0 },
  { x: 0, y: -.4, s: 1.1, rot: .06, o: .9, tilt: .9 },
];

/* ---------- geometry ---------- */
const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = new Float32Array(N), sz = new Float32Array(N);
const c1 = new THREE.Color('#3fd6ff'), c2 = new THREE.Color('#3d8bff'), c3 = new THREE.Color('#7b5cff'), cw = new THREE.Color('#ffffff');
for (let i = 0; i < N; i++) {
  pos[i * 3] = rnd(-12, 12); pos[i * 3 + 1] = rnd(-8, 8); pos[i * 3 + 2] = rnd(-10, 4);
  const t = Math.random(), c = t < .45 ? c1.clone().lerp(c2, t / .45) : c2.clone().lerp(c3, (t - .45) / .55);
  if (Math.random() < .06) c.lerp(cw, .7);
  col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  seed[i] = Math.random(); sz[i] = Math.random() < .04 ? rnd(2.2, 3.4) : rnd(.6, 1.4);
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));

const mat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
  uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uOpacity: { value: 1 }, uMouse: { value: new THREE.Vector3(99, 99, 0) } },
  vertexShader: `
    uniform float uTime; uniform float uPx; uniform vec3 uMouse;
    attribute float aSeed; attribute float aSize;
    varying vec3 vColor; varying float vTw;
    void main(){
      vec3 p = position;
      p += 0.06 * vec3(sin(uTime*.7 + aSeed*40.), cos(uTime*.6 + aSeed*30.), sin(uTime*.5 + aSeed*20.));
      vec4 mv = modelViewMatrix * vec4(p,1.);
      vec4 wp = modelMatrix * vec4(p,1.);
      float d = distance(wp.xy, uMouse.xy);
      float push = smoothstep(1.6, 0., d);
      mv.xy += normalize(wp.xy - uMouse.xy + 0.0001) * push * .55;
      gl_Position = projectionMatrix * mv;
      vTw = .65 + .35 * sin(uTime*2. + aSeed*60.);
      gl_PointSize = aSize * uPx * (34. / -mv.z) * (1. + push*1.4);
      vColor = color + push * .35;
    }`,
  fragmentShader: `
    uniform float uOpacity; varying vec3 vColor; varying float vTw;
    void main(){
      float d = length(gl_PointCoord - .5);
      float a = smoothstep(.5, 0., d); a *= a;
      gl_FragColor = vec4(vColor, a * uOpacity * vTw);
    }`
});
const points = new THREE.Points(geo, mat);
const group = new THREE.Group(); group.add(points); scene.add(group);

/* connecting lines for the globe (neural network look) */
const LN = small ? 160 : 420;
const lpos = new Float32Array(LN * 6);
const lgeo = new THREE.BufferGeometry(); lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
const lmat = new THREE.LineBasicMaterial({ color: 0x3d8bff, transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false });
const lines = new THREE.LineSegments(lgeo, lmat); group.add(lines);
const pairs = []; for (let k = 0; k < LN; k++) { const a = (Math.random() * N) | 0; let b = a + 1 + ((Math.random() * 40) | 0); if (b >= N) b = a - 3; pairs.push([a, b]); }

/* ---------- state ---------- */
let cur = 0, pl = { ...place[0] }, mouse = { x: 0, y: 0, tx: 0, ty: 0 }, rotY = 0;
const sections = [...document.querySelectorAll('[data-shape]')];
const io = new IntersectionObserver(es => {
  es.forEach(en => { if (en.isIntersecting) cur = +en.target.dataset.shape; });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach(s => io.observe(s));

addEventListener('pointermove', e => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = -(e.clientY / innerHeight) * 2 + 1; }, { passive: true });
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
});

const ray = new THREE.Vector3();
const clock = new THREE.Clock();
let visible = true;
document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

function frame() {
  requestAnimationFrame(frame);
  if (!visible) return;
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  const T = targets[cur], P = place[cur];
  const k = reduce ? 1 : 1 - Math.pow(.0009, dt);           // smooth morph speed
  for (let i = 0; i < N * 3; i++) pos[i] += (T[i] - pos[i]) * k * (0.55 + seed[(i / 3) | 0] * .9);
  // wave animation for shape 2
  if (cur === 2) for (let i = 0; i < N; i++) { const x = pos[i * 3], z = pos[i * 3 + 2]; pos[i * 3 + 1] += ((Math.sin(x * .6 + t * 1.2) * .6 + Math.cos(z * .8 + t) * .4 - 2.2) - pos[i * 3 + 1]) * .08; }
  geo.attributes.position.needsUpdate = true;

  for (const key of ['x', 'y', 's', 'o', 'tilt']) pl[key] += (P[key] - pl[key]) * (1 - Math.pow(.02, dt));
  rotY += P.rot * dt * (reduce ? 0 : 1);
  mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;

  group.position.set(pl.x, pl.y, 0);
  group.scale.setScalar(pl.s);
  group.rotation.y = rotY + mouse.x * .35;
  group.rotation.x = pl.tilt * .6 + -mouse.y * .2;
  mat.uniforms.uOpacity.value = pl.o;
  mat.uniforms.uTime.value = t;

  // mouse position projected on z=0 plane in world space
  ray.set(mouse.tx, mouse.ty, .5).unproject(camera).sub(camera.position).normalize();
  const dist = -camera.position.z / ray.z;
  mat.uniforms.uMouse.value.copy(camera.position).add(ray.multiplyScalar(dist));

  // network lines only on the globe
  const lo = cur === 0 ? .22 : 0; lmat.opacity += (lo - lmat.opacity) * .05;
  if (lmat.opacity > .01) {
    for (let k2 = 0; k2 < LN; k2++) { const [a, b] = pairs[k2]; lpos.set(pos.subarray(a * 3, a * 3 + 3), k2 * 6); lpos.set(pos.subarray(b * 3, b * 3 + 3), k2 * 6 + 3); }
    lgeo.attributes.position.needsUpdate = true;
  }
  camera.position.x += (mouse.x * .4 - camera.position.x) * .03;
  camera.position.y += (mouse.y * .3 - camera.position.y) * .03;
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}
frame();
