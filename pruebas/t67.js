// t67 · Daily 2.38: pelo gratis, ángel gratis, acompañantes por misión, misiones especiales de la semana y puntos explicados, tildes en Rezar, Grupo sin chat directo.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-23T15:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PF = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  const entrar = async (p, datos) => { await p.goto(R); await p.evaluate(d => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_prueba_mis', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, datos); await p.reload(); await p.waitForTimeout(2300); };
  // datos: 10 días con Evangelio (del 14 al 23), el 21 al 23 también Rosario, Misa, oraciones y santo
  const D = { 'daily_settings/profile': { sx: 'm' } };
  for (let i = 14; i <= 23; i++) D['daily_days/2026-12-' + i] = { e: true };
  for (const i of [21, 22, 23]) Object.assign(D['daily_days/2026-12-' + i], { r: true, rn: 1, misa: true, m: true, s: true });
  let p = await nueva(); await entrar(p, D);
  // pelo gratis
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(600);
  ok(!(await p.$('#app [data-p^="cpelo|"].lock')), 'los colores de pelo no tienen candado');
  await A(p, 'pjSet', 'cpelo|rubio', 700); ok((await PF(p)).cpelo === 'rubio' && !(await p.$('#probar')), 'sin Scaeli+ se elige el pelo rubio');
  ok(await p.evaluate(() => window.DAILY.get().profile.cpelo === 'rubio'), 'y queda puesto');
  // ángel gratis y José ganado por misión
  await A(p, 'acompSet', 'guarda', 600); ok((await PF(p)).acomp === 'guarda' && !!(await p.$('#pjsec img.masc[src*="guarda"]')), 'el ángel de la guarda es gratis');
  await A(p, 'acompSet', 'jose', 600); ok((await PF(p)).acomp === 'jose', 'San José se gana con 10 Evangelios');
  await A(p, 'acompSet', 'lujan', 700); ok((await PF(p)).acomp === 'jose' && /Rezá 30 Rosarios/.test(await p.evaluate(() => (document.getElementById('probar') || {}).innerText || '')), 'la Virgen de Luján muestra su misión (3 de 30)');
  if (await p.$('#probar')) await p.click('#probar [data-x="no"]');
  await A(p, 'tienda', null, 800); const t = await p.evaluate(() => document.querySelector('#sheet').innerText);
  ok(/Gratis/.test(t) && /Ganado/.test(t) && /Misión: Rezá 30 Rosarios · 3 de 30/.test(t), 'en la Tienda: gratis, ganado y misión con progreso'); await A(p, 'cerrar');
  // misiones especiales y puntos
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(600);
  ok(!!(await p.$('#app .misc')) && /Misiones especiales de la semana/.test(await p.evaluate(() => document.querySelector('#app .misc').textContent)), 'en Hoy están las misiones especiales');
  await A(p, 'comoFunciona', null, 700);
  { const tx = await p.evaluate(() => document.querySelector('#sheet').textContent); const pts = +((tx.match(/(\d+) puntos en los últimos 30 días/) || [])[1] || 0); const hechas = (await p.$$('#sheet .misf.ok')).length;
    ok(hechas >= 1 && pts - 20 * hechas >= 159 && pts - 20 * hechas <= 200, 'las misiones cumplidas suman al rango: ' + pts + ' con ' + hechas + ' cumplidas'); } const c = await p.evaluate(() => document.querySelector('#sheet').textContent);
  ok(/Cómo sumás puntos/.test(c) && /\+20 por cada misión especial/.test(c) && /Misiones especiales de la semana/.test(c), 'Tu rango explica los puntos y muestra las misiones'); await A(p, 'cerrar');
  // tildes en Rezar
  await p.evaluate(() => window.DAILY.ir('rezar')); await p.waitForTimeout(700);
  const h = await p.$$eval('#app .cov.hecho', l => l.map(e => e.dataset.a)); ok(['misa', 'oraciones', 'santoral', 'rosario', 'evangelio'].every(k => h.includes(k)), 'tienen tilde la Misa, las oraciones, el santoral, el Rosario y el Evangelio: ' + h);
  // Grupo: el botón de abajo no abre el chat
  await A(p, 'gEjemplo', null, 1500); if (await p.evaluate(() => !!window.DAILY.ACC.cerrarTodo)) await A(p, 'cerrarTodo', null, 400);
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(400); await p.click('.nav button[data-view="grupo"]'); await p.waitForTimeout(1000);
  ok(await p.evaluate(() => window.DAILY.get().view === 'grupo' && !window.DAILY.get().sheet) && !!(await p.$('.fogon')), 'Grupo abre la pantalla del grupo (el fogón), no el chat');
  // ropa nueva
  await A(p, 'pjSet', 'prenda|alpargatas', 700); ok((await PF(p)).prenda === 'alpargatas', 'jean y alpargatas, gratis');
  await A(p, 'pjSet', 'prenda|campo', 700); ok((await PF(p)).prenda !== 'campo' && !!(await p.$('#probar')), 'la bombacha de campo es de Scaeli+ (se prueba)');
  await b.close(); const all = [...fails, ...errs]; if (all.length) { console.log('T67 ' + all.join(' | ')); process.exit(1); } console.log('T67 OK'); })();
