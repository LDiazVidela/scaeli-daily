// t58 · Daily 2.21: acompañantes de Scaeli+ (elegir, verse junto al personaje, candado sin Plus, Tienda).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-13T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  const entrar = async (p, plus) => { await p.goto(R); await p.evaluate(pl => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); }, plus); await p.reload(); await p.waitForTimeout(2200); };
  // 1) sin Plus: candado, no se guarda, abre Scaeli+
  let p = await nueva(); await entrar(p, false);
  await A(p, 'acompSet', 'miguel', 700); ok(!(await PF(p)).acomp, 'sin Scaeli+ no se guarda el acompañante'); ok(!!(await p.$('#probar img.masc[src*="miguel"]')), 'sin Scaeli+ se lo prueba (2.36)'); await p.click('#probar [data-x="plus"]'); await p.waitForTimeout(500); ok(await p.$('#sheet') !== null, 'y «Quedátelo» abre la hoja de Scaeli+');
  await p.close();
  // 2) con Plus: elegir, verse en Hoy y en Yo, quitar
  p = await nueva(); await entrar(p, true);
  await A(p, 'acompSet', 'lujan', 700); ok((await PF(p)).acomp === 'lujan', 'con Scaeli+ se guarda');
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(900);
  ok(await p.$('.hero2 .pjbtn img.masc[src*="acompanantes/lujan"]') !== null, 'se ve junto al personaje en Hoy');
  const ld = await p.$eval('.hero2 .pjbtn img.masc', e => e.complete && e.naturalWidth === 64); ok(ld, "la imagen carga (128 px)");
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(900);
  ok(await p.$('#pjsec img.masc') !== null, 'se ve en Yo'); ok((await p.$$('.yopan[data-tab="comp"] .mascg [data-a="acompSet"]:not([data-v="nino"])')).length === 16, 'Yo ofrece Ninguno + 15');
  await A(p, 'acompSet', 'lujan', 600); ok(!(await PF(p)).acomp, 'tocarlo de nuevo lo quita');
  // 3) Tienda
  await A(p, 'tienda', null, 700); ok((await p.$$('#sheet .tfila img.acimg')).length === 15, 'la Tienda muestra los 15 acompañantes');
  await b.close(); const todo = errs.concat(fails); if (todo.length) { console.log(todo.join('\n')); process.exit(1); } console.log('t58 OK'); })();
