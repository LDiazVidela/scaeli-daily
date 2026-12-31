// t79 · Daily 2.54 (Lorenzo, 30/12), 2.56 y 2.56.1 (31/12): (1) el varón con pelo Corto, Ondulado, Rulos y Lacio lleva el cuello derecho, igual
// que con el Medio, en todas las prendas y con todos los tonos de piel; (2) el Evangelio de los domingos y las fiestas trae el
// comentario de un santo (data/homilias.js), antes de «Para hoy»; los días sin comentario no muestran nada.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async (fecha, W = 390, H = 844) => { const ctx = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|navigator.vibrate/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date(fecha + 'T10:30:00-03:00'));
    await p.goto(R); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); });
    await p.reload(); await p.waitForTimeout(2500); return p; };

  // 1 · el cuello (2.56, la segunda vuelta): Corto, Ondulado, Rulos y Lacio llevan el cuello y el cuerpo del Medio de la misma prenda,
  //     en todos los tonos; y el cuello se tiñe con el tono de piel (antes, en el Medio, quedaba sin teñir con los tonos oscuros)
  { const p = await nueva('2026-12-30');
    const r = await p.evaluate(async () => { const M = await import('/js/personaje.js'); await M.cargar('/assets/personaje/');
      const pj = await (await fetch('/assets/personaje/pj.json')).json(); const C = pj.m.combos;
      const prendas = [...new Set(Object.keys(C).map(k => k.split('|')[0]))].filter(pr => C[pr + '|base'] && C[pr + '|corto']);
      const px = (peinado, prenda, tono) => { const cv = document.createElement('canvas'); M.pintar(cv, { sx: 'm', edad: 'joven', peinado, prenda, tono }); return cv.getContext('2d').getImageData(0, 0, 128, 128).data; };
      const dif = (a, c, y0, y1, x0, x1) => { let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * 128 + x) * 4; if (a[i] !== c[i] || a[i + 1] !== c[i + 1] || a[i + 2] !== c[i + 2] || a[i + 3] !== c[i + 3]) n++; } return n; };
      const piel = (d, i) => { const r = d[i], g = d[i + 1], b = d[i + 2]; return d[i + 3] > 0 && r >= 100 && g / r >= 0.40 && g / r <= 0.70 && b / r >= 0.28 && b / r <= 0.50; };
      const mal = [], sinTenir = [], revisados = [];
      for (const pr of prendas) { const tonos = {};
        for (const tono of ['clara', 'base', 'triguena', 'morena', 'oscura']) { const me = tonos[tono] = px('base', pr, tono);
          for (const pe of ['corto', 'ondulado', 'rulos', 'lacio']) { if (!C[pr + '|' + pe]) continue; const t = px(pe, pr, tono);
            const n = pe === 'lacio' ? dif(t, me, 30, 44, 60, 67) : dif(t, me, 29, 44, 48, 80) + Math.max(0, dif(t, me, 25, 28, 48, 80) - 6); revisados.push(pe); if (n) mal.push(pr + '|' + pe + ' ' + tono + ': ' + n); } }   // en la mandíbula (filas 25 a 28, con el corrimiento de la cara) quedan hasta 6 puntos del contorno de la mandíbula de cada peinado
        let quieto = 0; for (let y = 25; y <= 31; y++) for (let x = 60; x <= 67; x++) { const i = (y * 128 + x) * 4; if (piel(tonos.base, i) && tonos.base[i] === tonos.oscura[i] && tonos.base[i + 1] === tonos.oscura[i + 1] && tonos.base[i + 2] === tonos.oscura[i + 2]) quieto++; }
        if (quieto > 1) sinTenir.push(pr + ': ' + quieto); }
      return { n: revisados.length, mal, sinTenir }; });
    ok(r.n >= 600 && !r.mal.length, `el cuello y el cuerpo de Corto, Ondulado, Rulos y Lacio, iguales a los del Medio en ${r.n} dibujos (prendas × 5 tonos): ${r.mal.slice(0, 6).join('; ')}`);
    ok(!r.sinTenir.length, 'el cuello se tiñe con el tono de piel en todas las prendas: ' + r.sinTenir.slice(0, 6).join('; '));
    await p.close(); }

  // 1b · el pelo arriba (2.56.1, Lorenzo: «el pelo ondulado está un poco cortado arriba»): en cada prenda, el pelo de arriba de la
  //      frente está entero, como en el dibujo de referencia de ese peinado («base|peinado»)
  { const p = await nueva('2026-12-30');
    const r = await p.evaluate(async () => { const M = await import('/js/personaje.js'); await M.cargar('/assets/personaje/');
      const pj = await (await fetch('/assets/personaje/pj.json')).json(); const C = pj.m.combos; const mal = []; let n = 0;
      const px = (peinado, prenda) => { const cv = document.createElement('canvas'); M.pintar(cv, { sx: 'm', edad: 'joven', peinado, prenda, tono: 'base' }); return cv.getContext('2d').getImageData(0, 0, 128, 128).data; };
      for (const pe of ['corto', 'ondulado', 'rulos', 'lacio']) { const ref = px(pe, 'base');
        for (const k of Object.keys(C).filter(k => k.endsWith('|' + pe) && !k.startsWith('base|'))) { const pr = k.split('|')[0]; const t = px(pe, pr); let f = 0; n++;
          for (let y = 0; y < 14; y++) for (let x = 36; x < 92; x++) { const i = (y * 128 + x) * 4 + 3; if (ref[i] && !t[i]) f++; }
          if (f > 8) mal.push(k + ': ' + f); } }
      return { n, mal }; });
    ok(r.n >= 100 && !r.mal.length, `el pelo de arriba entero en ${r.n} dibujos: ${r.mal.join('; ')}`);
    await p.close(); }

  // 1c · la piel del cuerpo (2.56.1, Lorenzo: «el de piel oscura se ve mal»): con piel oscura se tiñen los brazos, las manos y las
  //      piernas que se ven, y no la ropa (el pantalón beige de «verano» quedaba color piel)
  { const p = await nueva('2026-12-30');
    const r = await p.evaluate(async () => { const M = await import('/js/personaje.js'); await M.cargar('/assets/personaje/');
      const pj = await (await fetch('/assets/personaje/pj.json')).json(); const mal = [], ropa = []; let n = 0;
      const px = (sx, prenda, tono) => { const cv = document.createElement('canvas'); M.pintar(cv, { sx, edad: 'joven', peinado: 'base', prenda, tono }); return cv.getContext('2d').getImageData(0, 0, 128, 128).data; };
      const piel = (d, i) => { const r = d[i], g = d[i + 1], b = d[i + 2]; return d[i + 3] > 0 && r >= 100 && g / r >= 0.40 && g / r <= 0.70 && b / r >= 0.28 && b / r <= 0.50; };
      for (const sx of ['m', 'f']) for (const k of Object.keys(pj[sx].combos).filter(k => k.endsWith('|base'))) { const pr = k.split('|')[0]; const a = px(sx, pr, 'base'), o = px(sx, pr, 'oscura'); n++;
        let quieto = 0, beige = 0; const tela = new Set();   // los colores del centro del torso (siempre tapado) son de la ropa
        for (let y = 44; y < 70; y++) for (let x = 56; x < 73; x++) { const i = (y * 128 + x) * 4; if (a[i + 3]) tela.add(a[i] + ',' + a[i + 1] + ',' + a[i + 2]); }
        for (let y = 30; y < 108; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 4; const igual = a[i] === o[i] && a[i + 1] === o[i + 1] && a[i + 2] === o[i + 2];
          if (piel(a, i) && igual && (x < 48 || x > 80 || y > 74) && !tela.has(a[i] + ',' + a[i + 1] + ',' + a[i + 2])) quieto++;
          if (!igual && a[i + 3] && a[i + 1] / Math.max(a[i], 1) > 0.78 && a[i] > 120) beige++; }
        if (quieto > 40 && pr !== 'peregrino') mal.push(sx + ' ' + pr + ': ' + quieto); /* (el peregrino: la capa es del color de la piel) */ if (beige > 40) ropa.push(sx + ' ' + pr + ': ' + beige); }
      return { n, mal, ropa }; });
    ok(r.n >= 60 && !r.mal.length, `con piel oscura se tiñen los brazos, las manos y las piernas en ${r.n} prendas: ${r.mal.join('; ')}`);
    ok(!r.ropa.length, 'y la ropa clara (beige, crema) no se tiñe de piel: ' + r.ropa.join('; '));
    await p.close(); }

  // 1d · todas las pieles (2.56.1, Lorenzo: «todas las pieles están raras»): en todas las hojas (todas las edades), todos los peinados
  //      y todas las prendas, entre piel clara y piel oscura cambia la piel y nada más: ni el abrigo camel, ni la túnica del pastor,
  //      ni la capa del peregrino, ni el short del niño; y no queda piel sin teñir (naranja) pegada a la piel teñida
  { const p = await nueva('2026-12-30');
    const r = await p.evaluate(async () => { const M = await import('/js/personaje.js'); await M.cargar('/assets/personaje/');
      const pj = await (await fetch('/assets/personaje/pj.json')).json(); const ropa = [], naranja = []; let n = 0;
      const px = (sx, edad, peinado, prenda, tono) => { const cv = document.createElement('canvas'); M.pintar(cv, { sx, edad, peinado, prenda, tono }); return cv.getContext('2d').getImageData(0, 0, 128, 128).data; };
      const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;
      const esPiel = (r, g, b) => { const L = lum(r, g, b), mt = r > g && g / Math.max(r, 1) <= .55 + .00125 * Math.max(0, L - 80) + .0015 * Math.max(0, L - 160);
        const cp = r >= 100 && g / r >= .40 && g / r <= .70 && b / r >= .28 && b / r <= .50, so = r >= 50 && r > g && g >= b - 5 && r - b > 15 && g <= r * .62, ca = r > g && g >= b - 12 && r - b >= 15 && L >= 38;
        return mt && (cp || so || ca); };
      const naranjaP = (r, g, b) => { const L = lum(r, g, b); return L >= 110 && r >= 100 && g / r >= .40 && g / r <= .70 && b / r >= .28 && b / r <= .50 && g / r <= .55 + .00125 * (L - 80) + .0015 * Math.max(0, L - 160); };
      for (const [h, meta] of Object.entries(pj)) { if (!meta || !meta.combos || !Object.keys(meta.combos).length) continue;
        const sx = h[0], edad = h.includes('_') ? h.split('_')[1] : 'joven';
        for (const k of Object.keys(meta.combos)) { const [pr, pe] = k.split('|'); const a = px(sx, edad, pe, pr, 'base'), c = px(sx, edad, pe, pr, 'clara'), o = px(sx, edad, pe, pr, 'oscura'); n++;
          let mal = 0, sueltos = 0;
          const cambia = i => c[i] !== o[i] || c[i + 1] !== o[i + 1] || c[i + 2] !== o[i + 2];
          const yc = edad === 'nino' ? 56 : 30;   // (en la cara, la barba de tres días y los labios se tiñen con la piel)
          for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 4; if (!a[i + 3]) continue;
            if (y >= yc && cambia(i) && !esPiel(a[i], a[i + 1], a[i + 2]) && lum(a[i], a[i + 1], a[i + 2]) >= 60) mal++;
            if (!cambia(i) && naranjaP(a[i], a[i + 1], a[i + 2])) { let vec = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < 128 && yy >= 0 && yy < 128 && cambia((yy * 128 + xx) * 4)) vec++; } if (vec >= 2) sueltos++; } }
          if (mal > 30) ropa.push(h + ' ' + k + ': ' + mal); if (sueltos > 4) naranja.push(h + ' ' + k + ': ' + sueltos); } }
      return { n, ropa, naranja }; });
    ok(r.n >= 500 && !r.ropa.length, `entre piel clara y oscura no cambia la ropa en ${r.n} dibujos de todas las edades: ${r.ropa.slice(0, 12).join('; ')}`);
    ok(!r.naranja.length, 'y no queda piel naranja sin teñir pegada a la piel: ' + r.naranja.slice(0, 12).join('; '));
    await p.close(); }

  // 1e · el morocho rubio (2.56.1, Lorenzo: «fijate el morocho rubio»): con pelo rubio y piel muy oscura, el pliegue de la oreja (entre
  //      la oreja y la cara) ya no queda amarillo: a la altura de los ojos, ningún punto rubio entre dos puntos de piel de la misma fila
  { const p = await nueva('2026-12-30');
    const r = await p.evaluate(async () => { const M = await import('/js/personaje.js'); await M.cargar('/assets/personaje/');
      const pj = await (await fetch('/assets/personaje/pj.json')).json(); const mal = []; let n = 0;
      const px = (sx, peinado, prenda, tono, pelo) => { const cv = document.createElement('canvas'); M.pintar(cv, { sx, edad: 'joven', peinado, prenda, tono, cpelo: pelo, pelo }); return cv.getContext('2d').getImageData(0, 0, 128, 128).data; };
      const rubio = (d, i) => { const r = d[i], g = d[i + 1], b = d[i + 2]; return d[i + 3] && .299 * r + .587 * g + .114 * b >= 110 && g / Math.max(r, 1) >= .74 && b / Math.max(r, 1) <= .62; };
      for (const sx of ['m', 'f']) for (const k of Object.keys(pj[sx].combos)) { const [pr, pe] = k.split('|'); if (pe === 'lacio' || pe === 'flequillo' || !['base', 'remera:blanco', 'verano', 'colegio'].includes(pr)) continue;
        const o = px(sx, pe, pr, 'muyoscura', 'rubio'), c = px(sx, pe, pr, 'clara', 'rubio'); n++;
        const piel = i => o[i + 3] && (o[i] !== c[i] || o[i + 1] !== c[i + 1] || o[i + 2] !== c[i + 2]) && !rubio(o, i);
        let m = 0; for (let y = 16; y <= 23; y++) for (let x = 40; x < 88; x++) { const i = (y * 128 + x) * 4; if (!rubio(o, i)) continue;
          let iz = false, de = false; for (let j = 1; j <= 2; j++) { if (piel((y * 128 + x - j) * 4)) iz = true; if (piel((y * 128 + x + j) * 4)) de = true; } if (iz && de) m++; }
        if (m > 1) mal.push(sx + ' ' + k + ': ' + m); }
      return { n, mal }; });
    ok(r.n >= 20 && !r.mal.length, `con pelo rubio y piel muy oscura, las orejas no quedan amarillas (${r.n} dibujos): ${r.mal.slice(0, 12).join('; ')}`);
    await p.close(); }

  // 2 · los comentarios: completos, con la regla de mayúsculas, y para cada domingo y fiesta que ya bajó la app
  { const p = await nueva('2027-01-10');
    const r = await p.evaluate(async () => { const M = await import('/data/homilias.js'); const H = M.HOMILIAS, ids = new Set(), mal = [];
      for (const h of H) { if (ids.has(h.id)) mal.push('repetido ' + h.id); ids.add(h.id); if (!h.a || !h.d || !h.c || !h.k.length || !h.t.length || h.t.some(x => x.length < 30)) mal.push('incompleto ' + h.id);
        const T = h.t.join(' '); const m = T.match(/[^.!?¿¡«»—\s]\s(Él|Mí|Ti|Tú|Su|Sus|Lo|Le|Me|Mi|Mis)\b/); if (m) mal.push('mayúscula ' + h.id + ' «' + m[0] + '»');
        if (/Tu fe, a otro nivel/.test(T)) mal.push('lema ' + h.id); }
      return { n: H.length, mal, ej: [M.homiliaDe('Mc 1,7-11.') && M.homiliaDe('Mc 1,7-11.').id, M.homiliaDe('Mc 1,21b-28.') && M.homiliaDe('Mc 1,21b-28.').id, M.homiliaDe('Mc 4,1-20.'), M.homiliaDe('Mt 2,13-15.19-23.')] }; });
    ok(r.n >= 70 && !r.mal.length, `${r.n} comentarios completos y con «él», «mí», «tú» en minúscula: ${r.mal.join('; ')}`);
    ok(r.ej[0] === 'bautismo_b' && r.ej[1] === 'to04_b' && r.ej[2] === null && r.ej[3] === null, 'se eligen por la cita (exacta o la misma perícopa) y no se mezclan: ' + JSON.stringify(r.ej));
    const dir = path.join(__dirname, '..', 'evangelio'); const faltan = [], vistos = [];
    for (const f of fs.readdirSync(dir).filter(x => /^\d{4}-\d\d-\d\d\.json$/.test(x))) { const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (!/domingo|Natividad|Sagrada Familia|Madre de Dios|Epifan|Bautizmo|Bautismo|Inocentes|Esteban|Ceniza|Santos Inocentes|Pascua|Pentecost|Ascensi|Trinidad|Cuerpo y Sangre|Coraz|Asunci|Todos los Santos|Lujan|Luján|Exaltaci|Pedro y Pablo|Natividad de San Juan|San José|Anunciaci|Inmaculada/i.test(d.dia || '')) continue;
      if (/Feria|día de la Octava|después de la Epifan/i.test(d.dia || '')) continue;
      const c = d.evangelio && d.evangelio.cita; const h = await p.evaluate(c => import('/data/homilias.js').then(M => M.homiliaDe(c) && M.homiliaDe(c).id), c); vistos.push(f.slice(0, 10)); if (!h) faltan.push(f.slice(0, 10) + ' ' + d.dia + ' ' + c); }
    ok(vistos.length >= 6 && !faltan.length, `los domingos y fiestas bajados (${vistos.length}) tienen comentario: ${faltan.join('; ')}`);
    // en la hoja del Evangelio: antes de «Para hoy», una sola tarjeta, también al cambiar de traducción
    await p.evaluate(() => window.DAILY.ACC.evangelio()); await p.waitForTimeout(1600);
    let s = await p.evaluate(() => { const sc = document.querySelector('#sheet .scroll'); const c = sc.querySelectorAll('.homcard'); const k = [...sc.children]; const para = k.findIndex(x => /^\s*Para hoy/.test((x.querySelector && x.querySelector('.eyebrow') || {}).textContent || ''));
      return { n: c.length, txt: c[0] ? c[0].innerText : '', antes: c[0] ? k.indexOf(c[0]) < para : false }; });
    ok(s.n === 1 && /San Beda el Venerable/.test(s.txt) && /Catena Aurea/.test(s.txt) && s.antes, 'el 10/1 (Bautismo del Señor) aparece san Beda, antes de «Para hoy»: ' + s.txt.slice(0, 80).replace(/\n/g, ' '));
    await p.evaluate(() => { const b = [...document.querySelectorAll('#sheet .trseg button')][1]; b && b.click(); }); await p.waitForTimeout(900);
    ok(await p.evaluate(() => document.querySelectorAll('#sheet .homcard').length) === 1, 'al cambiar de traducción sigue una sola tarjeta');
    await p.close(); }
  { const p = await nueva('2027-01-27'); await p.evaluate(() => window.DAILY.ACC.evangelio()); await p.waitForTimeout(1600);
    ok(await p.evaluate(() => !document.querySelector('#sheet .homcard') && !!document.querySelector('#sheet h2.st')), 'un día de semana sin comentario (27/1, Mc 4,1-20) no muestra la tarjeta');
    await p.close(); }
  { const p = await nueva('2027-01-17', 1440, 900); await p.evaluate(() => window.DAILY.ACC.evangelio()); await p.waitForTimeout(1600);
    ok(await p.evaluate(() => { const c = document.querySelector('#sheet .homcard'); return !!c && /San Agustín/.test(c.innerText) && c.getBoundingClientRect().width > 300; }), 'en la compu también (17/1, san Agustín)');
    await p.close(); }
  await b.close();
  console.log(errs.concat(fails).join('\n') || 'TODO OK t79');
})();
