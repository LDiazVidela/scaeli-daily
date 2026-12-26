// t61 · Daily 2.29: «Personalizar Hoy» con interruptores; lo que se saca no vuelve (monedas de arriba, novedades del grupo, en curso). Tienda con 5 pestañas a la vista.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort());
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_plus_prueba', '1'); }); await p.reload(); await p.waitForTimeout(1500);
  const hijos = () => p.evaluate(() => [...document.querySelector('#app').children].map(e => e.className.split(' ')[0]));
  // 2.47: Hoy es fijo: la oración del momento y cuatro accesos; lo demás está en Rezar, Día y Yo
  let h = (await hijos()).filter(x => x !== 'nino-aviso'); ok(JSON.stringify(h) === JSON.stringify(['hoy4']), 'Hoy queda solo con el inicio: ' + h.join(','));
  ok(await p.$('#app .h4main') && (await p.$$('#app .h4grid .h4t')).length === 4, 'la oración del momento y cuatro accesos');
  ok(!(await p.$('#app .tchip')) && !(await p.$('#app [data-a=hoyEditar]')), 'sin monedas ni «Personalizar» en Hoy');
  await p.reload(); await p.waitForTimeout(1500); h = (await hijos()).filter(x => x !== 'nino-aviso'); ok(JSON.stringify(h) === JSON.stringify(['hoy4']), 'y sigue así al volver a abrir');
  await p.evaluate(() => { window.DAILY.ACC.cerrar(); window.DAILY.ACC.tienda(); }); await p.waitForTimeout(600);
  const tabs = await p.$$eval('#sheet .ttabs button', L => L.map(e => { const r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1; }));
  ok(tabs.length === 5 && tabs.every(Boolean), 'las 5 pestañas de la Tienda a la vista');
  if (errs.length) fails.push(...errs); await b.close(); if (fails.length) { console.log('T61 ' + fails.join(' | ')); process.exit(1); } console.log('T61 OK'); })();
