// t63 · Daily 2.33: volver atrás entre hojas (botón y «atrás» del teléfono), borrador de la Adoración, Mis notas, chat como hoja,
// Mi lucha prolija y sin bordó con un color elegido.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-22T12:00:00-03:00'));
  const A = async (a, q, ms = 500) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const V = () => p.evaluate(() => { const s = window.DAILY.get().sheet; return s ? s.view : null; });
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_plus_prueba', '1'); }); await p.reload(); await p.waitForTimeout(1500);
  // volver atrás
  await A('tienda'); await A('plus'); ok(await V() === 'plus' && await p.$('#sheet h3 .shback') !== null, 'de Tienda a Scaeli+: aparece «‹»');
  await p.click('#sheet h3 .shback'); await p.waitForTimeout(500); ok(await V() === 'tienda', '«‹» vuelve a la Tienda');
  await A('plus'); await p.goBack(); await p.waitForTimeout(600); ok(await V() === 'tienda', 'el «atrás» del teléfono vuelve a la Tienda');
  await A('cerrar'); ok(await V() === null, 'y desde la Tienda se cierra');
  // adoración: borrador
  await A('adoracion'); await A('adoPaso', 1); await p.fill('#adoTxt', 'Jesús, te quiero.'); await A('adoPaso', 1);
  await p.click('#sheet .adoev'); await p.waitForTimeout(600); ok(await V() === 'evangelio', 'desde la Adoración se abre el Evangelio');
  await A('atras'); ok(await V() === 'adoracion' && await p.evaluate(() => document.querySelector('#adoTxt').value) === 'Jesús, te quiero.', 'al volver sigue lo escrito');
  await A('cerrarTodo'); await A('adoracion'); ok(await p.evaluate(() => (document.querySelector('#adoTxt') || {}).value) === 'Jesús, te quiero.', 'cerrada y vuelta a abrir, el borrador sigue');
  await A('adoPaso', 1); await A('adoPaso', 1); await A('adoPaso', 1); await A('adoOk', null, 700); ok(await p.evaluate(() => !localStorage.getItem('daily_ado_borrador')), '«Amén» guarda y borra el borrador');
  // Mis notas
  await p.evaluate(() => window.DAILY.ir('dia')); await p.waitForTimeout(500); ok(/Mis notas/.test(await p.evaluate(() => document.body.innerText)), '2.47: tarjeta Mis notas en Día');
  await A('notas'); await A('notaNueva'); await p.fill('#notaTi', 'Propósito'); await p.fill('#notaTx', 'Rezar el Rosario en familia.'); await A('atras', null, 700);
  let pr = await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))['daily_settings/profile'] || {});
  ok(await V() === 'notas' && (pr.notas || []).length === 1 && pr.notas[0].ti === 'Propósito', 'la nota se guarda sola al volver');
  ok(/Propósito/.test(await p.evaluate(() => document.querySelector('#sheetIn').innerText)), 'la lista la muestra');
  const id = pr.notas[0].id; await A('notaAbrir', id); await p.fill('#notaTx', 'Rezar el Rosario en familia, los domingos.'); await A('notaListo', null, 700);
  pr = await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))['daily_settings/profile']); ok(pr.notas.length === 1 && /domingos/.test(pr.notas[0].tx), 'editar la cambia sin duplicarla');
  await A('cerrarTodo');
  // Mi lucha: botones parejos
  await A('lucha'); await p.click('#sheet [data-a=vicAdd]'); await p.waitForTimeout(600);
  const hb = await p.evaluate(() => [...document.querySelectorAll('#sheet .vic .vbtn button')].map(e => Math.round(e.getBoundingClientRect().height)));
  ok(hb.length === 2 && hb[0] === hb[1], 'Hoy resistí y Caí del mismo alto: ' + hb);
  await A('cerrarTodo');
  // grupo: el chat no ocupa toda la pantalla
  await A('gEjemplo', null, 1500); await A('grupoEn', 'muro', 700);
  const h = await p.evaluate(() => document.querySelector('#sheet').getBoundingClientRect().top); ok(h > 30, 'el chat es una hoja (arranca a ' + Math.round(h) + ' px)');
  await A('cerrarTodo');
  // color Litúrgico: lo elegido no queda en bordó
  await A('premUsar', 'ac:liturgico'); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(600);
  const c = await p.evaluate(() => getComputedStyle(document.querySelector('.yotabs button[aria-pressed=true]')).backgroundColor);
  ok(!/rgb\(92, 26, 41\)/.test(c), 'la pestaña elegida no es bordó: ' + c);
  if (errs.length) fails.push(...errs); await b.close(); if (fails.length) { console.log('T63 ' + fails.join(' | ')); process.exit(1); } console.log('T63 OK'); })();
