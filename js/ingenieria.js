// Página pública de Innovating Ingeniería: tarjetas de los cursos con su temario
import { CURSOS_ING } from './contenido-cursos.js?v=20261205c';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = {
  'ing-programacion': '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>',
  'ing-electronica': '<path d="M2 12h4l2-5 4 10 4-10 2 5h4"/>',
  'ing-fisica': '<path d="M3 20c4-14 14-14 18 0M12 6v4M8 14l-3 3"/><circle cx="12" cy="4" r="2"/>',
  'ing-calculo': '<path d="M3 20h18M4 20V4"/><path d="M5 17c4 0 5-10 9-10s4 6 6 6"/>',
};
const wa = (c) => 'Hola, quiero información del curso ' + c.nombre + ' de Innovating Ingeniería.';
document.getElementById('ing-cursos').innerHTML = CURSOS_ING.map((c) => `
  <article class="ing-card">
    <span class="ing-card-ico"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[c.id] || ''}</svg></span>
    <h3>${esc(c.nombre)}</h3>
    <p>${esc(c.descripcion)}</p>
    <p class="ing-meta">${c.modulos.length} módulos · laboratorio de 6 prácticas</p>
    <details class="ing-mods"><summary>Ver temario</summary><ol>${c.modulos.map((m) => `<li>${esc(m.titulo)}</li>`).join('')}</ol></details>
    <p><b>Proyecto final:</b> ${esc(c.proyecto)}</p>
    <a class="btn btn-teal js-wa" href="#" data-msg="${esc(wa(c))}">Quiero este curso</a>
  </article>`).join('');
// Los botones de WhatsApp creados aquí también deben abrir el chat
document.querySelectorAll('#ing-cursos .js-wa').forEach((a) => {
  const n = (window.IK_CONFIG && window.IK_CONFIG.whatsapp) || '';
  a.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(a.dataset.msg); a.target = '_blank'; a.rel = 'noopener';
});
