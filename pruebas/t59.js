// t59 · Daily 2.22: Tienda arriba en Hoy y en pestañas, fondos con monedas, ideas de premios, rosarios nuevos, sin álbum.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-13T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')));
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || document.body).innerText);
  const entrar = async (p, datos) => { await p.goto(R); await p.evaluate(d => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, datos); await p.reload(); await p.waitForTimeout(2200); };
  let p = await nueva(); await entrar(p, Object.fromEntries([['daily_settings/profile', { sx: 'm' }]].concat([1,2,3,4,5,6,7,8].map(d => ['daily_days/2026-12-0' + d, { m: true, n: true, e: true, x: true, s: true, nov: true, misa: true }]))));
  // 1) chip de monedas arriba en Hoy abre la Tienda
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); ok(await p.$('#app [data-a="tienda"]:not([data-oculto])') === null, '2.47: Yo sin acceso visible a la Tienda');
  await p.evaluate(() => window.DAILY.ACC.tienda()); await p.waitForTimeout(800); ok(/Tienda/.test(await SH(p)) && (await p.$$('.ttabs button')).length === 5, 'el chip abre la Tienda con 5 pestañas');
  // 2) pestañas
  await A(p, 'tiendaTab', 'fon', 500); ok((await p.$$('#sheet .tcard .tvit.fon')).length >= 9, 'Fondos: se ven los fondos con su imagen');
  await A(p, 'tiendaTab', 'rez', 500); ok((await p.$$('#sheet .tcard')).length >= 19, 'Rezar: rosarios y colores');
  await A(p, 'tiendaTab', 'vida', 500); ok(/Vela votiva/.test(await SH(p)), 'Corazones: velas y agua bendita');
  await A(p, 'tiendaTab', 'prem', 500); await A(p, 'premIdea', '0', 600); ok((((await LS(p))['daily_settings/profile'] || {}).prem || []).length === 1, 'una idea de premio se agrega con un toque');
  // 3) comprar un fondo con monedas
  await A(p, 'tiendaComprar', 'fon:fon_jardin', 700); const it = ((await LS(p))['daily_settings/premios'] || {}).items || []; ok(it.includes('fon:fon_jardin'), 'el fondo se compra con monedas');
  await A(p, 'fondoSet', 'fon_jardin', 600); if (process.env.V) console.log('DBG', JSON.stringify(((await LS(p))['daily_settings/profile'] || {}).fondo), await p.evaluate(() => document.getElementById('toast').innerText), JSON.stringify(((await LS(p))['daily_settings/premios'] || {}).items)); ok(((await LS(p))['daily_settings/profile'] || {}).fondo === 'fon_jardin', 'y se puede usar sin tener el nivel');
  await A(p, 'tiendaComprar', 'ros:coral', 700); ok(((await LS(p))['daily_settings/premios'] || {}).items.includes('ros:coral'), 'rosario nuevo comprable');
  await A(p, 'cerrar'); 
  // 4) sin álbum en Hoy ni en Yo
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(700); ok(!/Álbum de santos/.test(await p.evaluate(() => document.querySelector('#app').innerText)), 'Hoy sin álbum');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); ok(!/Álbum de santos/.test(await p.evaluate(() => document.querySelector('#app').innerText)), 'Yo sin álbum');
  await b.close(); const todo = errs.concat(fails); if (todo.length) { console.log(todo.join('\n')); process.exit(1); } console.log('t59 OK'); })();
