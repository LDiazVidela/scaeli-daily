// Service worker: la app funciona sin señal. El índice se busca primero en la red (para recibir versiones nuevas) y cae al caché.
// Los Evangelios (evangelio/*.json) y las novenas se guardan al pasar, así quedan los días ya vistos.
const VERSION = "scaeli-daily-v106";
const SHELL = ["./", "./index.html", "./css/app.css", "./css/v2.css", "./css/v3.css", "./assets/fuentes/ebgaramond.woff2", "./js/app.js", "./js/firebase.js", "./js/nativo.js", "./js/avisos-url.js", "./js/pdf.js", "./vendor/firebase/firebase-app.js", "./vendor/firebase/firebase-auth.js", "./vendor/firebase/firebase-firestore.js", "./vendor/firebase/firebase-analytics.js", "./vendor/firebase/firebase-messaging.js", "./privacidad.html", "./terminos.html", "./data/plus.js", "./data/retiros.js", "./js/audio.js", "./data/habitos.js", "./data/oraciones_mas.js", "./data/palabra.js", "./data/libros.js", "./data/cancionero.js", "./data/vicios.js", "./js/cancionero.js", "./data/catecismo.js", "./data/novenas.js", "./data/examen.js", "./data/misa.js", "./data/juego.js", "./data/propio.js", "./data/santos.js", "./data/santoral.js", "./data/santoral-mas.js", "./biblia/indice.json", "./js/personaje.js", "./manifest.webmanifest",
  // 2.49: el sistema de diseño (tokens, piezas, letra), los íconos pixel y los escudos de Mi lucha
  "./css/tokens.css", "./css/componentes.css", "./css/v5-tipos.css", "./css/v5.css", "./css/v6-ancho.css", "./js/v5.js",
  ...["adoracion","agregar","agua","ajustes","angelus","avisos","biblia","biblioteca","buscar","caminos","cancionero","candado","catecismo","cerrar","chat","confesion","consagracion","contacto","corazon","cruz","desafio","dia","diarias","donar","editar","encuentros","estrella","evangelio","examen","fondo","grupo","habitos","horas","hoy","intenciones","lectio","lampara","lucha","manana","monedas","musica","noche","notas","novena","oraciones","paloma","peinado","plus","premio","racha","retiros","rezar","ropa","rosario","salir","santo","santoral","tienda","tilde","volver","yo"].map((k) => "./assets/iconos/" + k + ".png"),
  ...["hierro","bronce","plata","oro","diamante","dominado"].map((k) => "./assets/escudos/" + k + ".png"),
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/oro/icon-192.png", "./icons/oro/apple-touch-icon.png", "./data/citas.js", "./data/homilias.js", "./assets/fuentes/inter.woff2",
  "./data/cartas.js", "./assets/fuentes/cinzel.woff2", "./assets/fuentes/cormorant-i.woff2",
  ...["abraham","agustin","ambrosio","andres","angelelli","antonio","antula","atanasio","avila","bartololongo","benitaarias","benito","bosco","brochero","camilarolon","carlo","carlosaustria","cayetano","cecilia","ceferino","chiarabadano","chiaracorbella","clara","crisostomo","esquiu","esteban","faustina","francisco","frassati","gabriel","gaudi","ignacio","ines","isabel","javier","jeronimo","jose","josegregorio","joselito","jp2","juan","juana","juanbautista","kolbe","lauravicuna","lazaro","lejeune","lorenzo","lucia","magdalena","mariabetania","marta","miguel","moises","natanael","negromanuel","pablo","pastor","pedro","pio","pironio","porres","rafael","rendiles","reymago","romero","rosa","samaritana","santiago","sebastian","shaw","talbot","tarcisio","teresa","teresita","tomas","tomasmoro","torot","virgenmaria"].map((k) => "./assets/santos/" + k + ".png"),
  ...["miguel","guarda","lujan","valle","teresita","jose","carlo","brochero","antula","ceferino","francisco","pio","rosa","jpii","teresa","nino"].map((k) => "./assets/acompanantes/" + k + ".png"),
  ...["hierro","bronce","plata","oro","platino","diamante","celestial","divino"].map((k) => "./assets/rangos/" + k + ".png"),
  "./assets/personaje/m.png", "./assets/personaje/f.png", "./assets/personaje/pj.json", "./assets/personaje/extras.png", "./assets/personaje/piezas_m.png", "./assets/personaje/piezas_f.png", "./assets/personaje/piezas_m_m.png", "./assets/personaje/piezas_f_m.png", "./assets/personaje/m_piel.png", "./assets/personaje/f_piel.png", "./assets/personaje/m_pelo.png", "./assets/personaje/f_pelo.png", "./assets/personaje/m_pant.png", "./assets/personaje/f_pant.png", "./assets/ilus/daily_plus_adviento.png", "./assets/ilus/daily_plus_pesebre.png",
  ...["morada","morada_off","rosa","rosa_off"].map((k) => "./assets/vela_" + k + ".png"),
  ...["m_nino","f_nino","m_jadulto","f_jadulto","m_adulto","f_adulto","m_mayor","f_mayor"].flatMap((k) => ["./assets/personaje/" + k + ".png", "./assets/personaje/" + k + "_piel.png", "./assets/personaje/" + k + "_pant.png"]),
  ...["m_nino","f_nino","m_jadulto","f_jadulto","m_adulto","f_adulto"].map((k) => "./assets/personaje/" + k + "_pelo.png"),
  ...["marco-gloria.png","marco-martir.png","marco-oro.png","marco-plata.png","dorso.webp","sobre.png","album.webp"].map((k) => "./assets/cartas/" + k),
  ...["manana","mediodia","tarde","noche","evangelio","rosario","horas","oraciones","novenas","examen","confesion","misa","santo","biblia","gozosos","luminosos","dolorosos","gloriosos","biblioteca","donar","grupo","camino","cancionero","adoracion","santoral","palabra","notas","fon_lujan","fon_quebrada","fon_pampa","fon_misiones","fon_jardin","fon_emaus","fon_fatima","fon_tabor","fon_roma","fon_asis","fon_lago","fon_desierto","fon_nieve","fon_catacumbas","fon_belen","fogon","parroquia"].map((k) => "./assets/ilus/daily_" + k + ".png")];
// 2.56.1 (Lorenzo vio el personaje con los dibujos viejos justo después de publicar): GitHub Pages manda «max-age=600», así que el
// navegador podía dar hasta 10 minutos un archivo viejo junto con la app nueva. Ahora todo se pide con «no-cache»: el navegador
// pregunta al servidor si cambió (si no cambió, la respuesta es corta y usa lo que ya tiene) y nunca mezcla una versión con otra.
const FRESCO = { cache: "no-cache" };
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, FRESCO)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // la Biblia (biblia/*.json) y lo que se abre se guarda al pasar: lo leído queda para leer sin señal
  if (url.origin !== location.origin) return; // Firebase y los sitios de afuera van directo a la red (2.1: nada de terceros en el caché)
  e.respondWith(
    (e.request.mode === "navigate" ? fetch(e.request.url, { ...FRESCO, credentials: "same-origin" }) : fetch(new Request(e.request, FRESCO))).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html")))
  );
});

// 2.6 · Avisos de Scaeli (push web de Firebase Cloud Messaging). Sin SDK acá: el aviso llega como JSON
// {notification:{title,body,image}, data, fcmOptions:{link}} y se muestra tal cual. Tocar el aviso abre la app (o el enlace del aviso).
self.addEventListener("push", (e) => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (err) { p = {}; }
  const n = p.notification || {}, d = p.data || {}, titulo = n.title || d.title || "Scaeli";
  const link = (p.fcmOptions && p.fcmOptions.link) || n.click_action || d.link || "./";
  e.waitUntil(self.registration.showNotification(titulo, { body: n.body || d.body || "", icon: n.icon || "./icons/icon-192.png", badge: "./icons/icon-192.png", image: n.image || undefined, tag: d.tag || "scaeli-aviso", renotify: !!d.tag, data: { link } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const link = new URL((e.notification.data && e.notification.data.link) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => { const c = cs.find((x) => x.url.startsWith(self.registration.scope)); if (c) { c.focus(); if (link !== c.url && c.navigate) return c.navigate(link); return; } return self.clients.openWindow(link); }));
});
