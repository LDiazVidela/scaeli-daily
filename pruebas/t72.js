// t72 · Daily 2.47, plan final de Lorenzo (25/12): Hoy con el Evangelio primero y el grupo a la vista; Día = Diarias, Hábitos, Mi lucha y
// Escribir (sin tareas con fecha); Yo con el compañerito (pocas skins enteras, varón y mujer) sin editor de cuerpo ni pelo; sin Tienda,
// monedas, rango, misiones ni promoción del juego a la vista; pergamino como principal y negro como opción; compañeros por racha; registro de secciones.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-23T15:00:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const APP = p => p.evaluate(() => document.querySelector('#app').innerText);
  const entrar = async (p, datos, extra) => { await p.goto(R); await p.evaluate(([d, x]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); Object.entries(x || {}).forEach(([k, v]) => localStorage.setItem(k, v)); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [datos, extra]); await p.reload(); await p.waitForTimeout(2300); };
  // 8 días seguidos con Dios (16 al 23): racha de 8
  const D = { 'daily_settings/profile': { sx: 'm' }, 'daily_settings/propositos': { list: [{ id: 'p1', t: 'Llamar a la abuela', f: '2026-12-23', hr: '18:30', d: '2026-12-23' }] } };
  for (let i = 16; i <= 23; i++) D['daily_days/2026-12-' + i] = { m: 1 };
  let p = await nueva(); await entrar(p, D);
  // colores: pergamino de entrada
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'light' && await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(244, 238, 220)', 'el pergamino es el principal');
  // Hoy
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(500);
  const hoy = await p.evaluate(() => [...document.querySelectorAll('#app .h4grid .h4t')].map(b => b.dataset.a + (b.classList.contains('h4ev') ? '*' : '')));
  ok(hoy[0] === 'evangelio*' && hoy.join(',') === 'evangelio*,rosario,horas,irDia', 'Hoy: el Evangelio primero y el más grande, después Rosario, Horas y la racha: ' + hoy.join(','));
  ok(await p.evaluate(() => { const g = document.querySelector('#app .hoy4 [data-a="irGrupo"]'), gr = document.querySelector('#app .h4grid'); return !!g && !!gr && (gr.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING) > 0; }), 'el grupo, a la vista debajo de los accesos');
  ok(!(await p.$('#app [data-a="hoyEditar"]')) && !/Personalizar/.test(await APP(p)), 'Hoy fijo, sin «Personalizar Hoy»');
  await p.click('#app .hoy4 [data-a="irGrupo"]'); await p.waitForTimeout(700); ok(await p.evaluate(() => window.DAILY.get().view) === 'grupo', 'el acceso abre el grupo');
  // Día
  await p.evaluate(() => window.DAILY.ir('dia')); await p.waitForTimeout(600); const dia = await APP(p);
  ok(/Diarias/.test(dia) && /Hábitos/.test(dia) && /Mi lucha/.test(dia) && /Escribir/.test(dia) && !/Tareas/.test(dia) && !(await p.$('form[data-f="prop"]')), 'Día: Diarias, Hábitos, Mi lucha y Escribir, sin tareas con fecha');
  ok(await p.evaluate(() => { const L = [...document.querySelectorAll('#app > *')]; const h = L.findIndex(e => /Hábitos/.test(e.textContent) && e.classList.contains('hab')), l = L.findIndex(e => e.classList.contains('luchac')); return h >= 0 && l === h + 1; }), 'Mi lucha, junto a Hábitos');
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))['daily_settings/propositos'].list.length)) === 1, 'las tareas guardadas no se borran');
  // Yo
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(800); const yo = await APP(p);
  ok(!(await p.$('#app .yotabs:not([hidden])')) || await p.evaluate(() => getComputedStyle(document.querySelector('#app .yotabs')).display === 'none'), 'Yo sin las pestañas del editor');
  ok(!/Estado de vida|Piel|Altura|Peinado|Color de pelo|Edad\b/.test(yo), 'sin editor de cuerpo, pelo, edad, piel ni altura');
  ok(/Varón/.test(yo) && /Mujer/.test(yo) && /Tu compañerito/.test(yo), 'el compañerito, varón o mujer');
  const n = await p.evaluate(() => document.querySelectorAll('#app .yopan[data-tab="ropa"] .pzgrid.pocos button.pzt').length);
  ok(n >= 6 && n <= 11, 'pocas skins enteras para elegir: ' + n);
  ok(!/Tienda|monedas|Tu rango|Misiones especiales|Se gana jugando|El juego/i.test(yo), 'sin Tienda, monedas, rango, misiones ni juego a la vista: ' + (yo.match(/Tienda|monedas|Tu rango|Misiones especiales|Se gana jugando|El juego/i) || [''])[0]);
  ok(!!(await p.$('#app .grupoc, #app .yogrupo')), 'el grupo también dentro de Yo');
  await A(p, 'ropaSet', 'arriba|remera', 800); ok(await p.evaluate(() => !!document.querySelector('#app .pzgrid.pocos [data-p="arriba|remera"][aria-pressed="true"]')), 'elegir una skin la marca');
  await A(p, 'pjSet', 'sx|f', 900); ok(await p.evaluate(() => document.querySelectorAll('#app .pzgrid.pocos button.pzt').length) >= 6 && /Blusa y jean/.test(await APP(p)), 'en mujer, sus skins');
  // compañeros por racha (8 días seguidos: Santa Teresita sí, San José a los 14)
  await A(p, 'pjSet', 'sx|m', 600); await A(p, 'acompSet', 'teresita', 700);
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))['daily_settings/profile'].acomp)) === 'teresita', 'Santa Teresita se gana con 7 días de racha');
  await A(p, 'acompSet', 'jose', 700); ok(/racha de 14 días con Dios \(llevás 8 de 14\)/.test(await p.evaluate(() => (document.getElementById('probar') || {}).innerText || '')), 'San José, con 14 días de racha (8 de 14)');
  if (await p.$('#probar')) await p.click('#probar [data-x="no"]');
  // registro de secciones: las acciones quedan envueltas (Analytics no corre en las pruebas)
  ok(await p.evaluate(() => ['evangelio', 'rosario', 'horas', 'examen', 'lucha', 'tienda', 'irGrupo'].every(k => window.DAILY.ACC[k] && window.DAILY.ACC[k].__medida)), 'las secciones se registran al abrirse');
  // Ajustes: el negro como opción
  await p.evaluate(() => window.DAILY.ir('mas')); await p.waitForTimeout(600); ok(/Pergamino/.test(await APP(p)), 'en Ajustes, «Pergamino»');
  await p.click('.swt[data-a="tema"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(11, 11, 13)' && await p.evaluate(() => localStorage.getItem('daily_theme')) === 'dark', 'apagado, el modo negro (y queda guardado)');
  await p.reload(); await p.waitForTimeout(1800); ok(await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(11, 11, 13)', 'al volver a abrir, sigue en negro');
  await b.close(); const all = [...fails, ...errs]; if (all.length) { console.log('T72 ' + all.join(' | ')); process.exit(1); } console.log('T72 OK'); })();
