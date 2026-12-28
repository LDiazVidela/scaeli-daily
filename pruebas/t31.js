// t31 · Daily 2.0: piel nueva (bordó y crema, tipografía del sistema, barra flotante), entrada con la «Puerta de luz»,
// ocho rangos con insignias y puntitos (Celestial y Glorioso —«Divino» hasta 2.9— piden racha de más de 30 días), portadas propias, Ángelus y latín en Más.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  // Entrada
  let t = await p.evaluate(() => document.querySelector('.login').innerText);
  ok(/Tu fe, a otro nivel/.test(t) && /Scaeli\s*Daily/.test(t), 'entrada con el lema y la marca: ' + t.slice(0, 80).replace(/\n/g, ' | '));
  ok(await p.evaluate(() => { const i = document.querySelector('.login .marca img'); return !!i && /icons\/icon-512\.png$/.test(i.src) && i.naturalWidth === 512; }), 'ícono Puerta de luz en la entrada');
  ok(await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(244, 236, 216)', 'fondo pergamino (2.49)');
  ok(await p.evaluate(() => /^"?Inter/.test(getComputedStyle(document.body).fontFamily)), 'letra limpia: Inter (2.49)');
  ok(await p.evaluate(() => Math.round(document.querySelector('#invitado').getBoundingClientRect().height)) === 54, 'botones de la entrada de 54');
  await p.click('#invitado'); await p.waitForTimeout(1100);
  const A = async (a, q, ms = 450) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = async () => p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}'));
  const K = 'scaeli-daily-local';
  // Barra flotante con las cinco secciones y su nombre a la vista
  const nav = await p.evaluate(() => { const n = document.querySelector('#nav .in'), B = [...n.querySelectorAll('button')].filter(x => x.offsetParent);   /* 2.52: los accesos de la barra lateral de la compu no se ven en el celular */ return { h: Math.round(n.getBoundingClientRect().height), n: B.length, vis: B.every(x => getComputedStyle(x.querySelector('span')).display !== 'none'), act: B.filter(x => x.getAttribute('aria-current') === 'page').map(x => x.innerText.trim()).join() }; });
  ok(nav.h >= 56 && nav.n === 4 && nav.vis && nav.act === 'Hoy', 'barra inferior: ' + JSON.stringify(nav));
  // Rangos: 30 días perfectos = 540 = Diamante I, y ya no es el más alto
  const sembrar = async (n) => { await p.evaluate(([K, n]) => { const s = JSON.parse(localStorage.getItem(K) || '{}'); Object.keys(s).filter(k => k.startsWith('daily_days/')).forEach(k => delete s[k]); const pad = x => String(x).padStart(2, '0'); const f = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); for (let i = 0; i < n; i++) { const d = new Date(); d.setDate(d.getDate() - i); s['daily_days/' + f(d)] = { m: 1, r: 1, rn: 1, t: Date.now() }; } localStorage.setItem(K, JSON.stringify(s)); }, [K, n]);
    await p.reload(); await p.waitForTimeout(1300); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(500);
    return p.evaluate(() => { const c = document.querySelector('.rangoc'); return { t: c.innerText.replace(/\s+/g, ' '), on: c.querySelectorAll('.rgtop .rgd i.on').length, esc: c.querySelectorAll('.rgesc span').length, yo: (c.querySelector('.rgesc span.yo') || {}).innerText, img: (c.querySelector('.rgtop img.escudo') || {}).src || '', nat: (c.querySelector('.rgtop img.escudo') || {}).naturalWidth, faltan: c.querySelectorAll('.rgesc span.falta').length }; }); };
  // 2.51: un solo rango (la misma escalera que en Hoy): ocho escalones por puntos totales, sin «de perseverancia» ni «últimos 30 días»
  const U = [0, 300, 1000, 2500, 5000, 9000, 15000, 25000], N = ['Hierro', 'Bronce', 'Plata', 'Oro', 'Platino', 'Diamante', 'Celestial', 'Glorioso'];
  const pts = r => +((r.t.match(/([\d.]+) puntos/) || [])[1] || '-1').replace(/\./g, '');
  const esper = n => { let i = 0; while (i + 1 < U.length && n >= U[i + 1]) i++; return N[i]; };
  let r = await sembrar(30); const p30 = pts(r);
  ok(p30 > 0 && r.yo === esper(p30) && new RegExp('Tu rango ' + esper(p30), 'i').test(r.t) && !/perseverancia|Últimos 30 días/i.test(r.t), '30 días: ' + p30 + ' puntos = ' + esper(p30) + ': ' + JSON.stringify(r).slice(0, 220));
  ok(r.esc === 8 && new RegExp('assets/rangos/' + esper(p30).toLowerCase() + '\\.png$').test(r.img) && r.nat === 64 && r.on === 0, 'escalera de ocho e insignia de PixelLab, sin puntitos: ' + r.esc + ' ' + r.img.slice(-30) + ' ' + r.nat);
  r = await sembrar(110); const p110 = pts(r); ok(p110 > p30 && r.yo === esper(p110), 'con más días, más puntos: ' + p110 + ' = ' + esper(p110));
  r = await sembrar(10); const p10 = pts(r); ok(p10 < p30 && r.yo === esper(p10) && /Te faltan/.test(r.t), '10 días: ' + p10 + ' = ' + esper(p10));
  // Portadas propias (los caminos guiados son de Scaeli+: se activa el gancho de prueba solo para mirar la portada)
  await p.evaluate(() => localStorage.setItem('daily_plus_prueba', '1'));
  for (const [view, extra, nom] of [['libros', {}, 'biblioteca'], ['donar', {}, 'donar'], ['grupo', {}, 'grupo'], ['camino', {}, 'plus_adviento'], ['camino', { p: 'navidad' }, 'camino']]) {
    await p.evaluate(([view, extra]) => window.DAILY.openSheet({ view, ...extra }), [view, extra]); await p.waitForTimeout(700);
    const im = await p.evaluate(() => { const i = document.querySelector('#sheet .sbanner img'); return i ? { src: i.getAttribute('src'), w: i.naturalWidth, h: i.naturalHeight } : null; });
    ok(im && im.src === 'assets/ilus/daily_' + nom + '.png' && im.w === 320 && im.h === 184, 'portada propia de ' + view + ': ' + JSON.stringify(im)); await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(200); }
  await p.evaluate(() => localStorage.removeItem('daily_plus_prueba'));
  // Más: interruptores, Ángelus y latín
  await p.evaluate(() => window.DAILY.ir('mas')); await p.waitForTimeout(400);
  ok((await p.$$('.swt[role="switch"]')).length >= 5, 'interruptores en Más');
  await p.click('.swt[data-a="recTipo"][data-p="ang"]'); await p.waitForTimeout(500); let st = await LS();   // 2.11: cada recordatorio con su interruptor
  ok(st['daily_settings/recordatorios'] && st['daily_settings/recordatorios'].ang.on === true && await p.evaluate(() => document.querySelector('.swt[data-a="recTipo"][data-p="ang"]').getAttribute('aria-checked')) === 'true', 'aviso del Ángelus activado');
  await p.click('.swt[data-a="prefLat"]'); await p.waitForTimeout(600); st = await LS(); ok(st['daily_settings/profile'] && st['daily_settings/profile'].lat === true, 'preferencia de latín guardada');
  await A('oraciones'); ok(await p.evaluate(() => { const x = document.querySelector('#sheet .lat-seg button[aria-pressed="true"]'); return !!x && /Lat/.test(x.innerText); }), 'Oraciones abre en latín');
  await A('oracion', 1); t = await p.evaluate(() => document.querySelector('#sheet').innerText); ok(/Pater noster/i.test(t), 'el Padrenuestro en latín: ' + t.slice(0, 60).replace(/\n/g, ' | '));
  await A('oraLat', 0); t = await p.evaluate(() => document.querySelector('#sheet').innerText); ok(/Padre nuestro/i.test(t), 'se puede volver al español ahí mismo');
  await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(200);
  await p.click('.swt[data-a="tema"]'); await p.waitForTimeout(500); ok(await p.evaluate(() => document.documentElement.getAttribute('data-modo')) === 'negro' && await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(11, 11, 13)', 'modo negro desde Ajustes (2.49)');
  await p.click('.swt[data-a="tema"]'); await p.waitForTimeout(400);
  // Lo que se instala
  const sw = await p.evaluate(() => fetch('sw.js').then(r => r.text())); ok(/scaeli-daily-v(3[4-9]|[4-9][0-9]|[1-9][0-9]{2})/.test(sw) && /data\/retiros\.js/.test(sw) && /js\/audio\.js/.test(sw) && /assets\/cartas\//.test(sw) && /css\/v2\.css/.test(sw) && /assets\/rangos\//.test(sw) && /"biblioteca","donar","grupo","camino"/.test(sw), 'el service worker guarda lo nuevo');
  const mf = await p.evaluate(() => fetch('manifest.webmanifest').then(r => r.json())); ok(mf.theme_color === '#F4ECD8' && mf.background_color === '#F4ECD8', 'manifest en pergamino (2.49)');
  { const vf = (require('fs').readFileSync(__dirname + '/../js/app.js', 'utf8').match(/VERSION="([\d.]+)"/) || [])[1];
    ok(vf && await p.evaluate(() => import('./js/app.js').then(m => m.VERSION)) === vf, 'versión ' + vf); }
  console.log('T31', errs.concat(fails).join('\n') || 'OK'); await b.close(); })();
