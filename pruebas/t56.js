// t56 · Daily 2.19: Scaeli+ en la Tienda (monedas dobles, exclusivos), topes gratis (1 lucha, 3 hábitos).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-13T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = p => p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}'));
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
  const TO = p => p.evaluate(() => (document.querySelector('#toast') || {}).innerText || '');
  const entrar = async (p, datos, plus) => { await p.goto(R); await p.evaluate(([pl, d]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [plus, datos]); await p.reload(); await p.waitForTimeout(2200); };
  const monedas = async p => +((await SH(p)).match(/(\d+)\s*\nmonedas/) || [0, -1])[1];
  const dia = { e: true, m: true, n: true, x: true, r: true };
  const D = { 'daily_days/2026-12-08': dia, 'daily_days/2026-12-09': dia, 'daily_days/2026-12-10': dia };
  // 1) sin Plus: monedas simples, exclusivos a la vista pero no se compran; tope de 1 lucha
  let p = await nueva(); await entrar(p, D, false);
  await A(p, 'tienda', null, 700); ok(await monedas(p) === 165, 'sin Plus: 165 monedas');
  await A(p, 'tiendaTab', 'rez', 400); let t = await SH(p); ok(/Scaeli\+/i.test(t) && /Púrpura real/i.test(t) && /Rosario de ébano/i.test(t), 'los exclusivos se ven en la Tienda');
  await A(p, 'tiendaComprar', 'ac:purpura', 600); ok(/Scaeli\+/.test(await SH(p)) && !(((await LS(p))['daily_settings/premios'] || {}).items || []).includes('ac:purpura'), 'sin Plus no se compra: abre la hoja de Scaeli+');
  ok(/Lo exclusivo de la Tienda/.test(await SH(p)), 'cartel contextual: lo exclusivo de la Tienda');
  await A(p, 'cerrar', null, 400); await A(p, 'lucha', null, 500); await A(p, 'vicAdd', 'pantallas', 500); await A(p, 'vicAdd', 'ira', 600);
  ok(((await LS(p))['daily_settings/profile'] || {}).vic.length === 1 && /Sumá otra lucha/.test(await SH(p)), 'gratis: una sola lucha y se ofrece Scaeli+');
  await A(p, 'cerrar', null, 400);
  // 2) tope de 3 hábitos gratis (los 3 primeros entran; el cuarto, no)
  await p.close(); p = await nueva(); await entrar(p, { 'daily_settings/rutina': { habitos: [{ id: 'a', t: 'Uno' }, { id: 'b', t: 'Dos' }, { id: 'c', t: 'Tres' }], diarias: [] } }, false);
  await A(p, 'bibliAdd', 'Ir a Misa entre semana', 600); ok(/Sumá más hábitos/.test(await SH(p)) && ((await LS(p))['daily_settings/rutina'].habitos || []).length === 3, 'con 3 hábitos el cuarto abre Scaeli+ y no se agrega');
  await A(p, 'cerrar', null, 400); await A(p, 'bibliAdd', 'Rezar al levantarme', 600); ok(((await LS(p))['daily_settings/rutina'].diarias || []).length === 1, 'las diarias no tienen tope');
  await p.close();
  // 3) con Plus: monedas dobles, compra y uso de lo exclusivo, más luchas y hábitos
  p = await nueva(); await entrar(p, { ...D, 'daily_settings/rutina': { habitos: [{ id: 'a', t: 'Uno' }, { id: 'b', t: 'Dos' }, { id: 'c', t: 'Tres' }], diarias: [] } }, true);
  await A(p, 'tienda', null, 700); ok(await monedas(p) === 330, 'con Plus: lo rezado antes de la 2.55 vale doble (330)');   // 2.55: las monedas nuevas son de constancia y ya no se anuncia el doble
  await A(p, 'tiendaComprar', 'ac:purpura', 600); ok(/Es tuyo/.test(await TO(p)) && await monedas(p) === 30, 'compra el color púrpura (300)');
  await A(p, 'premUsar', 'ac:purpura', 500); ok(await p.evaluate(() => document.documentElement.getAttribute('data-acento')) === 'purpura', 'con Plus se usa el color');
  await A(p, 'cerrar', null, 400); await A(p, 'bibliAdd', 'Ir a Misa entre semana', 600); ok(((await LS(p))['daily_settings/rutina'].habitos || []).length === 4, 'con Plus entra el cuarto hábito');
  await A(p, 'lucha', null, 500); await A(p, 'vicAdd', 'pantallas', 400); await A(p, 'vicAdd', 'ira', 600); ok(((await LS(p))['daily_settings/profile'] || {}).vic.length === 2, 'con Plus, varias luchas');
  // 4) se vence Plus: lo comprado queda, pero no se usa
  await p.evaluate(() => localStorage.removeItem('daily_plus_prueba')); await p.reload(); await p.waitForTimeout(2200);
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-acento')) === null, 'sin Plus vuelve el color de siempre');
  ok(((await LS(p))['daily_settings/premios'] || {}).items.includes('ac:purpura'), 'pero sigue siendo tuyo (guardado)');
  await b.close(); const todo = errs.concat(fails); if (todo.length) { console.log(todo.join('\n')); process.exit(1); } console.log('t56 OK'); })();
