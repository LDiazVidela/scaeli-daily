// t77 · Daily 2.52 (Lorenzo, 27/12 20:51): la compu con diseño propio (barra lateral, Hoy/Día/Yo en dos columnas, Rezar en grilla,
// hojas en el centro) sin tocar el celular; el personaje y el progreso iguales en todos lados (lo hecho sin cuenta pasa a la cuenta,
// se juntan los datos sin perder nada, el personaje se vuelve a dibujar si el perfil cambia desde otro dispositivo); los corazones
// arriba, junto al rango; «Qué suma» en grupos de fichas.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const dias = (a, z) => { const o = []; for (let d = new Date(a + 'T12:00'); d <= new Date(z + 'T12:00'); d.setDate(d.getDate() + 1)) o.push(d.toISOString().slice(0, 10)); return o; };
  const datos = () => { const D = {}; dias('2026-11-20', '2026-12-26').forEach((f, i) => { D['daily_days/' + f] = { e: 1, r: i % 2, m: 1, dd: { d1: 1 }, ent: f >= '2026-12-21' ? 1 : undefined, ddn: f >= '2026-12-21' ? 1 : undefined, t: 1000 + i }; });
    D['daily_settings/profile'] = { sx: 'm', prenda: 'peregrino', nombre: 'Lolo', consent: 1, fondo: 'fon_quebrada', acomp: 'jose', rg2: { ini: '2026-12-21' }, rgMax: 3 };
    D['daily_settings/rutina'] = { diarias: [{ id: 'd1', t: 'Ángelus' }], habitos: [{ id: 'h1', t: 'Rezar antes de comer' }] }; return D; };
  const nueva = async (W, H, tema) => { const ctx = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|navigator.vibrate/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-27T10:30:00-03:00'));
    await p.goto(R); await p.evaluate(([D, t]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); if (t) localStorage.setItem('daily_theme', t); localStorage.setItem('scaeli-daily-local', JSON.stringify(D)); }, [datos(), tema]);
    await p.reload(); await p.waitForTimeout(2400); return p; };
  const A = async (p, a, q, ms = 450) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const ir = async (p, v) => { await p.evaluate(v => window.DAILY.ir(v), v); await p.waitForTimeout(700); };

  // 1 · la compu (1440): barra lateral, dos columnas, grilla, hojas en el centro
  for (const tema of ['', 'dark']) { const p = await nueva(1440, 900, tema), T = tema ? ' (negro)' : '';
    const nav = await p.evaluate(() => { const n = document.querySelector('#nav'), r = n.getBoundingClientRect(), B = [...n.querySelectorAll('button')].filter(x => x.offsetParent);
      return { l: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), vh: innerHeight, marca: !!document.querySelector('#nav .navmarca').offsetParent, b: B.map(x => x.innerText.trim()).join(','), fila: B.every(x => getComputedStyle(x).flexDirection === 'row') }; });
    ok(nav.l === 0 && nav.w === 248 && nav.h === nav.vh && nav.marca && nav.b === 'Hoy,Rezar,Día,Yo,Grupo,Tienda,Ajustes' && nav.fila, 'la barra pasa a la izquierda, con la marca y tres accesos más' + T + ' ' + JSON.stringify(nav));
    const hoy = await p.evaluate(() => { const iz = document.querySelector('#app .ancols .ancol.izq'), de = document.querySelector('#app .ancols .ancol.der'); if (!iz || !de) return null; const a = iz.getBoundingClientRect(), d = de.getBoundingClientRect(), app = document.querySelector('#app').getBoundingClientRect();
      return { iz: [...iz.children].map(e => e.className.split(' ').slice(-1)[0]), de: [...de.children].slice(0, 2).map(e => e.className.split(' ').slice(-1)[0]), lado: a.right <= d.left && Math.abs(a.top - d.top) < 2, ancho: Math.round(app.width), izqX: Math.round(app.left) }; });
    ok(hoy && hoy.iz.includes('hero2') && hoy.iz.includes('rgh') && hoy.de[0] === 'momento' && hoy.lado && hoy.ancho > 900 && hoy.izqX >= 248, 'Hoy en dos columnas: personaje y rango a la izquierda, la oración a la derecha' + T + ' ' + JSON.stringify(hoy));
    ok(await p.evaluate(() => { const c = document.querySelector('#app .rgh .rgcor'); return !!c && !!c.closest('.n'); }), 'los corazones junto al rango' + T);
    await ir(p, 'dia'); ok(await p.evaluate(() => !!document.querySelector('#app .ancol.izq .hab') && !!document.querySelector('#app .ancol.der')), 'Día en dos columnas' + T);
    await ir(p, 'yo'); ok(await p.evaluate(() => !!document.querySelector('#app .ancol.izq .yohero') && !!document.querySelector('#app .ancol.der .yomas')), 'Yo en dos columnas' + T);
    ok(await p.evaluate(() => { const c = document.querySelector('#app .yohero canvas.pj'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return true; return false; }), 'el personaje se dibuja en la columna' + T);
    await ir(p, 'rezar'); const rz = await p.evaluate(() => { const c = document.querySelector('#app .carr'); const s = getComputedStyle(c); return { d: s.display, cols: s.gridTemplateColumns.split(' ').length, ov: c.scrollWidth <= c.clientWidth + 1 }; });
    ok(rz.d === 'grid' && rz.cols >= 4 && rz.ov, 'Rezar en grilla, sin deslizar' + T + ' ' + JSON.stringify(rz));
    await ir(p, 'mas'); ok(await p.evaluate(() => !!document.querySelector('#app > .ancols .ancol.der') && document.querySelector('.nav .navmas button[data-view="mas"]').getAttribute('aria-current') === 'page' && !document.querySelector('.nav .in > button[data-view="yo"]').getAttribute('aria-current')), 'Ajustes en dos columnas, marcado en la barra' + T);
    await ir(p, 'hoy'); await A(p, 'rango', undefined, 700);
    const hoja = await p.evaluate(() => { const s = document.querySelector('#sheet').getBoundingClientRect(); const cx = 248 + (innerWidth - 248) / 2; return { w: Math.round(s.width), c: Math.round(s.left + s.width / 2 - cx), top: Math.round(s.top), bot: Math.round(innerHeight - s.bottom) }; });
    ok(hoja.w === 720 && Math.abs(hoja.c) <= 1 && hoja.top > 20 && hoja.bot > 20, 'las hojas, una ventana en el centro del contenido' + T + ' ' + JSON.stringify(hoja));
    await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(300);
    await A(p, 'tienda', undefined, 600); ok(await p.evaluate(() => document.querySelector('#sheet').getBoundingClientRect().width === 720), 'la Tienda también en el centro' + T); await p.evaluate(() => window.DAILY.closeSheet());
    // al achicar la ventana vuelve el diseño del celular, y al agrandar vuelve el de la compu
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(700);
    const ch = await p.evaluate(() => ({ cols: !!document.querySelector('#app .ancols'), navAbajo: Math.round(document.querySelector('#nav').getBoundingClientRect().bottom) === innerHeight && document.querySelector('#nav').getBoundingClientRect().width === innerWidth, marca: !!document.querySelector('#nav .navmarca').offsetParent }));
    ok(!ch.cols && ch.navAbajo && !ch.marca, 'al achicar la ventana, el diseño del celular ' + JSON.stringify(ch) + T);
    await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(700); ok(await p.evaluate(() => !!document.querySelector('#app .ancols')), 'al agrandar, otra vez las columnas' + T);
    await p.close(); }

  // 2 · el celular (390) queda como estaba: barra abajo con cuatro pestañas, sin columnas, sin la marca ni los accesos de la compu
  { const p = await nueva(390, 844); const m = await p.evaluate(() => { const n = document.querySelector('#nav').getBoundingClientRect(); return { cols: !!document.querySelector('.ancols'), b: [...document.querySelectorAll('#nav button')].filter(x => x.offsetParent).length, abajo: Math.round(n.bottom) === innerHeight, ancho: Math.round(n.width) === innerWidth, extra: [...document.querySelectorAll('#nav .navmarca, #nav .navmas')].some(e => e.offsetParent), app: Math.round(document.querySelector('#app').getBoundingClientRect().width) }; });
    ok(!m.cols && m.b === 4 && m.abajo && m.ancho && !m.extra && m.app <= 360, 'el celular como antes ' + JSON.stringify(m));
    await A(p, 'rango', undefined, 700); const s = await p.evaluate(() => { const r = document.querySelector('#sheet').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(innerHeight - r.bottom)]; }); ok(s[0] === 0 && s[1] === 390 && s[2] === 0, 'en el celular las hojas siguen subiendo desde abajo ' + s);
    // «Qué suma» en grupos de fichas; «Qué resta» aparte
    const q = await p.evaluate(() => ({ g: [...document.querySelectorAll('#sheet .rgsuma .rgg span')].map(e => e.textContent), f: document.querySelectorAll('#sheet .rgtiles:not(.uno) .rgt').length, r: document.querySelectorAll('#sheet .rgtiles.uno .rgt.menos').length, dos: getComputedStyle(document.querySelector('#sheet .rgtiles')).gridTemplateColumns.split(' ').length, med: /hasta \+1\.500/.test(document.querySelector('#sheet').textContent) }));
    ok(q.g.join('|') === 'Rezando|Tu día|Mi lucha y las misiones' && q.f === 16 && q.r === 2 && q.dos === 2 && q.med, '«Qué suma» en tres grupos de fichas de a dos, y «Qué resta» aparte ' + JSON.stringify(q));
    const ancho = await p.evaluate(() => [...document.querySelectorAll('#sheet .rgt')].every(t => { const r = t.getBoundingClientRect(); return [...t.children].every(c => { const q = c.getBoundingClientRect(); return q.left >= r.left - 1 && q.right <= r.right + 1; }); }));
    ok(ancho, 'nada se sale de su ficha'); await p.evaluate(() => window.DAILY.closeSheet());
    await A(p, 'monedas', undefined, 600); ok(await p.evaluate(() => document.querySelectorAll('#sheet .rgt').length === 3 && /7 días seguidos/.test(document.querySelector('#sheet .rgsuma').textContent) && !/misión/i.test(document.querySelector('#sheet .rgsuma').textContent)), 'las monedas: tres fichas de constancia (2.55)'); await p.evaluate(() => window.DAILY.closeSheet());
    // sin cuenta: el aviso en Yo para entrar y tenerlo en todos lados
    await ir(p, 'yo'); const sc = await p.evaluate(() => { const c = document.querySelector('#app .sincro'); const t = document.querySelector('#app .yotabs'); return c ? { t: c.textContent, login: !!c.querySelector('#login'), antes: !!(t && (c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) } : null; });
    ok(sc && /solo en este dispositivo/.test(sc.t) && sc.login && sc.antes, 'sin cuenta: en Yo, «Entrar» para tener el personaje en todos lados ' + JSON.stringify(sc));
    // si el perfil cambia desde otro dispositivo (llega solo, sin tocar la pantalla), el personaje se vuelve a dibujar
    const hash = () => p.evaluate(() => { const c = document.querySelector('#app canvas.pj'); if (!c) return 'x'; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 5) h = (h * 31 + d[i]) | 0; return h; });
    await ir(p, 'hoy'); const h0 = await hash(), html0 = await p.evaluate(() => document.querySelector('#app').innerHTML.length);
    await p.evaluate(async () => { const be = window.DAILY.be(), P = window.DAILY.get().profile; await be.setDoc('daily_settings/profile', { ...P, prenda: 'deportiva' }); }); await p.waitForTimeout(900);
    ok(h0 !== await hash(), 'un cambio de ropa que llega de otro dispositivo se ve enseguida (aunque la pantalla sea la misma: ' + (html0 === await p.evaluate(() => document.querySelector('#app').innerHTML.length)) + ')');
    await p.close(); }

  // 3 · pasar lo hecho sin cuenta a la cuenta: se junta sin perder nada; el personaje del dispositivo manda; el progreso se suma
  { const p = await nueva(390, 844);
    const r = await p.evaluate(async () => { const M = window.DAILY.m52;
      const cuenta = { 'daily_days/2026-12-20': { e: 1, t: 5, dd: { d1: 1 } }, 'daily_days/2026-12-21': { r: 1, t: 7 }, 'daily_settings/profile': { sx: 'f', prenda: 'base', nombre: 'Lorenzo', gasto: 100, rgMax: 4, rg2: { ini: '2026-12-15' }, prot: [{ f: '2026-12-10', t: 1 }], acento: 'oro' },
        'daily_settings/premios': { items: ['fon:fon_tabor'], vis: [] }, 'daily_settings/rutina': { diarias: [{ id: 'a', t: 'Laudes' }], habitos: [] } };
      const local = { 'daily_days/2026-12-21': { e: 1, t: 9, dd: { d2: 1 } }, 'daily_days/2026-12-22': { m: 1, t: 3 }, 'daily_settings/profile': { sx: 'm', prenda: 'peregrino', peinado: 'b', piel: 2, nombre: 'Lolo', acomp: 'jose', gasto: 60, rgMax: 2, rg2: { ini: '2026-12-20' }, prot: [{ f: '2026-12-22', t: 2 }] },
        'daily_settings/premios': { items: ['ros:olivo'], vis: [] }, 'daily_settings/rutina': { diarias: [{ id: 'b', t: 'Ángelus' }, { id: 'a', t: 'Laudes' }], habitos: [] }, 'daily_settings/grupo': { gid: 'LOCAL' }, 'daily_novenas/n1': { d: 3 } };
      const store = JSON.parse(JSON.stringify(cuenta)); let escrito = null;
      const be = { mode: 'firestore', watchDoc(k, cb) { setTimeout(() => cb(store[k] === undefined ? null : store[k]), 0); return () => {}; },
        watchCol(c, cb) { setTimeout(() => cb(Object.keys(store).filter(k => k.startsWith(c + '/')).map(k => ({ id: k.slice(c.length + 1), ...store[k] }))), 0); return () => {}; },
        async importAll(d) { escrito = d; let n = 0; for (const c of Object.keys(d)) for (const id of Object.keys(d[c])) { store[c + '/' + id] = d[c][id]; n++; } return n; } };
      const n = await M.migrarCon(be, local); return { n, escrito, store }; });
    const P = r.store['daily_settings/profile'];
    ok(P.sx === 'f' && P.prenda === 'base' && P.peinado === undefined && P.acomp === undefined && P.nombre === 'Lorenzo', '2.53: al pasar solo, el personaje de la cuenta se respeta entero ' + JSON.stringify(P));
    ok(P.gasto === 160 && P.rgMax === 4 && P.rg2.ini === '2026-12-15' && P.prot.length === 2 && P.acento === 'oro', 'el progreso se suma: gastado 100 + 60, el mejor rango, el primer día, los dos protectores, lo que solo tenía la cuenta queda');
    const d21 = r.store['daily_days/2026-12-21'];
    ok(r.store['daily_days/2026-12-20'].e === 1 && d21.r === 1 && d21.e === 1 && d21.t === 9 && d21.dd.d2 === 1 && r.store['daily_days/2026-12-22'].m === 1, 'los días se juntan: nada rezado se pierde');
    ok(r.store['daily_settings/premios'].items.join() === 'fon:fon_tabor,ros:olivo', 'lo comprado en los dos lados queda: ' + r.store['daily_settings/premios'].items.join());
    ok(r.store['daily_settings/rutina'].diarias.map(x => x.id).join() === 'a,b', 'las diarias sin repetir');
    ok(!r.store['daily_settings/grupo'] && r.store['daily_novenas/n1'].d === 3, 'el grupo de prueba local no pasa; las novenas sí');
    // la detección: hay algo para pasar si quedaron días o un personaje elegido
    ok(await p.evaluate(() => { const L = window.DAILY.m52.localPend(); return !!L && L.nd > 20 && L.ap; }), 'detecta lo que quedó en el dispositivo');
    await p.close(); }

  // 4 · 2.52.1 (Lorenzo: «¿sacaste a Jesús niño? … soy el creador»): el equipo tiene Scaeli+ sin documento de pago, y el Niño pedía «pagado»
  for (const [nom, equipo, regalos, gratis, espera] of [['el creador lo tiene siempre', true, [], false, true], ['el creador viendo como gratis, no', true, [], true, false], ['con el regalo pero sin Scaeli+ pagado, no', false, ['nino2026'], false, false]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    if (equipo) await p.route('**/js/app.js', async r => { const res = await r.fetch(); const t = (await res.text()).replace('const delEquipo=()=>', 'const delEquipo=()=>true||'); await r.fulfill({ response: res, body: t, headers: { ...res.headers(), 'content-type': 'application/javascript' } }); });
    await p.goto(R); await p.evaluate(([Rg, g]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); if (g) localStorage.setItem('daily_plus_como_gratis', '1'); localStorage.setItem('scaeli-daily-local', JSON.stringify({ 'daily_settings/profile': { sx: 'm', nombre: 'Lolo', acomp: 'nino', regalos: Rg, rg2: { ini: '2026-12-27' } } })); }, [regalos, gratis]); await p.reload(); await p.waitForTimeout(2400);
    const hoy = await p.evaluate(() => [...document.querySelectorAll('#app img.masc')].some(i => /nino\.png$/.test(i.getAttribute('src'))));
    await A(p, 'tienda', undefined, 600); const ti = await p.evaluate(() => /Niño Jesús/.test(document.querySelector('#sheet').textContent));
    ok(hoy === espera && ti === espera, 'Niño Jesús: ' + nom + ' (Hoy ' + hoy + ', Tienda ' + ti + ')'); await ctx.close(); }

  console.log(errs.concat(fails).join('\n') || 'TODO OK t77'); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})().catch(e => { console.log('EXC', e.message); process.exit(1); });
