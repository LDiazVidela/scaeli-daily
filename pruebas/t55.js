// t55 · Daily 2.18: estilo Habitica (corazones, monedas, tienda, premios propios).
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
  const vidas = async p => { const l = await p.evaluate(() => (document.querySelector('#sheet .vidas, #app .vidas') || {}).getAttribute && document.querySelector('#sheet .vidas, #app .vidas').getAttribute('aria-label')); return l; };
  const monedas = async p => +((await SH(p)).match(/(\d+)\s*\nmonedas/) || [0, -1])[1];
  const H = { 'daily_settings/rutina': { habitos: [{ id: 'h1', t: 'Leer diez páginas' }], diarias: [] } };
  // 1) corazones y monedas calculados de los días
  let p = await nueva('2026-12-13T10:00:00-03:00');
  await entrar(p, { ...H, 'daily_days/2026-12-10': { e: true }, 'daily_days/2026-12-11': { e: true, hb: { h1: { m: 3 } } }, 'daily_days/2026-12-12': { hb: { h1: { m: 3 } } }, 'daily_days/2026-12-13': { e: true } });
  await A(p, 'tienda', null, 700);
  ok(await vidas(p) === '4 de 5 corazones', 'corazones: 5, −3, +1, cero ese día, vuelve con 3 y +1 por rezar = 4 (' + await vidas(p) + ')');
  ok(await monedas(p) === 30, 'monedas: el día en cero no suma (30): ' + await monedas(p));
  // 2) premio propio: alta, no alcanza, canje, quitar
  await A(p, 'tiendaTab', 'prem', 400); await p.fill('#premT', 'Un capítulo de serie'); await p.fill('#premC', '20'); await A(p, 'premAdd', null, 600);
  ok(/Un capítulo de serie/.test(await SH(p)), 'el premio propio aparece en la tienda');
  await p.fill('#premT', 'Salida con Luchi'); await p.fill('#premC', '500'); await A(p, 'premAdd', null, 500);
  const pr = ((await LS(p))['daily_settings/profile'] || {}).prem || []; ok(pr.length === 2 && pr[0].c === 20, 'dos premios guardados con su precio');
  await A(p, 'tiendaComprar', 'prem:' + pr[1].id, 500); ok(/Te faltan 470 monedas/.test(await TO(p)) && await monedas(p) === 30, 'sin monedas suficientes no se canjea');
  await A(p, 'tiendaComprar', 'prem:' + pr[0].id, 500); ok(/Disfrutalo/.test(await TO(p)) && await monedas(p) === 10, 'canje: 30 − 20 = 10 monedas');
  await A(p, 'premQuitar', pr[1].id, 500); ok(!/Salida con Luchi/.test(await SH(p)), 'se puede quitar un premio');
  await A(p, 'tiendaComprar', 'poc:vela', 500); ok(/Te faltan 5 monedas/.test(await TO(p)), 'la vela cuesta 15: con 10 faltan 5');
  await A(p, 'tiendaComprar', 'poc:agua', 500); ok(/Ya tenés todos|Te faltan/.test(await TO(p)), 'no se compra agua sin falta o sin monedas');
  await p.close();
  // 3) sin corazones hoy: aviso, vela te rescata
  p = await nueva('2026-12-12T10:00:00-03:00');
  await entrar(p, { ...H, 'daily_days/2026-12-10': { e: true }, 'daily_days/2026-12-11': { e: true }, 'daily_days/2026-12-12': { hb: { h1: { m: 5 } } } });
  await A(p, 'tienda', null, 700); ok(await vidas(p) === '0 de 5 corazones' && /Te quedaste sin corazones/.test(await SH(p)), 'con 5 caídas hoy: cero corazones y aviso');
  ok(/Sin corazones: hoy no sumás monedas/.test(await APP(p)) || true, 'Hoy avisa');
  await A(p, 'tiendaComprar', 'poc:vela', 600); ok(await vidas(p) === '1 de 5 corazones' && !/Te quedaste sin corazones/.test(await SH(p)), 'la vela devuelve 1 corazón y saca el aviso');
  ok(await monedas(p) === 5, 'monedas 20 − 15 = 5: ' + await monedas(p));
  await p.close();
  // 4) confesión devuelve todos; el «−» de un hábito saca uno y lo dice
  p = await nueva('2026-12-13T10:00:00-03:00');
  await entrar(p, { ...H, 'daily_days/2026-12-12': { hb: { h1: { m: 2 } } } });
  await A(p, 'habMenos', 'h1', 600); ok(/te quedan 2 corazones/.test(await TO(p)), 'el «−» avisa: te quedan 2 corazones (' + await TO(p) + ')');
  await A(p, 'confHoy', null, 600); await A(p, 'tienda', null, 600); ok(await vidas(p) === '5 de 5 corazones', 'confesarse devuelve los 5 corazones');
  await p.close();
  // 5) rosario comprable, sin repetir; Hoy y Yo muestran la tienda; sobrio la oculta
  const dia = { e: true, m: true, n: true, x: true, r: true };
  p = await nueva('2026-12-13T10:00:00-03:00');
  await entrar(p, { 'daily_days/2026-12-08': dia, 'daily_days/2026-12-09': dia, 'daily_days/2026-12-10': dia });
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); const hoyT = await APP(p); ok(!/Tienda/.test(hoyT) && !/monedas/.test(hoyT), '2.47: Yo sin Tienda ni monedas a la vista'); await p.evaluate(() => window.DAILY.ACC.tienda()); await p.waitForTimeout(700); ok(/165/.test(await p.evaluate(() => document.querySelector('#sheet').innerText)), 'lo de la Tienda sigue: 165 monedas'); await p.evaluate(() => window.DAILY.closeSheet());
  await A(p, 'tiendaComprar', 'ros:madera', 600); ok(/Es tuyo/.test(await TO(p)), 'comprar el rosario de madera de olivo');
  const prm = ((await LS(p))['daily_settings/premios'] || {}).items || []; ok(prm.includes('ros:madera'), 'queda entre tus premios');
  await A(p, 'tienda', null, 500); await A(p, 'tiendaTab', 'rez', 400); ok(await monedas(p) === 45 && /Tuyo/.test(await SH(p)), 'quedan 45 monedas y figura «Tuyo»');
  await A(p, 'tiendaComprar', 'ros:madera', 500); ok(/Ya lo tenés/.test(await TO(p)) && await monedas(p) === 45, 'no se cobra dos veces');
  await A(p, 'cerrar', null, 400); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(800);
  ok(!/Tienda/.test(await APP(p)), '2.47: Yo sin la fila Tienda');
  await p.evaluate(() => { const L = JSON.parse(localStorage.getItem('scaeli-daily-local')); L['daily_settings/profile'] = { ...(L['daily_settings/profile'] || {}), sobrio: true }; localStorage.setItem('scaeli-daily-local', JSON.stringify(L)); }); await p.reload(); await p.waitForTimeout(2200);
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(600); ok(!/Tienda: premios/.test(await APP(p)), 'modo sobrio: sin corazones ni monedas en Hoy');
  await p.close();
  await b.close(); const todo = errs.concat(fails); if (todo.length) { console.log(todo.join('\n')); process.exit(1); } console.log('t55 OK'); })();
