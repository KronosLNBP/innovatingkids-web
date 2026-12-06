// Clase "Transmite tu Nintendo Switch" (Innovating Kids): hardware, OBS y YouTube, con seguridad.
import { createLab, label, C, arrow } from './ing-core.js';

// ---------- dibujos del estudio ----------
function room(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2E6383'); g.addColorStop(1, '#234E66'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < W; x += 60) ctx.fillRect(x, 0, 30, H * 0.72);
  const d = ctx.createLinearGradient(0, H * 0.72, 0, H); d.addColorStop(0, '#B07A47'); d.addColorStop(1, '#8A5A31'); ctx.fillStyle = d; ctx.fillRect(0, H * 0.72, W, H);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, H * 0.72, W, 6);
}
function rbox(ctx, x, y, w, h, r, fill, stroke) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); } }
function tv(ctx, x, y, w, h, on, live) {
  rbox(ctx, x, y, w, h, 10, '#0B141B', '#3B4A55'); ctx.fillStyle = '#3B4A55'; ctx.fillRect(x + w / 2 - 6, y + h, 12, 18); ctx.fillRect(x + w / 2 - 40, y + h + 16, 80, 6);
  if (on) { const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#5BC0EB'); g.addColorStop(1, '#9BE564'); ctx.fillStyle = g; ctx.fillRect(x + 8, y + 8, w - 16, h - 16); gameArt(ctx, x + 8, y + 8, w - 16, h - 16); }
  if (live) { rbox(ctx, x + 14, y + 14, 54, 20, 6, '#E94945'); label(ctx, '● EN VIVO', x + 41, y + 24, { align: 'center', size: 10, bold: true, color: '#fff' }); }
}
// juego genérico (paisaje con plataformas y un personaje original)
function gameArt(ctx, x, y, w, h) {
  const t = performance.now() / 1000;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#7CC25A'; ctx.fillRect(x, y + h * 0.75, w, h * 0.25);
  ctx.fillStyle = '#F7A845'; [[0.15, 0.55], [0.5, 0.45], [0.78, 0.6]].forEach(([a, b]) => ctx.fillRect(x + w * a, y + h * b, w * 0.16, h * 0.05));
  const px = x + w * (0.1 + ((t * 0.12) % 0.8)), py = y + h * 0.75 - h * 0.12 - Math.abs(Math.sin(t * 3)) * h * 0.12;
  ctx.fillStyle = '#E94945'; ctx.fillRect(px, py, h * 0.1, h * 0.12); ctx.fillStyle = '#fff'; ctx.fillRect(px + h * 0.06, py + h * 0.03, h * 0.025, h * 0.025);
  ctx.fillStyle = '#FFD23F'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + w * (0.2 + i * 0.2), y + h * 0.3 + Math.sin(t * 2 + i) * 4, h * 0.03, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function dock(ctx, x, y, s = 1) { // dock con consola
  rbox(ctx, x, y + 10 * s, 120 * s, 70 * s, 10 * s, '#1E2328', '#3B4A55');
  rbox(ctx, x - 40 * s, y - 6 * s, 200 * s, 34 * s, 8 * s, '#2A2F35', '#4A5560');
  rbox(ctx, x - 40 * s, y - 6 * s, 30 * s, 34 * s, 8 * s, '#3EBFE3'); rbox(ctx, x + 130 * s, y - 6 * s, 30 * s, 34 * s, 8 * s, '#E94945');
  label(ctx, 'consola + dock', x + 60 * s, y + 52 * s, { align: 'center', size: 12, color: '#CFD8DC' });
}
function capture(ctx, x, y, w = 150) { rbox(ctx, x, y, w, 56, 12, '#14181C', '#5E6B75'); ctx.fillStyle = '#3EBFE3'; ctx.fillRect(x + 12, y + 14, 8, 8); label(ctx, 'CAPTURADORA', x + w / 2, y + 20, { align: 'center', size: 12, bold: true, color: '#E6F0F8' }); }
function pc(ctx, x, y, w, h, content) { rbox(ctx, x, y, w, h, 10, '#0B141B', '#3B4A55'); ctx.fillStyle = '#3B4A55'; ctx.fillRect(x + w / 2 - 6, y + h, 12, 16); ctx.fillRect(x + w / 2 - 36, y + h + 14, 72, 6); if (content) content(x + 8, y + 8, w - 16, h - 16); else { ctx.fillStyle = '#1B2A36'; ctx.fillRect(x + 8, y + 8, w - 16, h - 16); label(ctx, 'computadora', x + w / 2, y + h / 2, { align: 'center', size: 12, color: C.muted }); } }
function mic(ctx, x, y) { ctx.fillStyle = '#3B4A55'; ctx.fillRect(x - 3, y, 6, 40); ctx.fillRect(x - 22, y + 38, 44, 6); rbox(ctx, x - 14, y - 40, 28, 46, 14, '#2A2F35', '#8796A0'); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#56656F'; ctx.fillRect(x - 9, y - 32 + i * 8, 18, 2); } label(ctx, 'micrófono', x, y + 58, { align: 'center', size: 12, color: '#CFD8DC' }); }
function headset(ctx, x, y) { ctx.strokeStyle = '#E94945'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, 26, Math.PI, 0); ctx.stroke(); rbox(ctx, x - 34, y - 4, 16, 28, 7, '#E94945'); rbox(ctx, x + 18, y - 4, 16, 28, 7, '#E94945'); label(ctx, 'audífonos', x, y + 42, { align: 'center', size: 12, color: '#CFD8DC' }); }
function port(ctx, p, active, used) {
  ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fillStyle = used ? '#7ED37A' : active ? '#F2C508' : '#0B141B'; ctx.fill(); ctx.strokeStyle = active ? '#FFF3B0' : '#9FB3C1'; ctx.lineWidth = 2.5; ctx.stroke();
  label(ctx, p.label, p.x + (p.lx || 0), p.y + (p.ly || -20), { align: 'center', size: 11, bold: true, color: '#FFFFFF' });
}
function cable(ctx, a, b, color) { ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); const my = Math.max(a.y, b.y) + 50; ctx.bezierCurveTo(a.x, my, b.x, my, b.x, b.y); ctx.stroke(); }

// mini OBS
function obs(ctx, x, y, w, h, st) {
  ctx.fillStyle = '#1E1F25'; ctx.fillRect(x, y, w, h);
  const pw = w * 0.62, ph = pw * 9 / 16;
  ctx.fillStyle = '#000'; ctx.fillRect(x + 6, y + 6, pw, ph);
  const n = st.obsStep || 0, layersOk = st.layersOk !== false;
  if (n >= 2) { ctx.fillStyle = '#5BC0EB'; ctx.fillRect(x + 6, y + 6, pw, ph); gameArt(ctx, x + 6, y + 6, pw, ph); }
  if (n >= 4 && layersOk) { rbox(ctx, x + 12, y + ph - 22, 110, 20, 5, 'rgba(37,78,100,.9)'); label(ctx, 'Canal: PixelPlay', x + 67, y + ph - 12, { align: 'center', size: 10, bold: true, color: '#F2C508' }); }
  const lx = x + pw + 14, lw = w - pw - 20;
  label(ctx, 'Escenas', lx, y + 14, { size: 11, bold: true, color: '#9FB3C1' });
  if (n >= 1) { rbox(ctx, lx, y + 24, lw, 20, 4, '#2C3E50'); label(ctx, 'Jugando', lx + 8, y + 34, { size: 11, color: '#fff' }); }
  label(ctx, 'Fuentes', lx, y + 60, { size: 11, bold: true, color: '#9FB3C1' });
  const src = [];
  if (n >= 4) src.push(layersOk ? 'T  Texto (canal)' : '🎮 Capturadora');
  if (n >= 3) src.push('🎤 Micrófono');
  if (n >= 2) src.push(n >= 4 && !layersOk ? 'T  Texto (canal)' : '🎮 Capturadora');
  src.forEach((s, i) => { rbox(ctx, lx, y + 70 + i * 24, lw, 20, 4, '#2C3E50'); label(ctx, s, lx + 8, y + 80 + i * 24, { size: 11, color: '#fff' }); });
  const my = y + ph + 16;
  label(ctx, 'Mezclador de audio', x + 8, my, { size: 11, bold: true, color: '#9FB3C1' });
  const t = performance.now() / 300;
  [['Capturadora (juego)', n >= 2], ['Micrófono', n >= 3]].forEach(([nm, on], i) => { label(ctx, nm, x + 8, my + 20 + i * 22, { size: 10, color: on ? '#fff' : '#56656F' }); ctx.fillStyle = '#333'; ctx.fillRect(x + 130, my + 14 + i * 22, pw - 130, 10); if (on && n >= 5) { const lv = 0.4 + 0.3 * Math.abs(Math.sin(t + i * 2)); ctx.fillStyle = '#7ED37A'; ctx.fillRect(x + 130, my + 14 + i * 22, (pw - 130) * lv, 10); } });
}

// ---------- conexión de cables ----------
const NEED = [['dock.out', 'cap.in'], ['cap.out', 'tv.in'], ['cap.usb', 'pc.usb'], ['mic.usb', 'pc.usb2']];
function layout(W, H) {
  const P = {
    'tv.in': { x: W * 0.2, y: H * 0.42, label: 'HDMI de la tele', ly: 22 },
    'dock.out': { x: W * 0.17, y: H * 0.85, label: 'HDMI OUT (dock)', ly: 24 },
    'cap.in': { x: W * 0.43, y: H * 0.58 + 40, label: 'HDMI IN', ly: 26 },
    'cap.out': { x: W * 0.53, y: H * 0.58 + 40, label: 'HDMI OUT', ly: 26 },
    'cap.usb': { x: W * 0.63, y: H * 0.58 + 40, label: 'USB', ly: 26 },
    'pc.usb': { x: W * 0.74, y: H * 0.5, label: 'USB 1', ly: -22 },
    'pc.usb2': { x: W * 0.86, y: H * 0.5, label: 'USB 2', ly: -22 },
    'mic.usb': { x: W * 0.9, y: H * 0.86, label: 'USB mic', ly: 24 },
  };
  Object.keys(P).forEach((k) => { P[k].id = k; });
  return P;
}
const norm = (a, b) => [a, b].sort().join('|');
const want = (a, b) => { const k = norm(a, b); if (NEED.some(([x, y]) => norm(x, y) === k)) return 'ok'; if (norm('cap.usb', 'pc.usb2') === k || norm('mic.usb', 'pc.usb') === k) return 'ok'; return null; };
function whyBad(a, b) {
  const k = norm(a, b);
  if (k === norm('dock.out', 'tv.in')) return 'Así puedes jugar en la tele, pero la capturadora no recibe la imagen y no podrías transmitir. El HDMI del dock va a la capturadora.';
  if (k === norm('dock.out', 'cap.out')) return 'HDMI OUT es una salida. El cable que viene del dock entra por el HDMI IN de la capturadora.';
  if (k === norm('cap.in', 'tv.in')) return 'La tele recibe la imagen por la salida (HDMI OUT) de la capturadora, no por la entrada.';
  if (a.startsWith('pc') && b.startsWith('pc')) return 'No se conecta la computadora con ella misma.';
  if (k.includes('mic.usb') && !k.includes('pc')) return 'El micrófono USB se conecta a la computadora.';
  if (k.includes('cap.usb') && !k.includes('pc')) return 'El USB de la capturadora va a la computadora: por ahí llega la imagen al programa OBS.';
  return 'Esos dos puertos no se conectan entre sí. Sigue el camino de la imagen: consola → capturadora → computadora.';
}
function connectScene(ctx, W, H, st) {
  room(ctx, W, H);
  const P = layout(W, H); st.ports = P;
  tv(ctx, W * 0.06, H * 0.08, W * 0.28, H * 0.3, st.cables.some((c) => c.k === norm('cap.out', 'tv.in')));
  dock(ctx, W * 0.1, H * 0.7, Math.min(1, W / 900));
  capture(ctx, W * 0.39, H * 0.58, W * 0.28);
  pc(ctx, W * 0.68, H * 0.12, W * 0.26, H * 0.3, st.cables.some((c) => c.k === norm('cap.usb', 'pc.usb') || c.k === norm('cap.usb', 'pc.usb2')) ? (x, y, w, h) => { ctx.fillStyle = '#5BC0EB'; ctx.fillRect(x, y, w, h); gameArt(ctx, x, y, w, h); label(ctx, 'OBS', x + 6, y + 10, { size: 10, bold: true, color: '#fff' }); } : null);
  mic(ctx, W * 0.9, H * 0.66);
  const colors = ['#F2C508', '#E94945', '#3EBFE3', '#9089C1'];
  st.cables.forEach((c, i) => cable(ctx, P[c.a], P[c.b], colors[i % 4]));
  const used = new Set(st.cables.flatMap((c) => [c.a, c.b]));
  Object.values(P).forEach((p) => port(ctx, p, st.sel === p.id, used.has(p.id)));
  label(ctx, `Cables conectados: ${st.cables.length} / 4`, 16, 20, { bold: true, color: '#FFFFFF' });
}

const LEVELS = [
  {
    title: '¿Qué es transmitir en vivo?', minutes: 6,
    intro: '¡Hola! Soy Pixel. Hoy vas a aprender a armar un estudio de streaming para mostrar tus partidas de Nintendo Switch en YouTube. Lo primero: las reglas para hacerlo seguro.',
    tasks: [
      { type: 'choice', prompt: 'Desde julio de 2025, ¿desde qué edad YouTube permite transmitir en vivo sin un adulto?', options: ['Desde los 10 años', 'Desde los 13 años', 'Desde los 16 años', 'Cualquier edad'], answer: 2, why: { 0: 'Para tener canal propio se necesita tener al menos 13 años, y para transmitir, más.', 1: 'Antes era así, pero YouTube lo subió a 16.', 3: 'No: hay reglas de edad para proteger a los niños.' }, explain: 'YouTube pide 16 años. De 13 a 15 solo puedes salir en una transmisión si un adulto está presente y se ve. Por eso en esta clase todo se hace <b>con un adulto y en su canal</b>.', scene: (ctx, W, H) => { room(ctx, W, H); tv(ctx, W * 0.25, H * 0.12, W * 0.5, H * 0.5, true, true); } },
      { type: 'choice', prompt: '¿Cuál de estos datos <b>sí</b> puedes mostrar en tu transmisión?', options: ['El nombre de tu escuela', 'Tu dirección o la vista desde tu ventana', 'El nombre de tu canal (un apodo)', 'Tu número de teléfono'], answer: 2, why: { 0: 'Con el nombre de tu escuela alguien podría encontrarte. Nunca lo digas en vivo.', 1: 'Nunca muestres dónde vives, ni con una foto de la calle.', 3: 'Tu teléfono es privado.' }, explain: 'Usa un apodo, no tu nombre completo, y nunca compartas escuela, dirección ni teléfono.' },
      { type: 'choice', prompt: 'Nintendo permite transmitir sus juegos en plataformas como YouTube si…', options: ['Solo pones el juego sin hablar, para que se vea limpio', 'Aportas algo tuyo: comentas, explicas o le pones creatividad', 'Copias el video de otra persona', 'Lo transmites antes de que el juego salga a la venta'], answer: 1, why: { 0: 'Las reglas de Nintendo piden aportar comentarios o creatividad; solo pasar el juego no cuenta.', 2: 'Copiar el video de otra persona no está permitido.', 3: 'Mostrar juegos antes de su lanzamiento rompe las reglas.' }, explain: 'Las guías de contenido de Nintendo piden "aporte creativo": tu voz, tus trucos, tu explicación.' },
      { type: 'choice', prompt: 'La <b>clave de transmisión</b> de YouTube es como…', options: ['Un nombre que puedes compartir con tus amigos', 'Una contraseña: quien la tenga puede transmitir en tu canal', 'El título del video', 'Un código que se pone en la descripción'], answer: 1, why: { 0: 'Si la compartes, otra persona podría transmitir en tu canal.', 2: 'El título es público; la clave es secreta.', 3: 'Nunca la publiques.' }, explain: 'Trátala como una contraseña: no la enseñes en pantalla ni la mandes por mensaje. Si se filtra, el adulto puede generar una nueva en YouTube Studio.' },
    ],
  },
  {
    title: 'Conoce el equipo', minutes: 7,
    intro: 'Un estudio de streaming tiene hardware (cosas que se tocan) y software (programas). Vamos con el hardware.',
    tasks: [
      { type: 'choice', prompt: '¿Para qué sirve la <b>capturadora</b> (tarjeta de captura)?', options: ['Para cargar el control', 'Recibe la imagen HDMI de la consola y la manda a la computadora por USB, para que OBS la pueda usar', 'Para tener más internet', 'Para guardar partidas'], answer: 1, why: { 0: 'Eso lo hace el dock o el cable de carga.', 2: 'La capturadora no da internet.', 3: 'Las partidas se guardan en la consola.' }, explain: 'La consola no puede mandar video a la computadora directamente: la capturadora traduce la señal HDMI a USB.', scene: (ctx, W, H) => { room(ctx, W, H); capture(ctx, W / 2 - 75, H * 0.45); arrow(ctx, W * 0.15, H * 0.5, W / 2 - 85, H * 0.5, C.yellow, 4); label(ctx, 'HDMI (imagen y sonido)', W * 0.25, H * 0.42, { align: 'center', bold: true, color: '#fff', size: 13 }); arrow(ctx, W / 2 + 85, H * 0.5, W * 0.85, H * 0.5, C.cyan, 4); label(ctx, 'USB a la computadora', W * 0.75, H * 0.42, { align: 'center', bold: true, color: '#fff', size: 13 }); } },
      { type: 'choice', prompt: '¿Cuál consola <b>no</b> puede transmitirse con capturadora?', options: ['Nintendo Switch (en su dock)', 'Nintendo Switch OLED (en su dock)', 'Nintendo Switch Lite', 'Nintendo Switch 2 (en su dock)'], answer: 2, why: { 0: 'En su dock sí manda imagen por HDMI.', 1: 'En su dock sí manda imagen por HDMI.', 3: 'Su dock tiene salida HDMI.' }, explain: 'La Switch Lite no tiene salida de video: solo se juega en su pantalla.' },
      { type: 'choice', prompt: 'Para que la consola mande la imagen por HDMI, debe estar…', options: ['En modo portátil, en tus manos', 'Colocada en su dock y el dock conectado a la corriente', 'Apagada', 'Conectada al micrófono'], answer: 1, why: { 0: 'En modo portátil la imagen solo sale en la pantalla de la consola.', 2: 'Apagada no hay imagen.', 3: 'El micrófono va a la computadora.' }, explain: 'El dock es el que tiene el puerto HDMI OUT. Usa el cargador original del dock.', scene: (ctx, W, H) => { room(ctx, W, H); dock(ctx, W / 2 - 60, H * 0.5, 1.2); } },
      { type: 'choice', prompt: '¿Por qué conviene usar <b>audífonos</b> mientras transmites con micrófono?', options: ['Porque se ven bonitos', 'Para que el micrófono no capte el sonido de las bocinas y no haya eco', 'Porque OBS no funciona sin audífonos', 'Para tener más internet'], answer: 1, why: { 0: '¡Sí se ven bien! Pero la razón técnica es otra.', 2: 'OBS funciona sin audífonos.', 3: 'No afectan al internet.' }, explain: 'Si el sonido sale por bocinas, el micrófono lo vuelve a grabar y se escucha eco o doble.', scene: (ctx, W, H) => { room(ctx, W, H); mic(ctx, W * 0.35, H * 0.55); headset(ctx, W * 0.65, H * 0.5); } },
    ],
  },
  {
    title: 'Conecta los cables', minutes: 8,
    intro: 'Ahora conecta todo. Toca un puerto y luego el puerto donde va el otro extremo del cable. Sigue el camino de la imagen: consola → capturadora → computadora (y a la tele para jugar sin retraso).',
    tasks: [
      {
        type: 'interactive', noCheck: true, note: 'Toca un puerto (círculo) y luego el puerto de destino.',
        prompt: 'Conecta los <b>4 cables</b>: el HDMI del dock, la tele, la capturadora a la computadora y el micrófono.',
        init: (st) => { st.cables = []; st.sel = null; },
        live: (st) => { const P = st.ports || {}; const n = (k) => (P[k] ? P[k].label : k); return st.cables.length ? st.cables.map((c) => `✓ ${n(c.a)} ↔ ${n(c.b)}`).join('<br>') : 'Aún no hay cables.'; },
        hint: 'HDMI OUT del dock → HDMI IN de la capturadora. HDMI OUT de la capturadora → tele. USB de la capturadora → computadora. Micrófono → el otro USB.',
        scene: connectScene,
        onPointer(x, y, st, h) {
          const P = st.ports || layout(h.W, h.H); const hit = Object.values(P).find((p) => Math.hypot(p.x - x, p.y - y) < 22);
          if (!hit) return;
          const used = new Set(st.cables.flatMap((c) => [c.a, c.b]));
          if (used.has(hit.id)) { h.info('Ese puerto ya tiene cable.'); return; }
          if (!st.sel) { st.sel = hit.id; h.info(`Elegiste <b>${hit.label}</b>. Ahora toca dónde va el otro extremo.`); return; }
          if (st.sel === hit.id) { st.sel = null; return; }
          const a = st.sel, b = hit.id; st.sel = null;
          if (want(a, b)) { st.cables.push({ a, b, k: norm(a, b) }); h.live(); if (st.cables.length === 4) h.ok('¡Estudio conectado! La imagen va de la consola a la capturadora; de ahí sale a la tele (para jugar sin retraso) y por USB a la computadora.'); else h.info('¡Bien conectado! Sigue con el siguiente cable.'); }
          else h.bad(whyBad(a, b));
        },
      },
      { type: 'choice', prompt: '¿Para qué conectamos la tele a la salida <b>HDMI OUT</b> de la capturadora?', options: ['Para que la tele grabe la partida', 'Para jugar viendo la tele sin retraso, mientras la computadora recibe una copia de la imagen', 'Porque la computadora no tiene pantalla', 'No sirve para nada'], answer: 1, why: { 0: 'La tele no graba; solo muestra.', 2: 'La computadora sí tiene pantalla, pero lo que se ve en OBS llega con un poco de retraso.', 3: 'Sí sirve: es para jugar cómodo.' }, explain: 'A esto se le llama "passthrough": la capturadora deja pasar la imagen a la tele al instante.', scene: (ctx, W, H) => { room(ctx, W, H); tv(ctx, W * 0.08, H * 0.1, W * 0.36, H * 0.4, true); capture(ctx, W * 0.5, H * 0.6); pc(ctx, W * 0.6, H * 0.1, W * 0.32, H * 0.36, (x, y, w, h) => { ctx.fillStyle = '#5BC0EB'; ctx.fillRect(x, y, w, h); gameArt(ctx, x, y, w, h); }); } },
    ],
  },
  {
    title: 'OBS: escenas y fuentes', minutes: 8,
    intro: 'OBS Studio es un programa gratuito para transmitir. Una ESCENA es como una pantalla armada; las FUENTES son lo que pones dentro: el juego, tu micrófono, textos e imágenes.',
    tasks: [
      { type: 'choice', prompt: 'En OBS, ¿qué fuente agregas para ver la imagen de la capturadora?', options: ['Captura de pantalla', 'Dispositivo de captura de video', 'Navegador', 'Imagen'], answer: 1, why: { 0: 'Esa captura el escritorio de la computadora, no la consola.', 2: 'Navegador muestra una página web.', 3: 'Imagen es para fotos o logos.' }, explain: 'En "Dispositivo de captura de video" eliges tu capturadora en la lista. (En Mac también se agrega "Captura de entrada de audio" con la capturadora para el sonido del juego.)', init: (st) => { st.obsStep = 1; }, scene: (ctx, W, H, st) => { room(ctx, W, H); pc(ctx, W * 0.08, H * 0.06, W * 0.84, H * 0.8, (x, y, w, h) => obs(ctx, x, y, w, h, st)); } },
      {
        type: 'order', prompt: 'Arma tu escena en el orden correcto. Toca los pasos uno por uno:',
        items: ['Crear la escena "Jugando"', 'Agregar "Dispositivo de captura de video" y elegir la capturadora', 'Agregar "Captura de entrada de audio" con tu micrófono', 'Agregar un Texto con el nombre del canal (un apodo)', 'Revisar el mezclador: que se mueva la barra del juego y la del micrófono'],
        why: { 1: 'Primero necesitas una escena para poner fuentes dentro.', 2: 'Antes del micrófono, agrega la imagen del juego: es lo principal.', 3: 'Primero las fuentes de video y audio; el texto va al final.', 4: 'Revisa el audio cuando ya agregaste todas las fuentes.' },
        explain: '¡Escena lista! Así se ve en OBS.',
        init: (st) => { st.ord = []; },
        scene: (ctx, W, H, st) => { st.obsStep = (st.ord || []).length; room(ctx, W, H); pc(ctx, W * 0.08, H * 0.06, W * 0.84, H * 0.8, (x, y, w, h) => obs(ctx, x, y, w, h, st)); },
      },
      { type: 'choice', prompt: 'Agregaste el texto, pero no se ve. En la lista de Fuentes está <b>debajo</b> de la capturadora. ¿Qué pasa?', options: ['El texto está mal escrito', 'En OBS lo que está más arriba en la lista se ve encima. El texto quedó detrás del juego: hay que subirlo', 'OBS no muestra textos', 'Hay que reiniciar la computadora'], answer: 1, why: { 0: 'Aunque esté bien escrito, está tapado.', 2: 'Sí los muestra.', 3: 'No hace falta: solo hay que cambiar el orden.' }, explain: 'Las fuentes funcionan como capas: arrástralo arriba de la capturadora (o usa las flechas).', init: (st) => { st.obsStep = 5; st.layersOk = false; }, scene: (ctx, W, H, st) => { room(ctx, W, H); pc(ctx, W * 0.08, H * 0.06, W * 0.84, H * 0.8, (x, y, w, h) => obs(ctx, x, y, w, h, st)); } },
    ],
  },
  {
    title: 'Calidad y conexión', minutes: 7,
    intro: 'El BITRATE es cuántos datos por segundo mandas a YouTube. Más bitrate = mejor imagen, pero necesitas más velocidad de subida de internet.',
    tasks: [
      { type: 'choice', prompt: 'Si tu internet sube <b>8 Mbps</b> y pones el bitrate en 12 000 kbps (12 Mbps), ¿qué pasa?', options: ['Se ve increíble', 'La transmisión se traba y pierde cuadros: estás mandando más datos de los que tu internet puede subir', 'YouTube lo acelera solo', 'No pasa nada'], answer: 1, why: { 0: 'Si no alcanza el internet, se ve peor: se traba.', 2: 'YouTube no puede acelerar tu internet.', 3: 'Sí pasa: OBS marcará cuadros perdidos.' }, explain: 'Deja aire: usa como máximo unas 3/4 partes de tu velocidad de subida. Un cable de red ayuda más que el wifi.' },
      {
        type: 'interactive', button: 'Probar transmisión', run: 1400,
        prompt: 'Tu internet sube <b>8 Mbps</b>. Configura OBS para transmitir en <b>1080p a 30 cuadros por segundo</b>, con un bitrate dentro de lo que recomienda YouTube para esa calidad y sin pasar de 6 000 kbps (3/4 de tu subida).',
        controls: [{ key: 'res', label: 'Resolución', options: ['1280x720', '1920x1080', '3840x2160'], value: '1280x720' }, { key: 'fps', label: 'Cuadros por segundo (FPS)', options: [30, 60], value: 60 }, { key: 'br', label: 'Bitrate', min: 1000, max: 15000, step: 500, value: 2000, unit: 'kbps' }],
        live: (st) => { const use = st.br / 8000 * 100; return `Uso de tu internet: <span class="${use <= 75 ? 'ok' : 'bad'}">${Math.round(use)}%</span>`; },
        check: (st) => { if (st.res !== '1920x1080' || st.fps !== 30) return { ok: false, msg: 'Elige 1920x1080 (1080p) y 30 FPS.' }; if (st.br > 6000) return { ok: false, msg: `Con ${st.br} kbps usarías ${Math.round(st.br / 80)}% de tu internet: se trabaría. Bájalo.` }; if (st.br < 3000) return { ok: false, msg: 'Muy poco bitrate para 1080p: se vería borroso. YouTube recomienda al menos 3 000 kbps.' }; return { ok: true, msg: `${st.br} kbps a 1080p30: imagen nítida y conexión estable. En OBS: Ajustes → Salida → Bitrate de video.` }; },
        hint: 'Para 1080p a 30 FPS, YouTube recomienda entre 3 000 y 8 000 kbps; con 8 Mbps de subida no pases de 6 000.',
        scene(ctx, W, H, st) {
          room(ctx, W, H);
          const res = { '1280x720': 720, '1920x1080': 1080, '3840x2160': 2160 }[st.res] || 720, need = res * (st.fps / 30) * 4.2, q = Math.max(0.15, Math.min(1, st.br / need)), use = st.br / 8000, lag = use > 0.75;
          const x = W * 0.08, y = H * 0.08, w = W * 0.55, h = w * 9 / 16; ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
          const px = Math.max(1, Math.round(26 * (1 - q))), off = document.createElement('canvas'); off.width = Math.max(8, Math.round(w / (px + 1))); off.height = Math.max(5, Math.round(h / (px + 1)));
          const o = off.getContext('2d'); o.fillStyle = '#5BC0EB'; o.fillRect(0, 0, off.width, off.height); gameArt(o, 0, 0, off.width, off.height);
          ctx.imageSmoothingEnabled = false; if (!(st.run && lag && Math.floor(performance.now() / 300) % 2)) ctx.drawImage(off, x, y, w, h); ctx.imageSmoothingEnabled = true;
          if (st.run) { rbox(ctx, x + 10, y + 10, 70, 20, 6, lag ? '#9A1F1F' : '#E94945'); label(ctx, lag ? '⚠ SE TRABA' : '● EN VIVO', x + 45, y + 20, { align: 'center', size: 10, bold: true, color: '#fff' }); }
          const mx = x + w + 30, mw = W - mx - 30; label(ctx, 'Subida de internet', mx, y + 10, { bold: true, color: '#fff', size: 13 }); rbox(ctx, mx, y + 26, mw, 24, 8, '#0B141B'); rbox(ctx, mx, y + 26, Math.min(1, use) * mw, 24, 8, lag ? '#E94945' : '#7ED37A'); ctx.fillStyle = '#F2C508'; ctx.fillRect(mx + mw * 0.75, y + 20, 3, 36); label(ctx, '75%', mx + mw * 0.75, y + 66, { align: 'center', size: 11, color: '#F2C508' });
          label(ctx, `Calidad: ${q > 0.8 ? 'nítida' : q > 0.5 ? 'regular' : 'borrosa'}`, mx, y + 100, { bold: true, color: q > 0.8 ? '#7ED37A' : q > 0.5 ? '#F2C508' : '#FF8A86', size: 14 });
        },
      },
      { type: 'choice', prompt: 'En pleno en vivo, OBS dice que estás perdiendo cuadros por la red. ¿Qué es lo mejor que puedes hacer?', options: ['Subir el bitrate al máximo', 'Bajar el bitrate o la resolución (por ejemplo a 720p) y, si se puede, usar cable de red en vez de wifi', 'Cerrar el juego', 'Gritar más fuerte al micrófono'], answer: 1, why: { 0: 'Subirlo empeora el problema.', 2: 'El juego no es el problema: es la conexión.', 3: '😄 Eso no ayuda a la red.' }, explain: 'Menos datos por segundo = conexión más estable. 720p a 30 FPS también se ve bien.' },
    ],
  },
  {
    title: 'YouTube y ¡al aire!', minutes: 9,
    intro: 'Último paso: conectar OBS con YouTube. Recuerda: lo hace un adulto en su canal, contigo.',
    tasks: [
      {
        type: 'order', prompt: 'Ordena los pasos para salir en vivo por primera vez:',
        items: ['Un adulto verifica su canal de YouTube con su teléfono (activar el en vivo puede tardar hasta 24 horas)', 'En YouTube Studio: Crear → Transmitir en vivo', 'Copiar la clave de transmisión (¡secreta!)', 'En OBS: Ajustes → Emisión → Servicio: YouTube → pegar la clave', 'Poner la transmisión como "No listada" para la primera prueba', 'Clic en "Iniciar transmisión" en OBS y revisar en YouTube que se vea y se escuche'],
        why: { 1: 'Primero el canal tiene que estar verificado y con el en vivo activado.', 2: 'La clave aparece en YouTube Studio, en la sección para transmitir.', 3: 'Primero copia la clave en YouTube.', 4: 'Primero conecta OBS con la clave.', 5: 'Antes de iniciar, revisa la privacidad: la primera prueba conviene "No listada".' },
        explain: '¡Así se sale en vivo! "No listada" significa que solo la ve quien tiene el enlace: ideal para probar.',
        init: (st) => { st.ord = []; },
      },
      { type: 'choice', prompt: 'Durante el en vivo alguien escribe en el chat: <i>"¿En qué escuela vas? ¿Vives cerca del centro?"</i>. ¿Qué haces?', options: ['Le respondes para ser amable', 'No respondes, avisas al adulto y él borra el mensaje o bloquea a esa persona', 'Le das una pista sin decirle exactamente', 'Lo invitas a jugar en tu casa'], answer: 1, why: { 0: 'Nunca compartas datos personales, aunque la persona parezca amable.', 2: 'Ni pistas: con pocos datos alguien puede encontrarte.', 3: 'Jamás invites a desconocidos de internet.' }, explain: 'El adulto puede usar las herramientas de moderación de YouTube: ocultar usuarios, filtrar palabras o desactivar el chat.' },
      {
        type: 'interactive', button: 'Iniciar transmisión', run: 1600,
        prompt: 'Lista de seguridad lista, adulto presente, clave secreta en OBS y transmisión "No listada". ¡Presiona <b>Iniciar transmisión</b>!',
        check: () => ({ ok: true, msg: '¡Estás al aire! 🎉 Comenta tus jugadas, explica tus trucos y diviértete. Al terminar, clic en "Detener transmisión".' }),
        hint: 'Solo presiona el botón.',
        scene(ctx, W, H, st) {
          room(ctx, W, H);
          tv(ctx, W * 0.06, H * 0.1, W * 0.4, H * 0.42, true, !!st.run);
          pc(ctx, W * 0.52, H * 0.08, W * 0.42, H * 0.46, (x, y, w, h) => { ctx.fillStyle = '#F9F9F9'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#E94945'; ctx.fillRect(x + 8, y + 8, 22, 16); label(ctx, 'YouTube Studio', x + 36, y + 16, { size: 11, bold: true, color: '#222' }); const vw = w * 0.62, vh = vw * 9 / 16; ctx.fillStyle = '#5BC0EB'; ctx.fillRect(x + 8, y + 32, vw, vh); if (st.run) gameArt(ctx, x + 8, y + 32, vw, vh); else label(ctx, 'Esperando señal…', x + 8 + vw / 2, y + 32 + vh / 2, { align: 'center', size: 11, color: '#fff' }); label(ctx, st.run ? 'Estado: Excelente ●' : 'Estado: sin datos', x + vw + 16, y + 44, { size: 10, bold: true, color: st.run ? '#2E9E4B' : '#888' }); label(ctx, 'Privacidad: No listada', x + vw + 16, y + 64, { size: 10, color: '#444' }); });
          mic(ctx, W * 0.6, H * 0.78); headset(ctx, W * 0.8, H * 0.8);
          if (st.run && performance.now() - st.run > 1400) { label(ctx, '¡EN VIVO! 🎮', W / 2, H * 0.62, { align: 'center', size: 26, bold: true, color: '#F2C508' }); }
        },
      },
    ],
  },
];

createLab({ juego: 'streaming-switch', levels: LEVELS, idle: 'Estudio de streaming', levelWord: 'Misión', taskWord: 'Reto', nextTask: 'Siguiente reto', endLevel: 'Terminar misión', nextLevel: 'Siguiente misión', finText: 'Ver mi certificado' });
