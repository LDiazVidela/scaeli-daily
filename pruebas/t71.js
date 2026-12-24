// t71 · Daily 2.43/2.44: el fogón en ronda sin nombres ni velitas y la medalla de constancia (el personaje volvió al de 2.42).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|firebase|gstatic|googleapis/i.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2027-01-14T10:00:00-03:00'));
  const A = async (a, q, ms = 500) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const entrar = async (plus, perfil) => { await p.goto('http://localhost:8765/index.html'); await p.evaluate(([pl, pf]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', pl); localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': pf })); }, [plus, perfil]); await p.reload(); await p.waitForTimeout(2300); };
  const PF = async () => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  // píxeles de un personaje (en la página)
  const px = (pf) => p.evaluate(async pf => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); await new Promise(r => setTimeout(r, 400)); const im = PJ.cuadro(pf, 0); return im ? Array.from(im.data) : null; }, pf);
  // 7 · el fogón en ronda, sin nombres
  await entrar(null, { sx: 'm' }); await A('gEjemplo', null, 1500); if (await p.evaluate(() => !!window.DAILY.ACC.cerrarTodo)) await A('cerrarTodo', null, 400);
  await p.evaluate(() => window.DAILY.ir('grupo')); await p.waitForTimeout(1500);
  const fm = await p.evaluate(() => { const ban = document.querySelector('.sbanner.gban'), B = ban.getBoundingClientRect(); return [...ban.querySelectorAll('.fogon .fm')].map(e => { const r = e.querySelector('canvas').getBoundingClientRect(); return { t: e.innerText.trim(), x: (r.left + r.width / 2 - B.left) / B.width, y: (r.bottom - B.top) / B.height, w: r.width, l: r.left, r: r.right, top: r.top, b: r.bottom }; }); });
  ok(fm.length >= 3 && fm.every(f => !f.t), 'en el fogón no hay nombres: ' + fm.map(f => f.t).join('|'));
  ok(!(await p.$('.fogon .fv')), 'sin velitas');
  ok(fm.every(f => Math.abs(f.w - fm[0].w) < 1), 'todos del mismo tamaño');
  ok(fm.some(f => f.x < .5) && fm.some(f => f.x > .5) && fm.every(f => !(Math.abs(f.x - .5) < .1 && f.y > .8)), 'en ronda, nadie delante del fuego');
  const pisa = fm.some((f, i) => fm.some((g, j) => i < j && Math.abs(f.x - g.x) * 358 < f.w * .3 && Math.abs(f.y - g.y) * 270 < f.w * .6));   // la figura ocupa un tercio del cuadro
  ok(!pisa, 'no se tapan entre ellos');
  // 8 · medalla: si el grupo va primero, la gana (una vez por semana) y se ve en la portada
  await p.evaluate(() => { const g = document.querySelector('.sbanner.gban .gt'); const s = [...g.querySelectorAll('*')].find(e => /\d+\.º de \d+ grupos/.test(e.textContent) && ![...e.children].some(c => /grupos/.test(c.textContent))); s.textContent = s.textContent.replace(/\d+\.º de/, '1.º de'); window.__medalla(); window.__medalla(); });
  await p.waitForTimeout(500);
  const pf = await PF(); const gid = await p.evaluate(() => window.DAILY.get().grupo.gid);
  ok(pf.medallas && Array.isArray(pf.medallas[gid]) && pf.medallas[gid].length === 1, 'primero en constancia: medalla guardada ' + JSON.stringify(pf.medallas || {}));
  ok(await p.evaluate(() => /Medalla de constancia/.test((document.querySelector('.sbanner.gban .gmed') || {}).textContent || '')), 'y se ve en la portada del grupo');
  await b.close(); const E = errs.filter(e => !/firebase|gstatic|googleapis/i.test(e));
  if (fails.length || E.length) { console.log('T71 ' + fails.concat(E.slice(0, 3)).join(' | ')); process.exit(1); } console.log('T71 OK'); })();
