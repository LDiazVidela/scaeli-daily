// t74 · Daily 2.49 (Lorenzo, 26/12): el sistema de diseño sobre la 2.46.1 (pergamino y negro, cuatro pestañas con íconos pixel),
// las Horas que tocan según la hora (de noche y de madrugada, Completas), la racha con las diarias propias, la Misa, la Lectio y la
// adoración, Rezar sin Palabra del día ni La Misa de hoy, Grupo ordenado y sin Cantos con banda oscura sobre el fogón, la mujer sin
// rubor ni monaguilla, «Borrar mi cuenta» sin Fit ni el juego, volver y cerrar fijos al bajar, y Mi lucha estilo Habitica.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async (hora) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date(hora || '2026-12-26T21:40:00-03:00')); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const entrar = async (p, datos, tema) => { await p.goto(R); await p.evaluate(([d, t]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); if (t) localStorage.setItem('daily_theme', t); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [datos, tema]); await p.reload(); await p.waitForTimeout(2300); };
  const dias = (n, extra) => { const o = {}; for (let i = 1; i <= n; i++) { const d = new Date('2026-12-26T12:00:00'); d.setDate(d.getDate() - i); o['daily_days/' + d.toISOString().slice(0, 10)] = { m: 1, ...(extra || {}) }; } return o; };

  // 1 · pergamino es el principal; la barra de abajo, cuatro pestañas con íconos pixel y su palabra
  let p = await nueva(); await entrar(p, { 'daily_settings/profile': { sx: 'f', cara: 'rubor', prenda: 'monaguillo' }, 'daily_settings/rutina': { diarias: [{ id: 'd1', t: 'Ángelus' }], habitos: [{ id: 'h1', t: 'Rezar antes de comer' }] }, 'daily_days/2026-12-26': { dd: { d1: 1 } } });
  const modo = await p.evaluate(() => ({ th: document.documentElement.getAttribute('data-theme'), mo: document.documentElement.getAttribute('data-modo'), bg: getComputedStyle(document.body).backgroundColor }));
  ok(modo.th === 'light' && !modo.mo && modo.bg === 'rgb(244, 236, 216)', 'sin elegir nada, el modo pergamino (' + JSON.stringify(modo) + ')');
  const nav = await p.evaluate(() => { const B = [...document.querySelectorAll('.nav button')].filter(x => x.offsetParent); return { v: B.map(x => x.dataset.view).join(','), px: B.every(x => x.querySelector('img.px[src*="assets/iconos/"]')), alto: Math.round(document.querySelector('.nav .in').getBoundingClientRect().height), txt: B.map(x => x.innerText.trim()).join(',') }; });
  ok(nav.v === 'hoy,rezar,dia,yo' && nav.px && nav.txt === 'Hoy,Rezar,Día,Yo', 'cuatro pestañas con íconos pixel y su palabra (' + nav.v + ')');
  ok(nav.alto >= 56 && nav.alto <= 64, 'la barra mide entre 56 y 64 (' + nav.alto + ')');
  // 2 · la racha cuenta las diarias propias
  ok(/1\s*día/i.test(await p.evaluate(() => (document.querySelector('#app .chip.vch') || {}).innerText || '')), 'la racha cuenta una diaria propia');
  // 3 · Rezar sin Palabra del día, sin La Misa de hoy y sin Cancionero; el Evangelio queda (con su Lectio)
  await p.evaluate(() => window.DAILY.ir('rezar')); await p.waitForTimeout(500);
  ok(!(await p.$('#app [data-a="palabra"]')) && !(await p.$('#app [data-a="misa"]')) && !(await p.$('#app [data-a="cancionero"]')) && !!(await p.$('#app [data-a="evangelio"]')), 'Rezar sin Palabra del día, sin La Misa ni Cancionero');
  await A(p, 'biblia', null, 900); ok(!(await p.$('#sheet [data-a="palabra"]')), 'la Biblia ya no ofrece la Palabra del día');
  await p.evaluate(() => window.DAILY.closeSheet());
  // 4 · la mujer sin rubor y sin la skin de monaguilla
  const pj = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); return { caras: PJ.CARAS.f.map(x => x[0]).join(','), mona: PJ.PRENDAS.f.some(x => x[0] === 'monaguillo'), n: PJ.normal({ sx: 'f', cara: 'rubor' }).cara, monaM: PJ.PRENDAS.m.some(x => x[0] === 'monaguillo') }; });
  ok(!/rubor/.test(pj.caras) && !pj.mona && pj.n === 'base' && pj.monaM, 'la mujer sin rubor ni monaguilla (' + JSON.stringify(pj) + ')');
  // 5 · Día: cada letra de la semana en su casilla, marcada si se cumplió
  await p.evaluate(() => window.DAILY.ir('dia')); await p.waitForTimeout(500);
  await p.evaluate(() => window.DAILY.ACC.habMas('h1')); await p.waitForTimeout(500);
  const sem = await p.evaluate(() => { const s = document.querySelector('#app .hbar.ds-semana'); return s ? { n: s.querySelectorAll('span').length, si: s.querySelectorAll('span.ds-si').length, t: s.innerText.replace(/\s/g, ''), fs: parseFloat(getComputedStyle(s.querySelector('span')).fontSize) } : null; });
  ok(sem && sem.n === 7 && sem.si === 1 && sem.t === 'LMMJVSD' && sem.fs >= 11, 'la semana del hábito, letra por casilla y marcada la de hoy (' + JSON.stringify(sem) + ')');
  // 6 · Ajustes: «Borrar mi cuenta» sin nombrar Fit ni el juego; el modo negro, la vibración y los festejos; volver arriba
  await p.evaluate(() => window.DAILY.ir('mas')); await p.waitForTimeout(500);
  const mas = await p.evaluate(() => document.querySelector('#app').innerText);
  ok(/Modo negro/.test(mas) && /Vibración/.test(mas) && /Festejos/.test(mas), 'Ajustes con el modo negro, la vibración y los festejos');
  ok(!!(await p.$('#app .subtop [data-a="volverTab"]')), 'Ajustes con volver arriba a la izquierda');
  await A(p, 'borrar', 'cuenta'); const bor = await p.evaluate(() => document.querySelector('#sheet').innerText);
  ok(!/Fit|juego/i.test(bor) && !/Fit y el juego/.test(mas), '«Borrar mi cuenta» sin Fit ni el juego');
  await p.evaluate(() => window.DAILY.closeSheet());
  // 7 · el modo negro, desde Ajustes
  await A(p, 'tema'); const neg = await p.evaluate(() => ({ mo: document.documentElement.getAttribute('data-modo'), bg: getComputedStyle(document.body).backgroundColor, ls: localStorage.getItem('daily_theme') }));
  ok(neg.mo === 'negro' && neg.bg === 'rgb(11, 11, 13)' && neg.ls === 'dark', 'el modo negro desde Ajustes (' + JSON.stringify(neg) + ')');
  await p.context().close();

  // 8 · las Horas según la hora: de noche y de madrugada, Completas; a media mañana, Tercia
  for (const [h, hora, re] of [['21:40', '2026-12-26T21:40:00-03:00', /Completas/], ['01:10', '2026-12-27T01:10:00-03:00', /Completas/], ['10:00', '2026-12-26T10:00:00-03:00', /Tercia/]]) {
    p = await nueva(hora); await entrar(p, {}); await p.evaluate(() => window.DAILY.ir('rezar')); await p.waitForTimeout(400);
    const t = await p.evaluate(() => { const e = document.querySelector('#app [data-a="horas"]'); return e ? e.innerText : ''; });
    ok(re.test(t), 'a las ' + h + ' Rezar sugiere ' + re + ' («' + t.replace(/\s+/g, ' ') + '»)');
    await A(p, 'horas', null, 500); const s = await p.evaluate(() => { const b = [...document.querySelectorAll('#sheet [data-a="horaLH"]')].find(x => /ahora/.test(x.innerText)); return b ? b.dataset.p : ''; });
    ok(re.test({ completas: 'Completas', tercia: 'Tercia' }[s] || s), 'a las ' + h + ' la hoja de las Horas marca «ahora» en ' + s);
    await p.context().close(); }

  // 9 · la racha también con la Misa, la Lectio y la adoración
  for (const [k, v] of [['misa', 1], ['lec', { t: '' }], ['adh', 1], ['ado', [{ h: '10:00', t: 'x' }]]]) {
    p = await nueva(); await entrar(p, { ['daily_days/2026-12-26']: { [k]: v } });
    ok(/1\s*día/i.test(await p.evaluate(() => (document.querySelector('#app .chip.vch') || {}).innerText || '')), 'la racha cuenta ' + k);
    await p.context().close(); }
  // la adoración sin escribir nada también cuenta
  p = await nueva(); await entrar(p, {}); await A(p, 'adoracion', null, 500); await A(p, 'adoOk', null, 700);
  ok(/1\s*día/i.test(await p.evaluate(() => (document.querySelector('#app .chip.vch') || {}).innerText || '')), 'la adoración sin escribir nada cuenta para la racha');
  await p.context().close();

  // 10 · Grupo: no es pestaña; se entra desde Hoy y desde Yo, con volver; orden Chat, Encuentros, Intenciones, Desafío; sin Cantos; banda sobre el fogón
  p = await nueva(); await entrar(p, {});
  await p.evaluate(() => window.DAILY.ACC.grupo()); await p.waitForTimeout(400); await p.evaluate(() => window.DAILY.ACC.gEjemplo()); await p.waitForTimeout(1500); await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(300);
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(400);
  ok(!!(await p.$('#app [data-a="irGrupo"]')), 'en Yo está la entrada a Mi grupo');
  await p.click('#app [data-a="irGrupo"]'); await p.waitForTimeout(800);
  const gr = await p.evaluate(() => ({ v: window.DAILY.get().view, f: [...document.querySelectorAll('#app .gmenu .row b')].map(b => b.textContent.trim()).filter(t => !/:$/.test(t)), vol: !!document.querySelector('#app .subtop [data-a="volverTab"]'), cur: (document.querySelector('.nav button[aria-current="page"]') || {}).dataset?.view, banda: (() => { const g = document.querySelector('#app .gban .gt'); return g ? getComputedStyle(g).backgroundColor : ''; })() }));
  ok(gr.v === 'grupo' && gr.vol && gr.cur === 'yo', 'Grupo desde Yo, con volver y la pestaña Yo encendida (' + JSON.stringify([gr.v, gr.vol, gr.cur]) + ')');
  ok(gr.f.slice(0, 4).join('|') === 'Chat|Encuentros|Intenciones|Desafío y misiones' && !gr.f.some(t => /Cantos/.test(t)), 'Grupo en orden y sin Cantos (' + gr.f.join(' | ') + ')');
  ok(/rgba\(11, 11, 13, 0\.7/.test(gr.banda), 'el texto sobre la portada con banda oscura (' + gr.banda + ')');
  // 2.49b: sin fogón, los miembros de pie frente al altar, y un solo encabezado
  const par = await p.evaluate(() => ({ src: document.querySelector('#app .gban img').getAttribute('src'), fm: document.querySelectorAll('#app .gban .fogon .fm').length, top: !!document.querySelector('#app > .top'), st: (document.querySelector('#app .subtop .st') || {}).textContent, ey: [...document.querySelectorAll('#app .eyebrow')].some(e => /^grupo$/i.test(e.textContent.trim())) }));
  ok(/daily_parroquia\.png/.test(par.src) && par.fm >= 3, 'los miembros frente al altar, en la parroquia (' + par.src + ', ' + par.fm + ')');
  ok(!par.top && /Tu grupo|Tus grupos/.test(par.st) && !par.ey, 'Grupo con un solo encabezado (' + par.st + ')');
  await p.evaluate(() => scrollTo(0, 600)); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const b = document.querySelector('#app .subtop [data-a="volverTab"]'); const r = b.getBoundingClientRect(); return r.top >= 0 && r.top < 80; }), 'volver de Grupo sigue arriba al bajar');
  await p.click('#app .subtop [data-a="volverTab"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.DAILY.get().view) === 'yo', 'volver de Grupo lleva a Yo');
  await p.evaluate(() => window.DAILY.ir('hoy')); await p.waitForTimeout(400);
  ok(!!(await p.$('#app [data-a="grupoEn"],#app [data-a="grupo"],#app [data-a="irGrupo"],#app [data-a="grupoHub"],#app .gsim')), 'en Hoy hay entrada al grupo');
  // las misiones del grupo ya no piden la Palabra del día (en su lugar, el Ángelus)
  await p.evaluate(() => window.DAILY.ACC.grupoEn('hoy')); await p.waitForTimeout(700);
  ok(!(await p.$('#sheet [data-a="palabra"]')), 'las misiones del grupo sin la Palabra del día');
  await p.evaluate(() => window.DAILY.closeSheet());
  await p.context().close();

  // 11 · volver o cerrar, fijo también al bajar (Evangelio, Ángelus, santo, Rosario)
  p = await nueva(); await entrar(p, {});
  for (const [a, q] of [['evangelio'], ['hora', 'mediodia'], ['santo'], ['rosario'], ['horas'], ['confesion']]) {
    await p.evaluate(() => window.DAILY.closeSheet()); await A(p, a, q, 1200);
    await p.evaluate(() => { const sh = document.querySelector('#sheet'); [sh, ...sh.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)).forEach(e => e.scrollTop = 1e6); }); await p.waitForTimeout(300);
    const v = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a="cerrar"],#sheet [data-a="atras"],#sheet [data-a="rosSalir"],#sheet [data-a="cerrarTodo"]')].some(e => { const r = e.getBoundingClientRect(); const t0 = document.querySelector('#sheet').getBoundingClientRect().top; return r.width > 10 && r.top >= t0 - 2 && r.top < t0 + 90; }));
    ok(v, 'en ' + a + (q ? ':' + q : '') + ' se puede cerrar arriba, también después de bajar'); }
  await p.context().close();

  // 12 · Mi lucha: el escudo actual y el siguiente, la barra, tres misiones que suman, el festejo al subir y los logros que no se pierden
  const ini = (n) => { const d = new Date('2026-12-26T12:00:00'); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
  p = await nueva(); await entrar(p, { 'daily_settings/profile': { sx: 'm', vic: [{ id: 'pereza', ini: ini(36) }] } });
  await A(p, 'lucha', null, 800);
  let lu = await p.evaluate(() => { const s = document.querySelector('#sheet'); return { par: (s.querySelector('.v5par') || {}).innerText, cu: (s.querySelector('.v5cuenta') || {}).innerText, esc: (s.querySelector('.v5rango img.esc') || {}).getAttribute?.('src'), mis: [...s.querySelectorAll('[data-a="vicMis"]')].map(x => x.innerText.split('\n')[0]), log: s.querySelectorAll('.v5logro.on').length, logT: s.querySelectorAll('.v5logro').length, txt: s.innerText }; });
  ok(/medalla de 30 días\s*→\s*90 días/i.test(lu.par) && /36 de 90 días/.test(lu.cu) && /plata\.png/.test(lu.esc), '2.51: medalla de 30 → 90 días: 36 de 90 días, con el escudo de PixelLab (' + lu.par + ' · ' + lu.cu + ')');
  ok(lu.mis.length === 3 && /Levantarte a horario/.test(lu.mis[0]), 'tres misiones propias de la pereza (' + lu.mis.join(' | ') + ')');
  ok(lu.logT === 6 && lu.log === 3, 'los seis escudos en Logros, tres ganados (' + lu.log + ')');
  ok(/hierro|bronce|plata|oro|diamante|dominado/.test(lu.txt) && !/Escudo de [A-Z]|Madera|madera/.test(lu.txt), 'los rangos en minúscula, sin madera');
  for (let i = 0; i < 3; i++) { await p.evaluate(i => window.DAILY.ACC.vicMis('pereza|' + i), i); await p.waitForTimeout(400); }
  lu = await p.evaluate(() => ({ cu: document.querySelector('#sheet .v5cuenta').innerText, w: parseFloat(document.querySelector('#sheet .v5lbar i').dataset.a), on: document.querySelectorAll('#sheet .v5m.on').length }));
  ok(/37 de 90 días/.test(lu.cu) && lu.on === 3, 'las tres misiones suman un día a la barra (' + lu.cu + ')');
  const dd = await p.evaluate(() => window.DAILY.get().days['2026-12-26'].vm);
  ok(dd && JSON.stringify(dd.pereza) === '[1,1,1]', 'las misiones de hoy quedan guardadas en el día');
  await p.context().close();
  // subir de escudo con las misiones: 29 días + 3 misiones = 30 → ¡Escudo de plata!
  p = await nueva(); await entrar(p, { 'daily_settings/profile': { sx: 'm', vic: [{ id: 'pereza', ini: ini(29) }], vicEsc: { pereza: 2 } } });
  await A(p, 'lucha', null, 700); ok(!(await p.$('#v5festejo')), 'sin festejo mientras no se sube');
  for (let i = 0; i < 3; i++) { await p.evaluate(i => window.DAILY.ACC.vicMis('pereza|' + i), i); await p.waitForTimeout(350); }
  await p.waitForTimeout(700);
  const fe = await p.evaluate(() => { const f = document.querySelector('#v5festejo'); return f ? { t: f.innerText, img: f.querySelector('img').getAttribute('src'), vis: getComputedStyle(f).opacity } : null; });
  ok(fe && /¡Medalla de 30 días!/.test(fe.t) && /puntos a tu rango/.test(fe.t) && /plata\.png/.test(fe.img), 'al subir, el festejo grande con la medalla nueva y lo que suma al rango (' + (fe && fe.t.split('\n')[0]) + ')');
  await p.click('#v5festejo'); await p.waitForTimeout(500); ok(!(await p.$('#v5festejo')), 'el festejo se cierra con un toque');
  ok(await p.evaluate(() => window.DAILY.get().profile.vicEsc.pereza) === 3, 'el escudo ganado queda anotado');
  // caer: la cuenta vuelve a 0, los escudos quedan en Logros y el personaje anima a seguir
  await p.evaluate(() => window.DAILY.ACC.vicCai('pereza')); await p.waitForTimeout(600);
  lu = await p.evaluate(() => ({ cu: document.querySelector('#sheet .v5cuenta').innerText, log: document.querySelectorAll('#sheet .v5logro.on').length, dlg: !!document.querySelector('#sheet .v5caida canvas'), esc: document.querySelector('#sheet .v5rango img.esc').className }));
  ok(/0 de 1 día/.test(lu.cu) && lu.log === 3 && /apagado/.test(lu.esc), 'al caer: 0 de 1 día, sin escudo, pero los tres ganados quedan en Logros (' + JSON.stringify(lu) + ')');
  ok(lu.dlg, 'al caer, el personaje anima a volver (diálogo con su retrato)');
  await p.context().close();

  // 13 · la lucha en Hoy: el escudo de PixelLab y la cuenta hacia el siguiente, sin nombrar el vicio
  p = await nueva(); await entrar(p, { 'daily_settings/profile': { sx: 'm', vic: [{ id: 'pureza', ini: ini(8) }] } });
  const hl = await p.evaluate(() => { const c = document.querySelector('#app .luchac'); return c ? { t: c.innerText, img: (c.querySelector('img.esc') || {}).getAttribute?.('src') } : null; });
  ok(!(await p.$('#app .progc')) && !!(await p.$('#app .luchac .v5lbar i')), 'en Hoy un solo sistema: el escudo de Mi lucha con su barra, sin el rango');
  ok(hl && /bronce\.png/.test(hl.img) && /Próxima medalla: 30 días · 8 de 30/i.test(hl.t.replace(/\s+/g, ' ')) && !/pureza|Impureza/i.test(hl.t), 'Mi lucha en Hoy con el escudo y la cuenta, sin nombrar el vicio (' + (hl && hl.t.replace(/\s+/g, ' ')) + ')');
  await p.context().close();

  await b.close();
  const E = errs.filter(e => !/favicon|liturgiadelashoras/.test(e));
  if (E.length) console.log(E.slice(0, 5).join('\n'));
  console.log(fails.length || E.length ? fails.join('\n') + '\nT74 FALLA' : 'T74 OK');
})();
