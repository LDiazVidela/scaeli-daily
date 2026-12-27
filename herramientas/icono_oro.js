// 2.51 · el «Ícono dorado» (premio del rango Platino): la misma «Puerta de luz» de icono_puerta.js, en oro y con aura, sobre negro.
// Es el logo vectorial (no un dibujo del personaje). Genera icons/oro/icon-192.png, icon-512.png y apple-touch-icon.png.
// Uso: node herramientas/icono_oro.js   (necesita playwright)
const { chromium } = require('playwright'); const fs = require('fs');
const P = 'M302 812V452a210 210 0 0 1 420 0V812ZM302 812V738H382V664H462V590H562V664H642V738H722V812ZM494 392h36v54h54v36h-54v108h-36v-108h-54v-36h54Z';
const svg = lado => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="${lado}" height="${lado}"><defs>
<linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#24201A"/><stop offset="1" stop-color="#0B0B0D"/></linearGradient>
<radialGradient id="a" cx="512" cy="470" r="470" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F6D774" stop-opacity=".55"/><stop offset=".55" stop-color="#E3B341" stop-opacity=".18"/><stop offset="1" stop-color="#E3B341" stop-opacity="0"/></radialGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1BF"/><stop offset=".45" stop-color="#F2C858"/><stop offset="1" stop-color="#B8861F"/></linearGradient></defs>
<rect width="1024" height="1024" fill="url(#f)"/><rect width="1024" height="1024" fill="url(#a)"/>
<path fill-rule="evenodd" fill="url(#s)" d="${P}"/></svg>`;
(async () => {
  fs.mkdirSync('icons/oro', { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, lado] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]]) {
    await p.setViewportSize({ width: lado, height: lado });
    await p.setContent(`<body style="margin:0">${svg(lado)}</body>`);
    await p.screenshot({ path: `icons/oro/${f}.png`, clip: { x: 0, y: 0, width: lado, height: lado } });
  }
  await b.close(); console.log('ícono dorado listo');
})();
