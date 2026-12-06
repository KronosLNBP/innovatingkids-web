// Laboratorio de Cálculo Diferencial (Innovating Ingeniería)
import { createLab, mathParse, sameFn, fmt, num, near, label, C, arrow } from './ing-core.js';

// ---------- graficador ----------
function axes(ctx, W, H, v) {
  const X = (x) => (x - v.x0) / (v.x1 - v.x0) * W, Y = (y) => H - (y - v.y0) / (v.y1 - v.y0) * H;
  ctx.strokeStyle = 'rgba(207,227,242,.55)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.stroke();
  const sx = v.sx || 1, sy = v.sy || 1;
  for (let x = Math.ceil(v.x0 / sx) * sx; x <= v.x1; x += sx) { if (Math.abs(x) < 1e-9) continue; ctx.beginPath(); ctx.moveTo(X(x), Y(0) - 4); ctx.lineTo(X(x), Y(0) + 4); ctx.stroke(); label(ctx, fmt(x, 2), X(x), Y(0) + 14, { align: 'center', size: 11, color: C.muted, mono: true }); }
  for (let y = Math.ceil(v.y0 / sy) * sy; y <= v.y1; y += sy) { if (Math.abs(y) < 1e-9) continue; ctx.beginPath(); ctx.moveTo(X(0) - 4, Y(y)); ctx.lineTo(X(0) + 4, Y(y)); ctx.stroke(); label(ctx, fmt(y, 2), X(0) - 8, Y(y), { align: 'right', size: 11, color: C.muted, mono: true }); }
  return { X, Y };
}
function plot(ctx, W, H, v, f, color = C.cyan, w = 2.5, dash) {
  const { X, Y } = { X: (x) => (x - v.x0) / (v.x1 - v.x0) * W, Y: (y) => H - (y - v.y0) / (v.y1 - v.y0) * H };
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath();
  let pen = false, py = null;
  for (let px = 0; px <= W; px += 1.5) {
    const x = v.x0 + px / W * (v.x1 - v.x0), y = f(x);
    if (!isFinite(y) || Math.abs(y) > 1e6 || (py !== null && Math.abs(Y(y) - py) > H)) { pen = false; py = null; continue; }
    const sy = Y(y); if (pen) ctx.lineTo(px, sy); else ctx.moveTo(px, sy); pen = true; py = sy;
  }
  ctx.stroke(); ctx.setLineDash([]);
}
function dot(ctx, x, y, color = C.yellow, open = false, r = 6) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (open) { ctx.fillStyle = C.ink; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke(); } else { ctx.fillStyle = color; ctx.fill(); } }

const cubic = (x) => x * x * x - 2 * x;
const exprField = (label, ph) => ({ label, text: true, ph });
function exprCheck(target, msgBad) {
  return (st, vals) => { const f = mathParse(vals[0]); return sameFn(f, target) ? { ok: true } : { ok: false, msg: msgBad }; };
}

const LEVELS = [
  {
    title: 'Funciones y transformaciones', minutes: 6,
    intro: 'Una función transforma un número de entrada en uno de salida. Aquí vas a leerlas en su gráfica y a moverlas.',
    tasks: [
      {
        type: 'choice', prompt: 'La gráfica cyan es una parábola con vértice en (2, −1) que abre hacia arriba. ¿Cuál es su función?',
        options: ['<code>f(x) = (x + 2)² − 1</code>', '<code>f(x) = (x − 2)² − 1</code>', '<code>f(x) = −(x − 2)² + 1</code>', '<code>f(x) = (x − 1)² − 2</code>'], answer: 1,
        why: { 0: '(x + 2) traslada la parábola a la izquierda: el vértice quedaría en x = −2.', 2: 'El signo menos la abriría hacia abajo.', 3: 'Ese vértice está en (1, −2).' },
        hint: 'En f(x) = a(x − h)² + k, el vértice es (h, k).',
        scene(ctx, W, H) { const v = { x0: -3, x1: 6, y0: -3, y1: 7 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => (x - 2) ** 2 - 1); dot(ctx, X(2), Y(-1)); label(ctx, 'vértice (2, −1)', X(2) + 12, Y(-1) + 4, { color: C.yellow, size: 13 }); },
      },
      {
        type: 'interactive', button: 'Comprobar ajuste',
        prompt: 'Ajusta <code>a</code>, <code>h</code> y <code>k</code> de <code>f(x) = a(x − h)² + k</code> para que la parábola pase por los <b>3 puntos amarillos</b>.',
        controls: [{ key: 'a', label: 'a =', min: -2, max: 2, step: 0.5, value: 1 }, { key: 'h', label: 'h =', min: -3, max: 3, step: 0.5, value: 0 }, { key: 'k', label: 'k =', min: -4, max: 4, step: 0.5, value: 0 }],
        live: (st) => `f(x) = ${st.a}(x − ${st.h})² + ${st.k}`,
        hint: 'Los puntos son (−2, 3), (0, −1) y (2, 3). Por simetría, el vértice está en x = 0.',
        check: (st) => { const f = (x) => st.a * (x - st.h) ** 2 + st.k; const ok = [[-2, 3], [0, -1], [2, 3]].every(([x, y]) => Math.abs(f(x) - y) < 1e-9); return ok ? { ok: true, msg: 'f(x) = x² − 1: vértice (0, −1) y a = 1.' } : { ok: false, msg: 'La curva todavía no pasa por los 3 puntos. Empieza por el vértice.' }; },
        scene(ctx, W, H, st) { const v = { x0: -4, x1: 4, y0: -4, y1: 6 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => st.a * (x - st.h) ** 2 + st.k); [[-2, 3], [0, -1], [2, 3]].forEach(([x, y]) => dot(ctx, X(x), Y(y))); },
      },
      {
        type: 'number', prompt: 'Si <code>f(x) = 2x + 1</code> y <code>g(x) = x²</code>, calcula la composición <code>(f ∘ g)(3)</code> y <code>(g ∘ f)(3)</code>.',
        fields: [{ label: '(f ∘ g)(3) = f(g(3))', answer: 19, tol: 0.001 }, { label: '(g ∘ f)(3) = g(f(3))', answer: 49, tol: 0.001 }],
        hint: 'Primero evalúa la función de adentro. g(3) = 9, luego f(9).', explain: 'f(g(3)) = f(9) = 19 y g(f(3)) = g(7) = 49: la composición no es conmutativa.',
      },
    ],
  },
  {
    title: 'Límites', minutes: 7,
    intro: 'El límite describe a qué valor se acerca f(x) cuando x se acerca a un punto, aunque la función no esté definida ahí.',
    tasks: [
      {
        type: 'interactive', button: 'Responder',
        prompt: 'Mueve x hacia 2 y observa <code>f(x) = (x² − 4)/(x − 2)</code>. La función no existe en x = 2 (división entre cero). ¿A qué valor se acerca?',
        controls: [{ key: 'x', label: 'x =', min: 1, max: 3, step: 0.01, value: 1.5, fmt: (v) => v.toFixed(2) }], fields: [{ label: 'lím x→2 f(x) =', answer: 4, tol: 0.001 }],
        live: (st) => Math.abs(st.x - 2) < 1e-9 ? 'f(2) = 0/0 → no definida' : `f(${st.x.toFixed(2)}) = ${((st.x * st.x - 4) / (st.x - 2)).toFixed(4)}`,
        hint: 'Factoriza: x² − 4 = (x − 2)(x + 2).', explain: '(x − 2)(x + 2)/(x − 2) = x + 2 → 4. La gráfica es una recta con un hueco en (2, 4).',
        scene(ctx, W, H, st) { const v = { x0: -1, x1: 5, y0: -1, y1: 7 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => x + 2); dot(ctx, X(2), Y(4), C.cyan, true); if (Math.abs(st.x - 2) > 1e-9) { const y = st.x + 2; ctx.setLineDash([4, 4]); ctx.strokeStyle = C.yellow; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(st.x), Y(0)); ctx.lineTo(X(st.x), Y(y)); ctx.lineTo(X(0), Y(y)); ctx.stroke(); ctx.setLineDash([]); dot(ctx, X(st.x), Y(y)); } },
      },
      {
        type: 'number', prompt: 'Calcula <code>lím x→0 sen(x)/x</code> (x en radianes). Usa la tabla: f(0.1) = 0.99833, f(0.01) = 0.99998.',
        fields: [{ label: 'lím =', answer: 1, tol: 0.001 }], hint: 'Mira hacia dónde van los valores de la tabla.', explain: 'Es el límite trigonométrico fundamental: vale 1. Con él se demuestra que la derivada de sen x es cos x.',
        scene(ctx, W, H) { const v = { x0: -10, x1: 10, y0: -0.5, y1: 1.4, sx: 2, sy: 0.5 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => Math.sin(x) / x); dot(ctx, X(0), Y(1), C.cyan, true); label(ctx, 'y = sen(x)/x', X(3), Y(1.15), { color: C.cyan }); },
      },
      {
        type: 'number', prompt: 'Calcula el límite al infinito <code>lím x→∞ (3x² − 5x)/(6x² + 1)</code>. ¿Cuál es la asíntota horizontal?',
        fields: [{ label: 'lím = y =', answer: 0.5, tol: 0.001 }], hint: 'Divide numerador y denominador entre x², la potencia más alta.', explain: 'Los términos de menor grado se vuelven 0: queda 3/6 = 0.5. La asíntota es y = 0.5.',
        scene(ctx, W, H) { const v = { x0: -2, x1: 30, y0: -1, y1: 1.2, sx: 5, sy: 0.5 }; axes(ctx, W, H, v); plot(ctx, W, H, v, () => 0.5, C.yellow, 1.5, [6, 6]); plot(ctx, W, H, v, (x) => (3 * x * x - 5 * x) / (6 * x * x + 1)); },
      },
    ],
  },
  {
    title: 'Continuidad', minutes: 5,
    intro: 'Una función es continua en a si f(a) existe, el límite existe y ambos son iguales: la gráfica se dibuja sin despegar el lápiz.',
    tasks: [
      {
        type: 'interactive', button: 'Comprobar',
        prompt: 'La función por partes es <code>f(x) = x² + 1</code> si x &lt; 1 y <code>f(x) = kx − 1</code> si x ≥ 1. Ajusta <code>k</code> para que sea continua en x = 1.',
        controls: [{ key: 'k', label: 'k =', min: 0, max: 5, step: 0.5, value: 1 }],
        live: (st) => `izquierda → 2  ·  f(1) = ${st.k} − 1 = ${st.k - 1}`,
        check: (st) => st.k === 3 ? { ok: true, msg: 'Con k = 3 ambos lados valen 2 en x = 1.' } : { ok: false, msg: 'Todavía hay un salto: los dos lados deben valer lo mismo en x = 1.' },
        hint: 'Iguala los dos lados en x = 1: 1² + 1 = k(1) − 1.',
        scene(ctx, W, H, st) { const v = { x0: -2, x1: 4, y0: -2, y1: 8 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => (x < 1 ? x * x + 1 : NaN)); plot(ctx, W, H, v, (x) => (x >= 1 ? st.k * x - 1 : NaN), C.orange); dot(ctx, X(1), Y(2), C.cyan, true); dot(ctx, X(1), Y(st.k - 1), C.orange); },
      },
      {
        type: 'choice', prompt: '<code>f(x) = 1/(x − 3)</code> en x = 3 tiene una discontinuidad…',
        options: ['Removible (un hueco)', 'De salto', 'Infinita (asíntota vertical)', 'No tiene: es continua'], answer: 2,
        why: { 0: 'Un hueco aparece cuando el factor se cancela. Aquí no se cancela nada.', 1: 'En un salto los límites laterales existen pero son distintos; aquí crecen sin límite.', 3: 'f(3) no existe.' },
        hint: '¿Qué pasa con 1/(x − 3) cuando x vale 2.999 o 3.001?',
        scene(ctx, W, H) { const v = { x0: -1, x1: 7, y0: -6, y1: 6, sy: 2 }; const { X } = axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => 1 / (x - 3)); ctx.setLineDash([6, 6]); ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.moveTo(X(3), 0); ctx.lineTo(X(3), H); ctx.stroke(); ctx.setLineDash([]); },
      },
      {
        type: 'number', prompt: 'Teorema del valor intermedio: <code>f(x) = x³ + x − 1</code> cambia de signo entre 0 y 1. Usa bisección (3 pasos: 0.5, 0.75, 0.625…) y da la raíz con 2 decimales.',
        fields: [{ label: 'raíz ≈', answer: 0.6823, tol: 0.006 }], hint: 'f(0.5) < 0 y f(0.75) > 0. Sigue partiendo el intervalo a la mitad.', explain: 'La raíz real es x ≈ 0.6823.',
        scene(ctx, W, H) { const v = { x0: -0.5, x1: 1.5, y0: -2, y1: 2.5, sx: 0.5, sy: 1 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => x ** 3 + x - 1); dot(ctx, X(0), Y(-1)); dot(ctx, X(1), Y(1)); },
      },
    ],
  },
  {
    title: 'La derivada como pendiente', minutes: 7,
    intro: 'La derivada es el límite de la pendiente de la recta secante cuando los dos puntos se juntan: la pendiente de la recta tangente.',
    tasks: [
      {
        type: 'interactive', button: 'Responder',
        prompt: 'Para <code>f(x) = x³ − 2x</code> en x = 1, achica <code>h</code>: la secante (amarilla) se convierte en tangente. ¿Cuánto vale <code>f′(1)</code>?',
        controls: [{ key: 'h', label: 'h =', min: 0.01, max: 1.5, step: 0.01, value: 1.2, fmt: (v) => v.toFixed(2) }], fields: [{ label: "f′(1) =", answer: 1, tol: 0.001 }],
        live: (st) => `m_sec = [f(1+h) − f(1)]/h = ${((cubic(1 + st.h) - cubic(1)) / st.h).toFixed(4)}`,
        hint: 'Observa a qué valor se acerca la pendiente de la secante cuando h es muy pequeño.', explain: "f′(x) = 3x² − 2 → f′(1) = 1.",
        scene(ctx, W, H, st) { const v = { x0: -2.2, x1: 3, y0: -3, y1: 6 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, cubic); const x1 = 1, x2 = 1 + st.h, m = (cubic(x2) - cubic(x1)) / st.h; plot(ctx, W, H, v, (x) => cubic(x1) + m * (x - x1), C.yellow, 2); plot(ctx, W, H, v, (x) => cubic(1) + 1 * (x - 1), 'rgba(126,211,122,.55)', 1.5, [5, 5]); dot(ctx, X(x1), Y(cubic(x1))); dot(ctx, X(x2), Y(cubic(x2)), C.orange); },
      },
      {
        type: 'expr', prompt: 'Escribe la <b>ecuación de la recta tangente</b> a <code>f(x) = x³ − 2x</code> en x = 1, de la forma <code>y = …</code> (solo el lado derecho).',
        fields: [exprField('y =', 'ej. 2x - 3')], check: exprCheck((x) => x - 2, 'Usa y = f(1) + f′(1)(x − 1) con f(1) = −1 y f′(1) = 1.'),
        hint: 'Punto: (1, f(1)) = (1, −1). Pendiente: 1.', explain: 'y = x − 2.',
        scene(ctx, W, H) { const v = { x0: -2.2, x1: 3, y0: -3, y1: 6 }; const { X, Y } = axes(ctx, W, H, v); plot(ctx, W, H, v, cubic); dot(ctx, X(1), Y(-1)); label(ctx, '(1, −1)', X(1) + 10, Y(-1) + 14, { color: C.yellow }); },
      },
      {
        type: 'expr', prompt: 'Usando la definición por límite, la derivada de <code>f(x) = x²</code> es lím h→0 [(x + h)² − x²]/h. Escribe <code>f′(x)</code>.',
        fields: [exprField("f′(x) =", 'expresión en x')], check: exprCheck((x) => 2 * x, 'Desarrolla (x + h)², simplifica y luego haz h = 0.'),
        hint: '(x + h)² − x² = 2xh + h². Divide entre h.', explain: 'f′(x) = 2x.',
        scene(ctx, W, H) { const v = { x0: -3, x1: 3, y0: -1, y1: 8 }; axes(ctx, W, H, v); plot(ctx, W, H, v, (x) => x * x); plot(ctx, W, H, v, (x) => 2 * x, C.orange, 2, [6, 5]); label(ctx, 'f(x) = x²', 14, 20, { color: C.cyan }); label(ctx, "¿f′(x)?", 14, 42, { color: C.orange }); },
      },
    ],
  },
  {
    title: 'Reglas de derivación', minutes: 8,
    intro: 'Escribe tus derivadas como expresiones: el laboratorio las compara numéricamente con la respuesta correcta. Usa ^ para potencias, sin, cos, exp, ln, sqrt.',
    tasks: [
      { type: 'expr', prompt: 'Regla de la potencia: deriva <code>f(x) = 4x⁵ − 3x² + 7x − 9</code>.', fields: [exprField("f′(x) =", 'ej. 20x^4 - ...')], check: exprCheck((x) => 20 * x ** 4 - 6 * x + 7, 'Baja el exponente y réstale 1 en cada término; la constante desaparece.'), hint: 'd/dx[axⁿ] = n·a·xⁿ⁻¹.', explain: '20x⁴ − 6x + 7.' },
      { type: 'expr', prompt: 'Regla del producto: deriva <code>f(x) = x²·sen(x)</code>.', fields: [exprField("f′(x) =", 'ej. 2x*sin(x) + ...')], check: exprCheck((x) => 2 * x * Math.sin(x) + x * x * Math.cos(x), '(uv)′ = u′v + uv′.'), hint: 'u = x², v = sen x.', explain: '2x·sen(x) + x²·cos(x).' },
      { type: 'expr', prompt: 'Regla de la cadena: deriva <code>f(x) = cos(3x²)</code>.', fields: [exprField("f′(x) =", 'ej. -6x*sin(3x^2)')], check: exprCheck((x) => -6 * x * Math.sin(3 * x * x), 'Deriva la función de afuera y multiplica por la derivada de adentro (6x).'), hint: 'd/dx cos(u) = −sen(u)·u′.', explain: '−6x·sen(3x²).' },
      { type: 'expr', prompt: 'Regla del cociente: deriva <code>f(x) = eˣ/x</code>.', fields: [exprField("f′(x) =", 'ej. (x*exp(x) - exp(x))/x^2')], check: exprCheck((x) => (x * Math.exp(x) - Math.exp(x)) / (x * x), '(u/v)′ = (u′v − uv′)/v².'), hint: 'u = eˣ (su derivada es eˣ), v = x.', explain: 'eˣ(x − 1)/x².' },
    ],
  },
  {
    title: 'Optimización: la caja de volumen máximo', minutes: 8,
    intro: 'A una lámina de 30 × 30 cm se le cortan cuadrados de lado x en las esquinas y se doblan los lados para formar una caja sin tapa.',
    tasks: [
      { type: 'expr', prompt: 'Escribe el volumen de la caja <code>V(x)</code> en función del corte x.', fields: [exprField('V(x) =', 'ej. x(30-2x)^2')], check: exprCheck((x) => x * (30 - 2 * x) ** 2, 'La base mide (30 − 2x) por lado y la altura es x.'), hint: 'Volumen = largo × ancho × alto.', explain: 'V(x) = x(30 − 2x)².', scene: boxScene },
      {
        type: 'interactive', button: 'Comprobar', fields: [{ label: 'x óptimo =', answer: 5, tol: 0.001, unit: 'cm' }, { label: 'Volumen máximo =', answer: 2000, tol: 0.001, unit: 'cm³' }],
        prompt: 'Explora con el control y luego resuelve <code>V′(x) = 0</code>. ¿Qué corte da el volumen máximo y cuánto vale?',
        controls: [{ key: 'x', label: 'corte x =', min: 0.5, max: 14.5, step: 0.5, value: 2, unit: 'cm' }],
        live: (st) => `V(${st.x}) = ${fmt(st.x * (30 - 2 * st.x) ** 2, 1)} cm³`,
        hint: "V′(x) = (30 − 2x)(30 − 6x) = 0 → x = 15 (no sirve) o x = 5.", explain: 'x = 5 cm y V = 5 · 20² = 2000 cm³. V″(5) < 0 confirma que es un máximo.',
        scene: boxScene,
      },
    ],
  },
];
function boxScene(ctx, W, H, st) {
  const x = st.x || 4, L = 30, s = Math.min(W * 0.42, H * 0.7) / L, ox = 30, oy = (H - L * s) / 2;
  ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, L * s, L * s);
  ctx.fillStyle = 'rgba(233,73,69,.35)'; [[0, 0], [L - x, 0], [0, L - x], [L - x, L - x]].forEach(([a, b]) => ctx.fillRect(ox + a * s, oy + b * s, x * s, x * s));
  ctx.setLineDash([5, 5]); ctx.strokeStyle = C.cyan; ctx.strokeRect(ox + x * s, oy + x * s, (L - 2 * x) * s, (L - 2 * x) * s); ctx.setLineDash([]);
  label(ctx, '30 cm', ox + L * s / 2, oy - 12, { align: 'center', color: C.muted });
  label(ctx, `x = ${x}`, ox + x * s / 2, oy + x * s + 12, { align: 'center', color: C.red, size: 12 });
  // gráfica V(x)
  const gx = ox + L * s + 40, gw = W - gx - 20, gh = H - 80, gy = 40;
  if (gw > 120) {
    ctx.strokeStyle = 'rgba(207,227,242,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    const V = (t) => t * (30 - 2 * t) ** 2, px = (t) => gx + t / 15 * gw, py = (v) => gy + gh - v / 2200 * gh;
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.5; ctx.beginPath(); for (let t = 0; t <= 15; t += 0.1) { t === 0 ? ctx.moveTo(px(t), py(V(t))) : ctx.lineTo(px(t), py(V(t))); } ctx.stroke();
    dot(ctx, px(x), py(V(x)));
    label(ctx, 'V(x) cm³', gx + 6, gy - 12, { color: C.muted, size: 12 }); label(ctx, 'x', gx + gw, gy + gh + 14, { color: C.muted, size: 12 });
    label(ctx, fmt(V(x), 0), px(x) + 10, py(V(x)) - 10, { color: C.yellow, mono: true, size: 12 });
  }
  void arrow;
}

createLab({ juego: 'ing-calculo', levels: LEVELS, idle: 'Cálculo diferencial' });
void num; void near;
