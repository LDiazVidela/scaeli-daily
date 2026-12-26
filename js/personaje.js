// El personaje de Daily: solo los dibujos de PixelLab, tal cual (herramientas/pj_crudo.py). Es un avatar: se ve solo de frente.
// Cada combinación de ropa, color y peinado es un dibujo entero (PixelLab; desde 2.1.2 con la misma cara, caras.py, y desde 2.1.3
// con los peinados nuevos de Gemini, peinados.py): acá no se pega, no se tiñe ni se agrega nada.
const VISTAS=["south"];   // desde la 1.6.1 la hoja trae solo el frente

export const COLORES=[["gris","Gris","#A9ABB2"],["blanco","Blanco","#EEEDE8"],["negro","Negro","#2C2D33"],["azul","Azul","#2E3E66"],["bordo","Bordó","#6E1E2E"]];
export const PRENDAS={m:[["base","Camisa clara"],["remera","Remera"],["buzo","Buzo"],["camisa","Camisa"],["deportiva","Deportiva"],["guardapolvo","Guardapolvo"],["rayada","Remera rayada"],["jardinero","Jardinero"],["colegio","Uniforme de colegio"],["monaguillo","Monaguillo"],["alpargatas","Jean y alpargatas"],["zuecos","Bermuda y zuecos"],["moderna","Campera (Scaeli+)"],["elegante","Elegante (Scaeli+)"],["abrigo","Abrigo (Scaeli+)"],["peregrino","Peregrino (Scaeli+)"],["verano","Verano (Scaeli+)"],["scout","Campamento (Scaeli+)"],["gaucho","Gaucho (Scaeli+)"],["pastor","Pastorcito de Belén (Scaeli+)"],["campo","Bombacha de campo (Scaeli+)"],["sotana","Sotana"],["clergyman","Clergyman"]],
  f:[["base","Blusa y jean"],["remera","Remera"],["buzo","Buzo"],["pollera","Pollera"],["deportiva","Deportiva"],["guardapolvo","Guardapolvo"],["vestido","Vestido"],["jardinero","Jardinero"],["colegio","Uniforme de colegio"],["alpargatas","Jean y alpargatas"],["zuecos","Bermuda y zuecos"],["moderna","Campera (Scaeli+)"],["elegante","Elegante (Scaeli+)"],["abrigo","Abrigo (Scaeli+)"],["peregrino","Peregrina (Scaeli+)"],["verano","Vestido de verano (Scaeli+)"],["scout","Campamento (Scaeli+)"],["gaucho","Paisana (Scaeli+)"],["pastor","Pastorcita de Belén (Scaeli+)"],["campo","Bombacha de campo (Scaeli+)"],["consagrada","Consagrada"],["caridad","Misionera de la Caridad"],["dominica","Dominica"],["carmelita","Carmelita"]]};
export const CON_COLOR=["remera","buzo","camisa","pollera"];
/* 2.13: ropa especial de Scaeli+ (PixelLab; herramientas/pixellab_ropa/): moderna y de misión, del joven */
export const PLUS_ROPA=["moderna","elegante","abrigo","peregrino","verano","scout","gaucho","pastor","campo"];   // 2.34: abrigo, peregrino/a, verano y campamento (PixelLab Edit image Pixen sobre base|base)
//   // 2.14: «De misión» se sacó · 2.15: Elegante · 2.16: la Navideña se sacó («muy yankee»; los dibujos quedan en las hojas, sin ofrecerse)
export const VELO=["consagrada","caridad","dominica","carmelita"];
export const FIJO={};   // 2.1.3: el clergyman y la deportiva ya tienen varios peinados (los que no existen no se ofrecen)
/* 2.13 · colores de pelo y de pantalón (Scaeli+): se tiñen los puntos de la máscara con una rampa de 5 colores (luz → sombra),
   según la luz de cada punto, como la piel. "base" = el dibujo tal cual (castaño; jean). La mayor y el mayor son canosos: sin color. */
const RAMPAS_PELO={claro:["D6AA78","B88A5C","966B43","74502F","4E331D"],rubio:["F8E3A0","E6C677","C9A053","A07836","6E4E22"],
  colorado:["F2A267","DA7E3F","B85E2A","8E431E","5E2A13"],negro:["5B5662","403B47","2C2932","1D1B21","100F13"]};
export const PELOS=[["base","Castaño","#5A3A24"],["claro","Castaño claro","#966B43"],["rubio","Rubio","#E6C677"],["colorado","Colorado","#B85E2A"],["negro","Negro","#2C2932"]];
const RAMPAS_PANT={negro:["5E6068","45474F","33353C","24252B","15161A"],gris:["B9BCC3","9A9EA6","7C8088","5E626A","40434A"],
  beige:["E6D6B4","CFBC95","B39F77","8E7C59","62553C"],verde:["8E9A6A","737F52","5B663F","444D2F","2C331E"],celeste:["B9D0EA","98B6D8","7898BE","58789E","3A5675"]};
export const PANTS=[["base","Jean","#3C5A8C"],["celeste","Jean claro","#98B6D8"],["negro","Negro","#33353C"],["gris","Gris","#7C8088"],["beige","Beige","#B39F77"],["verde","Verde","#5B663F"]];
const PELO_M={}, PANT_M={};
/* 2.39 · ROPA POR SEPARADO (herramientas/piezas.py): cada conjunto de PixelLab cortado en tres capas, arriba (con los brazos),
   abajo y calzado; se arma abajo → calzado → arriba → la cabeza del peinado y el pelo largo. Solo de joven, adulto y mayor
   (tienen el mismo cuerpo); niños, consagrados y los conjuntos que no se separan (monaguillo, peregrino, pastor, vestidos) siguen enteros. */
const PZ={};
export const PIEZA_NOM={m:{arriba:{base:"Camisa clara",remera:"Remera",buzo:"Buzo",camisa:"Camisa",deportiva:"Remera deportiva",moderna:"Campera bomber",elegante:"Saco",verano:"Chomba",scout:"Campera de campamento",gaucho:"Poncho",colegio:"Pulóver del colegio",campo:"Camisa a cuadros",alpargatas:"Remera blanca",zuecos:"Remera verde",abrigo:"Sobretodo"},
    abajo:{base:"Jean",deportiva:"Short",moderna:"Jean negro",elegante:"Pantalón de vestir",verano:"Chinos",scout:"Cargo",gaucho:"Bombacha negra",colegio:"Pantalón gris",campo:"Bombacha de campo",alpargatas:"Jean claro",zuecos:"Bermuda"},
    calzado:{base:"Zapatos marrones",remera:"Botas",deportiva:"Zapatillas con medias",moderna:"Zapatillas blancas",elegante:"Zapatos negros",scout:"Borcegos",gaucho:"Botas de campo",campo:"Alpargatas negras",alpargatas:"Alpargatas azules",zuecos:"Zuecos"}},
  f:{arriba:{base:"Blusa",remera:"Remera",buzo:"Buzo",deportiva:"Remera deportiva",moderna:"Campera de jean",scout:"Campera de campamento",gaucho:"Poncho",colegio:"Pulóver del colegio",campo:"Camisa a cuadros",alpargatas:"Remera blanca",zuecos:"Remera verde",abrigo:"Sobretodo"},
    abajo:{base:"Jean",pollera:"Pollera",deportiva:"Short",moderna:"Pantalón negro",scout:"Cargo",gaucho:"Pollera larga",colegio:"Pollera del colegio",campo:"Bombacha de campo",alpargatas:"Jean claro",zuecos:"Bermuda"},
    calzado:{base:"Zapatos marrones",deportiva:"Zapatillas con medias",moderna:"Zapatillas blancas",scout:"Borcegos",gaucho:"Botas",colegio:"Zapatos y medias",campo:"Alpargatas negras",alpargatas:"Alpargatas azules",zuecos:"Zuecos"}}};
const RAMPAS_CALZ={negro:["5E6068","45474F","33353C","24252B","15161A"],marron:["B98A62","98694A","7A5036","5C3A26","3E2619"],blanco:["FFFFFF","EEEEF0","D6D7DB","B4B6BC","8A8C93"],
  gris:["B9BCC3","9A9EA6","7C8088","5E626A","40434A"],bordo:["C76A7C","A84A5C","8A3346","6A2235","4A1524"],azul:["8EA6D8","6C86BE","516CA2","3C5283","293A5E"]};
export const CALZ=[["base","Original","#7A5036"],["negro","Negro","#33353C"],["marron","Marrón","#7A5036"],["blanco","Blanco","#E6E6E9"],["gris","Gris","#7C8088"],["bordo","Bordó","#8A3346"],["azul","Azul","#516CA2"]];
const CONJUNTO=["sotana","clergyman","monaguillo","peregrino","pastor","navidena","guardapolvo","jardinero","rayada","vestido","consagrada","caridad","dominica","carmelita"];
const HOJAS_PZ=["m","f","m_jadulto","f_jadulto","m_adulto","f_adulto","m_mayor","f_mayor"];
export const piezasHay=sx=>!!(META&&META.piezas&&META.piezas[sx]&&PZ[sx]);
export const esConjunto=(sx,t)=>CONJUNTO.includes(t)||(sx==="f"&&(t==="elegante"||t==="verano"));

/* 2.40 (Lorenzo: «una miniatura de la prenda que voy a elegir… está todo muy juntito»): el dibujito de cada pieza para la pestaña
   Ropa, recortado a lo que ocupa, y el del conjunto entero (de la hoja de esa edad). Se arman una vez y se guardan. */
const MINI=new Map();
function aURL(d,W,x0,y0,w,h){ if(typeof document==="undefined") return ""; const c=document.createElement("canvas"), L=Math.max(w,h); c.width=L; c.height=L; const x=c.getContext("2d"), im=x.createImageData(w,h);
  for(let y=0;y<h;y++) for(let xx=0;xx<w;xx++){ const s=((y0+y)*W+x0+xx)*4, t=(y*w+xx)*4; for(let q=0;q<4;q++) im.data[t+q]=d[s+q]; }
  x.putImageData(im,Math.floor((L-w)/2),Math.floor((L-h)/2)); return c.toDataURL(); }
function caja(d,W,y0,y1){ let a=W,b=-1,c=1e9,e=-1; for(let y=y0;y<y1;y++) for(let x=0;x<W;x++) if(d[(y*W+x)*4+3]){ if(x<a)a=x; if(x>b)b=x; if(y<c)c=y; if(y>e)e=y; } return b<0?null:[a,c,b-a+1,e-c+1]; }
const SIN_PIEZAS=true;   // 2.46: sin ropa por piezas: cada skin entera
const HACT={};   // 2.46.1: la hoja (edad) que se está mostrando en Ropa, para que las miniaturas sean de esa edad (Lorenzo, 25/12)
export function miniPieza(sx,tipo,key){ if(SIN_PIEZAS&&tipo==="arriba"){ const t=String(key).split(":")[0], q=CON_COLOR.includes(t)?(String(key).includes(":")?key:t+":gris"):t, h=HACT[sx]&&META&&META[HACT[sx]]?HACT[sx]:sx; return (h!==sx&&miniConjunto(h,q))||(h!==sx&&miniConjunto(h,t))||miniConjunto(sx,q); } const Z=META&&META.piezas&&META.piezas[sx], D=PZ[sx]; if(!Z||!D) return ""; const k=tipo+"|"+sx+"|"+key; if(MINI.has(k)) return MINI.get(k);
  const f=Z[tipo][key]; if(f==null) return ""; const b=caja(D.d,128,f*128,(f+1)*128); const u=b?aURL(D.d,128,b[0],b[1],b[2],b[3]):""; MINI.set(k,u); return u; }
export function miniConjunto(hoja,prenda){ const C=META&&META[hoja], im=HOJA[hoja]; if(!C||!im||typeof document==="undefined") return ""; const k="c|"+hoja+"|"+prenda; if(MINI.has(k)) return MINI.get(k);
  const c=C.combos[prenda+"|base"]||Object.entries(C.combos).find(([q])=>q.split("|")[0]===prenda)?.[1]; if(!c) return "";
  const cv=document.createElement("canvas"); cv.width=128; cv.height=128; const x=cv.getContext("2d"); x.drawImage(im,0,c.fila*128,128,128,0,0,128,128);
  const d=x.getImageData(0,0,128,128).data, b=caja(d,128,0,128), u=b?aURL(d,128,b[0],b[1],b[2],b[3]):""; MINI.set(k,u); return u; }
export const esPiezaPlus=k=>PLUS_ROPA.includes(String(k||"").split(":")[0]);
export const ALTURAS=[["baja","Baja"],["media","Media"],["alta","Alta"]];
/* Tonos de piel. 2.3.1: cada tono es una rampa de 5 colores (luz → sombra) y cada píxel de piel ({hoja}_piel.png,
   herramientas/piel_mascara.py) toma el color de la rampa según su luz, entre la más clara y la más oscura de la piel de esa hoja
   (pj.json, «luz»). Así la piel queda pareja y con las sombras del dibujo. "base" = el dibujo tal cual. El color de la muestra es el 2.º de la rampa. */
const RAMPAS={clara:["FBDDC4","F2C8A7","E4B08D","CC9573","A97558"],triguena:["EFBD93","DFA67B","CB8D63","B0744F","8C5A3C"],
  morena:["D99A68","C4824F","AC6B40","905532","6F3F24"],oscura:["B8774C","A26340","8A5132","713F27","55301D"],muyoscura:["9A6040","824F34","6C412A","583421","42261A"]};
export const TONOS=[["clara","Clara","#F2C8A7"],["base","Media","#F09C6B"],["triguena","Trigueña","#DFA67B"],["morena","Morena","#C4824F"],["oscura","Oscura","#A26340"],["muyoscura","Muy oscura","#824F34"]];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/* 2.1.3: peinados nuevos, los del creador de personajes del juego (herramientas/peinados.py) */
/* 2.50 (Lorenzo: «sacar rapado»): el Rapado no se ofrece más; quien lo tenía pasa a Medio (los dibujos quedan en la hoja, sin ofrecerse) */
export const PEINADOS={m:[["base","Medio"],["corto","Corto"],["ondulado","Ondulado"],["rulos","Rulos"],["lacio","Lacio"]],
  f:[["base","Colita"],["suelto","Suelto"],["corto","Carré"],["ondas","Ondas"],["trenza","Trenza"],["flequillo","Flequillo"],["rodete","Rodete"]]};   // rodete: solo la mayor (2.3.1)

/* 2.3.1: edades, todas de PixelLab (herramientas/edades_pixellab.py). Adulto y mayor: la cabeza de la edad (PixelLab editó el
   dibujo del joven) sobre toda la ropa laica del joven; niño y niña: dibujo propio, más bajo, con base, buzo, remera, deportiva
   y pollera. La mayor tiene dos peinados (anteojos y rodete). 2.6: consagrados también adultos y mayores (herramientas/consagrados_edades.py). */
export const EDADES=[["nino","Niño"],["joven","Joven"],["jadulto","Joven adulto"],["adulto","Adulto"],["mayor","Mayor"]];   // 2.40: «joven adulto» (Lorenzo: «el adulto es muy adulto… tenemos que poner joven adulto y adulto»)
export const EDADES_F={nino:"Niña",joven:"Joven",jadulto:"Joven adulta",adulto:"Adulta",mayor:"Mayor"};
const HOJAS=["m","f","m_nino","f_nino","m_jadulto","f_jadulto","m_adulto","f_adulto","m_mayor","f_mayor"];
/* 2.6: barbas (él) y caras (él y ella) del joven. Son capas de PixelLab sobre la cara de siempre (herramientas/caras_barbas.py →
   extras.png y «extras» en pj.json): solo lo que cambia. La piel de la capa toma el tono elegido; la barba, las cejas y los anteojos no. */
export const BARBAS=[["no","Sin barba"],["corta","Corta"],["candado","Candado"],["bigote","Bigote"],["completa","Larga"]];
export const CARAS={m:[["base","Clásica"],["anteojos","Anteojos"],["pecas","Pecas"],["cejas","Cejas marcadas"]],f:[["base","Clásica"],["anteojos","Anteojos"],["pecas","Pecas"]]};   /* 2.49 (Lorenzo): en la mujer, sin rubor; quien lo tenía queda en la clásica */
let EXTRA=null;
const capa=(h,tipo,v)=>{ const e=META&&META.extras&&EXTRA&&(h==="m"||h==="f")&&META.extras[h]; return e&&e[tipo]&&e[tipo][v]!=null?e[tipo][v]:null; };
/* las edades que se ofrecen (2.3.1: se ocultaron las de Gemini y volvieron rehechas en PixelLab) */
export const EDADES_LISTAS=["nino","joven","jadulto","adulto","mayor"];
const hojaDe=(sx,edad)=>edad&&edad!=="joven"?sx+"_"+edad:sx;
let META=null; const HOJA={}, PIEL={}; let listo=null;
function cargarImg(src){ return new Promise((ok,mal)=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=mal; im.src=src; }); }
export function cargar(base){ if(listo) return listo; base=base||"assets/personaje/";
  listo=(async()=>{ META=await (await fetch(base+"pj.json")).json();
    await Promise.all(HOJAS.filter(h=>META[h]).map(async h=>{ try{ HOJA[h]=await cargarImg(base+h+".png"); }catch(e){ if(h.length===1) throw e; delete META[h]; } }));
    await Promise.all(HOJAS.filter(h=>META[h]).map(async h=>{ try{ PIEL[h]=await cargarImg(base+h+"_piel.png"); }catch(e){} }));
    /* 2.13: las máscaras del pelo y del pantalón (herramientas/pelo_pantalon.py) se cargan aparte: sin ellas, el dibujo tal cual */
    HOJAS.filter(h=>META[h]).forEach(h=>[["pelo",PELO_M],["pant",PANT_M]].forEach(([n,D])=>{ if(META[h][n]&&META[h][n].length) cargarImg(base+h+"_"+n+".png").then(im=>{ D[h]=im; HECHOS.clear(); if(typeof window!=="undefined") window.dispatchEvent(new Event("pj-mascaras")); }).catch(()=>{}); }));   // sin la máscara, tono original
    /* 2.39: las piezas de ropa se leen una vez como píxeles (si faltan, se sigue con los conjuntos enteros) */
    if(META.piezas) await Promise.all(["m","f"].filter(sx=>META.piezas[sx]).map(async sx=>{ try{ const [a,b]=await Promise.all([cargarImg(base+"piezas_"+sx+".png"),cargarImg(base+"piezas_"+sx+"_m.png")]);
      const px=im=>{ const c=document.createElement("canvas"); c.width=im.width; c.height=im.height; const x=c.getContext("2d"); x.drawImage(im,0,0); return x.getImageData(0,0,im.width,im.height).data; };
      PZ[sx]={d:px(a),m:px(b)}; }catch(e){ delete PZ[sx]; } }));
    if(META.extras){ try{ const im=await cargarImg(base+"extras.png"), c=document.createElement("canvas"); c.width=im.width; c.height=im.height; const x=c.getContext("2d"); x.drawImage(im,0,0); EXTRA={w:im.width,d:x.getImageData(0,0,im.width,im.height).data}; }catch(e){ EXTRA=null; } }   // sin la hoja, no se ofrecen
    return true; })();
  return listo; }
export const cargado=()=>!!(META&&HOJA.m&&HOJA.f);

/* qué hay dibujado: solo se ofrecen las combinaciones que existen (pj.json) */
const hay=(h,prenda,peinado)=>!!(META&&META[h]&&META[h].combos[prenda+"|"+peinado]);
const hayAlgo=(h,pred)=>!!META&&!!META[h]&&Object.keys(META[h].combos).some(k=>pred(...k.split("|")));
export function opciones(P){ if(!META) return {peinados:[],prendas:[],colores:[],edades:[],barbas:[],caras:[],pelos:[],pants:[]}; const sx=P.hoja, sxx=P.sx;
  const barbas=BARBAS.filter(b=>b[0]==="no"||capa(sx,"barba",b[0])!=null), caras=CARAS[sxx].filter(c=>c[0]==="base"||capa(sx,"cara",c[0])!=null);
  const edades=EDADES.filter(e=>EDADES_LISTAS.includes(e[0])&&META[hojaDe(sxx,e[0])]).map(e=>[e[0],sxx==="f"?EDADES_F[e[0]]:e[1]]);
  const peinados=P.velo?[]:PEINADOS[sxx].filter(h=>hayAlgo(sx,(pr,pe)=>pe===h[0]&&pr.split(":")[0]===P.tipo));
  const prendas=PRENDAS[sxx].filter(x=>hayAlgo(sx,pr=>pr.split(":")[0]===x[0]));
  const colores=P.color?COLORES.filter(c=>hay(sx,P.tipo+":"+c[0],P.peinado)):[];
  const pelos=tiene(P,"pelo")?PELOS:[], pants=tiene(P,"pant")?PANTS:[];   // 2.13
  return {peinados,prendas,colores,edades,barbas:barbas.length>1?barbas:[],caras:caras.length>1?caras:[],pelos,pants}; }

/* perfil por defecto: siempre cae en un dibujo que existe */
export function normal(p){ p=p||{}; const sx=p.sx==="f"?"f":"m";
  const ok=(L,v,d)=>L.some(x=>x[0]===v)?v:d;
  /* 2.46 (Lorenzo: «subí las skins como estaban, armadas, sin combinar»): se deja la ropa por piezas; cada skin va entera, como la dibujó PixelLab.
     Quien ya había elegido piezas pasa a la skin de su pieza de arriba. */
  const prendaG=(p.prenda&&p.prenda!=="base")?p.prenda:(p.arriba&&String(p.arriba)!=="base"?(String(p.arriba).includes(":")?p.arriba:String(p.arriba)+(p.carriba?":"+p.carriba:"")):"base");
  const [tipo,col]=String(prendaG).split(":"); let t=ok(PRENDAS[sx],tipo,"base"); let c=CON_COLOR.includes(t)?ok(COLORES,col,"gris"):null;
  let pe=FIJO[t]||(VELO.includes(t)?"base":ok(PEINADOS[sx],p.peinado,"base"));
  let edad=ok(EDADES,p.edad,"joven"); if(!EDADES_LISTAS.includes(edad)||(META&&!META[hojaDe(sx,edad)])) edad="joven"; const h=hojaDe(sx,edad);
  if(META&&META[h]){ let pr=c?t+":"+c:t;
    if(!hay(h,pr,pe)){ const alt=Object.keys(META[h].combos).map(k=>k.split("|"));
      const m=alt.find(([a,b])=>a===pr)||alt.find(([a,b])=>a.split(":")[0]===t&&b===pe)||alt.find(([a,b])=>a.split(":")[0]===t)||alt.find(([a,b])=>a==="base"&&b===pe)||["base","base"];
      [pr,pe]=m; [t,c]=pr.split(":"); c=c||null; } }
  const R0={ sx, tipo:t, color:c, prenda:c?t+":"+c:t, peinado:pe, velo:VELO.includes(t), fijo:!!FIJO[t], alt:ok(ALTURAS,p.alt,"media"), tono:ok(TONOS,p.tono,"base"), edad, hoja:h,
    barba:capa(h,"barba",p.barba)!=null?p.barba:"no", cara:(p.cara!=="rubor"&&capa(h,"cara",p.cara)!=null)?p.cara:"base",
    pelo:ok(PELOS,p.cpelo,"base"), pant:ok(PANTS,p.pant,"base") };   // 2.13: el color de pelo se guarda en «cpelo» («pelo» era un campo viejo, numérico)
  /* 2.39: las tres piezas. Lo guardado de antes (solo «prenda») se lee como sus tres piezas equivalentes; mientras el usuario no
     elige una pieza, se sigue dibujando el conjunto entero de siempre (no cambia nada para quien no toca la ropa). */
  const Z=META&&META.piezas&&META.piezas[sx];
  R0.puedePiezas=!!(Z&&PZ[sx]&&HOJAS_PZ.includes(h)&&!R0.velo);   // 2.46: solo decide que Ropa sea la grilla con miniaturas (el dibujo nunca va por piezas)
  if(Z){ const col=k=>CON_COLOR.includes(k)?k+":"+ok(COLORES,p.carriba||c||"gris","gris"):k, de=(L,k)=>L[k]!=null;
    const ar=String(p.arriba||"").split(":")[0], ab=String(p.abajo||""), ca=String(p.calzado||"");
    R0.arriba=de(Z.arriba,col(t))?col(t):de(Z.arriba,t)?t:"base";   // 2.46: lo elegido arriba es la skin entera
    R0.abajo=de(Z.abajo,ab)?ab:de(Z.abajo,t)?t:"base"; R0.calzado=de(Z.calzado,ca)?ca:de(Z.calzado,t)?t:"base";
    R0.ccalzado=ok(CALZ,p.ccalzado,"base");
    R0.piezas=false; }   // 2.46: nunca por piezas: cada skin entera
  return R0; }
/* 2.39: qué se puede elegir en cada pieza (para la pestaña Ropa de Yo) */
export function piezasOpc(P){ const Z=META&&META.piezas&&META.piezas[P.sx]; if(!Z||!P.puedePiezas) return null; const N=PIEZA_NOM[P.sx];
  if(SIN_PIEZAS){ HACT[P.sx]=P.hoja; const NP=Object.fromEntries(PRENDAS[P.sx].map(x=>[x[0],x[1]]));   // 2.46: la grilla de Ropa muestra las skins enteras (con su miniatura), sin abajo ni calzado
    const ZA=new Set(Object.keys(Z.arriba).map(k=>k.split(":")[0])), ar=PRENDAS[P.sx].map(x=>x[0]).filter(k=>ZA.has(k)).filter(k=>NP[k]&&hayAlgo(P.hoja,pr=>pr.split(":")[0]===k)).map(k=>[k,NP[k],esPiezaPlus(k)]);
    return {arriba:ar,abajo:[],calzado:[],colArriba:CON_COLOR.includes(P.tipo)?COLORES:[],colAbajo:tiene(P,"pant")?PANTS:[],colCalzado:[]}; }
  const L=(tipo)=>[...new Set(Object.keys(Z[tipo]).map(k=>k.split(":")[0]))].filter(k=>N[tipo][k]).map(k=>[k,N[tipo][k],esPiezaPlus(k)]);
  return {arriba:L("arriba"),abajo:L("abajo"),calzado:L("calzado"),colArriba:CON_COLOR.includes(P.arriba.split(":")[0])?COLORES:[],colAbajo:PANTS,colCalzado:CALZ}; }   // 2.13: el color de pelo se guarda en «cpelo» («pelo» era un campo viejo, numérico)
/* 2.13: qué dibujo tiene pelo o pantalón para teñir */
const tiene=(P,n)=>{ const C=META&&META[P.hoja]; if(!C||!C[n]) return false; const k=combo(P); return C[n].includes(k.fila); };
/* tiñe con una rampa los puntos de una máscara (pelo o pantalón) */
function filaMasc(M,fila){ const mc=document.createElement("canvas"); mc.width=128; mc.height=128; const mx=mc.getContext("2d"); mx.drawImage(M,0,fila*128,128,128,0,0,128,128); return mx.getImageData(0,0,128,128).data; }
function tenirMasc(x, P, fila, M, R, luz, mArr, rel, pelo){ if((!M&&!mArr)||!R) return; const RP=R.map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))), [L0,L1]=luz||[10,110], n=RP.length-1;
  const m=mArr||filaMasc(M,fila), im=x.getImageData(0,0,128,128), d=im.data;   // 2.39: o una máscara ya armada (la ropa por piezas)
  /* 2.14: el contorno (los puntos casi negros) queda oscuro, como en el dibujo: si no, el pelo claro del varón quedaba sin borde */
  const B=rel?L0+(L1-L0)*.07:Math.max(L0,24), OS=RP[n].map(v=>Math.round(v*.42));
  /* 2.50 (Lorenzo: «sigue imperfecto las ondas»): en el pelo, los puntos casi negros de ADENTRO (las sombras entre las ondas del castaño)
     quedaban negros también en el rubio, el colorado o el castaño claro: se veían mechones negros. Ahora solo el contorno de afuera
     (el punto que toca el vacío) queda bien oscuro; las sombras de adentro toman el tono más oscuro de la rampa del color elegido,
     más hondo cuanto más oscuras eran en el dibujo. */
  const borde=i=>{ const j=i>>2, px=j&127, py=j>>7; return px===0||px===127||py===0||py===127||!d[i-4+3]||!d[i+4+3]||!d[i-512+3]||!d[i+512+3]; };
  for(let i=0;i<d.length;i+=4){ if(m[i]<128||!d[i+3]) continue; const L=.299*d[i]+.587*d[i+1]+.114*d[i+2];
    if(pelo&&L<B&&B>L0&&!borde(i)){ const f=Math.min(1,Math.max(0,(B-L)/(B-L0))); for(let c=0;c<3;c++) d[i+c]=Math.round(RP[n][c]*(1-.38*f)); continue; }
    if(L<B&&luz!==undefined&&B>L0){ /* 2.40: piezas → contorno relativo (en la bombacha negra casi todo quedaba «contorno») */ for(let c=0;c<3;c++) d[i+c]=OS[c]; continue; }
    const t=Math.min(1,Math.max(0,(L1-L)/Math.max(1,L1-B)))*n, a=Math.floor(t), b=Math.min(a+1,n), f=t-a;
    for(let c=0;c<3;c++) d[i+c]=Math.round(RP[a][c]*(1-f)+RP[b][c]*f); }
  x.putImageData(im,0,0); }
/* 2.6: pone la cara y la barba elegidas sobre el cuadro (antes de teñir). Devuelve, para cada punto que tocó, si es piel (1) o no (2).
   La cara solo se pone donde la cara está a la vista (piel, o igual a la cara base): un flequillo no se pisa. La barba va siempre. */
function capas(x, P, k, mArr){ const ic=capa(P.hoja,"cara",P.cara), ib=capa(P.hoja,"barba",P.barba); if(ic==null&&ib==null) return null;
  const [X0,Y0,N]=META.extras.caja, [dx0,dy]=k.cara||[0,0], dx=dx0+(P.piezas?(k.dx|0):0), E=EXTRA.d, W=EXTRA.w, ref=META.extras[P.hoja].ref;
  const im=x.getImageData(0,0,128,128), d=im.data, ov=new Uint8Array(128*128); let m=mArr||null;
  if(!m&&PIEL[P.hoja]){ const mc=document.createElement("canvas"); mc.width=128; mc.height=128; const mx=mc.getContext("2d"); mx.drawImage(PIEL[P.hoja],0,k.fila*128,128,128,0,0,128,128); m=mx.getImageData(0,0,128,128).data; }
  const poner=(celda,cuidar)=>{ for(let y=0;y<N;y++) for(let xx=0;xx<N;xx++){ const e=((celda*N+y)*W+xx)*4; if(!E[e+3]) continue;
      const px=X0+xx+dx, py=Y0+y+dy; if(px<0||py<0||px>127||py>127) continue; const j=py*128+px, i=j*4; if(!d[i+3]) continue;
      if(cuidar&&!(m&&m[i]>=128)){ const r=((ref*N+y)*W+xx)*4; if(Math.abs(d[i]-E[r])+Math.abs(d[i+1]-E[r+1])+Math.abs(d[i+2]-E[r+2])>40) continue; }
      d[i]=E[e]; d[i+1]=E[e+1]; d[i+2]=E[e+2]; ov[j]=E[e+N*4]>=128?1:2; } };
  if(ic!=null) poner(ic,true); if(ib!=null) poner(ib,false);
  x.putImageData(im,0,0); return ov; }
/* tiñe la piel del cuadro ya pintado (antes de cambiar la altura, para que la máscara coincida) */
function tenir(x, P, fila, ov, mArr){ if(P.tono==="base"||(!PIEL[P.hoja]&&!mArr)||!RAMPAS[P.tono]) return;
  const RP=RAMPAS[P.tono].map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))), [L0,L1]=(META[P.hoja]&&META[P.hoja].luz)||[90,200], n=RP.length-1;
  const m=mArr||filaMasc(PIEL[P.hoja],fila), im=x.getImageData(0,0,128,128), d=im.data;
  for(let i=0;i<d.length;i+=4){ const o=ov?ov[i>>2]:0; if((o?o!==1:m[i]<128)||!d[i+3]) continue;
    const L=.299*d[i]+.587*d[i+1]+.114*d[i+2]; const t=Math.pow(Math.min(1,Math.max(0,(L1-L)/(L1-L0))),1.25)*n, a=Math.floor(t), b=Math.min(a+1,n), f=t-a;
    const k=L<L0?Math.max(.62,.62+.38*L/L0):1;   /* 2.6: el contorno de la piel (más oscuro que su sombra) también toma el tono, un poco más oscuro */
    for(let c=0;c<3;c++) d[i+c]=Math.round((RP[a][c]*(1-f)+RP[b][c]*f)*k); }
  x.putImageData(im,0,0); }

function combo(P){ const C=META[P.hoja].combos; return C[P.prenda+"|"+P.peinado]||C["base|base"]; }

/* pinta en un <canvas> el dibujo tal cual: el lienzo queda a 128 y el tamaño en pantalla se ajusta para que cada píxel sea entero */
export function pintar(cv, perfil, vista, cssObjetivo){
  if(!cargado()) return false; const P=normal(perfil), v=0, k=P.piezas?(META[P.hoja].combos["base|"+P.peinado]||META[P.hoja].combos["base|base"]):combo(P);
  /* 2.4: el mismo personaje no se vuelve a armar en cada pantalla (teñir la piel y cambiar la altura recorre los 16.000 puntos):
     el dibujo ya armado se guarda y después solo se copia. */
  const clave=P.hoja+"|"+k.fila+"|"+P.tono+"|"+P.alt+"|"+P.barba+"|"+P.cara+"|"+(PELO_M[P.hoja]?P.pelo:"")+"|"+(PANT_M[P.hoja]?P.pant:"")+(P.piezas?"|pz|"+P.arriba+"|"+P.abajo+"|"+P.calzado+"|"+P.pant+"|"+P.ccalzado:""), listo=HECHOS.get(clave);
  cv.width=128; cv.height=128; const x=cv.getContext("2d"); x.imageSmoothingEnabled=false; x.clearRect(0,0,128,128);
  if(listo){ x.drawImage(listo,0,0); tamano(cv,cssObjetivo); return true; }
  if(P.piezas){ const A=armarPiezas(x,P,k), Z=META.piezas[P.sx];   // 2.39: la ropa por piezas
    tenir(x,P,k.fila,capas(x,P,k,A.piel),A.piel);
    if(P.pelo!=="base"&&PELO_M[P.hoja]&&RAMPAS_PELO[P.pelo]) tenirMasc(x,P,k.fila,null,RAMPAS_PELO[P.pelo],META[P.hoja].luzPelo,A.pelo,0,1);
    if(P.pant!=="base"&&RAMPAS_PANT[P.pant]) tenirMasc(x,P,k.fila,null,RAMPAS_PANT[P.pant],Z.luz["abajo|"+P.abajo],A.abajo,1);
    if(P.ccalzado!=="base"&&RAMPAS_CALZ[P.ccalzado]) tenirMasc(x,P,k.fila,null,RAMPAS_CALZ[P.ccalzado],Z.luz["calzado|"+P.calzado],A.calzado,1); }
  else{
  x.drawImage(HOJA[P.hoja],v*128,k.fila*128,128,128,0,0,128,128);
  tenir(x,P,k.fila,capas(x,P,k));
  if(P.pelo!=="base"&&tiene(P,"pelo")) tenirMasc(x,P,k.fila,PELO_M[P.hoja],RAMPAS_PELO[P.pelo],META[P.hoja].luzPelo,null,0,1);
  if(P.pant!=="base"&&tiene(P,"pant")) tenirMasc(x,P,k.fila,PANT_M[P.hoja],RAMPAS_PANT[P.pant],META[P.hoja].luzPant); }
  /* 2.50 (Lorenzo: «fijate en el video que cambia el tamaño del personaje»): algunos dibujos de PixelLab vinieron corridos en su cuadro
     (el clergyman, 2 puntos arriba y a la izquierda; varios colores, 1). «cara» en pj.json dice cuánto: el dibujo entero se corre al revés,
     tal cual, para que la cabeza y los pies queden donde están en los demás y no salte al cambiar de ropa o de estado de vida. */
  { const [cx,cy]=(!P.piezas&&Array.isArray(k.cara))?k.cara:[0,0]; if(cx||cy){ const im=x.getImageData(0,0,128,128); x.clearRect(0,0,128,128); x.putImageData(im,-cx,-cy); } }
  /* altura: se repiten (alta) o se sacan (baja) tres filas enteras, una del torso y dos de las piernas; la cara y los pies no se tocan */
  if(P.alt!=="media"){ const im=x.getImageData(0,0,128,128), d=im.data; let top=128, bot=-1;
    for(let y=0;y<128;y++) for(let xx=0;xx<128;xx++) if(d[(y*128+xx)*4+3]){ if(y<top) top=y; if(y>bot) bot=y; }
    if(bot>top){ const h=bot-top, lugar=P.alt==="alta"?Math.min(3,top+127-bot):3, esp=[Math.round(top+h*0.40),Math.round(top+h*0.63),Math.round(top+h*0.82)].slice(0,lugar);
      const filas=[]; for(let y=0;y<128;y++){ const e=esp.includes(y); if(P.alt==="baja"&&e) continue; filas.push(y); if(P.alt==="alta"&&e) filas.push(y); }
      const out=new Uint8ClampedArray(128*128*4), sobra=filas.length-128, off=sobra>0?Math.min(sobra,top):sobra;   // al crecer se usa el aire de arriba (nunca se corta la cabeza)
      for(let y=0;y<128;y++){ const src=filas[y+off]; if(src==null) continue; out.set(d.subarray(src*512,src*512+512),y*512); }
      x.putImageData(new ImageData(out,128,128),0,0); } }
  try{ const c=document.createElement("canvas"); c.width=128; c.height=128; c.getContext("2d").drawImage(cv,0,0); if(HECHOS.size>60) HECHOS.clear(); HECHOS.set(clave,c); }catch(e){}
  tamano(cv,cssObjetivo); return true; }
const HECHOS=new Map();
/* 2.39: arma el personaje con las tres piezas y la cabeza del peinado (del dibujo «base|peinado» de su hoja: joven, adulto o mayor).
   Orden: abajo → calzado → arriba (con los brazos: siempre quedan encima) → la cabeza (del cuello para arriba) → el pelo largo.
   Devuelve las máscaras (como píxeles RGBA, rojo = sí) para teñir: piel, pelo, lo de abajo y el calzado. */
function armarPiezas(x, P, k){
  const Z=META.piezas[P.sx], D=PZ[P.sx], N=128*128*4, o=new Uint8ClampedArray(N), piel=new Uint8ClampedArray(N), pelo=new Uint8ClampedArray(N), ab=new Uint8ClampedArray(N), ca=new Uint8ClampedArray(N);
  const pon=(tipo,key,tinte)=>{ const f=Z[tipo][key]; if(f==null) return; const b=f*N;
    for(let i=0;i<N;i+=4){ if(!D.d[b+i+3]) continue; o[i]=D.d[b+i]; o[i+1]=D.d[b+i+1]; o[i+2]=D.d[b+i+2]; o[i+3]=D.d[b+i+3];
      piel[i]=D.m[b+i]>=128?255:0; ab[i]=0; ca[i]=0; if(tinte&&D.m[b+i+1]>=128) tinte[i]=255; } };
  /* 2.44 (Lorenzo: «los pies se ven re mal… tiene la cara torcida»): se anota de qué pieza viene cada punto para dos arreglos de armado (no de dibujo):
     · los pies: desde la primera fila del calzado para abajo, la pierna de la prenda de abajo que asoma al costado del calzado (la media, la zapatilla) no va. */
  const src=new Uint8Array(128*128), pielAr=new Uint8Array(128*128); let caTop=128;
  { const f=Z.calzado[P.calzado]; if(f!=null){ const b=f*N; for(let i=0;i<N;i+=4) if(D.d[b+i+3]){ caTop=Math.min(caTop,(i>>2)>>7); } } }
  const pon2=(tipo,key,tinte,cod)=>{ const f=Z[tipo][key]; if(f==null) return; const b=f*N;
    for(let i=0;i<N;i+=4){ if(!D.d[b+i+3]) continue; src[i>>2]=cod; if(cod===3) pielAr[i>>2]=D.m[b+i]>=128?1:0; } };
  pon("abajo",P.abajo,ab); pon2("abajo",P.abajo,null,1); pon("calzado",P.calzado,ca); pon2("calzado",P.calzado,null,2); pon("arriba",P.arriba,null); pon2("arriba",P.arriba,null,3);
  for(let y=caTop;y<128;y++){ let pierna=false; for(let x=0;x<128;x++){ const j=y*128+x; if(src[j]===1&&piel[j*4]>=128){ pierna=true; break; } }
    if(!pierna) continue;   // las filas con pierna al aire: lo que es de la prenda de abajo y queda fuera del calzado (piel y su contorno) no va
    for(let x=0;x<128;x++){ const j=y*128+x, i=j*4; if(src[j]===1){ o[i]=o[i+1]=o[i+2]=o[i+3]=0; piel[i]=0; ab[i]=0; } } }
  /* 2.46 (Lorenzo: «sigue un poco a la izquierda»): los dibujos de los peinados del varón (corto, ondulado, rulos, lacio, rapado) están 1 punto
     a la izquierda del cuerpo de las piezas (alineado con «base|base»); pj.json lo dice con «dx» y la cabeza se corre al armar. */
  const dx=k.dx|0, corre=m=>{ if(!m||!dx) return m; const r=new Uint8ClampedArray(m.length); for(let y=0;y<128;y++) for(let xx=0;xx<128;xx++){ const s2=xx-dx; if(s2<0||s2>127) continue; const a=(y*128+xx)*4, b=(y*128+s2)*4; r[a]=m[b]; r[a+1]=m[b+1]; r[a+2]=m[b+2]; r[a+3]=m[b+3]; } return r; };
  x.clearRect(0,0,128,128); x.drawImage(HOJA[P.hoja],0,k.fila*128,128,128,dx,0,128,128);
  const hd=x.getImageData(0,0,128,128).data, hp=PIEL[P.hoja]?corre(filaMasc(PIEL[P.hoja],k.fila)):null, hm=PELO_M[P.hoja]?corre(filaMasc(PELO_M[P.hoja],k.fila)):null, corte=Z.corte*512;
  /* 2.46 (Lorenzo: «la cara torcida», «los veo con el cuello mal»): la cabeza se cortaba justo en la fila del mentón, y abajo quedaba la mandíbula
     del dibujo de la prenda (otro mentón, con su sombra): la cara salía torcida. Ahora el mentón y el cuello son los del mismo dibujo de la cabeza
     hasta el cuello de la prenda: en las filas de abajo del corte, donde la cabeza tiene cara o cuello y la prenda también (no tela), va la cabeza. */
  const cuelloTono=(r,g,b)=>r>=g&&g>=b-6&&(r-b)/(r+1)>.3&&(g+1)/(r+1)>.28;   // piel o sombra de piel (no tela blanca, gris, azul ni negra)
  const cuello=new Uint8Array(128*128);
  for(let y=Z.corte;y<Z.corte+9&&y<128;y++){ for(let xx=0;xx<128;xx++){ const j=y*128+xx, i=j*4;
    if(!hd[i+3]||!o[i+3]||src[j]!==3) continue;
    const hc=(hp&&hp[i]>=128)||cuelloTono(hd[i],hd[i+1],hd[i+2]), pc=pielAr[j]||cuelloTono(o[i],o[i+1],o[i+2]);
    if(hc&&pc) cuello[j]=1; } }
  for(let i=0;i<N;i+=4){ const cabeza=i<corte||cuello[i>>2], largo=!cabeza&&hm&&hm[i]>=128&&hd[i+3];
    if(!cabeza&&!largo) continue;
    o[i]=hd[i]; o[i+1]=hd[i+1]; o[i+2]=hd[i+2]; o[i+3]=hd[i+3]; ab[i]=0; ca[i]=0;
    piel[i]=!largo&&hp&&hp[i]>=128?255:0; pelo[i]=hm&&hm[i]>=128?255:0; }
  x.putImageData(new ImageData(o,128,128),0,0); return {piel,pelo,abajo:ab,calzado:ca}; }
function tamano(cv,cssObjetivo){ if(cssObjetivo){ const dpr=window.devicePixelRatio||1; const s=Math.max(1,Math.round(cssObjetivo*dpr/128)); const css=128*s/dpr; cv.style.width=css+"px"; cv.style.height=css+"px"; } }

/* el cuadro como ImageData (para las hojas de control) */
export function cuadro(perfil, vista){ const cv=document.createElement("canvas"); if(!pintar(cv,perfil,vista)) return null; return cv.getContext("2d").getImageData(0,0,128,128); }
