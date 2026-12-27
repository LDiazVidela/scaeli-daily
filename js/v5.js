// Scaeli Daily 2.49 · el sistema de diseño sobre la 2.46.1 (guía de Lorenzo del 26/12/2026).
// Lo que no se puede hacer solo con CSS: los modos pergamino y negro, los íconos pixel en los accesos, el botón de cerrar que no se
// va al bajar, las vibraciones y los tres festejos. app.js llama a retocar() después de pintar cada pantalla y cada hoja.
import { plugin } from "./nativo.js";
import * as PJ from "./personaje.js";

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let H = { get: () => ({}) };

/* ── 1 · los dos modos: pergamino (el principal) y negro (opción en Ajustes) ──
   La 2.46.1 guarda daily_theme = "light" | "dark". Ahora, sin elegir nada, es pergamino (data-theme="light"); con "dark", negro.
   data-modo="negro" es el que usan los tokens; data-theme lo siguen usando las reglas de la 2.46.1. */
export function modoAplicar() {
  const r = document.documentElement, negro = lsGet("daily_theme", "") === "dark";
  if (negro) { if (r.getAttribute("data-theme") === "light") r.removeAttribute("data-theme"); r.setAttribute("data-modo", "negro"); }
  else { r.setAttribute("data-theme", "light"); r.removeAttribute("data-modo"); }
  const m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", negro ? "#0B0B0D" : "#F4ECD8");
}
// si alguien (app.js, el botón de Ajustes) cambia data-theme, el modo de los tokens lo sigue
try {
  new MutationObserver(() => { const r = document.documentElement, claro = r.getAttribute("data-theme") === "light";
    if (claro && r.hasAttribute("data-modo")) r.removeAttribute("data-modo"); else if (!claro && r.getAttribute("data-modo") !== "negro") r.setAttribute("data-modo", "negro");
    const m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", claro ? "#F4ECD8" : "#0B0B0D"); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
} catch (e) {}

/* ── 2 · vibraciones: cada una significa siempre lo mismo y se pueden apagar en Ajustes ── */
const VIBRA = { suave: 10, exito: [14, 70, 22], error: [30, 50, 30, 50, 30], seleccion: 6 };
export const vibraOn = () => lsGet("daily_vibrar", "1") !== "0";
export const festejosOn = () => lsGet("daily_festejos", "1") !== "0";
export const sinMovimiento = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
export function vibrar(tipo) {
  if (!vibraOn()) return;
  try { const h = plugin("Haptics"); if (h) { if (tipo === "exito" || tipo === "error") h.notification({ type: tipo === "exito" ? "SUCCESS" : "ERROR" }); else if (tipo === "seleccion") h.selectionChanged(); else h.impact({ style: "LIGHT" }); return; } } catch (e) {}
  try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; if (navigator.vibrate) navigator.vibrate(VIBRA[tipo] || 10); } catch (e) {}   // 2.51: sin tocar la pantalla todavía (un festejo al abrir) no se vibra
}
export function vibrarSet(on) { lsSet("daily_vibrar", on ? "1" : "0"); if (on) vibrar("seleccion"); }
export function festejosSet(on) { lsSet("daily_festejos", on ? "1" : "0"); }

/* ── 3 · los festejos: chico (brillito), mediano (el personaje salta y dice algo), grande (pantalla propia) ── */
export function brillito(x, y) {
  if (!festejosOn() || sinMovimiento()) return;
  for (let i = 0; i < 8; i++) { const s = document.createElement("i"); s.className = "ds-brillo v5brillo"; const a = i / 8 * Math.PI * 2, r = 18 + (i % 2) * 8;
    s.style.left = x + "px"; s.style.top = y + "px"; s.style.setProperty("--dx", Math.round(Math.cos(a) * r) + "px"); s.style.setProperty("--dy", Math.round(Math.sin(a) * r) + "px");
    document.body.appendChild(s); setTimeout(() => s.remove(), 520); }
}
/* el retrato: la cabeza del personaje (32 × 32 del dibujo de 128), al doble y sin suavizar */
export function retratoCanvas(tam) {
  tam = tam || 64; const c = document.createElement("canvas"); c.width = c.height = tam; c.className = "v5retrato";
  try { const t = document.createElement("canvas"), g = H.get(), P = g.pj || g.profile || {};
    if (PJ.pintar(t, P, "south", 128)) { const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(t, 47, 2, 32, 32, 0, 0, tam, tam); } } catch (e) {}
  return c;
}
function retratos(raiz) { $$("[data-retrato]", raiz).forEach(s => { if (s.querySelector("canvas")) return; s.appendChild(retratoCanvas(+s.dataset.retrato || 64)); }); }
let medianoT = 0;
export function festejoMediano(titulo, texto) {
  if (!festejosOn()) { vibrar("exito"); return; }
  vibrar("exito"); $(".v5mediano")?.remove();
  const d = document.createElement("div"); d.className = "v5mediano ds-dialogo"; d.setAttribute("role", "status");
  const r = document.createElement("span"); r.className = "ds-retrato v5ret"; r.appendChild(retratoCanvas(64)); d.appendChild(r);
  const p = document.createElement("p"); p.innerHTML = "<b></b><span></span>"; p.querySelector("b").textContent = titulo; p.querySelector("span").textContent = texto || ""; d.appendChild(p);
  d.addEventListener("click", () => d.remove()); document.body.appendChild(d);
  if (!sinMovimiento()) r.classList.add("ds-salta");
  clearTimeout(medianoT); medianoT = setTimeout(() => { d.classList.add("v5sale"); setTimeout(() => d.remove(), 260); }, 3200);
}
/* el grande: subir de rango en Mi lucha. Se cierra con un toque, y respeta «reducir movimiento» */
export function festejoGrande({ img, titulo, texto, boton }) {
  vibrar("exito"); $("#v5festejo")?.remove();
  const f = document.createElement("div"); f.id = "v5festejo"; f.className = "ds-festejo"; f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-label", titulo);
  f.innerHTML = '<span class="ds-rayos" aria-hidden="true"></span><img class="ds-escudo" alt="" width="128" height="128"><h2 class="v5ft"></h2><p class="v5fp"></p><button class="ds-boton v5fb"></button><small class="v5fs">Tocá en cualquier lugar para seguir</small>';
  f.querySelector("img").src = img; f.querySelector("h2").textContent = titulo; f.querySelector("p").textContent = texto || ""; f.querySelector("button").textContent = boton || "Seguir";
  const cerrar = () => { f.classList.remove("ds-abierta"); setTimeout(() => f.remove(), 260); document.removeEventListener("keydown", esc); };
  const esc = e => { if (e.key === "Escape") cerrar(); };
  f.addEventListener("click", cerrar); document.addEventListener("keydown", esc); document.body.appendChild(f);
  requestAnimationFrame(() => f.classList.add("ds-abierta")); setTimeout(() => { try { f.querySelector("button").focus({ preventScroll: true }); } catch (e) {} }, 60);
}

/* ── 4 · íconos pixel en los accesos (PixelLab, 32 × 32, sin suavizar). Los íconos de línea quedan solo para volver, cerrar y las flechas ── */
const POR_SIMBOLO = { chat: "chat", heart: "intenciones", hour: "encuentros", flame: "desafio", star: "estrella", gear: "ajustes", group: "grupo", book: "evangelio",
  rosary: "rosario", sun: "manana", moon: "noche", pen: "editar", check: "tilde", bell: "avisos", candle: "novena", music: "musica", lock: "candado", plus: "agregar",
  dove: "paloma", church: "retiros", cross: "cruz", halo: "santo", key: "confesion", image: "fondo", out: "salir", user: "yo", today: "horas", gloria: "estrella", game: "estrella" };
const POR_TEXTO = [[/^mi grupo|^tu grupo|^grupo/i, "grupo"], [/^chat/i, "chat"], [/^encuentro/i, "encuentros"], [/^intenci/i, "intenciones"], [/^desaf/i, "desafio"],
  [/^constancia/i, "estrella"], [/^ajustes/i, "ajustes"], [/^tienda/i, "estrella"], [/evangelio/i, "evangelio"], [/rosario/i, "rosario"], [/examen/i, "examen"],
  [/ma[ñn]ana/i, "manana"], [/noche/i, "noche"], [/escribirle|tus palabras/i, "editar"], [/[áa]ngelus/i, "angelus"], [/santo/i, "santo"], [/mis oraciones/i, "oraciones"],
  [/biblioteca/i, "biblioteca"], [/biblia/i, "biblia"], [/novena/i, "novena"], [/confes/i, "confesion"], [/adoraci/i, "adoracion"], [/notas?\b/i, "notas"], [/horas/i, "horas"]];
const CAJAS = ".gi,.mrow .mc,.h4i,.eic,.tile .ic,.benef>svg.i";
const img = n => '<img class="px" src="assets/iconos/' + n + '.png" width="32" height="32" alt="" aria-hidden="true">';
function iconosPixel(raiz) {
  $$(CAJAS, raiz).forEach(c => {
    if (c.dataset.px) return; const s = c.matches("svg") ? c : c.querySelector("svg.i, svg"); if (!s) return;
    const u = s.querySelector("use"), id = u ? String(u.getAttribute("href") || u.getAttribute("xlink:href") || "").replace(/^#i-/, "") : "";
    const fila = c.closest("button,.row,.benef,.mrow,.tile"), t = fila ? (fila.querySelector("b") || {}).textContent || "" : "";
    const porT = (POR_TEXTO.find(x => x[0].test(t.trim())) || [])[1];
    const n = (id === "check" ? "tilde" : null) || porT || POR_SIMBOLO[id]; if (!n) return;
    if (c.matches("svg")) { const sp = document.createElement("span"); sp.className = "v5px"; sp.dataset.px = n; sp.innerHTML = img(n); c.replaceWith(sp); return; }
    c.dataset.px = n; c.classList.add("v5px"); s.outerHTML = img(n);
  });
}

/* ── 5 · letra: lo que viene con tamaño escrito a mano (style="font-size:14px") va al estilo más cercano de los ocho ── */
const ESCALA = [[12.9, ".706rem"], [15.9, ".882rem"], [18.4, "1rem"], [23.9, "1.176rem"], [30.9, "1.647rem"], [1e9, "2rem"]];
function letraEnLinea(raiz) {
  $$('[style*="font-size"]', raiz).forEach(e => { const v = e.style.fontSize; const m = /^([\d.]+)px$/.exec(v || ""); if (!m) return;
    const px = +m[1], r = (ESCALA.find(x => px <= x[0]) || ESCALA[5])[1]; e.style.fontSize = r; });
}

/* ── 6 · volver y cerrar siempre a mano: la cruz que estaba adentro del dibujo de arriba (se iba al bajar) queda fija en la hoja ── */
function cerrarFijo() {
  const sh = $("#sheet"), si = $("#sheetIn"); if (!sh || sh.hidden || !si) return;
  const x = $(".scroll .sbanner .iconbtn.x, .scroll .sbanner [data-a='cerrar']", si);
  const yaArriba = [...si.children].some(e => !e.classList.contains("scroll") && e.querySelector && e.querySelector('[data-a="cerrar"],[data-a="cerrarTodo"],[data-a="rosSalir"]'));
  if (x && !yaArriba) { x.classList.add("v5flota"); si.insertBefore(x, si.firstChild); }
  else if (x && yaArriba) x.remove();
}

/* ── 7 · Mi lucha: la barra se llena desde donde estaba ── */
const barras = {};
function barrasLucha(raiz) {
  $$(".v5lbar i[data-k]", raiz).forEach(i => { const k = i.dataset.k, a = +i.dataset.a, de = barras[k];
    barras[k] = a; if (de === undefined || de === a || sinMovimiento()) { i.style.width = a + "%"; return; }
    i.style.transition = "none"; i.style.width = de + "%"; void i.offsetWidth; i.style.transition = ""; requestAnimationFrame(() => { i.style.width = a + "%"; }); });
}

export function retocar(donde) {
  try { const r = donde === "hoja" ? $("#sheetIn") : $("#app"); if (!r) return; iconosPixel(r); letraEnLinea(r); barrasLucha(r); retratos(r); if (donde === "hoja") cerrarFijo(); } catch (e) {}
}

/* ── 8 · los toques: festejo chico al marcar (brillito + vibración suave); al cambiar de pestaña, vibración de selección ── */
const MARCAS = /^(diaria|habMas|propOk|vicResisti|vicMis|horaOk|evOk|lhOk|santoOk|misaOk|novOk|exOk|lecOk|adoOk|rosAv)$/;
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-a]"); if (!b) return;
  if (b.closest(".nav")) return; const a = b.dataset.a; if (!MARCAS.test(a)) return;
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, antes = b.classList.contains("on") || b.getAttribute("aria-pressed") === "true";
  if (!antes) { vibrar("suave"); brillito(x, y); }
}, true);
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".nav button"); if (b && b.getAttribute("aria-current") !== "page") vibrar("seleccion"); }, true);

export function instalar(h) { H = h || H; modoAplicar(); }
