// t70 · Daily 2.42: el Niño Jesús es solo de Scaeli+ pagado (no con código ni sin Scaeli+); a todos, el 24 y el 25, al leer el
// Evangelio, la ropa de pastorcito, que se elige y se ve sin Scaeli+.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-24T10:00:00-03:00'));
  const A = async (a, q, ms = 500) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async () => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  const entrar = async (plus, perfil) => { await p.goto(R); await p.evaluate(([pl, pf]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', pl); localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': pf })); }, [plus, perfil]); await p.reload(); await p.waitForTimeout(2300); await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(600); };
  const leer = async () => { await A('evangelio', null, 700); await A('evOk', null, 900); await p.evaluate(() => window.DAILY.closeSheet && window.DAILY.closeSheet()); await p.waitForTimeout(300); };
  const comp = async () => { await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); await A('yoTab', 'comp'); return !!(await p.$('.yopan[data-tab="comp"] .mascg [data-p="nino"]')); };
  // sin Scaeli+
  await entrar(null, { sx: 'm' });
  let av = await p.textContent('.nino-aviso').catch(() => ''); ok(/pastorcito/.test(av) && !/Niño/.test(av), 'sin Scaeli+, el aviso de Hoy regala el pastorcito');
  await leer(); let pf = await PF(); ok((pf.regalos || []).includes('pastor2026') && !(pf.regalos || []).includes('nino2026') && pf.acomp !== 'nino', 'al leer el Evangelio recibe el pastorcito y no el Niño');
  ok(!(await p.$('.nino-aviso')), 'y el aviso se va');
  ok(!(await comp()), 'el Niño no está en Compañía');
  await A('yoTab', 'ropa'); const t = await p.$('.yopan[data-tab="ropa"] [data-p^="prenda|pastor"]'); ok(t && !(await t.$('.pzl')) && !(await t.evaluate(b => b.classList.contains('lock'))), 'el pastorcito sin candado en Ropa');
  await t.click(); await p.waitForTimeout(800); pf = await PF(); ok(/^pastor/.test(pf.prenda || '') && !(await p.$('#probar')), 'se lo pone sin Scaeli+ (sin «Probátelo»)');
  await A('yoTab', 'pelo'); await A('yoTab', 'ropa'); ok(await p.evaluate(() => { const b = document.querySelector('.yopan[data-tab="ropa"] [data-p^="prenda|pastor"]'); return b && b.querySelector('span').textContent === 'Pastorcito de Belén' && b.querySelectorAll('.pzp').length === 1; }), 'una sola estrella y el nombre limpio');
  // Scaeli+ con código y el Niño que ya había recibido
  await entrar('code', { sx: 'f', regalos: ['nino2026'], acomp: 'nino' });
  ok(!(await p.$('#app img.masc[src*="nino"]')), 'con código, el Niño guardado no se ve');
  ok(!(await p.$('.nino-aviso')), 'y tiene el pastorcito (ya había recibido el regalo)');
  ok(!(await comp()), 'ni está en Compañía');
  // Scaeli+ pagado
  await entrar('1', { sx: 'm' });
  av = await p.textContent('.nino-aviso').catch(() => ''); ok(/Niño Jesús/.test(av), 'con Scaeli+ pagado, el aviso ofrece al Niño');
  await leer(); pf = await PF(); ok((pf.regalos || []).includes('nino2026') && (pf.regalos || []).includes('pastor2026') && pf.acomp === 'nino', 'recibe al Niño y el pastorcito');
  ok(await comp(), 'el Niño en Compañía');
  // el 26 ya no hay regalo
  await p.clock.setFixedTime(new Date('2026-12-26T10:00:00-03:00')); await entrar(null, { sx: 'm' }); ok(!(await p.$('.nino-aviso')), 'el 26 no hay aviso');
  await leer(); ok(!((await PF()).regalos || []).includes('pastor2026'), 'ni regalo');
  await b.close(); const E = errs.filter(e => !/firebase|gstatic|googleapis/i.test(e));
  if (fails.length || E.length) { console.log('T70 ' + fails.concat(E.slice(0, 3)).join(' | ')); process.exit(1); } console.log('T70 OK'); })();
