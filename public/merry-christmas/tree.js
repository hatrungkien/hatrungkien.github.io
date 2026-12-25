// Particle tree. Exposes window.tree = { setMode, turn } for hands.js.
{
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scene'), msg = document.getElementById('msg');
const TAU = Math.PI * 2, H = 10, R = 4.1;       // tree height and base radius
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch { msg.textContent = 'This browser has 3D graphics (WebGL) turned off, so the tree cannot be drawn.'; }

if (renderer) {
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, .1, 200);
const world = new THREE.Group();
scene.add(world);

// ---- Particles: one position per shape, eased between on the CPU ----
const KIND = { gold: 0, red: 1, gift: 2 };
const groups = [
  { n: 4200, kind: 'gold', size: [.05, .12] },
  { n: 1000, kind: 'gold', size: [.09, .15], garland: true },
  { n: 210, kind: 'red', size: [.14, .25] },
  { n: 230, kind: 'gift', size: [.17, .29] },
];
const N = groups.reduce((s, g) => s + g.n, 0);
const shape = { tree: new Float32Array(N * 3), heart: new Float32Array(N * 3), boom: new Float32Array(N * 3) };
const pos = new Float32Array(N * 3), size = new Float32Array(N), kind = new Float32Array(N), seed = new Float32Array(N), pace = new Float32Array(N);

function treePoint(g, k) {
  if (g.garland) {                               // light string winding down the cone
    const t = Math.pow(k / g.n, .75), a = t * TAU * 6.5;
    const r = R * t + .05;
    return [Math.cos(a) * r + rnd(.07, -.07), H / 2 - t * H + rnd(.07, -.07), Math.sin(a) * r + rnd(.07, -.07)];
  }
  const t = g.kind === 'gold' ? Math.pow(Math.random(), 1.1) : Math.pow(rnd(1, .015), .72), a = rnd(TAU);
  const shell = g.kind === 'gold' ? Math.pow(Math.random(), .45) : rnd(1.04, .86);
  const r = R * t * shell * (1 + .06 * Math.sin(t * 40));
  return [Math.cos(a) * r, H / 2 - t * H - Math.random() * t * .5, Math.sin(a) * r];
}
function heartPoint(g) {
  const u = rnd(TAU), s = g.kind === 'gold' ? Math.pow(Math.random(), .38) : Math.sqrt(rnd(1, .1));
  const x = 16 * Math.sin(u) ** 3, y = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
  const z = Math.sqrt(Math.max(0, 1 - s * s)) * 2.4 * (Math.random() < .5 ? -1 : 1) + rnd(.25, -.25);
  return [x * s * .25, (y + 2) * s * .25 , z];
}
function boomPoint() {
  const a = rnd(TAU), c = rnd(1, -1), q = Math.sqrt(1 - c * c), r = 2.5 + 8 * Math.cbrt(Math.random());
  return [Math.cos(a) * q * r, c * r * .85, Math.sin(a) * q * r];
}
let i = 0;
for (const g of groups) for (let k = 0; k < g.n; k++, i++) {
  shape.tree.set(treePoint(g, k), i * 3);
  shape.heart.set(heartPoint(g), i * 3);
  shape.boom.set(boomPoint(), i * 3);
  size[i] = rnd(g.size[1], g.size[0]); kind[i] = KIND[g.kind]; seed[i] = Math.random(); pace[i] = rnd(3.6, 1.3);
}
pos.set(calm ? shape.tree : shape.boom);         // opens by gathering into the tree

const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

// Premultiplied output: alpha 0 adds light (glows), alpha 1 covers (gifts, baubles).
const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const uni = { uTime: { value: 0 }, uScale: { value: 1 }, uLove: { value: 0 }, uFall: { value: 0 }, uSnow: { value: 0 }, uDist: { value: 18 } };
const dots = new THREE.Points(geo, new THREE.ShaderMaterial({ ...blend, uniforms: uni,
  vertexShader: `
    attribute float aSize, aKind, aSeed;
    uniform float uTime, uScale, uDist;
    varying float vKind, vLight, vSeed;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.);
      float near = clamp((uDist + mv.z) / 9. + .5, 0., 1.);
      float tw = .72 + .28 * sin(uTime * (1. + aSeed * 3.) + aSeed * 60.);
      vKind = aKind; vSeed = aSeed;
      vLight = mix(.35, 1.15, near) * (aKind < .5 ? tw : 1.);
      gl_PointSize = max(aSize * uScale / -mv.z * (aKind < .5 ? 1.7 : 1.35), 1.6);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform float uLove;
    varying float vKind, vLight, vSeed;
    void main(){
      vec2 p = gl_PointCoord * 2. - 1.;
      float d = length(p);
      if (vKind < .5) {                          // gold light
        float a = smoothstep(.62, .3, d) + .35 * pow(max(0., 1. - d), 2.);
        vec3 c = mix(vec3(1., .62, .05), vec3(1., .88, .25), vSeed);
        c = mix(c, mix(vec3(1., .12, .3), vec3(1., .5, .6), vSeed), uLove);
        gl_FragColor = vec4(c * a * vLight, 0.);
      } else if (vKind < 1.5) {                  // red bauble
        float body = smoothstep(.68, .6, d);
        float lit = 1. - .75 * length(p - vec2(-.2, -.24));
        vec3 c = vec3(.95, .04, .03) * max(lit, .18) + vec3(1., .75, .6) * smoothstep(.2, .02, length(p - vec2(-.22, -.26)));
        gl_FragColor = vec4(c * body * vLight + vec3(.55, .02, 0.) * pow(max(0., 1. - d), 1.5) * .5, body);
      } else {                                   // gift with ribbon
        float box = max(abs(p.x), abs(p.y)), body = smoothstep(.62, .56, box);
        vec3 c = mix(vec3(1., .36, .02), vec3(.86, .1, .04), step(.6, vSeed));
        float rib = smoothstep(.17, .11, min(abs(p.x), abs(p.y)));
        c = mix(c * (1. - .35 * smoothstep(-.5, .6, p.y)), vec3(1., .86, .35), rib);
        gl_FragColor = vec4(c * body * vLight + vec3(1., .3, 0.) * pow(max(0., 1. - d), 2.) * .3, body);
      }
    }` }));
dots.frustumCulled = false;
world.add(dots);

// ---- Snow (switched by the button) and a pool of light under the tree ----
const S = 1500, sp = new Float32Array(S * 3), ss = new Float32Array(S);
for (let k = 0; k < S; k++) { sp.set([rnd(16, -16), rnd(9, -9), rnd(8, -14)], k * 3); ss[k] = Math.random(); }
const sg = new THREE.BufferGeometry();
sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
sg.setAttribute('aSeed', new THREE.BufferAttribute(ss, 1));
const snow = new THREE.Points(sg, new THREE.ShaderMaterial({ ...blend, uniforms: uni,
  vertexShader: `
    attribute float aSeed; uniform float uFall, uScale, uSnow; varying float vA;
    void main(){
      vec3 p = position;
      p.y = mod(p.y + 9. - uFall * (.8 + aSeed * 1.1), 18.) - 9.;
      p.x += sin(uFall * .7 + aSeed * 40.) * .6;
      vec4 mv = viewMatrix * vec4(p, 1.);
      vA = (.3 + aSeed * .6) * uSnow;
      gl_PointSize = max((.07 + aSeed * .13) * uScale / -mv.z, 1.4);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(vec3(1., .95, .88) * smoothstep(1., .2, d) * vA, 0.); }` }));
snow.frustumCulled = false;
scene.add(snow);

function glowTexture(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const pool = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({
  map: glowTexture([[0, 'rgba(255,140,20,.34)'], [.5, 'rgba(190,40,0,.13)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
pool.rotation.x = -Math.PI / 2; pool.position.y = -H / 2 - .5;
world.add(pool);

// ---- Star ----
const outline = new THREE.Shape();
for (let k = 0; k < 10; k++) {
  const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? .3 : .72;
  outline[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
}
const starGeo = new THREE.ExtrudeGeometry(outline, { depth: .06, bevelEnabled: true, bevelThickness: .14, bevelSize: .1, bevelSegments: 1 });
starGeo.center();
const star = new THREE.Group();
star.add(new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: 0xffd800, emissive: 0xd0a000, emissiveIntensity: .75, metalness: .25, roughness: .35, flatShading: true })));
const halo = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTexture([[0, 'rgba(255,240,150,.8)'], [.25, 'rgba(255,200,40,.32)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
halo.scale.setScalar(4);
star.add(halo);
world.add(star);
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 5, 8);
scene.add(key, new THREE.AmbientLight(0xffe0a0, .8));

// ---- State and input ----
let mode = 'tree', spin = 0, vel = 0, tilt = .1, zoom = 1, fit = 18, hand = null, love = 0, snowing = false, starSize = 1;
const buttons = [...document.querySelectorAll('[data-mode]')];
function setMode(m) {
  if (m === mode) return;
  mode = m;
  if (m === 'heart') spin = Math.atan2(Math.sin(spin), Math.cos(spin));  // shortest way to face front
  buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
}
buttons.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
addEventListener('keydown', e => {
  const m = { 1: 'boom', 2: 'heart', 3: 'tree' }[e.key];
  if (m) setMode(m);
  if (e.key.toLowerCase() === 's' && !e.repeat && !e.ctrlKey && !e.metaKey) toggleSnow();
  if (e.key === 'ArrowLeft') vel -= 1.5;
  if (e.key === 'ArrowRight') vel += 1.5;
});
const snowBtn = document.getElementById('b-snow');
function toggleSnow() {
  snowing = !snowing;
  snowBtn.setAttribute('aria-pressed', snowing);
  snowBtn.lastChild.data = snowing ? 'Stop the snow' : 'Let it snow';
}
snowBtn.addEventListener('click', toggleSnow);
const setZoom = z => zoom = Math.min(1.7, Math.max(.45, z));
const touches = new Map(); let pinch = 0;
const gap = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 2) pinch = gap(); });
canvas.addEventListener('pointermove', e => {
  const p = touches.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (touches.size === 2) { const g = gap(); if (g) setZoom(zoom * pinch / g); pinch = g; return; }
  spin += dx * .008; vel = dx * .3;
  tilt = Math.min(1, Math.max(-.35, tilt + dy * .004));
});
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => touches.delete(e.pointerId));
canvas.addEventListener('wheel', e => { e.preventDefault(); setZoom(zoom * Math.exp(e.deltaY * .001)); }, { passive: false });
window.tree = { setMode, turn: x => hand = x };   // x: -1..1 palm position, null when no hand

function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const tan = Math.tan(camera.fov * Math.PI / 360);
  const clear = Math.max(.5, 1 - 235 / h);        // room for the title and the controls
  fit = Math.max((H + 1.9) / 2 / tan / clear, 4.7 / (tan * camera.aspect)) + 1.5;
  camera.updateProjectionMatrix();
  uni.uScale.value = h * dpr / (2 * tan);
}
addEventListener('resize', resize); resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!calm) uni.uTime.value += dt;
  const time = uni.uTime.value, to = shape[mode], quick = mode === 'boom' ? 1.7 : 1;
  for (let j = 0; j < N; j++) {
    const k = 1 - Math.exp(-pace[j] * quick * dt), b = j * 3;
    const float = mode === 'boom' && !calm ? Math.sin(time * .7 + seed[j] * 50) * .35 : 0;
    pos[b] += (to[b] - pos[b]) * k;
    pos[b + 1] += (to[b + 1] + float - pos[b + 1]) * k;
    pos[b + 2] += (to[b + 2] - pos[b + 2]) * k;
  }
  geo.attributes.position.needsUpdate = true;

  const ease = 1 - Math.exp(-2.6 * dt);
  love += ((mode === 'heart') - love) * ease; uni.uLove.value = love;
  uni.uSnow.value += (snowing - uni.uSnow.value) * ease;
  snow.visible = uni.uSnow.value > .01;
  if (snow.visible) uni.uFall.value += dt;
  vel *= Math.exp(-2.5 * dt);
  if (!touches.size) {
    if (mode === 'heart') { spin += vel * dt + ((calm ? 0 : Math.sin(time * .8) * .45) + (hand || 0) * .6 - spin) * ease; }
    else spin += (vel + (hand === null ? (calm ? 0 : .3) : hand * 2.4)) * dt;
  }
  const beat = mode === 'heart' && !calm ? 1 + .035 * Math.pow(Math.max(0, Math.sin(time * 3.4)), 6) : 1;
  dots.scale.setScalar(beat);
  world.rotation.y = spin;

  starSize += ((mode === 'heart' ? 0 : 1) - starSize) * ease;
  star.scale.setScalar(Math.max(.001, starSize));
  star.position.y += ((mode === 'boom' ? 0 : H / 2 + .55) - star.position.y) * ease;
  star.rotation.y = -spin + (calm ? 0 : Math.sin(time * .9) * .5);
  halo.material.opacity = calm ? .85 : .8 + .2 * Math.sin(time * 2.2);
  pool.material.opacity = Math.max(0, 1 - love) * (mode === 'boom' ? .4 : 1);

  const dist = fit * zoom; uni.uDist.value = dist;
  camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist);
  camera.lookAt(0, .5 * (1 - love), 0);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
star.position.y = H / 2 + .55;
requestAnimationFrame(frame);
}
}
