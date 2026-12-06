// Laboratorio de Programación (Python y C, Innovating Ingeniería)
import { createLab, label, C, arrow } from './ing-core.js';

const mono = { mono: true };
const T = () => performance.now() / 1000;
// tabla de prueba de escritorio que se va llenando
function traceTable(ctx, W, H, cols, rows, title) {
  const cw = Math.min(150, (W - 80) / cols.length), x0 = (W - cw * cols.length) / 2, y0 = 70, rh = 34;
  label(ctx, title, W / 2, 36, { align: 'center', color: C.cyan, bold: true, size: 15 });
  const n = Math.min(rows.length, Math.floor(T() * 1.2) % (rows.length + 3));
  cols.forEach((c, i) => { ctx.fillStyle = '#13283A'; ctx.fillRect(x0 + i * cw, y0, cw - 2, rh); label(ctx, c, x0 + i * cw + cw / 2, y0 + rh / 2, { align: 'center', bold: true, ...mono, color: C.yellow }); });
  rows.slice(0, n).forEach((r, k) => r.forEach((v, i) => { ctx.fillStyle = k === n - 1 ? 'rgba(62,191,227,.18)' : 'rgba(19,40,58,.6)'; ctx.fillRect(x0 + i * cw, y0 + (k + 1) * (rh + 2), cw - 2, rh); label(ctx, String(v), x0 + i * cw + cw / 2, y0 + (k + 1) * (rh + 2) + rh / 2, { align: 'center', ...mono, color: C.line }); }));
}
function arrayBoxes(ctx, W, H, arr, opts = {}) {
  const n = arr.length, bw = Math.min(64, (W - 60) / n), x0 = (W - bw * n) / 2, y = opts.y || H * 0.45;
  arr.forEach((v, i) => {
    const hl = opts.hl && opts.hl.includes(i), dim = opts.dim && opts.dim(i);
    ctx.fillStyle = hl ? 'rgba(242,197,8,.3)' : dim ? 'rgba(19,40,58,.35)' : '#13283A'; ctx.strokeStyle = hl ? C.yellow : '#2B4A63'; ctx.lineWidth = 2;
    ctx.fillRect(x0 + i * bw, y, bw - 4, bw - 4); ctx.strokeRect(x0 + i * bw, y, bw - 4, bw - 4);
    label(ctx, String(v), x0 + i * bw + (bw - 4) / 2, y + (bw - 4) / 2, { align: 'center', ...mono, bold: true, color: dim ? '#4A6378' : C.white, size: 16 });
    label(ctx, String(i), x0 + i * bw + (bw - 4) / 2, y + bw + 10, { align: 'center', ...mono, size: 11, color: C.muted });
  });
  (opts.ptr || []).forEach(([name, i, color]) => { const x = x0 + i * bw + (bw - 4) / 2; arrow(ctx, x, y - 44, x, y - 6, color, 2.5); label(ctx, name, x, y - 54, { align: 'center', ...mono, bold: true, color }); });
  return { x0, bw, y };
}
function memory(ctx, W, H, cells, ptrs) {
  const x0 = W * 0.18, y0 = 60, rh = 46, w = W * 0.5;
  label(ctx, 'Memoria (pila)', x0, 34, { color: C.cyan, bold: true });
  cells.forEach(([addr, name, val, hl], i) => {
    const y = y0 + i * (rh + 8);
    ctx.fillStyle = hl ? 'rgba(242,197,8,.18)' : '#13283A'; ctx.strokeStyle = hl ? C.yellow : '#2B4A63'; ctx.lineWidth = 2; ctx.fillRect(x0, y, w, rh); ctx.strokeRect(x0, y, w, rh);
    label(ctx, addr, x0 - 10, y + rh / 2, { align: 'right', ...mono, size: 12, color: C.muted });
    label(ctx, name, x0 + 14, y + rh / 2, { ...mono, bold: true, color: C.yellow });
    label(ctx, String(val), x0 + w - 14, y + rh / 2, { align: 'right', ...mono, bold: true, color: C.white, size: 16 });
  });
  (ptrs || []).forEach(([from, to]) => { const y1 = y0 + from * (rh + 8) + rh / 2, y2 = y0 + to * (rh + 8) + rh / 2, x = x0 + w; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y1); ctx.bezierCurveTo(x + 90, y1, x + 90, y2, x + 10, y2); ctx.stroke(); arrow(ctx, x + 30, y2, x + 4, y2, C.cyan, 2.5); });
}
function stack(ctx, W, H, frames, title) {
  const n = frames.length, k = Math.floor(T() * 1.4) % (2 * n + 2), depth = k <= n ? k : Math.max(0, 2 * n - k);
  label(ctx, title, W / 2, 30, { align: 'center', color: C.cyan, bold: true, size: 15 });
  const fw = Math.min(260, W * 0.5), x = (W - fw) / 2, fh = Math.min(44, (H - 90) / n);
  for (let i = 0; i < depth; i++) { const y = H - 30 - (i + 1) * (fh + 4); ctx.fillStyle = i === depth - 1 ? 'rgba(62,191,227,.25)' : '#13283A'; ctx.strokeStyle = '#2B4A63'; ctx.fillRect(x, y, fw, fh); ctx.strokeRect(x, y, fw, fh); label(ctx, frames[i], x + fw / 2, y + fh / 2, { align: 'center', ...mono, color: C.white }); }
  label(ctx, k <= n ? 'llamadas: la pila crece ↑' : 'retornos: la pila se vacía ↓', W / 2, H - 12, { align: 'center', color: C.muted, size: 12 });
}

const LEVELS = [
  {
    title: 'Algoritmos y prueba de escritorio', minutes: 6,
    intro: 'Una prueba de escritorio es ejecutar el programa a mano, línea por línea, anotando el valor de cada variable.',
    tasks: [
      {
        type: 'number', prompt: 'Haz la prueba de escritorio. ¿Qué imprime este programa en Python?',
        code: ['suma = 0', 'for i in range(1, 5):', '    suma = suma + i * i', 'print(suma)'],
        fields: [{ label: 'Salida:', answer: 30, tol: 0.001 }], hint: 'range(1, 5) genera 1, 2, 3 y 4 (el 5 no se incluye).', explain: '1 + 4 + 9 + 16 = 30.',
        scene: (ctx, W, H) => traceTable(ctx, W, H, ['i', 'i*i', 'suma'], [['—', '—', 0], [1, 1, 1], [2, 4, 5], [3, 9, 14], [4, 16, 30]], 'Prueba de escritorio'),
      },
      {
        type: 'number', prompt: '¿Cuántas veces se repite el ciclo? (<code>//</code> es división entera)',
        code: ['n = 10', 'c = 0', 'while n > 1:', '    n = n // 2', '    c = c + 1', 'print(c)'],
        fields: [{ label: 'c =', answer: 3, tol: 0.001 }], hint: 'Anota n en cada vuelta: 10 → 5 → …', explain: '10 → 5 → 2 → 1: tres vueltas. Este patrón (dividir a la mitad) es la base de la búsqueda binaria: O(log n).',
        scene: (ctx, W, H) => traceTable(ctx, W, H, ['vuelta', 'n', 'c'], [[0, 10, 0], [1, 5, 1], [2, 2, 2], [3, 1, 3]], 'Prueba de escritorio'),
      },
      {
        type: 'lines', prompt: 'Esta función debería calcular el promedio de una lista, pero devuelve un valor incorrecto. <b>Toca la línea con el error.</b>',
        code: ['def promedio(datos):', '    total = 0', '    for x in datos:', '        total = x', '    return total / len(datos)'], answer: 3,
        why: { 4: 'Dividir entre len(datos) es correcto para el promedio.', 1: 'Iniciar el acumulador en 0 es correcto.' },
        hint: 'Un acumulador debe sumar, no reemplazar.', explain: 'Debe ser <code>total = total + x</code> (o <code>total += x</code>). Como estaba, solo guardaba el último dato.',
        scene: (ctx, W, H) => traceTable(ctx, W, H, ['x', 'total (mal)', 'total (bien)'], [[4, 4, 4], [8, 8, 12], [6, 6, 18]], 'datos = [4, 8, 6]'),
      },
    ],
  },
  {
    title: 'Tipos de datos y expresiones', minutes: 6,
    intro: 'El mismo cálculo puede dar resultados distintos según el tipo de dato y el lenguaje.',
    tasks: [
      {
        type: 'number', prompt: 'Evalúa estas expresiones de Python:', code: ['7 // 2', '7 % 3', '-7 // 2'],
        fields: [{ label: '7 // 2 =', answer: 3, tol: 0.001 }, { label: '7 % 3 =', answer: 1, tol: 0.001 }, { label: '-7 // 2 =', answer: -4, tol: 0.001 }],
        hint: '// redondea hacia abajo (hacia −∞), no hacia cero.', explain: '3, 1 y −4: −3.5 redondeado hacia abajo es −4. (En C, −7 / 2 da −3: trunca hacia cero.)',
      },
      {
        type: 'number', prompt: '¿Qué valor queda guardado en <code>r</code> en este programa en C?', code: ['int a = 7, b = 2;', 'float r = a / b;', 'printf("%.1f", r);'],
        fields: [{ label: 'r =', answer: 3, tol: 0.001 }], hint: 'a y b son int: la división se hace entre enteros antes de guardarse en el float.', explain: 'a / b = 3 (división entera) y luego se convierte a 3.0. Para obtener 3.5: <code>(float)a / b</code>.',
        scene(ctx, W, H) { label(ctx, 'int / int  →  int', W / 2, H * 0.35, { align: 'center', ...mono, size: 26, color: C.yellow, bold: true }); label(ctx, '7 / 2  =  3      (se pierde el .5)', W / 2, H * 0.5, { align: 'center', ...mono, size: 18, color: C.line }); label(ctx, '(float)7 / 2  =  3.5', W / 2, H * 0.62, { align: 'center', ...mono, size: 18, color: C.green }); },
      },
      {
        type: 'choice', prompt: 'En Python, <code>0.1 + 0.2 == 0.3</code> da <code>False</code>. ¿Por qué?',
        options: ['Por un error de Python que ya se corrigió', 'Porque 0.1 y 0.2 no se pueden representar exactamente en binario (punto flotante IEEE 754) y el resultado es 0.30000000000000004', 'Porque == no funciona con números', 'Porque hay que escribir 0.3 como texto'], answer: 1,
        why: { 0: 'Pasa en casi todos los lenguajes: es por la representación binaria.', 2: '== compara números, pero los flotantes casi nunca son exactos.', 3: 'Eso compararía textos, no números.' },
        hint: '¿Cómo se escribe 1/10 en base 2?', explain: 'Compara flotantes con tolerancia: <code>abs(a - b) &lt; 1e-9</code> o <code>math.isclose(a, b)</code>.',
        scene(ctx, W, H) { label(ctx, '0.1  =  0.0001100110011001100…₂', W / 2, H * 0.4, { align: 'center', ...mono, size: 18, color: C.line }); label(ctx, '0.1 + 0.2  →  0.30000000000000004', W / 2, H * 0.55, { align: 'center', ...mono, size: 18, color: C.orange }); },
      },
    ],
  },
  {
    title: 'Control de flujo y depuración', minutes: 7,
    intro: 'Los errores más comunes al empezar: ciclos que nunca terminan y salirse por uno del arreglo (off-by-one).',
    tasks: [
      {
        type: 'choice', prompt: 'Este ciclo en C nunca termina. ¿Qué le falta?', code: ['int i = 0;', 'while (i < 10) {', '    printf("%d\\n", i);', '}'],
        options: ['Un punto y coma después del while', 'Incrementar la variable de control: <code>i++;</code> dentro del ciclo', 'Cambiar < por <=', 'Declarar i como float'], answer: 1,
        why: { 0: '<code>while (i &lt; 10);</code> sería otro ciclo infinito (cuerpo vacío).', 2: 'Sigue sin cambiar i: sería infinito igual.', 3: 'El tipo no es el problema.' },
        hint: '¿Qué hace que la condición i < 10 se vuelva falsa algún día?', explain: 'Sin <code>i++</code>, i siempre vale 0 y la condición nunca deja de cumplirse.',
      },
      {
        type: 'lines', prompt: 'Este programa en C lee fuera del arreglo (comportamiento indefinido). <b>Toca la línea con el error.</b>',
        code: ['int a[5] = {2, 4, 6, 8, 10};', 'int s = 0;', 'for (int i = 0; i <= 5; i++) {', '    s += a[i];', '}', 'printf("%d", s);'], answer: 2,
        why: { 3: 'Sumar a[i] está bien; el problema es hasta dónde llega i.', 0: 'La declaración es correcta: 5 elementos, índices 0 a 4.' },
        hint: 'Un arreglo de 5 elementos tiene índices del 0 al 4.', explain: 'Con <code>i &lt;= 5</code> se lee a[5], que no existe. Debe ser <code>i &lt; 5</code>.',
        scene: (ctx, W, H) => { const k = Math.floor(T() * 1.5) % 6; arrayBoxes(ctx, W, H, [2, 4, 6, 8, 10, '??'], { hl: [k], ptr: [['i', k, k === 5 ? C.red : C.cyan]], dim: (i) => i === 5 }); if (k === 5) label(ctx, '¡a[5] está fuera del arreglo!', W / 2, H * 0.8, { align: 'center', color: C.red, bold: true }); },
      },
      {
        type: 'number', prompt: '¿Cuántos asteriscos imprime este código?', code: ['for i in range(3):', '    for j in range(i, 4):', "        print('*')"],
        fields: [{ label: 'asteriscos =', answer: 9, tol: 0.001 }], hint: 'Para i = 0, j va de 0 a 3; para i = 1, de 1 a 3…', explain: '4 + 3 + 2 = 9.',
        scene: (ctx, W, H) => traceTable(ctx, W, H, ['i', 'valores de j', 'asteriscos'], [[0, '0 1 2 3', 4], [1, '1 2 3', 3], [2, '2 3', 2]], 'Ciclos anidados'),
      },
    ],
  },
  {
    title: 'Funciones y recursividad', minutes: 7,
    intro: 'Una función recursiva se llama a sí misma con un problema más pequeño hasta llegar a un caso base.',
    tasks: [
      {
        type: 'number', prompt: '¿Qué devuelve <code>fact(5)</code> y cuántas llamadas a <code>fact</code> se hacen en total?', code: ['def fact(n):', '    if n <= 1:', '        return 1', '    return n * fact(n - 1)'],
        fields: [{ label: 'fact(5) =', answer: 120, tol: 0.001 }, { label: 'llamadas =', answer: 5, tol: 0.001 }], hint: 'fact(5) llama a fact(4), que llama a fact(3)… hasta fact(1).', explain: '5·4·3·2·1 = 120, con 5 llamadas: fact(5), fact(4), fact(3), fact(2) y fact(1) (caso base).',
        scene: (ctx, W, H) => stack(ctx, W, H, ['fact(5)', 'fact(4)', 'fact(3)', 'fact(2)', 'fact(1) → 1'], 'Pila de llamadas'),
      },
      {
        type: 'number', prompt: 'Las Torres de Hanói con n discos necesitan <code>2ⁿ − 1</code> movimientos (la recursión mueve n − 1 discos, el grande, y otra vez n − 1). ¿Cuántos movimientos para 5 y para 10 discos?',
        fields: [{ label: 'n = 5:', answer: 31, tol: 0.001 }, { label: 'n = 10:', answer: 1023, tol: 0.001 }], hint: 'M(n) = 2·M(n − 1) + 1, con M(1) = 1.', explain: '31 y 1023: el costo crece de forma exponencial, O(2ⁿ).',
        scene(ctx, W, H) { const base = H * 0.78, px = [W * 0.2, W * 0.5, W * 0.8]; ctx.fillStyle = '#2B4A63'; ctx.fillRect(W * 0.08, base, W * 0.84, 10); px.forEach((x) => ctx.fillRect(x - 4, base - 170, 8, 170)); const cols = [C.red, C.orange, C.yellow, C.green, C.cyan]; for (let d = 0; d < 5; d++) { const w = 130 - d * 22; ctx.fillStyle = cols[d]; ctx.beginPath(); ctx.roundRect(px[0] - w / 2, base - (d + 1) * 26, w, 22, 6); ctx.fill(); } label(ctx, 'origen', px[0], base + 26, { align: 'center', color: C.muted }); label(ctx, 'auxiliar', px[1], base + 26, { align: 'center', color: C.muted }); label(ctx, 'destino', px[2], base + 26, { align: 'center', color: C.muted }); },
      },
      {
        type: 'number', prompt: 'Con la versión recursiva ingenua de Fibonacci, ¿cuántas llamadas en total produce <code>fib(5)</code>?', code: ['def fib(n):', '    if n < 2:', '        return n', '    return fib(n - 1) + fib(n - 2)'],
        fields: [{ label: 'llamadas =', answer: 15, tol: 0.001 }], hint: 'C(n) = 1 + C(n − 1) + C(n − 2), con C(0) = C(1) = 1.', explain: 'C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15. Recalcula lo mismo muchas veces: con memoización bajaría a 6 llamadas.',
        scene(ctx, W, H) { const nodes = []; let leaf = 0; const build = (n, d) => { if (n < 2) { const nd = { n, d, x: leaf++ }; nodes.push(nd); return nd; } const a = build(n - 1, d + 1), b = build(n - 2, d + 1), nd = { n, d, x: (a.x + b.x) / 2, kids: [a, b] }; nodes.push(nd); return nd; }; build(5, 0); const X = (x) => 30 + (x + 0.5) * (W - 60) / leaf, Y = (d) => 34 + d * (H - 80) / 4; ctx.strokeStyle = '#2B4A63'; ctx.lineWidth = 1.5; nodes.forEach((nd) => (nd.kids || []).forEach((k) => { ctx.beginPath(); ctx.moveTo(X(nd.x), Y(nd.d)); ctx.lineTo(X(k.x), Y(k.d)); ctx.stroke(); })); nodes.forEach((nd) => { ctx.fillStyle = nd.n === 3 ? 'rgba(242,197,8,.35)' : nd.n === 2 ? 'rgba(62,191,227,.25)' : '#13283A'; ctx.beginPath(); ctx.roundRect(X(nd.x) - 27, Y(nd.d) - 12, 54, 24, 8); ctx.fill(); label(ctx, 'fib(' + nd.n + ')', X(nd.x), Y(nd.d), { align: 'center', ...mono, size: 11, color: C.white }); }); label(ctx, `${nodes.length} llamadas · fib(3) se calcula 2 veces y fib(2), 3 veces`, W / 2, H - 14, { align: 'center', color: C.yellow, size: 12 }); },
      },
    ],
  },
  {
    title: 'Arreglos, búsqueda y ordenamiento', minutes: 7,
    intro: 'La búsqueda binaria descarta la mitad de un arreglo ordenado en cada comparación: O(log n) contra O(n) de la búsqueda lineal.',
    tasks: [
      {
        type: 'number', prompt: 'Busca el <b>23</b> con búsqueda binaria (mid = (lo + hi) // 2). ¿Cuántas comparaciones con el elemento central haces hasta encontrarlo?',
        fields: [{ label: 'comparaciones =', answer: 3, tol: 0.001 }], hint: 'lo = 0, hi = 9 → mid = 4 (16 < 23) → lo = 5…', explain: 'mid = 4 (16), mid = 7 (56), mid = 5 (23): 3 comparaciones.',
        scene(ctx, W, H) { const arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], steps = [[0, 9, 4], [5, 9, 7], [5, 6, 5]], k = Math.floor(T() * 0.8) % 4, s = steps[Math.min(k, 2)]; arrayBoxes(ctx, W, H, arr, { hl: [s[2]], dim: (i) => i < s[0] || i > s[1], ptr: [['lo', s[0], C.cyan], ['mid', s[2], C.yellow], ['hi', s[1], C.orange]].filter((p, i, a) => a.findIndex((q) => q[1] === p[1]) === i) }); label(ctx, `paso ${Math.min(k, 2) + 1}: a[${s[2]}] = ${arr[s[2]]}${arr[s[2]] === 23 ? '  ✓ encontrado' : arr[s[2]] < 23 ? ' < 23 → derecha' : ' > 23 → izquierda'}`, W / 2, H * 0.78, { align: 'center', ...mono, color: C.line }); },
      },
      {
        type: 'number', prompt: 'En el peor caso, ¿cuántas comparaciones necesita la búsqueda binaria en un arreglo de <b>1 000 000</b> de elementos? ¿Y la lineal?',
        fields: [{ label: 'binaria =', answer: 20, tol: 0.001 }, { label: 'lineal =', answer: 1000000, tol: 0.001 }], hint: '2²⁰ = 1 048 576.', explain: '⌈log₂(1 000 001)⌉ = 20 contra 1 000 000: por eso conviene ordenar los datos.',
      },
      {
        type: 'number', button: 'Comprobar', prompt: 'Aplica <b>una sola pasada</b> de ordenamiento burbuja (comparar vecinos e intercambiar si están al revés) a <code>[5, 1, 4, 2, 8]</code>. Escribe el arreglo resultante separado por comas.',
        fields: [{ label: 'arreglo =', text: true, ph: 'ej. 1, 2, 3, 4, 5' }],
        check: (st, v) => { const a = String(v[0]).replace(/[[\]\s]/g, '').split(',').map(Number); return a.join(',') === '1,4,2,5,8' ? { ok: true, msg: '[1, 4, 2, 5, 8]: tras la primera pasada, el mayor (8) queda al final.' } : { ok: false, msg: 'Revisa cada par de izquierda a derecha: (5,1) se intercambian, luego (5,4)…' }; },
        hint: 'Compara posiciones 0-1, 1-2, 2-3 y 3-4, en ese orden, con el arreglo ya modificado.',
        scene(ctx, W, H) { const fr = [[5, 1, 4, 2, 8, [0, 1]], [1, 5, 4, 2, 8, [1, 2]], [1, 4, 5, 2, 8, [2, 3]], [1, 4, 2, 5, 8, [3, 4]]], k = Math.floor(T() * 0.9) % 4, f = fr[k]; arrayBoxes(ctx, W, H, f.slice(0, 5), { hl: f[5] }); label(ctx, `compara posiciones ${f[5][0]} y ${f[5][1]}`, W / 2, H * 0.78, { align: 'center', color: C.line }); },
      },
    ],
  },
  {
    title: 'Apuntadores y memoria (C)', minutes: 7,
    intro: 'Un apuntador guarda una dirección de memoria. <code>&amp;x</code> es la dirección de x y <code>*p</code> es el valor guardado en la dirección p.',
    tasks: [
      {
        type: 'number', prompt: '¿Qué imprime este programa?', code: ['int x = 5;', 'int *p = &x;', '*p = *p + 3;', 'printf("%d", x);'],
        fields: [{ label: 'Salida:', answer: 8, tol: 0.001 }], hint: 'p apunta a x: modificar *p es modificar x.', explain: '*p y x son la misma casilla de memoria: x pasa de 5 a 8.',
        scene: (ctx, W, H) => memory(ctx, W, H, [['0x7ffc10', 'x', Math.floor(T()) % 2 ? 8 : 5, true], ['0x7ffc18', 'p', '0x7ffc10']], [[1, 0]]),
      },
      {
        type: 'choice', prompt: 'Esta función debería intercambiar dos variables, pero después de <code>swap(x, y)</code> no cambian. ¿Por qué?', code: ['void swap(int a, int b) {', '    int t = a;', '    a = b;', '    b = t;', '}'],
        options: ['Porque falta un return', 'Porque C pasa los argumentos por valor: a y b son copias. Hay que usar apuntadores: swap(int *a, int *b) y llamar swap(&x, &y)', 'Porque t debe ser global', 'Porque las variables int no se pueden modificar'], answer: 1,
        why: { 0: 'Una función void no regresa valor; return no resolvería el problema.', 2: 'El problema no es t, sino que a y b son copias.', 3: 'Sí se pueden modificar, pero aquí se modifican las copias.' },
        hint: '¿Qué recibe la función: las variables originales o una copia de sus valores?', explain: 'Con apuntadores la función modifica las casillas originales: <code>int t = *a; *a = *b; *b = t;</code>.',
        scene: (ctx, W, H) => memory(ctx, W, H, [['0x7ffc10', 'x (main)', 3], ['0x7ffc14', 'y (main)', 9], ['0x7ffb00', 'a (copia)', 9, true], ['0x7ffb04', 'b (copia)', 3, true]]),
      },
      {
        type: 'lines', prompt: 'Este programa tiene un error grave de memoria. <b>Toca la línea que lo provoca.</b>',
        code: ['int *v = malloc(3 * sizeof(int));', 'v[0] = 1; v[1] = 2; v[2] = 3;', 'free(v);', 'printf("%d", v[1]);'], answer: 3,
        why: { 0: 'Reservar memoria así es correcto (idealmente revisando que v != NULL).', 2: 'Liberar la memoria es correcto; el problema es lo que pasa después.' },
        hint: '¿Qué pasa con la memoria después de free?', explain: 'Uso después de liberar (use-after-free): v apunta a memoria que ya no es tuya. Usa los datos antes de <code>free</code> y luego haz <code>v = NULL;</code>.',
        scene: (ctx, W, H) => memory(ctx, W, H, [['0x55a0', 'v[0]', '?'], ['0x55a4', 'v[1]', '?', true], ['0x55a8', 'v[2]', '?'], ['0x7ffc', 'v', '0x55a0']], [[3, 0]]),
      },
    ],
  },
];

createLab({ juego: 'ing-programacion', levels: LEVELS, idle: 'Programación' });
