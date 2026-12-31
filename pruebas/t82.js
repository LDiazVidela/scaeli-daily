// t82 · Daily 2.56.1: con el service worker, un archivo que cambia en el servidor llega nuevo enseguida, aunque el servidor diga
// «max-age=600» (como GitHub Pages); y sin conexión la app sigue abriendo con lo guardado. Antes, en los 10 minutos después de
// publicar, el celular podía mezclar la app nueva con dibujos viejos (Lorenzo, 31/12: «mirá cómo hace el cuerpo»).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const RAIZ = path.join(__dirname, '..'), PUERTO = 8799;
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
let prueba = 'uno', pedidos = 0;
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); let cuerpo, tipo;
  if (u === '/prueba-sw.txt') { pedidos++; cuerpo = Buffer.from(prueba); tipo = 'text/plain'; }
  else { const f = path.join(RAIZ, u === '/' ? 'index.html' : u); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } cuerpo = fs.readFileSync(f); tipo = TIPOS[path.extname(f)] || 'application/octet-stream'; }
  const etag = '"' + crypto.createHash('sha1').update(cuerpo).digest('hex').slice(0, 16) + '"';
  const h = { 'Content-Type': tipo, 'Cache-Control': 'max-age=600', 'ETag': etag };
  if (q.headers['if-none-match'] === etag) { r.writeHead(304, h); r.end(); return; }
  r.writeHead(200, h); r.end(cuerpo); });
(async () => { await new Promise(ok => srv.listen(PUERTO, ok));
  const b = await chromium.launch(); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  // sin ctx.route: interceptar pedidos apaga el caché del navegador, y esta prueba es justamente sobre ese caché
  await p.goto('http://localhost:' + PUERTO + '/index.html'); await p.evaluate(() => { localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); });
  await p.reload(); await p.waitForTimeout(1500);
  const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; for (let i = 0; i < 60 && !navigator.serviceWorker.controller; i++) await new Promise(ok => setTimeout(ok, 250)); return { activo: !!(r && r.active), controla: !!navigator.serviceWorker.controller, cache: (await caches.keys()).join(',') }; });
  if (!sw.controla) { await p.reload(); await p.waitForTimeout(1500); sw.controla = await p.evaluate(() => !!navigator.serviceWorker.controller); }
  ok(sw.activo && sw.controla && /scaeli-daily-v\d+/.test(sw.cache), 'el service worker está activo y controla la página (' + sw.cache + ')');
  ok(await p.evaluate(async () => { const c = await caches.open((await caches.keys()).find(k => /scaeli-daily/.test(k))); return !!(await c.match('./assets/personaje/m.png')) && !!(await c.match('./js/app.js')); }), 'guardó la app y los dibujos del personaje');
  const leer = () => p.evaluate(() => fetch('/prueba-sw.txt').then(r => r.text()));
  ok(await leer() === 'uno', 'primer pedido: «uno»');
  prueba = 'dos'; ok(await leer() === 'dos', 'cambia en el servidor y llega nuevo enseguida, aunque diga max-age=600');
  const antes = pedidos; ok(await leer() === 'dos' && pedidos === antes + 1, 'si no cambió, se pregunta al servidor (respuesta corta) y sigue igual');
  await ctx.setOffline(true);
  ok(await leer() === 'dos', 'sin conexión, lo último que llegó');
  await p.reload(); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => !!document.querySelector('#app') && document.querySelector('#app').innerText.length > 100), 'sin conexión, la app abre igual');
  await ctx.setOffline(false);
  if (errs.length) fails.push(...errs.slice(0, 5));
  if (fails.length) { console.log(fails.join('\n')); process.exitCode = 1; } else console.log('t82 OK');
  await b.close(); srv.close(); })();
