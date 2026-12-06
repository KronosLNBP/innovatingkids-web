// Laboratorio de Circuitos Eléctricos (Innovating Ingeniería)
import { createLab, fmt, num, near, label, C, arrow } from './ing-core.js';

// ---------- símbolos de esquemático ----------
const WIRE = '#CFE3F2';
function wire(ctx, pts, color = WIRE, w = 2.5) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
// resistencia en zigzag entre (x1,y1) y (x2,y2) (horizontal o vertical)
function res(ctx, x1, y1, x2, y2, name, value, color = C.yellow) {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux, body = Math.min(70, L * 0.6), a = (L - body) / 2;
  wire(ctx, [[x1, y1], [x1 + ux * a, y1 + uy * a]]);
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1 + ux * a, y1 + uy * a);
  for (let k = 1; k <= 6; k++) { const t = a + body * (k - 0.5) / 6, s = k % 2 ? 9 : -9; ctx.lineTo(x1 + ux * t + nx * s, y1 + uy * t + ny * s); }
  ctx.lineTo(x1 + ux * (a + body), y1 + uy * (a + body)); ctx.stroke();
  wire(ctx, [[x1 + ux * (a + body), y1 + uy * (a + body)], [x2, y2]]);
  const mx = (x1 + x2) / 2 + nx * 26, my = (y1 + y2) / 2 + ny * 26;
  if (name) label(ctx, name, mx, my - (value ? 8 : 0), { align: 'center', color, bold: true, size: 13 });
  if (value) label(ctx, value, mx, my + 9, { align: 'center', color: C.line, size: 12, mono: true });
}
function battery(ctx, x, y1, y2, text) { // vertical, + arriba
  const m = (y1 + y2) / 2; wire(ctx, [[x, y1], [x, m - 8]]); wire(ctx, [[x, m + 8], [x, y2]]);
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 18, m - 8); ctx.lineTo(x + 18, m - 8); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 9, m + 8); ctx.lineTo(x + 9, m + 8); ctx.stroke();
  label(ctx, '+', x + 24, m - 16, { color: C.red, bold: true }); label(ctx, text, x - 26, m, { align: 'right', color: C.line, bold: true, mono: true });
}
function node(ctx, x, y) { ctx.fillStyle = WIRE; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); }
function meter(ctx, x, y, text, unit) {
  ctx.fillStyle = '#1C2E1A'; ctx.strokeStyle = '#7ED37A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, 150, 56, 10); ctx.fill(); ctx.stroke();
  label(ctx, text, x + 136, y + 30, { align: 'right', color: '#B8F5A8', size: 24, bold: true, mono: true }); label(ctx, unit, x + 10, y + 14, { color: '#7ED37A', size: 11, bold: true });
}
// resistencia "real" con bandas de colores
const BANDS = { negro: '#111', café: '#7B4A24', rojo: '#D62E2E', naranja: '#F28A1E', amarillo: '#F2D21B', verde: '#2E9E4B', azul: '#2E62D6', violeta: '#8A4FD1', gris: '#8A8A8A', blanco: '#F2F2F2', dorado: '#C9A227' };
function realRes(ctx, W, H, bands) {
  const cx = W / 2, cy = H / 2, w = Math.min(360, W * 0.6), h = w * 0.3;
  wire(ctx, [[cx - w / 2 - 80, cy], [cx + w / 2 + 80, cy]], '#B9C3CA', 5);
  const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); g.addColorStop(0, '#F3DDB2'); g.addColorStop(0.5, '#D9B77E'); g.addColorStop(1, '#A9864E');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fill();
  bands.forEach((b, i) => { const x = cx - w / 2 + w * (i < 3 ? 0.2 + i * 0.13 : 0.8); ctx.fillStyle = BANDS[b]; ctx.fillRect(x - w * 0.035, cy - h / 2 + 2, w * 0.07, h - 4); });
  bands.forEach((b, i) => { const x = cx - w / 2 + w * (i < 3 ? 0.2 + i * 0.13 : 0.8); label(ctx, b, x, cy + h / 2 + 22 + (i % 2) * 18, { align: 'center', size: 13, color: C.line }); });
  label(ctx, 'Tabla: negro 0 · café 1 · rojo 2 · naranja 3 · amarillo 4 · verde 5 · azul 6 · violeta 7 · gris 8 · blanco 9', W / 2, H - 22, { align: 'center', size: 12, color: C.muted });
}
const resTask = (bands, ohms, txt) => ({
  type: 'number', prompt: `Lee el código de colores de esta resistencia de 4 bandas (${bands.join(', ')}). ¿Cuál es su valor nominal?`,
  fields: [{ label: 'R =', answer: ohms, tol: 0.001, unit: 'Ω', ph: 'ej. 330 o 4.7k' }], hint: 'Banda 1 y 2: dígitos. Banda 3: número de ceros (multiplicador). Banda 4 (dorado): tolerancia ±5%.', explain: txt,
  scene: (ctx, W, H) => realRes(ctx, W, H, bands),
});
// LED con brillo según corriente
function led(ctx, x, y, mA) {
  const burn = mA > 25, on = Math.max(0, Math.min(1, mA / 20));
  if (!burn && on > 0) { const g = ctx.createRadialGradient(x, y, 2, x, y, 60 * on + 10); g.addColorStop(0, `rgba(255,70,60,${0.8 * on})`); g.addColorStop(1, 'rgba(255,70,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 70, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = burn ? '#3a2b2b' : `rgb(${120 + 135 * on},${40 + 30 * on},${40})`; ctx.strokeStyle = C.line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y); ctx.lineTo(x - 14, y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, y - 14); ctx.lineTo(x + 14, y + 14); ctx.stroke();
  if (burn) { label(ctx, '¡Se quemó!', x, y - 34, { align: 'center', color: C.red, bold: true }); for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(200,200,200,.5)'; ctx.beginPath(); ctx.arc(x - 6 + k * 8, y - 50 - k * 6, 6, 0, Math.PI * 2); ctx.stroke(); } }
}
const loop = (ctx, W, H) => { const l = W * 0.22, r = W * 0.78, t = H * 0.22, b = H * 0.78; return { l, r, t, b }; };

const E12 = [1000, 1200, 1500, 1800, 2200, 2700, 3300, 3900, 4700, 5600, 6800, 8200, 10000];
const kfmt = (v) => (v >= 1000 ? (v / 1000).toString().replace('.', '.') + ' kΩ' : v + ' Ω');

const LEVELS = [
  {
    title: 'Código de colores y magnitudes', minutes: 5,
    intro: 'Antes de armar un circuito hay que leer los componentes. Las resistencias indican su valor con bandas de colores.',
    tasks: [
      resTask(['amarillo', 'violeta', 'rojo', 'dorado'], 4700, 'Amarillo (4), violeta (7) y rojo (×100): 4 700 Ω = 4.7 kΩ ±5%.'),
      resTask(['rojo', 'rojo', 'café', 'dorado'], 220, 'Rojo (2), rojo (2) y café (×10): 220 Ω ±5%.'),
      resTask(['café', 'negro', 'naranja', 'dorado'], 10000, 'Café (1), negro (0) y naranja (×1000): 10 kΩ ±5%.'),
    ],
  },
  {
    title: 'Ley de Ohm y potencia', minutes: 7,
    intro: 'V = I·R relaciona voltaje, corriente y resistencia. La potencia P = V·I indica cuánto se calienta un componente.',
    tasks: [
      {
        type: 'number', prompt: 'Una pila de <b>9 V</b> alimenta una resistencia de <b>1.5 kΩ</b>. ¿Qué corriente circula?', fields: [{ label: 'I =', answer: 6, tol: 0.01, unit: 'mA' }],
        hint: 'I = V/R = 9 / 1500. El resultado sale en amperes: multiplícalo por 1000 para mA.', explain: 'I = 9/1500 = 0.006 A = 6 mA.',
        scene(ctx, W, H) { const { l, r, t, b } = loop(ctx, W, H); battery(ctx, l, t, b, '9 V'); wire(ctx, [[l, t], [r, t], [r, H * 0.35]]); res(ctx, r, H * 0.35, r, H * 0.65, 'R', '1.5 kΩ'); wire(ctx, [[r, H * 0.65], [r, b], [l, b]]); arrow(ctx, W * 0.42, t - 18, W * 0.58, t - 18, C.cyan); label(ctx, 'I = ?', W / 2, t - 36, { align: 'center', color: C.cyan, bold: true }); },
      },
      {
        type: 'number', prompt: 'En ese mismo circuito, ¿qué potencia disipa la resistencia? (Elige después una resistencia de 1/4 W o mayor.)', fields: [{ label: 'P =', answer: 54, tol: 0.01, unit: 'mW' }],
        hint: 'P = V·I = 9 V × 0.006 A, o P = V²/R.', explain: 'P = 9 × 0.006 = 0.054 W = 54 mW: una resistencia de 1/4 W (250 mW) es suficiente.',
        scene(ctx, W, H) { const { l, r, t, b } = loop(ctx, W, H); battery(ctx, l, t, b, '9 V'); wire(ctx, [[l, t], [r, t], [r, H * 0.35]]); res(ctx, r, H * 0.35, r, H * 0.65, 'R', '1.5 kΩ', C.orange); wire(ctx, [[r, H * 0.65], [r, b], [l, b]]); meter(ctx, W / 2 - 75, H / 2 - 28, '6.00', 'mA'); },
      },
      {
        type: 'interactive', button: 'Conectar',
        prompt: 'Diseña la resistencia limitadora de un <b>LED rojo</b> (V<sub>f</sub> = 2 V, 20 mA) alimentado con <b>5 V</b>. Elige un valor comercial y conecta.',
        controls: [{ key: 'R', label: 'Resistencia', options: [47, 100, 150, 330, 1000], value: 330, fmt: kfmt }],
        live: (st) => `I = (5 − 2)/R = ${fmt(3 / st.R * 1000, 1)} mA`,
        run: 900, check: (st) => { const mA = 3 / st.R * 1000; return st.R === 150 ? { ok: true, msg: 'R = (5 − 2)/0.020 = 150 Ω: el LED trabaja justo a 20 mA.' } : { ok: false, msg: mA > 25 ? `Con ${st.R} Ω pasan ${fmt(mA, 1)} mA: el LED se quema.` : `Con ${st.R} Ω pasan solo ${fmt(mA, 1)} mA: el LED enciende muy débil.` }; },
        hint: 'La resistencia recibe 5 − 2 = 3 V. R = 3 V / 0.020 A.',
        scene(ctx, W, H, st) { const { l, r, t, b } = loop(ctx, W, H); battery(ctx, l, t, b, '5 V'); res(ctx, l, t, W * 0.55, t, 'R', kfmt(st.R)); wire(ctx, [[W * 0.55, t], [r, t], [r, H / 2 - 20]]); const mA = st.run ? 3 / st.R * 1000 : 0; ctx.save(); ctx.translate(r, H / 2); ctx.rotate(Math.PI / 2); led(ctx, 0, 0, 0); ctx.restore(); if (st.run) led(ctx, r, H / 2, mA); wire(ctx, [[r, H / 2 + 20], [r, b], [l, b]]); if (st.run) meter(ctx, W / 2 - 75, H * 0.62 - 28, fmt(mA, 1), 'mA'); },
      },
    ],
  },
  {
    title: 'Serie, paralelo y mixtos', minutes: 7,
    intro: 'En serie las resistencias se suman. En paralelo se suman sus inversos: el equivalente siempre es menor que la menor.',
    tasks: [
      {
        type: 'number', prompt: 'Calcula la resistencia equivalente de las tres resistencias <b>en serie</b>.', fields: [{ label: 'R_eq =', answer: 3530, tol: 0.002, unit: 'Ω' }],
        hint: 'R_eq = R1 + R2 + R3.', explain: '1000 + 2200 + 330 = 3530 Ω = 3.53 kΩ.',
        scene(ctx, W, H) { const y = H / 2, x0 = W * 0.08, s = (W * 0.84) / 3; node(ctx, x0, y); [['R1', '1 kΩ'], ['R2', '2.2 kΩ'], ['R3', '330 Ω']].forEach(([n, v], i) => res(ctx, x0 + s * i, y, x0 + s * (i + 1), y, n, v)); node(ctx, x0 + s * 3, y); label(ctx, 'A', x0, y + 22, { align: 'center', bold: true }); label(ctx, 'B', x0 + s * 3, y + 22, { align: 'center', bold: true }); },
      },
      {
        type: 'number', prompt: 'Calcula la resistencia equivalente de <b>6 kΩ en paralelo con 3 kΩ</b>.', fields: [{ label: 'R_eq =', answer: 2000, tol: 0.002, unit: 'Ω' }],
        hint: 'Para dos resistencias: R_eq = (R1·R2)/(R1 + R2).', explain: '(6 × 3)/(6 + 3) = 2 kΩ.',
        scene(ctx, W, H) { const a = W * 0.18, b = W * 0.82, y1 = H * 0.32, y2 = H * 0.68; wire(ctx, [[W * 0.06, H / 2], [a, H / 2]]); wire(ctx, [[a, y1], [a, y2]]); wire(ctx, [[b, y1], [b, y2]]); wire(ctx, [[b, H / 2], [W * 0.94, H / 2]]); res(ctx, a, y1, b, y1, 'R1', '6 kΩ'); res(ctx, a, y2, b, y2, 'R2', '3 kΩ'); node(ctx, a, H / 2); node(ctx, b, H / 2); },
      },
      {
        type: 'number', prompt: 'Circuito mixto: <b>R1 = 1 kΩ</b> en serie con el paralelo de <b>R2 = 6 kΩ</b> y <b>R3 = 3 kΩ</b>. ¿Cuánto vale R_eq entre A y B?', fields: [{ label: 'R_eq =', answer: 3000, tol: 0.002, unit: 'Ω' }],
        hint: 'Primero reduce el paralelo y luego suma la resistencia en serie.', explain: 'R2 ∥ R3 = 2 kΩ; más R1 = 3 kΩ.',
        scene(ctx, W, H) { const a = W * 0.45, b = W * 0.85, y1 = H * 0.32, y2 = H * 0.68; node(ctx, W * 0.05, H / 2); res(ctx, W * 0.05, H / 2, a, H / 2, 'R1', '1 kΩ'); wire(ctx, [[a, y1], [a, y2]]); wire(ctx, [[b, y1], [b, y2]]); res(ctx, a, y1, b, y1, 'R2', '6 kΩ'); res(ctx, a, y2, b, y2, 'R3', '3 kΩ'); wire(ctx, [[b, H / 2], [W * 0.95, H / 2]]); node(ctx, W * 0.95, H / 2); label(ctx, 'A', W * 0.05, H / 2 + 22, { align: 'center', bold: true }); label(ctx, 'B', W * 0.95, H / 2 + 22, { align: 'center', bold: true }); },
      },
    ],
  },
  {
    title: 'Divisor de voltaje', minutes: 6,
    intro: 'Dos resistencias en serie reparten el voltaje: V_out = V_in · R2/(R1 + R2). Así se adapta una señal de 5 V a un sensor de 3.3 V.',
    tasks: [
      {
        type: 'number', prompt: 'Con <b>V_in = 12 V</b>, <b>R1 = 10 kΩ</b> y <b>R2 = 5 kΩ</b>, ¿cuánto marca el voltímetro en R2?', fields: [{ label: 'V_out =', answer: 4, tol: 0.005, unit: 'V' }],
        hint: 'V_out = 12 · 5/(10 + 5).', explain: '12 × 5/15 = 4 V.',
        scene: (ctx, W, H) => divider(ctx, W, H, 12, 10000, 5000, false),
      },
      {
        type: 'interactive', button: 'Medir',
        prompt: 'Diseña un divisor que entregue <b>3.3 V (±3%)</b> a partir de <b>5 V</b> con valores comerciales E12.',
        controls: [{ key: 'R1', label: 'R1', options: E12, value: 4700, fmt: kfmt }, { key: 'R2', label: 'R2', options: E12, value: 4700, fmt: kfmt }],
        live: (st) => { const v = 5 * st.R2 / (st.R1 + st.R2), ok = Math.abs(v - 3.3) / 3.3 <= 0.03; return `V_out = ${v.toFixed(3)} V <span class="${ok ? 'ok' : 'bad'}">(${ok ? 'dentro' : 'fuera'} del ±3%)</span>`; },
        check: (st) => { const v = 5 * st.R2 / (st.R1 + st.R2); return Math.abs(v - 3.3) / 3.3 <= 0.03 ? { ok: true, msg: `V_out = ${v.toFixed(3)} V. Con valores E12 funcionan, por ejemplo, 1.8 kΩ y 3.3 kΩ, o 1.2 kΩ y 2.2 kΩ.` } : { ok: false, msg: `Mide ${v.toFixed(2)} V. Necesitas que R2 sea aproximadamente el doble de R1.` }; },
        hint: '3.3/5 = 0.66 = R2/(R1 + R2) → R2 ≈ 2·R1.',
        scene: (ctx, W, H, st) => divider(ctx, W, H, 5, st.R1, st.R2, true),
      },
    ],
  },
  {
    title: 'Leyes de Kirchhoff', minutes: 8,
    intro: 'Ley de corrientes: lo que entra a un nodo, sale. Ley de voltajes: en una malla cerrada, la suma de voltajes es cero.',
    tasks: [
      {
        type: 'number', prompt: 'Toma el nodo de abajo como referencia (0 V). Aplica la ley de corrientes en el nodo <b>N</b> y calcula su voltaje y la corriente que baja por R2.',
        fields: [{ label: 'V_N =', answer: 6.25, tol: 0.005, unit: 'V' }, { label: 'I_R2 =', answer: 1.5625, tol: 0.01, unit: 'A' }],
        hint: '(10 − V_N)/2 + (5 − V_N)/4 = V_N/4. Multiplica todo por 4.', explain: '25 = 4·V_N → V_N = 6.25 V e I_R2 = 6.25/4 = 1.5625 A.',
        scene: kirchhoff,
      },
      {
        type: 'choice', prompt: 'Al calcular la corriente por R3 suponiendo que va de la fuente de 5 V hacia N, obtienes <code>(5 − 6.25)/4 = −0.3125 A</code>. ¿Qué significa el signo negativo?',
        options: ['Que cometiste un error de cálculo', 'Que la corriente real circula en sentido contrario al supuesto: de N hacia la fuente de 5 V', 'Que la resistencia es negativa', 'Que no circula corriente'], answer: 1,
        why: { 0: 'No es error: el método funciona con cualquier sentido supuesto.', 2: 'Las resistencias pasivas nunca son negativas.', 3: 'Sí circulan 0.3125 A.' },
        hint: 'En el análisis se supone un sentido; el signo dice si era correcto.', explain: 'La fuente de 10 V "carga" a la de 5 V: la corriente entra por su borne positivo.',
        scene: kirchhoff,
      },
    ],
  },
  {
    title: 'Multímetro y circuitos RC', minutes: 7,
    intro: 'Un capacitor se carga siguiendo V(t) = V₀(1 − e^(−t/τ)), con τ = R·C. En 1τ llega al 63%; en 5τ, prácticamente al 100%.',
    tasks: [
      {
        type: 'choice', prompt: '¿Cómo se conecta el multímetro para medir la <b>corriente</b> que pasa por una resistencia?',
        options: ['En paralelo con la resistencia, en la escala de voltaje', 'En serie: se abre el circuito y el multímetro, en la escala de corriente, cierra el camino', 'En paralelo, en la escala de corriente', 'Con el circuito apagado, en la escala de ohms'], answer: 1,
        why: { 0: 'Así mides voltaje, no corriente.', 2: '¡Peligro! El amperímetro tiene resistencia casi cero: harías un corto y quemarías el fusible del multímetro.', 3: 'Así mides resistencia, no corriente.' },
        hint: 'Toda la corriente debe pasar a través del medidor.', explain: 'El amperímetro va en serie; el voltímetro, en paralelo.',
        scene(ctx, W, H) { const { l, r, t, b } = loop(ctx, W, H); battery(ctx, l, t, b, '9 V'); wire(ctx, [[l, t], [W * 0.42, t]]); meter(ctx, W * 0.42, t - 28, '6.00', 'A (mA)'); wire(ctx, [[W * 0.42 + 150, t], [r, t], [r, H * 0.38]]); res(ctx, r, H * 0.38, r, H * 0.66, 'R', '1.5 kΩ'); wire(ctx, [[r, H * 0.66], [r, b], [l, b]]); },
      },
      {
        type: 'number', prompt: 'Un capacitor de <b>100 µF</b> se carga a través de <b>10 kΩ</b> con una fuente de <b>5 V</b>. Calcula τ y el voltaje del capacitor en t = τ.',
        fields: [{ label: 'τ =', answer: 1, tol: 0.01, unit: 's' }, { label: 'V_C(τ) =', answer: 3.16, tol: 0.01, unit: 'V' }],
        hint: 'τ = R·C = 10 000 × 0.0001. En t = τ: V = 5(1 − e⁻¹).', explain: 'τ = 1 s y V_C = 5 × 0.632 = 3.16 V.',
        scene: (ctx, W, H) => rcCurve(ctx, W, H, 1, 5, 0),
      },
      {
        type: 'interactive', button: 'Cargar', run: 1600,
        prompt: 'Diseña un retardo: el LED debe encender a los <b>2 s</b> (cuando el capacitor llega al 63%, es decir τ = 2 s ±5%). Elige R y C.',
        controls: [{ key: 'R', label: 'R', options: [10000, 20000, 47000, 100000], value: 10000, fmt: kfmt }, { key: 'Cu', label: 'C', options: [10, 20, 47, 100, 220], value: 47, fmt: (v) => v + ' µF' }],
        live: (st) => `τ = R·C = ${fmt(st.R * st.Cu * 1e-6, 3)} s`,
        check: (st) => { const tau = st.R * st.Cu * 1e-6; return Math.abs(tau - 2) / 2 <= 0.05 ? { ok: true, msg: `τ = ${fmt(tau, 2)} s: el LED enciende a los 2 s.` } : { ok: false, msg: `τ = ${fmt(tau, 2)} s. Busca R·C = 2 s (por ejemplo 20 kΩ × 100 µF).` }; },
        hint: 'R·C = 2 s. Prueba 20 kΩ × 100 µF o 100 kΩ × 20 µF.',
        scene: (ctx, W, H, st) => rcCurve(ctx, W, H, st.R * st.Cu * 1e-6, 5, st.run, 2),
      },
    ],
  },
];
function divider(ctx, W, H, vin, R1, R2, live) {
  const l = W * 0.18, x = W * 0.55, t = H * 0.14, b = H * 0.86, m = H / 2;
  battery(ctx, l, t, b, vin + ' V'); wire(ctx, [[l, t], [x, t]]); res(ctx, x, t, x, m, 'R1', kfmt(R1)); res(ctx, x, m, x, b, 'R2', kfmt(R2)); wire(ctx, [[x, b], [l, b]]); node(ctx, x, m);
  wire(ctx, [[x, m], [W * 0.75, m]], C.green, 2); wire(ctx, [[x, b], [W * 0.75, b]], C.green, 2);
  const v = vin * R2 / (R1 + R2); meter(ctx, W * 0.68, m + (b - m) / 2 - 28, live ? v.toFixed(2) : '?', 'V (V_out)');
}
function kirchhoff(ctx, W, H) {
  const l = W * 0.12, mid = W * 0.5, r = W * 0.88, t = H * 0.2, b = H * 0.8;
  battery(ctx, l, t + 40, b, '10 V'); wire(ctx, [[l, t + 40], [l, t]]); res(ctx, l, t, mid, t, 'R1', '2 Ω');
  res(ctx, mid, t, mid, b, 'R2', '4 Ω'); res(ctx, mid, t, r, t, 'R3', '4 Ω'); wire(ctx, [[r, t], [r, t + 40]]); battery(ctx, r, t + 40, b, '5 V');
  wire(ctx, [[l, b], [r, b]]); node(ctx, mid, t); node(ctx, mid, b); label(ctx, 'N', mid, t - 18, { align: 'center', bold: true, color: C.cyan, size: 16 }); label(ctx, '0 V', mid, b + 18, { align: 'center', color: C.muted });
}
function rcCurve(ctx, W, H, tau, V0, run, target) {
  const gx = 60, gy = 30, gw = W - 90, gh = H - 80, T = 10, px = (t) => gx + t / T * gw, py = (v) => gy + gh - v / V0 * gh * 0.9;
  ctx.strokeStyle = 'rgba(207,227,242,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
  for (let s = 0; s <= T; s += 2) label(ctx, s + ' s', px(s), gy + gh + 16, { align: 'center', size: 11, color: C.muted, mono: true });
  label(ctx, V0 + ' V', gx - 8, py(V0), { align: 'right', size: 11, color: C.muted, mono: true });
  ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(242,197,8,.6)'; ctx.beginPath(); ctx.moveTo(gx, py(V0 * 0.632)); ctx.lineTo(gx + gw, py(V0 * 0.632)); ctx.stroke(); ctx.setLineDash([]);
  label(ctx, '63% (t = τ)', gx + gw - 4, py(V0 * 0.632) - 10, { align: 'right', size: 12, color: C.yellow });
  if (target) { ctx.strokeStyle = 'rgba(126,211,122,.6)'; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(px(target), gy); ctx.lineTo(px(target), gy + gh); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'objetivo 2 s', px(target) + 6, gy + 10, { color: C.green, size: 12 }); }
  const tEnd = run ? Math.min(T, (performance.now() - run) / 1600 * T) : T;
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let t = 0; t <= tEnd; t += 0.05) { const v = V0 * (1 - Math.exp(-t / tau)); t === 0 ? ctx.moveTo(px(t), py(v)) : ctx.lineTo(px(t), py(v)); }
  ctx.stroke();
  const tc = Math.min(tau, T); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(px(tc), py(V0 * (1 - Math.exp(-tc / tau))), 5, 0, Math.PI * 2); ctx.fill();
  label(ctx, `τ = ${fmt(tau, 2)} s`, px(tc) + 8, py(V0 * 0.632) + 16, { color: C.yellow, size: 12, mono: true });
  if (target && run) led(ctx, W - 70, 70, tEnd >= tau ? 20 : 0);
}

createLab({ juego: 'ing-circuitos', levels: LEVELS, idle: 'Circuitos eléctricos' });
void num; void near;
