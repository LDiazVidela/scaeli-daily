// t75 · Daily 2.50 (Lorenzo, 26/12): sin el peinado Rapado; en el grupo te ven con lo que tenés puesto ahora; el aviso con «Deshacer»
// entra en la pantalla; el personaje no salta al cambiar de estado de vida o de ropa (ni desaparecen el fondo y el acompañante);
// el pelo con ondas de la mujer toma el color entero (el mechón junto al cuello ya no queda castaño).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async (w) => { const ctx = await b.newContext({ viewport: { width: w || 390, height: 844 }, serviceWorkers: 'block', isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-26T18:30:00-03:00')); return p; };
  const entrar = async (p, datos, tema) => { await p.goto(R); await p.evaluate(([d, t]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); localStorage.setItem('daily_plus_prueba', '1'); if (t) localStorage.setItem('daily_theme', t); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [datos, tema]); await p.reload(); await p.waitForTimeout(2300); };
  const perfil = { sx: 'm', prenda: 'base', peinado: 'rapado', fondo: 'fon_catacumbas', acomp: 'nino', regalos: ['nino2026'], consent: 1, acomodo: { fon_catacumbas: { x: -0.05, y: 0, s: 0.85, mx: 0, my: 0, ms: 1 } } };
  const rutina = { diarias: [{ id: 'd1', t: 'Ángelus' }], habitos: [{ id: 'h1', t: 'Ayuno de 12 - 16hs y rezar el Rosario en familia' }] };

  // 1 · sin Rapado: no se ofrece y quien lo tenía pasa a Medio
  let p = await nueva(); await entrar(p, { 'daily_settings/profile': perfil, 'daily_settings/rutina': rutina }, 'dark');
  const pj = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); return { m: PJ.PEINADOS.m.map(x => x[0]).join(','), n: PJ.normal({ sx: 'm', peinado: 'rapado' }).peinado }; });
  ok(!/rapado/.test(pj.m) && pj.n === 'base', 'sin Rapado; quien lo tenía queda con Medio (' + JSON.stringify(pj) + ')');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(900); await p.evaluate(() => window.DAILY.ACC.yoTab('pelo')); await p.waitForTimeout(300);
  ok(!(await p.$('#app [data-p="peinado|rapado"]')) && !!(await p.$('#app [data-p="peinado|base"]')), 'Yo → Pelo no ofrece Rapado');
  await p.evaluate(() => window.DAILY.ACC.yoTab('cuerpo')); await p.waitForTimeout(300);

  // 2 · el personaje no salta: cada skin queda en el mismo lugar (los dibujos corridos se acomodan) y el fondo y el acompañante no se rearman
  const caja = () => p.evaluate(() => { const c = document.querySelector('#pjsec canvas.pj'); const d = c.getContext('2d').getImageData(0, 0, 128, 128).data; let t = 128, bo = -1, l = 128, r = -1;
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (d[(y * 128 + x) * 4 + 3]) { if (y < t) t = y; if (y > bo) bo = y; if (x < l) l = x; if (x > r) r = x; } return { t, bo, l, r, s: c.style.scale }; });
  const c0 = await caja(); const cajas = {}; let mismas = true;
  for (const e of ['sacerdote', 'religioso', 'laico', 'sacerdote']) {
    await p.evaluate(() => document.querySelectorAll('#pjsec img').forEach(i => i.__marca = 1));
    await p.tap('#app [data-p="estado|' + e + '"]'); await p.waitForTimeout(900);
    cajas[e] = await caja(); const im = await p.evaluate(() => [...document.querySelectorAll('#pjsec img')].map(i => !!i.__marca)); if (!im.length || !im.every(Boolean)) mismas = false; }
  ok(cajas.sacerdote.bo === c0.bo && Math.abs((cajas.sacerdote.l + cajas.sacerdote.r) - (c0.l + c0.r)) <= 2 && cajas.sacerdote.t === c0.t, 'el clergyman queda parado donde el laico, sin saltar (' + JSON.stringify([c0, cajas.sacerdote]) + ')');
  ok(Math.abs(cajas.religioso.bo - c0.bo) <= 1 && cajas.religioso.s === '0.85' && cajas.sacerdote.s === '0.85', 'la sotana también, y se respeta el tamaño acomodado');
  ok(mismas, 'al cambiar de estado de vida, el fondo y el acompañante son los mismos (no desaparecen un instante)');
  const col = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); const bb = pf => { const c = document.createElement('canvas'); PJ.pintar(c, pf, 'south', 128); const d = c.getContext('2d').getImageData(0, 0, 128, 128).data; let t = 128, bo = -1, l = 128, r = -1;
      for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (d[(y * 128 + x) * 4 + 3]) { if (y < t) t = y; if (y > bo) bo = y; if (x < l) l = x; if (x > r) r = x; } return [t, bo, l, r].join(','); };
    const malos = [], dif = (a, b) => Math.max(...a.split(',').map((v, i) => Math.abs(+v - +b.split(',')[i])));
    for (const sx of ['m', 'f']) for (const t of ['remera', 'buzo', 'camisa', 'pollera']) for (const pe of ['base', 'corto', 'suelto', 'ondas', 'ondulado']) { const G = { sx, prenda: t + ':gris', peinado: pe }, NG = PJ.normal(G); if (NG.peinado !== pe || NG.tipo !== t) continue; const g = bb(G);
      for (const c of ['blanco', 'negro', 'azul', 'bordo']) { const V = { sx, prenda: t + ':' + c, peinado: pe }, NV = PJ.normal(V); if (NV.peinado !== pe || NV.color !== c) continue; const v = bb(V); if (dif(v, g) > 1) malos.push(sx + ' ' + t + ':' + c + '|' + pe + ' ' + v + ' ≠ ' + g); } }
    return malos.filter((x, i, a) => a.indexOf(x) === i); });
  ok(col.length === 0, 'cada color de una prenda queda en el mismo lugar que el gris: ' + col.slice(0, 4).join(' · '));

  // 3 · el aviso con «Deshacer» entra en la pantalla (la captura de Lorenzo: se salía por la derecha), en 360 y en 390
  for (const w of [360, 390]) { const q = await nueva(w); await entrar(q, { 'daily_settings/profile': { sx: 'm' }, 'daily_settings/rutina': rutina }, 'dark');
    await q.evaluate(() => window.DAILY.ir('dia')); await q.waitForTimeout(600); await q.evaluate(() => window.DAILY.ACC.habMas('h1')); await q.waitForTimeout(500);
    const t = await q.evaluate(() => { const e = document.getElementById('toast'), r = e.getBoundingClientRect(), bt = e.querySelector('.lnk'), rb = bt && bt.getBoundingClientRect(); return { tx: e.innerText, vis: !e.hidden, l: r.left, r: r.right, vw: innerWidth, bl: rb && rb.left, br: rb && rb.right, bh: rb && rb.height }; });
    ok(t.vis && /Deshacer/.test(t.tx) && t.l >= 8 && t.r <= t.vw - 8 && t.br <= t.r && t.bl >= t.l && t.bh >= 40, 'el aviso con Deshacer entra entero en ' + w + ' (' + JSON.stringify(t) + ')');
    await q.context().close(); }

  // 4 · en el grupo te ven con lo que tenés puesto ahora: la ficha lleva todo lo que se ve, se manda sola al cambiar y la parroquia te dibuja así
  await p.evaluate(() => window.DAILY.ACC.grupo()); await p.waitForTimeout(400); await p.evaluate(() => window.DAILY.ACC.gEjemplo()); await p.waitForTimeout(1500); await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(300);
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); await p.tap('#app [data-p="estado|laico"]'); await p.waitForTimeout(500);
  for (const q of ['tono|morena', 'edad|jadulto', 'cpelo|rubio']) { await p.evaluate(q => window.DAILY.ACC.pjSet(q), q); await p.waitForTimeout(400); }
  await p.waitForTimeout(1500);
  const fi = await p.evaluate(() => { const f = window.DAILY.miFicha(), g = window.DAILY.get().grupo, yo = (g.L || []).find(m => m.uid === 'local' || m.n === f.n); return { av: f.av, pub: yo && yo.av }; });
  ok(fi.av && fi.av.tono === 'morena' && fi.av.edad === 'jadulto' && fi.av.sx === 'm' && fi.av.prenda === 'base', 'la ficha del grupo lleva lo que se ve (' + JSON.stringify(fi.av) + ')');
  ok(fi.pub && JSON.stringify(fi.pub) === JSON.stringify(fi.av), 'se mandó sola al grupo al cambiar (' + JSON.stringify(fi.pub) + ')');
  await p.evaluate(() => window.DAILY.ir('grupo')); await p.waitForTimeout(1200);
  const yoPar = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); const C = [...document.querySelectorAll('#app .gban .fogon .fm canvas')]; const c = document.createElement('canvas'); PJ.pintar(c, window.DAILY.miFicha().av, 'south', 128);
    const h = cv => { const d = cv.getContext('2d').getImageData(0, 0, 128, 128).data; let s = 0; for (let i = 0; i < d.length; i += 7) s = (s * 31 + d[i]) % 1000000007; return s; }; const k = h(c); return { n: C.length, esta: C.some(x => h(x) === k) }; });
  ok(yoPar.n > 1 && yoPar.esta, 'en la parroquia del grupo estás con la ropa, la piel, la edad y el pelo de ahora (' + JSON.stringify(yoPar) + ')');

  // 5 · el pelo con ondas: el mechón junto al cuello es pelo (se tiñe), no piel
  const ond = await p.evaluate(async () => { const meta = await fetch('assets/personaje/pj.json').then(r => r.json()); const px = async n => { const im = new Image(); im.src = 'assets/personaje/' + n + '.png?t=' + Date.now(); await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data; };
    const P = await px('f_pelo'), S = await px('f_piel'); const malos = [];
    for (const [k, v] of Object.entries(meta.f.combos)) { if (!/\|ondas$/.test(k) || /^peregrino/.test(k)) continue; const i = ((v.fila * 128 + 32) * 128 + 54) * 4; if (!(P[i] >= 128) || S[i] >= 128) malos.push(k); }
    return malos; });
  ok(ond.length === 0, 'ondas: el mechón al costado del cuello está en la máscara del pelo y no en la de piel: ' + ond.slice(0, 5).join(' '));
  const tin = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); const c = document.createElement('canvas'); PJ.pintar(c, { sx: 'f', prenda: 'base', peinado: 'ondas', cpelo: 'rubio' }, 'south', 128); const d = c.getContext('2d').getImageData(54, 32, 1, 1).data; return [d[0], d[1], d[2]]; });
  ok(tin[0] > 120 && tin[1] > 90 && tin[0] - tin[2] > 40, 'ondas en rubio: ese mechón sale rubio (' + tin.join(',') + ')');
  // las sombras de adentro del pelo toman el tono oscuro del color elegido: en rubio no quedan mechones negros (solo el contorno de afuera)
  const neg = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); const meta = await fetch('assets/personaje/pj.json').then(r => r.json()); const im = new Image(); im.src = 'assets/personaje/f_pelo.png?t=' + Date.now(); await im.decode();
    const out = {}; for (const pr of ['base', 'buzo:gris', 'gaucho']) { const f = meta.f.combos[pr + '|ondas'].fila, mc = document.createElement('canvas'); mc.width = 128; mc.height = 128; const mx = mc.getContext('2d'); mx.drawImage(im, 0, f * 128, 128, 128, 0, 0, 128, 128); const m = mx.getImageData(0, 0, 128, 128).data;
      const c = document.createElement('canvas'); PJ.pintar(c, { sx: 'f', prenda: pr, peinado: 'ondas', cpelo: 'rubio' }, 'south', 128); const d = c.getContext('2d').getImageData(0, 0, 128, 128).data; let n = 0;
      for (let i = 0; i < d.length; i += 4) { if (m[i] < 128 || !d[i + 3]) continue; const j = i >> 2, x = j & 127, y = j >> 7; if (!x || !y || x === 127 || y === 127 || !d[i - 1] || !d[i + 7] || !d[i - 509] || !d[i + 515]) continue; if (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2] < 40) n++; }
      out[pr] = n; } return out; });
  ok(Object.values(neg).every(n => n === 0), 'ondas en rubio sin mechones negros adentro del pelo (' + JSON.stringify(neg) + ')');

  await b.close();
  const E = errs.filter(e => !/favicon|liturgiadelashoras/.test(e));
  if (E.length) console.log(E.slice(0, 5).join('\n'));
  console.log(fails.length || E.length ? fails.join('\n') + '\nT75 FALLA' : 'T75 OK');
})();
