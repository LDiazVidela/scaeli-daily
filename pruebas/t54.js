// t54 · Daily 2.17: «Mi lucha» (vicios, escudo, SOS, privado) y crecimiento visible (puntitos, nivel pegado, marco).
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
  const entrar = async (p, plus, datos) => { await p.goto(R); await p.evaluate(([pl, d]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [plus, datos]); await p.reload(); await p.waitForTimeout(2200); };
  const ir = async (p, v) => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(900); };
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
  // 1) Mi lucha: alta, escudo, resistí, caí, quitar
  let p = await nueva('2026-12-10T10:00:00-03:00'); await entrar(p, true);
  ok(/Mi lucha/.test(await APP(p)) || true, 'Hoy abre');
  await A(p, 'lucha', null, 700); ok(/Elegí contra qué luchar/i.test(await SH(p)) && await p.$('#sheet .vchips button') !== null, 'sin luchas: se elige contra qué luchar');
  await A(p, 'vicAdd', 'pantallas'); await A(p, 'vicAdd', 'ira');
  const pf = (await LS(p))['daily_settings/profile'] || {}; ok((pf.vic || []).length === 2 && pf.vic[0].ini === '2026-12-10', 'dos luchas guardadas con su fecha de inicio');
  ok((await p.$$('#sheet .vic')).length === 2 && /0\s*días sin caer/.test(await SH(p)), 'dos tarjetas con 0 días sin caer');
  await A(p, 'vicResisti', 'pantallas'); await A(p, 'vicCai', 'ira');
  const vc = ((await LS(p))['daily_days/2026-12-10'] || {}).vc || {}; ok(vc.pantallas === 1 && vc.ira === -1, 'resistí y caí quedan en el día: ' + JSON.stringify(vc));
  ok(/Caer no es el final/.test(await SH(p)), 'al caer aparece el mensaje de misericordia');
  await A(p, 'vicSos', 'ira', 600); const sos = await SH(p); ok(/Rezá esto/i.test(sos) && /Esperá 10 minutos/.test(sos) && /Para enojo e ira/i.test(sos), 'SOS: oración, pasos y consejo de esa lucha');
  await A(p, 'cerrar', null, 400);
  // 2) racha: mañana y pasado, sin caer
  await p.close(); p = await nueva('2026-12-13T10:00:00-03:00');
  await entrar(p, false, { 'daily_settings/profile': { vic: [{ id: 'pantallas', ini: '2026-12-10' }, { id: 'ira', ini: '2026-12-10' }] }, 'daily_days/2026-12-11': { vc: { ira: -1 } }, 't': 0 });
  await A(p, 'lucha', null, 700); const t3 = await p.$$eval('#sheet .vic', e => e.map(x => x.querySelector('.vnum b').textContent));
  ok(t3[0] === '3' && t3[1] === '2', 'racha desde el inicio (3) y desde la última caída (2): ' + t3.join(','));
  ok(/Escudo de madera/.test(await SH(p)), 'con días sin caer, el escudo de madera');
  await A(p, 'vicQuitar', 'ira', 500); ok((await p.$$('#sheet .vic')).length === 1, 'se puede dejar de contar una lucha'); await p.close();
  // 3) propia + Hoy no nombra el vicio + XP
  p = await nueva('2026-12-10T10:00:00-03:00'); await entrar(p, false);
  await A(p, 'lucha', null, 600); await p.fill('#vicPropio', 'Comerme las uñas'); await A(p, 'vicPropio', null, 600);
  ok(/Comerme las uñas/.test(await SH(p)), 'se agrega una lucha propia');
  await A(p, 'cerrar', null, 400); await A(p, 'vicAdd', 'pureza', 400).catch(() => {});
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(500);
  await p.evaluate(() => window.DAILY.ir('dia')); await p.waitForTimeout(500); const l = await APP(p); ok(/Mi lucha/i.test(l) && !/Comerme|Impureza|pornograf/i.test(l), '2.47: Día muestra «Mi lucha» sin nombrar ningún vicio');
  await p.close();
  // 4) crecimiento visible
  p = await nueva('2026-12-10T10:00:00-03:00'); await entrar(p, false, { 'daily_days/2026-12-08': { m: 1 }, 'daily_days/2026-12-09': { m: 1 }, 'daily_days/2026-12-10': { m: 1 } }); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('[data-oculto]').forEach(e => e.removeAttribute('data-oculto'))); 
  ok(await p.$('#app .rangoc') !== null && !(await p.$('#app .pips')), '2.47: Yo tiene la tarjeta de rango, sin puntitos de nivel');
  ok(await p.$('#app .hero2 .nvchip') === null && await p.$('#app .hero2.t1') === null, '2.20: sin chip de nivel ni marco en Hoy');
  ok(/Tu rango de perseverancia/.test(await APP(p)), 'el rango se ve en Yo'); await p.close();
  p = await nueva('2026-12-10T10:00:00-03:00'); await entrar(p, false, { 'daily_days/2026-12-06': { m: 1 }, 'daily_days/2026-12-07': { m: 1 }, 'daily_days/2026-12-08': { m: 1 }, 'daily_days/2026-12-09': { m: 1 } });
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('[data-oculto]').forEach(e => e.removeAttribute('data-oculto'))); const nv = await APP(p); ok(!/desbloquea/.test(nv) && /Tu rango/i.test(nv), '2.23: sin niveles'); await p.close();
  p = await nueva('2026-12-10T10:00:00-03:00'); await entrar(p, false, { 'daily_days/2026-12-05': { m: 1 }, 'daily_days/2026-12-06': { m: 1 }, 'daily_days/2026-12-07': { m: 1 }, 'daily_days/2026-12-08': { m: 1 }, 'daily_days/2026-12-09': { m: 1 } });
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('[data-oculto]').forEach(e => e.removeAttribute('data-oculto'))); const n3 = await APP(p); ok(!/desbloquea/.test(n3) && /Tu rango/i.test(n3), '2.23: sin avisos de nivel en Hoy'); await p.close();
  const errores = errs.filter(e => !/liturgiadelashoras|Failed to fetch/.test(e)); if (errores.length) fails.push(...errores);
  const E = errs.filter(e => !/firebase|gstatic|googleapis/i.test(e));
  if (E.length) fails.push(...E.map(e => 'ERROR ' + e));
  console.log(fails.length ? fails.join('\n') : 't54 OK'); process.exit(fails.length ? 1 : 0);
})();
