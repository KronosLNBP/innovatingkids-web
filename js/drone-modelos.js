// Innovating Kids — "Arma tu drone": modelos 3D semirrealistas de las piezas (three.js).
// Unidades: 1 = 10 cm. Frente del drone hacia -Z.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const cache = {};

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

// ---------- materiales ----------
export function mats() {
  if (cache.m) return cache.m;
  const carbon = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#16181b'; x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let i = 0; i < w; i += 16) {
      const on = ((i + y) / 16) % 2 === 0;
      const g = x.createLinearGradient(i, y, on ? i + 16 : i, on ? y : y + 16);
      g.addColorStop(0, '#22262b'); g.addColorStop(0.5, '#3a3f46'); g.addColorStop(1, '#1d2024');
      x.fillStyle = g; x.fillRect(i + 1, y + 1, 14, 14);
    }
  }, [6, 6]);
  const pcb = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#123d22'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(160,220,140,.35)'; x.lineWidth = 2;
    for (let i = 0; i < 40; i++) { x.beginPath(); const sx = Math.random() * w, sy = Math.random() * h; x.moveTo(sx, sy); x.lineTo(sx + (Math.random() - 0.5) * 120, sy); x.lineTo(sx + (Math.random() - 0.5) * 120, sy + (Math.random() - 0.5) * 120); x.stroke(); }
    x.fillStyle = '#d9b44a'; for (let i = 0; i < 60; i++) x.fillRect(Math.random() * w, Math.random() * h, 5, 5);
    x.fillStyle = '#fff'; x.font = 'bold 18px sans-serif'; x.fillText('F7 FC', 12, 28);
  });
  const mat = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#245c43'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1;
    for (let i = 0; i <= w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2;
    for (let i = 0; i <= w; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
  }, [3, 2]);
  const wood = canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#8a5a34'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${60 + Math.random() * 40},${30 + Math.random() * 20},10,.25)`; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 8, w * 0.6, y - 8, w, y + Math.random() * 6); x.stroke(); }
  }, [2, 1]);
  cache.m = {
    carbon: new THREE.MeshPhysicalMaterial({ map: carbon, roughness: 0.38, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.25 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.32, metalness: 0.9 }),
    aluRed: new THREE.MeshStandardMaterial({ color: 0xd8262f, roughness: 0.3, metalness: 0.75 }),
    aluBlue: new THREE.MeshStandardMaterial({ color: 0x1e64c8, roughness: 0.3, metalness: 0.75 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.55, metalness: 0.4 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.35, metalness: 0.9 }),
    pcb: new THREE.MeshStandardMaterial({ map: pcb, roughness: 0.55, metalness: 0.1 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd9b44a, roughness: 0.25, metalness: 1 }),
    solder: new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.15, metalness: 1 }),
    wireRed: new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.5 }),
    wireBlack: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 }),
    wireYellow: new THREE.MeshStandardMaterial({ color: 0xf2c508, roughness: 0.5 }),
    wireBlue: new THREE.MeshStandardMaterial({ color: 0x1e88e5, roughness: 0.5 }),
    xt60: new THREE.MeshStandardMaterial({ color: 0xf2c508, roughness: 0.45 }),
    strap: new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.9 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.95 }),
    ghost: new THREE.MeshBasicMaterial({ color: 0x3ebfe3, transparent: true, opacity: 0.35, depthWrite: false }),
    mat: new THREE.MeshStandardMaterial({ map: mat, roughness: 0.85 }),
    wood: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.7 }),
    propCW: new THREE.MeshPhysicalMaterial({ color: 0xf2c508, roughness: 0.3, transmission: 0.25, thickness: 0.05, side: THREE.DoubleSide }),
    propCCW: new THREE.MeshPhysicalMaterial({ color: 0xe94945, roughness: 0.3, transmission: 0.25, thickness: 0.05, side: THREE.DoubleSide }),
    lens: new THREE.MeshPhysicalMaterial({ color: 0x0b1020, roughness: 0.05, metalness: 0.2, clearcoat: 1 }),
    led: new THREE.MeshBasicMaterial({ color: 0x3ebfe3 }),
  };
  return cache.m;
}

function cast(o) { o.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); return o; }
function box(w, h, d, m) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); }
function cyl(r1, r2, h, m, seg = 32) { return new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); }
function rounded(w, d, r, h, m) {
  const s = new THREE.Shape(); const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); g.translate(0, 0, 0);
  return new THREE.Mesh(g, m);
}

// Posiciones de los motores (numeración tipo Betaflight): 1 atrás-der, 2 frente-der, 3 atrás-izq, 4 frente-izq
export const ARM = 1.05;
export const MOTOR_POS = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => new THREE.Vector3(x * ARM * 0.7071, 0, z * ARM * 0.7071));

export function frame() {
  const m = mats(), g = new THREE.Group(); g.name = 'marco';
  const plate = rounded(0.62, 0.95, 0.12, 0.04, m.carbon); g.add(plate);
  for (const p of MOTOR_POS) {
    const len = ARM + 0.12, a = Math.atan2(p.x, p.z);
    const arm = rounded(0.17, len, 0.08, 0.045, m.carbon);
    arm.geometry.translate(0, 0, len / 2);
    arm.rotation.y = a; g.add(arm);
    const pad = cyl(0.13, 0.13, 0.046, m.carbon); pad.position.set(p.x, 0.023, p.z); g.add(pad);
  }
  // separadores de aluminio para la torre electrónica
  for (const [x, z] of [[0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [-0.15, -0.15]]) { const s = cyl(0.018, 0.018, 0.34, m.aluRed, 6); s.position.set(x, 0.21, z); g.add(s); }
  return cast(g);
}
export function topPlate() {
  const m = mats(), p = rounded(0.5, 0.82, 0.1, 0.03, m.carbon); p.name = 'tapa'; p.position.y = 0.38; return cast(p);
}

export function motor(color = 'red') {
  const m = mats(), g = new THREE.Group(); g.name = 'motor';
  const base = cyl(0.12, 0.13, 0.05, m.dark); base.position.y = 0.025; g.add(base);
  const bell = cyl(0.135, 0.135, 0.13, color === 'blue' ? m.aluBlue : m.aluRed, 40); bell.position.y = 0.115; g.add(bell);
  const ring = cyl(0.137, 0.137, 0.02, m.dark, 40); ring.position.y = 0.06; g.add(ring);
  const coils = cyl(0.11, 0.11, 0.05, m.copper, 18); coils.position.y = 0.07; g.add(coils);
  const cap = cyl(0.06, 0.09, 0.03, m.alu, 24); cap.position.y = 0.195; g.add(cap);
  const shaft = cyl(0.02, 0.02, 0.12, m.alu, 12); shaft.position.y = 0.26; g.add(shaft);
  const nut = cyl(0.035, 0.035, 0.04, m.alu, 6); nut.position.y = 0.3; nut.name = 'tuerca'; nut.visible = false; g.add(nut);
  g.userData.top = 0.3;
  return cast(g);
}
export function screws(n = 4, r = 0.08) {
  const m = mats(), g = new THREE.Group(); g.name = 'tornillos';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + Math.PI / 4, s = new THREE.Group();
    const head = cyl(0.022, 0.022, 0.016, m.alu, 6); s.add(head);
    const slot = box(0.03, 0.006, 0.006, m.dark); slot.position.y = 0.009; s.add(slot);
    s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); s.userData.angle = a; g.add(s);
  }
  return cast(g);
}

export function prop(dir = 'CW', blades = 3, radius = 0.4) {
  const m = mats(), g = new THREE.Group(); g.name = 'helice';
  const hub = cyl(0.045, 0.045, 0.05, m.dark, 20); g.add(hub);
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.015); shape.bezierCurveTo(radius * 0.3, -0.07, radius * 0.75, -0.06, radius, -0.012);
  shape.quadraticCurveTo(radius * 1.02, 0.01, radius * 0.96, 0.022); shape.bezierCurveTo(radius * 0.6, 0.04, radius * 0.3, 0.035, 0, 0.015);
  const bg = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: false });
  bg.rotateX(Math.PI / 2);
  const pm = dir === 'CW' ? m.propCW : m.propCCW;
  for (let i = 0; i < blades; i++) {
    const b = new THREE.Mesh(bg, pm); b.rotation.y = (i / blades) * TAU; b.rotation.x = (dir === 'CW' ? 1 : -1) * 0.18; g.add(b);
  }
  // disco borroso para cuando gira rápido
  const blur = new THREE.Mesh(new THREE.CircleGeometry(radius, 48), new THREE.MeshBasicMaterial({ color: dir === 'CW' ? 0xf2c508 : 0xe94945, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }));
  blur.rotation.x = -Math.PI / 2; blur.name = 'blur'; g.add(blur);
  g.userData.dir = dir;
  return cast(g);
}

function board(w, d, label, extra) {
  const m = mats(), g = new THREE.Group();
  const b = box(w, 0.016, d, m.pcb); g.add(b);
  const mcu = box(w * 0.32, 0.02, d * 0.32, m.chip); mcu.position.y = 0.018; g.add(mcu);
  for (const [x, z] of [[-0.35, 0.3], [0.32, -0.32], [0.3, 0.28]]) { const c = box(w * 0.12, 0.014, d * 0.1, m.chip); c.position.set(x * w, 0.015, z * d); g.add(c); }
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const h = cyl(0.02, 0.02, 0.018, m.gold, 12); h.position.set(x * (w / 2 - 0.035), 0.002, z * (d / 2 - 0.035)); g.add(h); }
  if (extra) extra(g, m);
  g.userData.label = label;
  return g;
}
export function esc() {
  const g = board(0.34, 0.34, 'ESC 4 en 1', (g, m) => {
    for (const p of MOTOR_POS) { const pad = box(0.05, 0.006, 0.07, m.gold); const d = p.clone().normalize().multiplyScalar(0.14); pad.position.set(d.x, 0.011, d.z); pad.rotation.y = Math.atan2(d.x, d.z); pad.name = 'pad'; g.add(pad); }
    const cap = cyl(0.05, 0.05, 0.14, m.dark, 20); cap.rotation.z = Math.PI / 2; cap.position.set(0, 0.04, 0.24); cap.name = 'capacitor'; g.add(cap);
    const bp = box(0.12, 0.008, 0.05, m.gold); bp.position.set(0, 0.012, 0.15); bp.name = 'padBateria'; g.add(bp);
  });
  g.name = 'esc'; return cast(g);
}
export function fc() {
  const g = board(0.34, 0.34, 'Controladora de vuelo', (g, m) => {
    const led = box(0.02, 0.01, 0.02, m.led); led.position.set(0.12, 0.016, -0.12); led.name = 'led'; g.add(led);
    const usb = box(0.06, 0.03, 0.04, m.alu); usb.position.set(-0.17, 0.02, 0); g.add(usb);
    const arrow = box(0.02, 0.004, 0.09, mats().solder); arrow.position.set(0, 0.03, -0.1); g.add(arrow);
  });
  g.name = 'fc'; return cast(g);
}
export function receiver() {
  const m = mats(), g = new THREE.Group(); g.name = 'receptor';
  g.add(box(0.12, 0.03, 0.16, m.pcb));
  const shell = box(0.13, 0.025, 0.17, new THREE.MeshPhysicalMaterial({ color: 0x9fd3e8, transparent: true, opacity: 0.55, roughness: 0.2 })); shell.position.y = 0.025; g.add(shell);
  for (const s of [-1, 1]) { const ant = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.02, 0.08), new THREE.Vector3(s * 0.1, 0.05, 0.3), new THREE.Vector3(s * 0.3, 0.06, 0.55)]), 20, 0.008, 6), m.wireBlack); g.add(ant); const tip = cyl(0.012, 0.012, 0.12, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), 8); tip.position.set(s * 0.33, 0.06, 0.6); tip.rotation.x = Math.PI / 2; tip.rotation.z = -s * 0.5; g.add(tip); }
  return cast(g);
}
export function camera() {
  const m = mats(), g = new THREE.Group(); g.name = 'camara';
  const body = box(0.19, 0.19, 0.19, m.dark); g.add(body);
  const lens = cyl(0.07, 0.08, 0.1, m.dark, 24); lens.rotation.x = Math.PI / 2; lens.position.z = -0.13; g.add(lens);
  const glass = cyl(0.055, 0.055, 0.01, m.lens, 24); glass.rotation.x = Math.PI / 2; glass.position.z = -0.185; g.add(glass);
  for (const s of [-1, 1]) { const side = box(0.02, 0.26, 0.2, m.aluRed); side.position.x = s * 0.115; g.add(side); }
  g.rotation.x = 0.35;
  return cast(g);
}
export function battery(spec) {
  const m = mats(), g = new THREE.Group(); g.name = 'bateria';
  const L = spec?.size?.[0] || 0.75, W = spec?.size?.[1] || 0.35, H = spec?.size?.[2] || 0.32;
  const label = canvasTex(512, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, spec?.color || '#0D5085'); gr.addColorStop(1, '#0a2238');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#F2C508'; x.fillRect(0, h - 40, w, 40);
    x.fillStyle = '#fff'; x.font = 'bold 64px sans-serif'; x.fillText(spec?.cells || '4S', 24, 86);
    x.font = 'bold 44px sans-serif'; x.fillText((spec?.mah || 1300) + ' mAh', 24, 150);
    x.font = 'bold 30px sans-serif'; x.fillText('LiPo · 14.8 V', 24, 196);
    x.fillStyle = '#0a2238'; x.font = 'bold 26px sans-serif'; x.fillText('IK POWER', 24, h - 12);
  });
  const shrink = new THREE.MeshPhysicalMaterial({ map: label, roughness: 0.35, clearcoat: 0.6 });
  const side = new THREE.MeshPhysicalMaterial({ color: spec?.color || '#0D5085', roughness: 0.4, clearcoat: 0.5 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(L, H, W), [side, side, shrink, side, side, side]); g.add(b);
  const lead = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(L / 2, 0, 0.05), new THREE.Vector3(L / 2 + 0.15, 0.05, 0.08), new THREE.Vector3(L / 2 + 0.25, 0.12, 0.05)]), 16, 0.022, 8), m.wireRed);
  g.add(lead);
  const xt = box(0.1, 0.06, 0.05, m.xt60); xt.position.set(L / 2 + 0.3, 0.13, 0.05); xt.name = 'xt60'; g.add(xt);
  const strap = box(0.1, H + 0.04, W + 0.04, m.strap); strap.position.x = -L * 0.2; g.add(strap); const s2 = strap.clone(); s2.position.x = L * 0.2; g.add(s2);
  g.userData.h = H;
  return cast(g);
}
export function wire(points, color = 'black', r = 0.012) {
  const m = mats();
  const mat = { red: m.wireRed, black: m.wireBlack, yellow: m.wireYellow, blue: m.wireBlue }[color] || m.wireBlack;
  return cast(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, r, 8), mat));
}

// ---------- mesa de trabajo ----------
export function workbench() {
  const m = mats(), g = new THREE.Group();
  const top = box(9, 0.3, 5.5, m.wood); top.position.y = -0.17; top.receiveShadow = true; g.add(top);
  const cut = box(5.2, 0.02, 3.4, m.mat); cut.position.set(0, 0, 0.2); cut.receiveShadow = true; g.add(cut);
  // desarmador
  const sd = new THREE.Group();
  const handle = cyl(0.07, 0.08, 0.55, new THREE.MeshStandardMaterial({ color: 0xe94945, roughness: 0.5 }), 6); handle.rotation.z = Math.PI / 2; sd.add(handle);
  const shaft = cyl(0.018, 0.018, 0.6, m.alu, 10); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.55; sd.add(shaft);
  sd.position.set(-2.9, 0.08, 1.6); sd.rotation.y = 0.4; g.add(cast(sd));
  // cautín en su base
  const st = new THREE.Group();
  const base = cyl(0.25, 0.3, 0.12, m.dark, 24); st.add(base);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 24), m.alu); coil.position.set(0, 0.3, 0); coil.rotation.x = 1.1; st.add(coil);
  const iron = cyl(0.04, 0.05, 0.7, new THREE.MeshStandardMaterial({ color: 0x1e64c8, roughness: 0.5 }), 12); iron.position.set(0.05, 0.35, 0.15); iron.rotation.x = 1.1; st.add(iron);
  st.position.set(3.1, 0.06, -1.2); g.add(cast(st));
  // carrete de soldadura
  const reel = cyl(0.22, 0.22, 0.18, m.solder, 32); reel.position.set(3.3, 0.09, 0.6); g.add(cast(reel));
  // multímetro
  const mm = box(0.5, 0.12, 0.85, new THREE.MeshStandardMaterial({ color: 0xf2c508, roughness: 0.6 })); mm.position.set(-3.2, 0.06, -1.1); mm.rotation.y = -0.3; g.add(cast(mm));
  const scr = box(0.36, 0.01, 0.22, new THREE.MeshStandardMaterial({ color: 0x9fb89a, roughness: 0.3 })); scr.position.set(-3.2, 0.125, -1.35); scr.rotation.y = -0.3; g.add(scr);
  return g;
}

// ---------- campo de vuelo ----------
export function field() {
  const g = new THREE.Group();
  const grass = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#5d8f3a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${40 + Math.random() * 60},${100 + Math.random() * 70},${20 + Math.random() * 30},.5)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
  }, [60, 60]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const trunk = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6b2a, roughness: 0.9 });
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const a = r() * TAU, d = 60 + r() * 120, t = new THREE.Group();
    const tr = cyl(0.25, 0.35, 3, trunk, 8); tr.position.y = 1.5; t.add(tr);
    const cr = new THREE.Mesh(new THREE.ConeGeometry(1.8 + r(), 5 + r() * 3, 9), leaf); cr.position.y = 5; t.add(cr);
    t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); g.add(cast(t));
  }
  return g;
}
export function pad(label = 'H', color = '#F2C508') {
  const t = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#263238'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, TAU); x.fill();
    x.strokeStyle = color; x.lineWidth = 14; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 16, 0, TAU); x.stroke();
    x.fillStyle = color; x.font = 'bold 130px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, w / 2, h / 2 + 6);
  });
  const p = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
  p.rotation.x = -Math.PI / 2; p.position.y = 0.02; p.receiveShadow = true; return p;
}
export function ring(radius = 1.6) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.12, 12, 48), new THREE.MeshStandardMaterial({ color: 0xf2c508, emissive: 0x6b5500, roughness: 0.4 }));
  g.add(t); const post = cyl(0.06, 0.06, 1, new THREE.MeshStandardMaterial({ color: 0x777777 }), 8); g.add(post); g.userData.post = post;
  return cast(g);
}
