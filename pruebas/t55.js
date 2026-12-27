// t55 · Daily 2.18: estilo Habitica (corazones, monedas, tienda, premios propios). 2.51: los corazones se pierden por día sin entrar y vuelven rezando; las monedas no se cortan; no se venden corazones.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async fecha => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort());
    if (fecha) await p.clock.setFixedTime(new Date(fecha)); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = p => p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}'));
  const APP = p => p.evaluate(() => document.querySelector('#app').innerText);
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
  const TO = p => p.evaluate(() => (document.querySelector('#toast') || {}).innerText || '');
  const entrar = async (p, datos, plus) => { await p.goto(R); await p.evaluate(([pl, d]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [plus, datos]); await p.reload(); await p.waitForTimeout(2200); };
  const vidas = async p => p.evaluate(() => { const e = document.querySelector('#sheet .tbolsa .rgcor, #app .rgh .rgcor'); return e ? e.getAttribute('aria-label') : null; });
  const monedas = async p => +((await SH(p)).match(/(\d+)\s*\nmonedas/) || [0, -1])[1];
  const H = { 'daily_settings/rutina': { habitos: [{ id: 'h1', t: 'Leer diez páginas' }], diarias: [] } };
  // 1) monedas de lo rezado (las caídas ya no cortan), corazones llenos el primer día
  let p = await nueva('2026-12-13T10:00:00-03:00');
  await entrar(p, { ...H, 'daily_days/2026-12-10': { e: true }, 'daily_days/2026-12-11': { e: true, hb: { h1: { m: 3 } } }, 'daily_days/2026-12-12': { hb: { h1: { m: 3 } } }, 'daily_days/2026-12-13': { e: true } });
  await A(p, 'tienda', null, 700);
  ok(await vidas(p) === '5 de 5 corazones', 'el primer día de la 2.51, corazones llenos (' + await vidas(p) + ')');
  ok(await monedas(p) === 30, 'monedas: 3 Evangelios = 30: ' + await monedas(p));
  ok(!(await p.$('#sheet [data-a="tiendaTab"][data-p="vida"]')), 'la Tienda ya no vende corazones');
  // 2) premio propio: alta, no alcanza, canje, quitar
  await A(p, 'tiendaTab', 'prem', 400); await p.fill('#premT', 'Un capítulo de serie'); await p.fill('#premC', '20'); await A(p, 'premAdd', null, 600);
  ok(/Un capítulo de serie/.test(await SH(p)), 'el premio propio aparece en la tienda');
  await p.fill('#premT', 'Salida con Luchi'); await p.fill('#premC', '500'); await A(p, 'premAdd', null, 500);
  const pr = ((await LS(p))['daily_settings/profile'] || {}).prem || []; ok(pr.length === 2 && pr[0].c === 20, 'dos premios guardados con su precio');
  await A(p, 'tiendaComprar', 'prem:' + pr[1].id, 500); ok(/Te faltan 470 monedas/.test(await TO(p)) && await monedas(p) === 30, 'sin monedas suficientes no se canjea');
  await A(p, 'tiendaComprar', 'prem:' + pr[0].id, 500); ok(/Disfrutalo/.test(await TO(p)) && await monedas(p) === 10, 'canje: 30 − 20 = 10 monedas');
  await A(p, 'premQuitar', pr[1].id, 500); ok(!/Salida con Luchi/.test(await SH(p)), 'se puede quitar un premio');
  await A(p, 'tiendaComprar', 'poc:vela', 500); ok(/no se compran/.test(await TO(p)) && await monedas(p) === 10, 'la vela ya no se vende (no cobra)');
  await p.close();
  // 3) un corazón menos por cada día sin entrar (desde el primer día de la 2.51); +1 por cada oración; la confesión los llena
  p = await nueva('2026-12-13T10:00:00-03:00');
  await entrar(p, { ...H, 'daily_settings/profile': { rg2: { ini: '2026-12-08' } }, 'daily_days/2026-12-08': { e: true }, 'daily_days/2026-12-11': { e: true } });
  ok(await vidas(p) === '3 de 5 corazones', 'tres días sin entrar: 5 − 1 − 1 + 1 − 1 = 3 (' + await vidas(p) + ')');
  await A(p, 'habMenos', 'h1', 600); ok(!/corazones/.test(await TO(p)), 'el «−» de un hábito ya no saca corazones (' + await TO(p) + ')');
  ok(await vidas(p) === '3 de 5 corazones', 'la caída no cambia los corazones');
  await A(p, 'confHoy', null, 600); await A(p, 'tienda', null, 600); ok(await vidas(p) === '5 de 5 corazones', 'confesarse devuelve los 5 corazones');
  await p.close();
  // 5) rosario comprable, sin repetir; Hoy y Yo muestran la tienda; sobrio la oculta
  const dia = { e: true, m: true, n: true, x: true, r: true };
  p = await nueva('2026-12-13T10:00:00-03:00');
  await entrar(p, { 'daily_days/2026-12-08': dia, 'daily_days/2026-12-09': dia, 'daily_days/2026-12-10': dia });
  const hoyT = await APP(p); ok(await vidas(p) === '5 de 5 corazones' && /165/.test(hoyT), 'Hoy muestra los corazones (junto al rango) y 165 monedas');
  await A(p, 'tiendaComprar', 'ros:madera', 600); ok(/Es tuyo/.test(await TO(p)), 'comprar el rosario de madera de olivo');
  const prm = ((await LS(p))['daily_settings/premios'] || {}).items || []; ok(prm.includes('ros:madera'), 'queda entre tus premios');
  await A(p, 'tienda', null, 500); await A(p, 'tiendaTab', 'rez', 400); ok(await monedas(p) === 45 && /Tuyo/.test(await SH(p)), 'quedan 45 monedas y figura «Tuyo»');
  await A(p, 'tiendaComprar', 'ros:madera', 500); ok(/Ya lo tenés/.test(await TO(p)) && await monedas(p) === 45, 'no se cobra dos veces');
  await A(p, 'cerrar', null, 400); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(800);
  ok(/Tienda/.test(await APP(p)), 'Yo tiene la fila Tienda');
  await p.evaluate(() => { const L = JSON.parse(localStorage.getItem('scaeli-daily-local')); L['daily_settings/profile'] = { ...(L['daily_settings/profile'] || {}), sobrio: true }; localStorage.setItem('scaeli-daily-local', JSON.stringify(L)); }); await p.reload(); await p.waitForTimeout(2200);
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(600); ok(!/Tienda: premios/.test(await APP(p)) && !(await p.$('#app .rgcor')) && !(await p.$('#app .rgh')), 'modo sobrio: sin corazones, rango ni monedas en Hoy');
  await p.close();
  await b.close(); const todo = errs.concat(fails); if (todo.length) { console.log(todo.join('\n')); process.exit(1); } console.log('t55 OK'); })();
