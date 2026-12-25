// t68 · Daily 2.39: ropa por separado (arriba, abajo, calzado y sus colores), lo guardado de antes sigue igual, brazos siempre visibles,
// 2.46: la ropa por piezas se sacó (cada skin va entera); esta prueba ya no corre en todo.sh.
// conjuntos enteros, Scaeli+ (se prueba) y la ficha del grupo. El tinte del pelo sin tocar la cara lo verifica herramientas/pelo_verificar.py.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T10:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 450) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  const entrar = async (p, plus, perfil) => { await p.goto(R); await p.evaluate(([pl, pf]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (pf) localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': pf })); }, [plus, perfil]); await p.reload(); await p.waitForTimeout(2300); };
  const lienzo = p => p.evaluate(() => { const c = document.querySelector('#pjsec canvas.pj'); return Array.from(c.getContext('2d').getImageData(0, 0, 128, 128).data); });
  const brazos = d => { let n = 0; for (let y = 60; y < 84; y++) for (const x of [40, 41, 42, 43, 44, 81, 82, 83, 84, 85]) if (d[(y * 128 + x) * 4 + 3]) n++; return n; };
  // 1) lo guardado de antes: el conjunto entero, igual que siempre
  let p = await nueva(); await entrar(p, true, { sx: 'm', prenda: 'campo', pant: 'base' }); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); await A(p, 'yoTab', 'ropa');
  const antes = await lienzo(p);
  ok(await p.evaluate(() => !!document.querySelector('.yopan[data-tab="ropa"] [data-p="arriba|campo"][aria-pressed="true"]') && !!document.querySelector('.yopan[data-tab="ropa"] [data-p="abajo|campo"][aria-pressed="true"]') && !!document.querySelector('.yopan[data-tab="ropa"] [data-p="calzado|campo"][aria-pressed="true"]')), 'el conjunto guardado se ve como sus tres piezas');
  ok(brazos(antes) > 60, 'con la bombacha de campo (conjunto) se ven los brazos: ' + brazos(antes));
  ok(!(await PF(p)).arriba, 'abrir Ropa no cambia nada guardado');
  // 2) elegir piezas sueltas
  await A(p, 'ropaSet', 'arriba|remera'); await A(p, 'ropaSet', 'carriba|azul');
  let pf = await PF(p); ok(pf.arriba === 'remera' && pf.carriba === 'azul' && pf.abajo === 'campo' && pf.calzado === 'campo' && pf.prenda === 'remera:azul', 'al cambiar arriba, abajo y calzado quedan los del conjunto; «prenda» queda para las versiones viejas: ' + JSON.stringify(pf));
  let d1 = await lienzo(p); ok(brazos(d1) > 60 && d1.join() !== antes.join(), 'remera con bombacha: se ve distinto y con brazos');
  await A(p, 'ropaSet', 'calzado|zuecos'); await A(p, 'ropaSet', 'ccalzado|bordo'); await A(p, 'pjSet', 'pant|negro', 700);
  pf = await PF(p); ok(pf.calzado === 'zuecos' && pf.ccalzado === 'bordo' && pf.pant === 'negro', 'calzado y colores se guardan');
  const d2 = await lienzo(p); ok(d2.join() !== d1.join(), 'el dibujo cambia al momento');
  // todas las de arriba con la bombacha de campo: siempre con brazos
  const tops = await p.evaluate(() => [...document.querySelectorAll('.yopan[data-tab="ropa"] [data-p^="arriba|"]')].map(b => b.dataset.p.slice(7)));
  let sinBrazos = []; for (const t of tops) { await A(p, 'ropaSet', 'arriba|' + t, 350); if (brazos(await lienzo(p)) < 40) sinBrazos.push(t); }
  ok(tops.length >= 14 && !sinBrazos.length, 'las ' + tops.length + ' de arriba con bombacha tienen brazos ' + sinBrazos);
  // ella, adulta: también por piezas
  await A(p, 'pjSet', 'sx|f'); await A(p, 'ropaSet', 'abajo|pollera'); await A(p, 'pjSet', 'edad|adulto', 700);
  ok(await p.evaluate(() => !!document.querySelector('.yopan[data-tab="ropa"] [data-p="abajo|pollera"][aria-pressed="true"]')), 'ella, adulta, con pollera por piezas');
  // 2.40: joven adulto con piezas y miniaturas de cada prenda
  await A(p, 'pjSet', 'edad|jadulto', 700);
  ok(await p.evaluate(() => !!document.querySelector('.yopan[data-tab="ropa"] [data-p="abajo|pollera"][aria-pressed="true"]') && document.querySelectorAll('.yopan[data-tab="ropa"] .pzgrid .pzt img').length >= 25), 'joven adulta: piezas con miniaturas');
  // conjunto entero: vuelve al conjunto
  await A(p, 'pjSet', 'edad|joven'); await A(p, 'pjSet', 'prenda|monaguillo', 700); pf = await PF(p);
  ok(pf.prenda === 'monaguillo' && !pf.arriba && !pf.abajo && !pf.calzado, 'elegir un conjunto entero vuelve al conjunto');
  // ficha del grupo
  await A(p, 'ropaSet', 'arriba|alpargatas'); ok(await p.evaluate(() => { const f = window.DAILY.miFicha(); return f.av && f.av.arriba === 'alpargatas'; }), 'la ficha del grupo lleva las piezas');
  await p.context().close();
  // 3) sin Scaeli+: las piezas de Scaeli+ y el color del calzado se prueban
  p = await nueva(); await entrar(p, false, { sx: 'm' }); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(600);
  await A(p, 'ropaSet', 'arriba|campo', 700); ok(!!(await p.$('#probar canvas.pj')) && !(await PF(p)).arriba, 'la camisa a cuadros (Scaeli+) se prueba sin guardarse');
  await p.click('#probar [data-x="no"]'); await A(p, 'ropaSet', 'ccalzado|negro', 700); ok(!!(await p.$('#probar')), 'el color del calzado es de Scaeli+');
  await p.click('#probar [data-x="no"]'); await A(p, 'ropaSet', 'abajo|zuecos', 600); ok((await PF(p)).abajo === 'zuecos', 'la bermuda es gratis');
  await b.close(); const all = [...fails, ...errs]; if (all.length) { console.log('T68 ' + all.join(' | ')); process.exit(1); } console.log('T68 OK'); })();
