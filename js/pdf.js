// 2.12 · Un PDF de texto, armado en el teléfono (sin librerías ni servidores): lo usa la hoja de confesión («Descargar en PDF»).
// Hoja A4, Helvetica (viene en todos los lectores de PDF), acentos y ñ en WinAnsi. Corta las líneas según el ancho real de las letras.
// bloques: [{h:"Título de sección"} | {t:"Texto", chico?:1, it?:1}]

const W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,
  1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,
  333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const BASE = { "á":"a","é":"e","í":"i","ó":"o","ú":"u","ü":"u","ñ":"n","Á":"A","É":"E","Í":"I","Ó":"O","Ú":"U","Ü":"U","Ñ":"N","¿":"?","¡":"!","«":"<","»":">","·":"." };
const ESP = { "“":0x93,"”":0x94,"‘":0x91,"’":0x92,"–":0x96,"—":0x97,"…":0x85,"•":0x95 };
const ancho1 = ch => { const b = BASE[ch] || ch, c = b.charCodeAt(0); if (ESP[ch]) return ch === "—" ? 1000 : ch === "…" ? 1000 : 556; return c >= 32 && c <= 126 ? W[c - 32] : 556; };
const ancho = (s, pt, negrita) => [...s].reduce((a, ch) => a + ancho1(ch), 0) * pt / 1000 * (negrita ? 1.07 : 1);

/* a bytes WinAnsi, con los caracteres especiales de PDF escapados */
function winAnsi(s) { const out = [];
  for (const ch of String(s).normalize("NFC")) { let c = ch.codePointAt(0);
    if (ESP[ch]) c = ESP[ch]; else if (c > 255) c = 63; // lo que no entra, «?»
    if (c === 40 || c === 41 || c === 92) out.push(92); // ( ) \
    out.push(c); }
  return out; }

function cortar(t, pt, max, negrita) { const L = [];
  for (const par of String(t).split("\n")) { let ln = "";
    for (const w of par.split(/\s+/).filter(Boolean)) { const prueba = ln ? ln + " " + w : w;
      if (ancho(prueba, pt, negrita) <= max) ln = prueba;
      else { if (ln) L.push(ln); ln = w; while (ancho(ln, pt, negrita) > max) { let i = ln.length - 1; while (i > 1 && ancho(ln.slice(0, i), pt, negrita) > max) i--; L.push(ln.slice(0, i)); ln = ln.slice(i); } } }
    L.push(ln); }
  return L; }

/* logo (opcional): {w, h, rgb: Uint8Array} — se pone arriba a la izquierda, al lado del título (2.13: el ícono de Scaeli) */
export function pdfTexto(bloques, titulo, logo) {
  const PW = 595.28, PH = 841.89, M = 56, MAXW = PW - 2 * M, paginas = []; let ops = [], y = PH - M;
  const nueva = () => { if (ops.length) paginas.push(ops); ops = []; y = PH - M; };
  const linea = (s, f, pt, x) => { if (y - pt < M) nueva(); y -= pt * 1.35; ops.push({ f, pt, x, y, s }); };
  const LG = logo ? 46 : 0, xT = M + (LG ? LG + 14 : 0);
  if (titulo) { y -= 4; cortar(titulo, 20, MAXW - (xT - M), 1).forEach(s => linea(s, "F2", 20, xT)); if (LG) { y -= 2; linea("Scaeli Daily", "F1", 10, xT); y = Math.min(y, PH - M - LG); } y -= 12; }
  for (const b of bloques) {
    if (b.h) { y -= 10; if (y - 40 < M) nueva(); cortar(b.h, 13, MAXW, 1).forEach(s => linea(s, "F2", 13, M)); y -= 2; continue; }
    const pt = b.chico ? 10 : 11.5, f = b.it ? "F3" : "F1", x = /^· /.test(b.t || "") ? M + 6 : M;
    cortar(b.t || "", pt, MAXW - (x - M), 0).forEach(s => linea(s, f, pt, x)); y -= 3; }
  nueva();

  // los objetos del PDF: 1 catálogo, 2 páginas, 3-5 fuentes, y por cada página: la página y su contenido
  const objs = [], enc = s => [...s].map(c => c.charCodeAt(0));
  const fuente = n => "<< /Type /Font /Subtype /Type1 /BaseFont /" + n + " /Encoding /WinAnsiEncoding >>";
  objs[1] = enc("<< /Type /Catalog /Pages 2 0 R >>");
  objs[3] = enc(fuente("Helvetica")); objs[4] = enc(fuente("Helvetica-Bold")); objs[5] = enc(fuente("Helvetica-Oblique"));
  const kids = []; let base = 6, img = 0;
  if (logo) { img = 6; base = 7; objs[6] = [...enc("<< /Type /XObject /Subtype /Image /Width " + logo.w + " /Height " + logo.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Length " + logo.rgb.length + " >>\nstream\n"), ...logo.rgb, ...enc("\nendstream")]; }
  paginas.forEach((P, i) => { const np = base + i * 2, nc = np + 1; kids.push(np + " 0 R");
    let cuerpo = [];
    if (img && i === 0) cuerpo.push(...enc("q " + LG + " 0 0 " + LG + " " + M + " " + (PH - M - LG).toFixed(2) + " cm /Im1 Do Q\n"));
    P.forEach(o => { cuerpo.push(...enc("BT /" + o.f + " " + o.pt + " Tf " + o.x.toFixed(2) + " " + o.y.toFixed(2) + " Td ("), ...winAnsi(o.s), ...enc(") Tj ET\n")); });
    const pie = "Scaeli Daily  ·  " + (i + 1) + " de " + paginas.length;
    cuerpo.push(...enc("BT /F1 8 Tf " + M + " 30 Td ("), ...winAnsi(pie), ...enc(") Tj ET\n"));
    objs[nc] = [...enc("<< /Length " + cuerpo.length + " >>\nstream\n"), ...cuerpo, ...enc("\nendstream")];
    objs[np] = enc("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >>" + (img ? " /XObject << /Im1 " + img + " 0 R >>" : "") + " >> /Contents " + nc + " 0 R >>"); });
  objs[2] = enc("<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + kids.length + " >>");

  const bytes = enc("%PDF-1.4\n%âãÏÓ\n".replace(/[^\x00-\x7f]/g, "*")), pos = [];
  for (let n = 1; n < objs.length; n++) { pos[n] = bytes.length; bytes.push(...enc(n + " 0 obj\n"), ...objs[n], ...enc("\nendobj\n")); }
  const xref = bytes.length;
  let t = "xref\n0 " + objs.length + "\n0000000000 65535 f \n";
  for (let n = 1; n < objs.length; n++) t += String(pos[n]).padStart(10, "0") + " 00000 n \n";
  t += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n";
  bytes.push(...enc(t));
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
