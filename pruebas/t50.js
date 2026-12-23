// t50 · Daily 2.13: personaje de Scaeli+ (color de pelo, de pantalón, ropa moderna; la de misión se sacó en 2.14), Adviento de Scaeli+ (corona,
// propósito por semana, fondo de la corona) y la Liturgia de las Horas de madrugada (Completas del día anterior).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async fecha => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort());
    if (fecha) await p.clock.setFixedTime(new Date(fecha)); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = p => p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}'));
  const entrar = async (p, plus) => { await p.goto(R); await p.evaluate(pl => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); }, plus); await p.reload(); await p.waitForTimeout(2000); };
  const dibujo = p => p.evaluate(() => { const c = document.querySelector('#pjsec canvas'); return c ? c.toDataURL() : ''; });
  const ir = async (p, v) => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(900); };

  // 1) sin Scaeli+: pelo, pantalón y ropa nueva se ven con candado y abren la invitación
  let p = await nueva('2026-11-29T10:00:00-03:00'); await entrar(p, false); await ir(p, 'yo');
  let t = await p.evaluate((()=>{const H=[...document.querySelectorAll('.yopan[hidden]')];H.forEach(e=>e.hidden=false);const t=document.querySelector('#app').innerText;H.forEach(e=>e.hidden=true);return t;}));
  ok(!/Pelo · Scaeli\+/i.test(t) && /(Pantalón|Color de abajo) · Scaeli\+/i.test(t), 'Yo: el Pantalón marcado como Scaeli+ y el pelo, libre (2.38)');
  ok((await p.$$('#app .pjsw button')).length >= 10 && (await p.$$('#app .pjsw button.lock')).length >= 4 && !(await p.$('#app [data-p^="cpelo|"].lock')), 'los colores de pantalón con candado; los de pelo, libres (2.38)');
  ok(!!(await p.$('#app .pzt[aria-label^="Campera"][aria-label$="(Scaeli+)"] img')) && !/De misión/.test(t), 'la ropa nueva aparece en Ropa (la de misión se sacó en 2.14)');
  const base = await dibujo(p);
  await A(p, 'pjSet', 'cpelo|rubio');  if (await p.$('#probar')) { await p.click('#probar [data-x="plus"]'); await p.waitForTimeout(500); } ok(((await LS(p))['daily_settings/profile'] || {}).cpelo === 'rubio', 'sin Scaeli+, el pelo rubio se guarda (2.38: gratis)'); await A(p, 'pjSet', 'cpelo|base');
  await A(p, 'cerrar'); await A(p, 'pjSet', 'prenda|moderna');  if (await p.$('#probar')) { await p.click('#probar [data-x="plus"]'); await p.waitForTimeout(500); } ok((await p.evaluate(() => window.DAILY.get().sheet || {})).view === 'plus', 'sin Scaeli+, la campera abre la invitación');
  await A(p, 'cerrar'); await p.close();

  // 2) con Scaeli+: se tiñe el pelo y el pantalón, y se viste la ropa nueva; sin Scaeli+ no se ve (queda guardado)
  p = await nueva('2026-11-29T10:00:00-03:00'); await entrar(p, true); await ir(p, 'yo'); await p.waitForTimeout(800);
  const b0 = await dibujo(p);
  await A(p, 'pjSet', 'cpelo|rubio', 900); const b1 = await dibujo(p);
  const pr1 = (await LS(p))['daily_settings/profile'] || {}; ok(pr1.cpelo === 'rubio' && b1 !== b0, 'pelo rubio: se guarda y el dibujo cambia ' + JSON.stringify(pr1) + ' ' + (b1 !== b0));
  ok(await p.evaluate(() => { const c = document.querySelector('#pjsec canvas'), d = c.getContext('2d').getImageData(0, 0, 128, 40).data; let am = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] > 170 && d[i + 1] > 140 && d[i + 2] < 140) am++, n++; return am > 40; }), 'el pelo se ve rubio (amarillo claro arriba de la cabeza)');
  await A(p, 'pjSet', 'pant|beige', 900); const b2 = await dibujo(p);
  ok((await LS(p))['daily_settings/profile'].pant === 'beige' && b2 !== b1, 'pantalón beige: se guarda y el dibujo cambia');
  await A(p, 'pjSet', 'prenda|remera', 900); const b3 = await dibujo(p);
  ok((await LS(p))['daily_settings/profile'].prenda === 'remera' && b3 !== b2 && await p.$('#app .pjsw [data-p="pant|beige"][aria-pressed="true"]'), 'otra ropa, con el pantalón de color');
  await A(p, 'pjSet', 'prenda|moderna', 900);
  ok((await p.$$('#app .pjsw [data-p^="pant|"]')).length > 0 && (await p.$$('#app .pjsw [data-p^="cpelo|"]')).length > 0, 'la campera ofrece color de abajo (2.39: tiñe cualquier pantalón) y el pelo');
  { const d0 = await dibujo(p); await A(p, 'pjSet', 'pant|bordo', 900); const pf = (await LS(p))['daily_settings/profile'] || {}; ok(pf.pant === 'bordo' && pf.abajo === 'moderna' && (await dibujo(p)) !== d0, 'el jean negro se tiñe: pasa a piezas y el dibujo cambia ' + JSON.stringify(pf)); }
  await A(p, 'pjSet', 'prenda|deportiva', 900);
  ok((await p.$$('#app .pjsw [data-p^="pant|"]')).length > 0, 'la deportiva también');
  await A(p, 'pjSet', 'prenda|moderna', 900);
  await p.evaluate(() => localStorage.removeItem('daily_plus_prueba')); await p.reload(); await p.waitForTimeout(2000); await ir(p, 'yo'); await p.waitForTimeout(800);
  const bz = await dibujo(p); ok(bz !== base && (await LS(p))['daily_settings/profile'].cpelo === 'rubio' && await p.evaluate(() => { const q = window.DAILY.get().profile; return q.prenda === 'moderna'; }), 'sin Scaeli+ el pelo rubio sigue (2.38: gratis) y la ropa de Scaeli+ queda guardada ' + JSON.stringify((await LS(p))['daily_settings/profile']));
  await p.close();

  // 3) Adviento (Scaeli+): la corona con las velas de la semana y el propósito
  p = await nueva('2026-12-08T10:00:00-03:00'); await entrar(p, true);
  await A(p, 'camino', 'adviento', 900); t = await p.evaluate(() => document.querySelector('#sheet').textContent);
  ok(await p.$('#sheet .sbanner img[src$="daily_plus_adviento.png"]'), 'el camino de Adviento tiene la corona de fondo');
  ok((await p.$$('#sheet .corona2 span')).length === 4 && (await p.$$('#sheet .corona2 span.on')).length === 2 && (await p.$$('#sheet .corona2 img[src*="vela_rosa"]')).length === 1 && (await p.$$('#sheet .corona2 img[src$="_off.png"]')).length === 2, 'segunda semana: dos velas en pixel encendidas de cuatro (una rosa, apagada)');
  ok(/Tu propósito de la semana 2/.test(t) && /Confesarme antes de Navidad/.test(t), 'propósitos de la semana 2');
  await A(p, 'propElegir', '0', 900); t = await p.evaluate(() => document.querySelector('#sheet').textContent);
  ok(((await LS(p))['daily_settings/adviento'] || {}).adviento[1] === 'Confesarme antes de Navidad' && /Hoy lo cumplí/.test(t), 'se elige y se guarda el propósito');
  await A(p, 'propHoy', null, 900);
  ok((await LS(p))['daily_days/2026-12-08'].advp === 1 && (await p.$$('#sheet .propsem span.on')).length === 1, 'hoy, cumplido');
  await A(p, 'propCambiar', null, 900); ok(/Elegí uno para prepararte/.test(await p.evaluate(() => document.querySelector('#sheet').textContent)), 'se puede cambiar');
  await p.evaluate(() => { const d = document.querySelector('#sheet details.camtodo'); if (d) d.open = true; }); await p.waitForTimeout(200);
  await p.fill('#propMio', 'Rezar por mi abuela todos los días'); await A(p, 'propElegir', 'mio', 900);
  ok(((await LS(p))['daily_settings/adviento'] || {}).adviento[1] === 'Rezar por mi abuela todos los días', 'o escribir el propio');
  await A(p, 'cerrar'); await ir(p, 'yo'); await A(p, 'fondoElegir', null, 700);
  ok(await p.$('#sheet .fondo.plus[data-p="plus_pesebre"]') && !(await p.$('#sheet .fondo[data-p="plus_adviento"]')), 'el fondo del pesebre entre los de Scaeli+ (la corona ya no es fondo)');
  await A(p, 'fondoSet', 'plus_pesebre', 900); await A(p, 'cerrar'); ok(await p.$('#app #pjsec img.bg[src$="daily_plus_pesebre.png"]'), 'y se pone de fondo del personaje');
  await p.close();
  p = await nueva('2026-12-14T10:00:00-03:00'); await entrar(p, true); await A(p, 'camino', 'adviento', 900);
  ok((await p.$$('#sheet .corona2 span.on')).length === 3 && await p.$('#sheet .corona2 span.on img[src$="vela_rosa.png"]') && /la vela rosa/.test(await p.evaluate(() => document.querySelector('#sheet').textContent)), 'tercera semana (Gaudete): la vela rosa encendida');
  await p.close();
  p = await nueva('2026-12-08T10:00:00-03:00'); await entrar(p, false); await A(p, 'camino', 'adviento', 900);
  ok(!(await p.$('#sheet .corona2')) && (await p.evaluate(() => window.DAILY.get().sheet.view)) === 'camino' && /Scaeli\+/.test(await p.evaluate(() => document.querySelector('#sheet').textContent)), 'sin Scaeli+, el camino de Adviento muestra la invitación');
  await p.close();

  // 4) la Liturgia de las Horas de madrugada: un sábado a las 00:30 todavía es el viernes, y se sugiere Completas
  p = await nueva('2026-11-28T00:30:00-03:00'); await entrar(p, false); await A(p, 'horas', null, 900);
  t = await p.evaluate(() => document.querySelector('#sheet').textContent);
  ok(/viernes 27 de noviembre/i.test(t) && /Es de madrugada/.test(t) && /Completas[\s\S]{0,80}· ahora/.test(t), 'a las 00:30 del sábado: las Horas del viernes, con Completas «ahora»');
  await A(p, 'horaLH', 'completas', 900);
  ok(await p.$('#sheet a.lhabrir[href*="/sync/2026/nov/27/completas.htm"]') && /Completas del viernes 27 de noviembre/i.test(await p.evaluate(() => document.querySelector('#sheet').textContent)), 'abre las Completas del viernes');
  await A(p, 'lhOk', 'completas', 900);
  ok((((await LS(p))['daily_days/2026-11-27'] || {}).h || {}).completas === 1 && !((((await LS(p))['daily_days/2026-11-28'] || {}).h || {}).completas), 'y se marcan en el viernes');
  await p.close();
  p = await nueva('2026-11-28T10:00:00-03:00'); await entrar(p, false); await A(p, 'horas', null, 900);
  t = await p.evaluate(() => document.querySelector('#sheet').textContent);
  ok(/sábado 28 de noviembre/i.test(t) && !/Es de madrugada/.test(t), 'a la mañana, las Horas del día');
  await p.close();

  console.log(errs.concat(fails).join('\n') || 'T50 OK'); await b.close(); process.exit(errs.length || fails.length ? 1 : 0); })();
