// t60 · Daily 2.27: Adoración eucarística (recorrido guiado, escribir, historial, borrar) y fondos del inicio sin zoom.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-17T21:00:00-03:00'));
  const A = async (a, q, ms = 500) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = async () => p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}'));
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); }); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => window.DAILY.ir('rezar')); await p.waitForTimeout(700);
  let t = await p.evaluate(() => document.body.innerText); ok(/Adoración eucarística/i.test(t), 'tarjeta de Adoración en Rezar');
  await A('adoracion'); t = await p.evaluate(() => document.querySelector('#sheetIn').innerText); ok(/Jesús, aquí estoy/.test(t), 'abre en "antes de empezar"');
  await A('adoPaso', 1); t = await p.evaluate(() => document.querySelector('#sheetIn').innerText); ok(/Adorar/i.test(t) && await p.$('#adoTxt') !== null, 'paso Adorar con lugar para escribir');
  await p.fill('#adoTxt', 'Jesús, gracias por este día.'); await A('adoPaso', 1); await A('adoPaso', 1); t = await p.evaluate(() => document.querySelector('#sheetIn').innerText); ok(/Escuchar/i.test(t), 'paso Escuchar');
  ok(await p.evaluate(() => document.querySelector('#adoTxt').value) === 'Jesús, gracias por este día.', 'lo escrito se conserva entre pasos');
  await A('adoPaso', 1); await A('adoPaso', 1); t = await p.evaluate(() => document.querySelector('#sheetIn').innerText); ok(/Amén/.test(t), 'último paso con Amén');
  await A('adoOk', null, 800); let st = await LS(); const d = st['daily_days/2026-12-17']; ok(d && d.ado && d.ado.length === 1 && /gracias por este día/.test(d.ado[0].t), 'se guarda en el día: ' + JSON.stringify(d && d.ado));
  await p.evaluate(() => window.DAILY.ir('rezar')); await p.waitForTimeout(600); t = await p.evaluate(() => document.body.innerText); ok(/Hoy escribiste 1 nota/i.test(t), 'la tarjeta cuenta la nota de hoy');
  await A('adoHist'); t = await p.evaluate(() => document.querySelector('#sheetIn').innerText); ok(/gracias por este día/.test(t), 'el historial la muestra');
  await A('adoBorrar', '2026-12-17|0', 600); st = await LS(); ok(((st['daily_days/2026-12-17'] || {}).ado || []).length === 0, 'se puede borrar');
  // sin texto no guarda nada
  await A('adoracion'); await A('adoOk', null, 600); st = await LS(); ok(((st['daily_days/2026-12-17'] || {}).ado || []).length === 0, 'sin texto no guarda');
  // fondos: la escena entera, sin recortar
  await p.evaluate(() => { const K = 'scaeli-daily-local', s = JSON.parse(localStorage.getItem(K)); localStorage.setItem('daily_plus_prueba', '1'); localStorage.setItem(K, JSON.stringify(s)); }); await p.reload(); await p.waitForTimeout(1500);
  await A('fondoSet', 'plus_pesebre', 600); await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { const i = document.querySelector('.hero2 img.bg'); const c = i.getBoundingClientRect(), h = i.closest('.hero2').getBoundingClientRect(); return { w: c.width, hh: c.height, hw: h.width, ar: c.width / c.height, nat: i.naturalWidth / i.naturalHeight }; });
  ok(Math.abs(r.w - r.hw) < 4, 'el fondo va a todo el ancho de la tarjeta (2.31: la llena, con un leve recorte de los costados): ' + JSON.stringify(r));
  if (errs.length) fails.push(...errs); await b.close(); if (fails.length) { console.log('T60 ' + fails.join(' | ')); process.exit(1); } console.log('T60 OK'); })();
