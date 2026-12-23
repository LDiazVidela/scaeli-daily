// t52 · Daily 2.14: Hoy con widgets que se fijan y se sacan, rango arriba, niveles cada 5 días con Dios (sin ánimo), sin «Tu año con Dios»,
// el grupo abre directo en el chat (como WhatsApp), hábitos que se desmarcan al tocarlos de nuevo, Adviento por semanas con velas en pixel,
// dejar un camino empezado, sin mascotas ni ropa de misión, fondo del pesebre.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async fecha => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort());
    if (fecha) await p.clock.setFixedTime(new Date(fecha)); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = p => p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}'));
  const APP = p => p.evaluate((()=>{const H=[...document.querySelectorAll('.yopan[hidden]')];H.forEach(e=>e.hidden=false);const t=document.querySelector('#app').innerText;H.forEach(e=>e.hidden=true);return t;}));
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
  const entrar = async (p, plus, datos) => { await p.goto(R); await p.evaluate(([pl, d]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [plus, datos]); await p.reload(); await p.waitForTimeout(2200); };
  const ir = async (p, v) => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(900); };
  // 1) ropas nuevas de Scaeli+: Elegante y Navideña, para él y para ella
  let p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, false); await ir(p, 'yo');
  await A(p, 'pjSet', 'prenda|elegante');  if (await p.$('#probar')) { await p.click('#probar [data-x="plus"]'); await p.waitForTimeout(500); } ok((await p.evaluate(() => window.DAILY.get().sheet || {})).view === 'plus', 'sin Scaeli+, Elegante abre la invitación');
  await p.close();
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, true); await ir(p, 'yo');
  const dib = () => p.evaluate(() => document.querySelector('#pjsec canvas').toDataURL());
  for (const sx of ['m', 'f']) { await A(p, 'pjSet', 'sx|' + sx, 500); let ant = await dib();
    for (const pr of ['elegante']) { await A(p, 'pjSet', 'prenda|' + pr, 900); const d = await dib(), pf = (await LS(p))['daily_settings/profile'] || {};
      ok(pf.prenda === pr && d !== ant, sx + ' · ' + pr + ': se guarda y el dibujo cambia'); ant = d;
      ok(((await p.$$('#app .pjsw [data-p^="pant|"]')).length === 0) === (sx === 'f'), sx + ' · ' + pr + ': color de abajo en el traje (2.39, por piezas); el vestido no'); } }
  const t = await APP(p); ok(!!(await p.$('#app [data-p="arriba|elegante"][aria-label$="(Scaeli+)"], #app [data-p^="prenda|elegante"]')) && !/Navideña/.test(t), 'Elegante aparece en Ropa y la Navideña ya no'); await p.close();
  // 2) Personalizar Hoy: filas legibles (el texto no se parte letra por letra) y sin «De Rezar» repetido
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, false); await A(p, 'hoyEditar', null, 800);
  const anch = await p.evaluate(() => Math.min(...[...document.querySelectorAll('#sheet .hoyw .row .n')].map(n => n.getBoundingClientRect().width)));
  ok(anch > 150, 'Personalizar Hoy: el nombre de cada fila tiene lugar (ancho mínimo ' + Math.round(anch) + ')');
  ok(!/De Rezar/.test(await SH(p)), 'sin «De Rezar» repetido en cada fila');
  await p.close();

  await b.close();
  const E = errs.filter(e => !/firebase|gstatic|googleapis/i.test(e));
  if (E.length) fails.push(...E.map(e => 'ERROR ' + e));
  console.log(fails.length ? fails.join('\n') : 't52 OK'); process.exit(fails.length ? 1 : 0);
})();
