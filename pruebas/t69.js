// t69 · Daily 2.41: el Niño Jesús se puede volver a elegir en Yo → Compañía (grilla de tarjetas), la personalización con aire
// (colores con nombre, edades en dos filas) y el fogón (todos del mismo tamaño; los activos y de más rango, más cerca del fuego).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T10:00:00-03:00'));
  const A = async (a, q, ms = 500) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async () => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  await p.goto(R); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_plus_prueba', '1'); localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': { sx: 'm', regalos: ['nino2026'], acomp: 'nino' } })); }); await p.reload(); await p.waitForTimeout(2300);
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); await A('yoTab', 'comp');
  ok(!!(await p.$('.yopan[data-tab="comp"] .mascg [data-p="nino"][aria-pressed="true"] img')), 'el Niño Jesús está en la grilla y elegido');
  ok((await p.$$('.yopan[data-tab="comp"] .mascg .pzt')).length >= 15, 'los acompañantes en tarjetas');
  await A('acompSet', 'guarda', 700); ok((await PF()).acomp === 'guarda', 'cambio al ángel de la guarda (gratis)');
  ok(!!(await p.$('.yopan[data-tab="comp"] .mascg [data-p="nino"]')), 'el Niño sigue en la lista para volver a elegirlo');
  await p.click('.yopan[data-tab="comp"] .mascg [data-p="nino"]'); await p.waitForTimeout(700); ok((await PF()).acomp === 'nino', 'se vuelve a elegir tocando su tarjeta');
  await A('yoTab', 'pelo');
  ok(await p.evaluate(() => { const b = document.querySelector('.yopan[data-tab="pelo"] .sw [data-p="cpelo|claro"]'); return b && getComputedStyle(b, '::after').content.includes('Castaño claro'); }), 'los colores de pelo con su nombre');
  ok(await p.evaluate(() => { const L = [...document.querySelectorAll('.yopan[data-tab="pelo"] .sw button')].map(b => b.getBoundingClientRect()); return L.every((r, i) => L.every((q, j) => i === j || r.right <= q.left + 1 || q.right <= r.left + 1 || r.bottom + 20 <= q.top || q.bottom + 20 <= r.top)); }), 'los colores no se pisan (con lugar para el nombre)');
  await A('yoTab', 'cuerpo'); ok(await p.evaluate(() => { const s = document.querySelector('.seg.edad'); return s && getComputedStyle(s).display === 'grid' && [...s.querySelectorAll('button')].every(b => b.scrollWidth <= b.clientWidth + 1); }), 'las edades en grilla, sin texto cortado');
  // fogón
  await A('gEjemplo', null, 1500); if (await p.evaluate(() => !!window.DAILY.ACC.cerrarTodo)) await A('cerrarTodo', null, 400);
  await p.evaluate(() => window.DAILY.ir('grupo')); await p.waitForTimeout(1500);
  const fm = await p.evaluate(() => [...document.querySelectorAll('.fogon .fm')].map(e => ({ n: e.innerText.trim(), x: parseFloat(e.style.left), w: e.querySelector('canvas').getBoundingClientRect().width, lejos: e.classList.contains('lejos') })));
  ok(fm.length >= 3 && fm.every(f => Math.abs(f.w - fm[0].w) < 1), 'todos del mismo tamaño ' + JSON.stringify(fm.map(f => f.w)));
  const g = await p.evaluate(() => window.DAILY.get().grupo.L.map(m => ({ n: m.n, rg: +m.rg || 0 })));
  const d = n => Math.abs((fm.find(f => f.n === n) || {}).x - 50);
  const act = g.filter(m => m.n !== 'Peregrino' && fm.some(f => f.n === m.n && !f.lejos)).sort((a, b) => b.rg - a.rg);
  ok(act.length < 2 || d(act[0].n) <= d(act[act.length - 1].n), 'el de más rango, más cerca del fuego que el de menos ' + JSON.stringify(act.map(m => [m.n, m.rg, d(m.n)])));
  ok(fm.filter(f => f.lejos).every(f => fm.filter(q => !q.lejos).every(q => Math.abs(f.x - 50) >= Math.abs(q.x - 50))), 'los que no rezaron en la semana, más lejos');
  await b.close(); const all = [...fails, ...errs]; if (all.length) { console.log('T69 ' + all.join(' | ')); process.exit(1); } console.log('T69 OK'); })();
