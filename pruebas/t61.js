// t61 · Daily 2.29: «Personalizar Hoy» con interruptores; lo que se saca no vuelve (monedas de arriba, novedades del grupo, en curso). Tienda con 5 pestañas a la vista.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort());
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_plus_prueba', '1'); }); await p.reload(); await p.waitForTimeout(1500);
  const hijos = () => p.evaluate(() => [...document.querySelector('#app').children].map(e => e.className.split(' ')[0]));
  ok(await p.$('#app .top .r .tchip, #app .top .r [data-a=tienda]') !== null, 'con «Corazones y monedas», las monedas arriba');
  await p.evaluate(() => window.DAILY.ACC.hoyEditar()); await p.waitForTimeout(500);
  ok((await p.$$('#sheet .hsw')).length > 5, 'interruptores en Personalizar Hoy');
  for (let k = 0; k < 20; k++) { const q = await p.$('#sheet .hsw.on[data-a=hoyQuitar]'); if (!q) break; await q.click(); await p.waitForTimeout(250); }
  for (let k = 0; k < 6; k++) { const q = await p.$('#sheet .hsw.on[data-a=hoyAuto]'); if (!q) break; await q.click(); await p.waitForTimeout(250); }
  ok((await p.$$('#sheet .hsw.on')).length === 0, 'todo destildado');
  await p.evaluate(() => window.DAILY.ACC.cerrar()); await p.waitForTimeout(400);
  // el aviso del Niño Jesús sale solo el 24 y 25 de diciembre
  let h = (await hijos()).filter(x => x !== 'nino-aviso');; ok(JSON.stringify(h) === JSON.stringify(['top', 'hero2', 'card', 'ghost']), 'Hoy queda solo con el inicio: ' + h.join(','));
  ok(await p.$('#app .top .r [data-a=tienda]') === null, 'sin «Corazones y monedas» no quedan las monedas arriba');
  await p.reload(); await p.waitForTimeout(1500); h = (await hijos()).filter(x => x !== 'nino-aviso'); ok(JSON.stringify(h) === JSON.stringify(['top', 'hero2', 'card', 'ghost']), 'y sigue así al volver a abrir');
  await p.evaluate(() => window.DAILY.ACC.hoyEditar()); await p.waitForTimeout(400); await p.click('#sheet .hsw[data-a=hoyFijar][data-p=santo]'); await p.waitForTimeout(400);
  ok(await p.$('#sheet .hsw.on[data-a=hoyQuitar][data-p=santo]') !== null, 'tildar vuelve a ponerlo');
  await p.evaluate(() => { window.DAILY.ACC.cerrar(); window.DAILY.ACC.tienda(); }); await p.waitForTimeout(600);
  const tabs = await p.$$eval('#sheet .ttabs button', L => L.map(e => { const r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1; }));
  ok(tabs.length === 5 && tabs.every(Boolean), 'las 5 pestañas de la Tienda a la vista');
  if (errs.length) fails.push(...errs); await b.close(); if (fails.length) { console.log('T61 ' + fails.join(' | ')); process.exit(1); } console.log('T61 OK'); })();
