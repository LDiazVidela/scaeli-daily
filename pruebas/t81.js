// t81 · Daily 2.56 (Lorenzo, 31/12: «sería bueno seguir escuchando la música de oración incluso cuando salgo de la app»): la música
// suena en un elemento de audio (un archivo armado por la app, en bucle) que sigue con la app atrás, con la pantalla bloqueada
// (Media Session) y en la app de iPhone (UIBackgroundModes audio); el final con campana y el silencio con campana siguen andando.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const errs = [], fails = []; const ok = (c, m) => { if (process.env.V) console.log((c ? '  ok ' : '  XX ') + m); if (!c) fails.push('FALLA ' + m); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.route('https://liturgiadelashoras.github.io/**', r => r.abort());
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('daily_invitado', '1'); localStorage.setItem('daily_modo_visto', '1'); localStorage.setItem('daily_ver_vista', '9.9'); localStorage.setItem('daily_plus_prueba', '1'); });
  await p.reload(); await p.waitForTimeout(2500);
  const M = () => p.evaluate(async () => { const A = await import('/js/audio.js'); const m = A.musicaAudio(), e = m.el, S = navigator.mediaSession;
    return { arch: Object.keys(m.arch), blob: !!(e && /^blob:/.test(e.src)), loop: e && e.loop, dur: e && e.duration, t: e ? e.currentTime : 0, pausado: e ? e.paused : true, est: A.musicaEstado(), titulo: S && S.metadata && S.metadata.title, estadoSesion: S && S.playbackState }; });
  const espera = async (f, ms = 20000) => { const t0 = Date.now(); let r; while (Date.now() - t0 < ms) { r = await M(); if (f(r)) return r; await p.waitForTimeout(250); } return r; };

  // 1) al abrir la hoja se arma antes el archivo de la música elegida
  await p.evaluate(() => window.DAILY.ACC.musica()); let r = await espera(r => r.arch.includes('organo'));
  ok(r.arch.includes('organo'), 'al abrir la hoja ya se arma el Órgano suave');
  ok(/salir de la app o bloquear el celular/.test(await p.evaluate(() => document.querySelector('#sheet').innerText)), 'la hoja dice que sigue con la app atrás');
  // 2) suena en un elemento de audio, en bucle, con la pantalla bloqueada
  await p.evaluate(() => window.DAILY.ACC.musPlay()); r = await espera(r => r.blob && r.loop && !r.pausado && r.t > 0.4);
  ok(r.blob && r.loop && Math.round(r.dur) === 64 && !r.pausado, 'el órgano suena desde un archivo de 64 s en bucle (' + JSON.stringify({ dur: r.dur, t: r.t }) + ')');
  ok(r.titulo === 'Órgano suave' && r.estadoSesion === 'playing', 'en la pantalla bloqueada: «Órgano suave · Scaeli Daily»');
  // 3) la app pasa atrás: sigue sonando
  const t1 = r.t;
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); Object.defineProperty(document, 'hidden', { get: () => true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); window.dispatchEvent(new Event('blur')); });
  await p.waitForTimeout(1600); r = await M();
  ok(!r.pausado && r.est && r.t > t1 + 0.8, 'con la app atrás la música sigue (' + t1.toFixed(1) + ' → ' + r.t.toFixed(1) + ' s)');
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true }); Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.evaluate(() => window.DAILY.ACC.musStop()); await p.waitForTimeout(300); r = await M();
  ok(r.pausado && !r.est && r.estadoSesion === 'none', 'parar: se apaga y sale de la pantalla bloqueada');
  // 4) con tiempo: al terminar suena la campana (también con la app atrás) y se apaga sola
  await p.evaluate(async () => { const A = await import('/js/audio.js'); A.musicaPreparar('noche'); }); await espera(r => r.arch.includes('noche'));
  await p.evaluate(async () => { const A = await import('/js/audio.js'); A.musicaPlay('noche', 0.05); });
  r = await espera(r => r.blob && r.loop && !r.pausado && r.dur > 0); ok(r.loop && Math.round(r.dur) === 88, 'la noche: un bucle de 88 s (' + r.dur + ')');
  r = await espera(r => r.blob && !r.loop && Math.round(r.dur) === 8, 9000); ok(!r.loop && Math.round(r.dur) === 8 && r.est, 'a los 3 s suena la campana del final');
  r = await espera(r => !r.est, 14000); ok(!r.est && r.estadoSesion === 'none', 'después de la campana se apaga sola');
  // 5) silencio con campana: la campana al empezar y después silencio sin que vuelva a sonar
  await p.evaluate(async () => { const A = await import('/js/audio.js'); A.musicaPlay('campana', 0); });
  r = await espera(r => r.blob && Math.round(r.dur) === 30 && !r.pausado); ok(Math.round(r.dur) === 30 && !r.loop, 'silencio con campana: la campana y 22 s de silencio');
  await p.evaluate(async () => { const A = await import('/js/audio.js'); A.musicaAudio().el.currentTime = 29.4; }); await p.waitForTimeout(1500); r = await M();
  ok(r.t > 8 && r.t < 12 && !r.pausado, 'el silencio vuelve a empezar después de la campana (no la repite): ' + r.t.toFixed(1));
  await p.evaluate(() => window.DAILY.ACC.musStop());
  // 6) la app de iPhone puede seguir con audio de fondo
  const plist = fs.readFileSync(path.join(__dirname, '..', 'app-nativa', 'ios', 'App', 'App', 'Info.plist'), 'utf8');
  ok(/<key>UIBackgroundModes<\/key>\s*<array>\s*<string>audio<\/string>/.test(plist), 'iPhone: Info.plist con UIBackgroundModes audio');

  if (errs.length) fails.push(...errs.slice(0, 5));
  if (fails.length) { console.log(fails.join('\n')); process.exitCode = 1; } else console.log('t81 OK');
  await b.close(); })();
