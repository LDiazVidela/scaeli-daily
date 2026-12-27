// t48 · Daily 2.12 (lo que reportaron los usuarios): avisos «bloqueados» en iPhone (el permiso se pide en el mismo toque y, si
// el teléfono los tiene negados, se explica dónde se activan), la hoja de confesión que «no se guardaba», el PDF de la hoja,
// el historial de confesiones y el Evangelio de los días anteriores.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html', EV = fs.readFileSync(path.join(__dirname, 'datos', 'evangelio-2026-11-15.json'), 'utf8');
  const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
  const nueva = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', acceptDownloads: true, ...(o.ua ? { userAgent: o.ua } : {}) }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('**/evangelio/2026-11-*.json', r => { const f = r.request().url().match(/(2026-11-\d\d)/)[1]; r.fulfill({ contentType: 'application/json', body: EV.replace(/2026-11-15/g, f) }); });
    await p.clock.setFixedTime(new Date('2026-11-15T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 450) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).textContent || '');
  const entrar = async (p, antes) => { await p.goto(R); await p.evaluate(a => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (a) a.forEach(([k, v]) => { const K = 'scaeli-daily-local'; const s = JSON.parse(localStorage.getItem(K) || '{}'); s[k] = v; localStorage.setItem(K, JSON.stringify(s)); }); }, antes || null); await p.reload(); await p.waitForTimeout(1500); };

  // 1) el permiso se pide antes de cargar Messaging (en iPhone, si no es en el mismo toque, Safari lo niega solo)
  const fb = fs.readFileSync(path.join(__dirname, '..', 'js', 'firebase.js'), 'utf8'), pa = fb.slice(fb.indexOf('export async function pushActivar'));
  ok(pa.indexOf('Notification.requestPermission()') > 0 && pa.indexOf('Notification.requestPermission()') < pa.indexOf('pushSDK()'), 'pushActivar pide el permiso antes de cargar el SDK');

  // 2) iPhone con Scaeli en la pantalla de inicio y los avisos negados: dice dónde se activan, en Ajustes del iPhone
  let p = await nueva({ ua: IPHONE });
  await p.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); window.Notification = function () {}; window.Notification.permission = 'denied'; window.Notification.requestPermission = async () => 'denied'; });
  await entrar(p); await p.evaluate(() => window.DAILY.ir('mas')); await p.waitForTimeout(500);
  let t = await p.evaluate(() => document.querySelector('.recc').textContent);
  ok(await p.$('.recc .recbloq') && /Ajustes del iPhone/.test(t) && /Notificaciones/.test(t) && /Permitir notificaciones/.test(t) && /Agregar a inicio/.test(t), 'iPhone con avisos negados: los pasos en Ajustes → Notificaciones → Scaeli');
  ok(!/ajustes del navegador/.test(t), 'ya no dice «ajustes del navegador» en iPhone');
  ok(await p.$('.recc .recl.apag'), 'con el interruptor general apagado, los recordatorios se ven atenuados');
  await p.close();
  // y en iPhone desde Safari (sin instalar) sigue pidiendo agregarla a inicio, sin los pasos de «negados»
  p = await nueva({ ua: IPHONE }); await entrar(p); await p.evaluate(() => window.DAILY.ir('mas')); await p.waitForTimeout(500);
  t = await p.evaluate(() => document.querySelector('.recc').textContent);
  ok(/primero agregá Scaeli a la pantalla de inicio/.test(t) && !(await p.$('.recc .recbloq')), 'iPhone sin instalar: pide agregarla a inicio');
  await p.close();

  // 3) la hoja de confesión: recuerda por dónde la hiciste y junta todo lo marcado
  p = await nueva(); await entrar(p, [['daily_days/2026-10-18', { cj: 1, t: 1 }], ['daily_days/2026-03-01', { cj: 1, t: 1 }], ['daily_days/2025-12-20', { cj: 1, t: 1 }]]);
  await A(p, 'exConf'); let s = await p.evaluate(() => window.DAILY.get().sheet);
  ok(s.h.u === '4 semanas', 'la última confesión se completa sola con el historial: ' + s.h.u);
  await A(p, 'confModo', 'man'); await A(p, 'hojaPaso', '1'); await A(p, 'hojaQ', '0'); await A(p, 'hojaPaso', '1'); await A(p, 'hojaPaso', '1'); await A(p, 'hojaQ', '1');
  await p.fill('#hojaN', 'Me cuesta perdonar a mi hermano'); await p.dispatchEvent('#hojaN', 'input'); await p.waitForTimeout(200);
  await A(p, 'cerrar'); await p.reload(); await p.waitForTimeout(1500);
  await A(p, 'exConf'); s = await p.evaluate(() => window.DAILY.get().sheet); t = await SH(p);
  ok(s.modo === 'man' && await p.$('#sheet [data-a="confModo"][data-p="man"][aria-pressed="true"]'), 'al volver a entrar, sigue por Mandamientos');
  ok(/Tenés una hoja de hoy: 3 cosas anotadas/.test(t) && /Empezar una nueva/.test(t) && /Seguir el examen/.test(t), 'avisa que hay una hoja empezada (2.51: de qué día es, y se puede empezar una nueva)');
  await A(p, 'confModo', 'vida'); await A(p, 'hojaVer'); t = await SH(p);
  ok(/Primer mandamiento/.test(t) && /Tercer mandamiento/.test(t) && /Me cuesta perdonar a mi hermano/.test(t) && /hace 4 semanas/.test(t), 'aunque cambie a «Mi vida», la hoja junta lo marcado por Mandamientos');

  // 4) el PDF de la hoja (2.13: es de Scaeli+; sin Scaeli+ abre la invitación). Sin compartir del sistema: se descarga
  await p.click('#sheet [data-a="hojaPDF"]'); await p.waitForTimeout(500);
  ok((await p.evaluate(() => window.DAILY.get().sheet.view)) === 'plus', 'sin Scaeli+, el PDF abre la invitación');
  await p.evaluate(() => localStorage.setItem('daily_plus_prueba', '1')); await A(p, 'exConf'); await A(p, 'hojaVer');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('#sheet [data-a="hojaPDF"]')]);
  const pdf = fs.readFileSync(await dl.path()); const pdfTxt = pdf.toString('latin1');
  ok(dl.suggestedFilename() === 'Para confesarme.pdf' && pdf.slice(0, 5).toString() === '%PDF-' && /%%EOF\s*$/.test(pdfTxt), 'se descarga un PDF válido: ' + dl.suggestedFilename());
  ok(/Primer mandamiento/.test(pdfTxt) && pdfTxt.includes('Me cuesta perdonar a mi hermano') && pdfTxt.includes('Acto de contrici\xf3n'), 'el PDF trae lo marcado, lo escrito y el acto de contrición (con acentos)');
  ok(/\/Subtype \/Image \/Width 96/.test(pdfTxt) && pdfTxt.includes('Scaeli Daily'), 'el PDF lleva el logo de Scaeli');
  await A(p, 'cerrar');

  // 5) el historial de confesiones, en Confesión
  await A(p, 'confesion'); t = await SH(p);
  ok(/Tus confesiones/.test(t) && /La última: hace 4 semanas/.test(t) && /2 veces este año/.test(t) && /3 en total/.test(t) && /Ver todas/.test(t), 'historial: la última, este año y en total');
  await A(p, 'confHoy', null, 700); await A(p, 'confesion'); t = await SH(p);
  ok(/La última: hoy/.test(t) && /3 veces este año/.test(t), 'al marcar «Hoy me confesé», el historial se actualiza');
  await A(p, 'cerrar'); await p.close();

  // 6) el Evangelio de los días anteriores
  p = await nueva(); await entrar(p); await A(p, 'evangelio', null, 900);
  const tira = await p.$$eval('#sheet .evtira button', L => L.map(x => [x.dataset.p, x.querySelector('small').textContent]));
  ok(tira.length === 22 && tira[0][0] === '2026-11-08' && tira[6][1] === 'Ayer' && tira[7][1] === 'Hoy' && tira[8][1] === 'Mañana', 'la tira trae la semana pasada (Ayer) y las dos que vienen: ' + tira.length);
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const t = document.querySelector('#sheet .evtira'), b = t.querySelector('[aria-selected="true"]'), r = b.getBoundingClientRect(), q = t.getBoundingClientRect(); return t.scrollLeft > 0 && r.left >= q.left && r.right <= q.right; }), 'al abrir, «Hoy» queda a la vista (no los días viejos)');
  await A(p, 'evDia', '2026-11-14', 900); t = await SH(p); s = await p.evaluate(() => window.DAILY.get().sheet);
  ok(s.f === '2026-11-14' && /sábado 14 de noviembre/i.test(t) && /Evangelio/.test(t), 'se puede leer el Evangelio de ayer');
  await p.unroute('**/evangelio/2026-11-*.json'); await p.route('**/evangelio/2026-11-09.json', r => r.fulfill({ status: 404, body: '' }));
  await A(p, 'evDia', '2026-11-09', 900); t = await SH(p);
  ok(/ya no están guardadas/.test(t), 'si un día viejo ya no está, lo dice');
  await p.close();

  console.log(errs.concat(fails).join('\n') || 'T48 OK'); await b.close(); process.exit(errs.length || fails.length ? 1 : 0); })();
