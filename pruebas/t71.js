// t71 · Daily 2.43: color de ojos (Scaeli+, con «Probátelo»), el pelo que no cambia los ojos, el carré sin la colita atrás,
// peinados del joven adulto y de los conjuntos de ella, la pastora sin el cuello azul, anteojos finos, el fogón en ronda sin nombres
// y la medalla de constancia.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|firebase|gstatic|googleapis/i.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2027-01-14T10:00:00-03:00'));
  const A = async (a, q, ms = 500) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const entrar = async (plus, perfil) => { await p.goto('http://localhost:8765/index.html'); await p.evaluate(([pl, pf]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); if (pl) localStorage.setItem('daily_plus_prueba', pl); localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': pf })); }, [plus, perfil]); await p.reload(); await p.waitForTimeout(2300); };
  const PF = async () => (await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}')))['daily_settings/profile'] || {};
  // píxeles de un personaje (en la página)
  const px = (pf) => p.evaluate(async pf => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); await new Promise(r => setTimeout(r, 400)); const im = PJ.cuadro(pf, 0); return im ? Array.from(im.data) : null; }, pf);
  await entrar(null, { sx: 'f' });
  // 1 · el color de pelo no toca los ojos (ni nada fuera del pelo de la cabeza): mismos ojos en todos los colores
  for (const [sx, ed, pe] of [['f', 'joven', 'corto'], ['f', 'joven', 'flequillo'], ['m', 'joven', 'base'], ['f', 'jadulto', 'trenza'], ['m', 'jadulto', 'rulos'], ['m', 'adulto', 'base']]) {
    const caras = await p.evaluate(async ([sx, ed, pe]) => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); await new Promise(r => setTimeout(r, 400));
      const ojos = []; for (const cp of ['base', 'claro', 'rubio', 'colorado', 'negro']) { const im = PJ.cuadro({ sx, edad: ed, peinado: pe, cpelo: cp }, 0); const d = im.data, L = [];
        for (let y = 14; y < 26; y++) for (let x = 54; x < 74; x++) { const i = (y * 128 + x) * 4; if (d[i + 3] && d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 50) L.push(y * 128 + x); }   // el blanco de los ojos
        ojos.push(L.join(',')); } return ojos; }, [sx, ed, pe]);
    ok(caras[0] && caras.every(c => c === caras[0]), 'el blanco de los ojos no cambia con el color de pelo: ' + sx + ' ' + ed + ' ' + pe);
  }
  // 2 · el carré, la trenza y el flequillo ya no tienen la colita en el hombro
  const colita = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); await new Promise(r => setTimeout(r, 400)); const R = {};
    for (const pe of ['corto', 'trenza', 'flequillo']) { const im = PJ.cuadro({ sx: 'f', peinado: pe, arriba: 'remera:gris', abajo: 'base' }, 0), d = im.data; let n = 0;
      for (let y = 30; y < 48; y++) for (let x = 64; x < 100; x++) { const i = (y * 128 + x) * 4; if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], bb = d[i + 2]; if (r > g + 15 && g > bb && r < 140 && r > 50) n++; }   // castaño
      R[pe] = n; } return R; });
  ok(colita.corto < 8 && colita.flequillo < 8, 'sin la colita castaña en el hombro: ' + JSON.stringify(colita));
  // 3 · peinados del joven adulto y de los conjuntos de ella
  const pe = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); await new Promise(r => setTimeout(r, 300));
    const P = (pf) => PJ.opciones(PJ.normal(pf)).peinados.map(x => x[0]);
    return { jm: P({ sx: 'm', edad: 'jadulto' }), jf: P({ sx: 'f', edad: 'jadulto' }), pastora: P({ sx: 'f', prenda: 'pastor' }), jfRem: P({ sx: 'f', edad: 'jadulto', arriba: 'remera:gris' }),
      norm: PJ.normal({ sx: 'f', edad: 'jadulto', peinado: 'trenza', arriba: 'remera:gris' }).peinado, past: PJ.normal({ sx: 'f', prenda: 'pastor', peinado: 'flequillo' }).peinado }; });
  ok(pe.jm.length === 6 && pe.jf.length === 6, 'el joven adulto tiene todos los peinados: ' + pe.jm.length + ' / ' + pe.jf.length);
  ok(pe.pastora.length === 6 && pe.past === 'flequillo', 'la pastora, con todos los peinados');
  ok(pe.jfRem.length === 6 && pe.norm === 'trenza', 'con una prenda elegida, el peinado se respeta (piezas)');
  // 4 · la pastora sin el cuello azul detrás
  const azul = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); const im = PJ.cuadro({ sx: 'f', prenda: 'pastor' }, 0), d = im.data; let n = 0;
    for (let y = 22; y < 34; y++) for (let x = 40; x < 90; x++) { const i = (y * 128 + x) * 4; if (d[i + 3] && d[i + 2] > d[i] + 10) n++; } return n; });
  ok(azul === 0, 'la pastora no tiene nada azul detrás del cuello: ' + azul);
  // 5 · color de ojos: el iris cambia y nada más
  const dif = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); await new Promise(r => setTimeout(r, 500));
    const a = PJ.cuadro({ sx: 'f' }, 0).data, b2 = PJ.cuadro({ sx: 'f', ojos: 'verde' }, 0).data; let n = 0, fuera = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] !== b2[i] || a[i + 1] !== b2[i + 1] || a[i + 2] !== b2[i + 2]) { n++; const y = Math.floor(i / 512); if (y < 14 || y > 24) fuera++; } return { n, fuera }; });
  ok(dif.n >= 2 && dif.n <= 14 && dif.fuera === 0, 'los ojos verdes cambian solo el iris: ' + JSON.stringify(dif));
  // sin Scaeli+: candado y «Probátelo», no se guarda
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); await A('yoTab', 'pelo');
  ok(await p.evaluate(() => { const s = document.querySelector('.yopan[data-tab="pelo"] .ojsw'); return !!s && s.querySelectorAll('button').length === 7 && s.querySelectorAll('button.lock').length === 6 && /Color de ojos/.test(s.previousElementSibling.textContent); }), 'en Pelo: «Color de ojos · Scaeli+» con siete colores y candado');
  await p.click('.ojsw [data-p="ojos|verde"]'); await p.waitForTimeout(600);
  ok(!!(await p.$('#probar')) && /ojos verdes/.test(await p.textContent('#probar')) && (await PF()).ojos !== 'verde', 'sin Scaeli+: «Probátelo» con los ojos verdes, sin guardar');
  // con Scaeli+: se guarda
  await entrar('1', { sx: 'f' }); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); await A('yoTab', 'pelo');
  await p.click('.ojsw [data-p="ojos|miel"]'); await p.waitForTimeout(600); ok((await PF()).ojos === 'miel' && !(await p.$('#probar')), 'con Scaeli+ se guarda');
  ok(await p.evaluate(() => document.querySelector('.ojsw [data-p="ojos|miel"]').getAttribute('aria-pressed') === 'true'), 'y queda marcado');
  // 6 · anteojos finos: no tapan el blanco de los ojos
  const ant = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); await PJ.cargar(); await new Promise(r => setTimeout(r, 400)); const c = pf => { const d = PJ.cuadro(pf, 0).data; let n = 0; for (let y = 14; y < 26; y++) for (let x = 54; x < 74; x++) { const i = (y * 128 + x) * 4; if (d[i + 3] && d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200) n++; } return n; };
    return { m: [c({ sx: 'm' }), c({ sx: 'm', cara: 'anteojos' })], f: [c({ sx: 'f' }), c({ sx: 'f', cara: 'anteojos' })] }; });
  ok(ant.m[1] === ant.m[0] && ant.f[1] === ant.f[0], 'los anteojos dejan ver los ojos: ' + JSON.stringify(ant));
  // 7 · el fogón en ronda, sin nombres
  await entrar(null, { sx: 'm' }); await A('gEjemplo', null, 1500); if (await p.evaluate(() => !!window.DAILY.ACC.cerrarTodo)) await A('cerrarTodo', null, 400);
  await p.evaluate(() => window.DAILY.ir('grupo')); await p.waitForTimeout(1500);
  const fm = await p.evaluate(() => { const ban = document.querySelector('.sbanner.gban'), B = ban.getBoundingClientRect(); return [...ban.querySelectorAll('.fogon .fm')].map(e => { const r = e.querySelector('canvas').getBoundingClientRect(); return { t: e.innerText.trim(), x: (r.left + r.width / 2 - B.left) / B.width, y: (r.bottom - B.top) / B.height, w: r.width, l: r.left, r: r.right, top: r.top, b: r.bottom }; }); });
  ok(fm.length >= 3 && fm.every(f => !f.t), 'en el fogón no hay nombres: ' + fm.map(f => f.t).join('|'));
  ok(fm.every(f => Math.abs(f.w - fm[0].w) < 1), 'todos del mismo tamaño');
  ok(fm.some(f => f.x < .5) && fm.some(f => f.x > .5) && fm.every(f => !(Math.abs(f.x - .5) < .1 && f.y > .8)), 'en ronda, nadie delante del fuego');
  const pisa = fm.some((f, i) => fm.some((g, j) => i < j && Math.abs(f.x - g.x) * 358 < f.w * .3 && Math.abs(f.y - g.y) * 270 < f.w * .6));   // la figura ocupa un tercio del cuadro
  ok(!pisa, 'no se tapan entre ellos');
  // 8 · medalla: si el grupo va primero, la gana (una vez por semana) y se ve en la portada
  await p.evaluate(() => { const g = document.querySelector('.sbanner.gban .gt'); const s = [...g.querySelectorAll('*')].find(e => /\d+\.º de \d+ grupos/.test(e.textContent) && ![...e.children].some(c => /grupos/.test(c.textContent))); s.textContent = s.textContent.replace(/\d+\.º de/, '1.º de'); window.__medalla(); window.__medalla(); });
  await p.waitForTimeout(500);
  const pf = await PF(); const gid = await p.evaluate(() => window.DAILY.get().grupo.gid);
  ok(pf.medallas && Array.isArray(pf.medallas[gid]) && pf.medallas[gid].length === 1, 'primero en constancia: medalla guardada ' + JSON.stringify(pf.medallas || {}));
  ok(await p.evaluate(() => /Medalla de constancia/.test((document.querySelector('.sbanner.gban .gmed') || {}).textContent || '')), 'y se ve en la portada del grupo');
  await b.close(); const E = errs.filter(e => !/firebase|gstatic|googleapis/i.test(e));
  if (fails.length || E.length) { console.log('T71 ' + fails.concat(E.slice(0, 3)).join(' | ')); process.exit(1); } console.log('T71 OK'); })();
