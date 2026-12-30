// t76 · Daily 2.51 (Lorenzo, 27/12): un solo rango que sube y baja (−25 por día sin entrar, salvo protector; −2 por diaria sin hacer;
// −3 por caída en un hábito; nada antes del primer día de 2.51); las medallas de Mi lucha suman; corazones que se pierden sin entrar
// y vuelven rezando; el personaje gris que te extraña; protectores con monedas; premios por rango; sin tareas; «S+» dorado; Tienda
// con botones centrados y «Gratis» dorado; el panel Acomodar legible en pergamino; el rango junto a cada nombre del grupo.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const dias = (desde, hasta) => { const o = []; for (let d = new Date(desde + 'T12:00'); d <= new Date(hasta + 'T12:00'); d.setDate(d.getDate() + 1)) o.push(d.toISOString().slice(0, 10)); return o; };
  const nueva = async (tema, plus) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|navigator.vibrate/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-27T10:30:00-03:00')); p._tema = tema; p._plus = plus; return p; };
  const entrar = async (p, D) => { await p.goto(R); await p.evaluate(([d, t, pl]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (t) localStorage.setItem('daily_theme', t); localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [D, p._tema, p._plus]); await p.reload(); await p.waitForTimeout(2300); };
  const A = async (p, a, q, ms = 350) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const rutina = { diarias: [{ id: 'd1', t: 'Ángelus' }], habitos: [{ id: 'h1', t: 'Rezar antes de comer' }] };
  // historia base: muchos días rezados antes del primer día de 2.51 (no restan aunque falten días), y desde el 24 la cuenta nueva
  const base = (o = {}) => { const D = {}; dias('2026-11-01', '2026-12-23').forEach((f, i) => { if (i % 4 === 3) return; D['daily_days/' + f] = { e: 1, r: 1, m: 1, n: 1, x: 1, t: 1000 + i }; });
    D['daily_days/2026-12-25'] = { e: 1, ent: 1, ddn: 1, dd: o.dd25 || {}, t: 2000 };
    D['daily_days/2026-12-26'] = { e: 1, ent: 1, ddn: 1, dd: { d1: 1 }, hb: { h1: { p: 1, m: o.caida ? 1 : 0 } }, t: 2001 };
    D['daily_settings/profile'] = Object.assign({ sx: 'm', prenda: 'base', nombre: 'Lolo', consent: 1, rg2: { ini: '2026-12-24' }, rgMax: 7 }, o.perfil || {});
    D['daily_settings/rutina'] = rutina; return D; };
  const puntos = async p => { await A(p, 'rango', undefined, 500); const t = await p.$eval('#sheetIn .rgtop .n > small:last-child', e => e.textContent); await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(250); return +((t.match(/([\d.]+) puntos/) || [])[1] || '-1').replace(/\./g, ''); };

  // 1 · la cuenta: el día sin entrar resta 25 salvo protector; la diaria sin hacer, 2; la caída, 3; las medallas de Mi lucha suman
  let p = await nueva(); await entrar(p, base());
  const P0 = await puntos(p); ok(P0 > 300, 'hay puntos de antes: ' + P0);
  const hoyTxt = await p.textContent('#app');
  ok((await p.$$('#app .card.rgh')).length === 1 && /Tu rango/.test(hoyTxt) && /Te faltan|rango más alto/.test(hoyTxt) && /Para subir hoy/.test(hoyTxt), 'Hoy: una sola tarjeta de rango con la barra y qué hacer para subir');
  ok((await p.$$('#app img[src*="assets/rangos/"]')).length === 1, 'Hoy: un solo escudo de rango');
  ok((await p.$$('#app .rgh .rgcor img')).length === 5, 'Hoy: los corazones junto al rango');
  await p.close();
  p = await nueva(); await entrar(p, base({ perfil: { prot: [{ f: '2026-12-20' }] } })); const P1 = await puntos(p);
  ok(P1 - P0 === 25, 'el protector cuida el día sin entrar (+25): ' + P0 + ' → ' + P1);
  const tx1 = await (async () => { await A(p, 'rango', undefined, 500); const t = await p.textContent('#sheetIn'); await p.evaluate(() => window.DAILY.closeSheet()); return t; })();
  ok(/Sin protectores|Tenés 0/.test(tx1) || !/Tenés 1 protector/.test(tx1), 'el protector usado ya no se cuenta');
  ok(/Usados: 24\/12/.test(tx1), 'dice qué día se usó');
  await p.close();
  p = await nueva(); await entrar(p, base({ dd25: { d1: 1 } })); const P2 = await puntos(p); ok(P2 - P0 === 12, 'la diaria hecha suma 10 y sin hacer resta 2: ' + (P2 - P0)); await p.close();
  p = await nueva(); await entrar(p, base({ caida: 1 })); const P3 = await puntos(p); ok(P0 - P3 === 3, 'la caída en un hábito resta 3: ' + (P0 - P3)); await p.close();
  p = await nueva(); await entrar(p, base({ perfil: { vic: [{ id: 'pereza', ini: '2026-12-10' }] } })); const P4 = await puntos(p);
  ok(P4 - P0 >= 60, 'las medallas de Mi lucha (1 y 7 días) suman al rango: +' + (P4 - P0));
  await A(p, 'lucha', undefined, 500); const tl = await p.textContent('#sheetIn');
  ok(/medalla/i.test(tl) && !/escudo/i.test(tl) && /no rest|no te resta|no restan/i.test(tl.replace(/\s+/g, ' ')) && /protector/i.test(tl), 'Mi lucha habla de medallas, caer no resta y no usa protectores: ' + [/medalla/i.test(tl), !/escudo/i.test(tl), /no resta/i.test(tl), /protector/i.test(tl)] + ' ' + tl.slice(0, 600));
  await p.close();

  // 2 · la hoja «Tu rango»: una escalera de 8 con un premio por rango, nada de oraciones como premio
  p = await nueva(); await entrar(p, base()); await A(p, 'rango', undefined, 600);
  const hoja = await p.evaluate(() => ({ t: document.querySelector('#sheetIn').textContent, filas: document.querySelectorAll('#sheetIn .rgfila').length, pr: [...document.querySelectorAll('#sheetIn .rgfila .rgpr b')].map(e => e.textContent.trim()) }));
  ok(hoja.filas === 8, 'la escalera tiene 8 rangos: ' + hoja.filas);
  ok(/Qué suma/.test(hoja.t) && /Qué resta/.test(hoja.t) && /−25/.test(hoja.t) && /−2/.test(hoja.t) && /−3/.test(hoja.t), 'qué suma y qué resta');
  ok(hoja.pr.length === 7 && hoja.pr.every(x => !/oraci|rezo|rosario|novena/i.test(x)), 'un premio por rango y ninguno es para rezar: ' + hoja.pr.join(' | '));
  ok(/No se compran/i.test(hoja.t) && /nunca se premia con oraciones/i.test(hoja.t), 'los premios se ganan, no se compran');
  // los premios ganados se usan: tema Vitral, ícono dorado, aura
  await A(p, 'rgUsar', 'tema', 500); ok(await p.evaluate(() => document.documentElement.getAttribute('data-acento') === 'vitral'), 'tema Vitral');
  await A(p, 'rgUsar', 'icono', 500); ok(await p.evaluate(() => /icons\/oro\//.test(document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href'))), 'ícono dorado');
  ok(await p.evaluate(() => document.documentElement.classList.contains('pj-aura')), 'aura en el personaje');
  await A(p, 'rgUsar', 'aura', 500); ok(await p.evaluate(() => !document.documentElement.classList.contains('pj-aura')), 'el aura se puede sacar');
  await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(250);
  // la placa con el título y el marco en Yo
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(800);
  const placa = await p.evaluate(() => { const e = document.querySelector('#app .placa'); return e ? { t: e.textContent, m: e.classList.contains('rgmarco') } : null; });
  ok(placa && /Lolo/.test(placa.t) && /Rango/.test(placa.t) && placa.m, 'Yo: nombre, rango, título y marco ' + JSON.stringify(placa));
  // las monedas: la ayuda con la lista
  await A(p, 'monedas', undefined, 500); const mon = await p.evaluate(() => ({ t: document.querySelector('#sheetIn').textContent, n: document.querySelectorAll('#sheetIn .rgt').length }));
  ok(/Cómo se ganan las monedas/.test(mon.t) && mon.n === 3 && /constancia/i.test(mon.t) && /nunca con plata|no se compran con plata/i.test(mon.t), 'la ayuda de las monedas: se ganan con constancia (' + mon.n + ')');   // 2.55
  await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(250);
  // ya no hay tareas en Día
  await p.evaluate(() => window.DAILY.ir('dia')); await p.waitForTimeout(600);
  ok(!(await p.$('form[data-f="prop"]')) && !/Agregar tarea/.test(await p.textContent('#app')), 'Día sin tareas');
  await p.close();

  // 3 · subir de rango: festejo con el premio; la primera vez no festeja
  p = await nueva(); await entrar(p, base({ perfil: { rgMax: 0 } })); await p.waitForTimeout(900);
  ok(/¡Subiste a /.test(await p.textContent('body')) && /Ganaste:/.test(await p.textContent('body')), 'festejo al subir de rango con su premio');
  await p.close();
  p = await nueva(); const Dn = base(); delete Dn['daily_settings/profile'].rgMax; await entrar(p, Dn); await p.waitForTimeout(900);
  ok(!/¡Subiste a /.test(await p.textContent('body')), 'la primera vez no festeja (guarda el rango en silencio)');
  ok(typeof (await p.evaluate(() => window.DAILY.get().profile.rgMax)) === 'number', 'guardó el rango alcanzado'); await p.close();

  // 4 · corazones y color: sin entrar varios días, gris y «te extrañé»; rezando vuelve
  const gris = rez => { const D = {}; dias('2026-12-01', '2026-12-14').forEach((f, i) => { D['daily_days/' + f] = { e: 1, r: 1, t: 1000 + i }; });
    if (rez) D['daily_days/2026-12-27'] = { e: 1, t: 3000 };
    D['daily_settings/profile'] = { sx: 'f', prenda: 'base', nombre: 'Ana', consent: 1, rg2: { ini: '2026-12-15' }, rgMax: 2 }; D['daily_settings/rutina'] = rutina; return D; };
  p = await nueva('dark'); await entrar(p, gris(false));
  const g0 = await p.evaluate(() => ({ sat: getComputedStyle(document.documentElement).getPropertyValue('--pj-sat').trim(), t: (document.querySelector('#app .extranio') || {}).textContent || '', on: document.querySelectorAll('#app .rgh .rgcor img:not(.off)').length, filt: (() => { const c = document.querySelector('.extranio .ds-retrato canvas'); return c ? getComputedStyle(c).filter : ''; })() }));
  ok(g0.sat === '0' && g0.on === 0, 'sin entrar: 0 corazones y el personaje gris ' + JSON.stringify(g0));
  ok(/Te extrañé/.test(g0.t) && !/culpa|deberías|abandon/i.test(g0.t), 'te extraña con cariño: ' + g0.t);
  ok(/saturate\(0\)/.test(g0.filt), 'el retrato del diálogo también gris: ' + g0.filt);
  await p.close();
  p = await nueva(); await entrar(p, gris(true));
  const g1 = await p.evaluate(() => ({ sat: +getComputedStyle(document.documentElement).getPropertyValue('--pj-sat').trim(), t: (document.querySelector('#app .extranio') || {}).textContent || '', on: document.querySelectorAll('#app .rgh .rgcor img:not(.off)').length }));
  ok(g1.on === 1 && g1.sat > 0 && g1.sat < 1 && /Gracias por volver/.test(g1.t), 'rezar devuelve un corazón y color ' + JSON.stringify(g1));
  // la Tienda: no se venden corazones
  await A(p, 'tienda', undefined, 600); ok(!(await p.$('#sheetIn [data-a="tiendaTab"][data-p="vida"]')) && !/Comprar corazón|vela/i.test(await p.textContent('#sheetIn .ttabs')), 'no se venden corazones');
  await p.close();

  // 5 · protectores: con monedas ganadas, hasta 2; sin monedas no
  p = await nueva(); await entrar(p, base()); await A(p, 'tienda', undefined, 600); await A(p, 'tiendaTab', 'prot', 400);
  ok(/Protector de rango/.test(await p.textContent('#sheetIn')) && await p.$('#sheetIn img[src="assets/iconos/lampara.png"]'), 'pestaña Protector con la lámpara');
  ok(await p.$('#sheetIn .tbolsa [data-a="monedas"]'), '«¿Cómo se ganan?» en la Tienda');
  const g = async () => p.evaluate(() => { const P = window.DAILY.get().profile; return { n: (P.prot || []).length, g: P.gasto || 0 }; });
  const s0 = await g(); await A(p, 'protComprar', undefined, 500); await A(p, 'protComprar', undefined, 500); await A(p, 'protComprar', undefined, 500); const s1 = await g();
  ok(s1.n === 2 && s1.g - s0.g === 200, 'compra hasta 2 protectores a 100 monedas: ' + JSON.stringify([s0, s1]));
  await p.close();
  p = await nueva(); const Dp = base(); Object.keys(Dp).forEach(k => { if (/days\/2026-1[12]-(0|1)/.test(k)) delete Dp[k]; }); await entrar(p, Dp); await A(p, 'tienda', undefined, 500); await A(p, 'tiendaTab', 'prot', 300);
  const m = await p.evaluate(() => +((document.querySelector('#sheetIn .tmon') || {}).textContent || '').replace(/\D/g, '').slice(0, 6));
  if (m < 100) { await A(p, 'protComprar', undefined, 400); ok(!(await p.evaluate(() => (window.DAILY.get().profile.prot || []).length)), 'sin monedas no se compra'); }
  await p.close();

  // 6 · Scaeli+ «S+» dorado, sin «(Scaeli+)» en los nombres; Tienda centrada y «Gratis» dorado; Acomodar legible
  p = await nueva('', true); await entrar(p, base({ perfil: { prenda: 'zuecos', acomp: 'nino', regalos: ['nino2026'], fondo: 'fon_quebrada' } }));
  const PJn = await p.evaluate(async () => { const PJ = await import('./js/personaje.js'); return Object.values(PJ.PRENDAS || {}).map(x => (x && (x.n || x[0])) || '').join('|'); });
  ok(!/\(Scaeli\+\)/.test(PJn), 'ninguna prenda dice «(Scaeli+)»');
  await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(700); await A(p, 'yoTab', 'ropa', 500);
  const ropa = await p.evaluate(() => { const e = document.querySelector('.yopan[data-tab="ropa"]') || document.querySelector('#app'); const s = e.querySelector('.splus'); return { t: e.textContent, s: !!s, col: s ? getComputedStyle(s).color : '', plusGris: !!e.querySelector('.pzt .plusc, .pzt .mas') }; });
  ok(!/\(Scaeli\+\)/.test(ropa.t) && ropa.s, 'Ropa: etiqueta S+ y nombres limpios');
  if (ropa.col) { const [r, gg, bb] = ropa.col.match(/\d+/g).map(Number); ok(r > bb && r >= gg, 'la etiqueta S+ es dorada: ' + ropa.col); }
  await A(p, 'acomodar', undefined, 500);
  const aco = await p.evaluate(() => { const bar = document.querySelector('#acobar'); if (!bar) return null; const cs = getComputedStyle(bar); const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const tx = [...bar.querySelectorAll('button, small, span, p, label')].filter(e => e.textContent.trim() && e.offsetParent); const peor = Math.min(...tx.map(e => Math.abs(lum(getComputedStyle(e).color) - lum(cs.backgroundColor))));
    const volver = [...bar.querySelectorAll('button')].find(b => /como estaba/i.test(b.textContent)); return { fondo: lum(cs.backgroundColor), peor, alto: volver ? volver.getBoundingClientRect().height : 0 }; });
  ok(aco && aco.fondo > 150 && aco.peor > 80, 'Acomodar en pergamino: panel claro y texto legible ' + JSON.stringify(aco));
  ok(aco && aco.alto > 0 && aco.alto <= 56, '«Volver a como estaba» en una línea: ' + (aco && aco.alto));
  await p.evaluate(() => { const x = document.querySelector('#acobar [data-x="listo"]'); x && x.click(); }); await p.waitForTimeout(300);
  await A(p, 'tienda', undefined, 600);
  const ti = await p.evaluate(() => { const f = [...document.querySelectorAll('#sheetIn .tfila')].slice(0, 4).map(c => { const bt = c.querySelector('.buy, button.ghost, .ti button, button'); if (!bt) return null; const a = c.getBoundingClientRect(), q = bt.getBoundingClientRect(); return { ta: getComputedStyle(bt).textAlign, jc: getComputedStyle(bt).justifyContent, d: Math.abs((q.left + q.width / 2) - (a.left + a.width / 2)) }; }).filter(Boolean);
    const gr = document.querySelector('#sheetIn .plusb.gratis'); return { f, gr: gr ? getComputedStyle(gr).color : '' }; });
  ok(ti.f.length && ti.f.every(x => x.d < 3 && (x.ta === 'center' || x.jc === 'center')), 'Tienda: Elegir/Quitar centrados ' + JSON.stringify(ti.f));
  if (ti.gr) { const [r, gg, bb] = ti.gr.match(/\d+/g).map(Number); ok(!(gg > r + 20) && r > bb, '«Gratis» dorado: ' + ti.gr); } else ok(true, 'sin etiqueta Gratis visible');
  await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(250);
  // 7 · el grupo: el rango junto a cada nombre (y el título)
  await A(p, 'grupo', undefined, 400); await A(p, 'gEjemplo', undefined, 1500); await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(300);
  await p.evaluate(() => window.DAILY.openSheet({ view: 'grupo', gt: 'miembros' })); await p.waitForTimeout(900);
  const gm = await p.evaluate(() => ({ n: document.querySelectorAll('#sheetIn small.rgn').length, img: document.querySelectorAll('#sheetIn .rgi img[src*="assets/rangos/"]').length, t: [...document.querySelectorAll('#sheetIn small.rgn')].map(e => e.textContent).join(' | ') }));
  ok(gm.n >= 2 && gm.img >= 2, 'Grupo: el rango junto a cada nombre ' + JSON.stringify(gm));
  const fic = await p.evaluate(() => window.DAILY.miFicha()); ok(fic && typeof fic.rk === 'number' && typeof fic.rkm === 'number' && typeof fic.rg === 'number', 'la ficha del grupo manda rk/rkm (y rg para las versiones viejas)');
  // el pie del chat: del color de la hoja, caja y botones de 44, enviar redondo
  await p.evaluate(() => window.DAILY.openSheet({ view: 'grupo', gt: 'muro' })); await p.waitForTimeout(900);
  const pie = await p.evaluate(() => { const c = document.querySelector('#sheet .cpie'); if (!c) return null; const env = c.querySelector('button[type="submit"]'), inp = c.querySelector('input'), r = env.getBoundingClientRect(), sc = c.parentElement.parentElement.getBoundingClientRect(), q = c.getBoundingClientRect();
    return { mismo: getComputedStyle(c).backgroundColor === getComputedStyle(document.querySelector('#sheet')).backgroundColor, env: [Math.round(r.width), Math.round(r.height), getComputedStyle(env).borderRadius], inp: Math.round(inp.getBoundingClientRect().height), adentro: r.right <= q.right - 2 && q.right <= sc.right + 1 }; });
  ok(pie && pie.mismo && pie.env[0] === 44 && pie.env[1] === 44 && pie.env[2] === '50%' && pie.inp === 44 && pie.adentro, 'el pie del chat: parejo y el botón de enviar adentro ' + JSON.stringify(pie));
  await p.close();

  // 9 · la hoja para confesarse: si después te confesaste, empieza una nueva; si es de otro día, se puede empezar de cero
  const conHoja = async (hoja, D) => { const q = await nueva(); await q.goto(R); await q.evaluate(([h, d]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); localStorage.setItem('daily_hoja', JSON.stringify(h)); localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [hoja, D]); await q.reload(); await q.waitForTimeout(2300); await A(q, 'exConf', undefined, 600); return q; };
  p = await conHoja({ m: { Dios: [0, 1] }, n: {}, u: '', f: '2026-12-20' }, { 'daily_days/2026-12-22': { cj: 1 } });
  ok(!/Tenés una hoja/.test(await p.textContent('#sheetIn')) && !/Dios/.test(await p.evaluate(() => localStorage.getItem('daily_hoja') || '')), 'confesión después de armar la hoja: la hoja vieja ya no aparece');
  await p.close();
  p = await conHoja({ m: { Dios: [0, 1] }, n: {}, u: '', f: '2026-12-20' }, { 'daily_days/2026-12-10': { cj: 1 } });
  const hj = await p.evaluate(() => { const a = document.querySelector('#sheetIn .hojaya'); const r = a && a.getBoundingClientRect(); return a ? { t: a.textContent, arriba: r.top < 200, nueva: !!a.querySelector('[data-a="hojaNueva"]') } : null; });
  ok(hj && /Tenés una hoja del 20\/12: 2 cosas anotadas/.test(hj.t) && hj.arriba && hj.nueva, 'hoja de otro día: el aviso arriba con «Empezar una nueva» ' + JSON.stringify(hj));
  await p.close();

  console.log(errs.concat(fails).join('\n') || 'TODO OK t76'); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})().catch(e => { console.log('EXC', e.message); process.exit(1); });
