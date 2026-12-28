// t78 · Daily 2.53 (Lorenzo, 28/12, revisando la web): el personaje siempre adentro del fondo (con margen arriba y abajo, también
// acomodado a mano y mientras se acomoda); la barra lateral marca la sección abierta y abre desde cualquier pantalla; los datos sin
// cuenta pasan solos (el personaje de la cuenta se respeta, se limpia lo que la nube no acepta, lo rechazado queda); columnas parejas;
// títulos en una línea; textos de la compu; «Venid a mí»; Día sin diarias. En el celular, lo demás igual.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const perfil = (o = {}) => ({ sx: 'm', nombre: 'Lorenzo', prenda: 'base', peinado: 'rulos', edad: 'adulto', alt: 'alta', fondo: 'fon_quebrada', acomp: 'jose', rg2: { ini: '2026-12-27' }, ...o });
  const nueva = async (W, H, P, extra = {}) => { const ctx = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|navigator.vibrate/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T10:30:00-03:00'));
    await p.goto(R); await p.evaluate(([P, X]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9');
      localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': P, 'daily_days/2026-12-27': { e: 1, ent: 1 }, 'daily_settings/rutina': { diarias: [{ id: 'd1', t: 'Ángelus' }], habitos: [{ id: 'h1', t: 'Rezar antes de comer' }] }, ...X })); }, [P, extra]);
    await p.reload(); await p.waitForTimeout(2600); return p; };
  const A = async (p, a, q, ms = 450) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const ir = async (p, v) => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(800); };
  // dónde quedó lo dibujado (con la escala y el corrimiento puestos), respecto del cuadro
  const adentro = (p, sel) => p.evaluate(sel => { const box = document.querySelector(sel); if (!box) return null; const cv = box.querySelector('canvas.pj'); const R = box.getBoundingClientRect(), q = cv.getBoundingClientRect();
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let t = cv.height, bo = -1, l = cv.width, r = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 16) { if (y < t) t = y; if (y > bo) bo = y; if (x < l) l = x; if (x > r) r = x; }
    const ky = q.height / cv.height, kx = q.width / cv.width; return { arriba: Math.round(q.top + t * ky - R.top), abajo: Math.round(R.bottom - (q.top + (bo + 1) * ky)), izq: Math.round(q.left + l * kx - R.left), der: Math.round(R.right - (q.left + (r + 1) * kx)), alto: Math.round(R.height) }; }, sel);
  const bien = m => m && m.arriba >= 11 && m.abajo >= 7 && m.izq >= 3 && m.der >= 3;

  // 1 · el personaje adentro del fondo: alto, con mucho pelo y agrandado a mano, en todos los anchos, en Hoy y en Yo
  for (const W of [390, 1000, 1440]) { const p = await nueva(W, 860, perfil({ acomodo: { fon_quebrada: { x: 0.42, y: -0.3, s: 1.4, mx: 0, my: 0, ms: 1 } } }));
    const h = await adentro(p, '#app .hero2'); ok(bien(h), W + ' Hoy: el personaje agrandado y corrido queda adentro, con margen ' + JSON.stringify(h));
    await ir(p, 'yo'); const y = await adentro(p, '#app .yohero, #app #pjsec'); ok(bien(y), W + ' Yo: ídem ' + JSON.stringify(y));
    await p.close(); }
  // de entrada (sin acomodar) queda donde estaba en el celular: con margen y apoyado abajo
  { const p = await nueva(390, 844, perfil({ peinado: 'base', edad: 'joven', alt: 'media' })); const h = await adentro(p, '#app .hero2');
    ok(h && h.abajo <= 12 && h.arriba >= 12, 'de entrada, apoyado abajo como siempre ' + JSON.stringify(h)); await p.close(); }
  // «Acomodar» no lo deja sacar del cuadro (ni mientras se arrastra, ni lo que se guarda)
  { const p = await nueva(1000, 860, perfil()); await ir(p, 'yo'); await A(p, 'acomodar', undefined, 600);
    const box = await p.evaluate(() => { const r = document.querySelector('#pjsec').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await p.mouse.move(box[0], box[1]); await p.mouse.down(); await p.mouse.move(box[0] - 600, box[1] - 400, { steps: 8 }); await p.waitForTimeout(150);
    const mov = await adentro(p, '#pjsec'); await p.mouse.up(); await p.waitForTimeout(150);
    await p.evaluate(() => { const r = document.querySelector('#acobar input[type=range]'); if (r) { r.value = 140; r.dispatchEvent(new Event('input')); } }); await p.waitForTimeout(150);
    const gr = await adentro(p, '#pjsec');
    await p.evaluate(() => { const x = document.querySelector('#acobar [data-x="listo"]'); x && x.click(); }); await p.waitForTimeout(500);
    const guard = await p.evaluate(() => Object.values(window.DAILY.get().profile.acomodo || {})[0]); const fin = await adentro(p, '#pjsec');
    ok(bien(mov) && bien(gr) && bien(fin), 'Acomodar: arrastrado lejos y agrandado, no sale del cuadro ' + JSON.stringify([mov, gr, fin]));
    ok(guard && guard.x >= -0.45 && guard.y >= -0.3, 'lo que se guarda es lo que se ve ' + JSON.stringify(guard)); await p.close(); }

  // 2 y 3 · la barra lateral: una sola sección marcada; desde Grupo (con una hoja abierta) se va a cualquier sección
  { const p = await nueva(1280, 800, perfil()); const marca = () => p.evaluate(() => [...document.querySelectorAll('#nav button[aria-current]')].map(b => b.innerText.trim()).join(','));
    const clic = async t => { await p.click(`#nav button:has-text("${t}")`); await p.waitForTimeout(700); };
    await clic('Grupo'); ok(await marca() === 'Grupo', 'en Grupo, marcada Grupo y ninguna otra: ' + await marca());
    await clic('Ajustes'); ok(await marca() === 'Ajustes' && await p.evaluate(() => window.DAILY.get().view === 'mas'), 'desde Grupo, Ajustes abre Ajustes');
    await clic('Tienda'); ok(await marca() === 'Tienda', 'con la Tienda abierta, marcada la Tienda: ' + await marca());
    await clic('Hoy'); ok(await marca() === 'Hoy' && await p.evaluate(() => !window.DAILY.get().sheet && window.DAILY.get().view === 'hoy'), 'con una hoja abierta, la barra igual lleva a Hoy');
    await clic('Grupo'); await A(p, 'gEjemplo', undefined, 1500); await p.evaluate(() => window.DAILY.openSheet({ view: 'grupo', gt: 'muro' })); await p.waitForTimeout(600);
    await clic('Ajustes'); ok(await p.evaluate(() => window.DAILY.get().view === 'mas' && !window.DAILY.get().sheet), 'desde el chat del Grupo, Ajustes cambia de pantalla');
    for (const t of ['Rezar', 'Día', 'Yo', 'Grupo', 'Hoy']) { await clic(t); ok(await marca() === t, 'marcada ' + t); }
    // 6 · títulos en una línea
    const tl = await p.evaluate(() => { const h = document.querySelector('#app .top h1'); return [h.innerHTML, Math.round(h.getBoundingClientRect().height)]; }); ok(!/<br/.test(tl[0]) && tl[1] < 56, 'Hoy: «Buen día, …» en una línea ' + tl);
    await clic('Rezar'); const tr = await p.evaluate(() => { const h = document.querySelector('#app .top h1'); return [h.textContent, Math.round(h.getBoundingClientRect().height)]; }); ok(tr[0] === '¿Cómo querés rezar hoy?' && tr[1] < 56, 'Rezar en una línea ' + tr);
    // 8 · «Venid a mí»
    ok(await p.evaluate(() => /«Venid a mí todos/.test(document.querySelector('#app .rpie').textContent)), '«Venid a mí…» en minúscula');
    // 5 · columnas parejas: Hoy con Mi lucha / hábitos a la izquierda; Día y Ajustes parejas
    await clic('Hoy'); const hz = await p.evaluate(() => { const iz = document.querySelector('#app .ancol.izq'), de = document.querySelector('#app .ancol.der'); return { iz: [...iz.children].map(e => e.className), a: iz.offsetHeight, b: de.offsetHeight }; });
    ok(hz.iz.some(c => /habhoy|luchac/.test(c)) && hz.iz.findIndex(c => /rgh/.test(c)) < hz.iz.findIndex(c => /habhoy|luchac/.test(c)), 'Hoy: hábitos o Mi lucha a la izquierda, debajo del rango ' + JSON.stringify(hz));
    for (const v of ['dia', 'mas']) { await ir(p, v); const c = await p.evaluate(() => { const iz = document.querySelector('#app > .ancols .ancol.izq'), de = document.querySelector('#app > .ancols .ancol.der'); return iz && de ? [iz.offsetHeight, de.offsetHeight, iz.children.length, de.children.length] : null; });
      ok(c && c[2] && c[3] && Math.min(c[0], c[1]) / Math.max(c[0], c[1]) > 0.4, v + ': dos columnas parejas ' + c); }
    // 7 · sin flechas de volver en Grupo y Ajustes; sin los accesos de Yo; «este dispositivo»
    ok(!(await p.evaluate(() => { const b = document.querySelector('#app .subtop [data-a="volverTab"]'); return b && b.offsetParent; })), 'Ajustes sin la flecha de volver');
    ok(!/este teléfono/.test(await p.textContent('#app')), 'Ajustes: nada de «este teléfono» en la compu');
    await clic('Grupo'); ok(!(await p.evaluate(() => { const b = document.querySelector('#app .subtop [data-a="volverTab"]'); return b && b.offsetParent; })), 'Grupo sin la flecha de volver');
    await clic('Yo'); ok(await p.evaluate(() => [...document.querySelectorAll('#app .row.yomas')].every(e => !e.offsetParent)), 'Yo sin Mi grupo, Tienda ni Ajustes y más (están en la barra)');
    await p.close(); }

  // 9 · Día sin diarias, en el celular y en la compu; el celular sigue con sus flechas y accesos
  for (const W of [390, 1280]) { const p = await nueva(W, 844, perfil()); await ir(p, 'dia');
    const d = await p.evaluate(() => ({ t: document.querySelector('#app').textContent, bar: !!document.querySelector('#app > .bar'), r: (document.querySelector('#app .top .r') || {}).textContent || '' }));
    ok(!/Diarias/.test(d.t) && !/Oración de la mañana/.test(d.t) && !/\d de \d/.test(d.r) && !d.bar && /Hábitos/.test(d.t), W + ' Día: sin la lista Diarias ni su contador ' + JSON.stringify({ bar: d.bar, r: d.r }));
    if (W === 390) { await ir(p, 'mas'); ok(await p.evaluate(() => { const b = document.querySelector('#app .subtop [data-a="volverTab"]'); return !!(b && b.offsetParent); }), 'en el celular, Ajustes sigue con su flecha');
      await ir(p, 'yo'); ok(await p.evaluate(() => [...document.querySelectorAll('#app .row.yomas')].filter(e => e.offsetParent).length === 3), 'en el celular, Yo sigue con sus tres accesos');
      await A(p, 'rango', undefined, 700); ok(!/diaria/i.test(await p.textContent('#sheet')), 'el rango ya no habla de diarias'); }
    await p.close(); }

  // 4 · pasar solo lo de este dispositivo: el personaje de la cuenta se respeta; si la cuenta no tenía, entra el del dispositivo; se limpia lo que la nube no acepta; lo rechazado queda
  { const p = await nueva(390, 844, perfil());
    const r = await p.evaluate(async () => { const M = window.DAILY.m52; const out = {};
      const fake = (store, rechaza) => ({ mode: 'firestore', watchDoc(k, cb) { setTimeout(() => cb(store[k] === undefined ? null : store[k]), 0); return () => {}; },
        watchCol(c, cb) { setTimeout(() => cb(Object.keys(store).filter(k => k.startsWith(c + '/')).map(k => ({ id: k.slice(c.length + 1), ...store[k] }))), 0); return () => {}; },
        async importAll(d) { if (rechaza) throw new Error('no'); for (const c of Object.keys(d)) for (const id of Object.keys(d[c])) store[c + '/' + id] = d[c][id]; return 1; },
        async setDoc(k, v) { if (rechaza && rechaza(k)) throw new Error('no'); store[k] = v; } });
      const local = { 'daily_settings/profile': { sx: 'm', prenda: 'peregrino', peinado: 'rulos', acomp: 'jose', gasto: 30 }, 'daily_days/2026-12-20': { e: 1, raro: [[1, 2], [3]], nada: null }, 'daily_days/2026-12-21': { m: 1 } };
      let s1 = { 'daily_settings/profile': { sx: 'f', prenda: 'base', nombre: 'Lorenzo', gasto: 10 } }; out.a = await M.migrarCon(fake(s1), local); out.s1 = s1;
      let s2 = { 'daily_settings/profile': { nombre: 'Lorenzo', acento: 'oro' } }; out.b = await M.migrarCon(fake(s2), local); out.s2 = s2;
      let s3 = {}; out.c = await M.migrarCon(fake(s3, k => k === 'daily_days/2026-12-21'), local); out.s3 = s3; return out; });
    const P1 = r.s1['daily_settings/profile'], P2 = r.s2['daily_settings/profile'];
    ok(P1.sx === 'f' && P1.prenda === 'base' && !P1.peinado && !P1.acomp && P1.gasto === 40, 'la cuenta ya tenía personaje: se respeta; lo gastado se suma ' + JSON.stringify(P1));
    ok(P2.sx === 'm' && P2.prenda === 'peregrino' && P2.peinado === 'rulos' && P2.acomp === 'jose' && P2.acento === 'oro', 'la cuenta no tenía personaje: entra el del dispositivo ' + JSON.stringify(P2));
    const d20 = r.s1['daily_days/2026-12-20']; ok(d20 && d20.e === 1 && !Array.isArray(d20.raro[0]) && d20.raro[0]['0'] === 1, 'lo que la nube no acepta (listas dentro de listas) se limpia ' + JSON.stringify(d20));
    ok(r.c.n >= 2 && Object.keys(r.c.quedan).join() === 'daily_days/2026-12-21' && r.s3['daily_days/2026-12-20'], 'si la tanda falla, se pasa de a uno y lo rechazado queda para la próxima ' + JSON.stringify(r.c));
    await p.close(); }

  // 10 · que no se pierda nada (Lorenzo: «se borró mi progreso con Mi lucha»): solo se escribe lo que cambió, sin pisar lo de otro dispositivo
  { const p = await nueva(390, 844, perfil({ vic: [{ id: 'pereza', ini: '2026-12-09' }] }));
    const r = await p.evaluate(async () => { const log = []; const cbs = {}; const fake = { mode: 'firestore',
        setDoc: async (q, d) => log.push(['set', q, JSON.stringify(d)]), actualizar: async (q, c, b) => log.push(['act', q, JSON.stringify(c), (b || []).join()]), mezclarDoc: async (q, d) => log.push(['mez', q, JSON.stringify(d)]),
        watchDoc: (q, cb) => { cbs[q] = cb; return () => {}; }, watchCol: (c, cb) => { cbs[c] = cb; return () => {}; } };
      window.DAILY.m53.blindar(fake);
      const viejo = { sx: 'm', nombre: 'Lorenzo', rgMax: 2 };   // lo que este dispositivo tenía guardado (sin la lucha hecha en otro)
      await fake.setDoc('daily_settings/profile', { ...viejo, rgMax: 3 });                 // todavía no llegó nada: se suma, no se pisa
      cbs['daily_settings/profile'](viejo); cbs['daily_days']([{ id: '2026-12-27', e: 1, vc: { pereza: 1 } }]);
      await fake.setDoc('daily_settings/profile', { ...viejo, rgMax: 3 });                 // solo el campo que cambió
      await fake.setDoc('daily_settings/profile', { ...viejo, rgMax: 3 });                 // nada nuevo: no se escribe
      const sinNombre = { ...viejo, rgMax: 3 }; delete sinNombre.nombre; await fake.setDoc('daily_settings/profile', sinNombre);   // sacar algo a propósito sigue andando
      await fake.setDoc('daily_days/2026-12-28', { ent: 1, ddn: 0 });                     // un día que este dispositivo no tiene: se suma
      await fake.setDoc('daily_days/2026-12-27', { e: 1, vc: { pereza: 1 }, m: 1 });      // un día conocido: solo lo nuevo
      await fake.setDoc('daily_settings/premios', { items: [] });                          // lo demás, como siempre
      return log; });
    ok(r[0] && r[0][0] === 'mez' && r[0][1] === 'daily_settings/profile', 'sin lo de la nube todavía, el perfil se suma (no se pisa) ' + JSON.stringify(r[0]));
    ok(r[1] && r[1][0] === 'act' && r[1][2] === '{"rgMax":3}' && r[1][3] === '', 'con lo de la nube, se escribe solo el campo que cambió ' + JSON.stringify(r[1]));
    ok(r.length === 6 && r[2][0] === 'act' && r[2][3] === 'nombre', 'sin cambios no se escribe; lo que se saca a propósito se borra ' + JSON.stringify(r.slice(2)));
    ok(r[3] && r[3][0] === 'mez' && r[3][1] === 'daily_days/2026-12-28' && r[4][0] === 'act' && r[4][2] === '{"m":1}' && r[5][0] === 'set', 'los días: el desconocido se suma; del conocido, solo lo nuevo; lo demás igual ' + JSON.stringify(r.slice(3)));
    await p.evaluate(() => window.DAILY.ACC.lucha()); await p.waitForTimeout(500);
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))['daily_settings/profile']);
    ok(st && st.nombre === 'Lorenzo' && st.vic && st.vic[0].id === 'pereza' && st.vicEsc, 'sin cuenta, el perfil queda entero y Mi lucha anota sus medallas ' + JSON.stringify(st && st.vicEsc));
    await p.close(); }
  // 11 · recuperar Mi lucha: si se perdió la lista (o empezó de nuevo), los días anotados la devuelven; «No, gracias» no la vuelve a ofrecer
  { const dias = {}; for (let i = 9; i <= 27; i++) dias['daily_days/2026-12-' + String(i).padStart(2, '0')] = { e: 1, ent: 1, vc: { pereza: 1 }, vm: { pereza: [1, 0, 0] } };
    const p = await nueva(390, 844, perfil({}), dias);
    await A(p, 'lucha', null, 600);
    let t = await p.evaluate(() => (document.querySelector('#sheet .vresc') || {}).innerText || '');
    ok(/Pereza/.test(t) && /9 de diciembre/.test(t) && /19 días sin caer/.test(t) && /Recuperar/.test(t), 'Mi lucha ofrece recuperar los días anotados: ' + t.replace(/\n/g, ' '));
    await A(p, 'vicRescatar', 'pereza', 600);
    let st = await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))['daily_settings/profile']);
    t = await p.evaluate(() => document.querySelector('#sheet').innerText);
    ok(st.vic && st.vic[0].id === 'pereza' && st.vic[0].ini === '2026-12-09' && !/Encontramos/.test(t) && /19 días sin caer/.test(t), 'al recuperar vuelve la lucha con su cuenta ' + JSON.stringify(st.vic));
    ok(st.nombre === 'Lorenzo' && st.peinado === 'rulos', 'recuperar no toca el resto del perfil');
    await p.evaluate(async () => { const P = window.DAILY.get().profile; await window.DAILY.be().setDoc('daily_settings/profile', { ...P, vic: [{ id: 'pereza', ini: '2026-12-28' }] }); }); await p.waitForTimeout(300);
    await A(p, 'lucha', null, 500);
    ok(await p.evaluate(() => !!document.querySelector('#sheet .vresc')), 'empezada de nuevo hoy: ofrece los días de antes');
    await A(p, 'vicRescNo', 'pereza', 500);
    st = await p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local'))['daily_settings/profile']);
    ok(st.vic[0].ini === '2026-12-28' && (st.vicNo || []).includes('pereza') && await p.evaluate(() => !document.querySelector('#sheet .vresc')), '«No, gracias» no cambia nada y no vuelve a ofrecer');
    await p.close(); }
  console.log(errs.concat(fails).join('\n') || 'TODO OK t78'); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})().catch(e => { console.log('EXC', e.message); process.exit(1); });
