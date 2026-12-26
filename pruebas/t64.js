// t64 · Daily 2.35: Navidad. El Niño Jesús llega al leer el Evangelio el 24 o el 25 (desde 2.42, solo con Scaeli+ pagado: lo de sin Scaeli+ y con código lo prueba t70) y queda para siempre; fondo de Belén y pastorcitos de Scaeli+; Scaeli+ sin Scaeli Fit.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async (fecha) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date(fecha + 'T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  const entrar = async (p, plus) => { await p.goto(R); await p.evaluate(pl => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); }, plus); await p.reload(); await p.waitForTimeout(2200); };
  // 1) el 23 no hay aviso y leer el Evangelio no regala nada
  let p = await nueva('2026-12-23'); await entrar(p, false);
  ok(!(await p.$('.nino-aviso')), 'el 23 no está el aviso');
  await A(p, 'evangelio', null, 500); await A(p, 'evOk', null, 600); await A(p, 'cerrar');
  ok(!((await PF(p)).regalos || []).includes('nino2026'), 'el 23 no llega el Niño');
  await p.context().close();
  // 2) el 24, con Scaeli+ pagado: aviso, Evangelio, llega y se ve
  p = await nueva('2026-12-24'); await entrar(p, true);
  ok(!!(await p.$('.nino-aviso')), 'el 24 está el aviso en Hoy');
  await p.click('.nino-aviso'); await p.waitForTimeout(700); ok(await p.evaluate(() => (window.DAILY.get().sheet || {}).view === 'evangelio'), 'el aviso abre el Evangelio');
  await A(p, 'evOk', null, 900); await A(p, 'cerrar', null, 500);
  let pf = await PF(p); ok((pf.regalos || []).includes('nino2026') && pf.acomp === 'nino', 'llega el Niño y queda de acompañante');
  ok(!(await p.$('.nino-aviso')), 'ya no está el aviso');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(900);
  ok(await p.evaluate(() => [...document.querySelectorAll('img.masc')].some(i => /nino\.png/.test(i.src) && i.naturalWidth === 64)), 'se ve junto al personaje (en Yo)');
  await A(p, 'tienda', null, 900); ok(/Niño Jesús/.test(await p.evaluate(() => document.querySelector('#sheet').innerText)) && !!(await p.$('.tfila.regalo')), 'en la Tienda, como regalo');
  await A(p, 'acompSet', 'nino', 600); ok((await PF(p)).acomp !== 'nino', 'se puede quitar'); await A(p, 'acompSet', 'nino', 600); ok((await PF(p)).acomp === 'nino', 'y volver a poner');
  await A(p, 'cerrar');
  // 3) pasa la Navidad: lo sigue teniendo
  const guardado = await p.evaluate(() => localStorage.getItem('scaeli-daily-local')); await p.context().close();
  p = await nueva('2027-01-10'); await p.goto(R); await p.evaluate(g => { localStorage.clear(); localStorage.setItem('scaeli-daily-local', g); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_plus_prueba', '1'); }, guardado); await p.reload(); await p.waitForTimeout(2200);
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(900);
  ok(await p.evaluate(() => [...document.querySelectorAll('img.masc')].some(i => /nino\.png/.test(i.src))), 'en enero lo sigue teniendo');
  await p.context().close();
  // 4) sin haberlo recibido, en enero no se puede elegir
  p = await nueva('2027-01-10'); await entrar(p, true); await A(p, 'acompSet', 'nino', 600); ok((await PF(p)).acomp !== 'nino', 'sin el regalo no se puede elegir');
  ok(!(await p.$('.nino-aviso')), 'en enero no hay aviso');
  // 5) Scaeli+: fondo de Belén, pastorcitos y sin Scaeli Fit
  await A(p, 'fondoElegir', null, 900); ok(!!(await p.$('.fondo[data-p="fon_belen"]')) && /Noche de Belén/.test(await p.evaluate(() => document.querySelector('#sheet').innerText)), 'está el fondo Noche de Belén');
  ok(await p.evaluate(async () => (await fetch('assets/ilus/daily_fon_belen.png')).ok), 'está su imagen'); await A(p, 'cerrar');
  await A(p, 'pjSet', 'prenda|pastor', 800); ok((await PF(p)).prenda === 'pastor', 'se viste de pastorcito');
  await p.evaluate(() => window.DAILY.openSheet({ view: 'plus' })); await p.waitForTimeout(700);
  const t = await p.evaluate(() => document.querySelector('#sheet').innerText); ok(!/Scaeli Fit/.test(t) && !/juego/i.test(t), '2.47: Scaeli+ sin Scaeli Fit ni promoción del juego');
  await b.close(); const all = [...fails, ...errs]; if (all.length) { console.log('T64 ' + all.join(' | ')); process.exit(1); } console.log('T64 OK'); })();
