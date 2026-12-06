// Laboratorio de Mecánica (Física I, Innovating Ingeniería)
import { createLab, fmt, label, C, arrow } from './ing-core.js';

const g = 9.81, D2R = Math.PI / 180;
const since = (st, ms) => (st.run ? Math.min(1, (performance.now() - st.run) / ms) : 0);
function ground(ctx, W, y) { ctx.fillStyle = '#1B3346'; ctx.fillRect(0, y, W, 400); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
function car(ctx, x, y, color = C.cyan) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - 34, y - 26, 68, 18, 6); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - 18, y - 40, 36, 16, 6); ctx.fill();
  ctx.fillStyle = '#0A141D'; [x - 20, x + 20].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, y - 8, 8, 0, Math.PI * 2); ctx.fill(); });
}
function ruler(ctx, x0, y, pxm, meters, step) { for (let m = 0; m <= meters; m += step) { const x = x0 + m * pxm; ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 12); ctx.stroke(); label(ctx, m + ' m', x, y + 24, { align: 'center', size: 11, color: C.muted, mono: true }); } }

const LEVELS = [
  {
    title: 'Vectores', minutes: 6,
    intro: 'Una fuerza, una velocidad o un desplazamiento tienen magnitud y dirección. Se trabajan por componentes.',
    tasks: [
      {
        type: 'number', prompt: 'Una cuerda jala una caja con <b>F = 50 N</b> a <b>30°</b> sobre la horizontal. Calcula sus componentes.',
        fields: [{ label: 'F_x =', answer: 43.30, tol: 0.01, unit: 'N' }, { label: 'F_y =', answer: 25, tol: 0.01, unit: 'N' }],
        hint: 'F_x = F·cos θ, F_y = F·sen θ (calculadora en grados).', explain: 'F_x = 50·cos 30° = 43.30 N y F_y = 50·sen 30° = 25 N.',
        scene(ctx, W, H) { const ox = W * 0.25, oy = H * 0.72, s = Math.min(W, H) * 0.011; ground(ctx, W, oy + 30); ctx.fillStyle = '#8B5E34'; ctx.fillRect(ox - 40, oy - 10, 60, 40); const fx = 43.3 * s, fy = 25 * s; ctx.setLineDash([5, 5]); ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(ox + fx, oy); ctx.lineTo(ox + fx, oy - fy); ctx.stroke(); ctx.setLineDash([]); arrow(ctx, ox, oy, ox + fx, oy - fy, C.yellow, 3); arrow(ctx, ox, oy, ox + fx, oy, C.cyan, 2); arrow(ctx, ox + fx, oy, ox + fx, oy - fy, C.orange, 2); label(ctx, 'F = 50 N', ox + fx / 2 - 20, oy - fy / 2 - 20, { color: C.yellow, bold: true }); label(ctx, 'F_x', ox + fx / 2, oy + 16, { align: 'center', color: C.cyan }); label(ctx, 'F_y', ox + fx + 10, oy - fy / 2, { color: C.orange }); label(ctx, '30°', ox + 46, oy - 12, { color: C.line, size: 13 }); },
      },
      {
        type: 'number', prompt: 'Suma los desplazamientos <b>A = (3, 4) m</b> y <b>B = (5, −2) m</b>. Da la magnitud y el ángulo de la resultante.',
        fields: [{ label: '|R| =', answer: 8.246, tol: 0.005, unit: 'm' }, { label: 'θ =', answer: 14.04, tol: 0.2, unit: '°' }],
        hint: 'R = (3 + 5, 4 − 2). |R| = √(Rx² + Ry²), θ = arctan(Ry/Rx).', explain: 'R = (8, 2) m → |R| = 8.25 m y θ = 14.0°.',
        scene(ctx, W, H) { const ox = W * 0.15, oy = H * 0.7, s = Math.min(W / 11, H / 7); const P = (x, y) => [ox + x * s, oy - y * s]; ctx.strokeStyle = 'rgba(207,227,242,.4)'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 9 * s, oy); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - 5 * s); ctx.stroke(); arrow(ctx, ...P(0, 0), ...P(3, 4), C.cyan, 3); arrow(ctx, ...P(3, 4), ...P(8, 2), C.orange, 3); arrow(ctx, ...P(0, 0), ...P(8, 2), C.yellow, 3); label(ctx, 'A', ...P(1.1, 2.6), { color: C.cyan, bold: true }); label(ctx, 'B', ...P(5.8, 3.6), { color: C.orange, bold: true }); label(ctx, 'R = A + B', ...P(4, 0.6), { color: C.yellow, bold: true }); },
      },
      {
        type: 'choice', prompt: 'Si el producto punto de dos vectores no nulos es <code>A · B = 0</code>, ¿qué puedes concluir?',
        options: ['Que tienen la misma dirección', 'Que son perpendiculares (90°)', 'Que uno de los dos mide cero', 'Que son opuestos (180°)'], answer: 1,
        why: { 0: 'Con la misma dirección, A·B = |A||B| (máximo).', 2: 'El enunciado dice que no son nulos.', 3: 'Opuestos: A·B = −|A||B|.' },
        hint: 'A · B = |A||B| cos θ.', explain: 'cos θ = 0 → θ = 90°. Por eso el trabajo de la fuerza normal sobre un objeto que se desliza es cero.',
      },
    ],
  },
  {
    title: 'Movimiento rectilíneo (MRUA)', minutes: 7,
    intro: 'Con aceleración constante: v = v₀ + a·t, x = v₀·t + ½a·t² y v² = v₀² + 2a·Δx.',
    tasks: [
      {
        type: 'number', button: 'Frenar', run: 2200,
        prompt: 'Un auto va a <b>20 m/s</b> (72 km/h) y frena con <b>a = −5 m/s²</b>. ¿Qué distancia recorre hasta detenerse? La animación usará tu respuesta para poner el cono de alto.',
        fields: [{ label: 'd =', answer: 40, tol: 0.01, unit: 'm' }],
        check: (st, v) => { st.guess = parseFloat(String(v[0]).replace(',', '.')); return Math.abs(st.guess - 40) <= 0.4 ? { ok: true, msg: 'v² = v₀² + 2a·d → 0 = 400 − 10·d → d = 40 m.' } : { ok: false, msg: st.guess < 40 ? 'El auto se pasó del cono: tu distancia es muy corta.' : 'El auto se detuvo antes del cono: tu distancia es muy larga.' }; },
        hint: 'Usa v² = v₀² + 2a·d con v = 0.',
        scene(ctx, W, H, st) { const y = H * 0.68, x0 = 50, pxm = (W - 110) / 60; ground(ctx, W, y); ruler(ctx, x0, y, pxm, 60, W < 560 ? 20 : 10); const p = since(st, 2000), t = p * 4, d = 20 * t - 2.5 * t * t; if (st.guess > 0) { const cx = x0 + Math.min(60, st.guess) * pxm; ctx.fillStyle = C.orange; ctx.beginPath(); ctx.moveTo(cx, y - 30); ctx.lineTo(cx - 10, y); ctx.lineTo(cx + 10, y); ctx.closePath(); ctx.fill(); } car(ctx, x0 + d * pxm, y); label(ctx, `v = ${fmt(Math.max(0, 20 - 5 * t), 1)} m/s`, x0 + d * pxm, y - 56, { align: 'center', color: C.cyan, mono: true, size: 12 }); },
      },
      {
        type: 'number', prompt: '¿Cuánto tiempo tarda ese auto en detenerse?', fields: [{ label: 't =', answer: 4, tol: 0.01, unit: 's' }],
        hint: 'v = v₀ + a·t con v = 0.', explain: '0 = 20 − 5t → t = 4 s.',
        scene(ctx, W, H) { const gx = 60, gy = 30, gw = W - 100, gh = H - 90; ctx.strokeStyle = 'rgba(207,227,242,.5)'; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke(); ctx.fillStyle = 'rgba(62,191,227,.15)'; ctx.beginPath(); ctx.moveTo(gx, gy + gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw * 0.8, gy + gh); ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw * 0.8, gy + gh); ctx.stroke(); label(ctx, 'v (m/s)', gx + 6, gy - 12, { color: C.muted, size: 12 }); label(ctx, '20', gx - 8, gy, { align: 'right', color: C.muted, mono: true, size: 12 }); label(ctx, 't (s)', gx + gw, gy + gh + 18, { align: 'right', color: C.muted, size: 12 }); label(ctx, 'área = distancia = 40 m', gx + gw * 0.2, gy + gh * 0.65, { color: C.cyan, size: 13 }); label(ctx, 't = ?', gx + gw * 0.8, gy + gh + 18, { align: 'center', color: C.yellow, bold: true }); },
      },
      {
        type: 'number', prompt: 'Desde la azotea de un edificio sueltas una piedra y tarda <b>3.0 s</b> en llegar al suelo (sin resistencia del aire). ¿Qué altura tiene el edificio?',
        fields: [{ label: 'h =', answer: 44.15, tol: 0.01, unit: 'm' }], hint: 'h = ½·g·t² con g = 9.81 m/s².', explain: 'h = 0.5 × 9.81 × 9 = 44.1 m (unos 14 pisos).',
        scene(ctx, W, H) { const y = H * 0.88; ground(ctx, W, y); ctx.fillStyle = '#2B4A63'; ctx.fillRect(W * 0.3, H * 0.1, W * 0.18, y - H * 0.1); for (let r = 0; r < 12; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = 'rgba(242,197,8,.35)'; ctx.fillRect(W * 0.315 + c * W * 0.055, H * 0.13 + r * (y - H * 0.16) / 12, W * 0.035, 10); } const t = (performance.now() / 1000) % 3.6, f = Math.min(1, (t * t) / 9); ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(W * 0.55, H * 0.1 + f * (y - H * 0.1 - 8), 7, 0, Math.PI * 2); ctx.fill(); arrow(ctx, W * 0.66, H * 0.1, W * 0.66, y, C.yellow, 2); arrow(ctx, W * 0.66, y, W * 0.66, H * 0.1, C.yellow, 2); label(ctx, 'h = ?', W * 0.68, (y + H * 0.1) / 2, { color: C.yellow, bold: true }); },
      },
    ],
  },
  {
    title: 'Tiro parabólico', minutes: 7,
    intro: 'El movimiento horizontal es uniforme y el vertical es caída libre: x = v₀cos θ·t, y = v₀sen θ·t − ½g·t².',
    tasks: [
      {
        type: 'interactive', button: 'Lanzar', run: 2300,
        prompt: 'Lanzas con <b>v₀ = 20 m/s</b>. Elige el ángulo para caer en el blanco que está a <b>30 m</b> (±1 m). Hay dos ángulos que funcionan.',
        controls: [{ key: 'th', label: 'ángulo θ =', min: 5, max: 85, step: 0.5, value: 35, unit: '°' }],
        live: (st) => `alcance R = v₀²·sen(2θ)/g = ${fmt(400 * Math.sin(2 * st.th * D2R) / g, 2)} m`,
        check: (st) => { const R = 400 * Math.sin(2 * st.th * D2R) / g; return Math.abs(R - 30) <= 1 ? { ok: true, msg: `Alcance ${fmt(R, 1)} m. Los dos ángulos son 23.7° y 66.3°: son complementarios (suman 90°).` } : { ok: false, msg: `Cayó a ${fmt(R, 1)} m. Resuelve sen(2θ) = 30·g/v₀².` }; },
        hint: 'sen(2θ) = 30 × 9.81 / 400 = 0.736 → 2θ = 47.4° o 132.6°.',
        scene(ctx, W, H, st) { proj(ctx, W, H, 20, st.th, st.run ? since(st, 2100) : -1, 30); },
      },
      {
        type: 'number', prompt: 'Con la misma rapidez de <b>20 m/s</b>, ¿qué ángulo da el <b>alcance máximo</b> y cuánto es?',
        fields: [{ label: 'θ =', answer: 45, tol: 0.2, unit: '°' }, { label: 'R_máx =', answer: 40.77, tol: 0.01, unit: 'm' }],
        hint: 'sen(2θ) vale como máximo 1.', explain: 'θ = 45° y R = 400/9.81 = 40.8 m.',
        scene(ctx, W, H) { proj(ctx, W, H, 20, 45, -1, 0, true); },
      },
      {
        type: 'number', prompt: 'A 45° y 20 m/s, ¿cuánto tiempo está el proyectil en el aire y qué altura máxima alcanza?',
        fields: [{ label: 't_vuelo =', answer: 2.883, tol: 0.01, unit: 's' }, { label: 'h_máx =', answer: 10.19, tol: 0.01, unit: 'm' }],
        hint: 't = 2·v₀·sen θ / g, h = (v₀·sen θ)² / (2g).', explain: 'v₀y = 14.14 m/s → t = 2.88 s y h = 10.2 m.',
        scene(ctx, W, H) { proj(ctx, W, H, 20, 45, -1, 0, true); },
      },
    ],
  },
  {
    title: 'Leyes de Newton', minutes: 7,
    intro: 'Dibuja siempre el diagrama de cuerpo libre y aplica ΣF = m·a en cada eje.',
    tasks: [
      {
        type: 'number', prompt: 'Un elevador de <b>800 kg</b> sube acelerando a <b>2 m/s²</b>. ¿Cuál es la tensión del cable?',
        fields: [{ label: 'T =', answer: 9448, tol: 0.005, unit: 'N' }], hint: 'ΣF = T − m·g = m·a.', explain: 'T = 800 × (9.81 + 2) = 9 448 N.',
        scene: (ctx, W, H) => elevator(ctx, W, H, 2),
      },
      {
        type: 'choice', prompt: 'Si ahora el elevador sube a <b>velocidad constante</b>, la tensión del cable es…',
        options: ['Mayor que su peso, porque va subiendo', 'Igual a su peso: T = m·g', 'Menor que su peso', 'Cero'], answer: 1,
        why: { 0: 'Sin aceleración, la fuerza neta es cero (primera ley).', 2: 'Eso pasaría si estuviera desacelerando al subir.', 3: 'El cable sostiene al elevador.' },
        hint: 'Velocidad constante → a = 0.', explain: 'a = 0 → T = mg = 7 848 N.', scene: (ctx, W, H) => elevator(ctx, W, H, 0),
      },
      {
        type: 'number', prompt: 'Dos bloques unidos por una cuerda sobre una mesa sin fricción: <b>m₁ = 2 kg</b> (atrás) y <b>m₂ = 4 kg</b> (adelante). Una fuerza de <b>30 N</b> jala a m₂. Calcula la aceleración y la tensión de la cuerda.',
        fields: [{ label: 'a =', answer: 5, tol: 0.01, unit: 'm/s²' }, { label: 'T =', answer: 10, tol: 0.01, unit: 'N' }],
        hint: 'Todo el sistema: 30 = (2 + 4)·a. La cuerda solo jala a m₁: T = m₁·a.', explain: 'a = 5 m/s² y T = 2 × 5 = 10 N.',
        scene(ctx, W, H) { const y = H * 0.62; ground(ctx, W, y); ctx.fillStyle = '#3E7CA8'; ctx.fillRect(W * 0.2, y - 50, 70, 50); ctx.fillStyle = '#8B5E34'; ctx.fillRect(W * 0.5, y - 70, 100, 70); label(ctx, 'm₁ = 2 kg', W * 0.2 + 35, y - 25, { align: 'center', color: C.white, bold: true, size: 12 }); label(ctx, 'm₂ = 4 kg', W * 0.5 + 50, y - 35, { align: 'center', color: C.white, bold: true, size: 12 }); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * 0.2 + 70, y - 25); ctx.lineTo(W * 0.5, y - 25); ctx.stroke(); arrow(ctx, W * 0.5 + 100, y - 35, W * 0.5 + 200, y - 35, C.yellow, 3); label(ctx, 'F = 30 N', W * 0.5 + 150, y - 55, { align: 'center', color: C.yellow, bold: true }); label(ctx, 'T = ?', W * 0.35 + 35, y - 42, { align: 'center', color: C.cyan, bold: true }); },
      },
    ],
  },
  {
    title: 'Fricción y plano inclinado', minutes: 7,
    intro: 'En un plano de ángulo θ el peso se descompone: m·g·sen θ a lo largo del plano y m·g·cos θ contra el plano (que equilibra la normal).',
    tasks: [
      {
        type: 'interactive', button: 'Comprobar', fields: [{ label: 'θ crítico =', answer: 21.8, tol: 0.3, unit: '°' }],
        prompt: 'Un bloque está sobre una rampa con <b>μs = 0.40</b>. Sube el ángulo hasta que el bloque empiece a resbalar y calcula el <b>ángulo crítico</b>.',
        controls: [{ key: 'th', label: 'ángulo θ =', min: 0, max: 40, step: 0.5, value: 10, unit: '°' }],
        live: (st) => `tan θ = ${Math.tan(st.th * D2R).toFixed(3)} ${Math.tan(st.th * D2R) > 0.4 ? '<span class="bad">> μs → resbala</span>' : '<span class="ok">≤ μs → quieto</span>'}`,
        hint: 'Justo antes de resbalar: m·g·sen θ = μs·m·g·cos θ → tan θ = μs.', explain: 'θc = arctan(0.40) = 21.8°.',
        init: (st) => { st.t0 = performance.now(); },
        scene: (ctx, W, H, st) => ramp(ctx, W, H, st.th, Math.tan(st.th * D2R) > 0.4, st),
      },
      {
        type: 'number', prompt: 'Ahora la rampa está a <b>30°</b> y el bloque resbala con <b>μk = 0.20</b>. ¿Con qué aceleración baja?',
        fields: [{ label: 'a =', answer: 3.206, tol: 0.01, unit: 'm/s²' }], hint: 'a = g(sen θ − μk·cos θ).', explain: 'a = 9.81 × (0.5 − 0.2 × 0.866) = 3.21 m/s².',
        init: (st) => { st.t0 = performance.now(); },
        scene: (ctx, W, H, st) => ramp(ctx, W, H, 30, true, st),
      },
      {
        type: 'number', prompt: 'Si el bloque es de <b>5 kg</b>, ¿cuánto vale la fuerza normal en esa rampa de 30°?',
        fields: [{ label: 'N =', answer: 42.48, tol: 0.01, unit: 'N' }], hint: 'N = m·g·cos θ.', explain: 'N = 5 × 9.81 × 0.866 = 42.5 N: menor que el peso (49 N).',
        scene: (ctx, W, H, st) => ramp(ctx, W, H, 30, false, st, true),
      },
    ],
  },
  {
    title: 'Trabajo, energía y choques', minutes: 8,
    intro: 'Sin fricción, la energía mecánica se conserva: m·g·h + ½m·v² = constante. En un choque, el momento lineal siempre se conserva.',
    tasks: [
      {
        type: 'number', prompt: 'Un carrito de montaña rusa baja desde el reposo a <b>20 m</b> de altura (sin fricción). ¿Con qué rapidez llega al punto más bajo?',
        fields: [{ label: 'v =', answer: 19.81, tol: 0.01, unit: 'm/s' }], hint: 'm·g·h = ½·m·v² → v = √(2gh). La masa se cancela.', explain: 'v = √(2 × 9.81 × 20) = 19.8 m/s (71 km/h).',
        scene: (ctx, W, H) => coaster(ctx, W, H, 20, -1),
      },
      {
        type: 'interactive', button: 'Soltar', run: 3200,
        prompt: 'El rizo tiene radio <b>R = 5 m</b>. Elige la <b>altura mínima</b> desde la que debes soltar el carrito para que complete la vuelta sin despegarse (sin fricción).',
        controls: [{ key: 'h', label: 'altura h =', min: 5, max: 20, step: 0.5, value: 9, unit: 'm' }],
        check: (st) => st.h >= 12.5 && st.h <= 13.5 ? { ok: true, msg: 'Arriba del rizo se necesita v² ≥ g·R. Con energía: m·g·h = m·g·2R + ½m·g·R → h = 2.5R = 12.5 m.' } : st.h < 12.5 ? { ok: false, msg: 'El carrito no llevaba suficiente rapidez arriba del rizo y se despegó.' } : { ok: false, msg: 'Sí completa la vuelta, pero esa no es la altura mínima. Calcula h = 2.5R.' },
        hint: 'En la parte de arriba la gravedad debe dar la fuerza centrípeta: m·g = m·v²/R.',
        scene: (ctx, W, H, st) => coaster(ctx, W, H, st.h, st.run ? since(st, 3000) : -1, 5),
      },
      {
        type: 'number', prompt: 'Choque perfectamente inelástico: un auto de <b>1000 kg</b> a <b>20 m/s</b> golpea a otro de <b>1500 kg</b> detenido y quedan unidos. Calcula la velocidad final y la energía cinética que se pierde.',
        fields: [{ label: 'v_f =', answer: 8, tol: 0.01, unit: 'm/s' }, { label: 'ΔE perdida =', answer: 120, tol: 0.01, unit: 'kJ' }],
        hint: 'm₁v₁ = (m₁ + m₂)v_f. Luego compara ½m₁v₁² con ½(m₁ + m₂)v_f².', explain: 'v_f = 20 000/2500 = 8 m/s. E antes = 200 kJ, después = 80 kJ: se pierden 120 kJ en deformación y calor.',
        scene(ctx, W, H) { const y = H * 0.66; ground(ctx, W, y); const t = (performance.now() / 1000) % 4, xc = W * 0.62; let x1 = W * 0.1 + t * W * 0.2, x2 = xc; if (x1 > xc - 70) { const dt = (x1 - (xc - 70)) / (W * 0.2); x1 = xc - 70 + dt * W * 0.08; x2 = xc + dt * W * 0.08; } car(ctx, x1, y, C.cyan); car(ctx, x2, y, C.orange); label(ctx, '1000 kg · 20 m/s', W * 0.2, y + 28, { align: 'center', color: C.cyan, size: 12 }); label(ctx, '1500 kg · en reposo', xc, y + 28, { align: 'center', color: C.orange, size: 12 }); },
      },
    ],
  },
];
function proj(ctx, W, H, v0, th, p, target, showMax) {
  const y0 = H * 0.82, x0 = 50, pxm = (W - 90) / 45, vx = v0 * Math.cos(th * D2R), vy = v0 * Math.sin(th * D2R), T = 2 * vy / g;
  ground(ctx, W, y0); ruler(ctx, x0, y0, pxm, 45, W < 560 ? 15 : 5);
  const ymax = Math.min(H * 0.7 / pxm, 25), sy = Math.min(pxm, (y0 - 30) / 22);
  if (target) { ctx.fillStyle = 'rgba(233,73,69,.8)'; ctx.fillRect(x0 + (target - 1) * pxm, y0 - 6, 2 * pxm, 6); label(ctx, 'blanco 30 m', x0 + target * pxm, y0 - 18, { align: 'center', color: C.red, bold: true, size: 12 }); }
  ctx.strokeStyle = 'rgba(62,191,227,.35)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5; ctx.beginPath();
  for (let t = 0; t <= T; t += T / 80) { const x = x0 + vx * t * pxm, y = y0 - (vy * t - 0.5 * g * t * t) * sy; t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(-th * D2R); ctx.fillStyle = '#5C7A90'; ctx.fillRect(0, -6, 34, 12); ctx.restore();
  if (p >= 0) { const t = p * T, x = x0 + vx * t * pxm, y = y0 - (vy * t - 0.5 * g * t * t) * sy; ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); if (p >= 1) label(ctx, `cayó a ${fmt(vx * T, 1)} m`, x, y - 40, { align: 'center', color: C.yellow, bold: true, mono: true }); }
  if (showMax) { const xm = x0 + vx * T / 2 * pxm, ym = y0 - (vy * vy / (2 * g)) * sy; ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(xm, ym, 5, 0, Math.PI * 2); ctx.fill(); label(ctx, 'h_máx', xm, ym - 14, { align: 'center', color: C.orange, size: 12 }); }
  void ymax;
}
function elevator(ctx, W, H, a) {
  const cx = W * 0.4, top = 20, t = performance.now() / 1000, off = a ? (Math.sin(t) * 0.5 + 0.5) * 60 : (t * 20) % 60;
  ctx.strokeStyle = '#2B4A63'; ctx.lineWidth = 4; ctx.strokeRect(cx - 80, top, 160, H - 40);
  const y = H * 0.45 - off; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, y); ctx.stroke();
  ctx.fillStyle = '#3E5F78'; ctx.fillRect(cx - 60, y, 120, 110); ctx.fillStyle = '#2B4A63'; ctx.fillRect(cx - 4, y + 10, 8, 90);
  arrow(ctx, cx + 90, y + 55, cx + 90, y - 30, C.cyan, 3); label(ctx, 'T', cx + 100, y - 10, { color: C.cyan, bold: true, size: 16 });
  arrow(ctx, cx + 90, y + 55, cx + 90, y + 140, C.red, 3); label(ctx, 'm·g', cx + 100, y + 130, { color: C.red, bold: true });
  label(ctx, a ? `a = ${a} m/s² ↑` : 'v constante ↑ (a = 0)', W * 0.72, H * 0.3, { color: C.yellow, bold: true, size: 16 }); label(ctx, 'm = 800 kg', W * 0.72, H * 0.3 + 26, { color: C.line });
}
function ramp(ctx, W, H, th, slides, st, showN) {
  const x0 = W * 0.08, y0 = H * 0.85, L = Math.min(W * 0.8, (H * 0.7) / Math.max(0.1, Math.sin(th * D2R))), x1 = x0 + L * Math.cos(th * D2R), y1 = y0 - L * Math.sin(th * D2R);
  ctx.fillStyle = '#1B3346'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, `${th}°`, x0 + 60, y0 - 14, { color: C.line, bold: true });
  let s = 0.75; if (slides) { const t = ((performance.now() - (st.t0 || 0)) / 1000) % 2.5; s = Math.max(0.12, 0.75 - 0.25 * t * t); }
  const bx = x0 + L * s * Math.cos(th * D2R), by = y0 - L * s * Math.sin(th * D2R);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(-th * D2R); ctx.fillStyle = '#8B5E34'; ctx.fillRect(-28, -40, 56, 40); ctx.restore();
  const cx = bx - 20 * Math.sin(th * D2R), cy = by - 20 * Math.cos(th * D2R);
  arrow(ctx, cx, cy, cx, cy + 80, C.red, 2.5); label(ctx, 'm·g', cx + 8, cy + 80, { color: C.red, size: 12 });
  if (showN) { arrow(ctx, cx, cy, cx - 70 * Math.sin(th * D2R), cy - 70 * Math.cos(th * D2R), C.cyan, 2.5); label(ctx, 'N', cx - 76 * Math.sin(th * D2R) - 10, cy - 76 * Math.cos(th * D2R), { color: C.cyan, bold: true }); }
  label(ctx, slides ? 'resbala' : 'en reposo', W - 20, 30, { align: 'right', color: slides ? C.orange : C.green, bold: true, size: 16 });
}
function coaster(ctx, W, H, h, p, R = 5) {
  const base = H * 0.88, s = Math.min((H * 0.8) / 21, W / 60), lx = W * 0.68, cy = base - R * s;
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.beginPath();
  const sx = W * 0.08; ctx.moveTo(sx, base - h * s); ctx.bezierCurveTo(sx + 80, base - h * s, lx - 160, base, lx, base); ctx.lineTo(W - 20, base); ctx.stroke();
  ctx.beginPath(); ctx.arc(lx, cy, R * s, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(207,227,242,.3)'; ctx.fillRect(sx - 6, base - h * s, 4, h * s); label(ctx, `h = ${h} m`, sx + 6, base - h * s - 14, { color: C.yellow, bold: true });
  label(ctx, `R = ${R} m`, lx, cy, { align: 'center', color: C.muted, size: 12 });
  if (p < 0) { ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(sx + 10, base - h * s - 8, 8, 0, Math.PI * 2); ctx.fill(); return; }
  const ok = h >= 2.5 * R;
  let x, y;
  if (p < 0.4) { const u = p / 0.4, t = u, b = (a0, a1, a2, a3) => (1 - t) ** 3 * a0 + 3 * (1 - t) ** 2 * t * a1 + 3 * (1 - t) * t * t * a2 + t ** 3 * a3; x = b(sx, sx + 80, lx - 160, lx); y = b(base - h * s, base - h * s, base, base) - 8; }
  else { const u = (p - 0.4) / 0.6; let ang = Math.PI / 2 - u * Math.PI * 2; const lim = -Math.PI * 0.7; if (!ok && ang < lim) { const k = lim - ang; x = lx + Math.cos(lim) * (R * s - 8) - k * 18; y = cy + Math.sin(lim) * (R * s - 8) + k * k * 70; } else { x = lx + Math.cos(ang) * (R * s - 8); y = cy + Math.sin(ang) * (R * s - 8); } }
  ctx.fillStyle = ok ? C.cyan : C.orange; ctx.beginPath(); ctx.arc(x, Math.min(y, base - 8), 8, 0, Math.PI * 2); ctx.fill();
  if (p >= 1) label(ctx, ok ? '¡Completó el rizo!' : 'Se despegó del rizo', W / 2, 26, { align: 'center', color: ok ? C.green : C.red, bold: true, size: 16 });
}

createLab({ juego: 'ing-fisica', levels: LEVELS, idle: 'Mecánica' });
