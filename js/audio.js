/* Daily 2.2 · rezar con audio (Scaeli+).
   Música para rezar hecha en el momento con Web Audio (sin archivos, sin derechos de terceros): órgano suave, noche y
   silencio con campana. Y la voz para el Rosario guiado: la del sistema (speechSynthesis) o, en la app nativa, el plugin
   TextToSpeech de Capacitor si está instalado. */

let ctx=null, master=null, verb=null, timers=[], voces=[], estado=null, finT=null, onCambio=()=>{};

function abrir(){ if(ctx) { if(ctx.state==="suspended") ctx.resume(); return ctx; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; ctx=new AC();
  master=ctx.createGain(); master.gain.value=0; const comp=ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  // reverberación de iglesia: un impulso de ruido que se apaga en 4 segundos
  verb=ctx.createConvolver(); const n=ctx.sampleRate*4, b=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6); }
  verb.buffer=b; const vg=ctx.createGain(); vg.gain.value=.55; verb.connect(vg); vg.connect(master); return ctx; }
const hz=m=>440*Math.pow(2,(m-69)/12);

/* una nota sostenida: tubos de órgano (8' + 4' + quinta suave) con un filtro que la redondea */
function tubo(m,t0,dur,vol,brillo,dest){ const g=ctx.createGain(), f=ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.value=brillo; f.Q.value=.4;
  g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(vol,t0+2.2); g.gain.setValueAtTime(vol,t0+dur-2.4); g.gain.linearRampToValueAtTime(0,t0+dur+.2);
  [[1,"sine",1],[2,"triangle",.32],[3,"sine",.12],[1.003,"sine",.5]].forEach(([k,tipo,a])=>{ const o=ctx.createOscillator(), ga=ctx.createGain(); o.type=tipo; o.frequency.value=hz(m)*k; ga.gain.value=a; o.connect(ga); ga.connect(f); o.start(t0); o.stop(t0+dur+.4); voces.push(o); });
  f.connect(g); g.connect(dest); g.connect(verb); }

/* la campana: parciales inarmónicos que se apagan despacio */
export function campana(vol=.5){ if(!abrir()) return; const t=ctx.currentTime+.05; if(!estado) master.gain.setTargetAtTime(.9,ctx.currentTime,.05);
  [[.5,1,7],[1,.8,5],[1.19,.45,4],[1.56,.35,3.4],[2,.5,3],[2.51,.25,2.4],[3,.2,2],[4.07,.12,1.4]].forEach(([k,a,dec])=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type="sine"; o.frequency.value=hz(64)*k;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(a*vol*.35,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+dec); o.connect(g); g.connect(master); g.connect(verb); o.start(t); o.stop(t+dec+.1); }); }

const PIEZAS={
  /* órgano suave: un coral en re mayor que va y viene, ocho segundos por acorde */
  organo:{ n:"Órgano suave", acordes:[[50,62,66,69],[47,62,67,71],[43,59,67,71],[45,61,64,69],[50,62,66,69],[43,62,67,71],[45,61,67,69],[50,57,62,66]], dur:8, vol:.055, brillo:1900 },
  /* noche: acordes graves en la menor, más oscuros, con alguna nota alta como una estrella */
  noche:{ n:"Noche", acordes:[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]], dur:11, vol:.05, brillo:700, estrellas:[76,79,81,84,88] },
  /* silencio: solo la campana al empezar y al terminar */
  campana:{ n:"Silencio con campana" }
};
export const MUSICAS=[["organo","Órgano suave","Un coral lento, como en la iglesia vacía"],["noche","Noche","Acordes graves y alguna estrella, para la oración de la noche"],["campana","Silencio con campana","Una campana para empezar y otra para terminar"]];

function programar(P,desde){ let t=desde, i=0; const lote=()=>{ if(!estado||estado.k!==P.k) return; const fin=ctx.currentTime+20;
    while(t<fin){ const A=P.acordes[i%P.acordes.length]; A.forEach((m,j)=>tubo(m,t,P.dur+2.2,P.vol*(j===0?1.15:1),P.brillo,master));
      if(P.estrellas&&Math.random()<.6){ const s=P.estrellas[Math.floor(Math.random()*P.estrellas.length)], ts=t+2+Math.random()*(P.dur-3), o=ctx.createOscillator(), g=ctx.createGain(); o.type="sine"; o.frequency.value=hz(s); g.gain.setValueAtTime(0,ts); g.gain.linearRampToValueAtTime(.018,ts+.6); g.gain.exponentialRampToValueAtTime(.0001,ts+5); o.connect(g); g.connect(verb); o.start(ts); o.stop(ts+5.2); }
      t+=P.dur; i++; }
    voces=voces.slice(-400);   // las viejas ya se apagaron solas
    timers.push(setTimeout(lote,8000)); };
  lote(); }

/* ── 2.56 (Lorenzo: «seguir escuchando la música de oración incluso cuando salgo de la app») ──
   El celular corta el audio hecho en el momento (Web Audio) cuando la app queda atrás o se bloquea la pantalla. Por eso la música
   se arma una vez como un archivo de audio (la misma música: OfflineAudioContext, sin archivos ni derechos de terceros) y suena en
   un elemento <audio> en bucle, que sigue con la app atrás y se maneja desde la pantalla bloqueada (Media Session).
   Si el navegador no puede armar el archivo, suena como antes (en el momento). */
const SR=24000, COLA=5;
const ARCH={};          // k → URL del archivo (organo, noche, campana) y "fin" (la campana del final)
let el=null, elFin=false;
const OAC=()=>window.OfflineAudioContext||window.webkitOfflineAudioContext;
function wav(d,sr){ const n=d.length, b=new ArrayBuffer(44+n*2), v=new DataView(b); const s=(o,t)=>{ for(let i=0;i<t.length;i++) v.setUint8(o+i,t.charCodeAt(i)); };
  s(0,"RIFF"); v.setUint32(4,36+n*2,true); s(8,"WAVE"); s(12,"fmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); s(36,"data"); v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){ const x=Math.max(-1,Math.min(1,d[i])); v.setInt16(44+i*2,x<0?x*32768:x*32767,true); }
  return URL.createObjectURL(new Blob([b],{type:"audio/wav"})); }
/* la misma cadena que en vivo (compresor + reverberación de iglesia), en un contexto que arma el audio de una vez */
function cadena(oc){ const m=oc.createGain(); m.gain.value=.9; const comp=oc.createDynamicsCompressor(); m.connect(comp); comp.connect(oc.destination);
  const v=oc.createConvolver(), n=Math.round(oc.sampleRate*4), b=oc.createBuffer(1,n,oc.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6);
  v.buffer=b; const vg=oc.createGain(); vg.gain.value=.55; v.connect(vg); vg.connect(m); return {m,v}; }
function tuboEn(oc,c,m,t0,dur,vol,brillo){ const g=oc.createGain(), f=oc.createBiquadFilter(); f.type="lowpass"; f.frequency.value=brillo; f.Q.value=.4;
  g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(vol,t0+2.2); g.gain.setValueAtTime(vol,t0+dur-2.4); g.gain.linearRampToValueAtTime(0,t0+dur+.2);
  [[1,"sine",1],[2,"triangle",.32],[3,"sine",.12],[1.003,"sine",.5]].forEach(([k,tipo,a])=>{ const o=oc.createOscillator(), ga=oc.createGain(); o.type=tipo; o.frequency.value=hz(m)*k; ga.gain.value=a; o.connect(ga); ga.connect(f); o.start(t0); o.stop(t0+dur+.4); });
  f.connect(g); g.connect(c.m); g.connect(c.v); }
function campanaEn(oc,c,t,vol){ [[.5,1,7],[1,.8,5],[1.19,.45,4],[1.56,.35,3.4],[2,.5,3],[2.51,.25,2.4],[3,.2,2],[4.07,.12,1.4]].forEach(([k,a,dec])=>{ const o=oc.createOscillator(), g=oc.createGain(); o.type="sine"; o.frequency.value=hz(64)*k;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(a*vol*.35,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+dec); o.connect(g); g.connect(c.m); g.connect(c.v); o.start(t); o.stop(t+dec+.1); }); }
/* organo y noche: un bucle sin cortes (la cola del último acorde se suma al principio); campana: la campana y 22 s de silencio */
async function armar(k){ if(ARCH[k]) return ARCH[k]; const O=OAC(); if(!O) return null;
  const P=PIEZAS[k]; let largo, total;
  if(k==="campana"||k==="fin"){ largo=k==="campana"?30:8; total=largo; }
  else { largo=P.acordes.length*P.dur*(k==="noche"?2:1); total=largo+COLA; }
  const oc=new O(1,Math.ceil(total*SR),SR), c=cadena(oc);
  if(k==="campana") campanaEn(oc,c,.05,.5); else if(k==="fin") campanaEn(oc,c,.05,.6);
  else { let i=0; for(let t=.1;t<largo;t+=P.dur,i++){ const A=P.acordes[i%P.acordes.length]; A.forEach((m,j)=>tuboEn(oc,c,m,t,P.dur+2.2,P.vol*(j===0?1.15:1),P.brillo));
      if(P.estrellas&&Math.random()<.6){ const s=P.estrellas[Math.floor(Math.random()*P.estrellas.length)], ts=t+2+Math.random()*(P.dur-3), o=oc.createOscillator(), g=oc.createGain(); o.type="sine"; o.frequency.value=hz(s); g.gain.setValueAtTime(0,ts); g.gain.linearRampToValueAtTime(.018,ts+.6); g.gain.exponentialRampToValueAtTime(.0001,ts+5); o.connect(g); g.connect(c.v); o.start(ts); o.stop(ts+5.2); } } }
  const buf=await new Promise((ok,mal)=>{ const r=oc.startRendering(); if(r&&r.then) r.then(ok,mal); else oc.oncomplete=e=>ok(e.renderedBuffer); });
  const d=buf.getChannelData(0), L=Math.round(largo*SR);
  if(total>largo){ for(let i=L;i<d.length;i++) d[i-L]+=d[i]; }
  ARCH[k]=wav(d.subarray(0,L),SR); return ARCH[k]; }
/* un instante de silencio, para habilitar el audio en el toque (el iPhone pide que empiece con un toque) */
let SIL=null; const silencio=()=>SIL||(SIL=wav(new Float32Array(SR/4),SR));
function elemento(){ if(el) return el; el=new Audio(); el.preload="auto"; el.setAttribute("playsinline",""); el.setAttribute("x-webkit-airplay","deny");
  el.addEventListener("timeupdate",vigilar); el.addEventListener("ended",()=>{ if(!estado) return; if(elFin) { musicaStop(); return; } if(estado.k==="campana"){ el.currentTime=8.5; el.play().catch(()=>{}); } });
  return el; }
/* cada tanto, mientras suena (también con la app atrás): el bucle del silencio de la campana y el final con campana */
function vigilar(){ if(!estado||!el||elFin) return;
  if(estado.fin&&Date.now()>=estado.fin){ terminar(); return; }
  if(estado.k==="campana"&&el.currentTime>29.3) el.currentTime=8.5; }
async function terminar(){ if(!estado||elFin) return; elFin=true; clearTimeout(finT); finT=null; const u=await armar("fin").catch(()=>null);
  if(!u||!el){ musicaStop(); return; } el.loop=false; el.src=u; el.play().catch(()=>musicaStop()); }
function sesion(n){ try{ if(navigator.audioSession) navigator.audioSession.type="playback"; }catch(e){}
  try{ const M=navigator.mediaSession; if(!M) return; if(!n){ M.playbackState="none"; M.metadata=null; return; }
    if(window.MediaMetadata) M.metadata=new MediaMetadata({title:n,artist:"Scaeli Daily",album:"Música para rezar",artwork:[{src:"icons/icon-512.png",sizes:"512x512",type:"image/png"},{src:"icons/icon-192.png",sizes:"192x192",type:"image/png"}]});
    M.playbackState="playing";
    const h=(a,f)=>{ try{ M.setActionHandler(a,f); }catch(e){} };
    h("play",()=>{ if(el&&estado){ el.play().catch(()=>{}); M.playbackState="playing"; } });
    h("pause",()=>{ if(el&&estado){ el.pause(); M.playbackState="paused"; } });
    h("stop",()=>musicaStop());
    ["seekbackward","seekforward","seekto","previoustrack","nexttrack"].forEach(a=>h(a,null)); }catch(e){} }
function enVivo(k,P,min){ if(!abrir()) return false;
  master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(.9,ctx.currentTime,.3);
  if(k==="campana") campana(); else programar(P,ctx.currentTime+.1);
  if(min) finT=setTimeout(()=>{ campana(.6); setTimeout(()=>musicaStop(),k==="campana"?7000:4000); },min*60000);
  return true; }

/* empezar: k = organo | noche | campana; min = minutos (0 = sin fin). Al terminar suena la campana y se apaga solo. */
export function musicaPlay(k,min){ musicaStop(true); const P={...PIEZAS[k],k}; if(!P.n) return false;
  estado={k,n:P.n,ini:Date.now(),fin:min?Date.now()+min*60000:0};
  const O=OAC(), A=O&&typeof Audio!=="undefined"?elemento():null;
  if(!A){ if(!enVivo(k,P,min)){ estado=null; return false; } onCambio(); return true; }
  const yo=estado; elFin=false;
  A.loop=false; A.src=ARCH[k]||silencio(); const pr=A.play(); if(pr&&pr.catch) pr.catch(()=>{});   // en el toque: habilita el audio
  if(min) finT=setTimeout(()=>{ if(estado===yo) terminar(); },min*60000);
  armar(k).then(u=>{ if(estado!==yo||elFin) return; if(!u){ if(!enVivo(k,P,min)){ estado=null; onCambio(); } return; }
      if(A.src!==u){ A.src=u; } A.loop=k!=="campana"; try{ A.currentTime=0; }catch(e){} const q=A.play(); if(q&&q.catch) q.catch(()=>{}); })
    .catch(()=>{ if(estado===yo&&!enVivo(k,P,min)){ estado=null; onCambio(); } });
  sesion(P.n); onCambio(); return true; }
export function musicaStop(silencioso){ timers.forEach(clearTimeout); timers=[]; clearTimeout(finT); finT=null;
  if(el){ try{ el.pause(); el.removeAttribute("src"); el.load(); }catch(e){} } elFin=false;
  if(ctx&&master){ const t=ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value,t); master.gain.linearRampToValueAtTime(0,t+1.2);
    const vv=voces; voces=[]; setTimeout(()=>vv.forEach(o=>{ try{ o.stop(); }catch(e){} }),1400); }
  const habia=!!estado; estado=null; if(habia) sesion(null); if(habia&&!silencioso) onCambio(); }
/* armar antes el archivo (al abrir la hoja de la música), para que al tocar «Empezar» suene enseguida */
export function musicaPreparar(k){ if(PIEZAS[k]&&OAC()) armar(k).catch(()=>{}); }
/* para las pruebas: el elemento de audio y los archivos armados */
export const musicaAudio=()=>({el,arch:{...ARCH}});
export const musicaEstado=()=>estado;
export function musicaAlCambiar(f){ onCambio=f||(()=>{}); }

/* ── la voz: speechSynthesis en el navegador; en la app nativa, el plugin TextToSpeech si está ── */
const TTS=()=>{ const C=window.Capacitor; return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.TextToSpeech?C.Plugins.TextToSpeech:null; };
export const vozDisponible=()=>!!TTS()||("speechSynthesis" in window&&typeof window.SpeechSynthesisUtterance==="function");
let vozId=0;
function vozElegida(){ try{ const V=speechSynthesis.getVoices()||[]; return V.find(v=>/^es[-_]AR/i.test(v.lang))||V.find(v=>/^es[-_](419|US|MX)/i.test(v.lang))||V.find(v=>/^es/i.test(v.lang))||null; }catch(e){ return null; } }
/* decir un texto; fin() se llama cuando termina de hablar (no si se cortó) */
export function decir(txt,fin){ const id=++vozId; const listo=()=>{ if(id===vozId&&fin) fin(); };
  const T=TTS(); if(T){ T.stop&&T.stop().catch(()=>{}); T.speak({text:txt,lang:"es-AR",rate:.92,pitch:1}).then(listo).catch(()=>{}); return; }
  if(!("speechSynthesis" in window)) return; try{ speechSynthesis.cancel(); }catch(e){}
  // el navegador corta los textos largos: se dicen por frases, una detrás de otra
  const partes=String(txt).replace(/\s+/g," ").match(/[^.;:!?]+[.;:!?»]*\s*/g)||[txt]; let i=0;
  const sig=()=>{ if(id!==vozId) return; if(i>=partes.length){ listo(); return; } const u=new SpeechSynthesisUtterance(partes[i++].trim()); const v=vozElegida(); if(v) u.voice=v; u.lang=v?v.lang:"es-AR"; u.rate=.92; u.onend=sig; u.onerror=()=>{}; speechSynthesis.speak(u); };
  sig(); }
export function callar(){ vozId++; const T=TTS(); if(T&&T.stop) T.stop().catch(()=>{}); try{ if("speechSynthesis" in window) speechSynthesis.cancel(); }catch(e){} }
