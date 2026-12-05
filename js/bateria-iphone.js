// Innovating Kids — "Técnico de celulares": simulador de cambio de batería de iPhone 15, 16 y 17 Pro Max.
// Clase de 20 minutos (4 niveles). Simulación educativa basada en los manuales de reparación públicos;
// no es un manual oficial. Unidades 3D: 1 = 1 cm.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/addons/controls/OrbitControls.js';
import { RoomEnvironment } from '../vendor/addons/environments/RoomEnvironment.js';
import { workbench } from './drone-modelos.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sfx = (n) => { try { window.IKAudio && window.IKAudio.play(n); } catch (e) { /* sin audio */ } };
const TOTAL = 4, KEY = 'ik-bateria-iphone-v1', JUEGO = 'bateria-iphone';

// ---------- herramientas ----------
const TOOLS = {
  epp: { name: 'Guantes y lentes', icon: '🥽' },
  pentalobe: { name: 'Desarmador pentalobe', icon: '✱' },
  precision: { name: 'Desarmador de precisión', icon: '🪛' },
  tripoint: { name: 'Desarmador tri-point Y000', icon: 'Y' },
  torx: { name: 'Torquímetro Torx Plus 4IP', icon: '⚙' },
  calor: { name: 'Pistola de calor', icon: '🔥' },
  ventosa: { name: 'Ventosa', icon: '◎' },
  pua: { name: 'Púa de apertura', icon: '▲' },
  nylon: { name: 'Palito de nylon negro', icon: '／' },
  metal: { name: 'Espátula de metal', icon: '⟋' },
  pinzas: { name: 'Pinzas antiestáticas', icon: '⋎' },
  alcohol: { name: 'Toallitas con alcohol isopropílico', icon: '💧' },
  prensa: { name: 'Prensa de batería', icon: '▤' },
  arena: { name: 'Contenedor con arena', icon: '⛱' },
};
const TOOL_ORDER = ['epp', 'pentalobe', 'precision', 'tripoint', 'torx', 'calor', 'ventosa', 'pua', 'nylon', 'metal', 'pinzas', 'alcohol', 'prensa', 'arena'];

// ---------- estado y progreso ----------
let saved = { stars: {} };
try { saved = Object.assign({ stars: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* */ } emit(); }
function emit() { document.dispatchEvent(new CustomEvent('ik:progreso', { detail: { juego: JUEGO, niveles: saved.stars, total: TOTAL } })); }
document.addEventListener('ik:progreso-remoto', (e) => {
  const n = (e.detail && e.detail.niveles) || {}; let ch = false;
  Object.keys(n).forEach((k) => { if ((+n[k] || 0) > (saved.stars[k] || 0)) { saved.stars[k] = +n[k]; ch = true; } });
  if (ch) { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (er) { /* */ } renderLevels(); }
});

// ---------- escena ----------
const wrap = $('dr-canvas-wrap');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.prepend(renderer.domElement);
renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', 'Vista 3D de la mesa de reparación y el teléfono');
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1d2a33);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;
const lamp = new THREE.SpotLight(0xfff4e6, 70, 30, 0.6, 0.5, 1.2); lamp.position.set(-4, 9, 6); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0004;
scene.add(lamp, new THREE.HemisphereLight(0xdfeeff, 0x3a2a1a, 0.6));
const bench = workbench(); bench.scale.setScalar(3.2); bench.position.y = -0.55; scene.add(bench);
// tapete antiestático
const esd = new THREE.Mesh(new THREE.BoxGeometry(22, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x5b6f86, roughness: 0.9 })); esd.position.y = -0.48; esd.receiveShadow = true; scene.add(esd);
const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 200); cam.position.set(9, 20, 18);
const controls = new OrbitControls(cam, renderer.domElement); controls.target.set(0, 0, 0.5); controls.enableDamping = true; controls.minDistance = 10; controls.maxDistance = 45; controls.maxPolarAngle = Math.PI * 0.46; controls.enablePan = false; controls.update();
function resize() { const w = wrap.clientWidth || 600, h = wrap.clientHeight || 400; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
window.addEventListener('resize', resize); if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);

// ---------- materiales y teléfono ----------
const W = 7.7, L = 16.3, T = 0.83;
function rrShape(w, l, r) { const s = new THREE.Shape(), x = -w / 2, y = -l / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + l - r); s.quadraticCurveTo(x + w, y + l, x + w - r, y + l); s.lineTo(x + r, y + l); s.quadraticCurveTo(x, y + l, x, y + l - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function slab(w, l, r, h, mat) { const g = new THREE.ExtrudeGeometry(rrShape(w, l, r), { depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
function box(w, h, d, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = m.receiveShadow = true; return m; }
function cyl(r, h, mat, seg = 16) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; return m; }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const MAT = {
  glass: new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.05, clearcoat: 1, metalness: 0.2 }),
  board: new THREE.MeshStandardMaterial({ color: 0x173a2a, roughness: 0.5 }),
  chip: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.35, metalness: 0.4 }),
  shield: new THREE.MeshStandardMaterial({ color: 0xbfc5cc, roughness: 0.3, metalness: 0.95 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.6, metalness: 0.3 }),
  enclosure: new THREE.MeshStandardMaterial({ color: 0x3a3e44, roughness: 0.7, metalness: 0.5 }),
  foil: new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: 0.35, metalness: 0.5, clearcoat: 0.5 }),
  plate: new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.25, metalness: 1 }),
  strip: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.6 }),
  tab: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 }),
  pink: new THREE.MeshStandardMaterial({ color: 0xff8fb3, roughness: 0.6 }),
  cover: new THREE.MeshPhysicalMaterial({ color: 0x8fd3ff, roughness: 0.2, transparent: true, opacity: 0.5 }),
  screw: new THREE.MeshStandardMaterial({ color: 0x9aa1a8, roughness: 0.25, metalness: 1 }),
  flex: new THREE.MeshStandardMaterial({ color: 0xc77b17, roughness: 0.5 }),
  ghost: new THREE.MeshBasicMaterial({ color: 0x3ebfe3, transparent: true, opacity: 0.35, depthWrite: false }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0x0b0f1a, roughness: 0.05, clearcoat: 1 }),
};
function batteryLabel(model) {
  return tex(512, 900, (x, w, h) => {
    x.fillStyle = '#16171b'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8e8e8'; x.font = 'bold 34px sans-serif'; x.fillText('Li-ion Battery', 40, 90);
    x.font = '26px sans-serif'; x.fillText(model.cap + ' mAh · 3.8 V', 40, 140); x.fillText('Simulación educativa', 40, 190);
    x.strokeStyle = '#555'; x.lineWidth = 4; x.strokeRect(24, 24, w - 48, h - 48);
  });
}

let phone, P = {}; // P: referencias a piezas
function buildPhone(model) {
  if (phone) scene.remove(phone);
  phone = new THREE.Group(); P = { screws: [], tScrews: [], strips: [] };
  const frameMat = new THREE.MeshStandardMaterial({ color: model.color, roughness: 0.32, metalness: 0.9 });
  // marco (anillo)
  const ring = rrShape(W, L, 1.1); const hole = rrShape(W - 0.5, L - 0.5, 0.9); ring.holes.push(new THREE.Path(hole.getPoints(48).reverse()));
  const fg = new THREE.ExtrudeGeometry(ring, { depth: T, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4 }); fg.rotateX(-Math.PI / 2);
  const frameM = new THREE.Mesh(fg, frameMat); frameM.position.y = -T / 2; frameM.castShadow = frameM.receiveShadow = true; phone.add(frameM);
  // puerto USB-C y tornillos pentalobe (abajo)
  const port = box(0.9, 0.3, 0.3, MAT.dark); port.position.set(0, 0, L / 2 - 0.05); phone.add(port);
  [-1.4, 1.4].forEach((x) => { const s = cyl(0.09, 0.06, MAT.screw, 10); s.rotation.x = Math.PI / 2; s.position.set(x, 0, L / 2 + 0.03); phone.add(s); P.screws.push(s); });
  // carcasa interna
  const floor = slab(W - 0.5, L - 0.5, 0.9, 0.12, MAT.enclosure); floor.position.y = -0.36; phone.add(floor);
  // placa lógica
  const board = box(W - 1.2, 0.12, 3.6, MAT.board); board.position.set(0, -0.18, -L / 2 + 2.7); phone.add(board);
  const sh = box(W - 2, 0.16, 2.6, MAT.shield); sh.position.set(-0.3, -0.1, -L / 2 + 2.7); phone.add(sh);
  // batería
  const bat = new THREE.Group();
  const bm = box(5.6, 0.42, 9.8, [MAT.foil, MAT.foil, new THREE.MeshPhysicalMaterial({ map: batteryLabel(model), roughness: 0.35, clearcoat: 0.4 }), MAT.foil, MAT.foil, MAT.foil]); bat.add(bm);
  if (model.screwed) { const pl = box(6.4, 0.06, 10.6, MAT.plate); pl.position.y = 0.24; bat.add(pl); }
  bat.position.set(-0.5, -0.08, 1.4); phone.add(bat); P.bat = bat;
  // tiras adhesivas (15 y 16): abajo izq, abajo der, arriba
  if (!model.screwed) [[-2.2, 6.4], [1.2, 6.4], [0, -3.6]].forEach(([x, z], i) => {
    const g = new THREE.Group(); const st = box(1.0, 0.03, 2.2, MAT.strip); st.position.z = i === 2 ? -1.0 : 1.0; g.add(st);
    const tb = box(1.0, 0.04, 0.6, MAT.tab); tb.position.z = i === 2 ? -2.3 : 2.3; tb.position.y = 0.02; g.add(tb);
    g.position.set(x - 0.5, 0.15, z - 1.4 + 1.4); phone.add(g); P.strips.push(g);
  });
  // tornillos Torx Plus de la placa de batería (17)
  if (model.screwed) {
    const n = model.screws, pts = [];
    for (let i = 0; i < n; i++) { const t = i / n, side = Math.floor(t * 4), f = (t * 4) % 1; const hw = 3.05, hl = 5.15; let x, z; if (side === 0) { x = -hw + f * 2 * hw; z = -hl; } else if (side === 1) { x = hw; z = -hl + f * 2 * hl; } else if (side === 2) { x = hw - f * 2 * hw; z = hl; } else { x = -hw; z = hl - f * 2 * hl; } pts.push([x, z]); }
    pts.forEach(([x, z], i) => { const s = new THREE.Group(); const hd = cyl(0.17, 0.08, MAT.screw, 6); s.add(hd); s.add(label(String(i + 1))); s.position.set(x - 0.5, 0.22, z + 1.4); phone.add(s); P.tScrews.push(s); });
  }
  // Taptic Engine y bocina inferior
  const tap = box(2.6, 0.38, 1.2, MAT.shield); tap.position.set(-1.9, -0.12, L / 2 - 1.3); phone.add(tap); P.tap = tap;
  const spk = box(2.4, 0.38, 1.2, MAT.dark); spk.position.set(1.9, -0.12, L / 2 - 1.3); phone.add(spk); P.spk = spk;
  if (model.screwed) { tap.visible = false; spk.position.x = 0; spk.scale.x = 2.4; }
  // conector de batería y su tapa
  const con = box(0.9, 0.12, 0.6, MAT.dark); con.position.set(2.3, -0.05, -3.6); phone.add(con); P.con = con;
  const fx = box(0.6, 0.03, 1.4, MAT.flex); fx.position.set(2.3, -0.06, -2.7); phone.add(fx);
  const cv = new THREE.Group(); cv.add(box(1.3, 0.05, 0.9, MAT.shield)); [[-0.5, -0.32], [0.5, -0.32], [0, 0.34]].forEach(([x, z]) => { const s = cyl(0.07, 0.06, MAT.screw, 8); s.position.set(x, 0.05, z); cv.add(s); });
  cv.position.set(2.3, 0.05, -3.6); phone.add(cv); P.cover = cv;
  // pantalla (frente) y cristal trasero
  const screenGroup = () => {
    const g = new THREE.Group();
    const d = slab(W - 0.1, L - 0.1, 1.05, 0.08, MAT.glass); g.add(d);
    const isl = slab(1.9, 0.55, 0.27, 0.01, new THREE.MeshBasicMaterial({ color: 0x000000 })); isl.position.set(0, 0.09, -L / 2 + 0.9); g.add(isl);
    P.screen = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, L - 0.8), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.0 }));
    P.screen.rotation.x = -Math.PI / 2; P.screen.position.y = 0.095; g.add(P.screen);
    return g;
  };
  const backGroup = () => {
    const g = new THREE.Group();
    g.add(slab(W - 0.1, L - 0.1, 1.05, 0.08, new THREE.MeshPhysicalMaterial({ color: model.color, roughness: 0.55, metalness: 0.2, clearcoat: 0.3 })));
    const bx = -W / 2 + 2.05, bz = -L / 2 + 2.2;
    const bump = slab(3.7, 3.9, 0.9, 0.08, new THREE.MeshPhysicalMaterial({ color: model.color, roughness: 0.2, metalness: 0.4, clearcoat: 1 })); bump.position.set(bx, 0.09, bz); g.add(bump);
    [[-0.85, -0.8], [0.85, 0], [-0.85, 0.8]].forEach(([x, z]) => { const l = cyl(0.62, 0.32, MAT.shield, 32); l.position.set(bx + x + 0.2, 0.3, bz + z); g.add(l); const gl = cyl(0.45, 0.02, MAT.lens, 32); gl.position.set(l.position.x, 0.47, l.position.z); g.add(gl); });
    return g;
  };
  const top = model.access === 'back' ? backGroup() : screenGroup();
  const bottom = model.access === 'back' ? screenGroup() : backGroup();
  top.position.x = -W / 2; // contenido relativo a la bisagra (lado derecho)
  const lid = new THREE.Group(); lid.add(top); lid.position.set(W / 2, T / 2 - 0.04, 0); phone.add(lid); P.lid = lid;
  bottom.rotation.z = Math.PI; bottom.position.y = -T / 2 + 0.04; phone.add(bottom);
  phone.rotation.z = model.access === 'back' ? Math.PI : 0; // el 16 Pro Max empieza boca arriba (pantalla visible)
  phone.position.y = T / 2 - 0.2;
  scene.add(phone);
}
function label(text) {
  const t = tex(64, 64, (x) => { x.fillStyle = '#F2C508'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.fillStyle = '#111'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 32, 34); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(0.55, 0.55, 1); s.position.y = 0.5; s.renderOrder = 5; s.name = 'num'; return s;
}
function screenShow(text) {
  if (!P.screen) return;
  P.screen.material = new THREE.MeshBasicMaterial({ map: tex(512, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1c33'); g.addColorStop(1, '#14324f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 44px sans-serif'; x.fillText('Asistente de', w / 2, 300); x.fillText('reparación', w / 2, 356);
    x.font = '32px sans-serif'; x.fillStyle = '#B6D485'; text.forEach((l, i) => x.fillText(l, w / 2, 470 + i * 56));
    x.strokeStyle = '#B6D485'; x.lineWidth = 14; x.beginPath(); x.arc(w / 2, 190, 60, 0.5, 2.6); x.stroke();
  }) });
}

// ---------- fantasmas clicables ----------
const ghosts = new THREE.Group(); scene.add(ghosts);
function clearGhosts() { while (ghosts.children.length) ghosts.remove(ghosts.children[0]); }
function ghost(obj3d, size, data) {
  const wp = new THREE.Vector3(); obj3d.getWorldPosition(wp);
  const g = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), MAT.ghost.clone()); g.position.copy(wp); g.userData = data; ghosts.add(g); return g;
}
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt) return; const mv = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null; if (mv > 8) return;
  const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(ghosts.children, false)[0]; if (hit) act(hit.object.userData);
});

// ---------- interfaz ----------
const ui = { kicker: $('dr-kicker'), title: $('dr-title'), levels: $('dr-levels'), goal: $('dr-goal'), steps: $('dr-steps'), panel: $('dr-panel'), hint: $('dr-hint'), inv: $('dr-inv'), invWrap: $('dr-inv-wrap'), msg: $('dr-msg'), overlay: $('dr-overlay'), tutor: $('dr-tutor-text'), timer: $('dr-timer') };
let tool = null, lv = 0, si = 0, errors = 0, job = null, t0 = 0;
const tutor = (t) => { ui.tutor.textContent = t; };
let mt = 0; function msg(t, k = 'info') { ui.msg.textContent = t; ui.msg.className = 'dr-msg is-' + k; ui.msg.hidden = false; clearTimeout(mt); mt = setTimeout(() => { ui.msg.hidden = true; }, k === 'bad' ? 6500 : 3500); }
function mistake(t) { errors++; sfx('bad'); msg(t, 'bad'); }
function renderInv() {
  ui.invWrap.hidden = false;
  ui.inv.innerHTML = TOOL_ORDER.map((k) => `<button type="button" class="dr-card dr-card-tool" data-tool="${k}" aria-pressed="${tool === k}"><span class="dr-card-ico dr-ico-txt" aria-hidden="true">${TOOLS[k].icon}</span><span class="dr-card-name">${esc(TOOLS[k].name)}</span></button>`).join('');
}
ui.inv.addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (!b) return; tool = b.dataset.tool; sfx('click'); renderInv(); onToolChange(); });

// ---------- modelos y trabajos ----------
const MODELS = [
  null,
  { id: 15, name: 'iPhone 15 Pro Max', color: 0x8a8680, access: 'front', cap: 4422, coverTool: 'precision', press: ['derecho', 'izquierdo'] },
  { id: 16, name: 'iPhone 16 Pro Max', color: 0xbfa48f, access: 'back', cap: 4685, coverTool: 'tripoint', press: ['izquierdo', 'derecho'] },
  { id: 17, name: 'iPhone 17 Pro Max', color: 0xe1771f, access: 'front', cap: 5088, coverTool: 'precision', screwed: true, screws: 15 },
];
// Pasos genéricos (se arma la lista según el modelo)
function stepsFor(m) {
  const lidName = m.access === 'back' ? 'el cristal trasero' : 'la pantalla';
  const S = [];
  S.push({ k: 'quiz', t: '¿Por dónde se abre?', q: `Orden de servicio: ${m.name}. Según su manual de reparación, ¿por dónde se llega a la batería?`, o: ['Por la pantalla (frente)', 'Por el cristal trasero'], a: m.access === 'back' ? 1 : 0, ok: m.access === 'back' ? 'Correcto: en el 16 Pro Max se retira el cristal trasero.' : 'Correcto: en este modelo se retira la pantalla.' });
  S.push({ k: 'tool', t: 'Equipo de protección', tool: 'epp', target: 'phone', ok: 'Guantes resistentes al calor y lentes con protección lateral: así lo pide el manual.' });
  S.push({ k: 'btn', t: 'Apaga el teléfono', b: 'Mantener botón lateral y apagar', ok: 'Teléfono apagado. Nunca se abre un equipo encendido.' });
  if (m.access === 'back') S.push({ k: 'flip', t: 'Voltea el teléfono', b: 'Voltear boca abajo' });
  S.push({ k: 'tool', t: 'Quita 2 tornillos pentalobe', tool: 'pentalobe', target: 'pentalobe', n: 2 });
  S.push({ k: 'heat', t: `Calienta ${lidName}`, ok: 'El adhesivo se ablandó.' });
  S.push({ k: 'tool', t: 'Pon la ventosa', tool: 'ventosa', target: 'lid' });
  S.push({ k: 'tool', t: 'Desliza la púa por las orillas', tool: 'pua', target: 'edges', n: 3 });
  S.push({ k: 'open', t: `Abre ${lidName} como libro` });
  S.push({ k: 'tool', t: 'Quita la tapa del conector', tool: m.coverTool, target: 'cover' });
  S.push({ k: 'tool', t: 'Desconecta la batería', tool: 'nylon', target: 'con', wrong: { metal: '¡No! Una espátula de metal puede hacer corto en el conector. Usa el palito de nylon.' } });
  if (!m.screwed) {
    S.push({ k: 'tool', t: 'Retira Taptic Engine y bocina', tool: 'precision', target: 'tapspk', n: 2 });
    S.push({ k: 'pull', t: 'Retira las 3 tiras adhesivas' });
    S.push({ k: 'tool', t: 'Saca la batería', tool: 'pinzas', target: 'bat', wrong: { metal: '¡Peligro! Hacer palanca con metal puede perforar la batería y provocar fuego. Si una tira se rompe, se usa el palito de nylon.' } });
    S.push({ k: 'tool', t: 'Limpia el adhesivo viejo', tool: 'alcohol', target: 'bed', ok: 'Adhesivo viejo limpio, sin tocar la zona marcada de la película.' });
    S.push({ k: 'newbat', t: 'Coloca la batería nueva' });
    S.push({ k: 'press', t: 'Usa la prensa de batería' });
    S.push({ k: 'btn', t: 'Quita la cubierta protectora', b: 'Jalar las pestañas de la cubierta', ok: 'Cubierta protectora retirada.' });
    S.push({ k: 'btn', t: 'Reinstala Taptic y bocina', b: 'Reinstalar Taptic Engine y bocina inferior' });
  } else {
    S.push({ k: 'order', t: `Quita ${m.screws} tornillos en orden` });
    S.push({ k: 'tool', t: 'Saca la batería', tool: 'pinzas', target: 'bat', wrong: { metal: 'No hace falta hacer palanca: en este modelo la batería ya no tiene tornillos. Levántala sujetándola bien.' } });
    S.push({ k: 'loose', t: 'Revisa tornillos sueltos' });
    S.push({ k: 'newbat', t: 'Coloca la batería nueva' });
    S.push({ k: 'torque', t: 'Aprieta con el torque correcto' });
  }
  S.push({ k: 'btn', t: 'Reconecta y cierra', b: `Reconectar batería, poner tapa y cerrar ${lidName}` });
  S.push({ k: 'final', t: 'Pruebas finales' });
  return S;
}
const LEVELS = [
  { title: 'Seguridad y herramientas', minutes: 3, tutor: '¡Hola! Soy la Ingeniera Volta. Antes de abrir un celular, un técnico conoce sus herramientas y las reglas de seguridad de las baterías de litio.' },
  { title: 'iPhone 15 Pro Max', minutes: 5, model: 1, tutor: 'Primera orden de servicio: un iPhone 15 Pro Max con la batería desgastada. ¡Sigue el manual paso a paso!' },
  { title: 'iPhone 16 Pro Max', minutes: 5, model: 2, tutor: 'Este modelo se abre diferente. Fíjate bien antes de empezar.' },
  { title: 'iPhone 17 Pro Max', minutes: 7, model: 3, tutor: 'El reto final: en el 17 Pro Max la batería va atornillada. Necesitas orden y el torque exacto.' },
];
const maxOpen = () => { let n = 0; while (n < TOTAL - 1 && saved.stars[n]) n++; return n; };
function renderLevels() {
  const open = maxOpen();
  ui.levels.innerHTML = LEVELS.map((l, i) => { const s = saved.stars[i] || 0, lock = i > open; return `<li><button type="button" class="dr-lv${i === lv ? ' is-cur' : ''}" data-lv="${i}" ${lock ? 'disabled' : ''} aria-label="Nivel ${i + 1}: ${esc(l.title)}${lock ? ', bloqueado' : ''}"><span>${i + 1}</span><i>${'★'.repeat(s)}</i></button></li>`; }).join('');
}
ui.levels.addEventListener('click', (e) => { const b = e.target.closest('[data-lv]'); if (b && !b.disabled) start(+b.dataset.lv); });
function renderSteps() {
  const list = job.map((s) => s.t);
  // muestra una ventana de pasos alrededor del actual
  const from = Math.max(0, si - 2), to = Math.min(list.length, from + 7);
  ui.steps.innerHTML = list.slice(from, to).map((s, k) => { const i = from + k; return `<li class="${i < si ? 'is-done' : i === si ? 'is-cur' : ''}"><span aria-hidden="true">${i < si ? '✓' : i + 1}</span>${esc(s)}</li>`; }).join('') + `<li class="dr-steps-count">Paso ${Math.min(si + 1, list.length)} de ${list.length}</li>`;
}

function start(i) {
  lv = i; si = 0; errors = 0; tool = null; t0 = performance.now(); ui.overlay.hidden = true; ui.msg.hidden = true; clearGhosts(); heat.on = false; pull.on = false;
  const l = LEVELS[i];
  ui.kicker.textContent = `Nivel ${i + 1} de ${TOTAL} · ${l.minutes} min`; ui.title.textContent = l.title; tutor(l.tutor);
  renderLevels(); ui.panel.onclick = null;
  if (i === 0) { buildPhone(MODELS[1]); intro(); return; }
  const m = MODELS[l.model]; buildPhone(m); job = stepsFor(m); job.model = m;
  ui.goal.textContent = `Cambia la batería del ${m.name} siguiendo el procedimiento del fabricante, sin dañar el equipo.`;
  renderInv(); renderSteps(); showStep();
}
function done(text) {
  if (text) msg(text, 'ok'); sfx('ok'); si++; tool = null; renderInv(); clearGhosts();
  if (si >= job.length) { finish(); return; }
  renderSteps(); showStep();
}
function finish(extra) {
  const s = errors === 0 ? 3 : errors <= 2 ? 2 : 1, secs = Math.round((performance.now() - t0) / 1000);
  saved.stars[lv] = Math.max(saved.stars[lv] || 0, s); save(); renderLevels(); sfx('win');
  const last = lv === TOTAL - 1;
  ui.overlay.innerHTML = `<div class="dr-ov-card" role="dialog" aria-label="Nivel completado"><p class="dr-ov-kicker">${lv ? '¡Reparación terminada!' : '¡Listo para reparar!'}</p><p class="dr-ov-stars" aria-label="${s} de 3 estrellas">${'★'.repeat(s)}<span>${'★'.repeat(3 - s)}</span></p><p>${esc(extra || (errors ? `Tiempo: ${secs} s · ${errors} ${errors === 1 ? 'error' : 'errores'}. Un técnico profesional repara sin errores: ¡inténtalo otra vez!` : `Tiempo: ${secs} s · ¡Sin errores, como un técnico certificado!`))}</p><div class="dr-ov-btns">${last ? '<a class="btn btn-yellow" href="#fin">Ver mi certificado</a>' : '<button type="button" class="btn btn-yellow" data-ov="next">Siguiente nivel</button>'}<button type="button" class="btn btn-outline-light" data-ov="again">Repetir</button></div></div>`;
  ui.overlay.hidden = false; if (last) { const f = $('fin'); if (f) f.hidden = false; }
}
ui.overlay.addEventListener('click', (e) => { const b = e.target.closest('[data-ov]'); if (!b) return; start(b.dataset.ov === 'next' ? Math.min(TOTAL - 1, lv + 1) : lv); });

// ---------- nivel 1: seguridad y herramientas ----------
function intro() {
  job = null; ui.invWrap.hidden = true;
  ui.goal.textContent = 'Responde las preguntas del técnico: herramientas y seguridad con baterías de litio.';
  const Q = [
    ['Los tornillos de la orilla inferior del iPhone (junto al puerto) tienen forma de flor de 5 puntas. ¿Qué desarmador usas?', ['Pentalobe', 'Cruz (Phillips)', 'Plano'], 0],
    ['¿Para qué se calienta la orilla de la pantalla o del cristal antes de abrir?', ['Para ablandar el adhesivo que la mantiene pegada', 'Para cargar la batería', 'Para limpiar el polvo'], 0],
    ['¿Qué es lo PRIMERO que se desconecta al abrir el teléfono?', ['La batería', 'La cámara', 'Las bocinas'], 0],
    ['Para despegar o hacer palanca cerca de la batería se usa…', ['Un palito de nylon (plástico)', 'Un desarmador de metal', 'Un cuchillo'], 0],
    ['¿Para qué hay un contenedor con arena en la mesa del técnico?', ['Para meter una batería que se calienta o echa humo', 'Para limpiar la pantalla', 'Para guardar tornillos'], 0],
    ['Una batería de litio inflada o perforada…', ['Es peligrosa: puede incendiarse, no se presiona ni se perfora', 'Se puede seguir usando', 'Se arregla con cinta'], 0],
  ];
  let qi = 0;
  const show = () => {
    ui.steps.innerHTML = Q.map((q, i) => `<li class="${i < qi ? 'is-done' : i === qi ? 'is-cur' : ''}"><span aria-hidden="true">${i < qi ? '✓' : i + 1}</span>Pregunta ${i + 1}</li>`).join('');
    if (qi >= Q.length) { finish('¡Conoces las herramientas y las reglas de seguridad! Ahora sí, a reparar.'); return; }
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    ui.panel.innerHTML = `<p class="dr-q"><strong>${qi + 1}/${Q.length}.</strong> ${esc(Q[qi][0])}</p><div class="dr-opts">${order.map((o) => `<button type="button" class="dr-opt" data-o="${o}">${esc(Q[qi][1][o])}</button>`).join('')}</div>`;
  };
  ui.panel.onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b || qi >= Q.length) return; if (+b.dataset.o === Q[qi][2]) { sfx('ok'); qi++; show(); } else { b.disabled = true; mistake('Esa no es la respuesta segura. Piensa como técnico.'); } };
  ui.hint.textContent = 'Regla de oro: con baterías de litio nada de metal, nada de presionar y siempre desconectar primero.';
  show();
}

// ---------- mostrar el paso actual ----------
const heat = { on: false, temp: 25, ok: 0, holding: false };
const pull = { on: false, idx: 0, prog: 0, tension: 0, holding: false, broken: false };
let orderNext = 0, looseFound = 0, torqueStep = 0, pressCount = 0;
function showStep() {
  const s = job[si], m = job.model; ui.panel.onclick = null; clearGhosts();
  const hints = {
    quiz: 'Cada modelo tiene su propio procedimiento. Revisa la orden de servicio.',
    tool: 'Elige la herramienta correcta en la parte de abajo y toca la zona azul en el teléfono (o usa el botón).',
    heat: 'Mantén presionado "Calentar". El adhesivo se ablanda entre 60 y 80 °C. ¡Más de 100 °C daña el equipo!',
    pull: 'Jala despacio: mantén presionado y suelta cuando la tensión suba mucho. Si jalas de golpe, la tira se rompe.',
    press: 'La prensa pega la batería parejo. Haz 3 pasadas de un lado, levanta la palanca y haz 3 del otro.',
    order: 'Los tornillos se quitan en el orden indicado con los números amarillos.',
    torque: 'Cada grupo de tornillos lleva su torque. Poco torque = tornillo flojo; mucho = se barre la rosca.',
  };
  ui.hint.textContent = hints[s.k] || 'Sigue la orden de trabajo.';
  if (s.k === 'quiz') { ui.panel.innerHTML = `<p class="dr-q">${esc(s.q)}</p><div class="dr-opts">${s.o.map((o, i) => `<button type="button" class="dr-opt" data-o="${i}">${esc(o)}</button>`).join('')}</div>`; ui.panel.onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b) return; if (+b.dataset.o === s.a) done(s.ok); else { b.disabled = true; mistake('Ese no es el procedimiento de este modelo. Abrir por el lado equivocado puede romper el equipo.'); } }; return; }
  if (s.k === 'btn' || s.k === 'flip' || s.k === 'open') {
    const label = s.k === 'open' ? `Abrir ${m.access === 'back' ? 'el cristal' : 'la pantalla'} hacia un lado` : s.b;
    ui.panel.innerHTML = `<button type="button" class="btn btn-yellow dr-save" data-b>${esc(label)}</button>${s.k === 'open' ? '<p class="dr-small">Ábrela despacio, sin forzar: los cables flexibles siguen conectados.</p>' : ''}`;
    ui.panel.onclick = (e) => { if (!e.target.closest('[data-b]')) return; doButton(s); }; return;
  }
  if (s.k === 'tool') { ui.panel.innerHTML = `<p class="dr-q">${esc(s.t)}.</p><p class="dr-small">Herramienta: elige la correcta en el carrito de abajo.</p><button type="button" class="dr-mini" data-use>Usar herramienta aquí</button>`; ui.panel.onclick = (e) => { if (e.target.closest('[data-use]')) act({ target: s.target, btn: true }); }; onToolChange(); return; }
  if (s.k === 'heat') { heat.on = true; heat.temp = 25; heat.ok = 0; ui.panel.innerHTML = `<p class="dr-q">Selecciona la pistola de calor y mantén presionado.</p><div class="dr-gauge"><div class="dr-gauge-zone"></div><i id="g-temp"></i></div><p class="dr-small"><b id="g-txt">25 °C</b> · Tiempo en la zona: <b id="g-ok">0.0</b> / 3 s</p><button type="button" class="btn btn-yellow dr-save dr-hold" id="hold-heat">Mantener para calentar</button>`; holdBtn('hold-heat', heat); return; }
  if (s.k === 'pull') { pull.on = true; pull.idx = 0; pull.prog = 0; pull.tension = 0; pull.broken = false; drawPull(); return; }
  if (s.k === 'newbat') {
    const nb = P.bat; nb.position.set(-12, -0.08, 1.4); nb.traverse((n) => { if (n.isMesh && n.material === MAT.foil) n.material = MAT.foil; }); nb.visible = true;
    if (!m.screwed && !nb.getObjectByName('liner')) { const ln = box(5.6, 0.02, 9.8, MAT.pink); ln.position.y = -0.22; ln.name = 'liner'; nb.add(ln); const cv = box(5.7, 0.02, 9.9, MAT.cover); cv.position.y = 0.23; cv.name = 'pcover'; nb.add(cv); }
    let peeled = !!m.screwed;
    const draw = () => { ui.panel.innerHTML = `${m.screwed ? '' : `<button type="button" class="dr-mini" data-liner ${peeled ? 'disabled' : ''}>1. Quitar la película rosa de abajo</button>`}<button type="button" class="dr-mini" data-place>${m.screwed ? 'Colocar sujetando las esquinas (superior derecha e inferior izquierda)' : '2. Alinear y bajar la batería'}</button><p class="dr-small">${m.screwed ? 'Antes de colocarla, revisaste que no hubiera tornillos sueltos.' : 'Deja puesta la cubierta protectora de arriba hasta después de la prensa.'}</p>`; };
    ui.panel.onclick = (e) => {
      if (e.target.closest('[data-liner]')) { peeled = true; const ln = nb.getObjectByName('liner'); if (ln) ln.visible = false; sfx('step'); draw(); }
      if (e.target.closest('[data-place]')) { if (!peeled) { mistake('Primero quita la película rosa: deja al descubierto el adhesivo nuevo.'); return; } anim(nb, new THREE.Vector3(-0.5, -0.08, 1.4)); done('Batería nueva en su lugar.'); }
    };
    draw(); return;
  }
  if (s.k === 'press') {
    const sides = m.press; let side = 0, c = 0, lever = false;
    const draw = () => { ui.panel.innerHTML = `<p class="dr-q">Manual de este modelo: 3 pasadas con la ranura del lado <b>${sides[0]}</b>, levantar la palanca y 3 pasadas con la del lado <b>${sides[1]}</b>.</p><p class="dr-small">Pasadas: ${side * 3 + c} / 6</p>` + (lever ? `<button type="button" class="btn btn-yellow dr-save" data-lever>Levantar la palanca roja y pasar al lado ${sides[1]}</button>` : `<button type="button" class="btn btn-yellow dr-save" data-pass>Pasada con la ranura del lado ${sides[side]}</button>`); };
    ui.panel.onclick = (e) => {
      if (tool !== 'prensa') { if (e.target.closest('[data-pass],[data-lever]')) mistake('Para pegar la batería parejo se usa la prensa de batería.'); return; }
      if (e.target.closest('[data-pass]')) { c++; sfx('step'); if (c >= 3) { if (side === 0) lever = true; else { done('Batería pegada de forma pareja.'); return; } } draw(); }
      else if (e.target.closest('[data-lever]')) { side = 1; c = 0; lever = false; sfx('click'); draw(); }
    };
    draw(); return;
  }
  if (s.k === 'order') { orderNext = 0; ui.panel.innerHTML = `<p class="dr-q">Este equipo es eSIM (no tiene bandeja SIM): lleva ${m.screws} tornillos Torx Plus 4IP.</p><p class="dr-small">Selecciona el torquímetro y toca los tornillos en orden: 1, 2, 3…</p><p class="dr-count">Siguiente: <strong id="o-next">1</strong></p><button type="button" class="dr-mini" data-onext>Quitar el siguiente tornillo</button>`; ui.panel.onclick = (e) => { if (e.target.closest('[data-onext]')) act({ target: 'tscrew', i: orderNext, btn: true }); }; onToolChange(); return; }
  if (s.k === 'loose') {
    looseFound = 0; const spots = [[-2.2, -1.5], [1.6, 3.8]];
    P.loose = spots.map(([x, z]) => { const sc = cyl(0.13, 0.12, MAT.screw, 6); sc.position.set(x, -0.25, z); phone.add(sc); return sc; });
    ui.panel.innerHTML = '<p class="dr-q">El manual pide revisar que no queden tornillos sueltos o piezas pegadas a las zonas magnéticas: podrían dañar la batería nueva.</p><p class="dr-count">Encontrados: <strong id="l-n">0</strong> / 2</p><p class="dr-small">Toca los tornillos sueltos (zonas azules).</p>';
    P.loose.forEach((sc, i) => ghost(sc, [0.9, 0.5, 0.9], { target: 'loose', i }));
    return;
  }
  if (s.k === 'torque') {
    torqueStep = 0; const G = [['12 tornillos (grupo 1)', 34], ['2 tornillos (grupo 2)', 16], ['1 tornillo (grupo 3)', 17.5]];
    const draw = () => { if (torqueStep >= G.length) { done('Todos los tornillos con su torque exacto.'); return; } ui.panel.innerHTML = `<p class="dr-q">Aprieta <b>${G[torqueStep][0]}</b>. ¿Qué torque indica el manual?</p><div class="dr-opts dr-opts-row">${[10, 16, 17.5, 34].map((v) => `<button type="button" class="dr-opt" data-tq="${v}">${v} Ncm</button>`).join('')}</div><p class="dr-small">Pista: el grupo grande va al torque más alto; los otros dos son de 16 y 17.5 Ncm.</p>`; };
    ui.panel.onclick = (e) => { const b = e.target.closest('[data-tq]'); if (!b) return; if (tool !== 'torx') { mistake('Necesitas el torquímetro Torx Plus 4IP.'); return; } if (+b.dataset.tq === G[torqueStep][1]) { sfx('step'); const n = [12, 2, 1][torqueStep], from = [0, 12, 14][torqueStep]; for (let k = from; k < from + n; k++) if (P.tScrews[k]) { P.tScrews[k].visible = true; P.tScrews[k].getObjectByName('num').visible = false; } torqueStep++; draw(); } else { b.disabled = true; mistake(+b.dataset.tq < G[torqueStep][1] ? 'Con ese torque el tornillo queda flojo.' : 'Demasiado torque: podrías barrer la rosca.'); } };
    draw(); return;
  }
  if (s.k === 'final') {
    const tests = [['shake', 'Sacudir suavemente: la batería no debe moverse'], ['charge', 'Cargar unos minutos (la batería nueva viene sin carga)'], ['ra', 'Abrir el Asistente de reparación']];
    let ti = 0; const draw = () => { ui.panel.innerHTML = tests.map(([k, t], i) => `<button type="button" class="dr-mini" data-test="${i}" ${i !== ti ? 'disabled' : ''}>${i < ti ? '✓ ' : ''}${esc(t)}</button>`).join(''); };
    ui.panel.onclick = (e) => { const b = e.target.closest('[data-test]'); if (!b) return; sfx('step'); if (ti === 0) { shake = 0.6; } if (ti === 2) { if (job.model.access === 'back') anim(phone, null, Math.PI); screenShow(['Batería nueva', 'Condición: 100%', 'Reparación completa ✓']); } ti++; if (ti >= tests.length) { setTimeout(() => done(), 600); return; } draw(); };
    draw();
  }
}
function holdBtn(id, st) {
  const b = $(id); if (!b) return;
  const on = (e) => { e.preventDefault(); st.holding = true; b.classList.add('is-on'); }, off = () => { st.holding = false; b.classList.remove('is-on'); };
  b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, off));
  b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') on(e); }); b.addEventListener('keyup', off);
}
function drawPull() {
  ui.panel.innerHTML = `<p class="dr-q">Tira ${pull.idx + 1} de 3 · usa las pinzas</p><div class="dr-gauge-row"><span>Avance</span><div class="dr-bar"><i id="p-prog" style="width:${pull.prog}%"></i></div></div><div class="dr-gauge-row"><span>Tensión</span><div class="dr-bar"><i id="p-ten" style="width:${pull.tension}%;background:#E94945"></i></div></div>${pull.broken ? '<button type="button" class="btn btn-outline-light dr-save" data-retrieve>Recuperar el pedazo con las pinzas</button>' : '<button type="button" class="btn btn-yellow dr-save dr-hold" id="hold-pull">Mantener para jalar despacio</button>'}`;
  if (!pull.broken) holdBtn('hold-pull', pull);
  ui.panel.onclick = (e) => { if (e.target.closest('[data-retrieve]')) { pull.broken = false; pull.tension = 0; sfx('step'); drawPull(); } };
}
function doButton(s) {
  const m = job.model;
  if (s.k === 'flip') { anim(phone, null, 0); done('Teléfono boca abajo: el cristal trasero queda arriba.'); return; }
  if (s.k === 'open') { if (!P.vent) { /* */ } openLid = 1; done(m.access === 'back' ? 'Cristal trasero abierto.' : 'Pantalla abierta hacia un lado.'); return; }
  if (s.t.startsWith('Reconecta')) { openLid = 0; P.cover.visible = true; done('Equipo cerrado.'); return; }
  if (s.t.startsWith('Reinstala')) { P.tap.visible = true; P.spk.visible = true; done('Taptic Engine y bocina en su lugar.'); return; }
  if (s.t.startsWith('Quita la cubierta')) { const c = P.bat.getObjectByName('pcover'); if (c) c.visible = false; done(s.ok); return; }
  done(s.ok);
}
function onToolChange() {
  if (!job || si >= job.length) return; const s = job[si]; clearGhosts();
  if (s.k === 'tool' && tool === s.tool) {
    const T = { phone: [P.lid, [W, 1, L]], pentalobe: null, lid: [P.lid, [W, 1, L]], edges: null, cover: [P.cover, [1.8, 0.6, 1.4]], con: [P.con, [1.4, 0.6, 1.1]], bat: [P.bat, [6, 1, 10.2]], bed: [P.bat, [6, 1, 10.2]], tapspk: null };
    if (s.target === 'pentalobe') P.screws.forEach((sc, i) => sc.visible && ghost(sc, [0.6, 0.6, 0.6], { target: 'pentalobe', i }));
    else if (s.target === 'edges') [[0, L / 2 - 0.2, 'abajo'], [-W / 2 + 0.2, 0, 'lado'], [0, -L / 2 + 0.2, 'arriba']].forEach(([x, z, n], i) => { const g = new THREE.Mesh(new THREE.BoxGeometry(i === 1 ? 0.6 : W * 0.8, 0.6, i === 1 ? L * 0.8 : 0.6), MAT.ghost.clone()); const wp = new THREE.Vector3(); phone.getWorldPosition(wp); g.position.set(x, wp.y + 0.5, z); g.userData = { target: 'edges', i }; ghosts.add(g); });
    else if (s.target === 'tapspk') [P.tap, P.spk].forEach((o, i) => o.visible && ghost(o, [2.8, 0.7, 1.4], { target: 'tapspk', i }));
    else if (T[s.target]) ghost(T[s.target][0], T[s.target][1], { target: s.target });
  }
  if (s.k === 'order' && tool === 'torx') P.tScrews.forEach((sc, i) => sc.visible && ghost(sc, [0.55, 0.5, 0.55], { target: 'tscrew', i }));
}
const usedEdges = new Set(), usedSet = new Set();
function act(d) {
  if (!job || si >= job.length) return; const s = job[si];
  if (s.k === 'loose' && d.target === 'loose') { P.loose[d.i].visible = false; looseFound++; sfx('item'); const n = $('l-n'); if (n) n.textContent = looseFound; ghosts.children.filter((g) => g.userData.i === d.i).forEach((g) => ghosts.remove(g)); if (looseFound >= 2) done('Carcasa limpia: sin tornillos sueltos.'); return; }
  if (s.k === 'order') {
    if (tool !== 'torx') { mistake('Para estos tornillos necesitas el torquímetro Torx Plus 4IP.'); return; }
    if (d.i !== orderNext) { mistake(`Ese es el tornillo ${d.i + 1}. Sigue el orden: toca el ${orderNext + 1}.`); return; }
    P.tScrews[d.i].visible = false; orderNext++; sfx('step'); const n = $('o-next'); if (n) n.textContent = orderNext + 1; onToolChange();
    if (orderNext >= job.model.screws) done('Todos los tornillos fuera, en orden.'); return;
  }
  if (s.k !== 'tool') return;
  if (!tool) { msg('Primero elige una herramienta del carrito de abajo.'); return; }
  if (tool !== s.tool) { mistake((s.wrong && s.wrong[tool]) || `Para "${s.t.toLowerCase()}" no se usa ${TOOLS[tool].name.toLowerCase()}.`); return; }
  if (s.target !== d.target && !d.btn) return;
  const n = s.n || 1;
  if (s.target === 'pentalobe') { const i = d.btn ? P.screws.findIndex((x) => x.visible) : d.i; if (i < 0) return; P.screws[i].visible = false; sfx('step'); onToolChange(); if (P.screws.every((x) => !x.visible)) done('Tornillos pentalobe fuera. Guárdalos en orden.'); return; }
  if (s.target === 'edges') { const i = d.btn ? [0, 1, 2].find((k) => !usedEdges.has(k)) : d.i; usedEdges.add(i); sfx('step'); ghosts.children.filter((g) => g.userData.i === i).forEach((g) => ghosts.remove(g)); if (usedEdges.size >= n) { usedEdges.clear(); done('Adhesivo cortado alrededor.'); } return; }
  if (s.target === 'tapspk') { const i = d.btn ? [0, 1].find((k) => !usedSet.has(k)) : d.i; usedSet.add(i); (i === 0 ? P.tap : P.spk).visible = false; sfx('step'); onToolChange(); if (usedSet.size >= 2) { usedSet.clear(); done('Taptic Engine y bocina retirados: ya se ven las pestañas de las tiras.'); } return; }
  if (s.target === 'cover') { P.cover.visible = false; done('Tapa del conector retirada.'); return; }
  if (s.target === 'con') { P.con.position.y += 0.15; done('Batería desconectada: ya es seguro trabajar.'); return; }
  if (s.target === 'bat') { anim(P.bat, new THREE.Vector3(-12, -0.08, 1.4)); done('Batería vieja fuera. Va al reciclaje de baterías, nunca a la basura.'); return; }
  if (s.target === 'lid') { done('Ventosa colocada: levanta un poquito para abrir un hueco.'); return; }
  done(s.ok);
}

// ---------- animaciones ----------
const anims = []; let openLid = 0, lidAng = 0, shake = 0;
function anim(obj, to, rotZ) { anims.push({ obj, from: obj.position.clone(), to, r0: obj.rotation.z, r1: rotZ, t: 0 }); }
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; controls.update();
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t = Math.min(1, a.t + dt * 1.6); const k = a.t * a.t * (3 - 2 * a.t); if (a.to) a.obj.position.lerpVectors(a.from, a.to, k).setY(a.from.y + Math.sin(k * Math.PI) * 2.5); if (a.r1 !== undefined) a.obj.rotation.z = a.r0 + (a.r1 - a.r0) * k; if (a.t >= 1) anims.splice(i, 1); }
  if (P.lid) { const target = openLid ? Math.PI * 0.97 : 0; lidAng += (target - lidAng) * Math.min(1, dt * 4); P.lid.rotation.z = -lidAng; }
  if (shake > 0 && phone) { shake -= dt; phone.position.x = Math.sin(now / 30) * 0.2 * shake; } else if (phone) phone.position.x = 0;
  // calor
  if (heat.on) {
    if (heat.holding) { if (tool !== 'calor') { heat.holding = false; mistake('Para calentar necesitas la pistola de calor.'); } else heat.temp += 14 * dt; } else heat.temp = Math.max(25, heat.temp - 6 * dt);
    if (heat.temp >= 60 && heat.temp <= 80) heat.ok += dt;
    if (heat.temp > 100) { heat.temp = 45; heat.holding = false; mistake('¡Demasiado calor! Arriba de 100 °C puedes dañar la pantalla o la batería. Calienta poco a poco.'); }
    const g = $('g-temp'); if (g) g.style.left = Math.min(100, (heat.temp - 20) / 100 * 100) + '%';
    const tx = $('g-txt'); if (tx) tx.textContent = Math.round(heat.temp) + ' °C'; const ok = $('g-ok'); if (ok) ok.textContent = Math.min(3, heat.ok).toFixed(1);
    if (heat.ok >= 3) { heat.on = false; done('El adhesivo está suave: listo para abrir.'); }
  }
  // tiras adhesivas
  if (pull.on && !pull.broken) {
    if (pull.holding) { if (tool !== 'pinzas') { pull.holding = false; mistake('Las tiras se jalan con las pinzas antiestáticas.'); } else { pull.prog += 14 * dt; pull.tension += 32 * dt; } } else pull.tension = Math.max(0, pull.tension - 55 * dt);
    if (pull.tension >= 100) { pull.broken = true; pull.holding = false; pull.prog = Math.max(0, pull.prog - 25); mistake('¡Se rompió la tira por jalar de corrido! Recupera el pedazo y jala más despacio, soltando de vez en cuando.'); drawPull(); }
    const st = P.strips[pull.idx]; if (st) st.scale.z = Math.max(0.05, 1 - pull.prog / 100);
    const p = $('p-prog'), t = $('p-ten'); if (p) p.style.width = pull.prog + '%'; if (t) t.style.width = pull.tension + '%';
    if (pull.prog >= 100) { if (st) st.visible = false; pull.idx++; pull.prog = 0; pull.tension = 0; sfx('item'); if (pull.idx >= 3) { pull.on = false; done('Las 3 tiras fuera. La batería ya está suelta.'); } else drawPull(); }
  }
  renderer.render(scene, cam);
}
// reloj
const tStart = Date.now(); setInterval(() => { const s = Math.floor((Date.now() - tStart) / 1000); ui.timer.textContent = `Clase: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} / 20:00`; }, 1000);
resize(); start(Math.min(maxOpen(), TOTAL - 1)); requestAnimationFrame(loop); emit();
window.IK_BAT = { start, get step() { return job && job[si]; }, act, setTool: (t) => { tool = t; renderInv(); onToolChange(); }, heat, pull };
