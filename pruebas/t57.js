// t57 · Daily 2.20: estado de vida solo con su ropa, Mi lucha directo en Hoy, sin calendario, sin marco, Tienda con vista previa.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-13T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  const APP = p => p.evaluate(() => document.querySelector('#app').innerText);
  const entrar = async (p, datos) => { await p.goto(R); await p.evaluate(d => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, datos); await p.reload(); await p.waitForTimeout(2200); };
  // 1) estado de vida
  let p = await nueva(); await entrar(p, { 'daily_settings/profile': { sx: 'm' } });
  await A(p, 'pjSet', 'estado|sacerdote', 700); let pf = await PF(p); ok(['clergyman', 'sotana'].includes(pf.prenda), 'sacerdote: pasa solo a ropa de sacerdote (' + pf.prenda + ')');
  await A(p, 'pjSet', 'prenda|remera:gris', 500); ok(['clergyman', 'sotana'].includes((await PF(p)).prenda), 'sacerdote no puede ponerse ropa laica');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(800); const chips = await p.$$eval('#app button[data-a="pjSet"][data-p^="prenda|"]', e => e.map(x => x.textContent.trim()));
  ok(chips.length >= 1 && chips.every(x => /Sotana|Clergyman/.test(x)), 'en Yo solo se ofrece Sotana/Clergyman: ' + chips.join(','));
  await A(p, 'pjSet', 'estado|laico', 600); ok((await PF(p)).prenda === 'base', 'al volver a laico, ropa de laico');
  await p.close();
  // 2) religiosa
  p = await nueva(); await entrar(p, { 'daily_settings/profile': { sx: 'f' } });
  await A(p, 'pjSet', 'estado|religioso', 700); ok(['consagrada', 'caridad', 'dominica', 'carmelita'].includes((await PF(p)).prenda), 'religiosa: pasa a hábito');
  await A(p, 'pjSet', 'prenda|vestido', 400); ok(['consagrada', 'caridad', 'dominica', 'carmelita'].includes((await PF(p)).prenda), 'religiosa no se viste de laica');
  await p.close();
  // 3) Hoy a medida de antes: igual aparece Mi lucha y la vida; sin marco ni chip; sin calendario
  p = await nueva(); await entrar(p, { 'daily_settings/profile': { hoyW: ['santo'] } });
  const hoy = await APP(p); ok(/Mi lucha/i.test(hoy) && !!(await p.$('#app .rgh .rgcor')), 'Hoy con widgets viejos suma Mi lucha, y los corazones van junto al rango (2.51)');
  ok(await p.$('.nvchip') === null && !(await p.$eval('.hero2', e => /\bt\d\b/.test(e.className))), 'sin chip de nivel ni marco de color');
  ok(!/Nivel \d+ · /.test(hoy) && (hoy.match(/Tu rango/gi) || []).length === 1 && (await p.$$('#app .card.rgh')).length === 1, '2.51: en Hoy, un solo rango');
  const hx = await p.$eval('.hero2 .pjbtn', e => { const r = e.getBoundingClientRect(), h = e.parentElement.getBoundingClientRect(); return Math.abs((r.left + r.width / 2) - (h.left + h.width / 2)); }); ok(hx < 6, 'el personaje está centrado (' + hx.toFixed(1) + 'px)');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); ok(!/Mi lucha/.test(await APP(p)), 'Mi lucha ya no está en Yo');
  await p.evaluate(() => window.DAILY.ir('dia')); await p.waitForTimeout(700); ok(!/Google Calendar/i.test(await APP(p)), 'sin calendario en Día');
  // 4) Tienda con vista previa de ropa
  await A(p, 'tienda', null, 700); const n = await p.$$('#sheet .tcard canvas.pj'); ok(n.length >= 2, 'la Tienda muestra la ropa de Scaeli+ con vista previa');
  await b.close(); const todo = errs.concat(fails); if (todo.length) { console.log(todo.join('\n')); process.exit(1); } console.log('t57 OK'); })();
