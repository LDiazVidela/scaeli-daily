// t49 · Daily 2.12: la mascota de Scaeli+ (perro, gato, cordero, paloma; PixelLab). Se elige en Yo, se ve al lado del personaje
// en Hoy y en Yo, sin Scaeli+ abre la invitación, en modo sobrio no aparece y el paywall ya no dice «muy pronto, mascotas».
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const p = await (await b.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  const A = async (a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const PR = () => p.evaluate(() => (JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')['daily_settings/profile']) || {});
  const ir = async v => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(600); };
  for (const k of ['perro', 'gato', 'cordero', 'paloma']) { const f = path.join(__dirname, '..', 'assets', 'mascotas', k + '.png'); const buf = fs.readFileSync(f); ok(buf.readUInt32BE(16) === 64 && buf.readUInt32BE(20) === 64, k + '.png es de 64 × 64'); }
  ok(/assets\/mascotas\//.test(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8')), 'las mascotas quedan en el caché sin señal');

  // 1) sin Scaeli+: se ofrecen con candado y abren la invitación
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); }); await p.reload(); await p.waitForTimeout(1800);
  await ir('yo'); let t = await p.evaluate(() => document.querySelector('#app').textContent);
  ok(/Mascota · Scaeli\+/.test(t) && (await p.$$('#app .chips.mascs button')).length === 5 && (await p.$$('#app .chips.mascs button.lock')).length === 4, 'Yo: Ninguna, Perro, Gato, Cordero y Paloma (con candado sin Scaeli+)');
  ok(!/Tu ángel y tus mascotas/.test(t), 'ya no se promete un ángel como mascota');
  await A('mascSet', 'perro'); let s = await p.evaluate(() => window.DAILY.get().sheet);
  ok(s && s.view === 'plus' && !(await PR()).masc, 'sin Scaeli+, elegir una mascota abre la invitación y no la guarda');
  t = await p.evaluate(() => document.querySelector('#sheet').textContent);
  ok(/perro, gato, cordero o paloma/.test(t) && !/Muy pronto, mascotas/.test(t), 'el paywall cuenta las mascotas');
  await A('cerrar');

  // 2) con Scaeli+: se elige, se guarda en la cuenta y se ve en Yo y en Hoy
  await p.evaluate(() => localStorage.setItem('daily_plus_prueba', '1')); await p.reload(); await p.waitForTimeout(1800); await ir('yo');
  await A('mascSet', 'cordero');
  ok((await PR()).masc === 'cordero' && await p.$('#app #pjsec img.masc[src="assets/mascotas/cordero.png"]') && await p.$('#app .chips.mascs [data-p="cordero"][aria-pressed="true"]'), 'el cordero queda elegido y se ve en Yo');
  ok(await p.evaluate(() => { const i = document.querySelector('#pjsec img.masc'); return i.complete && i.naturalWidth === 64 && getComputedStyle(i).imageRendering === 'pixelated'; }), 'se dibuja en pixel art, sin suavizar');
  await ir('hoy');
  ok(await p.$('#app .hero2 .pjbtn img.masc[src="assets/mascotas/cordero.png"]'), 'en Hoy, al lado del personaje');
  ok(await p.evaluate(() => { const m = document.querySelector('.hero2 .masc').getBoundingClientRect(), b = document.querySelector('.hero2 .ghost, .hero2 .primary'); if (!b) return false; const r = b.getBoundingClientRect(); return m.right <= r.left + 2 || m.bottom <= r.top + 2; }), 'no tapa el botón de rezar');
  await A('mascSet', 'no'); ok(!(await PR()).masc && !(await p.$('#app .masc')), '«Ninguna» la saca');
  await A('mascSet', 'paloma');

  // 3) si se termina Scaeli+, no se ve (pero queda guardada); en modo sobrio tampoco
  await p.evaluate(() => localStorage.removeItem('daily_plus_prueba')); await p.reload(); await p.waitForTimeout(1800);
  ok(!(await p.$('#app .masc')) && (await PR()).masc === 'paloma', 'sin Scaeli+ no se ve, y la elección queda guardada');
  await p.evaluate(() => localStorage.setItem('daily_plus_prueba', '1')); await p.reload(); await p.waitForTimeout(1800);
  ok(await p.$('#app .masc[src="assets/mascotas/paloma.png"]'), 'vuelve Scaeli+, vuelve la paloma');
  await A('sobrioSet', null, 800); ok(!(await p.$('#app .masc')), 'modo sobrio: sin mascota');

  console.log(errs.concat(fails).join('\n') || 'T49 OK'); await b.close(); process.exit(errs.length || fails.length ? 1 : 0); })();
