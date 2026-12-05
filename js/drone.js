// Innovating Kids — "Arma tu drone": simulador de armado y vuelo (clase de 45 min, 9 misiones).
// Estilo taller tipo PC Building Simulator: inventario, herramientas, armado en 3D, configurador,
// prueba en banco y vuelo en un campo. Guarda estrellas en este navegador y en el portal (progreso.js).
import * as THREE from 'three';
import { OrbitControls } from '../vendor/addons/controls/OrbitControls.js';
import { RoomEnvironment } from '../vendor/addons/environments/RoomEnvironment.js';
import * as M from './drone-modelos.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sfx = (n) => { try { window.IKAudio && window.IKAudio.play(n); } catch (e) { /* sin audio */ } };
const TOTAL = 9, KEY = 'ik-drone-v1', JUEGO = 'drone';
const MNAME = ['Motor 1 (atrás derecha)', 'Motor 2 (frente derecha)', 'Motor 3 (atrás izquierda)', 'Motor 4 (frente izquierda)'];
const MSHORT = ['M1', 'M2', 'M3', 'M4'];

// ---------- catálogo de piezas (inventario) ----------
const PARTS = {
  marco: { name: 'Marco 5" de fibra de carbono', spec: '220 mm · 110 g', g: 110, icon: 'marco', info: 'Es el esqueleto del drone. La fibra de carbono es ligera y muy resistente a los golpes. Sus 4 brazos sostienen los motores.' },
  motor: { name: 'Motor sin escobillas 2207 1900KV', spec: '32 g · empuje 1.15 kg', g: 32, icon: 'motor', info: 'Convierte la electricidad en giro. "2207" es su tamaño (22 mm de ancho, 7 mm de alto) y "KV" indica cuántas vueltas da por cada voltio.' },
  motorG: { name: 'Motor 2806 1300KV', spec: '55 g · para drones de 7"', g: 55, icon: 'motor', wrong: 'Este motor es para drones de 7 pulgadas: es muy pesado y no coincide con los agujeros del brazo de un marco de 5". Elige el 2207.' },
  esc: { name: 'ESC 4 en 1 · 45 A', spec: '12 g', g: 12, icon: 'placa', info: 'El variador (ESC) controla la velocidad de cada motor. Recibe órdenes de la controladora y les manda la energía de la batería.' },
  fc: { name: 'Controladora de vuelo F7', spec: '8 g · giroscopio', g: 8, icon: 'placa', info: 'Es el cerebro. Su giroscopio mide la inclinación miles de veces por segundo y corrige los motores para que el drone se mantenga estable.' },
  rx: { name: 'Receptor de radio 2.4 GHz', spec: '3 g · 2 antenas', g: 3, icon: 'receptor', info: 'Recibe las órdenes del control remoto (radiocontrol) y se las pasa a la controladora.' },
  cam: { name: 'Cámara FPV', spec: '15 g', g: 15, icon: 'camara', info: 'Manda video en vivo a los goggles del piloto. FPV significa "vista en primera persona".' },
  propCW: { name: 'Hélice 5" tripala (giro horario)', spec: 'amarilla · 4 g', g: 4, icon: 'helice', color: '#F2C508', info: 'Empuja el aire hacia abajo para levantar el drone. Hay hélices para giro horario y para giro antihorario.' },
  propCCW: { name: 'Hélice 5" tripala (giro antihorario)', spec: 'roja · 4 g', g: 4, icon: 'helice', color: '#E94945' },
  prop7: { name: 'Hélice 7"', spec: 'demasiado grande', g: 7, icon: 'helice', color: '#9089C1', wrong: 'Una hélice de 7" es más larga que la distancia entre motores de este marco: las puntas chocarían entre sí. Usa hélices de 5".' },
  bat: { name: 'Batería LiPo', spec: 'elige en la misión 6', g: 0, icon: 'bateria', info: 'La batería LiPo guarda la energía. Se describe por celdas (4S = 4 celdas = 14.8 V) y capacidad (mAh): más capacidad = más vuelo, pero más peso.' },
};
const BATS = [
  { id: 'b1', name: 'LiPo 1S 450 mAh', cells: '1S', mah: 450, g: 12, volt: 3.7, color: '#6b7a86', size: [0.45, 0.16, 0.14], why: 'Solo tiene 1 celda (3.7 V): los motores apenas girarían y el drone no podría despegar. Necesitas 4S.' },
  { id: 'b2', name: 'LiPo 4S 850 mAh', cells: '4S', mah: 850, g: 110, volt: 14.8, color: '#0D5085', size: [0.62, 0.3, 0.26] },
  { id: 'b3', name: 'LiPo 4S 1300 mAh', cells: '4S', mah: 1300, g: 170, volt: 14.8, color: '#254E64', size: [0.75, 0.35, 0.32] },
  { id: 'b4', name: 'LiPo 6S 1800 mAh', cells: '6S', mah: 1800, g: 290, volt: 22.2, color: '#7a2b2b', size: [0.85, 0.38, 0.36], why: '6S son 22.2 V: demasiado voltaje para motores de 1900KV. Girarían tan rápido que se sobrecalentarían y podrían quemarse.' },
];
const BASE_G = 110 + 4 * 32 + 12 + 8 + 3 + 15 + 4 * 4 + 22; // marco, motores, ESC, FC, receptor, cámara, hélices, cables y tornillos
const THRUST_G = 4 * 1150;

// ---------- estado ----------
let saved = { stars: {} };
try { saved = Object.assign({ stars: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* sin almacenamiento */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* sin almacenamiento */ } emitProgress(); }
function emitProgress() { document.dispatchEvent(new CustomEvent('ik:progreso', { detail: { juego: JUEGO, niveles: saved.stars, total: TOTAL } })); }
document.addEventListener('ik:progreso-remoto', (e) => {
  const n = (e.detail && e.detail.niveles) || {}; let ch = false;
  Object.keys(n).forEach((k) => { if ((+n[k] || 0) > (saved.stars[k] || 0)) { saved.stars[k] = +n[k]; ch = true; } });
  if (ch) { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (er) { /* */ } renderLevels(); }
});

const B = { motors: [0, 0, 0, 0], screws: [0, 0, 0, 0], esc: 0, fc: 0, stack: 0, top: 0, cam: 0, rx: 0, solder: [0, 0, 0, 0], xt60: 0, rxPlug: 0, dirs: [null, null, null, null], props: [null, null, null, null], bat: null, propsOff: 0, batOn: 0 };
function resetBuild() { Object.assign(B, { motors: [0, 0, 0, 0], screws: [0, 0, 0, 0], esc: 0, fc: 0, stack: 0, top: 0, cam: 0, rx: 0, solder: [0, 0, 0, 0], xt60: 0, rxPlug: 0, dirs: [null, null, null, null], props: [null, null, null, null], bat: null, propsOff: 0, batOn: 0 }); }
// Deja el drone como si las misiones anteriores ya estuvieran hechas
function buildUpTo(mi) {
  resetBuild();
  if (mi > 1) Object.assign(B, { motors: [1, 1, 1, 1], screws: [1, 1, 1, 1], esc: 1, fc: 1, stack: 1, top: 1, cam: 1 });
  if (mi > 2) Object.assign(B, { solder: [1, 1, 1, 1], xt60: 1, rx: 1, rxPlug: 1 });
  if (mi > 3) B.dirs = ['CW', 'CCW', 'CCW', 'CW'];
  if (mi > 4) B.props = ['CW', 'CCW', 'CCW', 'CW'];
  if (mi > 5) B.bat = saved.bat || 'b3';
}
const batSpec = () => BATS.find((b) => b.id === B.bat) || BATS[2];
function totalG() { return BASE_G + (B.bat ? batSpec().g : 0); }
function flightMin(b) { const w = BASE_G + b.g, hoverA = 14 * Math.pow(w / 480, 1.5); return (b.mah / 1000 * 0.8) / hoverA * 60; }

// ---------- escena 3D ----------
const wrap = $('dr-canvas-wrap');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.prepend(renderer.domElement);
renderer.domElement.setAttribute('aria-label', 'Vista 3D del taller y del drone');
renderer.domElement.setAttribute('role', 'img');
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// Taller
const shop = new THREE.Scene(); shop.background = new THREE.Color(0x1d2a33); shop.environment = envTex; shop.environmentIntensity = 0.6;
shop.fog = new THREE.Fog(0x1d2a33, 14, 30);
const lamp = new THREE.SpotLight(0xfff1dc, 60, 20, 0.7, 0.5, 1.4); lamp.position.set(-1.5, 6, 2.5); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0004;
shop.add(lamp, new THREE.HemisphereLight(0xcfe3ff, 0x3a2a1a, 0.6));
const rim = new THREE.DirectionalLight(0x9fd3ff, 0.8); rim.position.set(3, 3, -4); shop.add(rim);
shop.add(M.workbench());
const shopCam = new THREE.PerspectiveCamera(38, 1, 0.05, 80); shopCam.position.set(2.6, 3.0, 3.6);
const controls = new OrbitControls(shopCam, renderer.domElement);
controls.target.set(0, 0.25, 0.1); controls.enableDamping = true; controls.minDistance = 2; controls.maxDistance = 8; controls.maxPolarAngle = Math.PI * 0.47; controls.enablePan = false; controls.update();
const droneRoot = new THREE.Group(); droneRoot.position.y = 0.12; shop.add(droneRoot);
const ghosts = new THREE.Group(); droneRoot.add(ghosts);
const inspectRoot = new THREE.Group(); inspectRoot.position.set(0, 0.6, 0.4); shop.add(inspectRoot);

// Campo
const sky = new THREE.Scene(); sky.background = new THREE.Color(0x9ecfee); sky.fog = new THREE.Fog(0x9ecfee, 60, 190); sky.environment = envTex; sky.environmentIntensity = 0.5;
const sun = new THREE.DirectionalLight(0xfff4e0, 2.6); sun.position.set(20, 30, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 80 });
sky.add(sun, sun.target, new THREE.HemisphereLight(0xcfe9ff, 0x4a6b2a, 0.9), M.field());
const flyCam = new THREE.PerspectiveCamera(60, 1, 0.05, 400);
const flyGroup = new THREE.Group(); sky.add(flyGroup);
let mode = 'shop';

function resize() {
  const w = wrap.clientWidth || 600, h = wrap.clientHeight || 400;
  renderer.setSize(w, h, false); shopCam.aspect = flyCam.aspect = w / h; shopCam.updateProjectionMatrix(); flyCam.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);

// ---------- construir el drone según el estado ----------
let parts = {}; // referencias a mallas
let spin = [0, 0, 0, 0]; // velocidad de giro de cada motor (prueba en banco / vuelo)
function arrowFor(dir) {
  const g = new THREE.Group(), col = dir === 'CW' ? 0xf2c508 : 0xe94945, mat = new THREE.MeshBasicMaterial({ color: col });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 40, Math.PI * 1.5), mat); arc.rotation.x = -Math.PI / 2; g.add(arc);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 12), mat);
  // punta al final del arco
  const end = Math.PI * 1.5; cone.position.set(Math.cos(end) * 0.24, 0, -Math.sin(end) * 0.24); cone.rotation.z = -Math.PI / 2; cone.rotation.y = -end;
  g.add(cone); if (dir === 'CCW') g.scale.x = -1; return g;
}
function rebuild(opts = {}) {
  while (droneRoot.children.length > 1) droneRoot.remove(droneRoot.children[1]);
  parts = { motors: [], props: [], screws: [], arrows: [] };
  const add = (o) => { droneRoot.add(o); return o; };
  add(M.frame());
  M.MOTOR_POS.forEach((p, i) => {
    if (!B.motors[i]) return;
    const m = M.motor(i % 2 ? 'red' : 'red'); m.position.copy(p).setY(0.045); add(m); parts.motors[i] = m;
    const s = M.screws(4, 0.07); s.position.copy(p).setY(-0.005); s.rotation.x = Math.PI; s.scale.y = 1; add(s);
    s.children.forEach((sc) => { sc.position.y = B.screws[i] ? 0 : -0.06; });
    s.userData.screwFor = i; parts.screws[i] = s;
    if (B.props[i]) { const pr = M.prop(B.props[i]); pr.position.copy(p).setY(0.33); pr.userData.motor = i; add(pr); parts.props[i] = pr; m.getObjectByName('tuerca').visible = true; }
    if ((opts.arrows || B.dirs[i]) && B.dirs[i] && opts.arrows) { const a = arrowFor(B.dirs[i]); a.position.copy(p).setY(0.42); add(a); parts.arrows[i] = a; }
    if (B.solder[i]) {
      const d = p.clone().normalize();
      ['black', 'black', 'black'].forEach((c, k) => {
        const off = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar((k - 1) * 0.03);
        const w = M.wire([p.clone().multiplyScalar(0.86).add(off).setY(0.07), p.clone().multiplyScalar(0.55).add(off).setY(0.07), d.clone().multiplyScalar(0.2).add(off).setY(0.1)], c, 0.009);
        add(w);
      });
      const blob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), M.mats().solder); blob.position.copy(d.multiplyScalar(0.15)).setY(0.11); add(blob);
    }
  });
  if (B.esc) { const e = M.esc(); e.position.y = 0.09; add(e); parts.esc = e; }
  if (B.fc) { const f = M.fc(); f.position.y = 0.22; add(f); parts.fc = f; }
  if (B.stack) { const s = M.screws(4, 0.21); s.position.y = 0.235; add(s); }
  if (B.top) add(M.topPlate());
  if (B.cam) { const c = M.camera(); c.position.set(0, 0.2, -0.42); add(c); }
  if (B.rx) { const r = M.receiver(); r.position.set(0, 0.12, 0.38); add(r); }
  if (B.rxPlug) { add(M.wire([new THREE.Vector3(0, 0.14, 0.32), new THREE.Vector3(0.06, 0.2, 0.22), new THREE.Vector3(0.05, 0.24, 0.1)], 'yellow', 0.007)); }
  if (B.xt60) {
    add(M.wire([new THREE.Vector3(-0.02, 0.1, 0.17), new THREE.Vector3(-0.03, 0.12, 0.45), new THREE.Vector3(-0.05, 0.25, 0.6)], 'red', 0.016));
    add(M.wire([new THREE.Vector3(0.02, 0.1, 0.17), new THREE.Vector3(0.03, 0.12, 0.45), new THREE.Vector3(0.05, 0.25, 0.6)], 'black', 0.016));
    const xt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.1), M.mats().xt60); xt.position.set(0, 0.27, 0.66); add(xt);
  }
  if (B.bat) { const b = M.battery(batSpec()); b.rotation.y = Math.PI / 2; b.position.y = 0.4 + b.userData.h / 2; add(b); parts.bat = b; }
  if (opts.noProps) parts.props.forEach((p) => p && (p.visible = false));
}

// ---------- fantasmas (lugares donde se puede instalar) ----------
function clearGhosts() { while (ghosts.children.length) ghosts.remove(ghosts.children[0]); }
function ghostAt(pos, geo, data) { const g = new THREE.Mesh(geo, M.mats().ghost.clone()); g.position.copy(pos); g.userData = data; ghosts.add(g); return g; }
function showGhosts(kind) {
  clearGhosts();
  const cylG = (r, h) => new THREE.CylinderGeometry(r, r, h, 24);
  if (kind === 'motor') M.MOTOR_POS.forEach((p, i) => { if (!B.motors[i]) ghostAt(p.clone().setY(0.12), cylG(0.15, 0.2), { slot: 'motor', i }); });
  if (kind === 'screw') M.MOTOR_POS.forEach((p, i) => { if (B.motors[i] && !B.screws[i]) ghostAt(p.clone().setY(-0.03), cylG(0.12, 0.05), { slot: 'screw', i }); });
  if (kind === 'esc') ghostAt(new THREE.Vector3(0, 0.09, 0), new THREE.BoxGeometry(0.36, 0.04, 0.36), { slot: 'esc' });
  if (kind === 'fc') ghostAt(new THREE.Vector3(0, 0.22, 0), new THREE.BoxGeometry(0.36, 0.04, 0.36), { slot: 'fc' });
  if (kind === 'stack') ghostAt(new THREE.Vector3(0, 0.25, 0), new THREE.BoxGeometry(0.5, 0.05, 0.5), { slot: 'stack' });
  if (kind === 'cam') ghostAt(new THREE.Vector3(0, 0.2, -0.42), new THREE.BoxGeometry(0.26, 0.26, 0.24), { slot: 'cam' });
  if (kind === 'rx') ghostAt(new THREE.Vector3(0, 0.13, 0.38), new THREE.BoxGeometry(0.16, 0.06, 0.2), { slot: 'rx' });
  if (kind === 'solder') M.MOTOR_POS.forEach((p, i) => { if (!B.solder[i]) ghostAt(p.clone().normalize().multiplyScalar(0.15).setY(0.11), new THREE.SphereGeometry(0.06, 16, 10), { slot: 'solder', i }); });
  if (kind === 'prop') M.MOTOR_POS.forEach((p, i) => { if (!B.props[i]) ghostAt(p.clone().setY(0.33), cylG(0.4, 0.02), { slot: 'prop', i }); });
  if (kind === 'bat') ghostAt(new THREE.Vector3(0, 0.58, 0), new THREE.BoxGeometry(0.4, 0.34, 0.8), { slot: 'bat' });
}

// animación de instalación (la pieza baja desde arriba)
const anims = [];
function dropIn(obj) { if (!obj) return; const y = obj.position.y; obj.position.y = y + 0.9; anims.push({ obj, y, t: 0 }); }

// ---------- selección con el ratón / dedo ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || mode !== 'shop') return;
  const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null;
  if (moved > 8) return;
  const r = renderer.domElement.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, shopCam);
  const hit = ray.intersectObjects(ghosts.children, false)[0];
  if (hit) onSlot(hit.object.userData);
});

// ---------- interfaz ----------
const ui = {
  kicker: $('dr-kicker'), title: $('dr-title'), levels: $('dr-levels'), goal: $('dr-goal'), steps: $('dr-steps'), panel: $('dr-panel'),
  hint: $('dr-hint'), inv: $('dr-inv'), tools: $('dr-tools'), msg: $('dr-msg'), overlay: $('dr-overlay'), tutor: $('dr-tutor-text'), timer: $('dr-timer'),
  hud: $('dr-hud'), pads: $('dr-pads'), invWrap: $('dr-inv-wrap'),
};
const ICONS = {
  motor: '<svg viewBox="0 0 48 48"><rect x="10" y="26" width="28" height="10" rx="3" fill="#2a2d33"/><rect x="11" y="12" width="26" height="16" rx="4" fill="#d8262f"/><rect x="21" y="5" width="6" height="9" fill="#b8bec6"/></svg>',
  marco: '<svg viewBox="0 0 48 48"><path d="M8 8l32 32M40 8L8 40" stroke="#2b2f35" stroke-width="7" stroke-linecap="round"/><rect x="17" y="15" width="14" height="18" rx="4" fill="#3a3f46"/></svg>',
  placa: '<svg viewBox="0 0 48 48"><rect x="7" y="7" width="34" height="34" rx="3" fill="#123d22"/><rect x="18" y="18" width="12" height="12" fill="#111"/><circle cx="12" cy="12" r="2.5" fill="#d9b44a"/><circle cx="36" cy="12" r="2.5" fill="#d9b44a"/><circle cx="12" cy="36" r="2.5" fill="#d9b44a"/><circle cx="36" cy="36" r="2.5" fill="#d9b44a"/></svg>',
  receptor: '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="18" rx="2" fill="#9fd3e8"/><path d="M20 18L10 6M28 18l10-12" stroke="#1a1a1a" stroke-width="2.5"/></svg>',
  camara: '<svg viewBox="0 0 48 48"><rect x="11" y="13" width="22" height="22" rx="3" fill="#1c1e22"/><circle cx="22" cy="24" r="7" fill="#0b1020" stroke="#555" stroke-width="2"/><rect x="33" y="17" width="6" height="14" fill="#d8262f"/></svg>',
  helice: '<svg viewBox="0 0 48 48"><g fill="currentColor"><path d="M24 24C26 12 34 6 38 8 36 14 30 20 24 24z"/><path d="M24 24C14 26 8 34 10 38 16 36 22 30 24 24z" /><path d="M24 24c4 8 14 10 16 8-2-6-10-10-16-8z"/></g><circle cx="24" cy="24" r="4" fill="#222"/></svg>',
  bateria: '<svg viewBox="0 0 48 48"><rect x="6" y="14" width="32" height="20" rx="3" fill="#0D5085"/><rect x="6" y="28" width="32" height="6" fill="#F2C508"/><rect x="38" y="20" width="6" height="8" fill="#c62828"/></svg>',
};
const TOOLS = [
  { id: 'mano', name: 'Mano', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3 14.5a1.6 1.6 0 0 1 2.6-1.8L8 15"/></svg>' },
  { id: 'desarmador', name: 'Desarmador', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 10l6-6M4 20l3-3M7 17l7-7 3 3-7 7z"/></svg>' },
  { id: 'cautin', name: 'Cautín', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 21l5-5M8 16l3-3 2 2-3 3zM11 13l8-8 2 2-8 8"/></svg>' },
];
let tool = 'mano', selPart = null;

function tutor(text) { ui.tutor.textContent = text; }
let msgT = 0;
function msg(text, kind = 'info') { ui.msg.textContent = text; ui.msg.className = 'dr-msg is-' + kind; ui.msg.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => { ui.msg.hidden = true; }, kind === 'bad' ? 6000 : 3500); }
function renderTools(show) {
  ui.tools.hidden = !show;
  ui.tools.innerHTML = TOOLS.map((t) => `<button type="button" class="dr-tool" data-tool="${t.id}" aria-pressed="${tool === t.id}" title="${t.name}">${t.icon}<span>${t.name}</span></button>`).join('');
}
ui.tools.addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (!b) return; tool = b.dataset.tool; sfx('click'); renderTools(true); if (cur.onTool) cur.onTool(); });
function renderInv(list) {
  ui.invWrap.hidden = !list || !list.length;
  if (!list) return;
  ui.inv.innerHTML = list.map((k) => { const p = PARTS[k] || {}; return `<button type="button" class="dr-card" data-part="${k}" aria-pressed="${selPart === k}"><span class="dr-card-ico" style="color:${p.color || '#F2C508'}">${ICONS[p.icon] || ''}</span><span class="dr-card-name">${esc(p.name)}</span><span class="dr-card-spec">${esc(p.spec || '')}</span></button>`; }).join('');
}
ui.inv.addEventListener('click', (e) => { const b = e.target.closest('[data-part]'); if (!b) return; sfx('click'); if (cur.onPart) cur.onPart(b.dataset.part); });

// ---------- misiones ----------
let mi = 0, step = 0, errors = 0, cur = {}, missionStart = 0;
const MISSIONS = [
  { title: 'Conoce las piezas', minutes: 6, tutor: '¡Hola! Soy la Capitana Hélice. Hoy vamos a armar un drone de carreras de 5 pulgadas desde cero. Primero, inspecciona cada pieza del inventario: tócala para verla de cerca.', goal: 'Inspecciona las 8 piezas y responde el cuestionario del taller.', steps: ['Inspecciona las piezas', 'Responde el cuestionario'], run: missionParts },
  { title: 'Monta motores y torre', minutes: 7, tutor: 'Ahora sí, ¡manos a la obra! Elige el motor correcto del inventario y colócalo en cada brazo. Ojo: hay un motor que no es para este marco.', goal: 'Instala los 4 motores, atorníllalos, monta la torre electrónica (ESC y controladora) y la cámara.', steps: ['Instala los 4 motores', 'Atornilla los motores', 'Instala el ESC 4 en 1', 'Instala la controladora', 'Atornilla la torre', 'Instala la cámara'], run: missionAssemble },
  { title: 'Cableado y soldadura', minutes: 6, tutor: 'Hora de soldar. Toma el cautín y une los cables de cada motor con las pistas doradas del ESC. ¡Con cuidado, que el cautín está muy caliente!', goal: 'Suelda los 4 motores al ESC, conecta el cable de batería con la polaridad correcta y conecta el receptor.', steps: ['Suelda los 4 motores', 'Cable de batería (+ y −)', 'Instala y conecta el receptor'], run: missionWiring },
  { title: 'Configura los motores', minutes: 3, tutor: 'Si los 4 motores giraran igual, el drone daría vueltas como trompo. Abre el configurador y elige el giro de cada motor.', goal: 'En el configurador, elige el sentido de giro de cada motor para que el drone no gire sobre sí mismo.', steps: ['Elige el giro de los 4 motores', 'Guarda la configuración'], run: missionConfig },
  { title: 'Instala las hélices', minutes: 3, tutor: 'Cada hélice debe coincidir con el giro de su motor: amarillas para giro horario y rojas para antihorario.', goal: 'Pon en cada motor la hélice que corresponde a su sentido de giro.', steps: ['Instala las 4 hélices'], run: missionProps },
  { title: 'Batería y peso', minutes: 4, tutor: 'La batería es la pieza más pesada. Elige una que dé energía suficiente sin hacer al drone demasiado pesado.', goal: 'Elige la batería con mejor equilibrio entre peso, empuje y tiempo de vuelo, e instálala.', steps: ['Compara baterías', 'Instala la batería'], run: missionBattery },
  { title: 'Prueba en banco', minutes: 5, tutor: 'Antes de volar, los pilotos prueban los motores en el banco… ¡siempre sin hélices! Sigue el protocolo de seguridad.', goal: 'Haz la prueba de motores siguiendo el protocolo de seguridad y corrige el motor que gire al revés.', steps: ['Quita las hélices', 'Conecta la batería', 'Prueba cada motor', 'Corrige el motor que falla', 'Desconecta y pon hélices'], run: missionBench },
  { title: 'Primer vuelo', minutes: 5, tutor: '¡Al campo! Usa el acelerador para despegar y mantener el drone flotando entre 1.5 y 3 metros durante 5 segundos. Luego aterriza suave.', goal: 'Despega, flota entre 1.5 y 3 m durante 5 segundos y aterriza suavemente.', steps: ['Despega', 'Flota 5 segundos', 'Aterriza suave'], run: missionHover },
  { title: 'Misión final', minutes: 6, tutor: 'Última misión: revisa la lista de seguridad, pasa por los 3 aros y aterriza en la base H.', goal: 'Completa la lista de seguridad, cruza los 3 aros y aterriza en la base.', steps: ['Lista de seguridad', 'Cruza los 3 aros', 'Aterriza en la base'], run: missionFinal },
];
const maxOpen = () => { let n = 0; while (n < TOTAL - 1 && saved.stars[n]) n++; return n; };

function renderLevels() {
  const open = maxOpen();
  ui.levels.innerHTML = MISSIONS.map((m, i) => {
    const s = saved.stars[i] || 0, locked = i > open;
    return `<li><button type="button" class="dr-lv${i === mi ? ' is-cur' : ''}" data-lv="${i}" ${locked ? 'disabled' : ''} aria-label="Misión ${i + 1}: ${esc(m.title)}${s ? ', ' + s + ' estrellas' : ''}${locked ? ', bloqueada' : ''}" ${i === mi ? 'aria-current="step"' : ''}><span>${i + 1}</span><i>${'★'.repeat(s)}${'☆'.repeat(s ? 3 - s : 0)}</i></button></li>`;
  }).join('');
}
ui.levels.addEventListener('click', (e) => { const b = e.target.closest('[data-lv]'); if (b && !b.disabled) startMission(+b.dataset.lv); });

function renderSteps() {
  ui.steps.innerHTML = MISSIONS[mi].steps.map((s, i) => `<li class="${i < step ? 'is-done' : i === step ? 'is-cur' : ''}"><span aria-hidden="true">${i < step ? '✓' : i + 1}</span>${esc(s)}</li>`).join('');
}
function nextStep() { step++; renderSteps(); sfx('ok'); }

function startMission(i) {
  stopFlight(); mi = i; step = 0; errors = 0; selPart = null; tool = 'mano'; missionStart = performance.now();
  cur = {}; spin = [0, 0, 0, 0]; clearGhosts(); inspectRoot.clear(); inspectRoot.userData.spin = false; droneRoot.visible = true; ui.overlay.hidden = true; ui.msg.hidden = true;
  ui.panel.onclick = null; ui.panel.onchange = null; M.mats().led.color.set(0x3ebfe3); Object.keys(keys).forEach((k) => { keys[k] = false; });
  shopCam.position.set(2.6, 3.0, 3.6);
  const m = MISSIONS[i];
  ui.kicker.textContent = `Misión ${i + 1} de ${TOTAL} · ${m.minutes} min`;
  ui.title.textContent = m.title; ui.goal.textContent = m.goal; tutor(m.tutor);
  buildUpTo(i); rebuild(); renderLevels(); renderSteps(); renderTools(false); renderInv(null);
  ui.panel.innerHTML = ''; ui.hint.textContent = '';
  setMode('shop');
  controls.target.set(0, 0.25, 0.1);
  m.run();
}
function finish(extraText) {
  const s = errors === 0 ? 3 : errors <= 2 ? 2 : 1;
  const prev = saved.stars[mi] || 0; saved.stars[mi] = Math.max(prev, s); save(); renderLevels();
  sfx('win');
  const last = mi === TOTAL - 1;
  ui.overlay.innerHTML = `<div class="dr-ov-card" role="dialog" aria-label="Misión completada"><p class="dr-ov-kicker">¡Misión ${mi + 1} completada!</p><p class="dr-ov-stars" aria-label="${s} de 3 estrellas">${'★'.repeat(s)}<span>${'★'.repeat(3 - s)}</span></p><p>${esc(extraText || (errors ? `Tuviste ${errors} ${errors === 1 ? 'error' : 'errores'}. ¡Puedes repetirla para sacar 3 estrellas!` : '¡Sin errores, como un técnico profesional!'))}</p><div class="dr-ov-btns">${last ? '<a class="btn btn-yellow" href="#fin">Ver mi certificado de piloto</a>' : '<button type="button" class="btn btn-yellow" data-ov="next">Siguiente misión</button>'}<button type="button" class="btn btn-outline-light" data-ov="again">Repetir</button></div></div>`;
  ui.overlay.hidden = false;
  if (last) { const f = $('fin'); if (f) f.hidden = false; }
}
ui.overlay.addEventListener('click', (e) => { const b = e.target.closest('[data-ov]'); if (!b) return; if (b.dataset.ov === 'next') startMission(Math.min(TOTAL - 1, mi + 1)); else startMission(mi); });
function mistake(text) { errors++; sfx('bad'); msg(text, 'bad'); }

// --- Misión 1: inspección + cuestionario
function missionParts() {
  const list = ['marco', 'motor', 'esc', 'fc', 'rx', 'cam', 'propCW', 'bat'], seen = new Set();
  renderInv(list);
  ui.hint.textContent = 'Toca cada tarjeta del inventario (abajo). La pieza aparece sobre la mesa y la Capitana te explica para qué sirve.';
  const draw = () => { ui.panel.innerHTML = `<p class="dr-count">Piezas inspeccionadas: <strong>${seen.size} / ${list.length}</strong></p>`; };
  draw();
  const models = { marco: () => M.frame(), motor: () => M.motor(), esc: () => M.esc(), fc: () => M.fc(), rx: () => M.receiver(), cam: () => M.camera(), propCW: () => M.prop('CW'), bat: () => M.battery(BATS[2]) };
  cur.onPart = (k) => {
    selPart = k; renderInv(list); inspectRoot.clear(); droneRoot.visible = false;
    const o = models[k](); o.scale.setScalar(k === 'marco' ? 0.8 : 1.8); inspectRoot.add(o); inspectRoot.userData.spin = true;
    tutor(PARTS[k].name + ': ' + PARTS[k].info); seen.add(k); draw();
    if (seen.size === list.length && step === 0) { nextStep(); setTimeout(quiz, 600); }
  };
  const Q = [
    ['¿Qué pieza mantiene estable al drone usando un giroscopio?', ['La controladora de vuelo', 'La cámara FPV', 'El marco'], 0],
    ['¿Qué hace el ESC (variador)?', ['Controla la velocidad de los motores', 'Graba video', 'Recibe la señal del control remoto'], 0],
    ['¿Qué significa "4S" en una batería LiPo?', ['Que tiene 4 celdas (14.8 V)', 'Que dura 4 segundos', 'Que pesa 4 kilos'], 0],
    ['¿Para qué sirve el receptor?', ['Recibe las órdenes del radiocontrol', 'Enfría los motores', 'Sostiene la batería'], 0],
  ];
  function quiz() {
    let qi = 0; renderInv(null); droneRoot.visible = true; inspectRoot.clear(); cur.onPart = null;
    tutor('¡Muy bien! Ahora demuestra lo que aprendiste con el cuestionario del taller.');
    const show = () => {
      if (qi >= Q.length) { nextStep(); finish(); return; }
      const [q, opts] = Q[qi], order = [0, 1, 2].sort(() => Math.random() - 0.5);
      ui.panel.innerHTML = `<p class="dr-q"><strong>Pregunta ${qi + 1} de ${Q.length}:</strong> ${esc(q)}</p><div class="dr-opts">${order.map((o) => `<button type="button" class="dr-opt" data-o="${o}">${esc(opts[o])}</button>`).join('')}</div>`;
    };
    ui.panel.onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b || qi >= Q.length) return; if (+b.dataset.o === Q[qi][2]) { sfx('ok'); qi++; show(); } else { b.disabled = true; mistake('Esa no es. Vuelve a leer lo que dijo la Capitana sobre esa pieza.'); } };
    show();
  }
  cur.cleanup = () => { droneRoot.visible = true; ui.panel.onclick = null; };
}

// --- Misión 2: armado mecánico
function missionAssemble() {
  renderTools(true);
  const seq = [
    { inv: ['motorG', 'motor'], part: 'motor', ghost: 'motor', tool: 'mano', tip: 'Selecciona el motor 2207 en el inventario y toca un círculo azul en la punta de un brazo (o usa el botón).' },
    { inv: [], ghost: 'screw', tool: 'desarmador', tip: 'Elige el desarmador en las herramientas y toca la base de cada motor para atornillarlo.' },
    { inv: ['esc', 'fc'], part: 'esc', ghost: 'esc', tool: 'mano', tip: 'La torre se arma de abajo hacia arriba: primero va el ESC (lleva la energía), luego la controladora.' },
    { inv: ['esc', 'fc'], part: 'fc', ghost: 'fc', tool: 'mano', tip: 'Ahora la controladora encima del ESC, con la flecha blanca apuntando al frente.' },
    { inv: [], ghost: 'stack', tool: 'desarmador', tip: 'Con el desarmador, aprieta los 4 tornillos de la torre.' },
    { inv: ['cam'], part: 'cam', ghost: 'cam', tool: 'mano', tip: 'La cámara va al frente del drone, inclinada hacia arriba para ver mientras vuela rápido.' },
  ];
  const panel = () => {
    const s = seq[step]; if (!s) return;
    ui.hint.textContent = s.tip;
    const btns = s.ghost === 'motor' ? M.MOTOR_POS.map((p, i) => B.motors[i] ? '' : `<button type="button" class="dr-mini" data-slot="motor" data-i="${i}">Instalar en ${MSHORT[i]}</button>`).join('')
      : s.ghost === 'screw' ? M.MOTOR_POS.map((p, i) => B.screws[i] ? '' : `<button type="button" class="dr-mini" data-slot="screw" data-i="${i}">Atornillar ${MSHORT[i]}</button>`).join('')
        : `<button type="button" class="dr-mini" data-slot="${s.ghost}">${s.tool === 'desarmador' ? 'Atornillar' : 'Instalar'}</button>`;
    ui.panel.innerHTML = `<p class="dr-small">También puedes usar estos botones:</p><div class="dr-minis">${btns}</div>`;
    renderInv(s.inv.length ? s.inv : null);
    if (s.tool === 'desarmador') showGhosts(s.ghost); else if (selPart === s.part) showGhosts(s.ghost); else clearGhosts();
  };
  cur.onPart = (k) => {
    const s = seq[step]; if (!s) return;
    if (PARTS[k].wrong) { mistake(PARTS[k].wrong); return; }
    if (k !== s.part) { mistake(k === 'fc' ? 'La controladora va arriba del ESC. Primero instala el ESC.' : 'Esa pieza no va en este paso.'); return; }
    selPart = k; tool = 'mano'; renderTools(true); panel(); msg('Ahora toca el lugar azul donde va la pieza.');
  };
  cur.onTool = () => panel();
  cur.slot = (d) => {
    const s = seq[step]; if (!s || d.slot !== s.ghost) return;
    if (s.tool === 'desarmador' && tool !== 'desarmador') { mistake('Para atornillar necesitas el desarmador. Selecciónalo en las herramientas.'); return; }
    if (s.tool === 'mano' && selPart !== s.part) { msg('Primero selecciona la pieza en el inventario.', 'info'); return; }
    if (d.slot === 'motor') { B.motors[d.i] = 1; rebuild(); dropIn(parts.motors[d.i]); sfx('item'); if (B.motors.every(Boolean)) { selPart = null; nextStep(); tutor('¡Motores en su lugar! Un motor flojo vibra y puede soltarse en pleno vuelo: hay que atornillarlos.'); } }
    else if (d.slot === 'screw') { B.screws[d.i] = 1; rebuild(); sfx('step'); if (B.screws.every(Boolean)) { nextStep(); tutor('Ahora la torre electrónica: ESC abajo y controladora arriba.'); } }
    else if (d.slot === 'esc') { B.esc = 1; rebuild(); dropIn(parts.esc); selPart = null; nextStep(); }
    else if (d.slot === 'fc') { B.fc = 1; rebuild(); dropIn(parts.fc); selPart = null; nextStep(); tutor('¡Perfecto! Ahora aprieta la torre con el desarmador.'); }
    else if (d.slot === 'stack') { B.stack = 1; B.top = 1; rebuild(); sfx('step'); nextStep(); tutor('Última pieza: la cámara FPV al frente.'); }
    else if (d.slot === 'cam') { B.cam = 1; rebuild(); selPart = null; clearGhosts(); renderSteps(); step = seq.length; renderSteps(); finish(); return; }
    panel();
  };
  panel();
  ui.panel.onclick = (e) => { const b = e.target.closest('[data-slot]'); if (!b) return; const d = { slot: b.dataset.slot, i: +b.dataset.i }; if (seq[step] && seq[step].tool === 'mano' && selPart !== seq[step].part) { msg('Primero selecciona la pieza correcta en el inventario.'); return; } onSlot(d); };
}

// --- Misión 3: soldadura y conexiones
function missionWiring() {
  renderTools(true);
  const panel = () => {
    if (step === 0) {
      ui.hint.textContent = 'Selecciona el cautín y toca las esferas azules: son las pistas del ESC donde se sueldan los 3 cables de cada motor.';
      ui.panel.innerHTML = `<div class="dr-minis">${M.MOTOR_POS.map((p, i) => B.solder[i] ? '' : `<button type="button" class="dr-mini" data-slot="solder" data-i="${i}">Soldar ${MSHORT[i]}</button>`).join('')}</div>`;
      tool === 'cautin' ? showGhosts('solder') : clearGhosts(); renderInv(null);
    } else if (step === 1) {
      clearGhosts();
      ui.hint.textContent = 'El cable rojo es el positivo (+) y el negro el negativo (−). Si se invierten, la electrónica se quema al conectar la batería.';
      ui.panel.innerHTML = `<p class="dr-q">El cable de batería tiene un cable <strong style="color:#ff6b6b">rojo</strong> y uno <strong>negro</strong>. ¿Dónde sueldas el <strong style="color:#ff6b6b">rojo</strong>?</p><div class="dr-opts"><button type="button" class="dr-opt" data-pol="+">En la pista marcada con + (positivo)</button><button type="button" class="dr-opt" data-pol="-">En la pista marcada con − (negativo)</button></div>`;
    } else if (step === 2) {
      ui.hint.textContent = 'El receptor va atrás, con sus antenas hacia afuera para recibir mejor la señal. Selecciónalo en el inventario y toca su lugar.';
      ui.panel.innerHTML = `<div class="dr-minis"><button type="button" class="dr-mini" data-slot="rx">Instalar receptor</button></div>`;
      renderInv(['rx']); selPart === 'rx' ? showGhosts('rx') : clearGhosts();
    }
  };
  cur.onTool = () => panel();
  cur.onPart = (k) => { if (k === 'rx' && step === 2) { selPart = k; tool = 'mano'; renderTools(true); panel(); } };
  cur.slot = (d) => {
    if (d.slot === 'solder') {
      if (tool !== 'cautin') { mistake('Para soldar necesitas el cautín. Selecciónalo en las herramientas.'); return; }
      B.solder[d.i] = 1; rebuild(); sfx('power'); msg(`${MSHORT[d.i]} soldado: la soldadura quedó brillante y en forma de volcancito. ¡Bien hecho!`, 'ok');
      if (B.solder.every(Boolean)) { nextStep(); tutor('¡Motores soldados! Ahora el cable de batería. Cuidado con la polaridad.'); }
    } else if (d.slot === 'rx') {
      if (selPart !== 'rx') { msg('Primero selecciona el receptor en el inventario.'); return; }
      B.rx = 1; B.rxPlug = 1; rebuild(); sfx('item'); clearGhosts(); step = 3; renderSteps(); finish(); return;
    }
    panel();
  };
  ui.panel.onclick = (e) => {
    const pol = e.target.closest('[data-pol]');
    if (pol) { if (pol.dataset.pol === '+') { B.xt60 = 1; rebuild(); sfx('power'); nextStep(); tutor('¡Exacto! Rojo al positivo. Por último, el receptor: el "oído" del drone.'); panel(); } else { pol.disabled = true; mistake('¡Cuidado! Invertir la polaridad quema la electrónica. El rojo siempre va al positivo (+).'); } return; }
    const b = e.target.closest('[data-slot]'); if (b) onSlot({ slot: b.dataset.slot, i: +b.dataset.i });
  };
  panel();
}

// --- Misión 4: configurador (sentido de giro)
function missionConfig() {
  controls.target.set(0, 0.25, 0); shopCam.position.set(0.01, 4.4, 0.9);
  ui.hint.textContent = 'Regla de oro: los motores en diagonal giran igual y los motores vecinos giran al revés. Así se cancelan sus fuerzas de giro.';
  const draw = () => {
    rebuild({ arrows: true });
    ui.panel.innerHTML = `<div class="dr-config"><p class="dr-config-title">Configurador de vuelo · Motores</p>
      <div class="dr-quad">${[3, 1, 2, 0].map((i) => `<div class="dr-quad-m"><strong>${MSHORT[i]}</strong><span>${esc(MNAME[i].split('(')[1].replace(')', ''))}</span><div class="dr-seg"><button type="button" data-dir="CW" data-i="${i}" aria-pressed="${B.dirs[i] === 'CW'}">↻ Horario</button><button type="button" data-dir="CCW" data-i="${i}" aria-pressed="${B.dirs[i] === 'CCW'}">↺ Anti</button></div></div>`).join('')}<div class="dr-quad-front">▲ FRENTE</div></div>
      <button type="button" class="btn btn-yellow dr-save" data-save>Guardar configuración</button></div>`;
  };
  ui.panel.onclick = (e) => {
    const d = e.target.closest('[data-dir]');
    if (d) { B.dirs[+d.dataset.i] = d.dataset.dir; sfx('click'); draw(); if (step === 0 && B.dirs.every(Boolean)) nextStep(); return; }
    if (e.target.closest('[data-save]')) {
      if (!B.dirs.every(Boolean)) { msg('Falta elegir el giro de algún motor.'); return; }
      const ok = B.dirs[0] === B.dirs[3] && B.dirs[1] === B.dirs[2] && B.dirs[0] !== B.dirs[1];
      if (!ok) { mistake('Con esa configuración el drone giraría sin control. Revisa: diagonales iguales (M1 con M4, M2 con M3) y vecinos al revés.'); return; }
      step = 2; renderSteps(); finish('¡Configuración guardada! Las fuerzas de giro se cancelan y el drone podrá volar derecho.');
    }
  };
  draw();
}

// --- Misión 5: hélices
function missionProps() {
  rebuild({ arrows: true });
  renderInv(['prop7', 'propCW', 'propCCW']);
  ui.hint.textContent = 'Mira la flecha de cada motor: amarilla = horario (hélice amarilla), roja = antihorario (hélice roja). Selecciona una hélice y toca el motor.';
  const panel = () => { ui.panel.innerHTML = `<div class="dr-minis">${M.MOTOR_POS.map((p, i) => B.props[i] ? '' : `<button type="button" class="dr-mini" data-slot="prop" data-i="${i}">Poner en ${MSHORT[i]} (${B.dirs[i] === 'CW' ? '↻' : '↺'})</button>`).join('')}</div>`; selPart ? showGhosts('prop') : clearGhosts(); };
  cur.onPart = (k) => { if (PARTS[k].wrong) { mistake(PARTS[k].wrong); return; } selPart = k; renderInv(['prop7', 'propCW', 'propCCW']); panel(); msg('Ahora toca un motor (círculo azul).'); };
  cur.slot = (d) => {
    if (!selPart) { msg('Primero selecciona una hélice en el inventario.'); return; }
    const need = B.dirs[d.i], have = selPart === 'propCW' ? 'CW' : 'CCW';
    if (need !== have) { mistake(`Esa hélice es para giro ${have === 'CW' ? 'horario' : 'antihorario'}, pero ${MSHORT[d.i]} gira ${need === 'CW' ? 'horario' : 'antihorario'}. Empujaría el aire hacia arriba.`); return; }
    B.props[d.i] = have; rebuild({ arrows: true }); dropIn(parts.props[d.i]); sfx('item');
    if (B.props.every(Boolean)) { selPart = null; clearGhosts(); step = 1; renderSteps(); finish(); return; }
    panel();
  };
  ui.panel.onclick = (e) => { const b = e.target.closest('[data-slot]'); if (b) onSlot({ slot: 'prop', i: +b.dataset.i }); };
  panel();
}

// --- Misión 6: batería
function missionBattery() {
  let pick = null; renderInv(null);
  ui.hint.textContent = 'La relación empuje/peso indica cuántas veces puede levantar su propio peso: debe ser mayor a 2. Y queremos al menos 4 minutos de vuelo.';
  const draw = () => {
    ui.panel.innerHTML = `<div class="dr-bats">${BATS.map((b) => { const w = BASE_G + b.g, tw = b.cells === '1S' ? 0.6 : b.cells === '6S' ? '—' : (THRUST_G / w).toFixed(1); return `<button type="button" class="dr-bat" data-bat="${b.id}" aria-pressed="${pick === b.id}"><strong>${esc(b.name)}</strong><span>${b.g} g · ${b.volt} V</span></button>`; }).join('')}</div>
    ${pick ? calc(BATS.find((b) => b.id === pick)) : '<p class="dr-small">Toca una batería para ver la calculadora.</p>'}`;
  };
  const calc = (b) => {
    const w = BASE_G + b.g, low = b.cells === '1S', high = b.cells === '6S';
    const tw = low ? 0.6 : THRUST_G / w, t = low ? 0 : flightMin(b);
    const pct = Math.min(100, tw / 12 * 100);
    return `<div class="dr-calc"><div><span>Peso total</span><b>${w} g</b></div><div><span>Empuje máximo</span><b>${low ? '≈ 690 g' : (THRUST_G / 1000).toFixed(1) + ' kg'}</b></div>
      <div class="dr-meter"><span>Empuje / peso</span><div class="dr-bar"><i style="width:${pct}%;background:${tw < 2 ? '#E94945' : '#B6D485'}"></i></div><b>${tw.toFixed(1)} : 1</b></div>
      <div><span>Tiempo de vuelo aprox.</span><b>${low ? 'no despega' : t.toFixed(1) + ' min'}</b></div>
      ${high ? '<p class="dr-warn">⚠ 22.2 V es demasiado para estos motores.</p>' : ''}
      <button type="button" class="btn btn-yellow dr-save" data-install>Instalar esta batería</button></div>`;
  };
  ui.panel.onclick = (e) => {
    const b = e.target.closest('[data-bat]'); if (b) { pick = b.dataset.bat; sfx('click'); if (step === 0) nextStep(); draw(); return; }
    if (e.target.closest('[data-install]')) {
      const spec = BATS.find((x) => x.id === pick);
      if (spec.why) { mistake(spec.why); return; }
      B.bat = pick; saved.bat = pick; rebuild(); dropIn(parts.bat); sfx('item'); step = 2; renderSteps();
      if (pick === 'b2') errors = Math.max(errors, 1);
      finish(pick === 'b3' ? '¡Elección de experto! 1300 mAh da el mejor equilibrio: buen empuje y unos 4.5 minutos de vuelo.' : 'Funciona, pero con 850 mAh solo volarás unos 3.5 minutos. La de 1300 mAh da más tiempo con buen empuje.');
    }
  };
  draw();
}

// --- Misión 7: prueba en banco
function missionBench() {
  const FAULT = 2; // M3 gira al revés
  let tested = [0, 0, 0, 0], fixed = false, actual = B.dirs.slice(); actual[FAULT] = actual[FAULT] === 'CW' ? 'CCW' : 'CW';
  const draw = () => {
    const s = step;
    let h = '';
    if (s === 0) h = `<button type="button" class="btn btn-yellow dr-save" data-act="off">Quitar las 4 hélices</button><button type="button" class="btn btn-outline-light dr-save" data-act="bat">Conectar batería</button>`;
    else if (s === 1) h = `<button type="button" class="btn btn-yellow dr-save" data-act="bat">Conectar batería</button>`;
    else if (s === 2 || s === 3) h = `<div class="dr-config"><p class="dr-config-title">Configurador · Prueba de motores</p><div class="dr-tests">${[0, 1, 2, 3].map((i) => `<div class="dr-test"><strong>${MSHORT[i]}</strong><span>Debe girar: ${B.dirs[i] === 'CW' ? '↻ horario' : '↺ anti'}</span><button type="button" class="dr-mini" data-test="${i}">Probar</button>${tested[i] ? `<em>Giró: ${actual[i] === 'CW' ? '↻ horario' : '↺ anti'}</em>` : ''}</div>`).join('')}</div>
      ${tested.every(Boolean) && !fixed ? `<p class="dr-q">¿Qué motor gira al revés?</p><div class="dr-opts dr-opts-row">${[0, 1, 2, 3].map((i) => `<button type="button" class="dr-opt" data-fault="${i}">${MSHORT[i]}</button>`).join('')}</div>` : ''}</div>`;
    else if (s === 4) h = `<button type="button" class="btn btn-yellow dr-save" data-act="unbat">Desconectar batería</button><button type="button" class="btn btn-outline-light dr-save" data-act="on" ${B.batOn ? 'disabled' : ''}>Poner hélices</button>`;
    ui.panel.innerHTML = h;
  };
  ui.hint.textContent = 'Protocolo: 1) sin hélices, 2) conectar batería, 3) probar motores uno por uno, 4) corregir, 5) desconectar batería antes de poner hélices.';
  ui.panel.onclick = (e) => {
    const a = e.target.closest('[data-act]');
    if (a) {
      const act = a.dataset.act;
      if (act === 'bat' && !B.propsOff) { mistake('¡Alto! Nunca conectes la batería con las hélices puestas en el taller: un motor podría arrancar y lastimarte.'); return; }
      if (act === 'off') { B.propsOff = 1; B.props = [null, null, null, null]; rebuild(); sfx('step'); nextStep(); tutor('Hélices fuera. Ahora sí, conecta la batería.'); }
      if (act === 'bat') { B.batOn = 1; sfx('power'); parts.fc && (parts.fc.getObjectByName('led').material.color.set(0x00e676)); nextStep(); tutor('La controladora encendió (luz verde). Prueba cada motor y compara su giro con el que configuraste.'); }
      if (act === 'unbat') { B.batOn = 0; sfx('step'); msg('Batería desconectada. Ya es seguro poner las hélices.', 'ok'); }
      if (act === 'on') { if (B.batOn) { mistake('Primero desconecta la batería.'); return; } B.props = B.dirs.slice(); rebuild(); sfx('item'); step = 5; renderSteps(); spin = [0, 0, 0, 0]; finish('¡Prueba en banco aprobada! Encontraste y corregiste el motor que giraba al revés.'); return; }
      draw(); return;
    }
    const t = e.target.closest('[data-test]');
    if (t) { const i = +t.dataset.test; tested[i] = 1; spin = [0, 0, 0, 0]; spin[i] = actual[i] === 'CW' ? 1 : -1; sfx('power'); setTimeout(() => { spin[i] = 0; }, 1600); draw(); return; }
    const f = e.target.closest('[data-fault]');
    if (f) {
      if (+f.dataset.fault !== FAULT) { mistake('Ese motor gira bien. Compara "Debe girar" con "Giró" en cada motor.'); return; }
      fixed = true; actual[FAULT] = B.dirs[FAULT]; nextStep(); nextStep(); tutor('¡Bien visto! En el configurador invertimos la dirección de M3. Pruébalo otra vez si quieres, luego desconecta la batería y pon las hélices.');
      draw();
    }
  };
  draw();
}

// ---------- simulador de vuelo ----------
const keys = {};
const fly = { on: false };
function setMode(m) {
  mode = m; controls.enabled = m === 'shop';
  ui.hud.hidden = m !== 'fly'; ui.pads.hidden = m !== 'fly';
  const help = document.querySelector('.dr-help'); if (help) help.textContent = m === 'fly' ? 'Teclado: W/S altura · flechas para inclinar · A/D para girar' : 'Arrastra para girar la vista · rueda o pellizca para acercar';
  ui.invWrap.hidden = m === 'fly' || ui.invWrap.hidden; ui.tools.hidden = m === 'fly' || ui.tools.hidden;
}
function stopFlight() { fly.on = false; while (flyGroup.children.length) flyGroup.remove(flyGroup.children[0]); }
function startFlight(cfg) {
  stopFlight(); setMode('fly');
  buildUpTo(8); rebuild();
  const model = droneRoot.clone(true); model.remove(model.children[0]); // sin fantasmas
  model.scale.setScalar(0.1); model.position.set(0, 0, 0);
  const body = new THREE.Group(); body.add(model); flyGroup.add(body);
  const props = []; model.traverse((n) => { if (n.name === 'helice') props.push(n); });
  const spec = batSpec(), m = totalG() / 1000;
  const tmax = Math.min(THRUST_G / 1000 * 9.81, cfg.limit ? 2.3 * m * 9.81 : 99);
  Object.assign(fly, { on: true, body, props, m, tmax, pos: new THREE.Vector3(0, 0, 0), vel: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, thr: 0, alt: 0, assist: !!cfg.assist, target: 0, t: 0, batt: 100, drain: 100 / (flightMin(spec) * 60), cfg, landed: true, crashed: false });
  (cfg.setup || (() => {}))();
  flyCam.position.set(0, 0.6, 1.6); flyCam.lookAt(0, 0.1, 0);
  ui.hud.innerHTML = `<div class="dr-hud-row"><span>Altura</span><b id="h-alt">0.0 m</b></div><div class="dr-hud-row"><span>Vel. vertical</span><b id="h-vs">0.0 m/s</b></div><div class="dr-hud-row"><span>Acelerador</span><div class="dr-bar dr-bar-sm dr-thr"><i id="h-thr"></i>${cfg.assist ? '' : `<b class="dr-hover" style="left:${Math.round(m * 9.81 / tmax * 100)}%" title="Punto para flotar"></b>`}</div></div><div class="dr-hud-row"><span>Batería</span><b id="h-bat">100%</b></div><p class="dr-hud-goal" id="h-goal"></p>`;
}
function crash(text) { if (!fly.on || fly.crashed) return; fly.crashed = true; sfx('lose'); errors++; msg(text + ' Volvemos a intentarlo…', 'bad'); setTimeout(() => { if (mode === 'fly') { const c = fly.cfg; startFlight(c); } }, 1800); }
function flightStep(dt) {
  const f = fly; if (!f.on || f.crashed) return;
  const up = keys.up, down = keys.down;
  if (f.assist) {
    if (up) f.target = Math.min(12, f.target + 1.2 * dt); if (down) f.target = Math.max(0, f.target - 1.2 * dt);
    const hover = f.m * 9.81 / f.tmax, err = f.target - f.pos.y;
    f.thr = Math.max(0, Math.min(1, hover + err * 0.22 - f.vel.y * 0.18));
    if (f.target <= 0.05 && f.pos.y < 0.3) f.thr = Math.max(0, hover * 0.85 - f.vel.y * 0.2);
  } else {
    if (up) f.thr = Math.min(1, f.thr + 0.35 * dt); if (down) f.thr = Math.max(0, f.thr - 0.35 * dt);
  }
  const maxA = f.cfg.noTilt ? 0 : 0.42;
  const tp = keys.fwd ? -maxA : keys.back ? maxA : 0, tr = keys.right ? -maxA : keys.left ? maxA : 0;
  f.pitch += (tp - f.pitch) * Math.min(1, dt * 5); f.roll += (tr - f.roll) * Math.min(1, dt * 5);
  if (keys.yl) f.yaw += 1.8 * dt; if (keys.yr) f.yaw -= 1.8 * dt;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(f.pitch, f.yaw, f.roll, 'YXZ'));
  const upv = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const T = f.thr * f.tmax * (f.batt > 0 ? 1 : 0);
  const acc = upv.multiplyScalar(T / f.m); acc.y -= 9.81;
  acc.x -= f.vel.x * 0.55; acc.z -= f.vel.z * 0.55; acc.y -= f.vel.y * 1.2;
  f.vel.addScaledVector(acc, dt); f.pos.addScaledVector(f.vel, dt);
  if (f.pos.y <= 0) {
    if (f.vel.y < -3.2) { crash('¡Aterrizaje muy fuerte!'); return; }
    if (!f.landed) f.impact = -f.vel.y;
    f.pos.y = 0; if (f.vel.y < 0) f.vel.y = 0; f.vel.x *= 0.8; f.vel.z *= 0.8; f.landed = true;
  } else if (f.pos.y > 0.15) f.landed = false;
  if (f.pos.y > 30) f.vel.y = Math.min(f.vel.y, 0);
  if (Math.hypot(f.pos.x, f.pos.z) > 90) { crash('El drone se alejó demasiado de tu vista.'); return; }
  if (f.thr > 0.02) f.batt = Math.max(0, f.batt - f.drain * dt * (0.6 + f.thr));
  f.t += dt;
  f.body.position.copy(f.pos); f.body.quaternion.copy(q);
  const sp = 10 + f.thr * 60; f.props.forEach((p) => { p.rotation.y += (p.userData.dir === 'CW' ? -1 : 1) * sp * dt; const bl = p.getObjectByName('blur'); if (bl) bl.material.opacity = Math.min(0.45, f.thr * 0.9); p.children.forEach((c) => { if (c.name !== 'blur' && c.isMesh && c.geometry.type === 'ExtrudeGeometry') c.visible = f.thr < 0.35; }); });
  // cámara de persecución
  const back = new THREE.Vector3(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(1.5);
  const camT = f.pos.clone().add(back).add(new THREE.Vector3(0, 0.55, 0));
  flyCam.position.lerp(camT, Math.min(1, dt * 3)); flyCam.lookAt(f.pos.clone().add(new THREE.Vector3(0, 0.12, 0)));
  sun.position.set(f.pos.x + 20, 30, f.pos.z + 10); sun.target.position.copy(f.pos);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('h-alt', f.pos.y.toFixed(1) + ' m'); set('h-vs', f.vel.y.toFixed(1) + ' m/s'); set('h-bat', Math.round(f.batt) + '%');
  const thrEl = document.getElementById('h-thr'); if (thrEl) thrEl.style.width = Math.round(f.thr * 100) + '%';
  if (f.cfg.tick) f.cfg.tick(dt);
}

// controles: teclado y botones táctiles
const KEYMAP = { ArrowUp: 'fwd', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'yl', KeyD: 'yr' };
window.addEventListener('keydown', (e) => { if (mode !== 'fly') return; const k = KEYMAP[e.code]; if (k) { keys[k] = true; e.preventDefault(); } });
window.addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
ui.pads.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; keys[b.dataset.k] = true; b.setPointerCapture(e.pointerId); b.classList.add('is-on'); e.preventDefault(); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => ui.pads.addEventListener(ev, (e) => { const b = e.target.closest('[data-k]'); if (!b) return; keys[b.dataset.k] = false; b.classList.remove('is-on'); }));
ui.pads.addEventListener('contextmenu', (e) => e.preventDefault());

// --- Misión 8: flotar y aterrizar (acelerador manual)
function missionHover() {
  ui.panel.innerHTML = '<p class="dr-small"><strong>Controles:</strong> mantén <kbd>W</kbd> o el botón ▲ para acelerar y <kbd>S</kbd> o ▼ para bajar. El acelerador se queda donde lo dejes, como en un drone real.</p><p class="dr-small">Activamos el limitador de principiante: el acelerador llega solo a lo necesario para aprender.</p>';
  ui.hint.textContent = 'El drone flota cuando el empuje es igual a su peso: la rayita amarilla del acelerador marca ese punto. Sube un poco arriba de la rayita y, al llegar a 2 m, baja el acelerador justo a la rayita.';
  let hold = 0;
  ui.pads.dataset.mode = 'throttle';
  startFlight({ limit: true, noTilt: true, tick: (dt) => {
    const f = fly, g = document.getElementById('h-goal');
    if (step === 0 && f.pos.y > 0.5) { nextStep(); tutor('¡Despegaste! Ahora mantén el drone entre 1.5 y 3 metros.'); }
    if (step === 1) {
      if (f.pos.y >= 1.5 && f.pos.y <= 3) hold += dt; else hold = Math.max(0, hold - dt * 0.5);
      if (g) g.textContent = `Flotando en la zona: ${Math.min(5, hold).toFixed(1)} / 5 s`;
      if (hold >= 5) { nextStep(); tutor('¡Excelente control! Ahora baja despacio y aterriza suave (menos de 1 m/s).'); }
    } else if (step === 2) {
      if (g) g.textContent = 'Aterriza despacio';
      if (f.landed && f.pos.y === 0) {
        step = 3; renderSteps(); fly.on = false;
        if ((f.impact || 0) > 1.2) { errors++; finish(`Aterrizaste a ${f.impact.toFixed(1)} m/s: un poco fuerte. Intenta tocar el piso a menos de 1 m/s para 3 estrellas.`); }
        else finish('¡Primer vuelo completado! Despegaste, flotaste y aterrizaste suave como piloto.');
      }
    } else if (g && step === 0) g.textContent = 'Acelera para despegar';
  } });
}
// --- Misión 9: lista de seguridad + aros + base
function missionFinal() {
  const items = [['Batería cargada y bien sujeta', 1], ['Hélices bien apretadas y sin daños', 1], ['Área despejada, sin personas ni animales cerca', 1], ['Sin lluvia ni viento fuerte', 1], ['El drone siempre a la vista y lejos de aeropuertos', 1], ['Volar sobre la gente para sacar mejores tomas', 0]];
  const marks = new Set();
  const draw = () => {
    ui.panel.innerHTML = `<p class="dr-q">Lista de seguridad antes de volar: marca solo lo correcto.</p><div class="dr-checks">${items.map((it, i) => `<label class="dr-check"><input type="checkbox" data-c="${i}" ${marks.has(i) ? 'checked' : ''}><span>${esc(it[0])}</span></label>`).join('')}</div><button type="button" class="btn btn-yellow dr-save" data-go>Todo listo: ¡a volar!</button>`;
  };
  ui.hint.textContent = 'Un buen piloto nunca vuela sobre personas: si algo falla, el drone puede caer.';
  ui.panel.onchange = (e) => { const c = e.target.closest('[data-c]'); if (!c) return; c.checked ? marks.add(+c.dataset.c) : marks.delete(+c.dataset.c); };
  ui.panel.onclick = (e) => {
    if (!e.target.closest('[data-go]')) return;
    if (marks.has(5)) { mistake('Nunca se vuela sobre personas: si el drone falla, puede caer y lastimar a alguien.'); return; }
    if (marks.size < 5) { msg('Revisa todos los puntos de seguridad que sí son correctos.'); return; }
    nextStep(); flightFinal();
  };
  draw();
}
function flightFinal() {
  ui.panel.onclick = null; ui.panel.onchange = null;
  ui.panel.innerHTML = '<p class="dr-small"><strong>Modo altura activado:</strong> <kbd>W</kbd>/<kbd>S</kbd> o ▲▼ cambian la altura. Las flechas o ⬆⬇⬅➡ inclinan el drone para avanzar. <kbd>A</kbd>/<kbd>D</kbd> o ⟲⟳ lo giran.</p>';
  ui.hint.textContent = 'Sube a unos 3 m, gira hacia el primer aro y avanza con ⬆. Para frenar, inclina hacia atrás un momento.';
  ui.pads.dataset.mode = 'full';
  const RINGS = [[0, 3, -14], [8, 4, -28], [-4, 3, -42]], PAD = new THREE.Vector3(2, 0, -52);
  const ringObjs = [];
  let next = 0;
  startFlight({ assist: true, setup: () => {
    ringObjs.length = 0; next = 0;
    RINGS.forEach((r) => { const o = M.ring(1.6); o.position.set(r[0], r[1], r[2]); const post = o.userData.post; post.scale.y = r[1] - 1.6; post.position.y = -1.6 - (r[1] - 1.6) / 2; flyGroup.add(o); ringObjs.push(o); });
    const p = M.pad('H'); p.position.copy(PAD); flyGroup.add(p);
    ringObjs.forEach((o, i) => o.children[0].material.emissive.set(i === 0 ? 0x6b5500 : 0x222222));
  }, tick: () => {
    const f = fly, g = document.getElementById('h-goal');
    if (next < RINGS.length) {
      const r = ringObjs[next], c = r.position, d = f.pos.clone().sub(c);
      if (Math.abs(d.z) < 0.35 && Math.hypot(d.x, d.y) < 1.5) { sfx('item'); r.children[0].material.color.set(0x7ed957); next++; if (ringObjs[next]) ringObjs[next].children[0].material.emissive.set(0x6b5500); if (next === RINGS.length) { nextStep(); tutor('¡Los 3 aros! Ahora aterriza en la base H.'); } }
      if (g) g.textContent = `Aros: ${next} / ${RINGS.length}`;
    } else {
      const dist = Math.hypot(f.pos.x - PAD.x, f.pos.z - PAD.z);
      if (g) g.textContent = `Base H a ${dist.toFixed(1)} m · baja con ▼`;
      if (f.landed && f.pos.y === 0 && f.t > 2) {
        if (dist < 1.6) { fly.on = false; step = 3; renderSteps(); const secs = Math.round(f.t); if (secs > 120) errors = Math.max(errors, 1); finish(`¡Misión cumplida en ${secs} segundos! Ya eres piloto de drones de Innovating Kids.`); }
        else if (f.target <= 0.05) { msg('Aterrizaste fuera de la base. Sube un poco y acércate a la H.'); f.target = 1.5; }
      }
    }
  } });
}

// ---------- puente: clic en un lugar 3D ----------
function onSlot(d) { if (cur.slot) cur.slot(d); }

// ---------- reloj de clase ----------
const t0 = Date.now(); let lastNote = 0;
setInterval(() => {
  const s = Math.floor((Date.now() - t0) / 1000), mm = Math.floor(s / 60), ss = s % 60;
  ui.timer.textContent = `Clase: ${mm}:${String(ss).padStart(2, '0')} / 45:00`;
  [[15, 'Llevamos 15 minutos. ¡Vas muy bien! Recuerda que puedes repetir misiones para sacar 3 estrellas.'], [30, 'Van 30 minutos: es buen momento para ir a las pruebas de vuelo.'], [40, 'Quedan 5 minutos de clase. ¡Termina tu misión actual!']].forEach(([m, t]) => { if (mm >= m && lastNote < m) { lastNote = m; tutor(t); } });
}, 1000);

// ---------- bucle ----------
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (mode === 'shop') {
    controls.update();
    for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt * 2.4; const k = Math.min(1, a.t); a.obj.position.y = a.y + 0.9 * (1 - k) * (1 - k); if (k >= 1) anims.splice(i, 1); }
    if (inspectRoot.userData.spin) inspectRoot.rotation.y += dt * 0.8;
    const pulse = 0.25 + 0.2 * Math.sin(now / 250); ghosts.children.forEach((g) => { g.material.opacity = pulse; });
    // giro de motores en la prueba en banco
    parts.motors && parts.motors.forEach((m, i) => { if (m && spin[i]) m.children[1].rotation.y += spin[i] * dt * -25; });
    if (parts.arrows) parts.arrows.forEach((a, i) => { if (a) a.rotation.y += (B.dirs[i] === 'CW' ? -1 : 1) * dt * 1.5; });
    renderer.render(shop, shopCam);
  } else {
    flightStep(dt);
    renderer.render(sky, flyCam);
  }
}
resize();
startMission(Math.min(maxOpen(), TOTAL - 1));
requestAnimationFrame(loop);
window.IK_DRONE = { startMission, state: B, keys, fly, step: flightStep };
emitProgress();
