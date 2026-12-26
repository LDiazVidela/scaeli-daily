// t65 · Daily 2.36: «Acomodar» (mover y agrandar personaje y acompañante, por fondo) y «Probátelo» (lo de Scaeli+ se prueba sin guardarse).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  const entrar = async (p, plus) => { await p.goto(R); await p.evaluate(pl => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); }, plus); await p.reload(); await p.waitForTimeout(2200); };
  const tr = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? [e.style.translate || '', e.style.scale || ''] : null; }, sel);
  // 1) Acomodar, sin Scaeli+
  let p = await nueva(); await entrar(p, false); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700);
  ok(!!(await p.$('#pjsec .acolap')), 'en Yo está «Acomodar»');
  await p.click('#pjsec .acolap'); await p.waitForTimeout(400); ok(!!(await p.$('#acobar')) && await p.evaluate(() => document.getElementById('pjsec').classList.contains('acomodando')), 'abre el modo de acomodar');
  const r = await (await p.$('#pjsec')).boundingBox(); await p.mouse.move(r.x + r.width * .6, r.y + r.height * .6); await p.mouse.down(); await p.mouse.move(r.x + r.width * .35, r.y + r.height * .55, { steps: 6 }); await p.mouse.up();
  await p.evaluate(() => { const i = document.querySelector('#acobar input'); i.value = 80; i.dispatchEvent(new Event('input')); });
  let t = await tr(p, '#pjsec canvas.pj'); ok(/^-/.test(t[0]) && t[1] === '0.8', 'se mueve y se achica mientras lo acomodás');
  await p.click('#acobar [data-x="listo"]'); await p.waitForTimeout(1500);
  let pf = await PF(p); const v = Object.values(pf.acomodo || {})[0]; ok(v && v.x < -0.15 && v.s === 0.8, 'se guarda para ese fondo ' + JSON.stringify(v));
  ok(!(await p.$('#acobar')), 'se cierra la barra');
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(700); t = await tr(p, '.hero2 canvas.pj'); ok(/^-/.test(t[0]) && t[1] === '0.8', 'en Hoy también queda acomodado');
  await p.reload(); await p.waitForTimeout(2200); t = await tr(p, '.hero2 canvas.pj'); ok(t && /^-/.test(t[0]), 'sigue acomodado al volver a abrir');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(600); await p.click('#pjsec .acolap'); await p.waitForTimeout(300); await p.click('#acobar [data-x="reset"]'); await p.waitForTimeout(500);
  ok(!Object.keys((await PF(p)).acomodo || {}).length, '«Volver a como estaba» lo borra'); t = await tr(p, '#pjsec canvas.pj'); ok(t[1] === '1' && /^0(\.0)?px( 0(\.0)?px)?$/.test(t[0]), 'y vuelve al lugar de siempre ' + t);
  // 2) Probátelo, sin Scaeli+
  await A(p, 'pjSet', 'prenda|gaucho', 900); ok(!!(await p.$('#probar canvas.pj')) && /Gaucho/.test(await p.evaluate(() => document.getElementById('probar').innerText)), 'la ropa de Scaeli+ se prueba');
  ok((await PF(p)).prenda !== 'gaucho', 'y no se guarda');
  await p.click('#probar [data-x="no"]'); ok(!(await p.$('#probar')), '«Ahora no» la cierra');
  await A(p, 'acompSet', 'brochero', 700); ok(!!(await p.$('#probar img.masc[src*="brochero"]')), 'el acompañante se prueba'); await p.click('#probar [data-x="no"]');
  await A(p, 'fondoElegir', null, 800); await p.click('.fondo.plus[data-p="fon_belen"]'); await p.waitForTimeout(600);
  ok(!!(await p.$('#probar img.bg[src*="daily_fon_belen"]')), 'el fondo se prueba'); await p.click('#probar [data-x="plus"]'); await p.waitForTimeout(600);
  ok(!(await p.$('#probar')) && (await p.evaluate(() => (window.DAILY.get().sheet || {}).view)) === 'plus', '«Quedátelo» abre Scaeli+'); ok((await PF(p)).fondo !== 'fon_belen', 'el fondo no se guardó');
  await p.context().close();
  // 3) con Scaeli+ se pone directo y hay posición de entrada en Luján
  p = await nueva(); await entrar(p, true); await A(p, 'pjSet', 'prenda|gaucho', 700); ok(!(await p.$('#probar')) && (await PF(p)).prenda === 'gaucho', 'con Scaeli+ se pone directo');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(600); await A(p, 'fondoSet', 'plus_escalera', 900); t = await tr(p, '#pjsec canvas.pj'); ok(t && !/^-/.test(t[0]) && !/^0(\.0)?px/.test(t[0]), 'en la escalera al cielo el personaje va a un costado (posición de entrada) ' + t);
  await p.context().close();
  // 4) 2.37: los fondos que son portada salen del personaje; quien tenía uno pasa a su reemplazo (también lo comprado con monedas)
  p = await nueva(); await p.goto(R); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': { sx: 'm', fondo: 'evangelio' }, 'daily_settings/premios': { items: ['fon:horas', 'ros:coral'] } })); }); await p.reload(); await p.waitForTimeout(2500);
  pf = await PF(p); ok(pf.fondo === 'fon_quebrada', 'La Palabra pasa a la Capilla de la Quebrada ' + pf.fondo);
  const it = ((await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))))['daily_settings/premios'] || {}).items || []; ok(it.includes('fon:fon_jardin') && it.includes('ros:coral') && !it.includes('fon:horas'), 'el claustro comprado pasa al claustro con fuente');
  await A(p, 'fondoElegir', null, 800); const ks = await p.$$eval('#sheet .fondo', l => l.map(e => e.dataset.p));
  ok(!['horas', 'luminosos', 'gloriosos', 'gozosos', 'evangelio', 'dolorosos', 'santo', 'misa', 'oraciones'].some(k => ks.includes(k)) && ks.includes('fon_jardin') && ks.includes('manana'), 'ya no están los fondos que son portada');
  await b.close(); const all = [...fails, ...errs]; if (all.length) { console.log('T65 ' + all.join(' | ')); process.exit(1); } console.log('T65 OK'); })();
