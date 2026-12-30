// t80 · Daily 2.55: la Tienda nueva. Dos lados (Con monedas / Especiales), las cuatro secciones, «Muy pronto», el precio de la tienda,
// comprar y restaurar (con un Capacitor de mentira), la insignia de bienhechor, Scaeli+ con el pack de la temporada, las monedas de
// constancia (lo de antes queda) y los colores del pantalón con monedas.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const R = 'http://localhost:8765/index.html';
  const nueva = async (fecha, nativo) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.route('https://liturgiadelashoras.github.io/**', r => r.abort());
    if (nativo) await p.addInitScript(() => {
      const T = []; window.__compras = T;
      const prod = id => ({ identifier: id, priceString: id === 'apoyo_pan' ? '$ 5.000' : id === 'apoyo_cosecha' ? '$ 15.000' : '$ 1.500', title: id });
      const info = () => ({ entitlements: { active: {} }, nonSubscriptionTransactions: T.map(id => ({ productIdentifier: id })) });
      window.__rcPrueba = 'clave_de_prueba';
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { Purchases: {
        configure: async () => ({}), logIn: async () => ({}), getOfferings: async () => ({ current: { availablePackages: [] } }),
        getCustomerInfo: async () => ({ customerInfo: info() }), restorePurchases: async () => { T.push('traje_carlo_acutis', 'apoyo_cosecha'); return { customerInfo: info() }; },
        getProducts: async ({ productIdentifiers }) => ({ products: productIdentifiers.map(prod) }),
        purchaseStoreProduct: async ({ product }) => { T.push(product.identifier); return { productIdentifier: product.identifier, customerInfo: info() }; } } } };
    });
    if (fecha) await p.clock.setFixedTime(new Date(fecha)); return p; };
  const A = async (p, a, q, ms = 600) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  const LS = p => p.evaluate(() => JSON.parse(localStorage.getItem('scaeli-daily-local') || '{}'));
  const PR = async p => (await LS(p))['daily_settings/profile'] || {};
  const SH = p => p.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
  const TO = p => p.evaluate(() => (document.querySelector('#toast') || {}).innerText || '');
  const B = p => p.evaluate(() => window.DAILY.m55.bolsa());
  const entrar = async (p, datos, plus) => { await p.goto(R); await p.evaluate(([pl, d]) => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); if (pl) localStorage.setItem('daily_plus_prueba', '1'); if (d) localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); }, [plus, datos]); await p.reload(); await p.waitForTimeout(2300); };
  const dias = (desde, n, v) => { const o = {}; for (let i = 0; i < n; i++) { const d = new Date(desde + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); o['daily_days/' + d.toISOString().slice(0, 10)] = v || { e: true }; } return o; };

  // 1) las monedas de constancia: lo de antes del corte queda; después, +100 a los 7 y 14 días seguidos y +100 por la medalla del grupo
  const D1 = { ...dias('2027-01-07', 14), 'daily_days/2026-12-20': { e: true, r: true }, 'daily_settings/profile': { nombre: 'Lolo', mon2: { ini: '2027-01-05' }, medallas: { g1: ['2027-01-11', '2026-12-07'] } } };
  let p = await nueva('2027-01-20T10:30:00-03:00'); await entrar(p, D1);
  let b1 = await B(p); ok(b1.antes === 25 && b1.constancia.r7 === 2 && b1.constancia.grupo === 1 && b1.constancia.racha === 14 && b1.monedas === 325, 'monedas: 25 de antes + 200 de racha + 100 del grupo = 325 ' + JSON.stringify(b1.constancia));
  await p.evaluate(() => window.DAILY.ACC.tienda()); await p.waitForTimeout(600);
  ok(/325\s*\nmonedas/.test(await SH(p)) && !/doble/.test(await SH(p)), 'la Tienda muestra 325 y no habla del doble');
  ok(/7 y 30 días seguidos con Dios/.test(await SH(p)), 'el pie de la Tienda dice cómo se ganan');
  // rezar más hoy no suma monedas
  await p.evaluate(() => window.DAILY.ACC.cerrar && window.DAILY.ACC.cerrar()); await p.waitForTimeout(200);
  await p.evaluate(async () => { const d = JSON.parse(localStorage.getItem('scaeli-daily-local')); d['daily_days/2027-01-20'] = { e: true, r: true, m: true, n: true, x: true }; localStorage.setItem('scaeli-daily-local', JSON.stringify(d)); });
  await p.reload(); await p.waitForTimeout(2200); ok((await B(p)).monedas === 325, 'rezar más cosas hoy no da más monedas');
  await A(p, 'monedas', undefined, 600); const ms = await SH(p);
  ok(/Con constancia; nunca con plata/.test(ms) && /te faltan 7 días para las próximas 100 monedas/.test(ms) && /Lo que juntaste antes de este cambio sigue siendo tuyo/.test(ms), 'la ayuda de las monedas: constancia, cuánto falta y lo de antes');
  await p.evaluate(() => window.DAILY.closeSheet()); await p.waitForTimeout(200);
  // con Scaeli+ lo de antes vale doble (como antes), lo nuevo no
  await p.close(); p = await nueva('2027-01-20T10:30:00-03:00'); await entrar(p, D1, true); b1 = await B(p);
  ok(b1.antes === 50 && b1.constancia.total === 300 && b1.monedas === 350, 'con Scaeli+: lo de antes doble (50) y lo de constancia igual (300): ' + b1.monedas);
  await A(p, 'plus', undefined, 700); ok(/El pack de la temporada, rosarios/.test(await SH(p)) && !/El doble de monedas/.test(await SH(p)), 'Scaeli+ ya no promete el doble de monedas: suma el pack de la temporada');
  await p.close();

  // 2) el corte se guarda el primer día: desde mañana (y nunca antes del 31/12/2026)
  p = await nueva('2027-01-20T10:30:00-03:00'); await entrar(p, { 'daily_settings/profile': { nombre: 'Lolo' }, 'daily_days/2027-01-19': { e: true } });
  ok(((await PR(p)).mon2 || {}).ini === '2027-01-21', 'el corte se guarda: desde mañana (' + JSON.stringify((await PR(p)).mon2) + ')');
  ok((await B(p)).monedas === 10, 'lo de antes del corte, con la regla de antes (1 Evangelio = 10)');
  await p.close();
  p = await nueva('2026-12-30T10:30:00-03:00'); await entrar(p, { 'daily_settings/profile': { nombre: 'Lolo' } });
  ok(((await PR(p)).mon2 || {}).ini === '2026-12-31', 'nunca antes del 31/12/2026');
  await p.close();

  // 3) Especiales en la web: dos lados, cuatro secciones, «Muy pronto», «En la app de Android»; las pestañas vuelven a «Con monedas»
  p = await nueva('2027-01-20T10:30:00-03:00'); await entrar(p, D1);
  await A(p, 'tienda', null, 600); ok(await p.$$eval('#sheet .tlado button', L => L.length === 2 && L[0].getAttribute('aria-selected') === 'true'), 'la Tienda tiene dos lados y abre en «Con monedas»');
  await A(p, 'tiendaLado', 'sc', 700); let s = await SH(p);
  ok(['Temporada', 'Trajes de santos', 'Fondos', 'Apoyá Scaeli'].every(t => s.includes(t)), 'Especiales: Temporada, Trajes de santos, Fondos y Apoyá Scaeli');
  ok(await p.$$eval('#sheet .tpronto', L => L.length) === 9 && await p.$$eval('#sheet .tsolo', L => L.length) === 3 && !(await p.$('#sheet [data-a="tscRestaurar"]')), 'en la web: 9 «Muy pronto» (1 temporada, 4 trajes, 4 fondos), apoyo «En la app de Android», sin Restaurar');
  ok(/Desde el 10 de febrero/.test(s) && /Con Scaeli\+ lo tenés mientras dura su temporada/.test(s), 'la temporada que viene, con su fecha y lo de Scaeli+');
  ok(!(await p.$('#sheet .tbolsa')) && !(await p.$('#sheet .ttabs')), 'Especiales no muestra las monedas ni sus pestañas');
  ok(await p.$$eval('#sheet .tsech h4 img', L => L.map(i => i.getAttribute('src').split('/').pop()).join(',')) === 'premio.png,santo.png,fondo.png,donar.png', 'cada sección con su ícono pixel');
  await A(p, 'tscComprar', 'traje_carlo_acutis', 400); ok(/Muy pronto/.test(await TO(p)), 'lo que no tiene dibujo no se compra: «Muy pronto»');
  await A(p, 'tscComprar', 'apoyo_pan', 400); ok(/desde la app de Android/.test(await TO(p)), 'en la web el apoyo se compra desde la app');
  await A(p, 'tiendaTab', 'fon', 600); ok(await p.$eval('#sheet .tlado button[data-p="mon"]', e => e.getAttribute('aria-selected')) === 'true' && await p.$('#sheet .ttabs'), 'una pestaña de monedas vuelve al lado «Con monedas»');

  // 4) los colores del pantalón con monedas: se canjean para siempre, se usan sin Scaeli+, los otros siguen con candado
  await A(p, 'tiendaTab', 'pj', 600); ok(await p.$$eval('#sheet .tcanje .tcard', L => L.length) === 5, 'Personaje: cinco colores del pantalón para canjear');
  await A(p, 'canjeComprar', 'pant:negro', 700); let pr = await PR(p);
  ok((pr.canje || []).includes('pant:negro') && (await B(p)).monedas === 175, 'canje: 325 − 150 = 175 y queda en profile.canje');
  await A(p, 'canjeComprar', 'pant:negro', 400); ok(/Ya es tuyo/.test(await TO(p)) && (await B(p)).monedas === 175, 'no se cobra dos veces');
  await A(p, 'canjeComprar', 'pant:gris', 400); await A(p, 'canjeComprar', 'pant:verde', 400); ok(/Te faltan 125 monedas/.test(await TO(p)) && !((await PR(p)).canje || []).includes('pant:verde'), 'sin monedas suficientes no se canjea');
  await p.evaluate(() => window.DAILY.closeSheet()); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(800);
  await p.evaluate(() => { const b = document.querySelector('#app [data-a="yoTab"][data-p="ropa"]'); if (b) b.click(); }); await p.waitForTimeout(500);
  const sw = await p.evaluate(() => [...document.querySelectorAll('#app button[data-a="pjSet"][data-p^="pant|"]')].map(b => b.dataset.p.split('|')[1] + ':' + (b.classList.contains('lock') ? 'lock' : 'ok')).join(','));
  ok(/negro:ok/.test(sw) && /gris:ok/.test(sw) && /beige:lock/.test(sw), 'en Yo, los colores canjeados sin candado y los otros con candado: ' + sw);
  await A(p, 'pjSet', 'pant|negro', 700); ok((await PR(p)).pant === 'negro' && await p.evaluate(() => window.DAILY.m55.pjVisible(window.DAILY.get().profile).pant) === 'negro', 'sin Scaeli+, se usa el pantalón negro canjeado');
  ok(await p.evaluate(() => window.DAILY.m55.pjVisible({ ...window.DAILY.get().profile, pant: 'beige' }).pant) !== 'beige', 'un color no canjeado no se ve sin Scaeli+');
  await p.close();

  // 5) Scaeli+ y el pack de la temporada en curso
  p = await nueva('2027-03-01T10:30:00-03:00'); await entrar(p, { 'daily_settings/profile': { nombre: 'Lolo' } }, true);
  ok(await p.evaluate(() => window.DAILY.m55.tscTiene('pack_cuaresma_2027') && !window.DAILY.m55.tscTiene('pack_pentecostes_2027')), 'con Scaeli+, en Cuaresma tenés el pack de Cuaresma (y no el que viene)');
  await A(p, 'tiendaLado', 'sc', 700); s = await SH(p); ok(/Ahora, hasta el 15 de mayo/.test(s) && /Con tu Scaeli\+/.test(s) && /Desde el 16 de mayo/.test(s), 'Temporada: la de ahora (con tu Scaeli+) y la que viene');
  await p.close();
  p = await nueva('2027-03-01T10:30:00-03:00'); await entrar(p, { 'daily_settings/profile': { nombre: 'Lolo' } });
  ok(await p.evaluate(() => !window.DAILY.m55.tscTiene('pack_cuaresma_2027')), 'sin Scaeli+ el pack no se tiene');
  await p.close();

  // 6) en la app (Capacitor de mentira): el precio de la tienda, comprar Apoyá Scaeli, la insignia, restaurar
  p = await nueva('2027-01-20T10:30:00-03:00', true); await entrar(p, { 'daily_settings/profile': { nombre: 'Lolo' } });
  await A(p, 'tiendaLado', 'sc', 1200); s = await SH(p);
  ok(/\$ 1\.500/.test(s) && /\$ 5\.000/.test(s) && /\$ 15\.000/.test(s) && await p.$('#sheet [data-a="tscRestaurar"]'), 'en la app: el precio que da la tienda y «Restaurar compras»');
  await A(p, 'tscComprar', 'apoyo_pan', 900); pr = await PR(p);
  ok((pr.bien || {}).n === 'pan' && /Gracias/.test(await TO(p)), 'comprar Pan da la insignia de bienhechor Pan');
  ok(/Sos bienhechor de Scaeli · Pan/.test(await SH(p)), 'Especiales lo agradece');
  await A(p, 'tscComprar', 'apoyo_semilla', 900); ok(((await PR(p)).bien || {}).n === 'pan', 'una Semilla después no baja la insignia');
  await p.evaluate(() => window.DAILY.closeSheet()); await p.evaluate(() => window.DAILY.ir('yo')); await p.waitForTimeout(800);
  ok(await p.evaluate(() => /Bienhechor · Pan/.test((document.querySelector('#app .placa') || {}).textContent || '')), 'la insignia se ve en Yo, bajo el nombre');
  await A(p, 'tscRestaurar', undefined, 900); pr = await PR(p);
  ok(((pr.tienda || {}).ids || []).includes('traje_carlo_acutis') && (pr.bien || {}).n === 'cosecha' && /recuperaste/.test(await TO(p)), 'Restaurar: recupera el traje y la insignia más alta (Cosecha)');
  await A(p, 'tiendaLado', 'sc', 900); ok(await p.evaluate(() => { const c = [...document.querySelectorAll('#sheet .tcard.tsc')].find(x => /Carlo/.test(x.textContent)); return !!c && /Tuyo/.test(c.textContent); }), 'lo comprado figura «Tuyo»');
  await p.close();

  if (errs.length) fails.push(...errs.slice(0, 5));
  if (fails.length) { console.log(fails.join('\n')); process.exitCode = 1; } else console.log('t80 OK');
  await b.close(); })();
