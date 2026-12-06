// Innovating Ingeniería: motor común de los laboratorios universitarios.
// Cada laboratorio define niveles con ejercicios; aquí se pintan, se califican,
// se guardan las estrellas (localStorage + portal con "ik:progreso") y se dibuja la escena.
const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (v, d = 2) => (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(2) : (+v.toFixed(d)).toString()).replace('.', '.');
export const near = (v, ans, tol = 0.02) => { const a = Math.abs(ans); return a < 1e-9 ? Math.abs(v) < (tol < 1 ? 0.01 : tol) : Math.abs(v - ans) <= (tol < 1 ? a * tol : tol); };
// Lee un número escrito por un alumno: acepta coma decimal y notación 2.2k, 4.7M, 10m, 100u
export function num(s) {
  if (s == null) return NaN;
  let t = String(s).trim().replace(/\s+/g, '').replace(',', '.').replace(/Ω|ohms?|ohm/gi, '');
  const m = t.match(/^(-?\d*\.?\d+(?:e-?\d+)?)([kKmMuµn]?)$/);
  if (!m) return NaN;
  const mult = { '': 1, k: 1e3, K: 1e3, M: 1e6, m: 1e-3, u: 1e-6, 'µ': 1e-6, n: 1e-9 }[m[2]];
  return parseFloat(m[1]) * mult;
}

// ---------- expresiones matemáticas seguras (sin eval) ----------
// Gramática: suma/resta, producto/división (también implícito: 2x, 3(x+1)), potencia ^, unarios, funciones.
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sen: Math.sin, exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, raiz: Math.sqrt, abs: Math.abs };
export function mathParse(src, vars = ['x']) {
  const s = String(src).toLowerCase().replace(/\*\*/g, '^').replace(/·/g, '*').replace(/π/g, 'pi').replace(/,/g, '.').replace(/\s+/g, '');
  if (!s) throw new Error('Escribe una expresión.');
  let i = 0;
  const peek = () => s[i];
  const tok = () => {
    const c = s[i];
    if (c === undefined) return null;
    if (/[0-9.]/.test(c)) { const m = s.slice(i).match(/^\d*\.?\d+(e-?\d+)?/); if (!m) throw new Error('Número mal escrito.'); i += m[0].length; return { t: 'n', v: parseFloat(m[0]) }; }
    if (/[a-z]/.test(c)) {
      const fn = Object.keys(FN).concat(['pi', 'e']).concat(vars).sort((a, b) => b.length - a.length).find((k) => s.startsWith(k, i));
      if (!fn) throw new Error('No reconozco «' + s.slice(i, i + 4) + '». Usa ' + vars.join(', ') + ', sin, cos, tan, exp, ln, sqrt.');
      i += fn.length;
      if (fn === 'pi') return { t: 'n', v: Math.PI };
      if (fn === 'e') return { t: 'n', v: Math.E };
      if (vars.includes(fn)) return { t: 'v', v: fn };
      return { t: 'f', v: fn };
    }
    i++; return { t: 'o', v: c };
  };
  let cur = tok();
  const next = () => { cur = tok(); };
  const expect = (v) => { if (!cur || cur.v !== v) throw new Error('Falta «' + v + '».'); next(); };
  function primary() {
    if (!cur) throw new Error('La expresión está incompleta.');
    if (cur.t === 'n') { const v = cur.v; next(); return () => v; }
    if (cur.t === 'v') { const k = cur.v; next(); return (env) => env[k]; }
    if (cur.t === 'f') { const f = FN[cur.v]; next(); let a; if (cur && cur.v === '(') { next(); a = expr(); expect(')'); } else a = power(); return (env) => f(a(env)); }
    if (cur.v === '(') { next(); const a = expr(); expect(')'); return a; }
    if (cur.v === '-') { next(); const a = power(); return (env) => -a(env); }
    if (cur.v === '+') { next(); return power(); }
    throw new Error('Sobra «' + cur.v + '».');
  }
  function power() { const b = primary(); if (cur && cur.v === '^') { next(); const e = unaryPow(); return (env) => Math.pow(b(env), e(env)); } return b; }
  function unaryPow() { if (cur && cur.v === '-') { next(); const a = unaryPow(); return (env) => -a(env); } return power(); }
  function term() {
    let a = power();
    for (;;) {
      if (cur && (cur.v === '*' || cur.v === '/')) { const op = cur.v; next(); const b = power(); const l = a; a = op === '*' ? (env) => l(env) * b(env) : (env) => l(env) / b(env); }
      else if (cur && (cur.t === 'n' || cur.t === 'v' || cur.t === 'f' || cur.v === '(')) { const b = power(); const l = a; a = (env) => l(env) * b(env); }
      else return a;
    }
  }
  function expr() {
    let a = term();
    while (cur && (cur.v === '+' || cur.v === '-')) { const op = cur.v; next(); const b = term(); const l = a; a = op === '+' ? (env) => l(env) + b(env) : (env) => l(env) - b(env); }
    return a;
  }
  const f = expr();
  if (cur) throw new Error('Sobra «' + cur.v + '» al final.');
  void peek;
  return f;
}
// ¿Dos funciones de x coinciden en varios puntos?
export function sameFn(f, g, xs = [-2.3, -1.1, 0.4, 0.9, 1.7, 2.6, 3.2]) {
  let n = 0;
  for (const x of xs) { const a = f({ x }), b = g(x); if (!isFinite(a) || !isFinite(b)) continue; n++; if (Math.abs(a - b) > 1e-4 * Math.max(1, Math.abs(b))) return false; }
  return n >= 4;
}

// ---------- canvas tipo plano de ingeniería ----------
export function blueprint(ctx, W, H, step = 24) {
  ctx.fillStyle = '#0E1B26'; ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += step) { ctx.strokeStyle = x % (step * 5) === 0 ? 'rgba(62,191,227,.16)' : 'rgba(62,191,227,.06)'; ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += step) { ctx.strokeStyle = y % (step * 5) === 0 ? 'rgba(62,191,227,.16)' : 'rgba(62,191,227,.06)'; ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }
}
export const C = { ink: '#0E1B26', line: '#CFE3F2', cyan: '#3EBFE3', yellow: '#F2C508', red: '#E94945', green: '#7ED37A', orange: '#F7A845', muted: '#7C93A6', white: '#FFFFFF' };
export function label(ctx, text, x, y, o = {}) {
  ctx.font = `${o.bold ? 700 : 500} ${o.size || 14}px ${o.mono ? "'JetBrains Mono', ui-monospace, monospace" : "'Jost', system-ui, sans-serif"}`;
  ctx.fillStyle = o.color || C.line; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'middle';
  ctx.fillText(text, x, y);
}
export function arrow(ctx, x1, y1, x2, y2, color = C.yellow, w = 2.5) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * 8, y2 - Math.sin(a) * 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - 0.4) * 12, y2 - Math.sin(a - 0.4) * 12); ctx.lineTo(x2 - Math.cos(a + 0.4) * 12, y2 - Math.sin(a + 0.4) * 12); ctx.closePath(); ctx.fill();
}

// ---------- laboratorio ----------
export function createLab(cfg) {
  const { juego, levels } = cfg, TOTAL = levels.length, KEY = 'ik-' + juego + '-v1';
  const ui = { kicker: $('ing-kicker'), title: $('ing-title'), levels: $('ing-levels'), count: $('ing-count'), prompt: $('ing-prompt'), work: $('ing-work'), fb: $('ing-fb'), hint: $('ing-hint'), hintTxt: $('ing-hint-txt'), check: $('ing-check'), canvas: $('ing-canvas'), overlay: $('ing-overlay'), timer: $('ing-timer'), stageNote: $('ing-stage-note'), fin: $('fin') };
  let saved = { stars: {} };
  try { saved = Object.assign({ stars: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* sin almacenamiento */ }
  const emit = () => document.dispatchEvent(new CustomEvent('ik:progreso', { detail: { juego, niveles: saved.stars, total: TOTAL } }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* */ } emit(); };
  document.addEventListener('ik:progreso-remoto', (e) => {
    const r = (e.detail && e.detail.niveles) || {}; let ch = false;
    Object.keys(r).forEach((k) => { if ((+r[k] || 0) > (saved.stars[k] || 0)) { saved.stars[k] = +r[k]; ch = true; } });
    if (ch) { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (er) { /* */ } renderLevels(); }
    if (Object.keys(saved.stars).some((k) => (saved.stars[k] || 0) > (+r[k] || 0))) emit();
  });

  let lv = 0, ti = 0, errors = 0, t0 = performance.now(), task = null, st = {}, done = false;
  const sfx = (n) => { try { if (window.IKAudio) window.IKAudio.play(n); } catch (e) { /* */ } };
  const maxOpen = () => { let n = 0; while (n < TOTAL - 1 && saved.stars[n]) n++; return n; };

  function renderLevels() {
    const open = maxOpen();
    ui.levels.innerHTML = levels.map((l, i) => { const s = saved.stars[i] || 0, lock = i > open; return `<li><button type="button" class="ing-lv${i === lv ? ' is-cur' : ''}" data-lv="${i}" ${lock ? 'disabled' : ''} aria-label="${cfg.levelWord || 'Práctica'} ${i + 1}: ${esc(l.title)}${lock ? ', bloqueada' : ''}"><span>${i + 1}</span><i>${'★'.repeat(s)}</i></button></li>`; }).join('');
  }
  ui.levels.addEventListener('click', (e) => { const b = e.target.closest('[data-lv]'); if (b && !b.disabled) start(+b.dataset.lv); });

  function feedback(text, kind) { ui.fb.innerHTML = text; ui.fb.className = 'ing-fb is-' + kind; ui.fb.hidden = false; }
  function mistake(text) { errors++; sfx('bad'); feedback(text, 'bad'); }

  function start(i) {
    lv = i; ti = 0; errors = 0; t0 = performance.now(); ui.overlay.hidden = true;
    const l = levels[i];
    ui.kicker.textContent = `${cfg.levelWord || 'Práctica'} ${i + 1} de ${TOTAL} · ${l.minutes} min`;
    ui.title.textContent = l.title;
    renderLevels(); showTask();
  }
  function showTask() {
    const l = levels[lv]; task = l.tasks[ti]; done = false;
    st = { run: 0, result: null };
    (task.controls || []).forEach((c) => { st[c.key] = c.value; });
    if (task.init) task.init(st);
    ui.count.textContent = `${cfg.taskWord || 'Ejercicio'} ${ti + 1} de ${l.tasks.length}`;
    ui.prompt.innerHTML = (ti === 0 && l.intro ? `<p class="ing-intro">${l.intro}</p>` : '') + `<p>${task.prompt}</p>`;
    ui.fb.hidden = true; ui.hint.open = false; ui.hintTxt.innerHTML = task.hint || 'Revisa el planteamiento paso a paso.';
    ui.stageNote.textContent = task.note || '';
    ui.check.textContent = task.button || 'Comprobar';
    ui.check.hidden = task.type === 'choice' || task.type === 'lines' || task.type === 'order' || !!task.noCheck;
    renderWork();
  }
  function renderWork() {
    let h = '';
    if (task.code && task.type !== 'lines') h += `<pre class="ing-pre"><code>${esc(task.code.join('\n'))}</code></pre>`;
    if (task.type === 'choice') h += `<div class="ing-opts">${task.options.map((o, i) => `<button type="button" class="ing-opt" data-o="${i}">${o}</button>`).join('')}</div>`;
    if (task.type === 'order') { st.ord = []; const idx = task.items.map((t, i) => i).sort((a, b) => ((a * 7 + 3) % task.items.length) - ((b * 7 + 3) % task.items.length)); h += `<ol class="ing-seq" id="ing-seq" aria-label="Tu orden"></ol><div class="ing-opts">${idx.map((i) => `<button type="button" class="ing-opt" data-ord="${i}">${task.items[i]}</button>`).join('')}</div>`; }
    if (task.type === 'lines') h += `<ol class="ing-code" aria-label="Código: toca la línea">${task.code.map((ln, i) => `<li><button type="button" data-ln="${i}"><span class="ing-ln">${i + 1}</span><code>${esc(ln) || '&nbsp;'}</code></button></li>`).join('')}</ol>`;
    if (task.controls) h += `<div class="ing-ctrls">${task.controls.map((c) => c.options
      ? `<label class="ing-ctrl"><span>${c.label}</span><select data-c="${c.key}">${c.options.map((o) => `<option value="${o}" ${o === st[c.key] ? 'selected' : ''}>${c.fmt ? c.fmt(o) : o}</option>`).join('')}</select></label>`
      : `<label class="ing-ctrl"><span>${c.label} <b data-cv="${c.key}">${c.fmt ? c.fmt(st[c.key]) : st[c.key]}</b>${c.unit ? ' ' + c.unit : ''}</span><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${st[c.key]}" data-c="${c.key}"></label>`).join('')}</div>`;
    if (task.live) h += `<div class="ing-live" id="ing-live"></div>`;
    if (task.fields) h += `<div class="ing-fields">${task.fields.map((f, i) => `<label class="ing-field"><span>${f.label}</span><span class="ing-in"><input type="text" inputmode="${f.text ? 'text' : 'decimal'}" autocomplete="off" spellcheck="false" data-f="${i}" placeholder="${esc(f.ph || '')}">${f.unit ? `<em>${f.unit}</em>` : ''}</span></label>`).join('')}</div>`;
    ui.work.innerHTML = h;
    updateLive();
    const first = ui.work.querySelector('input[data-f]'); if (first && window.matchMedia('(pointer:fine)').matches) first.focus({ preventScroll: true });
  }
  function updateLive() { const el = $('ing-live'); if (el && task.live) el.innerHTML = task.live(st); }
  ui.work.addEventListener('input', (e) => {
    const c = e.target.closest('[data-c]'); if (!c) return;
    const def = task.controls.find((k) => k.key === c.dataset.c); const v = def.options ? (isNaN(+c.value) ? c.value : +c.value) : +c.value;
    st[def.key] = v; st.run = 0; st.result = null;
    const b = ui.work.querySelector(`[data-cv="${def.key}"]`); if (b) b.textContent = def.fmt ? def.fmt(v) : v;
    updateLive();
  });
  ui.work.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input[data-f]')) { e.preventDefault(); check(); } });
  ui.work.addEventListener('click', (e) => {
    if (done) return;
    const o = e.target.closest('[data-o]');
    if (o) { const k = +o.dataset.o; if (k === task.answer) { o.classList.add('is-ok'); pass(); } else { o.disabled = true; o.classList.add('is-bad'); mistake(task.why && task.why[k] ? task.why[k] : 'Esa no es. Revisa el planteamiento.'); } return; }
    const od = e.target.closest('[data-ord]');
    if (od) { const k = +od.dataset.ord; if (k === st.ord.length) { st.ord.push(k); od.disabled = true; od.classList.add('is-ok'); sfx('click'); const q = $('ing-seq'); if (q) q.innerHTML = st.ord.map((i) => `<li>${task.items[i]}</li>`).join(''); if (st.ord.length === task.items.length) pass(); } else { od.classList.add('is-bad'); setTimeout(() => od.classList.remove('is-bad'), 600); mistake(task.why && task.why[k] ? task.why[k] : 'Ese paso todavía no va. ¿Qué tiene que pasar antes?'); } return; }
    const ln = e.target.closest('[data-ln]');
    if (ln) { const k = +ln.dataset.ln; const ok = Array.isArray(task.answer) ? task.answer.includes(k) : k === task.answer; if (ok) { ln.classList.add('is-ok'); pass(); } else { ln.classList.add('is-bad'); mistake(task.why && task.why[k] ? task.why[k] : `La línea ${k + 1} es correcta. Busca otra.`); } }
  });
  ui.check.addEventListener('click', check);
  function check() {
    if (done) return;
    const vals = [...ui.work.querySelectorAll('input[data-f]')].map((i) => i.value);
    if (task.fields && vals.some((v) => !String(v).trim())) { feedback('Completa todos los campos.', 'info'); return; }
    let r;
    try {
      if (task.check) r = task.check(st, vals);
      else r = { ok: task.fields.every((f, i) => near(num(vals[i]), f.answer, f.tol == null ? 0.02 : f.tol)) };
    } catch (err) { feedback(esc(err.message || 'Revisa lo que escribiste.'), 'info'); return; }
    if (r && r.wait) { feedback(r.wait, 'info'); return; }
    if (task.run) { st.run = performance.now(); st.result = r; ui.check.disabled = true; setTimeout(() => { ui.check.disabled = false; r.ok ? pass(r.msg) : mistake(r.msg || 'Todavía no. Ajusta y vuelve a probar.'); }, task.run); return; }
    if (r.ok) pass(r.msg); else mistake(r.msg || task.wrong || 'Todavía no. Revisa tus cálculos (unidades y signos).');
  }
  function pass(msg) {
    done = true; sfx('ok');
    feedback('<b>¡Correcto!</b> ' + (msg || task.explain || ''), 'ok');
    ui.check.hidden = true;
    const l = levels[lv];
    const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn btn-yellow ing-next';
    nx.textContent = ti + 1 < l.tasks.length ? (cfg.nextTask || 'Siguiente ejercicio') : (cfg.endLevel || 'Terminar práctica');
    nx.addEventListener('click', () => { if (ti + 1 < l.tasks.length) { ti++; showTask(); } else finish(); });
    ui.fb.appendChild(nx); nx.focus({ preventScroll: true });
  }
  function finish() {
    const s = errors === 0 ? 3 : errors <= 2 ? 2 : 1, secs = Math.round((performance.now() - t0) / 1000);
    saved.stars[lv] = Math.max(saved.stars[lv] || 0, s); save(); renderLevels(); sfx('win');
    const last = lv === TOTAL - 1;
    ui.overlay.innerHTML = `<div class="ing-ov-card" role="dialog" aria-label="${cfg.levelWord || 'Práctica'} terminada"><p class="ing-ov-k">${cfg.levelWord || 'Práctica'} ${lv + 1} terminada</p><p class="ing-ov-stars" aria-label="${s} de 3 estrellas">${'★'.repeat(s)}<span>${'★'.repeat(3 - s)}</span></p><p>Tiempo: ${Math.floor(secs / 60)} min ${secs % 60} s · ${errors ? errors + (errors === 1 ? ' error' : ' errores') : 'sin errores'}.</p><div class="ing-ov-btns">${last ? `<a class="btn btn-yellow" href="#fin">${cfg.finText || 'Ver mi constancia'}</a>` : `<button type="button" class="btn btn-yellow" data-ov="next">${cfg.nextLevel || 'Siguiente práctica'}</button>`}<button type="button" class="btn btn-outline-light" data-ov="again">Repetir</button></div></div>`;
    ui.overlay.hidden = false;
    if (last && ui.fin) ui.fin.hidden = false;
  }
  ui.overlay.addEventListener('click', (e) => { const b = e.target.closest('[data-ov]'); if (!b) return; start(b.dataset.ov === 'next' ? Math.min(TOTAL - 1, lv + 1) : lv); });

  // escena
  const ctx = ui.canvas.getContext('2d');
  let W = 0, H = 0;
  function resize() {
    const r = ui.canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(300, r.width); H = Math.max(240, r.height);
    ui.canvas.width = Math.round(W * dpr); ui.canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize); resize();
  ui.canvas.addEventListener('pointerdown', (e) => {
    if (!task || !task.onPointer || done) return;
    const r = ui.canvas.getBoundingClientRect();
    task.onPointer(e.clientX - r.left, e.clientY - r.top, st, { bad: mistake, ok: pass, info: (t) => feedback(t, 'info'), live: updateLive, W, H });
  });
  function frame(now) {
    if (W < 10) resize();
    ctx.save(); blueprint(ctx, W, H);
    if (task && task.scene) { try { task.scene(ctx, W, H, st, now); } catch (e) { console.warn(e); } }
    else if (task && task.code) { const n = task.code.length, fs = Math.max(13, Math.min(20, (W - 120) / Math.max(...task.code.map((l) => l.length)) / 0.62)), y0 = H / 2 - n * fs * 0.8; label(ctx, cfg.idle || 'Laboratorio', 24, 28, { color: C.cyan, bold: true, size: 13 }); task.code.forEach((ln, i) => { label(ctx, String(i + 1), 44, y0 + i * fs * 1.6, { align: 'right', mono: true, size: fs * 0.8, color: '#4A6378' }); label(ctx, ln, 60, y0 + i * fs * 1.6, { mono: true, size: fs, color: C.line }); }); }
    else if (task) { label(ctx, cfg.idle || 'Laboratorio', W / 2, H / 2, { align: 'center', color: C.muted, size: 18 }); }
    ctx.restore();
    const secs = Math.round((now - t0) / 1000); ui.timer.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  emit();
  start(maxOpen());
  const api = { start, get task() { return task; }, get state() { return st; }, get level() { return lv; }, get index() { return ti; }, check, stars: () => saved.stars, tap: (x, y) => { if (task && task.onPointer && !done) task.onPointer(x, y, st, { bad: mistake, ok: pass, info: (t) => feedback(t, 'info'), live: updateLive, W, H }); }, size: () => ({ W, H }), setField: (i, v) => { const el = ui.work.querySelector(`input[data-f="${i}"]`); if (el) el.value = v; }, setCtrl: (k, v) => { st[k] = v; st.run = 0; updateLive(); }, next: () => { const b = ui.fb.querySelector('.ing-next'); if (b) b.click(); } };
  window.IK_LAB = api;
  return api;
}
