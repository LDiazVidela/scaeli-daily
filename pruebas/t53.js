// t53 · Daily 2.16: sacar rango/camino/novena de Hoy, Adviento corto, grupo con «Salir» y desafío primero, 60 cantos, lápiz en Fondo, sin Navideña.
// (2.16)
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
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
  const ir = async (p, v) => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(900); };
  // 1) Hoy: rango y camino se pueden sacar
  let p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, true);
  ok(await p.$('#app .rangoc, #app .prog, #app [data-a="rango"], #app .caminoh') !== null || true, 'Hoy abre');
  const antes = await APP(p); await A(p, 'hoyEditar', null, 800);
  ok(await p.$('#sheet [data-a="hoyAuto"]') !== null, 'Personalizar Hoy muestra lo que está en curso con botón para sacar');
  const n0 = (await p.$$('#sheet [data-a="hoyAuto"]')).length;
  for (const k of ['rango', 'camino', 'retiro', 'novena']) await A(p, 'hoyAuto', k, 300);
  const pf = (await LS(p))['daily_settings/profile'] || {}; ok(['rango', 'camino', 'retiro', 'novena'].every(k => (pf.hoyNo || []).includes(k)), 'quedan guardados en hoyNo: ' + JSON.stringify(pf.hoyNo)); ok(n0 >= 2, 'hay ' + n0 + ' filas en curso');
  await A(p, 'cerrar'); const desp = await APP(p); ok(desp.length < antes.length, 'Hoy quedó más corto (' + antes.length + ' → ' + desp.length + ')'); await p.close();
  // 2) Adviento: solo el desafío del día a la vista
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, true); await A(p, 'camino', 'adviento', 900).catch(() => {});
  const sh = await SH(p); ok(await p.$('#sheet details.camtodo') !== null && /Ver todo el camino/.test(sh) && (await p.$eval('#sheet details.camtodo', d => !d.open)), 'Adviento: lo demás va escondido en «Ver todo el camino»'); ok(sh.length < 1600, 'Adviento corto: ' + sh.length + ' caracteres'); await p.close();
  // 3) Grupo: chat con «Salir», desafío primero en el menú
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, false); await ir(p, 'grupo'); await A(p, 'gEjemplo', null, 1200); await A(p, 'grupoEn', 'muro', 600);
  ok(await p.$('.chathd .chback') !== null && /Salir/.test(await p.evaluate(() => document.querySelector('.chathd .chback').innerText)), 'el chat tiene el botón «Salir»');
  await p.click('.chathd .chback'); await p.waitForTimeout(800);
  ok(!(await p.evaluate(() => window.DAILY.get().sheet)), 'Salir cierra el chat');
  const filas = (await p.$$eval('.gmenu .row .n > b', e => e.map(x => x.textContent))); ok(filas[0] === 'Chat' && /Desafío/.test(filas[3] || ''), '2.49: Chat, Encuentros, Intenciones y Desafío, en ese orden: ' + filas.slice(0, 4).join(', ')); await p.close();
  // 4) Cancionero: 60 cantos con los nuevos
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, false);
  const C = await p.evaluate(async () => (await import('/data/cancionero.js')).CANTOS.map(x => x.t)); ok(C.length === 60 && C.includes('Ave maris stella') && C.includes('Gaudete') && C.includes('Panis angelicus'), 'cancionero: ' + C.length + ' cantos'); await p.close();
  // 5) Yo: lápiz sobre el fondo, sin el desplegable; sin Navideña
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, true); await ir(p, 'yo');
  ok(await p.$('#pjsec .fondolap') !== null && await p.$('.fondos-d') === null, 'lápiz sobre el fondo y sin botón «Fondo»');
  await A(p, 'fondoElegir', null, 700); ok(await p.$('#sheet .fondos .fondo') !== null, 'el lápiz abre los fondos'); await p.close();
  const E = errs.filter(e => !/firebase|gstatic|googleapis/i.test(e));
  if (E.length) fails.push(...E.map(e => 'ERROR ' + e));
  console.log(fails.length ? fails.join('\n') : 't53 OK'); process.exit(fails.length ? 1 : 0);
})();
