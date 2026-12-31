// t79 · Daily 2.54 (Lorenzo, 30/12) y 2.56 (31/12): (1) el varón con pelo Corto, Ondulado, Rulos y Lacio lleva el cuello derecho, igual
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
