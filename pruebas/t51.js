// t51 · Daily 2.14: Hoy con widgets que se fijan y se sacan, rango arriba, niveles cada 5 días con Dios (sin ánimo), sin «Tu año con Dios»,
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
  const APP = p => p.evaluate(() => document.querySelector('#app').innerText);
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
  const entrar = async (p, plus, datos) => { await p.goto(R); await p.evaluate(([pl, d]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [plus, datos]); await p.reload(); await p.waitForTimeout(2200); };
  const ir = async (p, v) => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(900); };

  // 1) Hoy: rango y nivel arriba, sin ánimo; widgets por defecto; se fija el Evangelio, se saca el santo, se ordena
  let p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, false);
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('[data-oculto]').forEach(e => e.removeAttribute('data-oculto')));   // 2.47: el rango está en Yo (Hoy es solo oración)
  let t = await APP(p);
  ok(/Tu rango/i.test(t) && /faltan \d+ puntos para/i.test(t), '2.23: Yo muestra el rango, con la barra y lo que falta');
  ok(!/[áa]nimo/i.test(t) && !/Tu año con Dios/.test(t), 'sin ánimo ni «Tu año con Dios» en Hoy');
  ok(!(await p.$('#app [data-a="hoyEditar"]')), '2.47: sin «Personalizar Hoy»');
  await A(p, 'comoFunciona', null, 700); t = await SH(p);
  ok(/Tu rango/.test(t) && /cada 5 se desbloquea/i.test(t) && /Rezar suma puntos/.test(t), 'Cómo funciona: el rango primero, y los desbloqueos cada 5 días');
  await A(p, 'cerrar'); await A(p, 'hoyEditar', null, 700); t = await SH(p);
  ok(/para sumar/i.test(t) && /Evangelio/.test(t) && /Rosario/.test(t), 'Personalizar Hoy: lo de Rezar se puede sumar');
  await A(p, 'hoyFijar', 'evangelio', 800); await A(p, 'hoyQuitar', 'santo', 800);
  let w = ((await LS(p))['daily_settings/profile'] || {}).hoyW || [];
  ok(w.includes('evangelio') && !w.includes('santo'), 'se guarda en la cuenta: Evangelio fijado, Santo quitado ' + JSON.stringify(w));
  await A(p, 'hoyMover', 'evangelio|-1', 800); w = ((await LS(p))['daily_settings/profile'] || {}).hoyW || [];
  ok(w.indexOf('evangelio') === w.length - 2, 'se puede subir de lugar');
  await A(p, 'cerrar'); await ir(p, 'hoy'); t = await APP(p);
  ok(/Evangelio/.test(t), 'el Evangelio se ve en Hoy');

  // 2) hábitos: tocar de nuevo desmarca (no suma 2)
  await ir(p, 'dia'); await p.fill('form[data-f="habito"] input', 'Ir a misa entre semana'); await p.press('form[data-f="habito"] input', 'Enter'); await p.waitForTimeout(500);
  const hid = await p.$eval('[data-a="habMas"]', e => e.dataset.p);
  await A(p, 'habMas', hid, 700); let d = (await LS(p))['daily_days/2026-11-30'] || {};
  ok(((d.hb || {})[hid] || {}).p === 1, 'primer toque: hecho (1)');
  await A(p, 'habMas', hid, 700); d = (await LS(p))['daily_days/2026-11-30'] || {};
  ok(!(((d.hb || {})[hid] || {}).p), 'segundo toque: se desmarca, no pasa a 2');
  await A(p, 'deshacer', null, 600); d = (await LS(p))['daily_days/2026-11-30'] || {}; ok(((d.hb || {})[hid] || {}).p === 1, 'y «Deshacer» lo vuelve a marcar');
  await p.close();

  // 3) niveles: 5 días con Dios = nivel 2; 7 días = nivel 2 con 2 de 5
  const dias = {}; for (let i = 1; i <= 7; i++) dias['daily_days/2026-11-' + String(20 + i).padStart(2, '0')] = { r: 1 };
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, false, dias); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('[data-oculto]').forEach(e => e.removeAttribute('data-oculto'))); t = await APP(p);
  ok(/Tu rango/i.test(t) && /Bronce|Hierro/.test(t), 'con 7 días con Dios: sigue el rango (Bronce o Hierro)');
  await p.close();

  // 4) grupo: tocar Grupo abre el chat; los apartados están arriba; el resto vuelve al chat
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, false);
  await A(p, 'grupo', null, 600); await A(p, 'gEjemplo', null, 1500); await A(p, 'cerrar', null, 400); await ir(p, 'hoy');
  await p.evaluate(() => window.DAILY.ACC.irGrupo()); await p.waitForTimeout(1000);
  ok(await p.evaluate(() => window.DAILY.get().view === 'grupo' && !window.DAILY.get().sheet), 'tocar Grupo abre la pantalla del grupo, no el chat (2.38)');
  await p.evaluate(() => window.DAILY.ACC.grupoEn('muro')); await p.waitForTimeout(900);
  let s = await p.evaluate(() => window.DAILY.get().sheet || {});
  ok(s.view === 'grupo' && await p.$('#sheet .chathd') && await p.$('#sheet .gchat'), 'el chat se abre desde la pantalla del grupo');
  t = await SH(p); ok(/Intenciones/.test(t) && /Encuentros/.test(t) && /Cantos/.test(t) && /Desafío/.test(t), 'arriba del chat: desafío, intenciones, encuentros y cantos');
  await p.click('#sheet .gsec [data-p="miembros"]'); await p.waitForTimeout(600);
  ok(!(await p.$('#sheet .chathd')) && await p.$('#sheet [data-a="gTab"][data-p="muro"]'), 'Intenciones se abre y tiene «Volver al chat»');
  await p.close();

  // 5) Adviento por semanas, velas en pixel; dejar un camino empezado
  p = await nueva('2026-12-08T10:00:00-03:00'); await entrar(p, true);
  await A(p, 'camino', 'adviento', 900);
  ok(await p.$('#sheet .camhoyc') && (await p.$$('#sheet details.camw:not(.camtodo)')).length === 4 && (await p.$$('#sheet details.camtodo[open]')).length === 0 && await p.$('#sheet details.camtodo'), 'Adviento: el día de hoy arriba y las 4 semanas dentro de «Ver todo el camino»');
  ok(!(await p.$('#sheet .cvela')) && (await p.$$('#sheet .corona2 img')).length === 4, 'la corona con las velas en pixel');
  await A(p, 'cerrar'); await A(p, 'retiro', 'consagracion', 800); await A(p, 'retEmpezar', 'consagracion', 900);
  const ret1 = (await LS(p))['daily_settings/retiros'] || {}; ok(ret1.consagracion, 'empezó la Consagración');
  ok(await p.$('#sheet [data-a="retDejar"]'), 'en el camino: «Dejar este camino»');
  await p.evaluate(() => { window.DAILY.ACC.retDejar('consagracion'); }); await p.waitForTimeout(500);
  ok(/¿Dejar este camino\?/.test(await p.evaluate(() => (document.querySelector('.dlg') || {}).innerText || '')), 'pide confirmar');
  await p.click('.dlg [data-r="1"]'); await p.waitForTimeout(900);
  ok(!((await LS(p))['daily_settings/retiros'] || {}).consagracion, 'se dejó: ya no está en curso');
  await p.close();

  // 6) Yo: sin mascotas ni ropa de misión; el pesebre como fondo de Scaeli+
  p = await nueva('2026-11-30T10:00:00-03:00'); await entrar(p, true); await ir(p, 'yo'); t = await APP(p);
  ok(!/Mascota/.test(t) && !(await p.$('#app .masc')) && !/De misión/.test(t), 'Yo: sin mascotas ni ropa de misión');
  await A(p, 'fondoElegir', null, 700); ok(await p.$('#sheet .fondo[data-p="plus_pesebre"]'), 'fondo «El pesebre»'); await A(p, 'cerrar');
  await p.close();

  await b.close();
  const E = errs.filter(e => !/firebase|gstatic|googleapis/i.test(e));
  if (E.length) fails.push(...E.map(e => 'ERROR ' + e));
  console.log(fails.length ? fails.join('\n') : 't51 OK'); process.exit(fails.length ? 1 : 0);
})();
