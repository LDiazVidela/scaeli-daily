// Scaeli Daily · rezar todos los días. Hermana de Scaeli Fit (misma base, misma cuenta) y del juego Scaeli.
import { gruposBackend, gruposLocal, plusBackend } from "./firebase.js";
import { login, logout, watchAuth, finishRedirect, userBackend, localBackend, calendarioToken, borrarCuenta } from "./firebase.js";
import { pushActivar, pushDesactivar, idToken } from "./firebase.js";
import { AVISOS_URL } from "./avisos-url.js";   // 2.11: el servidor de avisos (Cloudflare); la escribe sola .github/workflows/avisos.yml
import { esNativo, plataforma, pedirPermisoAvisos, programarAvisosNativos, comprasDisponibles, comprasDetalle, comprasIniciar, comprasEstado, comprasPlanes, comprar, restaurarCompras, donacionesProductos, donar, tiendaProductos, tiendaComprados, tiendaComprar, tiendaRestaurar } from "./nativo.js";
import { VIRTUDES, PISTAS_VIRTUD, CAMINOS } from "../data/plus.js";
import { ROS_MED, LECTIO, PIE_REZAR } from "../data/citas.js";   // 2.1: los textos bíblicos, de la Biblia Platense
import { ORACIONES, SANTOS, MISTERIOS, ROS_FATIMA, ROS_DIAS_N, CONFESION, CONFESION_N, PASOS_CONFESION, PASOS_EXAMEN, MJ_POOL, MISA_PARTES, LH_HORAS, EX9_LUZ, EX9_GRACIAS, MISIONES_MES } from "../data/juego.js";
import { HORA, IDEAS } from "../data/propio.js";
import { LUCHAS, ESCUDOS, SOS, MISIONES_LUCHA, MISIONES_OTRA } from "../data/vicios.js";   // 2.17: «Mi lucha» · 2.49: las misiones para subir
import { instalar as v5Instalar, retocar as v5Retocar, festejoGrande, festejoMediano, vibrar, vibraOn, festejosOn, vibrarSet, festejosSet } from "./v5.js";   // 2.49: el sistema de diseño
import { PALABRA } from "../data/palabra.js";
import { ORACIONES_MAS } from "../data/oraciones_mas.js";
import { NOVENAS, NOV_MAS } from "../data/novenas.js";
import { CAPITALES, CAPITALES_N, VIDA, CONF_CIERRE } from "../data/examen.js";
import { BIBLIOTECA, AREAS, PUBLICOS } from "../data/habitos.js";
import { LIBROS, LIBROS_FUERA, DOCS } from "../data/libros.js";
import { cancionero } from "./cancionero.js";
import { CIC, CIC_URL, CIC_PARTES } from "../data/catecismo.js";
import { MISA_ORDINARIO, PREF_SANTOS, PREF_PROPIO } from "../data/misa.js";
import { SANTOS_MAS, tipoSanto, oracionSanto } from "../data/santos.js";
import { SANTORAL } from "../data/santoral.js";
import { CARTAS } from "../data/cartas.js";
import * as PJ from "./personaje.js";
import { RETIROS } from "../data/retiros.js";   // 2.2: caminos largos de oración (Scaeli+)
import { MUSICAS, musicaPlay, musicaStop, musicaEstado, musicaAlCambiar, campana, vozDisponible, decir, callar } from "./audio.js";

export const VERSION="2.56.1";
const LOGO_GOOGLE='<svg class="logo-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const LOGO_APPLE='<svg class="logo-a" viewBox="0 0 814 1000" aria-hidden="true"><path fill="currentColor" d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/></svg>';
/* la dirección publicada: la app de las tiendas lee de acá los Evangelios del día (los genera la GitHub Action cada noche) */
const SITIO="https://daily.scaeli.com.ar/";   // 2.2.7: dominio propio (antes ldiazvidela.github.io/scaeli-daily, que redirige acá)
const FIT_VISIBLE=false;
/* «Continuar con Apple» se oculta hasta que Apple esté activado en Firebase (Authentication → Sign-in method → Apple), que pide la
   cuenta de Apple Developer (Services ID, clave .p8, dominio daily.scaeli.com.ar). Cuando esté, poner true. */
const APPLE_LISTO=false;   // 2.2.6: el acceso a Scaeli Fit, oculto por ahora
const ilu=k=>"assets/ilus/daily_"+k+".png";
const ic=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const iso=d=>{d=d||new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const parse=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const DOW=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"], DOWS=["D","L","M","M","J","V","S"];
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const fLarga=s=>{const d=parse(s);return DOW[d.getDay()]+" "+d.getDate()+" de "+MESES[d.getMonth()]};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const newId=p=>p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const semilla=(s)=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};

/* ── el año litúrgico (como en el juego) ── */
function pascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return new Date(y,mes-1,dia)}
const masDias=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const domDespues=d=>masDias(d,(7-d.getDay())%7);
export function tiempoLit(f){ f=f||new Date(); const y=f.getFullYear(),P=pascua(y),nav=new Date(y,11,25);
  const ceniza=masDias(P,-46),jueves=masDias(P,-3),pent=masDias(P,49);
  const domAntesNav=masDias(nav,-(nav.getDay()===0?7:nav.getDay())),adv=masDias(domAntesNav,-21), bautismo=domDespues(new Date(y,0,6));
  const t=new Date(f.getFullYear(),f.getMonth(),f.getDate());
  if(t<=bautismo) return {n:"Navidad",c:"#c9a24a",l:"Tiempo de Navidad"};
  if(t>=adv&&t<nav) return {n:"Adviento",c:"#7a5ea8",l:"Tiempo de Adviento"};
  if(t>=nav) return {n:"Navidad",c:"#c9a24a",l:"Tiempo de Navidad"};
  if(t>=ceniza&&t<jueves) return {n:"Cuaresma",c:"#7a5ea8",l:"Tiempo de Cuaresma"};
  if(t>=jueves&&t<P) return {n:"Triduo",c:"#b04545",l:"Triduo Pascual"};
  if(t.getTime()===pent.getTime()) return {n:"Pentecostés",c:"#b04545",l:"Pentecostés"};
  if(t>=P&&t<pent) return {n:"Pascua",c:"#c9a24a",l:"Tiempo Pascual"};
  return {n:"Ordinario",c:"#4e8a5f",l:"Tiempo Ordinario"}; }
const santoDe=s=>SANTOS[s.slice(5)]||null;
/* la ficha de un santo: la del santoral (fuentes católicas, data/santoral.js) o, si falta, la corta */
function fuenteNom(u){ try{ const h=new URL(u).hostname.replace(/^www\./,""); return {"vatican.va":"Santa Sede","causesanti.va":"Dicasterio para las Causas de los Santos","vaticannews.va":"Vatican News","gcatholic.org":"GCatholic"}[h]||h; }catch(e){ return "Fuente"; } }
function fichaSanto(mm){ const sn=SANTOS[mm]; if(!sn) return null; const x=SANTORAL[mm]||SANTOS_MAS[mm]||{};
  return {mm,n:(SANTORAL[mm]&&SANTORAL[mm].n)||sn[0],p:x.p||[],b:x.b||sn[1],f:x.f||null,vida:x.vida||null,src:x.src||null}; }
const misteriosHoy=(d)=>{const w=(d||new Date()).getDay();for(const k in MISTERIOS)if(MISTERIOS[k].d.includes(w))return k;return "gozosos"};
const TODAS_ORA=()=>ORACIONES.concat(ORACIONES_MAS);
const ORA_SUB={"Magníficat":"Cántico de María","Benedictus":"Cántico de Zacarías","Nunc dimittis":"Cántico de Simeón","Te Deum":"Himno de acción de gracias"};
const rosLat=()=>!!(profile&&profile.rosLat);
/* 2.10 · modo sobrio (Lorenzo: «una interfaz para adultos que no quieran avatars… no quiero dejar a nadie afuera»): sin personaje,
   fondos, nivel, logros, rango, álbum, premios, rachas, misiones ni ranking; la oración queda igual. profile.sobrio, en la cuenta.
   Ranking de grupos opcional (profile.rankOff): se llama «constancia» y no mide la santidad de nadie. */
const sobrio=()=>!!(profile&&profile.sobrio);
const verRank=()=>!sobrio()&&!(profile&&profile.rankOff);
const inicial=n=>{ const s=String(n||"").trim(); return s?s.charAt(0).toUpperCase():"·"; };
// latín por defecto (2.0): dentro de Oraciones manda lo que se eligió ahí; al entrar, la preferencia de Más
const latDef=()=>((sheet&&/^oraci/.test(sheet.view||"")?sheet.lat:(profile||{}).lat)?1:0);
const oraTxt=(n,lat)=>{const o=TODAS_ORA().find(x=>x.n===n);if(!o) return "";return (lat&&o.lat&&o.lat.length?o.lat:o.es).join("\n")};
const momento=(d)=>{const h=(d||new Date()).getHours();return h<4?"noche":h<11?"manana":h<14?"mediodia":h<19?"tarde":"noche"};

/* ── estado ── */
let user=null, backend=null, unsubs=[], ready=false, statusTxt="";
let view="hoy", sub=null, sheet=null;
let habEd=null;
/* 2.11 · recordatorios que llegan con la app cerrada. Los manda el servidor de avisos (avisos/worker.js, Cloudflare) a la hora que elige
   cada uno; en la app de Android los programa el teléfono (nativo.js). daily_settings/recordatorios = {v:2, on, gr, ev|lau|ang|vis|com:{on,h}}.
   Antes (hasta 2.10): {on, m, n, ang, a}: la oración de la mañana pasa a Laudes y la de la noche a Completas. */
const REC_TIPOS=[["ev","Evangelio del día","07:00","La cita y el comienzo del Evangelio de hoy"],["lau","Laudes","07:30","Liturgia de las Horas, al empezar el día"],["ang","Ángelus","12:00","El ángel del Señor anunció a María"],["vis","Vísperas","19:00","Liturgia de las Horas, a la tarde"],["com","Completas","22:30","La última oración antes de dormir"]];
function recN(r){ r=r||{}; if(r.v===2){ const o={...r}; REC_TIPOS.forEach(([k,,h])=>{ o[k]={on:!!(r[k]&&r[k].on),h:(r[k]&&/^\d\d:\d\d$/.test(r[k].h))?r[k].h:h}; }); o.gr=r.gr!==false; o.on=!!r.on; return o; }
  return {v:2,on:!!r.on,gr:true,ev:{on:true,h:"07:00"},lau:{on:!!(r.on&&r.m),h:r.m||"07:30"},ang:{on:!!r.ang,h:r.a||"12:00"},vis:{on:false,h:"19:00"},com:{on:!!(r.on&&r.n),h:r.n||"22:30"}}; }
let days={}, entrenos={}, diasOk=0, profile=null, recordatorios=recN({}), intents=[], rosario=null, novenas=[], propositos=[], rutina={diarias:[],habitos:[]}, editRut=false;
let evHoy=null, evEstado="", lhCache={};
const hoy=()=>iso();
const dayOf=(s)=>{ const d=days[s]||{}, w=entrenos[s]; return w?{...d,wo:w}:d; };   // wo: el entreno de Scaeli Fit de ese día (solo lectura)
/* 2.2.6: lo que rezás en la app marca solo el hábito que se llama igual (Rosario, Evangelio, Examen, Ángelus, Misa, Liturgia de las Horas,
   oración de la mañana o de la noche, santo del día). Se suma una vez por día; si sacás la marca, se descuenta. hba: qué marca sumó a qué hábito */
const AUTO_HAB={r:/rosario/,e:/evangelio|lectio/,x:/examen/,m:/oracion de la manana|rezar (a |en )?la manana|ofrecimiento|ofrecer el dia/,n:/oracion de la noche|rezar (a |en )?la noche/,a:/angelus/,misa:/\bmisa\b/,h:/liturgia|laudes|visperas|completas|las horas/,s:/santo del dia/};
const normH=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const marcasDe=d=>{ const o=Object.keys(AUTO_HAB).filter(k=>k!=="h"&&d[k]); Object.keys(d.h||{}).forEach(x=>{ if(d.h[x]) o.push("h:"+x); }); return o; };
function autoHab(v,patch){ const H=(typeof rutina!=="undefined"&&rutina&&rutina.habitos)||[]; if(!H.length) return patch;
  const n={...v,...patch}, antes=marcasDe(v), despues=marcasDe(n), mas=despues.filter(k=>!antes.includes(k)), menos=antes.filter(k=>!despues.includes(k));
  if(!mas.length&&!menos.length) return patch;
  const hb={...(n.hb||{})}, hba={...(n.hba||{})}; let cambio=false;
  mas.forEach(k=>{ const re=AUTO_HAB[k.split(":")[0]], ids=H.filter(h=>re.test(normH(h.t))&&!((hb[h.id]||{}).p>0)).map(h=>h.id); if(!ids.length) return; ids.forEach(id=>{ hb[id]={...(hb[id]||{}),p:1}; }); hba[k]=ids; cambio=true; });
  menos.forEach(k=>{ if(!hba[k]) return; hba[k].forEach(id=>{ const x={...(hb[id]||{})}; x.p=Math.max(0,(x.p||0)-1); hb[id]=x; }); delete hba[k]; cambio=true; });
  return cambio?{...patch,hb,hba}:patch; }
async function setDay(s,patch){ const viejo=days[s]||{}; if(s===hoy()){ actDeDia(viejo,patch); patch=autoHab(viejo,patch); } const d={...viejo,...patch}; days[s]=d; await backend.setDoc("daily_days/"+s,d); render(); }
const marcar=(k,s)=>setDay(s||hoy(),{[k]:1,t:Date.now()});
/* 1.8.1: toda marca tiene vuelta atrás. Saca solo la marca; lo escrito (oraciones, Lectio, examen, diario) queda. */
async function desmarcar(k,f){ f=f||hoy(); const d=dayOf(f);
  if(k==="r"){ const n=Math.max(0,(d.rn||(d.r?1:0))-1); return setDay(f,{r:n?1:0,rn:n,t:Date.now()}); }
  if(k.startsWith("h:")){ const h={...(d.h||{})}; delete h[k.slice(2)]; return setDay(f,{h,t:Date.now()}); }
  if(k.startsWith("dd:")){ const dd={...(d.dd||{})}; delete dd[k.slice(3)]; return setDay(f,{dd,t:Date.now()}); }
  return setDay(f,{[k]:0,t:Date.now()}); }
const amenToast=(k,txt)=>toast(txt||"Amén",()=>desmarcar(k));
const desLink=(k,txt)=>'<button class="lnk des" data-a="desmarcar" data-p="'+k+'">'+ic("x")+' '+(txt||"Marcar como no rezado")+'</button>';

/* la racha y la semana: un día cuenta si rezaste algo (las oraciones del día, Evangelio, rosario, horas, examen, santo) */
/* 2.49: también cuentan las diarias propias (dd), la Misa, la Lectio (lec) y la adoración (ado / adh) */
const rezoAlgo=d=>!!(d&&((d.wo&&d.wo.offered)||d.m||d.a||d.ta||d.e||d.r||d.x||d.n||d.s||d.cj||d.misa||d.adh||(d.lec&&typeof d.lec==="object")||(Array.isArray(d.ado)&&d.ado.length)||(d.dd&&Object.values(d.dd).some(Boolean))||(d.pal&&(d.pal.q||d.pal.v))||(d.h&&Object.keys(d.h).length)));
function racha(){ let n=0, s=hoy(); if(!rezoAlgo(dayOf(s))) s=addDays(s,-1); while(rezoAlgo(dayOf(s))){ n++; s=addDays(s,-1); if(n>3650) break; } return n; }
function semanaHTML(){ const d=parse(hoy()); const lun=addDays(hoy(),-((d.getDay()+6)%7)); let o='<div class="week">';
  for(let i=0;i<7;i++){ const s=addDays(lun,i), x=dayOf(s), full=rezoAlgo(x)&&(x.m||x.n)&&(x.e||x.r), half=rezoAlgo(x)&&!full; const fut=s>hoy();
    o+='<div class="d"><i class="'+(full?"on":half?"half":"")+(s===hoy()?" hoy":"")+'">'+(full?"✓":half?"·":fut?"":"")+'</i>'+DOWS[(i+1)%7]+'</div>'; }
  return o+'</div>'; }

/* 2.8 · dos traducciones de la Biblia: Torres Amat (1823, de la Vulgata; por defecto) y la Platense (Straubinger, 1948).
   Se elige en la Biblia o al pie de las lecturas y queda en el dispositivo (daily_trad). Cada lectura del día trae las dos:
   «texto» (Platense) y «ta» (Torres Amat, herramientas/torres_amat.py); si a un pasaje le falta la de Torres Amat, se lee la Platense. */
const TRADS={ta:["Torres Amat","Biblia de Torres Amat (1823)"],pl:["Platense","Biblia Platense (Mons. Juan Straubinger)"]};
function trad(){ try{ return localStorage.getItem("daily_trad")==="pl"?"pl":"ta"; }catch(e){ return "ta"; } }
function evTrad(j){ if(!j||typeof j!=="object") return j; const t=trad();
  for(const k of ["primera","salmo","segunda","evangelio"]){ const x=j[k]; if(!x||!x.texto) continue; if(x.pl===undefined) x.pl=x.texto;
    const ta=t==="ta"&&x.ta; x.texto=ta?x.ta:x.pl; x.tr=ta?"ta":"pl"; }
  return j; }
const tradSeg=()=>'<div class="seg trseg" role="group" aria-label="Traducción">'+Object.keys(TRADS).map(k=>'<button data-a="tradSet" data-p="'+k+'" aria-pressed="'+(k===trad())+'">'+TRADS[k][0]+'</button>').join("")+'</div>';
function tradPie(j){ const t=trad(), mezcla=j&&t==="ta"&&["primera","salmo","segunda","evangelio"].some(k=>j[k]&&j[k].texto&&j[k].tr==="pl");
  return '<p class="novsrc">Texto: '+TRADS[t][1]+(mezcla?' (lo que no trae, de la Biblia Platense)':'')+'</p>'+tradSeg(); }
/* ── el Evangelio del día: un archivo por día que GitHub deja listo en evangelio/ (herramientas/evangelio.mjs) ── */
async function cargarEvangelio(){ const f=hoy(); if(evHoy&&evHoy.fecha===f) return; if(evEstado===f) return; evEstado=f;
  try{ const r=await fetch((esNativo()?SITIO:"")+"evangelio/"+f+".json",{cache:"no-store"}); if(!r.ok) throw 0; const j=await r.json(); if(!j||!j.evangelio||!j.evangelio.texto) throw 0; evHoy=evTrad(j); }
  catch(e){ const L=LECTIO[semilla(f)%LECTIO.length]; evHoy={fecha:f,dia:"",evangelio:{titulo:"Evangelio según "+L[0].split(" ")[0],cita:L[0],texto:L.slice(1).map(x=>x[1]).join("\n\n")},respaldo:true}; }
  render(); }
const ideaHoy=()=>IDEAS[semilla(hoy()+"i")%IDEAS.length];
/* las citas vienen con abreviaturas francesas (Evangelizo): se pasan a las españolas */
const ABR={Gn:"Gén",Ex:"Éx",Lv:"Lev",Nb:"Núm",Jg:"Jue",Rt:"Rut","1 S":"1 Sam","2 S":"2 Sam","1 R":"1 Re","2 R":"2 Re","1 Ch":"1 Cró","2 Ch":"2 Cró",Ne:"Neh",Tb:"Tob",Jb:"Job",Ps:"Sal",Pr:"Prov",Qo:"Ecl",Ct:"Cant",Sg:"Sab",Si:"Eclo",Jr:"Jer",Lm:"Lam",Ba:"Bar",Dn:"Dan",Jl:"Jl",Mi:"Miq",So:"Sof",Ha:"Hab",Za:"Zac",Ml:"Mal","1 M":"1 Mac","2 M":"2 Mac",Ac:"Hch",Rm:"Rom","1 Co":"1 Cor","2 Co":"2 Cor",Ga:"Gál",Ep:"Ef",Ph:"Flp","1 Th":"1 Tes","2 Th":"2 Tes",Tt:"Tit",Phm:"Flm",He:"Heb",Jc:"Sant","1 P":"1 Pe","2 P":"2 Pe",Jude:"Jds"};
const citaCorta=c=>{ const s=String(c||"").replace(/_/g," ").replace(/\.$/,"").trim(); const m=s.match(/^((?:[123] )?[A-Z][a-z]{0,3})\s+(.*)$/); return m&&ABR[m[1]]?ABR[m[1]]+" "+m[2].replace(/^(\d+)\(\d+\)/,"$1"):s; };   /* 2.4: «Sal 150(149)» → «Sal 150»: el segundo número de Evangelizo no siempre es correcto */

/* ── la Liturgia de las Horas, de liturgiadelashoras.github.io (como en el juego) ── */
const LH_SITIO="https://liturgiadelashoras.github.io", LH_MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const lhDia=d=>LH_SITIO+"/sync/"+d.getFullYear()+"/"+LH_MES[d.getMonth()]+"/"+pad(d.getDate())+"/";
/* 2.4: el sitio no siempre tiene la Hora en la dirección directa del día. Cuando hay más de una celebración (por ejemplo, la
   memoria propia de la Argentina y la del calendario general) deja en esa dirección una página para elegir y las Horas van en
   «1/» (la primera opción, la de la Argentina) y «2/»; y el mes que viene todavía puede no estar publicado. Antes se abría una
   página de «no encontrado» (lo que reportaron). Ahora se averigua una vez por día dónde están:
   lhDonde = {f, base, tipo: "directo" | "opcion" (hay para elegir; se abre la primera) | "dia" (solo la página del día) | "sitio"} */
let lhDonde={f:null,base:null,tipo:"directo"};
/* 2.13 (lo que pidió un usuario: «un viernes a las 00:01 quiero rezar Completas»): de madrugada, hasta las 4, la Liturgia de las
   Horas sigue en el día anterior. Completas se rezan antes de dormir aunque ya sea pasada la medianoche. */
const LH_MADRUGADA=4;
const lhFecha=()=>new Date().getHours()<LH_MADRUGADA?fechaMas(-1):hoy();
async function lhResolver(){ const f=lhFecha(); if(lhDonde.f===f) return; const d=new Date(f+"T12:00:00"), dia=lhDia(d); lhDonde={f,base:dia,tipo:"directo"};
  const hay=async u=>{ const r=await fetch(u,{cache:"no-store"}); return r.ok; };
  try{ if(await hay(dia+"laudes.htm")) lhDonde={f,base:dia,tipo:"directo"};
    else if(await hay(dia+"1/laudes.htm")) lhDonde={f,base:dia+"1/",tipo:"opcion",dia};
    else if(await hay(dia)) lhDonde={f,base:dia,tipo:"dia"};
    else lhDonde={f,base:LH_SITIO+"/",tipo:"sitio"}; }
  catch(e){ lhDonde={f:null,base:dia,tipo:"directo"}; }   // sin conexión: queda la dirección directa y se vuelve a probar
  if(sheet&&(sheet.view==="hora_lh"||sheet.view==="horas")) renderSheetQuieto(); }
const lhURL=(d,h)=>{ const D=lhDonde.f===lhFecha()?lhDonde:{base:lhDia(d),tipo:"directo"}; return D.tipo==="directo"||D.tipo==="opcion"?D.base+h+".htm":D.base; };
function lhParse(html){ const doc=new DOMParser().parseFromString(String(html),"text/html"); const raiz=doc.querySelector("#cuerpo")||doc.body; if(!raiz) return "";
  raiz.querySelectorAll("script,style").forEach(e=>e.remove());
  /* los títulos del sitio van en rojo y negrita: los marco como encabezados */
  raiz.querySelectorAll("strong,b").forEach(e=>{ const f=e.closest("font"); const rojo=f&&/^#?ff0000$/i.test(f.getAttribute("color")||""); const t=e.textContent.trim(); if(rojo&&t.length<60&&t===t.toUpperCase()) e.textContent="\n\n§"+t+"\n"; });
  /* el resto del texto en rojo (V., R., Ant., títulos de los salmos) queda marcado con ⟦ ⟧ para darle formato */
  const tw=doc.createTreeWalker(raiz,NodeFilter.SHOW_TEXT); const rojos=[]; while(tw.nextNode()){ const n=tw.currentNode, f=n.parentElement&&n.parentElement.closest("font"); if(f&&/^#?ff0000$/i.test(f.getAttribute("color")||"")&&n.textContent.trim()&&!n.textContent.includes("§")) rojos.push(n); }
  rojos.forEach(n=>{ n.textContent=n.textContent.replace(/^(\s*)(.*?)(\s*)$/s,(m,a,b,c)=>a+"⟦"+b+"⟧"+c); });
  raiz.querySelectorAll("br").forEach(e=>e.replaceWith("\n")); raiz.querySelectorAll("p,div,li,tr,h1,h2,h3,h4").forEach(e=>{ e.append("\n"); });
  const ls=raiz.textContent.split("\n").map(x=>x.replace(/[ \t\u00a0]+/g," ").trim()).filter((x,i,a)=>x||a[i-1]);
  const out=[]; for(const l of ls){ if(!l){ out.push(""); continue; } if(/^(Inicio|Volver|Índice|Menú|Compartir|Calendario|Ayuda|tamaño: ?A ?A ?A)$/i.test(l)) continue; out.push(l); }
  return out.join("\n").replace(/\n{3,}/g,"\n\n").trim(); }
/* 2.1: ya no se traen ni se guardan los textos de las Horas (tienen derechos). lhParse y lhHTML quedan sin uso. */
/* la Liturgia de las Horas para rezar despacio: estrofas con aire, los dos coros alternados en los salmos, V./R. y antífonas marcadas */
function lhHTML(t){ const out=[]; let est=[], enSalmo=false, n=0;
  const rojo=s=>esc(s).replace(/⟦(.*?)⟧/g,'<span class="rb">$1</span>').replace(/[⟦⟧]/g,"");
  const cerrar=()=>{ if(!est.length) return; const txt=est.join("\n"), dox=/^Gloria al Padre/i.test(est[0]); const c=enSalmo&&!dox?(n++%2?" c2":" c1"):"";
    out.push('<p class="est'+c+(dox?" dox":"")+'">'+est.map(rojo).join("<br>")+'</p>'); est=[]; };
  const titulo=l=>{ const s=l.replace(/[⟦⟧§]/g,"").trim(); return l.startsWith("§")||(s.length<48&&/[A-ZÁÉÍÓÚÑ]{3}/.test(s)&&s===s.toUpperCase()&&!/^(V|R)\.\s/.test(s)&&/^(⟦[^⟧]*⟧)$/.test(l.trim())||(s.length<48&&s===s.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]{4}/.test(s)&&!/[a-záéíóúñ]/.test(l)&&!/^(V|R)\./.test(s))); };
  for(const raw of String(t).split("\n")){ const l=raw.trim();
    if(!l){ cerrar(); continue; }
    const s=l.replace(/[⟦⟧]/g,"").trim();
    if(titulo(l)){ cerrar(); enSalmo=false; out.push('<h4>'+esc(s.replace(/^§/,""))+'</h4>'); continue; }
    if(/^⟦[^⟧]*⟧$/.test(l)){ cerrar(); enSalmo=/^(Salmo|Cántico|Cantico|Sal\s)/i.test(s); n=0; out.push('<p class="lhr">'+esc(s)+'</p>'); continue; }
    const m=s.match(/^(Ant\.?\s*\d*\.?|V\.|R\.|℣\.?|℟\.?)\s*(.*)$/);
    if(m&&/^⟦/.test(l)){ cerrar(); if(/^Ant/i.test(m[1])) enSalmo=false; out.push('<p class="'+(/^Ant/i.test(m[1])?"ant":"vr")+'"><b>'+esc(m[1].trim())+'</b> '+esc(m[2])+'</p>'); continue; }
    est.push(l); }
  cerrar(); return out.join(""); }

/* ── el personaje (js/personaje.js): los dibujos de PixelLab tal cual: varón o mujer, prenda, color y peinado ── */
PJ.cargar().then(()=>render()).catch(()=>{});
function personajeHTML(cls,v,tam){ return '<canvas class="pj '+(cls||"")+'" data-pj="'+(v||"south")+'" data-tam="'+(tam||160)+'" width="128" height="128" aria-label="Tu personaje"></canvas>'; }
/* 2.14: las mascotas de 2.12 se sacaron (no seguían la proporción ni el estilo del personaje). profile.masc puede quedar guardado: se ignora. */
/* 2.21 · Scaeli+: el acompañante que va al lado del personaje (dibujos de PixelLab 64 × 64 en assets/acompanantes/, todos con la misma proporción chibi).
   Se guarda en la cuenta (profile.acomp); sin Scaeli+ o en modo sobrio no se ve, y si vuelve Scaeli+ vuelve el mismo. (Los nombres internos siguen siendo «mascota».) */
const ACOMPS=[["miguel","San Miguel Arcángel","Príncipe de los ángeles. Te defiende en la lucha."],["guarda","Ángel de la guarda","Tu custodio. Nunca te deja solo."],["lujan","Virgen de Luján","Patrona de la Argentina. Madre de los que caminan."],["valle","Virgen del Valle","Madre de Catamarca. Te lleva a Jesús."],["teresita","Santa Teresita","Su pequeño camino: amar en lo de todos los días."],["jose","San José","Custodio del Redentor. Silencio y trabajo."],["carlo","San Carlo Acutis","Un joven de hoy, enamorado de la Eucaristía."],
  /* 2.34: más acompañantes (PixelLab Pro, 64 × 64, con San José como imagen de estilo) */
  ["brochero","Santo Cura Brochero","El cura gaucho. A lomo de mula, buscando a cada alma."],["antula","Santa Mama Antula","Caminó descalza para que todos hicieran los Ejercicios."],["ceferino","Beato Ceferino Namuncurá","Lirio de la Patagonia. Quería ser sacerdote para su pueblo."],
  ["francisco","San Francisco de Asís","Pobre y alegre. Hermano de todas las criaturas."],["pio","San Pío de Pietrelcina","Horas de confesionario y de Rosario. «Rezá, esperá y no te preocupes»."],["rosa","Santa Rosa de Lima","Primera santa de América. Amor escondido y sacrificio."],["jpii","San Juan Pablo II","«¡No tengan miedo! Abran las puertas a Cristo»."],["teresa","Santa Teresa de Calcuta","Ver a Jesús en el más pobre."]];
/* 2.35 · Navidad 2026: el Niño Jesús con el mundo en la mano. Es un regalo: quien lee el Evangelio el 24 o el 25 de diciembre se lo queda
   para siempre, con o sin Scaeli+ (profile.regalos incluye "nino2026"). No está en ACOMPS para que no se pueda elegir sin tenerlo. */
const NINO=["nino","Niño Jesús","El Salvador del mundo, hecho niño por vos. Regalo de la Navidad 2026."], NINO_DIAS=["2026-12-24","2026-12-25"];
const ninoTiene=()=>(delEquipo()&&lsGet("daily_plus_como_gratis")!=="1")||(!!(profile&&Array.isArray(profile.regalos)&&profile.regalos.includes("nino2026"))&&plusPago());   /* 2.52.1: el equipo (el creador) lo tiene siempre */   // 2.42: solo con Scaeli+ pagado
const mascota=()=>{ const k=profile&&profile.acomp; if(k==="nino") return ninoTiene()&&!sobrio()?k:null; return k&&!sobrio()&&(esPlus()||acompLibre(k))&&ACOMPS.some(m=>m[0]===k)?k:null; };
/* 2.38 (Lorenzo: «el ángel de la guarda ponelo gratis; algunos compañeritos por misiones estaría bueno desbloquear»): el ángel es de todos;
   San José, Santa Teresita y la Virgen de Luján se ganan con una misión (o vienen con Scaeli+). Funciones declaradas (no const) porque
   se usan al primer dibujo, antes de que termine de cargarse el archivo. */
function acompMision(k){ return {jose:["e",10,"Leé el Evangelio 10 días","días con el Evangelio"],teresita:["dias",7,"Juntá 7 días con Dios","días con Dios"],lujan:["r",30,"Rezá 30 Rosarios","Rosarios"]}[k]||null; }
function misionCuenta(k){ const ks=Object.keys(days||{}).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)&&x<=hoy());
  if(k==="dias") return ks.filter(x=>rezoAlgo(dayOf(x))).length; if(k==="r") return ks.reduce((n,x)=>n+(dayOf(x).r?Math.max(1,dayOf(x).rn||1):0),0); return ks.filter(x=>dayOf(x)[k]).length; }
function acompLibre(k){ if(k==="guarda") return true; const M=acompMision(k); return !!(M&&misionCuenta(M[0])>=M[1]); }
function acompEtiqueta(k){ if(k==="guarda") return '<em class="plusb gratis">Gratis</em>'; const M=acompMision(k);
  if(M&&!esPlus()){ const n=Math.min(M[1],misionCuenta(M[0])); return n>=M[1]?'<em class="plusb gratis">Ganado</em>':'<em class="plusb mision">Misión: '+esc(M[2])+' · '+n+' de '+M[1]+'</em>'; }
  return '<em class="plusb">Scaeli+</em>'; }
function mascotaHTML(tam){ const k=mascota(); if(!k) return ""; const n=([...ACOMPS,NINO].find(m=>m[0]===k)||[])[1]; return '<img class="masc" src="assets/acompanantes/'+k+'.png" width="'+tam+'" height="'+tam+'" alt="Tu acompañante: '+esc(n)+'">'; }
function acompCards(){ return (ninoTiene()?'<div class="tfila regalo'+(mascota()==="nino"?' en':'')+'"><span class="tvit"><img class="acimg" src="assets/acompanantes/nino.png" width="128" height="128" alt="Niño Jesús"></span><div class="ti"><b>Niño Jesús</b><small>'+esc(NINO[2])+'</small><em class="plusb">Regalo de Navidad</em><button class="buy" data-a="acompSet" data-p="nino">'+(mascota()==="nino"?"Quitar":"Elegir")+'</button></div></div>':'')+ACOMPS.map(x=>'<div class="tfila'+(mascota()===x[0]?' en':'')+'"><span class="tvit"><img class="acimg" src="assets/acompanantes/'+x[0]+'.png" width="128" height="128" alt="'+esc(x[1])+'"></span><div class="ti"><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small>'+acompEtiqueta(x[0])+'<button class="buy" data-a="acompSet" data-p="'+x[0]+'">'+((esPlus()||acompLibre(x[0]))?(mascota()===x[0]?"Quitar":"Elegir"):ic("lock")+" Probar")+'</button></div></div>').join(""); }
function pintarPersonajes(){ document.querySelectorAll("canvas[data-pj]").forEach(cv=>{ let p=pjVisible(profile); if(cv.dataset.pjp){ try{ p=JSON.parse(cv.dataset.pjp); }catch(e){} } PJ.pintar(cv,p,cv.dataset.pj,+cv.dataset.tam); }); }
/* 2.13: sin Scaeli+ no se ven el color de pelo, el de pantalón ni la ropa especial (quedan guardados: si vuelve Scaeli+, vuelven) */
function pjVisible(p){ if(!p||esPlus()) return p; const q={...p}; q.cpelo="base"; q.pant="base"; if(PJ.PLUS_ROPA.includes(String(q.prenda||"").split(":")[0])) q.prenda="base"; return q; }
if(typeof window!=="undefined") window.addEventListener("pj-mascaras",()=>{ try{ pintarPersonajes(); }catch(e){} });
const momKey={manana:"m",mediodia:"a",tarde:"ta",noche:"n"};

/* ── render ── */
const typing=()=>{const a=document.activeElement;return a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA")};
let dirty=false;
function render(){ if(typing()){dirty=true;return} renderNow(); }
function irA(v,deAtras){ if(typing()&&document.activeElement.blur) document.activeElement.blur(); view=v; sub=null; dirty=false; if(!deAtras) navTab(v); window.scrollTo(0,0); renderNow(); recordarLugar(); }
/* 2.4: la pantalla solo se vuelve a armar si cambió algo (antes se rehacía entera con cada dato que llegaba de la nube: parpadeaban
   las imágenes y se perdía fluidez). htmlApp = lo último que se pintó. */
let htmlApp=null;
function renderNow(){ if(!ready){ htmlApp=null; renderLogin(); return; }
  document.querySelectorAll(".nav button").forEach(b=>{ if(b.dataset.view===view) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  document.querySelectorAll('.nav button[data-view="yo"]').forEach(b=>{ if(view==="mas") b.setAttribute("aria-current","page"); });   /* 2.6: «Más» vive dentro de Yo */
  const R={hoy:renderHoy,rezar:renderRezar,grupo:renderGrupo,dia:renderDia,yo:renderYo,mas:renderMas}[view]||renderHoy;
  const sob=sobrio(); document.body.classList.toggle("sobrio",sob); const ny=document.querySelector('.nav button[data-view="yo"]');
  if(ny){ const t=sob?"Vos":"Yo"; if(ny.getAttribute("aria-label")!==t){ ny.setAttribute("aria-label",t); const sp=ny.querySelector("span"); if(sp) sp.textContent=t; } }
  const h=R(); if(h!==htmlApp){ htmlApp=h; $("#app").innerHTML=h; pintarPersonajes(); } if(sheet) renderSheetQuieto(); }
/* ── 2.4: navegación. El botón «atrás» del teléfono cierra la hoja abierta o vuelve a Hoy (antes salía de la app); al cerrar una
   hoja se vuelve al mismo lugar de la pantalla (antes subía al principio); y si la app se recarga, abre en la pestaña y el lugar
   donde estabas (se recuerda 30 minutos). Historial: [base] → [pestaña] → [hoja]. ── */
let navMudo=0, lugarPrevio=0;
const navEstado=()=>{ try{ return history.state||{}; }catch(e){ return {}; } };
function navTab(v){ try{ const st=navEstado(); if(st.hoja) return;
    if(v==="hoy"){ if(st.tab){ navMudo++; history.back(); } }
    else if(st.tab) history.replaceState({tab:v},""); else history.pushState({tab:v},""); }catch(e){} }
function navHojaAbre(){ try{ if(!navEstado().hoja) history.pushState({hoja:1,tab:navEstado().tab||null},""); }catch(e){} }
function navHojaCierra(){ try{ if(navEstado().hoja){ navMudo++; history.back(); } }catch(e){} }
window.addEventListener("popstate",e=>{ if(navMudo>0){ navMudo--; return; } const st=e.state||{};
  if(sheet){ if(!rosEnCurso()&&hojaAtras()){ navHojaAbre(); return; } closeSheet(true); return; }
  if(document.querySelector(".dlg,.consent")) return;
  const v=st.tab||"hoy"; if(ready&&v!==view) irA(v,true); });
try{ if("scrollRestoration" in history) history.scrollRestoration="manual"; if(history.state) history.replaceState(null,""); }catch(e){}
function recordarLugar(){ try{ sessionStorage.setItem("daily_lugar",JSON.stringify({v:view,y:sheet?lugarPrevio:Math.round(window.scrollY),t:Date.now()})); }catch(e){} }
function volverAlLugar(){ try{ const L=JSON.parse(sessionStorage.getItem("daily_lugar")||"null"); if(!L||Date.now()-L.t>30*60e3) return;
    if(["rezar","dia","yo","mas"].includes(L.v)){ view=L.v; navTab(L.v); } renderNow(); if(L.y>0) requestAnimationFrame(()=>window.scrollTo(0,L.y)); }catch(e){} }
window.addEventListener("pagehide",recordarLugar); document.addEventListener("visibilitychange",()=>{ if(document.hidden) recordarLugar(); });
function setStatus(t,bad){ statusTxt=t; const e=$("#status"); if(e){ e.textContent=t; e.style.color=bad?"var(--over)":""; } }
let deshacerFn=null;
function toast(t,deshacer){ const e=$("#toast"); deshacerFn=deshacer||null; e.innerHTML='<span>'+esc(t)+'</span>'+(deshacer?'<button class="lnk" data-a="deshacer">Deshacer</button>':''); e.hidden=false; e.classList.toggle("con-deshacer",!!deshacer); clearTimeout(toast.t); toast.t=setTimeout(()=>{ e.hidden=true; deshacerFn=null; },deshacer?8000:Math.min(9000,Math.max(2200,String(t).length*45))); }   // 2.12: los mensajes largos quedan más tiempo   // 2.4: «Deshacer» queda 8 segundos y se ve como botón
function saludo(){ const h=new Date().getHours(); return h<6?"Buenas noches":h<13?"Buen día":h<20?"Buenas tardes":"Buenas noches"; }
function cab(ey,t,der){ return '<div class="top"><div class="l"><div class="eyebrow">'+ey+'</div><h1 class="title">'+t+'</h1></div><div class="r">'+(der||'')+'</div></div>'; }
/* la racha es una vela: encendida si hoy ya la cumpliste, en riesgo si todavía no (se apaga al terminar el día), apagada si la perdiste */
// 2.2.5: la racha es una llama sola (Lorenzo: «la llama sola me gustó»); encendida, tenue en riesgo, solo el contorno en 0
const VELA_SVG='<svg class="vl" viewBox="3 2 10 13" aria-hidden="true"><path class="ol" d="M8 3c2.2 2.6 3.6 4.6 3.6 7.1A3.6 3.6 0 0 1 4.4 10.1C4.4 7.6 5.8 5.6 8 3z"/><path class="fl" d="M8 3c2.2 2.6 3.6 4.6 3.6 7.1A3.6 3.6 0 0 1 4.4 10.1C4.4 7.6 5.8 5.6 8 3z"/><path class="hu" d="M8 7.2c1 1.3 1.6 2.3 1.6 3.4a1.6 1.6 0 0 1-3.2 0c0-1.1.6-2.1 1.6-3.4z"/></svg>';
const velaHTML=(n,hoyOk,cls)=>sobrio()?'':'<span class="vela '+(n?(hoyOk?"on":"riesgo"):"off")+(cls?" "+cls:"")+'" title="'+(n?(hoyOk?"Racha de "+n:"Hoy todavía no · racha de "+n):"Sin racha")+'">'+VELA_SVG+'<b>'+n+'</b></span>';
/* 2.22 (Lorenzo: «la tienda ubicarla en otro lugar más accesible y visto»): las monedas arriba, en Hoy, abren la Tienda */
const tiendaChip=()=>sobrio()?'':'<button class="chip tchip" data-a="tienda" aria-label="Abrir la Tienda">'+monedaHTML(bolsa().monedas)+'</button>';
const rachaChip=()=>sobrio()?'':'<span class="chip vch">'+velaHTML(racha(),rezoAlgo(dayOf(hoy())))+' '+(racha()===1?"día":"días")+'</span>';
const tile=(k,icn,t,s,done,extra)=>'<button class="tile'+(done?" done":"")+(extra||"")+'" data-a="'+k+'"><div class="ic">'+(done?ic("check"):ic(icn))+'</div><b>'+t+'</b><small>'+s+'</small></button>';

/* 2.49: la Hora que toca según la hora real y el día de la Liturgia (de madrugada, hasta las 4, siguen las Completas del día anterior) */
const horaLHahora=()=>{ const h=new Date().getHours(); return h<LH_MADRUGADA?"completas":h<9?"laudes":h<12?"tercia":h<15?"sexta":h<18?"nona":h<21?"visperas":"completas"; };
/* 2.3: lo ya rezado hoy lleva el tilde en la esquina (Lorenzo: «marcá las cosas que ya se hicieron») */
function cov(k,img,t,s,done,cls,p){ return '<button class="cov'+(cls?" "+cls:"")+(done?" hecho":"")+'" data-a="'+k+'"'+(p?' data-p="'+p+'"':'')+'><img src="'+ilu(img)+'" alt="" loading="lazy"><span class="g"></span>'+(done?'<span class="covok" aria-label="Hecho hoy">'+ic("check")+'</span>':'')+'<span class="c"><b>'+t+'</b><small>'+s+'</small></span>'+'</button>'; }
/* una novena está en curso si llegan los nueve días antes de la fiesta, o si la empezaste vos («libre»): entonces el día es el que sigue al último rezado */
function novEstado(n){ const D=novDias(n), mia=novenas.find(x=>x.id===n.id)||{}, hechos=mia.dias||[];
  if(mia.libre&&hechos.length<D.d){ const h=hechos.length; const hoyYa=mia.ult===hoy(); return {...D,dia:hoyYa?h:h+1,libre:true,hoyYa,hechos}; }
  return {...D,libre:false,hoyYa:hechos.includes(D.dia),hechos}; }
const novEn=D=>D.dia>=1&&D.dia<=(D.d||9);
function novenaEnCurso(){ let mejor=null; for(const n of NOVENAS){ const D=novEstado(n); if(novEn(D)&&(!mejor||(D.libre&&!mejor.D.libre))) mejor={n,D}; } return mejor; }

/* ── los hábitos de la semana (las medallas de la 1.5.2–1.8 se reemplazaron por el nivel y los logros en la 1.8.1) ── */
const lunesDe=s=>addDays(s,-((parse(s).getDay()+6)%7));
const diaConHabito=s=>{ const hb=dayOf(s).hb||{}; return Object.values(hb).some(x=>x&&x.p>0); };
function diasHabitoSemana(lun){ let n=0; for(let i=0;i<7;i++) if(diaConHabito(addDays(lun,i))) n++; return n; }
const medallaSVG=(t,on)=>{ const C={oro:["#F5C542","#B8860B"],plata:["#D9DCE3","#8D93A0"],bronce:["#D9895B","#8C4A26"]}[t]; return '<svg class="med'+(on?"":" off")+'" viewBox="0 0 24 28" aria-hidden="true"><path d="M7 1h4l2 7H9zM13 1h4l-2 7h-4z" fill="'+(on?"#7A2233":"var(--track)")+'"/><circle cx="12" cy="17" r="9" fill="'+(on?C[0]:"var(--track)")+'" stroke="'+(on?C[1]:"var(--line2)")+'" stroke-width="2"/><path d="M12 12.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="'+(on?C[1]:"var(--line2)")+'"/></svg>'; };
/* ── 1.8.1 · Nivel, experiencia y ánimo (estilo Habitica), todo calculado de los días guardados: si destildás algo, se devuelve solo.
   Experiencia: diaria 10 · hábito 5 · Rosario 15 · Evangelio 10 · examen 10 · oración de la mañana/noche 10 · novena 10 · hora de la Liturgia 5 · santo 5 · Misa 10 · camino 10.
   Ánimo (0–100): −5 por cada caída (− en un hábito), −3 por cada diaria sin hacer al cerrar el día (hasta −15), +10 por cada día con Dios, 100 al confesarte.
   Si llega a 0, bajás un nivel (nunca menos del 1) y vuelve a 50. ── */
const XP={m:10,n:10,e:10,x:10,r:15,nov:10,s:5,misa:10,dd:10,hab:5,h:5,cam:10,pal:10,vic:5};
function xpDia(f){ const d=dayOf(f); if(!d) return 0; let p=0; ["m","n","e","x","s","nov","misa"].forEach(k=>{ if(d[k]) p+=XP[k]; }); if(d.r) p+=XP.r*Math.max(1,d.rn||1);
  p+=XP.dd*Object.values(d.dd||{}).filter(Boolean).length; p+=XP.h*Object.values(d.h||{}).filter(Boolean).length; p+=XP.cam*Object.values(d.cam||{}).filter(Boolean).length;
  Object.values(d.hb||{}).forEach(x=>{ p+=XP.hab*(x.p||0); }); p+=XP.vic*Object.values(d.vc||{}).filter(x=>x===1).length; if(d.pal&&(d.pal.q||d.pal.v)) p+=XP.pal; return p; }
/* 2.14 (Lorenzo: «mucha gente no entiende el ánimo; el sistema de niveles no está claro: buscar algo más predecible e intuitivo»):
   el NIVEL ahora es simple: subís un nivel cada 5 días con Dios (un día con Dios = un día en que rezaste algo) y nunca baja.
   Se fue el ánimo (las caídas de los hábitos se siguen anotando, pero no restan nada). El RANGO mira los últimos 30 días y puede bajar. */
const DIAS_NIVEL=5;
const TITULOS=[[1,"Peregrino","Peregrina"],[5,"Discípulo","Discípula"],[10,"Servidor","Servidora"],[20,"Testigo","Testigo"],[30,"Apóstol","Apóstol"],[50,"Santo en camino","Santa en camino"]];
function nivelDe(){ const ks=Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=hoy()); const dias=ks.filter(k=>rezoAlgo(dayOf(k))).length;
  const nivel=1+Math.floor(dias/DIAS_NIVEL), resto=dias%DIAS_NIVEL;
  const P=PJ.normal(profile||{}), T=[...TITULOS].reverse().find(t=>nivel>=t[0]), T2=TITULOS.find(t=>t[0]>nivel);
  return {dias,nivel,resto,falta:DIAS_NIVEL,titulo:P.sx==="f"?T[2]:T[1],proxTit:T2?{n:T2[0],t:P.sx==="f"?T2[2]:T2[1]}:null,sinDatos:!ks.length}; }
let nivelAntes=null;
function nivelAviso(){ const N=nivelDe(); if(nivelAntes!==null&&!sobrio()&&N.nivel>nivelAntes.nivel) toast("¡Subiste al nivel "+N.nivel+"! "+N.titulo+". Cada 5 días con Dios, un nivel más."); nivelAntes=N; return N; }
/* 2.14: en Hoy, el rango y el nivel en una línea (la medalla, sin el cuadro grande); al tocarla, «Cómo funciona» */
/* 2.17 · MI LUCHA (Lorenzo: «una sección para combatir vicios»). profile.vic = [{id,ini,n?}] y en cada día d.vc = {id: 1 resistió | -1 cayó}.
   Los días sin caer se cuentan desde la última caída (o desde que empezó la lucha); no depende del nivel de «días con Dios». Es privado: no va al grupo. */
const vicList=()=>Array.isArray((profile||{}).vic)?profile.vic:[];
const vicDef=v=>LUCHAS.find(x=>x.id===v.id)||{n:v.n||"Otra lucha",v:"Fortaleza",t:"Pará un momento, respirá y cambiá de lugar o de actividad."};
const vicNom=v=>v.n||vicDef(v).n;
const entreDias=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);
function vicStats(v){ const h=hoy(), ini=v.ini||h, ks=Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=h&&k>=ini).sort();
  const cai=ks.filter(k=>((dayOf(k).vc||{})[v.id])===-1), res=ks.filter(k=>((dayOf(k).vc||{})[v.id])===1).length, desde=cai.length?cai[cai.length-1]:ini;
  const puntos=[ini].concat(cai,[h]); let mejor=0; for(let i=1;i<puntos.length;i++) mejor=Math.max(mejor,entreDias(puntos[i-1],puntos[i]));
  return {racha:Math.max(0,entreDias(desde,h)),mejor,res,caidas:cai.length}; }
function escudoDe(r){ const E=[...ESCUDOS].reverse().find(x=>r>=x[0])||ESCUDOS[0], P=ESCUDOS.find(x=>x[0]>r); return {t:E[1],n:E[2],desde:E[0],prox:P?{d:P[0],n:P[2],t:P[1]}:null,i:ESCUDOS.indexOf(E)}; }
/* 2.49 · los escudos de PixelLab (64 × 64, en saltos enteros: 64 o 128). Sin escudo todavía: el de hierro, apagado */
/* 2.51 (Lorenzo: «sus escudos pasan a ser medallas de esa lucha (7, 30, 90… días)»): se llaman por los días; el dibujo es el mismo */
const escNom=t=>{ const e=ESCUDOS.find(x=>x[1]===t); return !e||t==="nada"?"sin medalla todavía":e[0]===1?"medalla del primer día":e[0]===365?"medalla de un año: vicio dominado":"medalla de "+e[0]+" días"; };
const diasTxt=n=>n+(n===1?" día":" días");
function escudoHTML(t,sz){ sz=sz>=96?128:64; const nada=!t||t==="nada"; return '<img class="esc px'+(nada?' apagado':'')+'" src="assets/escudos/'+(nada?"hierro":t)+'.png" width="'+sz+'" height="'+sz+'" alt="'+(nada?"Sin escudo todavía":esc(escNom(t)))+'">'; }
/* 2.49 · MI LUCHA CON PROGRESO, ESTILO HABITICA (Lorenzo, 26/12). Los rangos siguen siendo los días sin caer (hierro 1 … dominado 365) y
   además cada una de las tres misiones del día suma un tercio de día: la barra hacia el escudo que sigue se llena con los días y con
   las misiones. Si caés, la cuenta vuelve a 0, pero los escudos ganados quedan en Logros (profile.vicEsc = {lucha: índice del mejor}). */
const misLucha=v=>MISIONES_LUCHA[v.id]||MISIONES_OTRA;
function vicProg(v){ const S=vicStats(v), h=hoy(), ini=v.ini||h, ks=Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=h&&k>=ini).sort();
  const cai=ks.filter(k=>((dayOf(k).vc||{})[v.id])===-1), desde=cai.length?cai[cai.length-1]:ini;
  let m=0; ks.forEach(k=>{ if(cai.length?k>desde:k>=desde){ const x=((dayOf(k).vm||{})[v.id]); if(Array.isArray(x)) m+=x.filter(Boolean).length; } });
  const xp=S.racha+m/3, E=escudoDe(xp), mejorI=Math.max(escudoDe(S.mejor).i,E.i,+(((profile||{}).vicEsc||{})[v.id])||0);
  return {S,xp,m,E,mejorI}; }
function luchaHoyHTML(){ const L=vicList();
  if(!L.length) return '<button class="card luchac" data-a="lucha">'+escudoHTML("nada",64)+'<span class="n"><span class="eyebrow">Mi lucha</span><b>Combatí un vicio, un día a la vez</b><span class="bar v5lbar" aria-hidden="true"><i data-k="hoy" data-a="0" style="width:0%"></i></span><small>Elegí qué querés dejar y ganá tu primera medalla</small></span>'+ic("right")+'</button>';
  const P=L.map(vicProg).sort((a,b)=>b.xp-a.xp)[0], E=P.E, mejor=P.S.racha, vc=dayOf(hoy()).vc||{}, pend=L.filter(v=>!vc[v.id]).length;
  /* en Hoy no se nombra ningún vicio: cualquiera mira por encima del hombro */
  const pct=E.prox?Math.max(0,Math.min(100,Math.round((P.xp-E.desde)/(E.prox.d-E.desde)*100))):100;
  return '<button class="card luchac" data-a="lucha">'+escudoHTML(E.t,64)+'<span class="n"><span class="eyebrow">Mi lucha</span><b>'+mejor+' '+(mejor===1?'día':'días')+' sin caer</b><span class="bar v5lbar" aria-hidden="true"><i data-k="hoy" data-a="'+pct+'" style="width:'+pct+'%"></i></span><small>'+(E.prox?'Próxima medalla: '+diasTxt(E.prox.d)+' · '+Math.floor(P.xp)+' de '+E.prox.d:'vicio dominado')+(pend?' · contá cómo te fue hoy':'')+'</small></span>'+ic("right")+'</button>'; }
function vicCard(v){ const P=vicProg(v), S=P.S, E=P.E, x=(dayOf(hoy()).vc||{})[v.id], D=vicDef(v), id=esc(v.id), vm=((dayOf(hoy()).vm||{})[v.id])||[];
  const pct=E.prox?Math.max(0,Math.min(100,Math.round((P.xp-E.desde)/(E.prox.d-E.desde)*100))):100, de=E.t==="nada"?"sin escudo":E.n;
  return '<div class="card pad vic v5vic" data-v="'+id+'"><div class="vh"><span class="n"><b>'+esc(vicNom(v))+'</b><small>Te fortalece: '+esc(D.v)+'</small></span><button class="iconbtn ghost" data-a="vicQuitar" data-p="'+id+'" aria-label="Dejar de contar esta lucha">'+ic("x")+'</button></div>'+
   '<div class="v5rango">'+escudoHTML(E.t,128)+'<div class="v5rt"><span class="v5par">'+(E.prox?(E.t==="nada"?'Tu primera medalla':'Medalla de '+diasTxt(E.desde))+' <span aria-hidden="true">→</span> '+diasTxt(E.prox.d):'Vicio dominado')+'</span>'+
     '<b class="v5cuenta">'+(E.prox?Math.floor(P.xp)+' de '+E.prox.d+(E.prox.d===1?' día':' días'):S.racha+' días sin caer')+'</b>'+
     '<span class="bar v5lbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="Hacia el '+(E.prox?esc(escNom(E.prox.t)):"máximo")+'"><i data-k="'+id+'" data-a="'+pct+'" style="width:'+pct+'%"></i></span>'+
     '<small class="v5sin">'+S.racha+' '+(S.racha===1?'día':'días')+' sin caer'+(P.m?' · '+P.m+(P.m===1?' misión':' misiones'):'')+'</small></div></div>'+
   (E.prox?'<div class="eyebrow v5me">Misiones de hoy para subir</div><div class="v5mis">'+misLucha(v).map((t,i)=>{ const ok=!!vm[i]; return '<button class="ds-habito v5m'+(ok?' on':'')+'" data-a="vicMis" data-p="'+id+'|'+i+'" aria-pressed="'+ok+'"><span class="ds-txt"><b>'+esc(t)+'</b><small>'+(ok?'Cumplida · suma un tercio de día':'Suma un tercio de día')+'</small></span><span class="ds-tilde"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>'; }).join("")+'</div>':'')+
   '<div class="vbtn"><button class="primary'+(x===1?' ink on':'')+'" data-a="vicResisti" data-p="'+id+'" aria-pressed="'+(x===1)+'">'+(x===1?ic("check")+' Hoy resistí':'Hoy resistí')+'</button><button class="ghost'+(x===-1?' on':'')+'" data-a="vicCai" data-p="'+id+'" aria-pressed="'+(x===-1)+'">Caí</button></div>'+
   '<button class="lnk vsos" data-a="vicSos" data-p="'+id+'">'+ic("heart")+' Tengo una tentación ahora</button>'+
   (x===-1?'<div class="ds-dialogo v5caida"><span class="ds-retrato" data-retrato="64"></span><p><b>Tu compañero</b>Volviste, y eso es lo que importa: hoy empieza de nuevo. Las medallas que ganaste siguen siendo tuyas.</p></div><p class="hint vmerc">'+esc(SOS.caida)+' <button class="lnk" data-a="confesion">Ver la confesión</button></p>':'')+
   '<div class="eyebrow v5me">Medallas de esta lucha</div><div class="v5logros">'+ESCUDOS.slice(1).map((e,i)=>{ const g=i+1<=P.mejorI; return '<span class="v5logro'+(g?' on':'')+'"><img class="px" src="assets/escudos/'+e[1]+'.png" width="64" height="64" alt="'+esc(escNom(e[1]))+(g?'':' (todavía no)')+'"><small>'+(e[0]===1?'1.er día':diasTxt(e[0]))+' · +'+medPts(i+1)+'</small></span>'; }).join("")+'</div>'+
   '<small class="hint vmej">Mejor racha: '+S.mejor+' · Días que resististe: '+S.res+'</small></div>'; }
/* subir de escudo: el festejo grande, una vez por escudo. La primera vez que se abre (quien ya venía luchando) se anota sin festejo */
let vicRevisando=false;
function vicRevisar(){ if(vicRevisando||!profile) return; const L=vicList(); if(!L.length) return; const M={...((profile.vicEsc)||{})}; let cambio=false, sube=null;
  L.forEach(v=>{ const P=vicProg(v), ant=M[v.id]; if(ant===undefined){ M[v.id]=P.mejorI; cambio=true; return; } if(P.E.i>ant){ M[v.id]=P.E.i; cambio=true; if(!sube||P.E.i>sube.E.i) sube=P; } });
  if(!cambio) return; vicRevisando=true; const pr={...profile,vicEsc:M}; profile=pr;
  Promise.resolve(backend.setDoc("daily_settings/profile",pr)).catch(()=>{}).finally(()=>{ vicRevisando=false; });
  if(sube){ const t=sube.E.t, d=sube.E.desde; setTimeout(()=>{ try{ festejoGrande({img:"assets/escudos/"+t+".png",titulo:t==="dominado"?"¡Vicio dominado!":d===1?"¡Tu primera medalla!":"¡Medalla de "+d+" días!",texto:(t==="dominado"?"Un año entero de lucha. Que Dios te siga sosteniendo.":(d===1?"Tu primer día de lucha.":d+" días de lucha.")+" Suma +"+medPts(sube.E.i)+" puntos a tu rango. Seguí, que no estás solo.")}); }catch(e){} },350); } }
function shLucha(){ const L=vicList(), libres=LUCHAS.filter(x=>!L.some(v=>v.id===x.id));
  return shTop("Mi lucha","Vicios y tentaciones: un día a la vez")+'<div class="scroll">'+
   (L.length?'':'<div class="card pad"><p class="texto" style="margin:0">Todos tenemos algo que nos cuesta. Elegí lo que querés combatir y contá los días: cada día sin caer te acerca a la próxima medalla. Si caés, no se acaba: te levantás y seguís.</p></div>')+
   L.map(vicCard).join("")+
   (L.length>=1&&!esPlus()?'<button class="card pad plusrow" data-a="vicAdd" data-p="mas"><span class="n"><b>Sumar otra lucha</b><small>Con Scaeli+ combatís todas las que quieras</small></span>'+ic("lock")+'</button>':'')+
   (L.length>=1&&!esPlus()?'':'<div class="card pad"><div class="eyebrow">'+(L.length?'Sumar otra lucha':'Elegí contra qué luchar')+'</div><div class="vchips">'+libres.map(x=>'<button data-a="vicAdd" data-p="'+x.id+'">'+esc(x.n)+'</button>').join("")+'</div>'+
   '<div class="vprop"><input id="vicPropio" type="text" maxlength="40" placeholder="Otra cosa que te cueste" aria-label="Otra lucha"><button class="ghost" data-a="vicPropio">Agregar</button></div></div>')+
   '<p class="hint">Esto es solo tuyo: no se comparte con tu grupo. Las medallas: el primer día, 7, 30, 90, 180 y 365 días (vicio dominado), y cada una suma a tu rango (+10, +50, +150, +400, +800 y +1.500). Cada misión cumplida suma un tercio de día. Si caés, la cuenta vuelve a 0 pero las medallas quedan; caer no te resta puntos. Los protectores de rango no se usan en Mi lucha.</p></div>'; }
function shVicSos(){ const v=vicList().find(x=>x.id===sheet.p)||{id:"",ini:hoy()}, D=vicDef(v);
  return shTop("Tengo una tentación","Vos podés, y no estás solo")+'<div class="scroll">'+
   '<div class="card pad vsosc"><div class="eyebrow">Rezá esto</div><p class="texto" style="margin:6px 0 0;font-style:italic">'+esc(SOS.oracion)+'</p></div>'+
   '<div class="card pad"><div class="eyebrow">Ahora mismo</div><ol class="vpasos">'+SOS.pasos.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ol>'+(v.id?'<p class="hint" style="margin:10px 0 0"><b>Para '+esc(vicNom(v).toLowerCase())+':</b> '+esc(D.t)+'</p>':'')+'</div>'+
   '<div class="card pad"><div class="eyebrow">La Palabra</div>'+SOS.citas.map(c=>'<p class="texto chico" style="margin:6px 0 0">'+esc(c)+'</p>').join("")+'</div>'+
   (v.id?'<button class="primary" data-a="vicResisti" data-p="'+esc(v.id)+'">Resistí: anotarlo hoy</button>':'')+
   '<button class="ghost" data-a="lucha" style="margin-top:8px">Volver a Mi lucha</button></div>'; }
async function vicGuardar(L){ const pr={...(profile||{}),vic:L}; profile=pr; await backend.setDoc("daily_settings/profile",pr); }
async function vicDia(id,val){ const d=dayOf(hoy()), vc={...(d.vc||{})}; if(val===0) delete vc[id]; else vc[id]=val; return setDay(hoy(),{vc,t:Date.now()}); }
/* 2.18 · ESTILO HABITICA (Lorenzo: «copiar la idea, incluso con una tienda»). Corazones y monedas se calculan de los días guardados
   (si destildás algo, se corrige solo). Lo que se compra queda en profile: gasto (monedas gastadas), poc (velas y aguas) y prem (premios propios).
   Corazones: 5. Cada caída (el «−» de un hábito o «Caí» en Mi lucha) saca uno; cada día con Dios devuelve uno; confesarte los devuelve todos.
   Con 0 corazones ese día no sumás monedas (no perdés nivel ni nada) y al día siguiente volvés con 3. Monedas: 1 por cada punto de experiencia. */
const VIDA_MAX=5, VIDA_MISE=3;
const caidasDia=d=>{ let n=0; Object.values((d&&d.hb)||{}).forEach(x=>{ n+=(x&&x.m)||0; }); Object.values((d&&d.vc)||{}).forEach(x=>{ if(x===-1) n++; }); return n; };
const habTope=()=>{ if(esPlus()||(rutina.habitos||[]).length<3) return false; openSheet({view:"plus",desde:"habitos"}); return true; };
const premList=()=>Array.isArray((profile||{}).prem)?profile.prem:[];
const gastoDe=()=>Math.max(0,+((profile||{}).gasto)||0);
function vidaDe(){ const ks=Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=hoy()).sort(), H=hoy();
  if(!ks.length) return {c:VIDA_MAX,ganadas:0,cero:false,max:VIDA_MAX,caidasHoy:0};
  const poc=Array.isArray((profile||{}).poc)?profile.poc:[]; let c=VIDA_MAX, ganadas=0, cero=false, caidasHoy=0, f=ks[0];
  while(f<=H){ const d=dayOf(f), k=caidasDia(d);
    if(cero){ c=VIDA_MISE; cero=false; }
    if(rezoAlgo(d)) c=Math.min(VIDA_MAX,c+1);
    c=Math.max(0,c-k);
    if(d.cj) c=VIDA_MAX;
    poc.forEach(p=>{ if(p.f===f) c=Math.min(VIDA_MAX,c+(p.n||1)); });
    if(c===0) cero=true; else ganadas+=xpDia(f);
    if(f===H) caidasHoy=k;
    f=addDays(f,1); }
  return {c,ganadas,cero,max:VIDA_MAX,caidasHoy}; }
function bolsa(){ const V=vidaDe(), x=esPlus()?2:1; return {...V,ganadas:V.ganadas*x,doble:x===2,monedas:Math.max(0,V.ganadas*x-gastoDe())}; }
const TIENDA_POC=[["vela","Vela votiva","Te devuelve 1 corazón",15,1],["agua","Agua bendita","Te devuelve todos los corazones",50,99]];
const TIENDA_ROS={madera:120,nacar:120,plata:200,cristal:200,coral:250,jade:250,lapis:250,rubi:300,oro:500,ebano:400,amatista:400};
/* 2.22: los fondos que se desbloquean con nivel o logros también se pueden comprar con monedas */
const TIENDA_FON={horas:150,luminosos:150,misa:150,evangelio:150,gozosos:200,dolorosos:200,gloriosos:250,santo:300,oraciones:400};
const PREM_IDEAS=[["Un helado",40],["Un rato de serie",60],["Un postre",50],["Un videojuego",120],["Salir con amigos",150]];
const TIENDA_AC={oro:120,mariano:120,rubi:200,plata:200,lila:250,purpura:300,esmeralda:300,rosa:300};
const monedaHTML=n=>'<span class="moneda"><i aria-hidden="true"></i>'+n+'</span>';
const vidasHTML=(c,m)=>'<span class="vidas" role="img" aria-label="'+c+' de '+m+' corazones">'+Array.from({length:m},(_,i)=>'<span class="'+(i<c?'on':'')+'">'+ic("heart")+'</span>').join("")+'</span>';
function vidaHoyHTML(){ if(sobrio()) return ''; const B=bolsa();
  return '<button class="card vidac" data-a="tienda">'+vidasHTML(B.c,B.max)+'<span class="n"><b>'+monedaHTML(B.monedas)+'</b><small>'+(B.cero?'Sin corazones: hoy no sumás monedas':'Tienda: premios, corazones y colores')+'</small></span>'+ic("right")+'</button>'; }
function vidaToast(){ const B=bolsa(); return B.cero?" · sin corazones: hoy no sumás monedas":" · te quedan "+B.c+(B.c===1?" corazón":" corazones"); }
function tItem(t,n,sub,precio,a,p,ok,txt){ return '<div class="titem"><span class="n"><b>'+esc(n)+'</b><small>'+esc(sub)+'</small></span>'+(txt?'<span class="ttuyo">'+txt+'</span>':'<button class="buy'+(ok?'':' no')+'" data-a="'+a+'" data-p="'+p+'"'+(ok?'':' aria-disabled="true"')+'>'+monedaHTML(precio)+'</button>')+'</div>'; }
function tCard(k,B){ const [t,id]=k.split(":"), pr=(t==="ros"?TIENDA_ROS:TIENDA_AC)[id], si=tengo(k), pl=soloPlus(k), ac=t==="ac"?ACENTOS.find(y=>y[0]===id):null, lk=pl&&!esPlus(), ok=B.monedas>=pr||lk;
  const vista=t==="ros"?'<span class="rmues grande r-'+id+'" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>':'<span class="mues grande" style="background:'+ac[2]+'" aria-hidden="true"></span>';
  return '<div class="tcard'+(pl?' plus':'')+'">'+vista+'<b>'+esc(premioNom(k))+'</b><small>'+(t==="ros"?"Para rezar el Rosario":"Color de toda la app")+(pl?' · <em class="plusb">Scaeli+</em>':'')+'</small>'+
   (si?'<span class="ttuyo">'+(lk?"Tuyo · con Scaeli+":"Tuyo")+'</span>':'<button class="buy'+(ok?'':' no')+'" data-a="tiendaComprar" data-p="'+k+'"'+(ok?'':' aria-disabled="true"')+'>'+(lk?ic("lock")+' ':'')+monedaHTML(pr)+'</button>')+'</div>'; }
function ropaCards(){ const P=PJ.normal(profile||{}), L=(PJ.PRENDAS[P.sx]||[]).filter(x=>PJ.PLUS_ROPA.includes(x[0]));
  return L.map(x=>'<div class="tcard plus"><canvas class="pj" data-pj="south" data-tam="104" width="128" height="128" data-pjp="'+esc(JSON.stringify({...(profile||{}),prenda:x[0]}))+'" aria-label="'+esc(x[1])+'"></canvas><b>'+esc(x[1].replace(/ \(Scaeli\+\)/,""))+'</b><small>Ropa · <em class="plusb">Scaeli+</em></small><button class="buy" data-a="pjSet" data-p="prenda|'+x[0]+'">'+(esPlus()?"Usar":ic("lock")+" Probar")+'</button></div>').join(""); }
const TIENDA_TABS=[["pj","Personaje","user"],["fon","Fondos","image"],["rez","Rezar","rosary"],["vida","Corazones","heart"],["prem","Premios","star"]];
function fonCard(F,B){ const pl=F[2]&&F[2][0]==="plus", libre=fondoLibre(F,nivelDe(),logros()), pr=TIENDA_FON[F[0]], ok=B.monedas>=pr, usando=fondoActual()===F[0];
  const img='<span class="tvit fon"><img src="'+ilu(F[0])+'" alt="" loading="lazy"></span>';
  const btn=libre?'<button class="buy'+(usando?' on':'')+'" data-a="fondoSet" data-p="'+F[0]+'">'+(usando?"En uso":"Usar")+'</button>':pl?'<button class="buy" data-a="fondoSet" data-p="'+F[0]+'">'+ic("lock")+' Conocer</button>':'<button class="buy'+(ok?'':' no')+'" data-a="tiendaComprar" data-p="fon:'+F[0]+'"'+(ok?'':' aria-disabled="true"')+'>'+monedaHTML(pr)+'</button>';
  return '<div class="tcard'+(pl?' plus':'')+'">'+img+'<b>'+esc(F[1])+'</b><small>'+(pl?'Fondo · <em class="plusb">Scaeli+</em>':libre?'Fondo':'Fondo · o '+esc(F[2][2]))+'</small>'+btn+'</div>'; }
function shTienda(){ const B=bolsa(), P=premList(), lleno=B.c>=B.max&&!B.cero, tab=(sheet&&sheet.tab)||"pj";
  /* 2.29 (Lorenzo: «organizaría la tienda de una mejor manera»): cada pestaña en secciones con título y una línea, sin tarjetas dentro de tarjetas */
  const grid=h=>'<div class="tgrid">'+h+'</div>', sec=(t,s,h,cls)=>'<section class="tsec'+(cls?" "+cls:"")+'"><div class="tsech"><h4>'+t+'</h4>'+(s?'<p>'+s+'</p>':'')+'</div>'+h+'</section>',
    plusNota=esPlus()?'':'<button class="tplus" data-a="plus"><span class="n"><b>Con Scaeli+</b><small>Usás la ropa y los acompañantes, y ganás el doble de monedas</small></span>'+ic("right")+'</button>';
  let cuerpo="";
  if(tab==="pj") cuerpo=plusNota+sec("Ropa","Para tu personaje",grid(ropaCards()),"plusx")+sec("Acompañantes","Caminan con vos, al lado de tu personaje",'<div class="tfilas">'+acompCards()+'</div>',"plusx");
  else if(tab==="fon"){ const Fs=FONDOS.filter(F=>F[2]); cuerpo=sec("Fondos","Se desbloquean con tus días con Dios y tus logros, o los comprás con monedas",grid(Fs.filter(F=>F[2][0]!=="plus").map(F=>fonCard(F,B)).join("")))+sec("Especiales","Con Scaeli+",grid(Fs.filter(F=>F[2][0]==="plus").map(F=>fonCard(F,B)).join(""))); }
  else if(tab==="rez") cuerpo=sec("Rosarios","Las cuentas con que rezás el Rosario en la app",grid(Object.keys(TIENDA_ROS).map(id=>tCard("ros:"+id,B)).join("")))+sec("Colores de la app","El detalle de color de botones y marcas",grid(Object.keys(TIENDA_AC).map(id=>tCard("ac:"+id,B)).join("")));
  else if(tab==="vida") cuerpo=sec("Corazones","Para recuperarte después de una caída",'<div class="card pad tlista">'+TIENDA_POC.map(x=>tItem("poc",x[1],x[2],x[3],"tiendaComprar","poc:"+x[0],B.monedas>=x[3]&&!lleno,"")).join("")+'</div>');
  else cuerpo='<section class="tsec"><div class="tsech"><h4>Mis premios</h4><p>Vos elegís el premio y cuánto cuesta</p></div><div class="card pad tlista">'+
   (P.length?P.map(x=>'<div class="titem"><span class="n"><b>'+esc(x.t)+'</b></span><button class="buy'+(B.monedas>=x.c?'':' no')+'" data-a="tiendaComprar" data-p="prem:'+x.id+'"'+(B.monedas>=x.c?'':' aria-disabled="true"')+'>'+monedaHTML(x.c)+'</button><button class="tx" data-a="premQuitar" data-p="'+x.id+'" aria-label="Quitar «'+esc(x.t)+'»">'+ic("x")+'</button></div>').join(""):'<p class="hint" style="margin:6px 0 10px">Ponete un premio por cada cosa difícil. Vos elegís cuánto cuesta, y lo canjeás con tus monedas.</p>')+
   '<div class="vprop"><input id="premT" type="text" maxlength="40" placeholder="Un premio para vos" aria-label="Premio"><input id="premC" type="number" inputmode="numeric" min="5" max="5000" value="30" aria-label="Precio en monedas" style="max-width:76px"><button class="ghost" data-a="premAdd">Agregar</button></div>'+
   '<div class="eyebrow" style="margin-top:14px">Ideas</div><div class="chips">'+PREM_IDEAS.map((x,n)=>'<button data-a="premIdea" data-p="'+n+'">'+esc(x[0])+' · '+x[1]+'</button>').join("")+'</div></div></section>';
  return shTop("Tienda","Lo que ganás, lo gastás en lo que te hace bien")+'<div class="scroll tienda">'+
   '<div class="card pad tbolsa"><div class="tmon">'+monedaHTML(B.monedas)+'<small>monedas'+(B.doble?' · el doble con Scaeli+':'')+'</small></div><div class="tvid">'+vidasHTML(B.c,B.max)+'<small>'+B.c+' de '+B.max+' corazones</small></div></div>'+
   (B.cero?'<div class="card pad"><p class="texto chico" style="margin:0"><b>Te quedaste sin corazones.</b> Hoy no sumás monedas, pero no perdés nada más. Podés confesarte, comprar una vela o agua bendita, o esperar a mañana: volvés con '+VIDA_MISE+'.</p></div>':'')+
   '<div class="ttabs" role="tablist">'+TIENDA_TABS.map(x=>'<button role="tab" data-a="tiendaTab" data-p="'+x[0]+'" aria-selected="'+(tab===x[0])+'">'+ic(x[2])+'<span>'+x[1]+'</span></button>').join("")+'</div>'+cuerpo+
   '<p class="hint">Ganás 1 moneda por cada punto de experiencia: rezar, tus hábitos, resistir en Mi lucha. Cada caída te saca un corazón; cada día con Dios te devuelve uno.</p></div>'; }
async function perfilSet(patch){ const pr={...(profile||{}),...patch}; profile=pr; await backend.setDoc("daily_settings/profile",pr); }
/* 2.17 (Lorenzo: «más evidente y claro el crecimiento del personaje con las tareas»): cinco puntitos que se llenan con los días con Dios,
   marco del color del título alrededor del personaje, la cifra del nivel pegada a él y qué desbloquea el próximo nivel */
const tierDe=n=>TITULOS.filter(t=>n>=t[0]).length;
function proxDesbloqueo(n){ const L=FONDOS.filter(F=>F[2]&&F[2][0]==="nivel"&&F[2][1]>n).sort((a,b)=>a[2][1]-b[2][1]); return L[0]?{n:L[0][2][1],f:L[0][1]}:null; }
const nivelChip=()=>sobrio()?'':'<span class="nvchip" aria-label="Nivel '+nivelDe().nivel+'">'+nivelDe().nivel+'</span>';
function progresoHTML(){ const P=rangoPts(), rg=rangoDe(P.pts), hoyOk=rezoAlgo(dayOf(hoy())), falta=rg.sig!=null?rg.sig-P.pts:0, pct=rg.sig!=null?Math.round((P.pts-rg.piso)/(rg.sig-rg.piso)*100):100;
  /* 2.23 (Lorenzo: «sigue confuso lo de tu camino»): Hoy muestra una sola cosa, el rango, con la barra hacia el siguiente */
  return '<button class="card progc" data-a="comoFunciona" aria-label="Tu rango: cómo se sube">'+insignia(rg,52)+
   '<span class="n"><small class="eb">Tu rango</small><b>'+esc(rg.n)+'</b><span class="bar" aria-hidden="true"><i style="width:'+Math.max(4,pct)+'%"></i></span><small class="pz">'+(rg.sig!=null?'Te '+(falta===1?'falta 1 punto':'faltan '+falta+' puntos')+' para '+esc(rg.sigN):'Llegaste al rango más alto')+' · '+(hoyOk?'hoy ya sumaste':'rezar hoy suma 10')+'</small></span>'+ic("right")+'</button>'; }
function nivelHTML(cls){ const N=nivelDe(), f=N.resto/N.falta, C=2*Math.PI*26;
  return '<div class="nivel '+(cls||"")+'"><span class="nv"><svg viewBox="0 0 60 60" aria-hidden="true"><circle class="t" cx="30" cy="30" r="26"/><circle class="p" cx="30" cy="30" r="26" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-f)).toFixed(1)+'"/></svg><b>'+N.nivel+'</b></span>'+
   '<span class="nx"><b class="nt">'+esc(N.titulo)+' · nivel '+N.nivel+'</b><small>'+N.resto+' de '+N.falta+' días con Dios para el nivel '+(N.nivel+1)+'</small><span class="bar"><i style="width:'+Math.round(f*100)+'%"></i></span></span></div>'; }
/* «Cómo funciona»: la racha, el nivel y el rango, explicados con los números de cada uno */
function shComoFunciona(){ const N=nivelDe(), P=rangoPts(), rg=rangoDe(P.pts), rac=racha();
  return shTop("Tu rango","Cómo se sube, en simple")+'<div class="scroll">'+
   '<div class="card pad cfun"><div class="cfh">'+insignia(rg,64)+'<div><div class="eyebrow">Hoy sos '+esc(rg.n)+'</div><small class="muted">'+P.pts+' puntos en los últimos 30 días</small></div></div>'+
   '<p class="texto chico" style="margin:10px 0 6px"><b>Rezar suma puntos.</b> Un día con Dios es un día en que rezaste algo en Scaeli (el Evangelio, el Rosario, una oración, el examen, una hora de la Liturgia…). Se cuentan los últimos 30 días: si aflojás, baja; si volvés, sube.</p>'+
   '<div class="rgdes"><span><b>'+P.dias+' × 10</b><small>cada día con Dios</small></span><span><b>'+P.rmax+' × 5</b><small>tu racha más larga del mes</small></span><span><b>'+P.ros+' × 3</b><small>cada Rosario (hasta 30)</small></span>'+(P.extra?'<span><b>+'+P.extra+'</b><small>racha de más de 30 días</small></span>':'')+'</div>'+
   '<p class="hint" style="margin:10px 0 0">'+(rg.sig!=null?'Te '+(rg.sig-P.pts===1?'falta 1 punto':'faltan '+(rg.sig-P.pts)+' puntos')+' para <b>'+esc(rg.sigN)+'</b>: un día más con Dios son 10.':'Llegaste al rango más alto. Ahora, a sostenerlo.')+' Son ocho rangos, de Hierro a Glorioso, cada uno con tres pasos (los puntitos de la medalla).</p></div>'+
   '<div class="card pad cfun"><div class="cfh">'+velaHTML(rac,rezoAlgo(dayOf(hoy())))+'<div><div class="eyebrow">La racha · '+rac+' '+(rac===1?'día':'días')+' seguidos</div></div></div><p class="texto chico" style="margin:6px 0 0">Los días con Dios seguidos, sin cortar. Si un día no rezás nada, vuelve a empezar.</p></div>'+
   (sobrio()?'':'<div class="card pad cfun"><div class="cfh">'+vidasHTML(bolsa().c,VIDA_MAX)+'</div><p class="texto chico" style="margin:8px 0 0"><b>Corazones y monedas.</b> Tenés 5 corazones. Cada caída que anotás (el «−» de un hábito o «Caí» en Mi lucha) te saca uno, y cada día con Dios te devuelve uno; confesarte los devuelve todos. Si llegás a cero, ese día no sumás monedas, y mañana volvés con 3. Las monedas se ganan con todo lo que hacés y se gastan en la <b>Tienda</b>.</p></div>')+
   '<div class="card pad cfun"><p class="texto chico" style="margin:0"><b>Y los fondos y la ropa nuevos</b> se abren con los días con Dios que juntás en total (llevás '+N.dias+'): cada 5 se desbloquea algo, y eso nunca se pierde.</p></div>'+
   '</div>'+fullPie(null,"cerrar","Listo",1); }
/* los fondos del personaje: ilustraciones de la app que se desbloquean con el nivel y los logros */
const FONDOS=[["manana","Mañana",null],["mediodia","La parroquia",null],["tarde","Atardecer",null],["noche","Capilla de noche",null],
  ["horas","El claustro",["nivel",3,"Nivel 3"]],["luminosos","El Jordán",["logro","r7","7 días seguidos"]],["gloriosos","La Resurrección",["nivel",5,"Nivel 5"]],["gozosos","Belén",["logro","ros30","30 Rosarios"]],
  ["evangelio","La Palabra",["logro","ev10","10 Evangelios"]],["dolorosos","El Huerto",["logro","nov1","Una novena completa"]],["santo","Los santos",["nivel",10,"Nivel 10"]],["misa","El altar",["logro","conf1","Una confesión"]],["oraciones","Manos en oración",["nivel",20,"Nivel 20"]],
  /* 2.7: fondos especiales de Scaeli+ (Gemini Pro; originales en herramientas/gemini/fondos_plus/) */
  ["plus_pesebre","El pesebre",["plus",0,"Scaeli+"]],["plus_catedral","La catedral",["plus",0,"Scaeli+"]],["plus_escalera","La escalera al cielo",["plus",0,"Scaeli+"]],["plus_galilea","Noche en Galilea",["plus",0,"Scaeli+"]],["plus_monte","La cruz del monte",["plus",0,"Scaeli+"]],
  /* 2.34: catorce fondos nuevos (PixelLab Pro, con «Noche en Galilea» como imagen de estilo; recortados de 344×192 a 320×184) */
  ["fon_lujan","Basílica de Luján",["nivel",4,"Nivel 4"]],["fon_quebrada","Capilla de la Quebrada",["nivel",7,"Nivel 7"]],["fon_pampa","La pampa",["nivel",12,"Nivel 12"]],["fon_misiones","Misiones jesuíticas",["nivel",15,"Nivel 15"]],
  ["fon_jardin","El claustro con fuente",["nivel",25,"Nivel 25"]],["fon_emaus","Camino de Emaús",["nivel",30,"Nivel 30"]],["fon_fatima","Fátima",["nivel",40,"Nivel 40"]],
  ["fon_tabor","El Tabor",["plus",0,"Scaeli+"]],["fon_roma","Plaza San Pedro",["plus",0,"Scaeli+"]],["fon_asis","Asís",["plus",0,"Scaeli+"]],["fon_lago","El lago de Galilea",["plus",0,"Scaeli+"]],
  ["fon_desierto","Noche en el desierto",["plus",0,"Scaeli+"]],["fon_nieve","Capilla en la nieve",["plus",0,"Scaeli+"]],["fon_catacumbas","Las catacumbas",["plus",0,"Scaeli+"]]];
function fondoLibre(F,N,L){ if(!F[2]) return true; if(tengo("fon:"+F[0])) return true; const [t,v]=F[2]; return t==="plus"?esPlus():t==="nivel"?N.nivel>=v:!!(L.find(x=>x.k===v)||{}).ok; }
function fondoActual(){ let k=(profile||{}).fondo; if(k==="plus_adviento") k="plus_pesebre";   /* 2.14: la corona como fondo se cambió por el pesebre */ const N=nivelDe(), L=logros(); const F=FONDOS.find(x=>x[0]===k); return F&&fondoLibre(F,N,L)?F[0]:null; }
function shFondo(){ return shTop("Fondo","Se desbloquean con tu nivel y tus logros. El elegido va también al inicio de Hoy.")+'<div class="scroll">'+fondosHTML()+'</div>'; }
function fondosHTML(){ const N=nivelDe(), L=logros(), act=fondoActual()||"";
  const uno=F=>{ const ok=fondoLibre(F,N,L), pl=F[2]&&F[2][0]==="plus"; return '<button class="fondo'+(F[0]===act?" on":"")+(ok?"":" lock")+(pl?" plus":"")+'" data-a="fondoSet" data-p="'+F[0]+'"'+(ok||pl?'':' aria-disabled="true"')+'><img src="'+ilu(F[0])+'" alt="" loading="lazy">'+(ok?'':'<span class="lk">'+ic("lock")+'</span>')+'<b>'+esc(F[1])+'</b><small>'+(pl?"Scaeli+":ok?(F[2]?"Desbloqueado":"De siempre"):esc(F[2][2]))+'</small></button>'; };
  const esP=F=>F[2]&&F[2][0]==="plus";
  return '<div class="fondos">'+FONDOS.filter(F=>!esP(F)).map(uno).join("")+'</div><div class="eyebrow fondos-sub">Especiales de Scaeli+</div><div class="fondos">'+FONDOS.filter(esP).map(uno).join("")+'</div>'; }
/* los logros: se ganan una sola vez, se calculan de lo guardado */
const LOGROS=[["ros1","Primer Rosario","Rezaste tu primer Rosario","rosary",D=>D.ros>=1],["ros30","30 Rosarios","Treinta coronas para María","rosary",D=>D.ros>=30],["ev10","10 Evangelios","Diez días con la Palabra","book",D=>D.ev>=10],["ev100","100 Evangelios","Cien días con la Palabra","book",D=>D.ev>=100],
  ["r7","7 días seguidos","Una semana con Dios sin cortar","candle",D=>D.rmax>=7],["r30","30 días seguidos","Un mes entero con Dios","candle",D=>D.rmax>=30],["r100","100 días seguidos","Cien velas encendidas","candle",D=>D.rmax>=100],
  ["nov1","Primera novena","Nueve días con un santo","star",D=>D.nov>=1],["ex10","10 exámenes","Mirarte con verdad, diez noches","check",D=>D.ex>=10],["or10","10 oraciones","Diez veces con tus palabras","pen",D=>D.or>=10],
  ["hab100","100 hábitos","Cien pequeños sí","plus",D=>D.hab>=100],["conf1","Confesión","Volviste a casa","cross",D=>D.conf>=1],["lib1","Un libro entero","Llegaste al final de un clásico","book",D=>D.lib>=1],["n5","Nivel 5","Discípulo","user",D=>D.nivel>=5],["n10","Nivel 10","Servidor","user",D=>D.nivel>=10]];
function logrosDatos(){ const D={ros:0,ev:0,ex:0,or:0,hab:0,conf:0,rmax:0,nov:0,lib:0}; let r=0; Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort().forEach(k=>{ const d=days[k]; if(d.r) D.ros+=Math.max(1,d.rn||1); if(d.e) D.ev++; if(d.x) D.ex++; if(d.cj) D.conf++; const o=d.or||{}; if(o.m) D.or++; if(o.n) D.or++; Object.values(d.hb||{}).forEach(x=>{ D.hab+=x.p||0; }); });
  { let s2=addDays(hoy(),-400); while(s2<=hoy()){ if(rezoAlgo(dayOf(s2))){ r++; D.rmax=Math.max(D.rmax,r); } else r=0; s2=addDays(s2,1); } }
  novenas.forEach(x=>{ const N=NOVENAS.find(n=>n.id===x.id); if(N&&(x.dias||[]).length>=(N.d||9)) D.nov++; }); const g=libGuardado(); LIBROS.forEach(L=>{ if(g[L.id]&&g[L.id].fin) D.lib++; }); D.nivel=nivelDe().nivel; return D; }
function logros(){ const D=logrosDatos(); return LOGROS.map(l=>({k:l[0],t:l[1],d:l[2],i:l[3],ok:!!l[4](D)})); }
function logrosHTML(todos){ const L=logros(), g=L.filter(x=>x.ok); return '<div class="logros">'+(todos?L:g).map(x=>'<span class="logro'+(x.ok?" on":"")+'">'+ic(x.i)+'<b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></span>').join("")+'</div>'+(todos?'':(g.length?'':'<p class="hint">Todavía ninguno. El primero llega con tu primer Rosario o con siete días seguidos.</p>')); }
/* 2.2.5 · hábitos: la semana (lunes a domingo) en barritas: dorada si lo hiciste, rojiza si solo hubo caídas; hoy con borde */
/* 2.49 (Lorenzo): cada letra del día en su casilla, marcada si se cumplió */
function semBarras(id,marca){ const lun=lunesDe(marca||hoy()), LT=["L","M","M","J","V","S","D"], NOM=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"], si=[]; let o='';
  for(let i=0;i<7;i++){ const s=addDays(lun,i), x=(dayOf(s).hb||{})[id]||{}; if(x.p>0) si.push(NOM[i]); o+='<span class="'+(x.p>0?"ds-si":x.m>0?"cae":"")+(s===(marca||hoy())?" ds-hoy":"")+(s>hoy()?" fut":"")+'">'+LT[i]+'</span>'; }
  return '<span class="hbar ds-semana" role="img" aria-label="'+(si.length?"Esta semana: "+si.join(", "):"Esta semana, todavía ninguno")+'">'+o+'</span>'; }
/* 2.4: anotar hábitos de días pasados (Lorenzo: «no puedo registrar hábitos de ayer ni de la semana»). En «Día», arriba de los hábitos,
   una tira con hoy y los seis días anteriores: el día elegido es el que se anota y se corrige. habDiaSel = null es hoy. */
let habDiaSel=null;
const habFecha=()=>habDiaSel&&habDiaSel<hoy()&&habDiaSel>=addDays(hoy(),-6)?habDiaSel:hoy();
function habTira(){ const DS=["dom","lun","mar","mié","jue","vie","sáb"], sel=habFecha(); let h='<div class="evtira habtira" role="tablist" aria-label="Día que se anota">';
  for(let i=6;i>=0;i--){ const f=addDays(hoy(),-i), d=new Date(f+"T12:00:00"); h+='<button role="tab" aria-selected="'+(f===sel)+'" data-a="habDia" data-p="'+f+'"><small>'+(i===0?"Hoy":i===1?"Ayer":DS[d.getDay()])+'</small><b>'+d.getDate()+'</b></button>'; }
  return h+'</div>'+(sel!==hoy()?'<p class="hint habnota">Estás anotando el '+esc(fLarga(sel))+'.</p>':''); }
/* el círculo para sumar: vacío, con tilde (1) o con el número (2 o más) */
const habCk=(id,p)=>'<button class="ck hck'+(p>0?' on':'')+'" data-a="habMas" data-p="'+id+'" aria-label="'+(p>0?'Desmarcar':'Marcar hecho hoy')+'">'+(p>1?'<b>'+p+'</b>':p>0?ic("check"):ic("plus"))+'</button>';   // 2.3.1: vacío muestra el «+» (sumar)
/* 2.2.6: el «−» para anotar una caída, a la izquierda del círculo (Lorenzo: el menos a la izquierda y el más a la derecha); rojizo si hoy hubo caídas */
const habMn=(id,m)=>'<button class="hmn'+(m>0?' on':'')+'" data-a="habMenos" data-p="'+id+'" aria-label="Anotar una caída">'+ic("minus")+'</button>';
function habitosHoyHTML(){ const H=rutina.habitos||[], lun=lunesDe(hoy()), n=diasHabitoSemana(lun);
  if(!H.length) return '<div class="card habhoy"><div class="hd"><div class="eyebrow">Tus hábitos esta semana</div></div><p class="hint" style="margin:6px 0 12px">Algo que querés hacer crecer, como rezar antes de comer.'+'</p><div class="grid2"><button class="ghost" data-a="biblioteca">'+ic("book")+' Biblioteca</button><button class="ghost g" data-a="irDia">'+ic("plus")+' Nuevo</button></div></div>';
  /* 2.2.5: lista sobria (opción C): nombre, la semana en barritas, la racha en una pastilla y un círculo para sumar */
  return '<div class="card habhoy"><div class="hd"><div class="eyebrow">Tus hábitos esta semana</div><span class="hint" style="margin:0">'+n+' de 7 días</span></div>'+
   H.map(h=>{ const x=((dayOf(hoy()).hb||{})[h.id]||{}), p=x.p||0; return '<div class="hrow3"><button class="n" data-a="habIr" data-p="'+h.id+'" aria-label="Corregir '+esc(h.t)+'"><b>'+esc(h.t)+'</b>'+semBarras(h.id)+(x.m?'<small class="cai">'+x.m+(x.m===1?' caída hoy':' caídas hoy')+'</small>':'')+'</button>'+velaHTML(rachaHab(h.id),p>0)+habMn(h.id,x.m||0)+habCk(h.id,p)+'</div>'; }).join("")+
   '<button class="plusrow" data-a="progreso"><span class="n"><b>Tu progreso y tus virtudes</b><small>'+(esPlus()?'Qué virtudes trabajás y cuáles te faltan':'Con Scaeli+')+'</small></span>'+(esPlus()?ic("right"):'<span class="plus-mini">'+ic("lock")+' Scaeli+</span>')+'</button></div>'; }
/* el camino del tiempo litúrgico: se ve una semana antes de empezar y hasta el último día */
function caminoActivo(){ const h=hoy(); return Object.entries(CAMINOS).find(([k,C])=>h>=addDays(C.ini,-7)&&h<=C.fin)||null; }
function caminoHoyHTML(){ const A=caminoActivo(); if(!A) return ""; const [k,C]=A, i=caminoDia(C), d=i>=0?C.dias[i]:null, ok=d&&(dayOf(d[0]).cam||{})[k];
  return '<button class="card camhoy" data-a="camino" data-p="'+k+'"><span class="n"><span class="eyebrow">'+(d?'Camino de '+esc(C.n)+' · día '+(i+1)+' de '+C.dias.length:'Empieza el '+esc(fLarga(C.ini)))+'</span><b>'+(d?esc(d[3]):esc(C.sub))+'</b><small>'+(d?esc(d[2])+(ok?' · hecho':''):'Camino de '+esc(C.n))+'</small></span>'+(esPlus()?(ok?'<span class="ck on">'+ic("check")+'</span>':ic("right")):'<span class="plus-mini">'+ic("lock")+' Scaeli+</span>')+'</button>'; }
/* el inicio de Hoy según la hora: a la mañana y a la noche, tu propia oración; al mediodía, el Ángelus; a la tarde, el Evangelio */
const ORAR={m:["Tu oración de la mañana","¿Qué le querés decir a Dios al empezar el día?","Contale cómo empezás el día, qué te espera, qué le pedís y por quién rezás."],
  n:["Tu oración de la noche","¿Cómo estuvo tu día con Dios?","Agradecé lo bueno, pedí perdón por lo que no estuvo bien y dejá en sus manos lo que te preocupa."]};
/* 2.3: si lo del momento ya está rezado, el inicio no lo sigue ofreciendo: muestra lo siguiente que falta (Evangelio, Rosario, Examen)
   y, si ya está todo, un «Amén» tranquilo con el tilde */
const heroYa=(mo,d)=>mo==="mediodia"?!!d.a:mo==="tarde"?!!d.e:!!d[mo==="manana"?"m":"n"];
function heroSiguiente(mo,d,ev){
  if(!d.e) return heroTexto("tarde",d,ev,1);
  if(!d.r) return '<div class="tx"><div class="eyebrow">Santo Rosario</div><p class="q">'+esc(MISTERIOS[misteriosHoy()].n)+'</p><button class="ghost" data-a="rosario">'+ic("rosary")+' Rezar · 20 min</button></div>';
  if(!d.x&&(mo==="tarde"||mo==="noche")) return '<div class="tx"><div class="eyebrow">Examen del día</div><p class="q">Mirá tu día con los ojos de Dios</p><button class="ghost" data-a="examen">'+ic("pen")+' Hacer · 5 min</button></div>';
  return '<div class="tx hecho"><div class="eyebrow">'+ic("check")+' Ya rezaste</div><p class="q">«Todo lo que respira alabe al Señor»</p><button class="ghost" data-a="irDia">Ver tu día</button></div>'; }
function heroTexto(mo,d,ev,forzar){
  if(!forzar&&heroYa(mo,d)) return heroSiguiente(mo,d,ev);
  if(mo==="mediodia"){ const H=HORA.mediodia; return '<div class="tx"><div class="eyebrow">'+esc(H.t)+'</div><p class="q">«'+esc(H.txt.split("\n")[0].replace(/[,;:]$/,""))+'»</p><button class="ghost" data-a="hora" data-p="mediodia">'+ic("play")+' Rezar · 1 min</button></div>'; }
  if(mo==="tarde"){ const c=ev&&ev.evangelio?citaCorta(ev.evangelio.cita):""; const fr=ev&&ev.evangelio&&ev.evangelio.texto?String(ev.evangelio.texto).replace(/\s+/g," ").trim().split(/(?<=[.;:!?»])\s/)[0]:""; const q=fr?(fr.length>72?fr.slice(0,fr.lastIndexOf(" ",66))+"…":fr):"Un rato con la Palabra de hoy";
    return '<div class="tx"><div class="eyebrow">Evangelio del día</div><p class="q">'+(fr?'«'+esc(q.replace(/^[«"“]|[»"”]$/g,""))+'»':esc(q))+'</p><button class="ghost" data-a="evangelio">'+ic("book")+' '+(d.e?'Volver a leer':'Leer · 5 min')+'</button></div>'; }
  const k=mo==="manana"?"m":"n", ya=((d.or||{})[k]); return '<div class="tx"><div class="eyebrow">'+esc(ORAR[k][0])+'</div><p class="q">'+esc(ORAR[k][1])+'</p><button class="ghost" data-a="orar" data-p="'+(k==="m"?"manana":"noche")+'">'+ic("pen")+' '+(ya?'Continuar':d[k]?'Escribir':'Rezar')+'</button></div>'; }
function renderHoy(){ cargarEvangelio(); const d=dayOf(hoy()), nom=(profile&&profile.nombre)||(user&&user.displayName&&user.displayName.split(" ")[0])||"";
  const L=tiempoLit(), mm=hoy().slice(5), santo=SANTOS[mm], mo=momento(), H=HORA[mo], ev=evHoy, k=momKey[mo];
  const lh=horaLHahora(), LHn=LH_HORAS.find(x=>x[0]===lh)||["","",""], lhOk=!!((d.h||{})[lh]);
  const mes=MISIONES_MES[new Date().getMonth()], nv=novenaEnCurso();
  // 2.0.2: ninguna ilustración dos veces en la pantalla (el fondo de arriba puede ser la noche, un misterio, el Evangelio…)
  const sob=sobrio(), heroImg=(sob?null:fondoActual())||mo, usa=new Set([heroImg]), im=(...c)=>{ const k=c.find(x=>!usa.has(x))||c[0]; usa.add(k); return k; };
  const W=hoyW();   /* 2.29: lo que se saca en «Personalizar Hoy» no vuelve por otro lado (las monedas de arriba van con «Corazones y monedas»; las novedades del grupo, con «Tu grupo») */
  return cab(cap(fLarga(hoy()))+' · '+esc(L.n),saludo()+(nom?',<br>'+esc(nom):''),(W.includes("vida")?tiendaChip():'')+rachaChip())+
   /* 2.10: en modo sobrio, el inicio sin personaje (la ilustración del momento del día y la oración que toca) y sin nivel */
   '<div class="hero2'+(sob?' sob':'')+'">'+(sob?'':'<i class="bg2" style="background-image:url(\''+ilu(heroImg)+'\')"></i>')+'<img class="bg" src="'+ilu(heroImg)+'" alt=""><span class="sh"></span>'+(sob?'':'<button class="pjbtn'+(mascota()?' conmasc':'')+'" data-a="pjIr" aria-label="Personalizar tu personaje">'+personajeHTML("vivo","south",256)+mascotaHTML(128)+'</button><button class="pjedit" data-a="pjIr" aria-label="Editar tu personaje">'+ic("edit")+'</button>')+
     (sob?heroTexto(mo,d,ev):'')+'</div>'+(sob?'':hoy251("ext")+'<div class="card momento">'+heroTexto(mo,d,ev)+'</div>')+(sob||hoyNo("rango")?'':hoy251("rango"))+   /* 2.51 (Lorenzo: «un solo rango general… en Hoy, el escudo del rango con su barra… corazones junto al escudo»): arriba, el rango con los corazones; Mi lucha vuelve a ser un widget */   /* 2.30: el personaje solo en su escena; la oración del momento, en su tarjeta · 2.49 (Lorenzo: «dos sistemas que confunden… dejá uno solo»): arriba va el escudo de Mi lucha con su barra, no el rango */
   /* lo que está en curso aparece solo: el camino del tiempo litúrgico, el camino de oración, la novena; y lo nuevo del grupo */
   (hoyNo("camino")?'':caminoHoyHTML())+(hoyNo("retiro")?'':retiroHoyHTML())+(nv&&!W.includes("novenas")&&!hoyNo("novena")?'<div class="covers">'+cov("novena",im("novenas","santo"),"Novena",esc(nv.n.n)+" · día "+nv.D.dia,nv.D.hoyYa,"w",nv.n.id)+'</div>':'')+(W.includes("grupo")?actBanner():'')+
   /* 2.14 (Lorenzo: «que Hoy sea de widgets que la gente pone o saca»): lo fijado, en el orden elegido */
   W.map(k=>widgetHTML(k,{d,ev,im,lh,LHn,lhOk,santo,mm,mes,sob})).join("")+
   '<button class="ghost g hoyedit" data-a="hoyEditar">'+ic("edit")+' Personalizar Hoy</button>'; }
/* 2.14 · los widgets de Hoy: los de Rezar, más la Liturgia de ahora, el santo del día, el álbum, los hábitos, el grupo y la semana.
   Se guardan en profile.hoyW (la lista, en orden). Sin elegir nada, HOY_DEF. */
const HOY_EXTRA=[["lhAhora","La hora de ahora","La hora que toca según el momento del día"],["santo","Santo del día","Su historia, para conocerlo"],["habitos","Tus hábitos de la semana","Anotarlos sin ir a Día"],["grupo","Tu grupo","El desafío, las intenciones y el chat"],["semana","Tu semana con Dios","Los días de esta semana"],["lucha","Mi lucha","Vicios: los días sin caer y tu escudo"],["vida","Corazones y monedas","Tu vida, tus monedas y la tienda"]];
const HOY_DEF=["lhAhora","santo","habitos","vida","lucha","grupo"];
const hoyNo=k=>((profile||{}).hoyNo||[]).includes(k);   /* 2.16: lo que aparece solo (rango, camino, retiro, novena) también se puede sacar */
const hoyW=()=>{ let L=(profile||{}).hoyW; if(Array.isArray(L)&&!((profile||{}).hoyV>=2)) L=L.concat(["vida","lucha"].filter(k=>!L.includes(k)));   /* 2.20: Mi lucha y la vida van directo en Hoy, también para quien ya lo tenía a medida */
  return Array.isArray(L)?L.filter(k=>hoyCatalogo().some(c=>c[0]===k)):HOY_DEF.filter(k=>hoyCatalogo().some(c=>c[0]===k)); };
function hoyCatalogo(){ const sob=sobrio(); return HOY_EXTRA.filter(x=>!(sob&&x[0]==="album")).concat(rezarItems().filter(x=>x[0]!=="camino").map(x=>[x[0],x[2].replace(/&[^;]+;/g,""),"De Rezar"])); }
function widgetHTML(k,o){ const {d,ev,im,lh,LHn,lhOk,santo,mm,mes,sob}=o;
  if(k==="lhAhora") return '<button class="card lhnow" data-a="horaLH" data-p="'+lh+'"><span class="n"><span class="eyebrow">Ahora · Las Horas</span><b>'+esc(LHn[1])+'</b><small>'+esc(LHn[2])+'</small></span>'+(lhOk?'<span class="ck on" aria-label="Rezada">'+ic("check")+'</span>':'<span class="ghost">Rezar</span>')+'</button>';
  if(k==="santo") return santo?'<div class="covers">'+cov("santo",im("santo","misa"),esc(santo[0].split(",")[0]),"Santo del día"+(fichaSanto(mm).p?" · "+esc(fichaSanto(mm).p[0]):""),d.s,"w")+'</div>':'';
  if(k==="album") return sob?'':albumHoyHTML();
  if(k==="habitos") return habitosHoyHTML();
  if(k==="grupo") return grupoCardHTML();
  if(k==="lucha") return luchaHoyHTML();
  if(k==="vida") return vidaHoyHTML();
  if(k==="semana") return '<div class="card"><div class="eyebrow" style="margin-bottom:12px">Tu semana con Dios</div>'+semanaHTML()+'<p class="hint" style="margin-top:12px">'+esc(mes[0])+'. '+esc(mes[1])+'</p></div>';
  const x=rezarItems().find(y=>y[0]===k); if(!x) return "";
  if(k==="evangelio") return '<div class="covers">'+cov("evangelio",im("evangelio","biblia"),"Evangelio del día",ev?esc(citaCorta(ev.evangelio.cita)):"Del día",d.e,"w")+'</div>';
  if(k==="rosario") return '<div class="covers">'+cov("rosario",im(misteriosHoy(),"rosario"),"Santo Rosario",x[3],d.r,"w")+'</div>';
  return '<div class="covers">'+cov(x[0],im(x[1]),x[2],x[3],x[6],"w",x[5])+'</div>'; }
async function hoyGuardar(L){ const pr={...(profile||{}),hoyW:L,hoyV:2}; profile=pr; await backend.setDoc("daily_settings/profile",pr); if(sheet&&sheet.view==="hoyEdit") renderSheetQuieto(); render(); }
/* el álbum en Hoy: cuántos santos lleva el álbum y cómo viene el sobre de la semana */
function albumHoyHTML(){ const e=sobreEstado(), n=Object.keys(albGrupo()).length, falta=SOBRE_DIAS-(e.d||0);
  const sub=e.k==="listo"?"¡Tu sobre semanal está listo!":e.k==="hecho"?"Ya abriste el de esta semana · el próximo, el lunes":e.k==="grupo"?"Sumate a un grupo y abrí tu sobre semanal":"Te "+(falta===1?"falta 1 día":"faltan "+falta+" días")+" con Dios para abrir el sobre de la semana";
  return '<button class="card albhoy'+(e.k==="listo"?" listo":"")+'" data-a="'+(e.k==="listo"?"sobreAbrir":"album")+'"><span class="sbmini">'+sobreHTML()+'</span><span class="n"><span class="eyebrow">Álbum de santos · '+n+' de '+CARTAS.length+'</span><b>'+esc(sub)+'</b>'+(e.k==="dias"?'<span class="pips5">'+Array.from({length:SOBRE_DIAS},(_,i)=>'<i'+(i<e.d?' class="on"':'')+'></i>').join("")+'</span>':'')+'</span>'+ic("right")+'</button>'; }
/* «Personalizar Hoy»: prender o apagar cada widget y cambiarles el orden */
/* 2.29 (Lorenzo: «hay cosas que destildás que siguen apareciendo»): todo con su tilde, en tres grupos; lo que aparece solo en curso
   (rango, camino, retiro, novena) se lista siempre que esté por aparecer, con o sin Scaeli+ */
function shHoyEdit(){ const W=hoyW(), C=hoyCatalogo(), cam=caminoActivo(), ret=retiroActual(), nv0=novenaEnCurso(),
    arr=[sobrio()?null:["rango","Tu rango y tus corazones"],cam?["camino","Camino de "+cam[1].n]:null,ret&&retiroHoyHTML()?["retiro",RETIROS[ret].n]:null,nv0&&!W.includes("novenas")?["novena","Novena: "+nv0.n.n]:null].filter(Boolean), nom=k=>(C.find(c=>c[0]===k)||[k,k])[1],
    sw=(on,a,p,lbl)=>'<button class="hsw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" data-a="'+a+'" data-p="'+p+'" aria-label="'+lbl+'"><i></i></button>';
  return shTop("Personalizar Hoy","Tildá lo que querés ver en el inicio")+'<div class="scroll hoyed">'+
   '<div class="eyebrow">En Hoy, en este orden</div>'+(W.length?'<div class="list hoyw">'+W.map((k,i)=>'<div class="row"><div class="n"><b>'+esc(nom(k))+'</b></div>'+
     '<button class="iconbtn ghost g" data-a="hoyMover" data-p="'+k+'|-1" aria-label="Subir"'+(i?'':' disabled')+'>'+ic("up")+'</button><button class="iconbtn ghost g" data-a="hoyMover" data-p="'+k+'|1" aria-label="Bajar"'+(i<W.length-1?'':' disabled')+'>'+ic("down")+'</button>'+
     sw(true,"hoyQuitar",k,"Sacar de Hoy")+'</div>').join("")+'</div>':'<p class="hint">Hoy está vacío: tildá abajo lo que quieras ver.</p>')+
   (arr.length?'<div class="eyebrow">Aparece solo, mientras está en curso</div><div class="list hoyw">'+arr.map(a=>'<div class="row"><div class="n"><b>'+esc(a[1])+'</b></div>'+sw(!hoyNo(a[0]),"hoyAuto",a[0],hoyNo(a[0])?'Poner en Hoy':'Sacar de Hoy')+'</div>').join("")+'</div>':'')+
   '<div class="eyebrow">Para sumar</div><div class="list hoyw">'+C.filter(c=>!W.includes(c[0])).map(c=>'<div class="row"><span class="n"><b>'+esc(c[1])+'</b>'+(c[2]==="De Rezar"?'':'<small>'+esc(c[2])+'</small>')+'</span>'+sw(false,"hoyFijar",c[0],"Poner en Hoy")+'</div>').join("")+'</div>'+
   '</div>'+fullPie(null,"cerrar","Listo",1); }

/* 2.14: el catálogo de Rezar (lo comparten la pantalla Rezar y los widgets que se fijan en Hoy). Cada uno: [acción, ilustración, título, subtítulo, ancho, parámetro, hecho hoy] */
function rezarItems(){ const d=dayOf(hoy()); const nv=novenaEnCurso(); const lh=horaLHahora(), LHn=LH_HORAS.find(x=>x[0]===lh)||["",""];
  const T=[
   caminoActivo()?["camino","camino","Camino de "+esc(caminoActivo()[1].n),esc(caminoActivo()[1].sub)+(esPlus()?"":" · Scaeli+"),1,caminoActivo()[0]]:null,
   ["rosario","rosario","Santo Rosario",dayOf(hoy()).r&&dayOf(hoy()).src==="fit"?"Rezado hoy en Scaeli Fit":MISTERIOS[misteriosHoy()].n+" · 20 min",1],
   ["retiros","retiros","Caminos de oración",(retiroActual()?esc(RETIROS[retiroActual()].n)+" · día "+(retiroHechos(retiroActual())+1):"Consagración a María, Ejercicios, un retiro…")+(esPlus()?"":" · Scaeli+"),1],
   ["evangelio","evangelio","Evangelio del día","5 min"],
   ["horas","horas","Liturgia de las Horas","Ahora: "+esc(LHn[1])],
   ["oraciones","oraciones","Oraciones","Las de siempre"],
   ["novenas","novenas","Novenas",nv?esc(nv.n.n)+" · día "+nv.D.dia:"Nueve días con un santo"],
   ["examen","examen","Examen del día","A la noche · 5 min"],
   ["adoracion","adoracion","Adoración eucarística",adoHoyN()?"Hoy escribiste "+adoHoyN()+(adoHoyN()>1?" notas":" nota"):"Un rato con Jesús · rezá y escribí"],
   ["musica","musica","Rezar con música",musicaEstado()?"Sonando: "+esc(musicaEstado().n):"Órgano, noche o silencio con campana"+(esPlus()?"":" · Scaeli+")],
   ["biblia","biblia","La Biblia",bibUltima()?"Seguir en "+esc(bibUltima()):"Buscá un libro, un capítulo o una palabra",1],
   ["libros","biblioteca","Biblioteca",libUltimo()?"Seguir con "+esc(libUltimo().L.t):"Santa Teresa, Kempis, documentos de la Iglesia…"],
   ["confesion","confesion","Confesión","Los pasos y el examen"],
   /* 2.49 (Lorenzo): sin Palabra del día, sin La Misa de hoy y sin Cancionero; el código queda */
   ["santoral","santoral","Santoral","Todos los santos del año"],
   ["notas","notas","Mis notas",notasL().length?notasL().length+(notasL().length===1?" nota":" notas")+" · tu libro de oración":"Tu libro de oración: lo que no querés olvidar"]].filter(Boolean);
  /* 2.38 (Lorenzo: «poner los tics en las cosas que hagas, como con el Evangelio, pero con el Rosario, la Palabra del día, etc.»): también la Misa, las oraciones de la mañana o la noche, la novena, la adoración, el santo del día y el camino */
  const hecho={rosario:d.r,evangelio:d.e,examen:d.x,palabra:palHecha(d),horas:Object.values(d.h||{}).some(Boolean),misa:d.misa,oraciones:d.m||d.n,novenas:d.nov,adoracion:d.ado||adoHoyN()>0,santoral:d.s,camino:Object.values(d.cam||{}).some(Boolean),retiros:Object.values(d.cam||{}).some(Boolean)}; T.forEach(x=>{ x[6]=!!hecho[x[0]]; }); return T; }
function renderRezar(){ const T=rezarItems(), by={}; T.forEach(x=>{ by[x[0]]=x; });
  // 2.28: como Hallow: una tarjeta destacada y, debajo, secciones con carrusel (el dibujo arriba, el título abajo)
  const dest=by.camino||by.rosario, usados=new Set([dest[0]]);
  const G=[["Para hoy",["evangelio","horas","examen"]],["Rezar",["rosario","oraciones","novenas","adoracion","musica","confesion"]],["Para ir más hondo",["retiros","notas","biblia","libros","santoral"]]];
  G.forEach(g=>g[1].forEach(k=>{ if(by[k]&&!usados.has(k)) usados.add(k); }));
  const resto=T.filter(x=>!usados.has(x[0])).map(x=>x[0]); if(resto.length) G[2][1]=G[2][1].concat(resto);
  const sec=(t,ks)=>{ const L=ks.map(k=>by[k]).filter(x=>x&&x!==dest); return L.length?'<section class="rsec"><h2 class="rsect">'+t+'</h2><div class="carr">'+L.map(x=>cov(x[0],x[1],x[2],x[3],x[6],"mini",x[5])).join("")+'</div></section>':""; };
  return cab("Rezar","¿Cómo querés<br>rezar hoy?",rachaChip())+'<div class="covers">'+cov(dest[0],dest[1],dest[2],dest[3],dest[6],"w dest",dest[5])+'</div>'+
   G.map(g=>sec(g[0],g[1])).join("")+
   '<p class="hint rpie">'+esc(PIE_REZAR[0])+' <span class="muted">'+esc(PIE_REZAR[1])+'</span></p>'; }

/* ── Tu día: diarias (con racha), hábitos (+ y −) y tareas, al estilo Habitica; abajo el diario y el mes ── */
const DIARIAS=[["m","Oración de la mañana","orar","manana"],["e","Evangelio del día","evangelio",""],["r","Santo Rosario","rosario",""],["x","Examen del día","examen",""],["n","Oración de la noche","orar","noche"]];
function rachaDe(test){ let n=0,s=hoy(); if(!test(dayOf(s))) s=addDays(s,-1); while(test(dayOf(s))){ n++; s=addDays(s,-1); if(n>3650) break; } return n; }
const rachaHab=id=>rachaDe(z=>!!(z.hb&&z.hb[id]&&z.hb[id].p>0));
const entrenoHTML=w=>{ if(!w) return ""; const s=w.summary||{}, min=s.dur?Math.round(s.dur/60000):0;
  return '<div class="card entc"><span class="eic">'+ic("flame")+'</span><span class="n"><b>Entrenaste'+(s.name?' · '+esc(s.name):'')+(min?' · '+min+' min':'')+'</b><small>'+(w.offered?(w.intention?'Ofreciste tu entreno por '+esc(w.intention):'Ofreciste tu entreno a Dios')+' · cuenta como día con Dios':'En Scaeli Fit · ofrecelo la próxima y cuenta como día con Dios')+'</small></span></div>'; };
function diariasHoy(){ const d=dayOf(hoy()), dd=d.dd||{};
  return [...DIARIAS.map(x=>({k:x[0],t:x[1],a:x[2],p:x[3],ok:!!d[x[0]],racha:rachaDe(z=>!!z[x[0]]),fija:1})),
          ...(rutina.diarias||[]).map(x=>({k:x.id,t:x.t,ok:!!dd[x.id],racha:rachaDe(z=>!!(z.dd&&z.dd[x.id])),fija:0}))]; }
function fechaTarea(f){ if(!f) return ""; const h=hoy(); if(f===h) return "Hoy"; if(f===addDays(h,1)) return "Mañana"; if(f<h) return "Venció "+(f===addDays(h,-1)?"ayer":fLarga(f).replace(/^\w+ /,"")); return cap(fLarga(f)); }
/* 2.2.5: arriba de los hábitos, la vela grande con la racha más larga encendida */
function habMejorHTML(){ if(sobrio()) return ""; let m=null; (rutina.habitos||[]).forEach(h=>{ const r=rachaHab(h.id); if(r>=2&&(!m||r>m.r)) m={r,h}; }); if(!m) return "";
  const ok=((((dayOf(hoy()).hb||{})[m.h.id])||{}).p||0)>0;
  return '<div class="hmejor">'+velaHTML(m.r,ok,"grande")+'<div class="n"><b>'+m.r+' días</b><small>Tu racha más larga'+(ok?' encendida':' · hoy todavía no')+' · '+esc(m.h.t)+'</small></div></div>'; }
function renderDia(){ const s=hoy(), d=dayOf(s), hb=d.hb||{};
  const D=diariasHoy(), hechas=D.filter(x=>x.ok).length;
  const ed=(t)=>'<div class="hd"><div class="eyebrow">'+t+'</div><button class="lnk" data-a="rutEdit">'+(editRut?"Listo":"Editar")+'</button></div>';

  const tareas=propositos.filter(p=>!p.ok||p.d===s).sort((a,b)=>(a.ok?1:0)-(b.ok?1:0)||String(a.f||"9").localeCompare(String(b.f||"9")));
  return cab(cap(fLarga(s)),"Tu día",'<span class="chip">'+hechas+' de '+D.length+'</span>')+
   '<div class="bar"><i style="width:'+Math.round(hechas/Math.max(1,D.length)*100)+'%"></i></div>'+entrenoHTML(d.wo)+
   '<div class="card hab">'+ed("Diarias")+D.map(x=>'<div class="hrow"><button class="ck'+(x.ok?' on':'')+'" data-a="diaria" data-p="'+x.k+'" aria-label="Hecha">'+(x.ok?ic("check"):'')+'</button>'+
      (x.a?'<button class="n" data-a="'+x.a+'"'+(x.p?' data-p="'+x.p+'"':'')+'><b'+(x.ok?' class="tach"':'')+'>'+esc(x.t)+'</b><small>'+(x.k==="r"&&x.ok&&d.src==="fit"?"Rezado en Scaeli Fit":"")+'</small></button>':'<span class="n"><b'+(x.ok?' class="tach"':'')+'>'+esc(x.t)+'</b></span>')+
      velaHTML(x.racha,x.ok)+(editRut&&!x.fija?'<button class="sm" data-a="rutDel" data-p="d|'+x.k+'" aria-label="Borrar">'+ic("trash")+'</button>':'')+'</div>').join("")+
     '<form data-f="diaria" class="add"><input type="text" name="t" placeholder="Nueva diaria…" maxlength="60" required><button class="iconbtn acc" type="submit" aria-label="Agregar">'+ic("plus")+'</button></form></div>'+
   '<div class="card hab">'+ed("Hábitos")+habMejorHTML()+((rutina.habitos||[]).length?habTira():'')+
     ((rutina.habitos||[]).length?(rutina.habitos||[]).map(h=>{ const x=(dayOf(habFecha()).hb||{})[h.id]||{}, ab=habEd===h.id, cuando=habFecha()===hoy()?"hoy":"ese día";
       /* 2.2.5 (opción C): círculo para sumar, nombre con la semana en barritas y la racha en una pastilla; las caídas y las correcciones, tocando el nombre */
       /* 2.2.6: igual que en Hoy: nombre, llama, «−» (caída) y el círculo (sumar) a la derecha; tocando el nombre se corrige */
       return '<div class="hrow h3"><button class="n" data-a="habEd" data-p="'+h.id+'" aria-expanded="'+ab+'"><b>'+esc(h.t)+'</b>'+semBarras(h.id,habFecha())+(x.m?'<small class="cai">'+x.m+(x.m===1?' caída ':' caídas ')+cuando+'</small>':'')+'</button>'+velaHTML(rachaHab(h.id),(x.p||0)>0)+(editRut?'<button class="sm" data-a="rutDel" data-p="h|'+h.id+'" aria-label="Borrar">'+ic("trash")+'</button>':habMn(h.id,x.m||0)+habCk(h.id,x.p||0))+'</div>'+
         (ab?'<div class="hajuste"><span>Hechos '+cuando+'</span><button class="pm" data-a="habAj" data-p="'+h.id+'|p|-1" aria-label="Uno menos">'+ic("minus")+'</button><b>'+(x.p||0)+'</b><button class="pm" data-a="habAj" data-p="'+h.id+'|p|1" aria-label="Uno más">'+ic("plus")+'</button><span>Caídas</span><button class="pm" data-a="habAj" data-p="'+h.id+'|m|-1" aria-label="Uno menos">'+ic("minus")+'</button><b>'+(x.m||0)+'</b><button class="pm" data-a="habAj" data-p="'+h.id+'|m|1" aria-label="Uno más">'+ic("plus")+'</button></div><div class="hvirt"><span>Virtud</span>'+VIRTUDES.map(v=>'<button class="'+(virtudDe(h)===v[0]?"on":"")+'" data-a="habVirtud" data-p="'+h.id+'|'+v[0]+'">'+v[1]+'</button>').join("")+'</div>':''); }).join(""):'<p class="empty">Algo que querés hacer crecer, como rezar antes de comer.</p>')+
     '<form data-f="habito" class="add"><input type="text" name="t" placeholder="Nuevo hábito…" maxlength="60" required><button class="iconbtn acc" type="submit" aria-label="Agregar">'+ic("plus")+'</button></form>'+
     '<button class="plusrow" data-a="biblioteca"><span class="n"><b>Biblioteca de hábitos y virtudes</b><small>'+BIBLIOTECA.length+' propuestas para sumar con un toque</small></span>'+ic("right")+'</button></div>'+
   /* 2.51 (Lorenzo: «sacá las tareas de la app»): sin la tarjeta de Tareas; lo guardado queda en daily_settings/propositos, sin mostrarse ni avisar */
   '<button class="card plusmas orlink" data-a="misOraciones">'+ic("book")+'<span class="n"><b>Mis oraciones</b><small>Lo que le escribiste a Dios</small></span>'+ic("right")+'</button>'+
   '<div class="card"><div class="eyebrow">Diario</div><p class="hint" style="margin:6px 0 10px">¿Qué te dijo Dios hoy? Privado, solo para vos.</p><textarea class="inset" data-nota="'+s+'" placeholder="Escribí lo que quieras…">'+esc(d.nota||"")+'</textarea><div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><button class="lnk" data-a="diario">'+ic("book")+' Mi diario'+(diarioLista().length?' · '+diarioLista().length:'')+'</button><button class="ghost g" data-a="notaOk">Guardar</button></div></div>'; }
/* ── el calendario: tu Google Calendar, las tareas y los santos del día ── */
let calMes=null, calSel=null, gcal={tok:null,exp:0}, gcalEv={}, gcalCarga={}, gcalErr="", calForm=false;
try{ const g=JSON.parse(localStorage.getItem("daily_gcal")||"null"); if(g&&g.exp>Date.now()) gcal=g; }catch(e){}
const gcalOk=()=>gcal.tok&&gcal.exp>Date.now();
const mesKey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1);
async function gcalPedir(path,opt){ const r=await fetch("https://www.googleapis.com/calendar/v3/"+path,{...(opt||{}),headers:{Authorization:"Bearer "+gcal.tok,"Content-Type":"application/json"}});
  if(r.status===401){ gcal={tok:null,exp:0}; try{ localStorage.removeItem("daily_gcal"); }catch(e){} throw new Error("El permiso de Google venció: volvé a conectar."); }
  if(r.status===403) throw new Error("Google Calendar no dejó entrar. Volvé a conectar y aceptá el permiso del calendario.");
  if(!r.ok) throw new Error("Google Calendar respondió "+r.status+"."); return r.json(); }
async function gcalMes(d){ const k=mesKey(d); if(!gcalOk()||gcalCarga[k]) return; gcalCarga[k]=1;
  try{ const ini=new Date(d.getFullYear(),d.getMonth(),1), fin=new Date(d.getFullYear(),d.getMonth()+1,1);
    const j=await gcalPedir("calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin="+encodeURIComponent(ini.toISOString())+"&timeMax="+encodeURIComponent(fin.toISOString()));
    const por={}; (j.items||[]).forEach(e=>{ const st=e.start||{}; const dia=(st.dateTime||st.date||"").slice(0,10); const hora=st.dateTime?new Date(st.dateTime).toTimeString().slice(0,5):""; if(dia) (por[dia]=por[dia]||[]).push({t:e.summary||"(sin título)",h:hora}); });
    gcalEv[k]=por; gcalErr=""; }catch(e){ gcalErr=e.message; gcalCarga[k]=0; } render(); }
function calendarioHTML(){ const hoyS=hoy(); if(!calMes){ const d=new Date(); calMes=new Date(d.getFullYear(),d.getMonth(),1); } if(!calSel) calSel=hoyS;
  const y=calMes.getFullYear(), m=calMes.getMonth(), n=new Date(y,m+1,0).getDate(), ini=(new Date(y,m,1).getDay()+6)%7, ev=gcalEv[mesKey(calMes)]||{};
  if(gcalOk()) gcalMes(calMes);
  let o='<div class="card calc"><div class="calhd"><button class="iconbtn ghost" data-a="calMes" data-p="-1" aria-label="Mes anterior">'+ic("left")+'</button><b>'+cap(MESES[m])+' '+y+'</b><button class="iconbtn ghost" data-a="calMes" data-p="1" aria-label="Mes siguiente">'+ic("right")+'</button></div><div class="cal">'+["L","M","M","J","V","S","D"].map(x=>'<div class="h">'+x+'</div>').join("");
  for(let i=0;i<ini;i++) o+='<div></div>';
  for(let i=1;i<=n;i++){ const s=y+"-"+pad(m+1)+"-"+pad(i), x=dayOf(s), rezo=rezoAlgo(x), tg=(ev[s]||[]).length, tt=propositos.some(p=>p.f===s&&!p.ok);
    o+='<button class="c'+(s===calSel?" sel":"")+(s===hoyS?" hoy":"")+(rezo?" rezo":"")+'" data-a="calDia" data-p="'+s+'">'+i+'<span class="pts">'+(tg?'<i class="g"></i>':'')+(tt?'<i class="t"></i>':'')+'</span></button>'; }
  o+='</div><div class="leyenda"><span><i class="g"></i>Google</span><span><i class="t"></i>Tareas</span><span><i class="r"></i>Rezaste</span></div></div>';
  const evs=(gcalEv[calSel.slice(0,7)]||{})[calSel]||[], ts=propositos.filter(p=>p.f===calSel), sn=SANTOS[calSel.slice(5)];
  o+='<div class="card agenda"><div class="eyebrow">'+cap(fLarga(calSel))+'</div><div class="list">'+
    evs.map(e=>'<div class="row"><div class="n"><b>'+esc(e.t)+'</b><small>'+(e.h||"Todo el día")+' · Google Calendar</small></div></div>').join("")+
    ts.map(p=>'<div class="row"><div class="n"><b'+(p.ok?' class="tach"':'')+'>'+esc(p.t)+'</b><small>'+(p.hr||"Tarea")+'</small></div></div>').join("")+
    (sn?'<button class="row lnkrow" data-a="santo" data-p="'+calSel.slice(5)+'"><div class="n"><b>'+esc(sn[0])+'</b><small>Santoral</small></div>'+ic("right")+'</button>':'')+
    (!evs.length&&!ts.length?'<p class="empty">Nada anotado para este día.</p>':'')+'</div>';
  if(gcalOk()){ o+=calForm?'<form data-f="evento" class="add2"><input type="text" name="t" placeholder="Nuevo evento…" maxlength="80" required><div class="tfila"><label class="f">Empieza<input type="time" name="hi"></label><label class="f">Termina<input type="time" name="hf"></label></div><button class="ghost tadd" type="submit">'+ic("check")+' Guardar evento</button><p class="hint">Sin hora, queda para todo el día. Se guarda en tu Google Calendar.</p></form>':'<button class="ghost" data-a="calNuevo" style="margin-top:10px">'+ic("plus")+' Evento</button>'; }
  else if(backend&&backend.mode==="firestore") o+='<button class="ghost" data-a="gcalCon" style="margin-top:10px">'+ic("today")+' Conectar Google Calendar</button><p class="hint" style="margin-top:8px">Si Google te avisa que la app no está verificada, tocá «Configuración avanzada» → «Ir a Scaeli» y marcá el permiso del calendario.</p>';
  else o+='<p class="hint" style="margin-top:10px">Entrá con Google (en Más) para ver acá tu Google Calendar.</p>';
  if(gcalErr) o+='<p class="hint" style="color:var(--over);margin-top:8px">'+esc(gcalErr)+'</p>';
  return o+'</div>'; }

/* 2.7: de cuándo es una intención del grupo (campo «it» del miembro; las anteriores a 2.7 no lo tienen y no muestran nada) */
function intCuando(t){ if(!t) return ""; const d=Math.max(0,Math.round((new Date(hoy()+"T12:00")-new Date(new Date(t).toDateString()))/864e5-.5));
  const tx=d<=0?"de hoy":d===1?"de ayer":d<7?"hace "+d+" días":d<14?"hace una semana":d<60?"hace "+Math.floor(d/7)+" semanas":"hace "+Math.floor(d/30)+" meses";
  return '<small class="gcu'+(d<=1?" nv":d>=14?" vj":"")+'">'+tx+'</small>'; }
/* 2.2.4: el juego todavía no se publica; en lugar del enlace, una tarjeta «Muy pronto» con el logo del juego (sin enlace) */
function juegoPronto(){ return '<div class="card juegop"><img src="assets/juego-scaeli.png" alt="Scaeli, el juego"><div class="n"><span class="eyebrow">El juego</span><b>Muy pronto en las plataformas</b><small>Scaeli, la aventura de la fe en pixel art. Lo que ganes acá va a aparecer en el juego.</small></div></div>'; }
/* ── Yo: el personaje y su personalización básica (lo demás se gana jugando Scaeli) ── */
/* 2.10 · intenciones y «Tu camino» (las estadísticas), compartidos por Yo y por el Yo sobrio («Vos») */
function intencionesHTML(){ return '<div class="card"><div class="eyebrow">Intenciones</div><p class="hint" style="margin:6px 0 10px">Por quién rezás estos días. Aparecen en el Rosario y en las Horas.</p><div class="chips">'+intents.map((t,i)=>'<button class="on" data-a="intDel" data-p="'+i+'">'+esc(t)+' ✕</button>').join("")+'</div><form data-f="int" style="margin-top:10px"><div class="grid2" style="grid-template-columns:1fr auto"><input type="text" name="t" placeholder="Por mi familia…" maxlength="40" required><button class="iconbtn acc" type="submit" aria-label="Agregar">'+ic("plus")+'</button></div></form></div>'; }
function caminoHTML(st){ return '<div class="card tucamino"><div class="eyebrow" style="margin-bottom:12px">Tu camino</div><div class="grid2 stcam">'+st.map(x=>'<div class="stat"><div class="v">'+x[1]+'</div><small class="d">'+x[0]+'</small></div>').join("")+'</div></div>'; }   // 2.14: sin «Tu año con Dios» (Lorenzo: la estética era rara y el año ya terminó)
function renderVos(raw,st){ const nom=raw.nombre||(user&&user.displayName)||"";
  return cab("Vos",nom?esc(nom):"Tu camino con Dios",'<button class="iconbtn irmas" data-a="irMas" aria-label="Ajustes y más">'+ic("gear")+'</button>')+
   '<button class="row yomas" data-a="irGrupo" data-p="yo"><span class="gi">'+ic("group")+'</span><span class="n"><b>Mi grupo</b><small>'+(enGrupo()&&grupo.meta?esc(grupo.meta.n):"Rezar con otros: intenciones, chat y encuentros")+'</small></span>'+ic("right")+'</button>'+
   intencionesHTML()+caminoHTML(st)+
   '<div class="card opt vosnom"><label class="f">Cómo te llamás<input type="text" data-nombre value="'+esc(raw.nombre||"")+'" placeholder="'+esc(user&&user.displayName||"Tu nombre")+'" maxlength="24"></label></div>'+
   '<button class="row yomas" data-a="irMas"><span class="gi">'+ic("gear")+'</span><span class="n"><b>Ajustes y más</b><small>Avisos, aspecto, Scaeli+ y cuenta</small></span>'+ic("right")+'</button>'; }
/* 2.10 · consagrados: la sotana, el clergyman y los hábitos se ofrecen solo a quien marca que es sacerdote, seminarista, religioso o consagrado
   (Magisterium: lo prudente es no ofrecerlos como apariencia de un laico; Redemptionis Sacramentum 153). profile.estado: laico | sacerdote | religioso.
   Si un laico ya tenía puesta una prenda consagrada, se le deja (no se cambia sola), pero no se le ofrecen las demás. */
const ESTADOS={m:[["laico","Laico"],["sacerdote","Sacerdote o seminarista"],["religioso","Religioso o consagrado"]],f:[["laico","Laica"],["religioso","Religiosa o consagrada"]]};
const PRENDA_CONS=["sotana","clergyman","consagrada","caridad","dominica","carmelita"];   /* 2.20: quien es sacerdote, seminarista o religioso se viste solo con lo suyo (no como laico) */
const consagrado=(raw,sx)=>{ const e=(raw||{}).estado; return e==="religioso"||(e==="sacerdote"&&sx!=="f"); };
const YO_TABS=[["cuerpo","Cuerpo"],["pelo","Pelo"],["ropa","Ropa"],["comp","Compañía"]]; let yoTabSel="cuerpo";
function renderYo(){ const raw=profile||{}, P=PJ.normal(pjVisible(raw)), nom=raw.nombre||(user&&user.displayName)||(P.sx==="f"?"Peregrina":"Peregrino"); const tot=Object.values(days);
  const st=[["Rosarios",tot.filter(x=>x.r).length],["Evangelios",tot.filter(x=>x.e).length],["Exámenes",tot.filter(x=>x.x).length],["Días con Dios",tot.filter(rezoAlgo).length]];
  if(sobrio()) return renderVos(raw,st);
  const esCons=x=>PRENDA_CONS.includes(x[0]), cons=consagrado(raw,P.sx), est=ESTADOS[P.sx]||ESTADOS.m, estV=cons?raw.estado:"laico";
  const chips=(campo,L,val)=>'<div class="chips">'+L.map(x=>'<button data-a="pjSet" data-p="'+campo+'|'+x[0]+'" aria-pressed="'+(val===x[0])+'">'+esc(x[1])+'</button>').join("")+'</div>';
  const OP=PJ.opciones(P);
  const yoPan=(k,h)=>'<div class="yopan" data-tab="'+k+'"'+(yoTabSel===k?'':' hidden')+'>'+h+'</div>';
  const swPlus=(campo,L,val)=>'<div class="sw pjsw">'+L.map(c=>{ const lk=c[0]!=="base"&&!esPlus(); return '<button data-a="pjSet" data-p="'+campo+'|'+c[0]+'" aria-pressed="'+(val===c[0])+'" aria-label="'+esc(c[1])+(lk?' (Scaeli+)':'')+'" title="'+esc(c[1])+'" style="background:'+c[2]+'"'+(lk?' class="lock"':'')+'>'+(lk?ic("lock"):'')+'</button>'; }).join("")+'</div>';
  const ropa=f=>'<div class="chips">'+OP.prendas.filter(f).map(x=>'<button data-a="pjSet" data-p="prenda|'+(PJ.CON_COLOR.includes(x[0])?x[0]+":"+(P.tipo===x[0]?P.color:"gris"):x[0])+'" aria-pressed="'+(P.tipo===x[0])+'">'+esc(x[1])+'</button>').join("")+'</div>';
  const sw=(campo,L,val)=>'<div class="sw">'+L.map((c,i)=>'<button data-a="pjSet" data-p="'+campo+'|'+i+'" aria-pressed="'+(val===i)+'" aria-label="'+esc(c[0])+'" title="'+esc(c[0])+'"'+(c[1]?' style="background:'+c[1]+'"':' class="orig"')+'></button>').join("")+'</div>';
  return cab("Tu personaje",esc(nom),rachaChip()+'<button class="iconbtn irmas" data-a="irMas" aria-label="Ajustes y más">'+ic("gear")+'</button>')+
   '<button class="row yomas" data-a="irGrupo" data-p="yo"><span class="gi">'+ic("group")+'</span><span class="n"><b>Mi grupo</b><small>'+(enGrupo()&&grupo.meta?esc(grupo.meta.n):"Rezar con otros: intenciones, chat y encuentros")+'</small></span>'+ic("right")+'</button>'+   /* 2.49: Grupo ya no es pestaña; se entra desde Hoy y desde Yo */
   (sobrio()?'':'<button class="row yomas" data-a="tienda"><span class="gi">'+ic("star")+'</span><span class="n"><b>Tienda</b><small>Tus monedas, corazones y premios</small></span>'+ic("right")+'</button>')+
   '<button class="row yomas" data-a="irMas"><span class="gi">'+ic("gear")+'</span><span class="n"><b>Ajustes y más</b><small>Avisos, aspecto, Scaeli+ y cuenta</small></span>'+ic("right")+'</button>'+
   /* 2.30 (Lorenzo: «arreglar dónde se muestra el personaje»): en Yo, el personaje parado en su escena como en Hoy (sin el óvalo),
      y debajo el editor por pestañas (Cuerpo, Pelo, Ropa, Compañía) en vez de una lista larguísima */
   (()=>{ const fi=fondoActual()||momento(); return '<div class="card big confondo yohero'+(mascota()?' conmasc':'')+'" id="pjsec"><i class="bg2" style="background-image:url(\''+ilu(fi)+'\')"></i><img class="bg" src="'+ilu(fi)+'" alt=""><span class="sh"></span>'+personajeHTML("vivo","south",256)+mascotaHTML(128)+'<button class="fondolap" data-a="fondoElegir" aria-label="Cambiar el fondo">'+ic("image")+'<span>Fondo</span></button></div>'; })()+
   '<div class="seg yotabs" role="tablist">'+YO_TABS.map(x=>'<button role="tab" data-a="yoTab" data-p="'+x[0]+'" aria-pressed="'+(yoTabSel===x[0])+'">'+x[1]+'</button>').join("")+'</div>'+
   '<div class="card opt yoed">'+
    yoPan("cuerpo",
     '<div class="eyebrow">Soy</div><div class="seg">'+[["m","Varón"],["f","Mujer"]].map(x=>'<button data-a="pjSet" data-p="sx|'+x[0]+'" aria-pressed="'+(P.sx===x[0])+'">'+x[1]+'</button>').join("")+'</div>'+
     '<div class="eyebrow">Estado de vida</div>'+chips("estado",est,estV).replace('<div class="chips">','<div class="chips estado">')+
     /* 2.3: la edad del personaje (niño, joven, adulto, mayor) */
     (OP.edades&&OP.edades.length>1?'<div class="eyebrow">Edad</div><div class="seg edad">'+OP.edades.map(x=>'<button data-a="pjSet" data-p="edad|'+x[0]+'" aria-pressed="'+(P.edad===x[0])+'">'+esc(x[1])+'</button>').join("")+'</div>':'')+
     '<div class="eyebrow">Piel</div><div class="sw piel">'+PJ.TONOS.map(t=>'<button data-a="pjSet" data-p="tono|'+t[0]+'" aria-pressed="'+(P.tono===t[0])+'" aria-label="'+esc(t[1])+'" title="'+esc(t[1])+'" style="background:'+t[2]+'"></button>').join("")+'</div>'+
     '<div class="eyebrow">Altura</div><div class="seg">'+PJ.ALTURAS.map(x=>'<button data-a="pjSet" data-p="alt|'+x[0]+'" aria-pressed="'+(P.alt===x[0])+'">'+x[1]+'</button>').join("")+'</div>'+
     '<label class="f" style="margin-top:6px">Cómo te llamás<input type="text" data-nombre value="'+esc(raw.nombre||"")+'" placeholder="'+esc(user&&user.displayName||"Tu nombre")+'" maxlength="24"></label>'
    )+yoPan("pelo",
     (OP.peinados.length<2?'':'<div class="eyebrow">Peinado</div>'+chips("peinado",OP.peinados,P.peinado))+
     (OP.pelos.length?'<div class="eyebrow">Color de pelo'+(esPlus()?'':' · Scaeli+')+'</div>'+swPlus("cpelo",OP.pelos,P.pelo):'')+
     /* 2.6: caras y barbas del joven (capas de PixelLab sobre la cara de siempre) */
     (OP.caras.length?'<div class="eyebrow">Cara</div>'+chips("cara",OP.caras,P.cara):'')+
     (OP.barbas.length?'<div class="eyebrow">Barba</div>'+chips("barba",OP.barbas,P.barba):'')
    )+yoPan("ropa",
     '<div class="eyebrow">Ropa</div>'+ropa(x=>cons?esCons(x):(!esCons(x)||P.tipo===x[0]))+
     (P.color&&OP.colores.length>1?'<div class="eyebrow">Color</div><div class="sw">'+OP.colores.map(c=>'<button data-a="pjSet" data-p="prenda|'+P.tipo+':'+c[0]+'" aria-pressed="'+(P.color===c[0])+'" aria-label="'+esc(c[1])+'" title="'+esc(c[1])+'" style="background:'+c[2]+'"></button>').join("")+'</div>':'')+
     /* 2.13: colores de pelo y de pantalón (Scaeli+; el castaño y el jean, para todos) */
     (OP.pants.length?'<div class="eyebrow">Pantalón'+(esPlus()?'':' · Scaeli+')+'</div>'+swPlus("pant",OP.pants,P.pant):'')
    )+yoPan("comp",
     '<div class="eyebrow">Acompañante · Scaeli+</div><div class="chips mascs">'+[["no","Ninguno"]].concat(ACOMPS).map(m=>'<button data-a="acompSet" data-p="'+m[0]+'" aria-pressed="'+((mascota()||"no")===m[0])+'"'+(m[0]!=="no"&&!esPlus()?' class="lock"':'')+'>'+(m[0]==="no"?'':'<img src="assets/acompanantes/'+m[0]+'.png" alt="" width="28" height="28">')+esc(m[1])+(m[0]!=="no"&&!esPlus()?' '+ic("lock"):'')+'</button>').join("")+'</div>'+
     '<p class="hint" style="margin:10px 0 0">Caminan con vos, al lado de tu personaje. Los ves grandes en la Tienda.</p>')+
   '</div>'+
   '<div class="sect">Se gana jugando Scaeli</div><div class="tiles">'+
   '<div class="tile lock"><div class="ic">'+ic("lock")+'</div><b>Vestimentas de santos</b><small class="l">San Francisco, Carlo Acutis, Teresita…</small></div>'+
   '<div class="tile lock"><div class="ic">'+ic("lock")+'</div><b>Sets y caminos</b><small class="l">Caballero, monje, predicador, pontífice</small></div>'+
   '</div>'+juegoPronto()+
   '<div class="card"><div class="eyebrow" style="margin-bottom:10px">Tus logros</div>'+logrosHTML(true)+'</div>'+
   rangoHTML()+premiosHTML()+caminoHTML(st)+intencionesHTML(); }

/* 2.6 · Avisos de Scaeli (push): los activa cada uno acá; los manda Lorenzo desde Firebase → Messaging. Solo web por ahora
   (en la app nativa hace falta el plugin de push de Capacitor y google-services.json). En iPhone solo con la app instalada. */
const pushPosible=()=>!esNativo()&&typeof Notification!=="undefined"&&"serviceWorker" in navigator&&"PushManager" in window||(!esNativo()&&pushFaltaInstalar());
const pushFaltaInstalar=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)&&!navigator.standalone;
/* 2.12: cuando el teléfono tiene los avisos negados para Scaeli, decir dónde se cambian (en iPhone no es en Safari sino en Ajustes) */
const esIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent);
const avBloqTxt=()=>esIOS()?"Los avisos están apagados para Scaeli. En el iPhone: Ajustes → Notificaciones → Scaeli → Permitir notificaciones. Si Scaeli no aparece ahí, borrá el ícono de la pantalla de inicio y volvé a agregarlo desde Safari"
  :/Android/.test(navigator.userAgent)?"Los avisos están bloqueados para Scaeli: tocá el candado al lado de la dirección (o Ajustes de la app) → Notificaciones → Permitir"
  :"Los avisos están bloqueados para Scaeli: permitilos en la configuración del navegador (el candado al lado de la dirección)";
const pushOn=()=>lsGet("daily_push")==="1"&&typeof Notification!=="undefined"&&Notification.permission==="granted";
const pushLlega=(n)=>{ if(n&&(n.title||n.body)) toast((n.title?n.title+(n.body?": ":""):"")+(n.body||"")); };
async function pushEncender(callado){ const r=await pushActivar(pushLlega);
  if(r.ok){ lsSet("daily_push","1"); lsSet("daily_push_t",r.token); try{ await backend.setDoc("daily_settings/push",{on:true,t:r.token,f:hoy(),ua:navigator.userAgent.slice(0,120)}); }catch(e){} if(!callado) toast("Avisos de Scaeli activados"); }
  else if(!callado) toast(r.err==="bloqueado"?avBloqTxt():r.err==="nosoporta"?"Este navegador no permite avisos":r.err==="permiso"?"Sin tu permiso no podemos avisarte":"No se pudieron activar los avisos. Probá de nuevo con conexión");
  render(); return !!r.ok; }
const swt=(a,on,lab,p)=>'<button class="swt" role="switch" aria-checked="'+!!on+'" aria-label="'+esc(lab)+'" data-a="'+a+'"'+(p?' data-p="'+p+'"':'')+'></button>';
/* 2.11 · le cuenta al servidor de avisos qué recordatorios querés, a qué hora y si querés los mensajes del grupo (o lo da de baja).
   Solo en la web con cuenta; se repite si algo cambia o una vez por día (así el servidor sabe que el teléfono sigue usando la app). */
let avSyncT=null;
function avisosSync(forzar){ clearTimeout(avSyncT); avSyncT=setTimeout(()=>avisosSyncYa(forzar),600); }
async function avisosSyncYa(forzar){ if(esNativo()||!AVISOS_URL||!backend||backend.mode==="local") return;
  const R=recordatorios, tok=lsGet("daily_push_t"), quiere=R.on&&pushOn()&&!!tok, items={};
  if(quiere) REC_TIPOS.forEach(([k])=>{ if(R[k].on) items[k]=R[k].h; });
  let tz="America/Argentina/Buenos_Aires"; try{ tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz; }catch(e){}
  const cuerpo=quiere?{token:tok,tz,items,gr:R.gr,bloq:(profile&&profile.bloq)||[],plat:/iPhone|iPad/.test(navigator.userAgent)?"ios":"web"}:null;
  const clave=cuerpo?JSON.stringify(cuerpo):"", ant=lsGet("daily_avisos_k")||"", antF=+(lsGet("daily_avisos_f")||0);
  if(!cuerpo&&!ant) return; if(!forzar&&clave===ant&&Date.now()-antF<20*36e5) return;
  try{ const it=await idToken(); if(!it) return; let baja=null; if(!cuerpo){ try{ baja=JSON.parse(ant).token; }catch(e){} if(!baja){ lsSet("daily_avisos_k",null); return; } }
    const r=await fetch(AVISOS_URL+(cuerpo?"/suscribir":"/baja"),{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+it},body:JSON.stringify(cuerpo||{token:baja})});
    if(r.ok){ lsSet("daily_avisos_k",cuerpo?clave:null); lsSet("daily_avisos_f",String(Date.now())); } }catch(e){} }
/* al abrir la app: si los avisos están prendidos y ya hay permiso, renueva el token del dispositivo (sin preguntar nada) y se lo pasa al servidor */
async function avisosArrancar(){ if(esNativo()||!backend||backend.mode==="local"||navigator.webdriver) return;
  if(recordatorios.on&&typeof Notification!=="undefined"&&Notification.permission==="granted") await pushEncender(true); avisosSync(); }
/* avisar a los demás del grupo que escribiste (el servidor comprueba que el mensaje es tuyo y que sos miembro) */
async function avisarGrupo(gid,ref){ try{ if(!AVISOS_URL||!ref||!ref.id||!backend||backend.mode==="local") return; const it=await idToken(); if(!it) return;
  await fetch(AVISOS_URL+"/grupo",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+it},body:JSON.stringify({gid,mid:ref.id})}); }catch(e){} }
function recordatoriosHTML(){ const R=recordatorios, nat=esNativo(), local=backend&&backend.mode==="local";
  const sinPush=!nat&&!(typeof Notification!=="undefined"&&"serviceWorker" in navigator&&"PushManager" in window), bloq=!nat&&typeof Notification!=="undefined"&&Notification.permission==="denied";
  const estado=nat?(R.on?"Activados":"Desactivados"):pushFaltaInstalar()?"En iPhone, primero agregá Scaeli a la pantalla de inicio":local?"Entrá con tu cuenta para recibirlos con la app cerrada":sinPush?"Este navegador no permite avisos":bloq?(esIOS()?"Apagados en el iPhone: mirá abajo cómo activarlos":"Bloqueados: mirá abajo cómo activarlos"):R.on&&pushOn()?"Activados en este teléfono":R.on?"Tocá para activarlos en este teléfono":"Desactivados";
  return '<div class="card recc"><div class="eyebrow">Recordatorios</div><p class="hint" style="margin:6px 0 10px">'+(nat?'Avisos del teléfono, aunque la app esté cerrada (también las tareas con hora).':'Llegan aunque la app esté cerrada, a la hora que elijas.'+(pushFaltaInstalar()?' En iPhone hace falta tener Scaeli en la pantalla de inicio: en Safari tocá Compartir y después «Agregar a inicio», y abrila desde ese ícono.':''))+'</p>'+
   (bloq&&!pushFaltaInstalar()?'<div class="recbloq"><b>Cómo activarlos</b>'+(esIOS()?'<p>1. Abrí <b>Ajustes</b> del iPhone → <b>Notificaciones</b>.</p><p>2. Buscá <b>Scaeli</b> y prendé <b>Permitir notificaciones</b>.</p><p>3. Volvé acá y tocá <b>Avisos</b>.</p><p class="muted">Si Scaeli no aparece en la lista: mantené apretado el ícono de Scaeli en la pantalla de inicio → <b>Eliminar</b>, abrí daily.scaeli.com.ar en Safari, Compartir → <b>Agregar a inicio</b>, abrila desde el ícono nuevo y tocá Avisos. Tu cuenta y tus datos no se pierden.</p>'
      :'<p>'+esc(avBloqTxt())+'. Después volvé acá y tocá <b>Avisos</b>.</p>')+'</div>':'')+
   '<div class="list recl'+(R.on&&(nat||pushOn()||local||!AVISOS_URL)?'':' apag')+'"><div class="row"><div class="n"><b>Avisos</b><small>'+estado+'</small></div>'+swt("recOn",R.on&&(nat||pushOn()||local||!AVISOS_URL),"Avisos")+'</div>'+
   REC_TIPOS.map(([k,t,,s])=>'<div class="row recit"><div class="n"><b>'+t+'</b><small>'+s+'</small></div><input type="time" data-rec="'+k+'" value="'+esc(R[k].h)+'" aria-label="Hora: '+t+'">'+swt("recTipo",R[k].on,"Aviso: "+t,k)+'</div>').join("")+
   (nat?'':'<div class="row"><div class="n"><b>Mensajes del grupo</b><small>Cuando alguien escribe en tu grupo</small></div>'+swt("recGr",R.gr,"Avisos de los mensajes del grupo")+'</div>')+'</div>'+
   (!nat&&!local&&AVISOS_URL&&R.on&&pushOn()?'<button class="ghost g recprueba" data-a="avisoPrueba">'+ic("bell")+' Mandarme un aviso de prueba</button>':'')+'</div>'; }
function renderMas(){ const claro=document.documentElement.getAttribute("data-theme")==="light";
  return cab("Más","Ajustes",'<button class="iconbtn" data-a="irYo" aria-label="Volver a Yo">'+ic("left")+'</button>')+
   recordatoriosHTML()+
   '<button class="card plusmas" data-a="plus"><span class="plus-tag">Scaeli<b>+</b></span><span class="n"><b>'+(esPlus()?"Scaeli+ activo":"Scaeli+")+'</b><small>'+(esPlus()?"Caminos de oración, audio, grupos y diario sin límites":"Caminos de oración, audio, grupos y diario sin límites · desde USD 1,67 por mes")+'</small></span>'+ic("right")+'</button>'+
   '<div class="card list"><div class="row"><div class="n"><b>Ayudar a Scaeli</b><small>Una donación para sostener el proyecto</small></div><button class="ghost g" data-a="donarVer">'+ic("heart")+' Donar</button></div></div>'+
   /* 2.10: modo sobrio (sin personaje ni juego) y el ranking de grupos, opcional */
   '<div class="card list"><div class="row"><div class="n"><b>Modo sobrio</b><small>Sin personaje, rango ni juegos: solo la oración</small></div>'+swt("sobrioSet",sobrio(),"Modo sobrio")+'</div>'+
   (sobrio()?'':'<div class="row"><div class="n"><b>Mostrar el ranking de grupos</b><small>La constancia de tu grupo junto a la de los demás. No mide la santidad de nadie</small></div>'+swt("rankOff",!(profile&&profile.rankOff),"Mostrar el ranking de grupos")+'</div>')+
   '<div class="row"><div class="n"><b>Modo negro</b><small>Fondo oscuro, para rezar de noche</small></div>'+swt("tema",!claro,"Modo negro")+'</div>'+   /* 2.49: pergamino es el principal */
   '<div class="row"><div class="n"><b>Vibración</b><small>Un toque corto al marcar y al completar el día</small></div>'+swt("vibrarSet",vibraOn(),"Vibración")+'</div>'+
   '<div class="row"><div class="n"><b>Festejos</b><small>El brillito, el personaje que salta y el escudo nuevo</small></div>'+swt("festejosSet",festejosOn(),"Festejos")+'</div>'+
   '<div class="row"><div class="n"><b>Oraciones en latín</b><small>Las que tienen versión en latín se abren así</small></div>'+swt("prefLat",profile&&profile.lat,"Oraciones en latín")+'</div>'+
   '<div class="row"><div class="n"><b>Compartir mi actividad</b><small>Tu grupo ve qué rezaste, nunca lo que escribiste</small></div>'+swt("actOff",!(profile&&profile.actOff),"Compartir mi actividad")+'</div>'+
   '<div class="row"><div class="n"><b>Exportar mis datos</b><small>Un archivo con todo lo tuyo</small></div><button class="ghost g" data-a="exportar">Exportar</button></div>'+
   '<div class="row"><div class="n"><b>Importar</b><small>Desde un archivo exportado</small></div><button class="ghost g" data-a="importar">Importar</button><input type="file" id="impFile" accept="application/json" hidden></div></div>'+
   /* 2.2.6: el acceso a Scaeli Fit queda oculto por ahora (pedido de Lorenzo); para volver, poner FIT_VISIBLE=true */
   (FIT_VISIBLE?'<div class="card list"><div class="row"><div class="n"><b>Scaeli Fit</b><small>Ordenar el cuerpo desde la templanza</small></div><a class="ghost g" href="https://ldiazvidela.github.io/scaeli-fit/" target="_blank" rel="noopener">Abrir</a></div></div>':'')+(sobrio()?'':juegoPronto())+
   '<div class="card list"><div class="row"><div class="n"><b>'+(backend&&backend.mode==="firestore"?esc(user.displayName||user.email||"Tu cuenta"):"Sin cuenta")+'</b><small>'+(backend&&backend.mode==="firestore"?"Guardado en tu cuenta de Google":"Guardado solo en este dispositivo")+'</small></div>'+(backend&&backend.mode==="firestore"?'<button class="ghost g" id="logout">'+ic("out")+' Salir</button>':'<button class="ghost g" id="login" data-q="google">'+LOGO_GOOGLE+' Entrar</button>')+'</div>'+
     (backend&&backend.mode==="firestore"?'<div class="row"><div class="n"><b>Borrar mis datos de Daily</b><small>Tu cuenta sigue</small></div><button class="ghost g" data-a="borrar" data-p="datos">Borrar</button></div><div class="row"><div class="n"><b>Borrar mi cuenta</b><small>La cuenta y todos sus datos</small></div><button class="ghost g peligro" data-a="borrar" data-p="cuenta">Borrar</button></div>'
       :'<div class="row"><div class="n"><b>Borrar mis datos</b><small>Lo guardado en este dispositivo</small></div><button class="ghost g peligro" data-a="borrar" data-p="datos">Borrar</button></div>')+
     '<div class="row"><div class="n"><b>Política de privacidad</b><small>Qué guardamos y para qué</small></div><a class="ghost g" href="privacidad.html" target="_blank" rel="noopener">Leer</a></div>'+
     '<div class="row"><div class="n"><b>Términos de uso</b><small>Incluye Scaeli+</small></div><a class="ghost g" href="terminos.html" target="_blank" rel="noopener">Leer</a></div>'+
     /* 2.2.1: botón de arrepentimiento y de baja (Res. 424/2020), sin pedir cuenta; solo en la web y con los cobros activos */
     (PAGOS_WEB&&!esNativo()?'<div class="row"><div class="n"><b>Botón de arrepentimiento</b><small>10 días corridos desde el pago para arrepentirte</small></div><a class="ghost g" href="arrepentimiento.html" target="_blank" rel="noopener">Abrir</a></div>'+
       '<div class="row"><div class="n"><b>Botón de baja</b><small>Cancelar Scaeli+ pagado desde la web</small></div><a class="ghost g" href="baja.html" target="_blank" rel="noopener">Abrir</a></div>':'')+
     '<div class="row"><div class="n"><b>Créditos y licencias</b><small>De dónde viene cada texto</small></div><button class="ghost g" data-a="creditos">Ver</button></div></div>'+
   '<p class="hint" style="text-align:center">Scaeli Daily '+VERSION+' · Biblias de Torres Amat y Platense</p>'; }

/* ── 2.1: créditos y licencias: de dónde viene cada texto y cada recurso ── */
const CREDITOS=[
 ["La Biblia y las lecturas de la Misa","Dos traducciones católicas, a elección (en la Biblia o al pie de las lecturas). Por defecto, la Biblia de Torres Amat: traducción de la Vulgata al castellano de Félix Torres Amat (1823-1825), en dominio público; texto digital de credobiblestudy.com, tomado del proyecto Iter Catholicum. La otra, la Biblia Platense."],
 ["La Biblia Platense","Traducción de Mons. Juan Straubinger (La Plata, 1948-1951). Además de poder elegirse para la Biblia y las lecturas, es el texto de la Palabra del día, de las meditaciones del Rosario, de la Lectio y de los cánticos (Magníficat, Benedictus y Nunc dimittis)."],
 ["Las citas de las lecturas del día","Las citas (qué lectura toca cada día) se toman de Evangelizo.org. El texto que se lee en la app es siempre el de la Biblia de Torres Amat o el de la Platense."],
 ["Liturgia de las Horas","No está copiada en la app: cada Hora se abre en liturgiadelashoras.github.io, en tu navegador."],
 ["Novenas, examen y caminos","Texto propio de Scaeli, con lecturas de la Biblia Platense. El Te Deum, el Ven, Espíritu Creador y la oración del Regina caeli son traducciones propias del latín. Más novenas, en Catholic.net (se abre en tu navegador)."],
 ["Oraciones de siempre","Las oraciones tradicionales de la Iglesia (Padrenuestro, Avemaría, Credo, Salve, Yo confieso, Pésame y otras), de uso común, y sus textos latinos."],
 ["Biblioteca","Para leer en la app: los Ejercicios espirituales de San Ignacio (texto autógrafo) y la Imitación de Cristo (trad. P. Juan Eusebio Nieremberg, siglo XVII), de dominio público. Las obras de Santa Teresa de Jesús y San Juan de la Cruz se abren en archive.org, en ediciones de 1915 y 1912."],
 ["Ilustraciones y personajes","Pixel art hecho para Scaeli con PixelLab, con todos los derechos para Scaeli. Los marcos de las cartas, el dorso, el sobre, la portada del álbum y los peinados nuevos del personaje se hicieron con Gemini (Google) para Scaeli."],
 ["Tipografías","Inter (The Inter Project Authors), Cinzel (The Cinzel Project Authors) y Cormorant Garamond (The Cormorant Project Authors), con licencia SIL Open Font License 1.1. Van guardadas en la app."],
 ["Programas","Firebase (Google) para las cuentas y el guardado, con licencia Apache 2.0. En los teléfonos, Capacitor (licencia MIT) y RevenueCat para las compras."],
 ["Scaeli Daily","© Scaeli. Todos los derechos reservados sobre el diseño, el código y los textos propios."]];
function shCreditos(){ return shTop("Créditos y licencias","De dónde viene cada cosa")+'<div class="scroll"><div class="list">'+CREDITOS.map(x=>'<div class="row"><div class="n"><b>'+esc(x[0])+'</b><small style="white-space:normal">'+esc(x[1])+'</small></div></div>').join("")+'</div></div><button class="primary ink" data-a="cerrar">Volver</button>'; }


/* ── la Biblia: Biblia Platense (Mons. Juan Straubinger, La Plata, 1948), un archivo por libro en biblia/ (herramientas/biblia.py) ── */
const BIB={idx:null,lib:{},cargando:{}};
const BIB_K="daily_biblia";
function bibGuardado(){ try{ return JSON.parse(localStorage.getItem(BIB_K)||"null"); }catch(e){ return null; } }
function bibUltima(){ const g=bibGuardado(); if(!g||!BIB.idx) return ""; const L=BIB.idx.find(x=>x.id===g.b); return L?L.n+" "+g.c:""; }
const bibURL=f=>(trad()==="ta"?"biblia-ta/":"biblia/")+f;   // vienen adentro de la app: se leen sin internet
async function bibIndice(){ if(BIB.idx) return BIB.idx; if(!BIB.cargando.idx) BIB.cargando.idx=fetch(bibURL("indice.json")).then(r=>r.json()).then(j=>{ BIB.idx=j; return j; }); return BIB.cargando.idx; }
async function bibLibro(id){ if(BIB.lib[id]) return BIB.lib[id]; if(!BIB.cargando[id]) BIB.cargando[id]=fetch(bibURL(id+".json")).then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(j=>{ BIB.lib[id]=j; return j; }).catch(e=>{ delete BIB.cargando[id]; throw e; }); return BIB.cargando[id]; }
bibIndice().catch(()=>{});
/* los Salmos: esta Biblia los numera como la Vulgata; también se muestra (y se busca) la numeración de hoy */
function salmoHoy(v){ return v<=8||v>=148?String(v):v===9?"9-10":v<=112?String(v+1):v===113?"114-115":v<=115?"116":v<=145?String(v+1):"147"; }
function salmoVulg(h){ return h<=8||h>=148?h:h<=10?9:h<=113?h-1:h<=115?113:h===116?114:h<=146?h-1:146; }
const GRUPOS_AT=["Pentateuco","Históricos","Sapienciales","Proféticos"], GRUPOS_NT=["Evangelios","Hechos","Cartas","Apocalipsis"];
function bibBuscarLibro(t){ const q=sinTilde(t).replace(/\./g,"").replace(/\s+/g," ").trim(); if(!q||!BIB.idx) return null;
  const sin=x=>sinTilde(x).replace(/\s+/g,""), qq=q.replace(/\s+/g,"");
  return BIB.idx.find(b=>sin(b.a)===qq)||BIB.idx.find(b=>sin(b.n)===qq)||BIB.idx.find(b=>sin(b.n).startsWith(qq)&&qq.length>=2)||null; }
function bibReferencia(t){ const m=sinTilde(t).trim().match(/^((?:[123]\s*)?[a-zñ][a-zñ\s.]*?)\s*(\d+)(?:\s*[,:.]\s*(\d+)(?:\s*-\s*(\d+))?)?$/); if(!m) return null;
  const b=bibBuscarLibro(m[1]); if(!b) return null; let c=+m[2]; if(b.id==="Ps") c=salmoVulg(c); if(c<1||c>b.k) return null; return {b:b.id,c,v:m[3]?+m[3]:0}; }
function bibAbrir(b,c,v){ try{ localStorage.setItem(BIB_K,JSON.stringify({b,c})); }catch(e){}
  sheet.m="leer"; sheet.b=b; sheet.c=c; sheet.v=v||0; renderSheet(); }
function shBiblia(){ const m=sheet.m||"libros";
  if(!BIB.idx){ bibIndice().then(()=>renderSheet()).catch(()=>{ sheet.err="No se pudo abrir la Biblia. Revisá la conexión."; renderSheet(); }); return shTop("La Biblia")+'<p class="hint">'+(sheet.err?esc(sheet.err):"Abriendo…")+'</p>'; }
  const buscador='<form class="bibq" data-f="bibBuscar"><input type="search" id="bibQ" placeholder="Jn 3,16 · Sal 23 · palabra" value="'+esc(sheet.q||"")+'" enterkeyhint="search" autocomplete="off"><button class="primary" type="submit" aria-label="Buscar">Buscar</button></form>';
  if(m==="libros"){ const g=bibGuardado(), gL=g&&BIB.idx.find(x=>x.id===g.b);
    const grupo=(t,gs)=>'<div class="sect">'+t+'</div>'+gs.map(gn=>'<div class="bibg"><small>'+gn+'</small><div class="bibl">'+BIB.idx.filter(b=>b.g===gn).map(b=>'<button data-a="bibLibro" data-p="'+b.id+'">'+esc(b.n)+'</button>').join("")+'</div></div>').join("");
    return shTop("La Biblia",trad()==="ta"?"Biblia de Torres Amat · 1823":"Biblia Platense · Mons. Juan Straubinger")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("biblia")+'" alt=""><span class="g"></span></div>'+buscador+
     (gL?'<button class="card lhnow" data-a="bibIr" data-p="'+g.b+'|'+g.c+'"><span class="n"><span class="eyebrow">Seguir leyendo</span><b>'+esc(gL.n)+' '+(g.b==="Ps"?salmoHoy(g.c):g.c)+'</b></span>'+ic("right")+'</button>':'')+
     grupo("Antiguo Testamento",GRUPOS_AT)+grupo("Nuevo Testamento",GRUPOS_NT)+'<div class="eyebrow" style="margin-top:18px">Traducción</div>'+tradSeg()+'<p class="hint" style="margin-top:10px">'+(trad()==="ta"?"Biblia de Torres Amat: traducción católica de la Vulgata al castellano, del obispo Félix Torres Amat (1823-1825), con los 73 libros.":"Biblia Platense o Biblia Comentada, traducción católica hecha en La Plata por Mons. Juan Straubinger (1948).")+' Los Salmos llevan la numeración de esta Biblia y, entre paréntesis, la de hoy.</p></div>'+
     '<button class="primary ink" data-a="cerrar">Volver</button>'; }
  if(m==="caps"){ const b=BIB.idx.find(x=>x.id===sheet.b);
    return shTop(esc(b.n),b.k+(b.k===1?" capítulo":" capítulos"))+'<div class="scroll"><div class="bibcaps">'+Array.from({length:b.k},(_,i)=>'<button data-a="bibIr" data-p="'+b.id+'|'+(i+1)+'">'+(b.id==="Ps"?salmoHoy(i+1):i+1)+'</button>').join("")+'</div></div>'+
     '<button class="ghost g" data-a="bibVolver" style="justify-content:center;height:48px">'+ic("left")+' Libros</button>'; }
  if(m==="leer"){ const b=BIB.idx.find(x=>x.id===sheet.b), L=BIB.lib[sheet.b], c=sheet.c;
    if(!L){ bibLibro(sheet.b).then(()=>renderSheet()).catch(()=>{ sheet.err="No se pudo abrir este libro. Revisá la conexión."; renderSheet(); }); return shTop(esc(b.n+" "+c))+'<p class="hint">'+(sheet.err?esc(sheet.err):"Abriendo…")+'</p>'; }
    const vs=L.c[c-1]||[], tt=L.t||{}, nom=b.id==="Ps"?"Salmo "+c+(salmoHoy(c)!==String(c)?" ("+salmoHoy(c)+")":""):b.n+" "+c;
    const cuerpo=vs.map((t,i)=>{ const v=i+1, tit=tt[c+":"+v]; return (tit?'<h4 class="bibtit">'+esc(tit)+'</h4>':'')+(t?'<p id="bv'+v+'" class="'+(sheet.v===v?"marcado":"")+'"><sup>'+v+'</sup>'+esc(t)+'</p>':''); }).join("");
    if(sheet.v) setTimeout(()=>{ const e=$("#bv"+sheet.v); if(e) e.scrollIntoView({block:"center"}); },30);
    return shTop(esc(nom),'<button class="lnk" data-a="bibCaps" data-p="'+b.id+'" style="padding:0;font-size:12px">'+esc(b.n)+' · capítulos</button>')+'<div class="scroll biblia">'+cuerpo+'</div>'+
     '<div class="grid2"><button class="ghost g" data-a="bibIr" data-p="'+b.id+'|'+(c-1)+'"'+(c<=1?" disabled":"")+'>'+ic("left")+' '+(c>1?(b.id==="Ps"?salmoHoy(c-1):c-1):"")+'</button><button class="ghost g" data-a="bibIr" data-p="'+b.id+'|'+(c+1)+'"'+(c>=b.k?" disabled":"")+' style="justify-content:flex-end">'+(c<b.k?(b.id==="Ps"?salmoHoy(c+1):c+1):"")+' '+ic("right")+'</button></div>'; }
  if(m==="buscar"){ const R=sheet.res||[], q=sheet.q||"";
    const recorte=t=>{ const i=sinTilde(t).indexOf(sinTilde(q)); if(t.length<=150||i<60) return t.length>150?t.slice(0,150)+"…":t; const a=Math.max(0,i-60); return "…"+t.slice(a,a+150)+(a+150<t.length?"…":""); };
    const marca=t=>{ const i=sinTilde(t).indexOf(sinTilde(q)); return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length)); };
    return shTop("Buscar en la Biblia",sheet.busy?"Buscando… "+(sheet.prog||0)+" de "+BIB.idx.length+" libros":R.length?(R.length>=200?"Más de 200 versículos; se muestran los primeros":R.length+(R.length===1?" versículo":" versículos")):"")+'<div class="scroll">'+buscador+
     (R.length?'<div class="list">'+R.map(r=>'<button class="food" data-a="bibIr" data-p="'+r.b+'|'+r.c+'|'+r.v+'"><div><b>'+esc(r.n)+' '+(r.b==="Ps"?salmoHoy(r.c):r.c)+', '+r.v+'</b><br><small class="bibres">'+marca(recorte(r.t))+'</small></div></button>').join("")+'</div>':(!sheet.busy?'<p class="empty">No aparece esa palabra. Probá con otra, o buscá por cita: «Lc 15», «Sal 23», «1 Cor 13,4».</p>':''))+'</div>'+
     '<button class="ghost g" data-a="bibVolver" style="justify-content:center;height:48px">'+ic("left")+' Libros</button>'; }
  return ""; }
async function bibBuscarPalabra(q){ const t=sinTilde(q).trim(); if(t.length<3){ toast("Escribí al menos 3 letras"); return; }
  sheet.m="buscar"; sheet.q=q; sheet.res=[]; sheet.busy=true; sheet.prog=0; renderSheet(); const yo=sheet;
  for(const b of BIB.idx){ if(sheet!==yo) return; let L; try{ L=await bibLibro(b.id); }catch(e){ continue; }
    L.c.forEach((vs,ci)=>vs.forEach((tx,vi)=>{ if(yo.res.length<200&&tx&&sinTilde(tx).includes(t)) yo.res.push({b:b.id,n:b.n,c:ci+1,v:vi+1,t:tx}); }));
    yo.prog++; if(yo.prog%8===0&&sheet===yo) renderSheet(); if(yo.res.length>=200) break; }
  if(sheet===yo){ yo.busy=false; renderSheet(); } }


/* ══ Scaeli+ : la suscripción (tu progreso y tus virtudes, caminos guiados) y las donaciones ══
   Lo esencial de la oración es gratis siempre. Se compra solo desde la app de las tiendas (RevenueCat, js/nativo.js). */
const PLUS_EQUIPO=["lorenzodiazvidela@gmail.com"];          // acceso completo para probar (dueño del proyecto)
/* Scaeli+ compartido con Scaeli Fit (docs/SCAELI_PLUS_COMPARTIDO.md): la fuente de verdad es users/{uid}/settings/plus.
   RevenueCat y localStorage quedan solo de respaldo. Los códigos viven en codes/{CODIGO} y se canjean solo en la web. */
let plusTienda=(()=>{ try{ return localStorage.getItem("daily_plus_tienda")==="1"; }catch(e){ return false; } })();
let plusDoc=null, plusBE=null;
const lsGet=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, lsSet=(k,v)=>{ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} };
const delEquipo=()=>!!(user&&user.email&&PLUS_EQUIPO.includes(String(user.email).toLowerCase()));
const plusPrueba=()=>!esNativo()&&lsGet("daily_plus_prueba")==="1";
const plusDocActivo=()=>!!(plusDoc&&plusDoc.active===true&&(plusDoc.until==null||String(plusDoc.until)>=hoy()));
function esPlus(){ if(lsGet("daily_plus_como_gratis")==="1") return false; return plusDocActivo()||plusTienda||delEquipo()||plusPrueba(); }
async function plusEscribir(doc){ if(!plusBE) return; try{ await plusBE.escribir(doc); }catch(e){} }
/* al entrar: escuchar el documento; si es del equipo y no está anotado, anotarlo (source team, sin vencimiento) */
function plusEscuchar(){ if(!plusBE) return null; return plusBE.watch(d=>{ plusDoc=d; if(delEquipo()&&!(d&&d.active&&(d.source==="team"||d.source==="code"))) plusEscribir({active:true,source:"team",plan:null,since:hoy(),until:null}); render(); if(sheet) renderSheetQuieto(); }); }
async function plusRefrescar(){ if(!esNativo()) return; await comprasIniciar(user&&user.uid&&user.uid!=="local"?user.uid:undefined); const D=await comprasDetalle(); if(D===null) return; plusTienda=!!D.activo; lsSet("daily_plus_tienda",D.activo?"1":"0");
  if(D.activo) await plusEscribir({active:true,source:"store",plan:D.plan,since:(plusDoc&&plusDoc.since)||hoy(),until:D.until||null});
  else if(plusDoc&&plusDoc.source==="store"&&plusDoc.active&&plusDoc.until&&String(plusDoc.until)<hoy()) await plusEscribir({active:false});   // nunca se pisa un documento code o team
  render(); if(sheet) renderSheet(); }

/* las virtudes de cada hábito: la que eligió el usuario o, si no eligió, la que sugieren sus palabras */
function virtudSugerida(t){ const s=sinTilde(t); for(const [v,L] of PISTAS_VIRTUD) if(L.some(w=>s.includes(sinTilde(w)))) return v; return "caridad"; }
const virtudDe=h=>h.v||virtudSugerida(h.t);
const VNOM=k=>(VIRTUDES.find(x=>x[0]===k)||["","",""])[1];
function virtudesCuenta(dias){ const c={}; VIRTUDES.forEach(v=>c[v[0]]=0); const H=rutina.habitos||[];
  for(let i=0;i<dias;i++){ const hb=dayOf(addDays(hoy(),-i)).hb||{}; H.forEach(h=>{ const x=hb[h.id]; if(x&&x.p) c[virtudDe(h)]+=x.p; }); } return c; }
function radarSVG(c){ const K=VIRTUDES.map(v=>v[0]), mx=Math.max(1,...K.map(k=>c[k])), R=84, cx=120, cy=110, N=K.length;
  const pt=(i,r)=>{ const a=-Math.PI/2+i*2*Math.PI/N; return [cx+r*Math.cos(a),cy+r*Math.sin(a)]; };
  const anillo=f=>K.map((k,i)=>pt(i,R*f).map(n=>n.toFixed(1)).join(",")).join(" ");
  const forma=K.map((k,i)=>pt(i,R*Math.max(.06,c[k]/mx)).map(n=>n.toFixed(1)).join(",")).join(" ");
  return '<svg class="radar" viewBox="-24 0 288 220" role="img" aria-label="Tus virtudes">'+[1,.66,.33].map(f=>'<polygon points="'+anillo(f)+'" class="rg"/>').join("")+
   K.map((k,i)=>{ const [x,y]=pt(i,R); return '<line x1="'+cx+'" y1="'+cy+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="rl"/>'; }).join("")+
   '<polygon points="'+forma+'" class="rf"/>'+K.map((k,i)=>{ const [x,y]=pt(i,R+16); return '<text x="'+x.toFixed(1)+'" y="'+(y+4).toFixed(1)+'" text-anchor="middle" class="rt'+(c[k]?"":" cero")+'">'+VNOM(k)+'</text>'; }).join("")+'</svg>'; }
function barras(vals,max,etq){ return '<div class="barras">'+vals.map((v,i)=>'<div class="bcol"><i'+(v?'':' class="z"')+' style="height:'+Math.round(v/Math.max(1,max)*100)+'%"></i><small>'+etq(i)+'</small></div>').join("")+'</div>'; }

/* Tu progreso (Scaeli+) */
function shProgreso(){ if(!esPlus()) return shPlusPaywall("progreso");
  const c=virtudesCuenta(30), K=VIRTUDES.map(v=>v[0]), orden=[...K].sort((a,b)=>c[b]-c[a]), mas=orden.filter(k=>c[k]>0).slice(0,2), faltan=K.filter(k=>!c[k]);
  const lun=lunesDe(hoy()), sem=Array.from({length:12},(_,i)=>addDays(lun,-7*(11-i)));
  const hab=sem.map(l=>diasHabitoSemana(l)), rez=sem.map(l=>{ let n=0; for(let i=0;i<7;i++) if(rezoAlgo(dayOf(addDays(l,i)))) n++; return n; });
  const etq=i=>{ const d=parse(sem[i]); return i%3===0?d.getDate()+"/"+(d.getMonth()+1):""; };
  const anio=hoy().slice(0,4); let ros=0, ev=0, ex=0, dias=0, rmax=0, r=0;
  Object.keys(days).sort().forEach(k=>{ if(!/^\d{4}-\d\d-\d\d$/.test(k)) return; const d=days[k]; if(k.startsWith(anio)){ if(d.r) ros++; if(d.e) ev++; if(d.x) ex++; if(rezoAlgo(d)) dias++; } });
  { let s=addDays(hoy(),-400); while(s<=hoy()){ if(rezoAlgo(dayOf(s))){ r++; rmax=Math.max(rmax,r); } else r=0; s=addDays(s,1); } }
  return shTop("Tu progreso","Scaeli+ · los últimos tres meses")+'<div class="scroll">'+
   '<div class="card"><div class="eyebrow">Tus virtudes · últimos 30 días</div>'+((rutina.habitos||[]).length?radarSVG(c)+
     (mas.length?'<p class="texto chico"><b>Más trabajadas:</b> '+mas.map(VNOM).join(" y ")+'.</p>':'<p class="hint">Todavía no sumaste hábitos este mes.</p>')+
     (faltan.length?'<p class="texto chico"><b>Te faltan:</b> '+faltan.map(VNOM).join(", ")+'.</p><div class="sect" style="margin-top:16px">Para empezar</div>'+faltan.slice(0,2).map(k=>{ const V=VIRTUDES.find(x=>x[0]===k); return '<div class="vsug"><b>'+V[1]+'</b><small>'+esc(V[2])+'</small><div class="chips">'+V[3].map(t=>'<button data-a="habSugerido" data-p="'+k+'|'+esc(t)+'">'+ic("plus")+' '+esc(t)+'</button>').join("")+'</div></div>'; }).join(""):'<p class="texto chico">Estás trabajando las siete virtudes. ¡Seguí así!</p>')
     :'<p class="hint">Sumá hábitos en «Tu día» y acá vas a ver qué virtudes estás trabajando.</p>')+'</div>'+
   '<div class="card"><div class="eyebrow">Hábitos · días por semana</div>'+barras(hab,7,etq)+'</div>'+
   '<div class="card"><div class="eyebrow">Oración · días por semana</div>'+barras(rez,7,etq)+
     '<div class="stats"><span><b>'+racha()+'</b><small>racha actual</small></span><span><b>'+rmax+'</b><small>racha más larga</small></span><span><b>'+dias+'</b><small>días con Dios en '+anio+'</small></span></div>'+
     '<div class="stats"><span><b>'+ros+'</b><small>Rosarios</small></span><span><b>'+ev+'</b><small>Evangelios</small></span><span><b>'+ex+'</b><small>Exámenes</small></span></div></div>'+
   '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }

/* ── Grupos de perseverancia: invitás amigos, un desafío semanal en común, intenciones por las que rezan los demás, aliento y un ranking
   semanal con insignias. Cada miembro publica solo lo suyo (puntos de la semana, Rosarios, Evangelios, intención); el resto se calcula acá. ── */
let grupo={gid:null,meta:null,L:null,unsub:null,err:""}, grupoBE=null, gsyncT=null, gUltimo="", muro=[], muroUnsub=null, gExtra=[], extraUnsub=null;   /* 2.5: muro = solo el chat; gExtra = encuentros y cantos del grupo */
const RECORDATORIOS=["No se olviden de rezar el Evangelio hoy","Una decena del Rosario por el grupo antes de dormir","Acuérdense del examen a la noche","Mañana es domingo: ¿vamos a Misa?","Recen por las intenciones del grupo","Hoy ofrezcan algo chiquito por los demás","Vamos por el desafío de la semana, falta poco","¿Alguien se confiesa esta semana? Rezo por ustedes"];
const muroVisto=()=>+(lsGet("daily_muro_visto")||0);
const gPortada=()=>grupo.meta&&grupo.meta.portada?grupo.meta.portada:ilu("grupo");
const hace=t=>{ const m=Math.round((Date.now()-t)/60000); return m<1?"ahora":m<60?"hace "+m+" min":m<1440?"hace "+Math.round(m/60)+" h":m<2880?"ayer":"hace "+Math.round(m/1440)+" días"; };
const GRUPO_TOPE=12;
/* 2.2: con Scaeli+ podés estar en hasta 3 grupos. daily_settings/grupo {gid: el que ves, otros:[{gid,n}]}; tu ficha se publica en todos */
const GRUPOS_PLUS=10, GRUPOS_GRATIS=2; let gOtros=[], gOtrosSync={};   /* 2.6: gratis 2 grupos a la vez (antes 1); con Scaeli+ hasta 10 (antes 3) */
const gruposTope=()=>esPlus()?GRUPOS_PLUS:GRUPOS_GRATIS;
const misGrupos=()=>(grupo.gid?1:0)+gOtros.length;
async function grupoEntrar(gid,n){ const otros=grupo.gid&&grupo.gid!==gid&&grupo.meta?[{gid:grupo.gid,n:grupo.meta.n||""},...gOtros]:gOtros.slice();
  await backend.setDoc("daily_settings/grupo",{gid,otros:otros.filter(x=>x.gid!==gid).slice(0,GRUPOS_PLUS-1)}); }
async function grupoDejar(){ const [sig,...resto]=gOtros; await backend.setDoc("daily_settings/grupo",{gid:sig?sig.gid:null,otros:resto}); return sig||null; }
const DESAFIOS=[["r","Rosarios",3,"rosary"],["e","Evangelios",5,"book"],["d","Días con Dios",5,"flame"],["x","Exámenes del día",4,"check"],["o","Oraciones escritas",4,"pen"]];
/* 2.10: «Te espero en el ranking» compara; en su lugar (mismo número, así los alientos ya mandados se leen bien) va uno que acompaña */
const ALIENTOS=["¡Vamos, que podés!","Hoy rezo por vos","Una decena por vos","No aflojes, falta poco","Dios te ve y te quiere","Te acompaño con mi oración","Encendé la vela hoy"];
const MALAS=["puto","puta","mierda","pelotudo","pelotuda","boludo","boluda","forro","forra","culo","verga","pija","concha","carajo","hdp","sorete"];
const limpio=t=>{ const q=sinTilde(t); return !MALAS.some(w=>new RegExp("(^|[^a-z])"+w+"(s|$|[^a-z])").test(q)); };
const semanaDe=f=>lunesDe(f||hoy());
const nSemana=f=>Math.floor((parse(semanaDe(f))-parse("2024-01-01"))/864e5/7);
const desafioDe=f=>DESAFIOS[((nSemana(f)%DESAFIOS.length)+DESAFIOS.length)%DESAFIOS.length];
const puntosDia=f=>{ const d=dayOf(f); let c=0; Object.values(d.hb||{}).forEach(x=>{ c+=5*(x.m||0); }); return Math.max(0,xpDia(f)-c); };   // la misma experiencia de la app, menos las caídas
function statsSemana(lun){ const o={r:0,e:0,d:0,x:0,o:0,p:0,mi:0}; for(let i=0;i<7;i++){ const f=addDays(lun,i); if(f>hoy()) break; const d=dayOf(f); if(d.r) o.r+=Math.max(1,d.rn||1); if(d.e) o.e++; if(d.x) o.x++; if(rezoAlgo(d)) o.d++; const or=d.or||{}; if(or.m) o.o++; if(or.n) o.o++; o.p+=puntosDia(f)+misPts(f); if(f>=MIS_INICIO&&misDia(f).n===3) o.mi++; } return o; }
function miFicha(){ const P=PJ.normal(profile||{}), raw=profile||{}; const nom=(raw.nombre||(user&&user.displayName&&user.displayName.split(" ")[0])||(P.sx==="f"?"Peregrina":"Peregrino")).slice(0,24);
  const s={}; [0,1,2,3,4,5].forEach(i=>{ const l=addDays(semanaDe(),-7*i); s[l]=statsSemana(l); }); return {n:nom,av:{sx:P.sx,prenda:P.prenda,peinado:P.peinado},s,mh:{f:hoy(),n:misDia(hoy()).n},cs:album.t||{},act:actMia(),am:actAmMia(),rg:rangoPts().pts}; }
function grupoSync(){ if(!grupo.gid||!grupoBE||!grupo.meta) return; clearTimeout(gsyncT); gsyncT=setTimeout(async()=>{ const f=miFicha(), k=JSON.stringify(f); if(k===gUltimo) return; gUltimo=k; try{ await grupoBE.setMiembro(grupo.gid,f); }catch(e){}
    for(const x of gOtros){ if(gOtrosSync[x.gid]===k) continue; try{ await grupoBE.setMiembro(x.gid,f); gOtrosSync[x.gid]=k; }catch(e){} } },800); }
function grupoAbrir(gid){ grupoCerrar(); if(!gid||!grupoBE) return; grupo={gid,meta:null,L:null,unsub:null,err:""};
  grupo.unsub=grupoBE.watch(gid,(meta,L,err)=>{
    /* 2.2.3: con las reglas nuevas, si te sacaron del grupo ya no podés ver la lista de miembros (permission-denied) */
    if(err&&/permission/i.test(String(err.code||err.message||""))&&!grupo.saliendo&&backend&&backend.mode!=="local"){ grupo.saliendo=1; grupoDejar().catch(()=>{}); toast("Ya no estás en ese grupo"); return; }
    if(err){ grupo.err="No se pudo leer el grupo."; render(); return; } if(meta===false){ grupo.meta=false; grupo.L=[]; render(); if(sheet&&sheet.view==="grupo") renderSheetQuieto(); return; }
    if(meta&&meta.tipo){ grupo.meta=false; grupo.L=[]; render(); return; }   // los grupos de Scaeli Fit (tipo: entreno) no se muestran acá
    grupo.meta=meta; grupo.L=L; if(meta&&!muroUnsub&&grupoBE.watchMuro) muroUnsub=grupoBE.watchMuro(gid,M=>{ const antes=muro.length&&muro[0].id; muro=(M||[]).filter(m=>!m.k); if(sheet&&sheet.view==="grupo"){ renderSheetQuieto(); if(muro.length&&muro[0].id!==antes) chatAbajo(); if(chatFoco){ chatFoco=false; const i=document.querySelector('#sheet form[data-f="muro"] input'); if(i) i.focus({preventScroll:true}); } } else render(); muroPodar(); });
    if(meta&&!extraUnsub&&grupoBE.watchExtra) extraUnsub=grupoBE.watchExtra(gid,X=>{ gExtra=X||[]; if(sheet&&["grupo","cancionero","canto"].includes(sheet.view)) renderSheetQuieto(); else render(); });
    if(meta&&L&&L.length&&!L.some(x=>x.uid===(user&&user.uid))&&!grupo.saliendo){ grupo.saliendo=1; grupoDejar().catch(()=>{}); toast("Ya no estás en el grupo «"+meta.n+"»"); return; } rankEscuchar(); rankPublicar(); render(); if(sheet&&sheet.view==="grupo") renderSheetQuieto(); grupoSync(); premiosRevisar(); }); }
function muroPodar(){ if(!grupo.meta||grupo.meta.creador!==yo()) return; if(muro.length>150) muro.slice(150).forEach(m=>grupoBE.borrarMsg(grupo.gid,m.id).catch(()=>{}));
  const viejo=addDays(hoy(),-30); gExtra.filter(m=>m.k==="enc"&&m.f&&m.f<viejo).forEach(m=>grupoBE.borrarMsg(grupo.gid,m.id).catch(()=>{})); }   // el chat guarda los últimos 150; los encuentros se borran un mes después
function grupoCerrar(){ rankCerrar(); if(extraUnsub){ try{ extraUnsub(); }catch(e){} extraUnsub=null; } gExtra=[]; if(muroUnsub){ try{ muroUnsub(); }catch(e){} muroUnsub=null; muro=[]; } if(grupo.unsub){ try{ grupo.unsub(); }catch(e){} } grupo={gid:null,meta:null,L:null,unsub:null,err:""}; gUltimo=""; }
const yo=()=>user&&user.uid;
function rankingDe(lun){ const L=(grupo.L||[]).map(x=>({...x,pts:((x.s||{})[lun]||{}).p||0})).sort((a,b)=>b.pts-a.pts||String(a.n).localeCompare(String(b.n))); let r=0, prev=null; L.forEach((x,i)=>{ if(x.pts!==prev){ r=i+1; prev=x.pts; } x.rank=r; }); return L; }
function desafioEstado(lun){ const D=desafioDe(lun), L=grupo.L||[], n=L.length, meta=D[2]*Math.max(1,n); let tot=0; L.forEach(x=>{ tot+=((x.s||{})[lun]||{})[D[0]]||0; }); return {D,meta,tot,ok:tot>=meta,n}; }
/* las insignias salen de las semanas ya terminadas: vela de oro, plata y bronce por el ranking y «equipo» si el grupo cumplió la meta */
function insignias(){ const out=[]; if(!grupo.L) return out; const u=yo(); for(let i=1;i<=6;i++){ const lun=addDays(semanaDe(),-7*i); const R=rankingDe(lun); if(!R.some(x=>x.pts>0)) continue; const me=R.find(x=>x.uid===u); const E=desafioEstado(lun); if(E.ok&&me) out.push({k:"equipo",lun,d:E.D}); } return out; }
const INSIG={oro:["Vela de oro","Primero del grupo en una semana"],plata:["Vela de plata","Segundo del grupo en una semana"],bronce:["Vela de bronce","Tercero del grupo en una semana"],equipo:["Meta del grupo","El grupo cumplió el desafío de la semana"]};
const insigniaSVG=k=>k==="equipo"?'<span class="ins eq">'+ic("heart")+'</span>':'<span class="ins '+k+'">'+VELA_SVG+'</span>';
/* 2.10: en modo sobrio, en lugar del personaje, un círculo con la inicial */
function avatarHTML(av,tam,n){ if(sobrio()) return '<span class="ini" style="width:'+(tam||56)+'px;height:'+(tam||56)+'px;font-size:'+Math.round((tam||56)*.42)+'px" aria-hidden="true">'+esc(inicial(n))+'</span>'; return '<canvas class="pj" data-pj="south" data-pjp=\''+esc(JSON.stringify(av||{}))+'\' data-tam="'+(tam||56)+'" width="128" height="128" aria-hidden="true"></canvas>'; }
/* 2.6 · la pantalla Grupo (pestaña propia en la barra de abajo, donde estaba «Más»): el grupo a la vista, con accesos a cada parte.
   Cada fila abre la hoja del grupo en su pestaña (`grupoEn`); sin grupo, invita a crear uno o sumarse. */
function renderGrupo(){ const G=grupo.meta, u=yo(), local=backend&&backend.mode==="local";
  if(!grupo.gid||!G) return cab("Grupo","Rezar con otros")+'<div class="card gvacio"><div class="sbanner"><img src="'+ilu("grupo")+'" alt=""><span class="g"></span></div><h3>Un grupo para perseverar</h3><p class="hint">Con tus amigos, tu curso, el grupo de la parroquia o tu familia: rezan unos por otros, se animan con un desafío por semana, chatean y arman los encuentros.</p>'+
    '<button class="primary" data-a="grupo">'+ic("plus")+' Crear un grupo o sumarme</button>'+(local?'<p class="hint" style="margin-top:10px;text-align:center">Para armar un grupo de verdad, entrá con Google. Sin cuenta podés ver uno de ejemplo.</p>':'')+'</div>';
  const R=grupo.L||[], M=muro.filter(m=>!muroOculto(m)), ult=M[0], nuevos=M.filter(m=>m.u!==u&&m.t>muroVisto()).length, ENC=encuentros(), creador=G.creador===u;
  const ints=R.filter(x=>x.int&&x.uid!==u&&!(Array.isArray(profile&&profile.bloq)?profile.bloq:[]).includes(x.uid)).length, nC=gExtra.filter(m=>m.k==="canto").length, rk=verRank()?rankMio():null, E=desafioEstado(semanaDe()), sob=sobrio();
  const fila=(a,p,icono,t,s,extra)=>'<button class="row gfila" data-a="'+a+'"'+(p?' data-p="'+p+'"':'')+'><span class="gi">'+ic(icono)+'</span><span class="n"><b>'+t+'</b><small>'+s+'</small></span>'+(extra||'')+ic("right")+'</button>';
  const cambia=gOtros.length?'<div class="seg gsw'+(gOtros.length>2?" muchos":"")+'">'+[{gid:grupo.gid,n:G.n},...gOtros].map(x=>'<button data-a="gCambiar" data-p="'+esc(x.gid)+'" aria-pressed="'+(x.gid===grupo.gid)+'">'+esc(x.n||x.gid)+'</button>').join("")+'</div>':'';
  return cab("Grupo",gOtros.length?"Tus grupos":"Tu grupo",'<button class="iconbtn" data-a="gInvitar" aria-label="Invitar amigos">'+ic("plus")+'</button>')+cambia+
   '<button class="sbanner gban gpage" data-a="grupoEn" data-p="hoy"><img class="'+(G.portada?"foto":"")+'" src="'+gPortada()+'" alt=""><span class="g"></span><span class="gt"><b>'+esc(G.n)+'</b><small>'+R.length+(R.length===1?" miembro":" miembros")+(rk&&rk.pos?' · '+rk.pos+'.º de '+rk.L.length+' grupos':'')+'</small></span></button>'+
   (ENC.length?'<div class="card genc"><div class="hd"><div class="eyebrow">Próximo encuentro</div>'+(ENC.length>1?'<button class="lnk" data-a="grupoEn" data-p="ranking">Ver los '+ENC.length+'</button>':'')+'</div>'+encHTML(ENC[0],u,creador)+'</div>':'')+
   '<div class="list gmenu">'+
    /* 2.49 (Lorenzo): Chat, Encuentros, Intenciones y Desafío y misiones, en ese orden; sin Cantos */
    fila("grupoEn","muro","chat","Chat",ult?'<b>'+esc(ult.u===u?"Vos":ult.n||"")+':</b> '+esc((ult.tl||ult.tx||"").slice(0,60)):'Todavía no escribió nadie: saludá al grupo',nuevos?'<em class="gnv">'+(nuevos>9?"9+":nuevos)+'</em>':'')+
    fila("encNuevoOVer",null,"hour","Encuentros",ENC.length?ENC.length+(ENC.length===1?' encuentro propuesto':' encuentros propuestos'):'Proponé el próximo: Misa, reunión, salida')+
    fila("grupoEn","miembros","heart","Intenciones",ints?ints+(ints===1?' intención para rezar':' intenciones para rezar')+' esta semana':'Dejá tu intención y rezá por las de los demás')+
    (sob?'':fila("grupoEn","hoy","flame","Desafío y misiones",'Desafío de la semana: '+(E.ok?'¡cumplido!':E.tot+' de '+E.meta)))+
    (rk?fila("grupoEn","ranking","star","Constancia de los grupos",rk.pos?'Tu grupo va '+rk.pos+'.º de '+rk.L.length:'Cómo viene tu grupo esta semana'):'')+
   '</div>'+
   '<button class="primary" data-a="gInvitar" style="margin-top:16px">'+ic("plus")+' Invitar amigos</button>'; }
function grupoCardHTML(){ const sob=sobrio(), qu=sob?'Intenciones, chat y encuentros':'Desafío semanal, intenciones y chat';
  if(backend&&backend.mode==="local"&&!grupo.gid) return '<button class="card grupoc" data-a="grupo"><span class="n"><span class="eyebrow">Grupo de perseverancia</span><b>Rezá con tus amigos</b><small>'+qu+'. Para armar uno, entrá con Google.</small></span>'+ic("right")+'</button>';
  if(!grupo.gid||grupo.meta===false) return '<button class="card grupoc" data-a="grupo"><span class="n"><span class="eyebrow">Grupo de perseverancia</span><b>Rezá con tus amigos</b><small>Invitá a tus amigos: '+qu.charAt(0).toLowerCase()+qu.slice(1)+'.</small></span>'+ic("right")+'</button>';
  if(!grupo.meta) return '<button class="card grupoc" data-a="grupo"><span class="n"><span class="eyebrow">Grupo de perseverancia</span><b>Cargando tu grupo…</b></span>'+ic("right")+'</button>';
  const E=desafioEstado(semanaDe()), R=rankingDe(semanaDe()), me=R.find(x=>x.uid===yo());
  const nuevo=muro.find(m=>m.u!==yo()&&m.t>muroVisto()&&!muroOculto(m)), rp=verRank()?rankMio().pos:0;
  const encH=(encuentros().length&&encuentros()[0].f<=addDays(hoy(),7)?'<small class="mnue">Próximo encuentro: <b>'+esc(encuentros()[0].ti||"")+'</b> · '+esc(encCuando(encuentros()[0]))+'</small>':''),
    nuevoH=(nuevo?'<small class="mnue">'+ic("chat")+' <b>'+esc(nuevo.n)+'</b> escribió: «'+esc(nuevo.tx.length>60?nuevo.tx.slice(0,58)+'…':nuevo.tx)+'»</small>':'');
  /* 2.10: en modo sobrio, la tarjeta del grupo sin desafío, misiones ni posición: las intenciones, el encuentro y el chat */
  if(sob){ const ints=R.filter(x=>x.int&&x.uid!==yo()&&!bloqueado(x.uid)).length;
    return '<button class="card grupoc port" data-a="grupoHub"><img class="bg'+(grupo.meta.portada?" foto":"")+'" src="'+gPortada()+'" alt=""><span class="sh"></span><span class="n"><span class="eyebrow">'+esc(grupo.meta.n)+' · '+R.length+(R.length===1?" miembro":" miembros")+'</span><b>'+(ints?ints+(ints===1?' intención para rezar':' intenciones para rezar'):'Rezá por las intenciones del grupo')+'</b>'+encH+nuevoH+'</span>'+ic("right")+'</button>'; }
  return '<button class="card grupoc port" data-a="grupoHub"><img class="bg'+(grupo.meta.portada?" foto":"")+'" src="'+gPortada()+'" alt=""><span class="sh"></span><span class="n"><span class="eyebrow">'+esc(grupo.meta.n)+' · '+R.length+(R.length===1?" miembro":" miembros")+'</span><b>'+esc(E.D[1])+': '+E.tot+' de '+E.meta+(E.ok?' · ¡meta cumplida!':'')+'</b>'+
   '<span class="bar"><i style="width:'+Math.min(100,Math.round(E.tot/E.meta*100))+'%"></i></span><small>'+(E.ok?'':'Faltan '+(E.meta-E.tot)+' para la meta · ')+'Misiones de hoy: '+misDia(hoy()).n+' de 3'+(rp?' · tu grupo va '+rp+'.º de '+rankMio().L.length:'')+'</small>'+encH+nuevoH+'</span>'+ic("right")+'</button>'; }
/* 2.1: bloquear a alguien del grupo: no ves sus mensajes, su intención, su actividad ni sus alientos (profile.bloq, solo en tu cuenta) */
const bloq=()=>(profile&&profile.bloq)||{}, bloqueado=uid=>!!uid&&!!bloq()[uid];
const muroOculto=m=>{ const r=m.rep||{}; return !!r[yo()]||Object.keys(r).length>=2||bloqueado(m.u); };
function shGrupo(){ const local=backend&&backend.mode==="local";
  const otro=!!(sheet.nuevo&&grupo.gid&&grupo.meta);   // 2.2: sumarse a otro grupo sin dejar el que tenés (Scaeli+)
  if(otro&&!esPlus()) return shPlusPaywall("grupos");
  if(otro&&misGrupos()>=gruposTope()) return shTop("Otro grupo","Hasta "+gruposTope()+" grupos a la vez")+'<div class="scroll"><p class="texto chico">Ya estás en '+misGrupos()+' grupos. Para sumarte a otro, salí primero de alguno.</p></div><button class="primary ink" data-a="grupo">Volver</button>';
  if(!grupo.gid||grupo.meta===false||otro){ const m=sheet.m||"";
    return shTop(otro?"Otro grupo":"Grupo de perseverancia",otro?"Seguís también en «"+esc(grupo.meta.n)+"»":"Rezar es más fácil acompañado")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("grupo")+'" alt=""><span class="g"></span></div>'+
     (grupo.meta===false?'<p class="hint">Ese grupo ya no existe.</p>':'')+
     '<div class="list">'+(sobrio()?'':'<div class="benef">'+ic("check")+'<div><b>Un desafío por semana</b><small>Rosarios, Evangelios o días con Dios entre todos; si lo cumplen, todos ganan la insignia.</small></div></div>')+
     '<div class="benef">'+ic("check")+'<div><b>Intenciones</b><small>Cada uno deja por qué pide, y los demás tocan «Recé por vos».</small></div></div>'+
     (sobrio()?'<div class="benef">'+ic("check")+'<div><b>Chat y encuentros</b><small>Para hablar y armar la próxima Misa o reunión.</small></div></div>':'')+
     (verRank()?'<div class="benef">'+ic("check")+'<div><b>Constancia de los grupos</b><small>Cómo viene tu grupo junto a los demás, por el promedio de la semana. Cuenta la constancia registrada, no mide la santidad de nadie.</small></div></div>':'')+'</div>'+
     (local?'<p class="texto chico" style="margin-top:14px">Para rezar con tus amigos de verdad hace falta tu cuenta: así te ven con tu nombre. Sin cuenta, podés ver cómo funciona con un grupo de ejemplo.</p><div style="display:flex;flex-direction:column;gap:10px;margin-top:6px"><button class="entrar google" id="login" data-q="google">'+LOGO_GOOGLE+'<span>Continuar con Google</span></button><button class="ghost g" data-a="gEjemplo" style="justify-content:center;height:48px">'+ic("user")+' Ver un grupo de ejemplo</button></div>':
      (m==="crear"?'<form data-f="grupoCrear" class="gform"><label class="f">Nombre del grupo<input type="text" name="n" placeholder="Los de la parroquia" maxlength="40" required autocomplete="off"></label><button class="primary" type="submit">Crear el grupo</button></form>':
       m==="codigo"?'<form data-f="grupoUnirse" class="gform"><label class="f">Código del grupo<input type="text" name="c" placeholder="8 letras y números" maxlength="8" required autocomplete="off" style="text-transform:uppercase;letter-spacing:.2em" value="'+esc(sheet.inv||"")+'"></label>'+(sheet.err?'<p class="hint" style="color:var(--over)">'+esc(sheet.err)+'</p>':'')+'<button class="primary" type="submit">Entrar al grupo</button></form>':
       '<div class="grid2" style="margin-top:14px"><button class="primary" data-a="grupoModo" data-p="crear">'+ic("plus")+' Crear un grupo</button><button class="ghost g" data-a="grupoModo" data-p="codigo">'+ic("key")+' Tengo un código</button></div>')+
      '<p class="hint" style="margin-top:14px">Hasta '+GRUPO_TOPE+' personas. Tus amigos ven tu nombre, tu personaje, tus puntos de la semana y tu intención; nada más.</p>')+
     '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }
  if(!grupo.meta) return shTop("Tu grupo")+'<p class="hint">'+(grupo.err?esc(grupo.err):"Cargando…")+'</p>';
  const G=grupo.meta, lun=semanaDe(), R=rankingDe(lun), E=desafioEstado(lun), u=yo(), me=R.find(x=>x.uid===u)||{}, creador=G.creador===u, ant=rankingDe(addDays(lun,-7)), ganador=ant[0]&&ant[0].pts>0?ant[0]:null;
  const miRep=(me.rep||{}), reportado=x=>!!miRep[x.uid]||R.filter(y=>(y.rep||{})[x.uid]).length>=2;
  const recibidos=R.filter(x=>x.uid!==u&&x.rece&&x.rece[u]&&x.rece[u].t>Date.now()-7*864e5).length, alientos=R.filter(x=>x.uid!==u&&!bloqueado(x.uid)&&x.al&&x.al[u]&&x.al[u][1]>Date.now()-3*864e5).map(x=>({n:x.n,t:ALIENTOS[x.al[u][0]]||""}));
  const sob=sobrio();
  const fila=x=>{ if(x.uid!==u&&bloqueado(x.uid)) return '<div class="grow bloq">'+avatarHTML(x.av,40,x.n)+'<span class="n"><b>'+esc(x.n)+'</b><small class="muted">Bloqueado: no ves nada suyo</small></span><span class="acts"><button class="gb" data-a="gDesbloquear" data-p="'+x.uid+'">'+ic("lock")+' Desbloquear</button>'+(creador?'<button class="sm" data-a="gEchar" data-p="'+x.uid+'" aria-label="Sacar del grupo" title="Sacar del grupo">'+ic("trash")+'</button>':'')+'</span></div>';
    const esYo=x.uid===u, oculta=x.int&&reportado(x), rece=me.rece&&me.rece[x.uid]&&me.rece[x.uid].t>Date.now()-864e5;
    /* 2.4: la fila de cada miembro, con aire: arriba quién es, abajo su intención y dos botones grandes; lo demás (reportar, bloquear, sacar) en «más» */
    /* 2.51: el rango general de cada uno (con su título y su marco, si los ganó) al lado del nombre */
    const rg=rgDeMiembro(x,esYo), conTit=rg.i>=1, conMarco=esYo?rgPremioOk("marco"):(+x.rkm||0)>=2; return '<div class="grow'+(esYo?" yo":"")+'"><div class="gr1">'+(sob?'':'<span class="rk rgk" title="'+rg.n+'">'+insignia(rg,32)+'</span>')+(conMarco&&!sob?'<span class="rgmarcoav">'+avatarHTML(x.av,40,x.n)+'</span>':avatarHTML(x.av,40,x.n))+'<span class="n"><b>'+esc(x.n)+(esYo?' (vos)':'')+'</b>'+(sob?'':'<small class="rgn">'+rg.n+(conTit?' · <i>'+esc(rg.tit)+'</i>':'')+'</small>')+'</span>'+(!sob&&x.mh&&x.mh.f===hoy()?'<em class="mhc'+(x.mh.n>=3?' ok':'')+'">'+x.mh.n+'/3 hoy</em>':'')+
      (esYo?'':'<button class="sm gmb" data-a="gMas" data-p="'+x.uid+'" aria-label="Más opciones" aria-expanded="'+(sheet.gmas===x.uid)+'">'+ic("more")+'</button>')+'</div>'+
     (x.int&&!oculta?'<p class="gint">«'+esc(x.int)+'»'+intCuando(x.it)+'</p>':x.int&&oculta?'<p class="gint muted">Intención ocultada</p>':'<p class="gint muted">'+(esYo?'Todavía no dejaste tu intención':'Sin intención todavía')+'</p>')+
     (esYo?'':'<div class="acts">'+(x.int&&!oculta?'<button class="gb" data-a="gRece" data-p="'+x.uid+'" aria-pressed="'+!!rece+'">'+ic("rosary")+' '+(rece?"Rezaste ✓":"Recé por vos")+'</button>':'')+'<button class="gb" data-a="gAliento" data-p="'+x.uid+'" aria-pressed="'+(sheet.al===x.uid)+'">'+ic("heart")+' Mandar aliento</button></div>'+
      '<div class="gmas"'+(sheet.gmas===x.uid?'':' hidden')+'>'+(x.int&&!oculta?'<button data-a="gReportar" data-p="'+x.uid+'">'+ic("x")+' Reportar la intención</button>':'')+'<button data-a="gBloquear" data-p="'+x.uid+'">'+ic("lock")+' Bloquear</button>'+(creador?'<button data-a="gEchar" data-p="'+x.uid+'">'+ic("trash")+' Sacar del grupo</button>':'')+'</div>')+
     (sheet.al===x.uid?'<div class="chips gal">'+ALIENTOS.map((a,i)=>'<button data-a="gAlientoOk" data-p="'+x.uid+'|'+i+'">'+esc(a)+'</button>').join("")+'</div>':'')+'</div>'; };
  /* 2.10: en modo sobrio el grupo es intenciones, chat, encuentros y cantos: sin la pestaña Hoy (desafío, misiones), sin rangos ni insignias */
  /* 2.14: como WhatsApp, el grupo abre en el chat; lo demás (desafío, intenciones, encuentros, cantos) se abre desde el chat */
  const I=insignias(), TABS=[["muro","Chat"],["ranking","Encuentros"],["miembros","Intenciones"],["hoy","Desafío"]].filter(   /* 2.49 (Lorenzo): Chat, Encuentros, Intenciones, Desafío y misiones */x=>!(sob&&x[0]==="hoy")), gt=TABS.some(x=>x[0]===sheet.gt)?sheet.gt:"muro"; if(muro.length&&gt==="muro") lsSet("daily_muro_visto",Date.now());
  const mNuevos=gt!=="muro"&&muro.some(m=>m.u!==u&&m.t>muroVisto()&&!muroOculto(m));
  /* 2.5 (actualización de grupos): Hoy · Chat (el muro, ahora conversación) · Intenciones (su apartado) · Grupo (encuentros, cantos, ranking, invitar). Las claves internas de las pestañas no cambian. */
  const ENC=encuentros(), nCantos=gExtra.filter(m=>m.k==="canto").length;
  const tabs='<div class="seg gtabs" role="tablist">'+TABS.map(x=>'<button role="tab" data-a="gTab" data-p="'+x[0]+'" aria-pressed="'+(gt===x[0])+'">'+x[1]+(x[0]==="muro"&&mNuevos?'<i class="pt"></i>':'')+'</button>').join("")+'</div>';
  const pan=(k,h)=>'<section class="gpan" data-gp="'+k+'"'+(gt===k?'':' hidden')+'>'+h+'</section>';
  const cambia=gOtros.length?'<div class="seg gsw">'+[{gid:grupo.gid,n:G.n},...gOtros].map(x=>'<button data-a="gCambiar" data-p="'+esc(x.gid)+'" aria-pressed="'+(x.gid===grupo.gid)+'">'+esc(x.n||x.gid)+'</button>').join("")+'</div>':'';
  if(gt==="muro"){ const ints=R.filter(x=>x.int&&x.uid!==u&&!bloqueado(x.uid)).length, nom=R.filter(x=>x.uid!==u).map(x=>String(x.n||"").split(" ")[0]).filter(Boolean);
    const chip=(a,p,i,t)=>'<button data-a="'+a+'"'+(p?' data-p="'+p+'"':'')+'>'+ic(i)+' '+t+'</button>';
    return '<div class="chathd"><button class="chback" data-a="cerrar" aria-label="Salir del chat">'+ic("left")+'<span>Salir</span></button><button class="chq" data-a="gTab" data-p="ranking" aria-label="Ver el grupo"><img class="cav'+(G.portada?" foto":"")+'" src="'+gPortada()+'" alt=""><span class="n"><b>'+esc(G.n)+'</b><small>'+(nom.length?esc(nom.slice(0,4).join(", ")+(nom.length>4?" y "+(nom.length-4)+" más":""))+", vos":"Solo vos, por ahora")+'</small></span></button><button class="iconbtn ghost" data-a="gInvitar" aria-label="Invitar amigos">'+ic("plus")+'</button></div>'+
     '<div class="chips gsec">'+chip("gTab","ranking","hour","Encuentros"+(ENC.length?" · "+ENC.length:""))+chip("gTab","miembros","heart","Intenciones"+(ints?" · "+ints:""))+(sob?'':chip("gTab","hoy","flame","Desafío "+E.tot+"/"+E.meta))+(sob||!verRank()?'':chip("gTab","ranking","star","Constancia"))+'</div>'+
     '<div class="scroll gchat">'+cambia+(alientos.length?'<div class="card gali">'+alientos.map(a=>'<p>'+ic("heart")+' <b>'+esc(a.n)+'</b> te manda: «'+esc(a.t)+'»</p>').join("")+'</div>':'')+muroHTML(u,creador)+'</div>'; }
  return shTop("Tu grupo",gOtros.length?"Estás en "+(gOtros.length+1)+" grupos":"Grupo de perseverancia")+'<div class="scroll">'+cambia+'<div class="sbanner gban"><img class="'+(G.portada?"foto":"")+'" src="'+gPortada()+'" alt=""><span class="g"></span>'+
   (creador?'<label class="gport" title="Cambiar la portada">'+ic("image")+'<input type="file" accept="image/*" id="gPortada"></label>':'')+'<span class="gt"><b>'+esc(G.n)+'</b><small>'+R.length+(R.length===1?" miembro":" miembros")+' · código '+G.id+'</small></span></div>'+tabs+
   (sob?'':pan("hoy",(ENC.length?'<div class="card genc"><div class="hd"><div class="eyebrow">Próximo encuentro</div>'+(ENC.length>1?'<button class="lnk" data-a="gTab" data-p="ranking">Ver los '+ENC.length+'</button>':'')+'</div>'+encHTML(ENC[0],u,creador)+'</div>':'')+(alientos.length?'<div class="card gali">'+alientos.map(a=>'<p>'+ic("heart")+' <b>'+esc(a.n)+'</b> te manda: «'+esc(a.t)+'»</p>').join("")+'</div>':'')+
   '<div class="card gdes"><div class="hd"><div class="eyebrow">Desafío de la semana</div><span class="chip">'+ic(E.D[3])+' '+E.D[2]+' c/u</span></div><b class="gt">'+esc(E.D[1])+' entre todos: '+E.tot+' de '+E.meta+'</b><div class="bar3"><i style="width:'+Math.min(100,Math.round(E.tot/E.meta*100))+'%"></i></div><p class="hint">'+(E.ok?'¡Meta cumplida! Todos se llevan la insignia del equipo.':'Si llegan antes del domingo, todos ganan la insignia del equipo. Lo tuyo: '+(((me.s||{})[lun]||{})[E.D[0]]||0)+'.')+'</p></div>'+
   misionesHTML(R,u)+actividadHTML()))+pan("muro",muroHTML(u,creador))+
   pan("miembros",(sob&&alientos.length?'<div class="card gali">'+alientos.map(a=>'<p>'+ic("heart")+' <b>'+esc(a.n)+'</b> te manda: «'+esc(a.t)+'»</p>').join("")+'</div>':'')+'<div class="card gtuya"><div class="hd"><div class="eyebrow">Tu intención de la semana</div>'+(recibidos?'<span class="hint" style="margin:0;color:var(--accent);display:inline-flex;align-items:center;gap:5px;white-space:nowrap">'+ic("heart")+' '+recibidos+' rezaron por vos</span>':'')+'</div>'+
     '<form data-f="grupoInt" class="add"><input type="text" name="i" placeholder="Por qué pedís esta semana…" maxlength="80" value="'+esc(me.int||"")+'" autocomplete="off"><button class="iconbtn acc" type="submit" aria-label="Guardar">'+ic("check")+'</button></form><p class="hint" style="margin:8px 0 0">La ven los de tu grupo, para rezar por vos'+(me.int&&me.it?', con su fecha (la tuya es '+intCuando(me.it).replace(/<[^>]+>/g,"")+'). Guardala de nuevo para renovarla':'')+'.</p></div>'+
     '<div class="eyebrow gsub">Intenciones del grupo</div><div class="gmiem">'+R.slice().sort((a,b)=>(b.uid===u)-(a.uid===u)||String(a.n).localeCompare(String(b.n))).map(fila).join("")+'</div>')+
   pan("ranking",'<div class="card gencs"><div class="hd"><div class="eyebrow">Encuentros</div><button class="lnk" data-a="encNuevo">'+ic("plus")+' Proponer uno</button></div>'+
     (ENC.length?ENC.map(m=>encHTML(m,u,creador)).join(""):'<p class="hint" style="margin:4px 0 0">La Misa del domingo, la reunión del grupo, una salida: proponé la fecha y cada uno avisa si va.</p>')+'</div>'+
   /* 2.49 (Lorenzo): sin Cantos del grupo */
   (verRank()?rankGruposHTML():'')+
   (sob?'':I.length?'<div class="card"><div class="eyebrow" style="margin-bottom:8px">Tus insignias</div><div class="insrow">'+I.map(x=>'<span class="insc">'+insigniaSVG(x.k)+'<b>'+esc(INSIG[x.k][0])+'</b><small>'+esc(fLarga(x.lun).replace(/^\w+ /,""))+'</small></span>').join("")+'</div></div>':'<p class="hint">Cuando el grupo cumple el desafío de la semana, todos se llevan la insignia del equipo. Lo que ganás acá va a quedar en tu cuenta para el juego Scaeli.</p>')+
   '<div class="gbot"><button class="primary" data-a="gInvitar">'+ic("plus")+' Invitar amigos</button><button class="ghost g" data-a="gSalir">'+ic("out")+' Salir del grupo</button></div>'+
   (local?'':'<button class="plusrow gotro" data-a="gOtro"><span class="n"><b>Sumarme a otro grupo</b><small>'+(esPlus()?'Hasta '+GRUPOS_PLUS+' grupos a la vez: la parroquia, el colegio, la familia… Seguís en este.':'Podés estar en '+GRUPOS_GRATIS+' grupos a la vez; con Scaeli+, hasta '+GRUPOS_PLUS+': la parroquia, el colegio, la familia…')+'</small></span>'+(esPlus()||misGrupos()<GRUPOS_GRATIS?ic("plus"):'<span class="plus-mini">'+ic("lock")+' Scaeli+</span>')+'</button>')+
   '<p class="hint" style="text-align:center;margin-top:10px">Código: <b style="letter-spacing:.2em">'+G.id+'</b>'+(creador&&G.portada?' · <button class="lnk" data-a="gPortadaQuitar">Quitar la portada</button>':'')+'</p>')+
   '</div><button class="primary ink" data-a="gTab" data-p="muro">'+ic("chat")+' Volver al chat</button>'; }

/* 2.5 · el muro pasa a ser un chat: lo más nuevo abajo, lo tuyo a la derecha, separadores por día, la caja de escribir fija abajo.
   Tocar un mensaje muestra «Amén» y borrar o reportar. La campana manda un recordatorio (uno de la lista o el que escribas).
   Los mensajes pueden tener hasta 500 letras: `tx` lleva las primeras 140 (lo que piden las reglas y lo que ven las versiones viejas) y `tl` el texto entero. */
const CHAT_MAX=500; let chatFoco=false;
function muroHTML(u,creador){ const M=muro.filter(m=>!muroOculto(m)), ver=sheet.mver||40, L=M.slice(0,ver).reverse(); let dia="";
  const hh=t=>{ const d=new Date(t); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); };
  const diaDe=t=>{ const d=new Date(t), h=new Date(), k=x=>x.getFullYear()+"-"+x.getMonth()+"-"+x.getDate(), ay=new Date(h.getTime()-864e5); return k(d)===k(h)?"Hoy":k(d)===k(ay)?"Ayer":d.getDate()+"/"+(d.getMonth()+1); };
  const msg=m=>{ const mio=m.u===u, a=m.a||{}, n=Object.keys(a).length, yo1=!!a[u], rec=m.tipo==="rec", sel=sheet.msel===m.id, d=diaDe(m.t); let sep=""; if(d!==dia){ dia=d; sep='<div class="cdia"><span>'+d+'</span></div>'; }
    return sep+'<div class="msg bub'+(rec?" rec":"")+(mio?" mio":"")+(sel?" sel":"")+'" data-p="'+m.id+'"><button type="button" class="bcu" data-a="mSel" data-p="'+m.id+'" aria-expanded="'+sel+'">'+(mio&&!rec?'':'<b class="bn">'+(rec?ic("bell")+' ':rgMini(m.u))+esc(mio?"Vos":m.n||"")+(rec?' · recordatorio':'')+'</b>')+'<span class="bp">'+esc(m.tl||m.tx)+'</span><small class="bt">'+hh(m.t)+(n?' · <span class="am'+(yo1?" on":"")+'">Amén '+n+'</span>':'')+'</small></button>'+
      (sel?'<div class="mf"><button class="amen'+(yo1?" on":"")+'" data-a="mAmen" data-p="'+m.id+'" aria-pressed="'+yo1+'">'+ic("rosary")+' Amén'+(n?' · '+n:'')+'</button>'+
      (mio||creador?'<button class="amen" data-a="mBorrar" data-p="'+m.id+'">'+ic("trash")+' Borrar</button>':'<button class="amen" data-a="mReportar" data-p="'+m.id+'">'+ic("x")+' Reportar</button>')+'</div>':'')+'</div>'; };
  return '<div class="muro chat">'+
   (M.length>ver?'<button class="lnk" data-a="mMas" style="margin:0 auto 8px;display:block">Ver mensajes anteriores</button>':'')+
   (L.length?'<div class="msgs">'+L.map(msg).join("")+'</div>':'<p class="hint cvacio">Todavía no escribió nadie. Un «buen día», una pregunta o un recordatorio para rezar ya alcanza.</p>')+
   '<div class="cpie">'+(sheet.mrec?'<div class="crec"><p class="hint" style="margin:0 0 8px">Elegí un recordatorio o escribí el tuyo abajo: le llega al grupo con la campana.</p><div class="chips mrec">'+RECORDATORIOS.map((r,i)=>'<button data-a="mRecOk" data-p="'+i+'">'+esc(r)+'</button>').join("")+'</div></div>':'')+
   '<form data-f="muro" class="add cbox"><button class="iconbtn cbell'+(sheet.mrec?" on":"")+'" type="button" data-a="mRec" aria-label="Mandar un recordatorio" aria-pressed="'+!!sheet.mrec+'">'+ic("bell")+'</button><input type="text" name="m" placeholder="'+(sheet.mrec?"Tu recordatorio…":"Escribile al grupo…")+'" maxlength="'+CHAT_MAX+'" autocomplete="off"><button class="iconbtn acc" type="submit" aria-label="Enviar">'+ic("send")+'</button></form></div></div>'; }
function chatAbajo(){ if(!sheet||sheet.view!=="grupo"||sheet.gt!=="muro") return; const s=document.querySelector("#sheet .scroll"); if(s) s.scrollTop=s.scrollHeight; }
/* 2.5 · encuentros del grupo: documentos {k:"enc", ti, f, h, lu} en mensajes; «Voy» usa el mismo mapa `a` del «Amén» (cada uno toca solo su clave) */
const MESES3=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
function encuentros(){ return gExtra.filter(m=>m.k==="enc"&&/^\d{4}-\d\d-\d\d$/.test(m.f||"")&&m.f>=hoy()&&!muroOculto(m)).sort((a,b)=>(a.f+(a.h||""))<(b.f+(b.h||""))?-1:1); }
function encCuando(m){ const d=parse(m.f), dif=Math.round((d-parse(hoy()))/864e5), DS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"]; return (dif===0?"Hoy":dif===1?"Mañana":DS[d.getDay()]+" "+d.getDate()+"/"+(d.getMonth()+1))+(m.h?", "+m.h+" h":""); }
function encHTML(m,u,creador){ const d=parse(m.f), a=m.a||{}, voy=!!a[u], N=Object.keys(a).filter(id=>id!==u).map(id=>((grupo.L||[]).find(y=>y.uid===id)||{}).n).filter(Boolean), tot=N.length+(voy?1:0);
  const quien=!tot?"Todavía nadie avisó":tot===1&&voy?"Vas vos":(tot===1?"Va ":"Van ")+N.slice(0,3).join(", ")+(N.length>3?" y "+(N.length-3)+" más":"")+(voy?" y vos":"");
  return '<div class="enc"><div class="ef"><b>'+d.getDate()+'</b><small>'+MESES3[d.getMonth()]+'</small></div><div class="et"><b>'+esc(m.ti||"Encuentro")+'</b><small>'+esc(encCuando(m))+(m.lu?' · '+esc(m.lu):'')+'</small><small class="van">'+esc(quien)+'</small></div>'+
   '<div class="ea"><button class="gb voy" data-a="encVoy" data-p="'+m.id+'" aria-pressed="'+voy+'">'+ic("check")+' Voy</button>'+(m.u===u||creador?'<button class="sm" data-a="encBorrar" data-p="'+m.id+'" aria-label="Borrar el encuentro" title="Borrar">'+ic("trash")+'</button>':'')+'</div></div>'; }
function shEncuentro(){ return shTop("Proponer un encuentro","Lo ven todos los del grupo")+'<div class="scroll"><form data-f="encuentro" class="gform">'+
   '<label class="f">Qué es<input type="text" name="ti" maxlength="60" required autocomplete="off" placeholder="Misa y merienda, reunión, adoración…"></label>'+
   '<div class="grid2"><label class="f">Día<input type="date" name="f" required min="'+hoy()+'" value="'+hoy()+'"></label><label class="f">Hora<input type="time" name="h"></label></div>'+
   '<label class="f">Dónde (opcional)<input type="text" name="lu" maxlength="60" autocomplete="off" placeholder="La parroquia, el colegio…"></label>'+
   '<button class="primary" type="submit">Publicar el encuentro</button></form><p class="hint" style="margin-top:12px">Cada uno toca «Voy» y se ve quiénes van. También sale un aviso en el chat.</p></div><button class="ghost g" data-a="grupo" style="justify-content:center;height:48px">'+ic("left")+' Volver al grupo</button>'; }
async function encGuardar(f){ const F=new FormData(f), ti=String(F.get("ti")||"").trim().slice(0,60), fe=String(F.get("f")||""), h=String(F.get("h")||"").slice(0,5), lu=String(F.get("lu")||"").trim().slice(0,60);
  if(!ti||!/^\d{4}-\d\d-\d\d$/.test(fe)||!grupo.gid) return; if(fe<hoy()){ toast("Elegí un día de hoy en adelante"); return; } if(!limpio(ti+" "+lu)){ toast("Elegí otras palabras"); return; }
  if(encuentros().length>=20){ toast("Ya hay muchos encuentros cargados"); return; }
  const m={k:"enc",ti,f:fe,h,lu}, tx=("Encuentro: "+ti+" · "+encCuando(m)+(lu?" · "+lu:"")).slice(0,140);
  try{ await grupoBE.escribir(grupo.gid,{n:miFicha().n,tx,...m,a:{[yo()]:1}}); const ref=await grupoBE.escribir(grupo.gid,{n:miFicha().n,tx,tipo:"rec"}); avisarGrupo(grupo.gid,ref); toast("Encuentro publicado"); }catch(e){ toast("No se pudo publicar"); return; }
  openSheet({view:"grupo",gt:"ranking"}); }

/* ── Rango de perseverancia (1.12; ocho rangos desde 2.0): últimos 30 días.
   puntos = días con Dios × 10 + racha más larga del mes × 5 + Rosarios × 3 (tope 30) → hasta 540 (Diamante I pide 520).
   Celestial y Glorioso (2.0; «Divino» hasta 2.9) piden además sostener la racha más allá del mes: +5 por cada día de racha después del 30, tope 400. Máximo 940. ── */
/* 2.10: el octavo rango se llama «Glorioso» (antes «Divino»: Magisterium lo dio por ambiguo). Solo cambia el nombre visible; el dibujo
   sigue en assets/rangos/divino.png (RG_ARCH es la clave del archivo y de la clase CSS, separada del nombre) */
const RANGOS=["Hierro","Bronce","Plata","Oro","Platino","Diamante","Celestial","Glorioso"], RG_ARCH=["hierro","bronce","plata","oro","platino","diamante","celestial","divino"], RG_PISO=[0,20,40,60,80,100,130,160,190,225,260,295,335,375,415,455,490,520,590,660,730,800,870,940];
function rangoPts(){ const h=hoy(); let dias=0, ros=0, rmax=0, r=0; for(let i=29;i>=0;i--){ const d=dayOf(addDays(h,-i)); if(rezoAlgo(d)){ dias++; r++; if(r>rmax) rmax=r; } else r=0; if(d.r) ros+=Math.max(1,d.rn||1); }
  ros=Math.min(30,ros); const rac=racha(), extra=Math.min(400,Math.max(0,rac-30)*5); return {dias,rmax,ros,rac,extra,pts:dias*10+rmax*5+ros*3+extra}; }
function rangoDe(p){ p=+p||0; let i=0; while(i+1<RG_PISO.length&&p>=RG_PISO[i+1]) i++; const g=RANGOS[Math.floor(i/3)], s=["III","II","I"][i%3];
  return {i,n:g+" "+s,base:g,arch:RG_ARCH[Math.floor(i/3)],sub:s,piso:RG_PISO[i],sig:i+1<RG_PISO.length?RG_PISO[i+1]:null,sigN:i+1<RG_PISO.length?RANGOS[Math.floor((i+1)/3)]+" "+["III","II","I"][(i+1)%3]:""}; }
// insignia del rango (dibujo de PixelLab, tal cual) con tres puntitos de subnivel: III = uno, II = dos, I = los tres
function insignia(rg,tam){ return '<span class="rgi'+(tam<40?' ch':'')+'"><img class="escudo" src="assets/rangos/'+rg.arch+'.png" width="'+tam+'" height="'+tam+'" alt="'+rg.n+'"><span class="rgd" aria-hidden="true">'+[0,1,2].map(k=>'<i'+(k<=rg.i%3?' class="on"':'')+'></i>').join("")+'</span></span>'; }
function rangoHTML(){ const P=rangoPts(), rg=rangoDe(P.pts), falta=rg.sig!=null?rg.sig-P.pts:0, pct=rg.sig!=null?Math.round((P.pts-rg.piso)/(rg.sig-rg.piso)*100):100, gi=Math.floor(rg.i/3);
  return '<div class="card rangoc r-'+rg.arch+'"><div class="rgtop">'+insignia(rg,64)+'<div class="n"><div class="eyebrow">Tu rango de perseverancia</div><b>'+rg.n+'</b><small>Últimos 30 días</small></div><div class="pt"><b>'+P.pts+'</b><small>puntos</small></div></div>'+
   '<div class="rgesc" role="img" aria-label="Escalera de rangos: '+RANGOS.join(", ")+'">'+RANGOS.map((n,k)=>'<span class="'+(k===gi?"yo":k>gi?"falta":"")+'"><img class="escudo" src="assets/rangos/'+RG_ARCH[k]+'.png" width="32" height="32" alt="">'+n+'</span>').join("")+'</div>'+
   '<div class="bar3"><i style="width:'+Math.max(3,pct)+'%"></i></div><p class="hint" style="margin:8px 0 12px">'+(rg.sig!=null?'Te '+(falta===1?'falta 1 punto':'faltan '+falta+' puntos')+' para <b>'+rg.sigN+'</b>.':'Llegaste al rango más alto. Ahora, a sostenerlo.')+'</p>'+
   '<div class="rgdes"><span><b>'+P.dias+'</b><small>días con Dios × 10</small></span><span><b>'+P.rmax+'</b><small>racha del mes × 5</small></span><span><b>'+P.ros+'</b><small>Rosarios × 3</small></span><span><b>'+P.extra+'</b><small>por racha de más de 30 días</small></span></div>'+
   '<p class="hint" style="margin:10px 0 0">Ocho rangos, de Hierro a Glorioso, cada uno con tres pasos (los puntitos). Mira los últimos 30 días: si aflojás, baja. Celestial y Glorioso piden además sostener la racha más allá del mes.</p></div>'; }


/* ── 1.12 · Ranking de GRUPOS: cada grupo con el promedio semanal de puntos de sus miembros. Adentro del grupo no hay posiciones. ── */
let rankG={sem:"",L:[]}, rankUnsub=null, rankUlt="";
const grupoPts=lun=>{ const L=grupo.L||[]; if(!L.length) return 0; return Math.round(L.reduce((s,x)=>s+((((x.s||{})[lun]||{}).p)||0),0)/L.length); };
function rankEscuchar(){ if(!grupoBE||!grupoBE.watchRanking||!enGrupo()) return; const lun=semanaDe(); if(rankUnsub&&rankG.sem===lun) return; rankCerrar(); rankG={sem:lun,L:[]};
  rankUnsub=grupoBE.watchRanking(lun,L=>{ rankG={sem:lun,L:L||[]}; if(view==="hoy") render(); if(sheet&&sheet.view==="grupo") renderSheetQuieto(); }); }
function rankCerrar(){ if(rankUnsub){ try{ rankUnsub(); }catch(e){} } rankUnsub=null; rankG={sem:"",L:[]}; rankUlt=""; }
function rankPublicar(){ if(!enGrupo()||!grupoBE||!grupoBE.setRanking||!grupo.L||!grupo.L.length) return; const lun=semanaDe(), d={n:String(grupo.meta.n).slice(0,40),sem:lun,pts:grupoPts(lun),m:grupo.L.length}, k=grupo.gid+JSON.stringify(d);
  if(k===rankUlt) return; rankUlt=k; Promise.resolve(grupoBE.setRanking(grupo.gid,{...d,t:Date.now()})).catch(()=>{ rankUlt=""; }); }
function rankMio(){ const lun=semanaDe(), mio={id:grupo.gid,n:enGrupo()?grupo.meta.n:"",pts:grupoPts(lun),m:(grupo.L||[]).length};
  const L=(rankG.sem===lun?rankG.L:[]).filter(x=>x.id!==grupo.gid&&typeof x.pts==="number").concat(enGrupo()?[mio]:[]); L.sort((a,b)=>b.pts-a.pts||String(a.n).localeCompare(String(b.n)));
  return {L,pos:L.findIndex(x=>x.id===grupo.gid)+1,mio}; }
function rankGruposHTML(){ const {L,pos,mio}=rankMio(), top=L.slice(0,10), fila=(x,i)=>'<div class="rgf'+(x.id===grupo.gid?" yo":"")+'"><span class="rk">'+(i+1)+'</span><span class="n"><b>'+esc(x.n)+(x.id===grupo.gid?' (tu grupo)':'')+'</b><small>'+x.m+(x.m===1?" miembro":" miembros")+'</small></span><span class="pts">'+x.pts+'<small>pts</small></span></div>';
  return '<div class="card granq"><div class="hd"><div class="eyebrow">Constancia de los grupos</div><span class="hint" style="margin:0">Se reinicia el lunes</span></div>'+
   '<div class="gpos"><b>'+(pos||"—")+(pos?'.º':'')+'</b><span>de '+L.length+(L.length===1?" grupo":" grupos")+'<small>'+mio.pts+' puntos promedio por persona esta semana</small></span></div>'+
   '<div class="rgl">'+top.map(fila).join("")+(pos>10?'<div class="rgf sep">…</div>'+fila(mio,pos-1):'')+'</div>'+
   '<p class="hint granq-ayuda" style="margin-top:10px">Cuenta la constancia registrada, no mide la santidad de nadie. Es el promedio de lo que anota cada uno con sus diarias, hábitos, oraciones y misiones; adentro del grupo no hay posiciones. Si preferís no verlo, se apaga en Yo → Ajustes y más.</p></div>'; }

/* ── 1.11.1 · actividad del grupo: qué rezó cada uno (nunca lo que escribió), en la ficha del grupo; «Amén» para acompañar ── */
let actividad={L:[],am:{}};
const ACT_TX={m:"rezó la oración de la mañana",e:"leyó el Evangelio del día",r:"rezó el Rosario",x:"hizo el examen del día",n:"rezó la oración de la noche",pal:"rezó con la Palabra del día",h:"rezó la Liturgia de las Horas",nov:"rezó un día de la novena",novfin:"terminó la novena",alb:"sumó al álbum a"};
const actTexto=a=>ACT_TX[a.k]+(a.x?(a.k==="alb"?" ":": ")+a.x:"");
const actGuardar=()=>backend&&backend.setDoc("daily_settings/actividad",{L:actividad.L,am:actividad.am}).then(()=>grupoSync());
function actRegistrar(k,x){ if(!backend) return; const t=Date.now(); actividad.L=[{i:k+t.toString(36),k,x:String(x||"").slice(0,60),t}].concat((actividad.L||[]).filter(a=>a.t>t-2*864e5)).slice(0,15); actGuardar(); }
function actQuitar(k){ const h0=parse(hoy()).getTime(), i=(actividad.L||[]).findIndex(a=>a.k===k&&a.t>=h0); if(i<0) return; actividad.L=actividad.L.filter((a,j)=>j!==i); actGuardar(); }
function actDeDia(v,p){ ["m","e","x","n"].forEach(k=>{ if(p[k]===1&&!v[k]) actRegistrar(k); else if(p[k]===0&&v[k]) actQuitar(k); });
  if(p.rn!==undefined){ const a=v.rn||(v.r?1:0); if(p.rn>a) actRegistrar("r"); else if(p.rn<a) actQuitar("r"); }
  if(p.pal&&p.pal.r&&!(v.pal&&v.pal.r)) actRegistrar("pal");
  if(p.h&&Object.keys(p.h).length>Object.keys(v.h||{}).length) actRegistrar("h"); }
const actMia=()=>profile&&profile.actOff?[]:(actividad.L||[]).filter(a=>a.t>Date.now()-2*864e5).map(a=>[a.i,a.k,a.x,a.t]);
/* lo que hicieron todos, lo más nuevo primero */
function actGrupo(){ if(!enGrupo()) return []; const u=yo(), R=(grupo.L||[]).filter(x=>x.uid!==u&&!bloqueado(x.uid)).concat([{uid:u,n:"Vos",av:miFicha().av,act:actMia(),am:actividad.am}]), out=[];
  R.forEach(x=>(x.act||[]).forEach(a=>{ if(!Array.isArray(a)||!ACT_TX[a[1]]) return; out.push({id:a[0],k:a[1],x:a[2],t:a[3],uid:x.uid,n:x.uid===u?"Vos":x.n,av:x.av}); }));
  out.sort((a,b)=>b.t-a.t); const am=id=>R.filter(x=>x.am&&x.am[id]).length; return out.filter(a=>a.t>Date.now()-36*36e5).map(a=>({...a,amen:am(a.uid+"|"+a.id),mio:!!(actividad.am||{})[a.uid+"|"+a.id]})); }
function actividadHTML(){ const A=actGrupo(), u=yo(), ver=sheet.aver||6, L=A.slice(0,ver);
  return '<div class="card gact"><div class="hd"><div class="eyebrow">Hoy en el grupo</div>'+(profile&&profile.actOff?'<span class="hint" style="margin:0">No compartís lo tuyo</span>':'')+'</div>'+
   (L.length?L.map(a=>'<div class="ac">'+avatarHTML(a.av,36,a.uid===u?miFicha().n:a.n)+'<div class="t"><b>'+esc(a.n)+'</b> '+esc(actTexto(a))+'<small>'+hace(a.t)+'</small></div>'+
     (a.uid===u?(a.amen?'<span class="amen2 quieto">Amén · '+a.amen+'</span>':''):'<button class="amen2'+(a.mio?" on":"")+'" data-a="actAmen" data-p="'+esc(a.uid+"|"+a.id)+'" aria-pressed="'+a.mio+'">Amén'+(a.amen?' · '+a.amen:'')+'</button>')+'</div>').join("")+
     (A.length>ver?'<button class="lnk" data-a="actMas" style="margin:8px auto 0;display:block">Ver más</button>':''):'<p class="hint" style="margin:4px 0 0">Cuando alguien rece el Rosario, lea el Evangelio o termine una novena, aparece acá para que todos se animen.</p>')+
   '<p class="hint" style="margin:10px 0 0">Se ve qué rezó cada uno, nunca lo que escribió.</p></div>'; }
/* en Hoy: «Romina y Mateo ya rezaron el Rosario hoy · Me sumo» */
function actBanner(){ if(!enGrupo()) return ""; const h0=parse(hoy()).getTime(), d=dayOf(hoy()), u=yo(), A=actGrupo().filter(a=>a.uid!==u&&a.t>=h0);
  for(const [k,falta,acc,pl,sg] of [["r",!d.r,"rosario","ya rezaron el Rosario hoy","ya rezó el Rosario hoy"],["e",!d.e,"evangelio","ya leyeron el Evangelio de hoy","ya leyó el Evangelio de hoy"],["pal",!(d.pal&&d.pal.r),"palabra","ya rezaron con la Palabra del día","ya rezó con la Palabra del día"]]){
    if(!falta) continue; const N=[...new Set(A.filter(a=>a.k===k).map(a=>a.n))]; if(!N.length) continue; const quien=N.length===1?N[0]:N.length===2?N[0]+" y "+N[1]:N[0]+", "+N[1]+" y "+(N.length-2===1?"1 más":(N.length-2)+" más"), pv=A.find(a=>a.k===k);
    return '<div class="card actban">'+avatarHTML(pv.av,40,pv.n)+'<div class="t"><b>'+esc(quien)+'</b> '+(N.length===1?sg:pl)+'</div><button class="ghost mesumo" data-a="'+acc+'">Me sumo</button></div>'; }
  return ""; }

/* ═════════ 1.10 · Palabra del día, misiones del grupo, premios semanales y álbum de santos ═════════ */

/* ── Palabra del día: un pasaje por día (el mismo para todos) y lo que te dice ── */
const nDia=f=>Math.round(parse(f||hoy())/864e5);
const palDe=f=>PALABRA[((nDia(f)*37)%PALABRA.length+PALABRA.length)%PALABRA.length];
function palCita(p){ const L=(BIB.idx||[]).find(x=>x.id===p[0]); const c=p[0]==="Ps"?salmoHoy(p[1]):p[1]; return (L?L.a:p[0])+" "+c+","+p[2]+(p[3]>p[2]?"-"+p[3]:""); }
const palHecha=d=>!!(d&&d.pal&&(d.pal.q||d.pal.v));
function shPalabra(){ const f=hoy(), p=palDe(f), d=dayOf(f), pal=d.pal||{};
  if(!sheet.tx){ Promise.all([bibIndice(),bibLibro(p[0])]).then(([idx,L])=>{ if(!sheet||sheet.view!=="palabra") return; const ch=L.c[p[1]-1]||[]; sheet.tx=ch.slice(p[2]-1,p[3]).map((v,i)=>[p[2]+i,String(v).replace(/^[A-ZÁÉÍÓÚ]{2,6}\.\s+/,"")]); sheet.cita=palCita(p); renderSheet(); }).catch(()=>{ if(sheet){ sheet.err=1; renderSheet(); } });
    return shTop("Palabra del día")+'<p class="hint">'+(sheet.err?"No se pudo abrir la Biblia. Revisá la conexión.":"Abriendo…")+'</p>'; }
  return shTop("Palabra del día","Un pasaje para llevar a tu día")+'<div class="scroll">'+
   '<div class="card pal"><div class="eyebrow">'+esc(cap(fLarga(f)))+'</div><h2 class="st">'+esc(sheet.cita)+'</h2><p class="paltx">'+sheet.tx.map(v=>'<sup>'+v[0]+'</sup>'+esc(v[1])).join(" ")+'</p></div>'+
   '<div class="card palf"><div class="eyebrow">Para vos</div><p class="hint" style="margin:6px 0 12px">Leelo despacio, dos veces. Después escribí con tus palabras.</p>'+
   '<label class="f">¿Qué me dice hoy?<textarea id="palQ" rows="3" maxlength="600" placeholder="Una frase o una palabra que te tocó…">'+esc(pal.q||"")+'</textarea></label>'+
   '<label class="f">¿Cómo lo vivo hoy?<textarea id="palV" rows="3" maxlength="600" placeholder="Algo concreto: en casa, en el trabajo, con alguien…">'+esc(pal.v||"")+'</textarea></label>'+
   '<p class="hint">'+ic("lock")+' Se guarda en Mis oraciones, solo para vos. Mañana te toca otro pasaje.</p></div></div>'+
   '<div class="grid2"><button class="ghost g" data-a="biblia">'+ic("book")+' La Biblia</button><button class="primary" data-a="palOk">'+(palHecha(d)?"Guardar":"Amén")+'</button></div>'; }
function palabraCard(){ const d=dayOf(hoy()), p=palDe(); return '<button class="card lhnow palc" data-a="palabra"><span class="n"><span class="eyebrow">'+ic("book")+' Palabra del día</span><b>'+(BIB.idx?esc(palCita(p)):"Un pasaje para hoy")+'</b><small>'+(palHecha(d)?"Ya la rezaste hoy · tocá para releer":"Leelo y escribí qué te dice")+'</small></span>'+(palHecha(d)?'<span class="okc">'+ic("check")+'</span>':ic("right"))+'</button>'; }

/* ── Misiones diarias del grupo: tres por día, las mismas para todos ── */
const MIS_INICIO="2026-11-06";
const MISIONES=[["e","Leer el Evangelio del día","book",d=>!!d.e,"evangelio"],["r","Rezar el Rosario","rosary",d=>!!d.r,"rosario"],["x","Hacer el examen del día","check",d=>!!d.x,"examen"],
  ["m","Rezar la oración de la mañana","sun",d=>!!d.m,"hora|manana"],["n","Rezar la oración de la noche","moon",d=>!!d.n,"hora|noche"],["or","Escribirle a Dios con tus palabras","pen",d=>!!(d.or&&(d.or.m||d.or.n)),"orar|m"],
  ["a","Rezar el Ángelus","bell",d=>!!d.a,"hora|mediodia"],["s","Conocer al santo del día","star",d=>!!d.s,"santo"]];   /* 2.49: sin Palabra del día, en su lugar el Ángelus */
function misionesDe(f){ const n=nDia(f), out=[]; let k=n*7+3; while(out.length<3){ k=(k*1103515245+12345)%2147483648; const i=Math.floor(k/65536)%MISIONES.length; if(!out.includes(i)) out.push(i); } return out.map(i=>MISIONES[i]); }
function misDia(f){ const d=dayOf(f)||{}, L=misionesDe(f).map(m=>({k:m[0],t:m[1],ic:m[2],ok:m[3](d),a:m[4]})); return {L,n:L.filter(x=>x.ok).length}; }
const MIS_PTS=10, MIS_BONO=10, MIS_FALTA=15;
function misPts(f){ if(f<MIS_INICIO||f>hoy()) return 0; const n=misDia(f).n; if(n===0) return f<hoy()?-MIS_FALTA:0; return n*MIS_PTS+(n===3?MIS_BONO:0); }
function misionesHTML(R,u){ const M=misDia(hoy()), ya=(R||[]).filter(x=>x.mh&&x.mh.f===hoy()&&x.mh.n>=3);
  return '<div class="card gmis"><div class="hd"><div class="eyebrow">Misiones de hoy</div><span class="chip'+(M.n===3?" ok":"")+'">'+M.n+' de 3</span></div>'+
   M.L.map(m=>{ const [a,p]=String(m.a).split("|"); return '<button class="mrow'+(m.ok?" ok":"")+'" data-a="'+a+'"'+(p?' data-p="'+p+'"':'')+'><span class="mc">'+ic(m.ok?"check":m.ic)+'</span><span class="n"><b>'+esc(m.t)+'</b><small>'+(m.ok?"Hecha":"+"+MIS_PTS+" puntos")+'</small></span>'+(m.ok?'':ic("right"))+'</button>'; }).join("")+
   '<p class="hint" style="margin-top:10px">Cada misión suma '+MIS_PTS+' puntos al ranking y las tres juntas, '+MIS_BONO+' más. Si un día no hacés ninguna, perdés '+MIS_FALTA+'. Cambian a la medianoche.</p>'+
   (ya.length?'<p class="hint gya">'+ic("check")+' Ya cumplieron las tres: <b>'+ya.map(x=>esc(x.uid===u?"vos":x.n)).join(", ")+'</b></p>':'')+'</div>'; }

/* ── Premios de la semana: rosarios y colores exclusivos ── */
const ROSARIOS=[["clasico","Clásico","El de siempre"],["madera","Madera de olivo","Cuentas de madera, como las de Tierra Santa"],["nacar","Nácar","Cuentas de nácar, blancas y suaves"],["plata","Plata","Cuentas de plata"],["cristal","Cristal azul","Cuentas de cristal, azul mariano"],["rubi","Rubí","Cuentas rojas, por los mártires"],["oro","Oro","Cuentas de oro, el más difícil"],["ebano","Ébano y plata","Cuentas de ébano con brillo de plata"],["amatista","Amatista","Cuentas violetas, el color de la penitencia"],["coral","Coral","Cuentas de coral, rojo suave"],["jade","Jade","Cuentas de jade, verde profundo"],["lapis","Lapislázuli","Cuentas de lapislázuli, azul intenso"]];
const ACENTOS=[["ambar","Ámbar","#F2B544","#8A2638"],["oro","Oro viejo","#E3C26E","#A7841F"],["mariano","Azul mariano","#8DB4F2","#2F63B8"],["rubi","Rubí","#EE7D8C","#B5293F"],["plata","Plata","#CBD4E0","#5D6B7E"],["lila","Lila de Adviento","#BBA2EE","#6E4BB8"],["purpura","Púrpura real","#C58BE8","#7B3FA0"],["esmeralda","Verde esperanza","#7FD1A0","#2E7D55"],["rosa","Rosa mariana","#F4A8C4","#B03A6B"],["liturgico","Litúrgico","conic-gradient(#7FC795 0 25%,#B79CE8 0 50%,#EBD9A6 0 75%,#E2726A 0)","#2E7D4F"]];
/* 2.31 (Lorenzo: «el color litúrgico, para premium»): con Scaeli+, el color de la app sigue el del tiempo litúrgico (verde, morado, blanco/oro, rojo; rosa en Gaudete y Laetare) */
function litCod(){ const t=tiempoLit(), d=new Date(); if(d.getDay()===0){ const nav=new Date(d.getFullYear(),11,25), dom3=masDias(masDias(nav,-(nav.getDay()===0?7:nav.getDay())),-7), P=pascua(d.getFullYear()), lae=masDias(P,-21); const mismo=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); if(mismo(d,dom3)||mismo(d,lae)) return "p"; }
  return {Adviento:"v",Cuaresma:"v",Navidad:"w",Pascua:"w",Triduo:"r","Pentecostés":"r"}[t.n]||"g"; }
const PREMIOS=["ros:madera","ac:oro","ros:nacar","ac:mariano","ros:plata","ac:rubi","ros:cristal","ac:plata","ros:rubi","ac:lila","ros:oro"];
let premios={items:[],vis:[]};
const premioDe=lun=>PREMIOS[((nSemana(lun)%PREMIOS.length)+PREMIOS.length)%PREMIOS.length];
const premioNom=k=>{ const [t,id]=k.split(":"); const x=(t==="ros"?ROSARIOS:ACENTOS).find(y=>y[0]===id); return x?(t==="ros"?"Rosario de "+x[1].toLowerCase().replace(/^de /,""):"Color "+x[1].toLowerCase()):k; };
const tengo=k=>k==="ros:clasico"||k==="ac:ambar"||(k==="ac:liturgico"&&esPlus())||(premios.items||[]).includes(k);
function ganoSemana(lun){ const s=statsSemana(lun); if(s.d>=7) return "7 días con Dios"; if(s.mi>=5) return "las misiones de 5 días";
  if(grupo.L&&grupo.L.length>1&&desafioEstado(lun).ok) return "la meta del grupo"; return ""; }
let premT=null;
function premiosRevisar(){ clearTimeout(premT); premT=setTimeout(async()=>{ if(!backend||!profile) return; const nuevos=[]; const it=new Set(premios.items||[]), vis=new Set(premios.vis||[]);
  for(let i=1;i<=6;i++){ const lun=addDays(semanaDe(),-7*i); if(vis.has(lun)) continue; const por=ganoSemana(lun); if(!por) continue; const k=premioDe(lun); vis.add(lun); if(!it.has(k)){ it.add(k); nuevos.push([k,por]); } }
  if(vis.size!==(premios.vis||[]).length){ premios={items:[...it],vis:[...vis].sort().slice(-30)}; await backend.setDoc("daily_settings/premios",premios); if(nuevos.length&&!sobrio()) toast("Ganaste: "+premioNom(nuevos[0][0])+" (por "+nuevos[0][1]+")"); } },1500); }
/* 2.19: lo exclusivo de Scaeli+ se compra en la Tienda y solo se usa con Scaeli+ (queda guardado si se vence) */
const PLUS_TIENDA=["ac:purpura","ac:esmeralda","ac:rosa","ac:liturgico","ros:ebano","ros:amatista"], soloPlus=k=>PLUS_TIENDA.includes(k), usable=k=>tengo(k)&&(!soloPlus(k)||esPlus());
const rosDis=()=>{ const r=(profile||{}).ros||"clasico"; return usable("ros:"+r)?r:"clasico"; };
function acentoAplicar(){ const a=(profile||{}).acento||"ambar", ok=usable("ac:"+a)?a:"ambar"; if(ok==="ambar") document.documentElement.removeAttribute("data-acento"); else document.documentElement.setAttribute("data-acento",ok);
  if(ok==="liturgico") document.documentElement.setAttribute("data-lit",litCod()); else document.documentElement.removeAttribute("data-lit"); }
function premiosHTML(){ const lun=semanaDe(), k=premioDe(lun), r=rosDis(), a=(profile||{}).acento||"ambar";
  const op=(t,L,sel)=>L.map(x=>{ const kk=t+":"+x[0], si=tengo(kk); return '<button class="prem'+(si?"":" lock")+'" data-a="'+(si?"premUsar":kk==="ac:liturgico"?"plus":"premInfo")+'" data-p="'+kk+'" aria-pressed="'+(sel===x[0])+'">'+(t==="ros"?'<span class="rmues r-'+x[0]+'"><i></i><i></i><i></i><i></i><i></i></span>':'<span class="amues" style="--c:'+x[2]+'"></span>')+'<b>'+esc(x[1])+'</b>'+(si?'':'<small>'+ic("lock")+(kk==="ac:liturgico"?' Scaeli+':' Premio')+'</small>')+'</button>'; }).join("");
  return '<div class="card premc" id="premsec"><div class="eyebrow">Tus premios</div><p class="hint" style="margin:6px 0 12px">Cada semana hay un premio exclusivo. Se gana con <b>7 días con Dios</b>, con <b>las misiones del grupo 5 días</b> o <b>cumpliendo la meta del grupo</b>. Esta semana: <b>'+esc(premioNom(k))+'</b>.</p>'+
   '<div class="sect">Rosario</div><div class="premrow">'+op("ros",ROSARIOS,r)+'</div><div class="sect">Color de la app</div><div class="premrow">'+op("ac",ACENTOS,a)+'</div></div>'; }

/* ── Álbum de santos (1.11): cartas con los santos del juego Scaeli. Un álbum por grupo que se llena entre todos;
   cada uno abre un sobre de 3 cartas por semana (con 5 días con Dios). Cada carta queda en la ficha del que la sacó (cs: id→cuándo)
   y el álbum del grupo es la unión de todas las fichas: no hace falta tocar las reglas de Firestore. ── */
const CR={
 gloria:{nm:"Gloria",p:4,met:["#FFFFFF","#F7EBCB","#D9B56A","#9C7330","#4A3410"],gem:["#FFFFFF","#CFE6FF","#6E9BD8"],sky:["#FFF3D2","#7FA6E0","#1C2A5E"],nub:"#F4E6C8",pn:"#0E1328",tx:"#F6EFDD",acc:"#F2D27A"},
 martir:{nm:"Mártir",p:3,met:["#FFF2E6","#F2C6A0","#C9874A","#7A4A1E","#2E1606"],gem:["#FFD6D0","#E0283C","#5A0612"],sky:["#FFD2A8","#C8463E","#3A0A14"],nub:"#E9A08A",pn:"#16070B",tx:"#F4E4DC",acc:"#F2B07A"},
 oro:{nm:"Oro",p:2,met:["#FFFBEA","#FBE3A0","#DDA544","#8E5A16","#3A2206"],gem:["#FFF6D0","#F2B544","#8A4E0A"],sky:["#FFF0C8","#E6A24A","#4A2408"],nub:"#F0C887",pn:"#130E07",tx:"#F4EBD8",acc:"#F2C562"},
 plata:{nm:"Plata",p:1,met:["#FFFFFF","#E8EDF4","#B4BECC","#6A7586","#232A35"],gem:["#E6F4FF","#4C8BE0","#122E66"],sky:["#EEF5FF","#8AA6CC","#1C2A40"],nub:"#C9D6E8",pn:"#0C1118",tx:"#E9EEF5",acc:"#C9D6E8"}};
const CR_ORDEN=["gloria","martir","oro","plata"];
const CARTA=Object.fromEntries(CARTAS.map(c=>[c.id,c]));
const SOBRE_DIAS=5;
const CSIM={gloria:'<circle r="5.6" fill="none" stroke="#fff" stroke-width="1.8"/><circle r="1.8" fill="#fff"/>',
 martir:'<path d="M0 7V-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M0-2C-1.6-5.4-5-6.6-7.4-5.8-4.8-5.2-2.4-3.8 0-2zM0-2C1.6-5.4 5-6.6 7.4-5.8 4.8-5.2 2.4-3.8 0-2zM0 1.6C-1.6-.6-4.4-1.2-6.2-.6-4.2-.2-2 .6 0 1.6zM0 1.6C1.6-.6 4.4-1.2 6.2-.6 4.2-.2 2 .6 0 1.6z" fill="#fff"/>',
 oro:'<path d="M0-7V7M-4.6-2.6H4.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
 plata:'<path d="M0-6.6l1.9 4.6 5 .4-3.8 3.3 1.2 4.9L0 3.9l-4.3 2.7 1.2-4.9-3.8-3.3 5-.4z" fill="#fff"/>'};
const CW=252, CH=386;
const rrp=(x,y,w,h,r)=>"M"+(x+r)+" "+y+"H"+(x+w-r)+"A"+r+" "+r+" 0 0 1 "+(x+w)+" "+(y+r)+"V"+(y+h-r)+"A"+r+" "+r+" 0 0 1 "+(x+w-r)+" "+(y+h)+"H"+(x+r)+"A"+r+" "+r+" 0 0 1 "+x+" "+(y+h-r)+"V"+(y+r)+"A"+r+" "+r+" 0 0 1 "+(x+r)+" "+y+"Z";
const CARCO="M6 0H206A6 6 0 0 1 212 6V216A6 6 0 0 1 206 222H6A6 6 0 0 1 0 216V6A6 6 0 0 1 6 0Z";
/* degradados compartidos (uno por rareza): se ponen una sola vez en la página */
function cartaDefs(){ if(document.getElementById("cdefs")) return; const d=document.createElementNS("http://www.w3.org/2000/svg","svg"); d.id="cdefs"; d.setAttribute("aria-hidden","true"); d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
  d.innerHTML="<defs>"+CR_ORDEN.map(t=>{ const m=CR[t].met, g=CR[t].gem;
   return '<linearGradient id="cme-'+t+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+m[1]+'"/><stop offset=".18" stop-color="'+m[0]+'"/><stop offset=".32" stop-color="'+m[2]+'"/><stop offset=".5" stop-color="'+m[3]+'"/><stop offset=".64" stop-color="'+m[1]+'"/><stop offset=".8" stop-color="'+m[2]+'"/><stop offset="1" stop-color="'+m[3]+'"/></linearGradient>'+
    '<linearGradient id="cmv-'+t+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+m[0]+'"/><stop offset=".45" stop-color="'+m[2]+'"/><stop offset=".55" stop-color="'+m[3]+'"/><stop offset="1" stop-color="'+m[1]+'"/></linearGradient>'+
    '<radialGradient id="cge-'+t+'" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="'+g[0]+'"/><stop offset=".45" stop-color="'+g[1]+'"/><stop offset="1" stop-color="'+g[2]+'"/></radialGradient>'+
    '<pattern id="ctr-'+t+'" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M4.5 1.2a2 2 0 0 1 0 3.3 2 2 0 0 1 0 3.3M1.2 4.5a2 2 0 0 1 3.3 0 2 2 0 0 1 3.3 0" fill="none" stroke="'+m[4]+'" stroke-opacity=".45" stroke-width=".7"/><circle cx="4.5" cy="4.5" r=".7" fill="'+m[4]+'" fill-opacity=".5"/></pattern>'; }).join("")+"</defs>";
  document.body.prepend(d); }
const _marco={};
/* 2.1.2: el marco es un dibujo en pixel art (uno por rareza, assets/cartas) y el número va en el medallón */
function cartaMarco(t,num){ return '<img class="marco" src="assets/cartas/marco-'+t+'.png" alt="" draggable="false"><span class="cnum">'+num+'</span>'; }
function cartaMarcoSvg(t,num){ if(!_marco[t]){ const r=CR[t], m=r.met, me="url(#cme-"+t+")", mv="url(#cmv-"+t+")", ge="url(#cge-"+t+")";
  const esq='<g transform="translate(3 3) scale(.62)"><path d="M8 52C8 24 22 10 52 8 40 14 30 20 26 30 22 26 16 26 14 32 12 38 18 42 22 38 20 44 14 48 8 52Z" fill="'+me+'" stroke="'+m[4]+'" stroke-width="1"/><path d="M18 18C24 12 32 10 40 10" fill="none" stroke="'+m[4]+'" stroke-width=".8" opacity=".8"/><circle cx="17" cy="17" r="3.4" fill="'+ge+'" stroke="'+m[4]+'" stroke-width=".8"/></g>';
  let pips=""; for(let j=0;j<r.p;j++){ const x=-(r.p-1)*4.5+j*9; pips+='<polygon points="'+x+',-3.6 '+(x+3)+',0 '+x+',3.6 '+(x-3)+',0" fill="'+ge+'" stroke="'+m[4]+'" stroke-width=".6"/>'; }
  let hojas=""; [-1,1].forEach(sx=>{ for(let j=0;j<4;j++){ const cx=(sx*(28-j*5)).toFixed(1), cy=(-1-j*3.2).toFixed(1); hojas+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="3.4" ry="1.6" transform="rotate('+(sx*(-50+j*12))+' '+cx+' '+cy+')" fill="'+mv+'" stroke="'+m[4]+'" stroke-width=".4"/>'; } });
  _marco[t]=['<svg class="marco" viewBox="0 0 '+CW+' '+CH+'" aria-hidden="true">'+
   '<path d="'+rrp(0,0,CW,CH,16)+' '+rrp(13,13,CW-26,CH-26,8)+'" fill-rule="evenodd" fill="'+me+'"/>'+
   '<path d="'+rrp(4,4,CW-8,CH-8,13)+' '+rrp(11,11,CW-22,CH-22,9)+'" fill-rule="evenodd" fill="url(#ctr-'+t+')"/>'+
   '<path d="'+rrp(.5,.5,CW-1,CH-1,15.5)+'" fill="none" stroke="'+m[4]+'"/><path d="'+rrp(1.5,1.5,CW-3,CH-3,14.5)+'" fill="none" stroke="'+m[0]+'" stroke-opacity=".8"/>'+
   '<path d="'+rrp(4,4,CW-8,CH-8,13)+'" fill="none" stroke="'+m[4]+'" stroke-opacity=".55" stroke-width=".8"/><path d="'+rrp(11,11,CW-22,CH-22,9)+'" fill="none" stroke="'+m[0]+'" stroke-opacity=".9"/><path d="'+rrp(13,13,CW-26,CH-26,8)+'" fill="none" stroke="'+m[4]+'" stroke-width="1.6"/>'+
   esq+'<g transform="translate('+CW+' 0) scale(-1 1)">'+esq+'</g><g transform="translate(0 '+CH+') scale(1 -1)">'+esq+'</g><g transform="translate('+CW+' '+CH+') scale(-1 -1)">'+esq+'</g>'+
   '<g transform="translate('+CW/2+' 12)"><path d="M-46 0C-34 0-26-2-20-8L20-8C26-2 34 0 46 0 34 3 26 6 20 12L-20 12C-26 6-34 3-46 0Z" fill="'+mv+'" stroke="'+m[4]+'"/><path d="M0-20 17 0 0 22-17 0Z" fill="'+mv+'" stroke="'+m[4]+'" stroke-width="1.2"/><path d="M0-14 11.5 0 0 15.5-11.5 0Z" fill="'+ge+'" stroke="'+m[4]+'" stroke-width=".8"/><path d="M0-14 11.5 0 0-2Z" fill="#fff" fill-opacity=".35"/><path d="M0 15.5-11.5 0 0 2Z" fill="#000" fill-opacity=".25"/><g transform="scale(.82)">'+CSIM[t]+'</g></g>'+
   '<g transform="translate('+CW/2+' '+(CH-12)+')"><path d="M-70 0H-22M22 0H70" stroke="'+mv+'" stroke-width="7" stroke-linecap="round"/><path d="M-70 0H-22M22 0H70" stroke="'+m[4]+'" stroke-width=".8" stroke-opacity=".7"/><g transform="translate(-46 0)">'+pips+'</g>'+
   '<g opacity=".9"><path d="M-30 4C-26-6-20-12-12-14M30 4C26-6 20-12 12-14" fill="none" stroke="'+mv+'" stroke-width="2.2"/>'+hojas+'</g><circle r="17" fill="'+mv+'" stroke="'+m[4]+'"/><circle r="13" fill="'+r.pn+'" stroke="'+m[0]+'" stroke-opacity=".7" stroke-width=".8"/>'+
   '<text y="4.4" text-anchor="middle" class="num" fill="'+m[1]+'">', '</text><text x="48" y="2.6" text-anchor="middle" class="set" fill="'+m[4]+'">SCAELI</text></g></svg>']; }
  return _marco[t][0]+num+_marco[t][1]; }
const _rosa={};
function cartaRosa(t){ if(_rosa[t]) return _rosa[t]; const s=CR[t].sky, cols=[s[0],CR[t].acc,s[1]], P=(r,a)=>(r*Math.cos(a)).toFixed(1)+" "+(r*Math.sin(a)).toFixed(1); let o="", ln="", ci="";
  for(let i=0;i<16;i++){ const a=i*22.5*Math.PI/180; o+='<path d="M0 0L'+P(90,a-.17)+'A90 90 0 0 1 '+P(90,a+.17)+'Z" fill="'+cols[i%3]+'"/>'; ln+='<path d="M0 0L'+P(90,a-.17)+'"/>'; }
  for(let i=0;i<8;i++){ const a=(i*45+11)*Math.PI/180, c=P(58,a).split(" "); o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="15" fill="'+cols[(i+1)%3]+'"/>'; ci+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="15"/>'; }
  return _rosa[t]='<svg class="rosa" viewBox="-100 -100 200 200" aria-hidden="true">'+o+'<circle r="26" fill="'+cols[0]+'"/><g fill="none" stroke="#000" stroke-opacity=".55" stroke-width="2.6"><circle r="90"/><circle r="26"/>'+ci+ln+'</g></svg>'; }
const CNUBES='<div class="nubes">'+[[-30,30,120,46],[130,26,130,50],[40,14,140,40],[-20,0,110,34],[150,0,100,34]].map(x=>'<i style="left:'+x[0]+'px;bottom:'+x[1]+'px;width:'+x[2]+'px;height:'+x[3]+'px"></i>').join("")+'</div>';
const CCATE='<svg class="catedral" viewBox="0 0 212 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40V30h14v-8h6v8h10V18l5-8 5 8v12h12V24h8v6h20V12l4-10 4 10v18h22V20l6-8 6 8v10h16v-6h8v6h12V18l5-8 5 8v12h10v-8h6v8h14v10z"/></svg>';
const cvars=t=>{ const r=CR[t], m=r.met, s=r.sky; return "--m0:"+m[0]+";--m1:"+m[1]+";--m2:"+m[2]+";--m3:"+m[3]+";--m4:"+m[4]+";--s0:"+s[0]+";--s1:"+s[1]+";--s2:"+s[2]+";--nub:"+r.nub+";--pn:"+r.pn+";--tx:"+r.tx+";--acc:"+r.acc; };
const cimg=c=>"assets/santos/"+c.id+".png";
/* la carta entera, a su medida de diseño (252×386); .cw la escala con --k */
function cartaHTML(c){ const t=c.r, w=c.w*4, h=c.h*4, src=cimg(c);
  return '<div class="carta r-'+t+'" style="'+cvars(t)+'"><div class="panel"><div class="pin"><div class="damasco"></div>'+
   '<div class="arte"><div class="ventana"><div class="cielo"></div>'+cartaRosa(t)+'<div class="haz"></div><div class="rayos"></div>'+CCATE+CNUBES+'<div class="aura"></div><div class="polvo">'+'<i></i>'.repeat(12)+'</div><div class="piso"></div>'+
    '<img class="refl" src="'+src+'" alt="" style="width:'+w+'px;height:'+h+'px;bottom:'+(22-h)+'px"><img class="cpj" src="'+src+'" alt="" style="width:'+w+'px;height:'+h+'px"><div class="vig"></div></div>'+
    '<svg class="arco" viewBox="-6 -6 224 234" aria-hidden="true"><path d="'+CARCO+'" fill="none" stroke="url(#cmv-'+t+')" stroke-width="5"/><path d="'+CARCO+'" fill="none" stroke="'+CR[t].met[4]+'"/><path d="M4 4H208V218H4Z" fill="none" stroke="'+CR[t].met[0]+'" stroke-opacity=".35" stroke-width=".8"/></svg></div>'+
   '<div class="placa'+(c.n.length>21?" largo":"")+'"><span class="o">✠</span><b>'+esc(c.n)+'</b><span class="o">✠</span></div>'+
   '<div class="fiesta"><span class="l"></span>'+esc(c.f)+'<span class="l"></span></div><div class="ctag">'+esc(c.tag)+'</div>'+
   '<div class="cfrase"><span class="cq">«</span>'+esc(c.fr)+'<span class="cq">»</span></div></div></div>'+cartaMarco(t,c.i)+
   '<div class="brillo"></div>'+(t==="gloria"?'<div class="holo"></div><div class="chispas"><i></i><i></i><i></i><i></i><i></i></div>':'')+'</div>'; }
/* 2.1.3 · el lugar vacío del álbum: el marco de su rareza apagado, la silueta del santo, su número y su nombre */
function huecoHTML(c){ const t=c.r, w=c.w*4, h=c.h*4;
  return '<div class="carta hueco2 r-'+t+'" style="'+cvars(t)+'"><div class="panel"><div class="pin"><div class="hsil"><img src="'+cimg(c)+'" alt="" loading="lazy" style="width:'+w+'px;height:'+h+'px"></div>'+
   '<div class="placa'+(c.n.length>21?" largo":"")+'"><span class="o">✠</span><b>'+esc(c.n)+'</b><span class="o">✠</span></div><div class="fiesta"><span class="l"></span>'+esc(c.f)+'<span class="l"></span></div><div class="ctag">'+CR[t].nm+'</div></div></div>'+cartaMarco(t,c.i)+'</div>'; }
/* el dorso: el mismo marco dorado con el arco, la cruz y la escalera de Scaeli */
function dorsoHTML(){ return '<div class="carta dorso" style="'+cvars("oro")+'"><img class="dimg" src="assets/cartas/dorso.webp" alt="" draggable="false"><div class="brillo"></div></div>'; }
function dorsoHTMLSvg(){ return '<div class="carta dorso" style="'+cvars("oro")+'"><div class="panel dp"><svg class="emb" viewBox="0 0 120 150" aria-hidden="true"><circle cx="60" cy="62" r="56" fill="url(#cdl)"/><defs><radialGradient id="cdl"><stop offset="0" stop-color="#FFF6D6"/><stop offset=".5" stop-color="#F2B544" stop-opacity=".45"/><stop offset="1" stop-color="#F2B544" stop-opacity="0"/></radialGradient></defs>'+
  '<path d="M18 132V62C18 32 38 14 60 10 82 14 102 32 102 62V132" fill="none" stroke="url(#cmv-oro)" stroke-width="5"/><path d="M28 132V64C28 40 42 25 60 21 78 25 92 40 92 64V132" fill="none" stroke="url(#cmv-oro)" stroke-width="1.5" opacity=".7"/><path d="M60 40v34M48 52h24" stroke="url(#cmv-oro)" stroke-width="5" stroke-linecap="round"/><g fill="url(#cmv-oro)"><rect x="34" y="104" width="52" height="6" rx="1"/><rect x="28" y="114" width="64" height="6" rx="1"/><rect x="22" y="124" width="76" height="7" rx="1"/></g></svg>'+
  '<div class="dt">SCAELI</div><div class="ds">Álbum de santos</div></div>'+cartaMarco("oro","✠")+'<div class="brillo"></div></div>'; }
/* contenedor escalado: .cw.fit ocupa el ancho de su celda (cartasAjustar calcula la escala) */
const cw=(inner,k,cls)=>'<div class="cw'+(k?"":" fit")+(cls?" "+cls:"")+'"'+(k?' style="--k:'+k+'"':'')+'>'+inner+'</div>';
function cartasAjustar(){ document.querySelectorAll(".cw.fit").forEach(e=>{ const w=e.clientWidth; if(w) e.style.setProperty("--k",(w/CW).toFixed(4)); }); }
addEventListener("resize",()=>cartasAjustar()); cartaDefs();

let album={v:2,c:{},t:{},ab:[]};
const fechaMD=f=>{ const m=/^(\d+) de (\w+)$/.exec(f||""); if(!m) return ""; const i=MESES.indexOf(m[2]); return i<0?"":String(i+1).padStart(2,"0")+"-"+String(+m[1]).padStart(2,"0"); };
/* el álbum personal de 1.10 (figuritas por fecha del santoral) pasa a cartas por la fecha de la fiesta */
function albNorm(v){ v=v||{}; if(v.v===2) return {c:{},t:{},ab:[],...v}; const o={v:2,c:{},t:{},ab:[]}, viejo=v.c||{}, ahora=Math.round(Date.now()/1000);
  Object.keys(viejo).forEach(k=>{ if(!(viejo[k]>0)) return; const c=CARTAS.find(x=>fechaMD(x.f)===k); if(c){ o.c[c.id]=(o.c[c.id]||0)+viejo[k]; o.t[c.id]=o.t[c.id]||ahora; } o.mig=1; }); return o; }
async function albGuardar(){ const a={...album}; delete a.mig; await backend.setDoc("daily_settings/album",a); grupoSync(); }
const enGrupo=()=>!!(grupo.gid&&grupo.meta);
const actAmMia=()=>Object.fromEntries(Object.entries(actividad.am||{}).filter(([k,t])=>t>Date.now()-3*864e5));
/* el álbum del grupo: cada carta con quién la sumó primero */
function albGrupo(){ const u=yo(), M={}; let L=(enGrupo()&&grupo.L)||[]; L=L.filter(x=>x.uid!==u).concat([{uid:u,n:"vos",cs:album.t||{}}]);
  L.forEach(x=>Object.entries(x.cs||{}).forEach(([id,t])=>{ if(!CARTA[id]) return; if(!M[id]||t<M[id].t) M[id]={t,uid:x.uid,n:x.uid===u?"vos":x.n}; })); return M; }
function sobreEstado(){ const lun=semanaDe(); if((album.ab||[]).includes(lun)) return {k:"hecho"}; if(!enGrupo()) return {k:"grupo"}; const d=statsSemana(lun).d; return d<SOBRE_DIAS?{k:"dias",d}:{k:"listo",d}; }
function albSortear(G){ const out=[]; for(let i=0;i<3;i++){ const x=Math.random(), r=x<.06?"gloria":x<.22?"martir":x<.48?"plata":"oro"; let pool=CARTAS.filter(c=>c.r===r&&!out.includes(c.id)); const falta=pool.filter(c=>!G[c.id]); if(falta.length&&Math.random()<.4) pool=falta; out.push(pool[Math.floor(Math.random()*pool.length)].id); } return out; }
const fCorta=t=>{ const d=new Date(t*1000); return d.getDate()+" "+MESES[d.getMonth()].slice(0,3); };
function sobreHTML(cls){ return '<div class="sobre3 v2'+(cls?" "+cls:"")+'"><img class="sb-img" src="assets/cartas/sobre.png" alt="" draggable="false"><div class="sb-brillo"></div></div>'; }
function sobreHTMLSvg(cls){ return '<div class="sobre3'+(cls?" "+cls:"")+'"><div class="sb-borde t"></div><div class="sb-cuerpo"><div class="sb-brillo"></div><div class="sb-arco"><img src="assets/santos/teresita.png" alt=""><img src="assets/santos/miguel.png" alt=""><img src="assets/santos/francisco.png" alt=""></div><div class="sb-tit">Sobre de santos</div><div class="sb-sub">3 cartas · 1 por semana</div><div class="sb-sello">✠</div></div><div class="sb-borde b"></div></div>'; }
function sobreBox(){ const e=sobreEstado(), falta=SOBRE_DIAS-(e.d||0);
  const tx=e.k==="listo"?["Tu sobre de la semana está listo","Rezaste "+e.d+" días con Dios esta semana. Abrilo y sumá tus cartas al álbum del grupo."]:
   e.k==="hecho"?["Ya abriste el sobre de esta semana","El próximo sale el lunes, con 5 días con Dios."]:
   e.k==="grupo"?["Sumate a un grupo para abrir sobres","El álbum se llena entre todos los del grupo: cada uno abre un sobre de 3 cartas por semana."]:
   ["Te "+(falta===1?"falta 1 día":"faltan "+falta+" días")+" con Dios para el sobre",e.d+" de "+SOBRE_DIAS+" días esta semana. Cada semana cada uno del grupo abre un sobre de 3 cartas."];
  return '<div class="card sobrec'+(e.k==="listo"?" listo":"")+'"><div class="sbmini">'+sobreHTML()+'</div><div class="n"><b>'+tx[0]+'</b><p class="hint">'+tx[1]+'</p>'+
   (e.k==="dias"?'<div class="pips5">'+Array.from({length:SOBRE_DIAS},(_,i)=>'<i'+(i<e.d?' class="on"':'')+'></i>').join("")+'</div>':'')+'</div>'+
   (e.k==="listo"?'<button class="primary" data-a="sobreAbrir">Abrir el sobre</button>':e.k==="grupo"?'<button class="ghost g" data-a="grupo">'+ic("user")+' Ir a mi grupo</button>':'')+'</div>'; }
function shAlbum(){ const G=albGrupo(), n=Object.keys(G).length, F=sheet.fr||"", L=CARTAS.filter(c=>!F||c.r===F), lleno=n>=CARTAS.length;
  return shTop("Álbum de santos",enGrupo()?"Álbum del grupo «"+esc(grupo.meta.n)+"»":"Se llena entre todos los del grupo")+'<div class="scroll"><div class="albport"><img src="assets/cartas/album.webp" alt=""></div>'+
   '<div class="card albtop"><div class="albh"><div><div class="eyebrow">'+(enGrupo()?"Entre todos":"Tus cartas")+'</div><b class="big2">'+n+'<small> / '+CARTAS.length+'</small></b></div><div class="albr">'+CR_ORDEN.map(t=>{ const tot=CARTAS.filter(c=>c.r===t).length, h=CARTAS.filter(c=>c.r===t&&G[c.id]).length; return '<span class="rz r-'+t+'" style="'+cvars(t)+'"><i></i>'+h+'/'+tot+'</span>'; }).join("")+'</div></div>'+
   '<div class="bar3"><i style="width:'+Math.round(n/CARTAS.length*100)+'%"></i></div>'+
   (lleno?'<button class="primary" data-a="diploma">'+ic("star")+' ¡Álbum completo! Ver el diploma</button>':'<p class="hint" style="margin:10px 0 0">Las cartas repetidas no suman. Quien complete el álbum con su grupo recibe de regalo el álbum impreso.</p>')+'</div>'+
   (lleno?'':sobreBox())+
   '<div class="chips albf">'+[["","Todas"]].concat(CR_ORDEN.map(t=>[t,CR[t].nm])).map(x=>'<button data-a="albFiltro" data-p="'+x[0]+'" aria-pressed="'+(F===x[0])+'">'+x[1]+'</button>').join("")+'</div>'+
   '<div class="albgrid">'+L.map(c=>G[c.id]?'<button class="albcel" data-a="figu" data-p="'+c.id+'" aria-label="'+esc(c.n)+'">'+cw(cartaHTML(c))+'<small class="quien">'+(G[c.id].n==="vos"?"La sumaste vos":esc(G[c.id].n))+'</small></button>':
    '<span class="albcel">'+cw(huecoHTML(c),0,"hueco")+'<small class="quien muted">Falta</small></span>').join("")+'</div></div>'+
   '<button class="primary ink" data-a="cerrar">Volver</button>'; }
function shSobre(){ const L=(sheet.sale||[]).map(id=>CARTA[id]).filter(Boolean), nv=sheet.nuevas||[];
  const top='<div class="ftop"><button class="iconbtn ghost g" data-a="album" aria-label="Volver al álbum">'+ic("x")+'</button><span style="flex:1"></span><span class="ft">Sobre de santos</span></div>';
  if(!sheet.abierto) return top+'<div class="scroll fcuerpo fcen sobrev"><button class="sbgrande" data-a="sobreRasgar" aria-label="Abrir el sobre">'+sobreHTML("vibra")+'</button><p class="fhint">Tocá el sobre para abrirlo</p></div><div class="fpie"><span></span><button class="primary" data-a="sobreRasgar">Abrir</button></div>';
  const mejor=CR_ORDEN.find(t=>L.some(c=>c.r===t));
  return top+'<div class="scroll fcuerpo fcen sobrev abierto"><div class="sbroto">'+sobreHTML("roto")+'</div>'+
   '<div class="fla">'+(mejor==="gloria"?"¡Salió una carta Gloria!":mejor==="martir"?"¡Salió un mártir!":"Tu sobre de la semana")+'</div><h2 class="fh" style="margin:6px 0 0">'+(nv.length?(nv.length===1?"Una carta nueva para el álbum":nv.length+" cartas nuevas para el álbum"):"Esta vez ya estaban todas en el álbum")+'</h2>'+
   '<div class="salen">'+L.map((c,i)=>'<button class="sale" style="--d:'+(0.5+i*0.55)+'s" data-a="figu" data-p="'+c.id+'" aria-label="'+esc(c.n)+'"><span class="flip"><span class="cara fr">'+cw(cartaHTML(c))+'</span><span class="cara ds">'+cw(dorsoHTML())+'</span></span>'+(nv.includes(c.id)?'<span class="nueva">Nueva</span>':'<span class="nueva rep">Ya estaba</span>')+'</button>').join("")+'</div>'+
   '<p class="fhint">Tocá una carta para leer su historia.</p></div><div class="fpie"><span></span><button class="primary" data-a="album">Ver el álbum</button></div>'; }
function shFigu(){ const c=CARTA[sheet.p]; if(!c) return shTop("Carta"); const G=albGrupo(), q=G[c.id];
  return shTop(esc(c.n),"Carta "+CR[c.r].nm+" · N.º "+c.i)+'<div class="scroll"><div class="figuwrap">'+(q?cw(cartaHTML(c),0,"grande"):cw(dorsoHTML(),0,"grande"))+'</div>'+
   '<div class="card"><div class="eyebrow">'+esc(c.f)+' · '+esc(c.tag)+'</div><p class="q sm" style="margin:10px 0 4px">«'+esc(c.fr)+'»</p><p class="texto" style="margin-top:12px">'+esc(c.bio)+'</p>'+
   (q?'<p class="hint" style="margin-top:12px">'+ic("user")+' '+(q.n==="vos"?"La sumaste vos al álbum":"La sumó "+esc(q.n)+" al álbum")+' el '+fCorta(q.t)+'.</p>':'<p class="hint" style="margin-top:12px">Todavía no está en el álbum.</p>')+'</div>'+
   '</div><div class="grid2"><button class="ghost g" data-a="album">'+ic("left")+' Álbum</button><button class="primary" data-a="cerrar">Listo</button></div>'; }
/* código del diploma: las letras del grupo + un control, para verificarlo en Firebase (grupos/{gid}) */
function albCodigo(gid){ gid=String(gid||"LOCAL"); let h=7; for(const ch of gid+"|album") h=(h*31+ch.charCodeAt(0))%1679616; return "ALB-"+gid.toUpperCase()+"-"+h.toString(36).toUpperCase().padStart(4,"0"); }
function shDiploma(){ const G=albGrupo(), fin=Math.max(...Object.values(G).map(x=>x.t)), M=(enGrupo()&&grupo.L||[]).map(x=>x.uid===yo()?"Vos ("+esc(x.n)+")":esc(x.n));
  return '<div class="ftop"><button class="iconbtn ghost g" data-a="album" aria-label="Volver al álbum">'+ic("x")+'</button><span style="flex:1"></span><span class="ft">Diploma</span></div>'+
   '<div class="scroll fcuerpo fcen"><div class="diploma" style="'+cvars("oro")+'"><div class="dpin"><div class="dcruz">✠</div><div class="dtit">Álbum de santos</div><div class="dsub">completo</div>'+
   '<p class="dtx">El grupo <b>«'+esc(enGrupo()?grupo.meta.n:"Scaeli")+'»</b> reunió las '+CARTAS.length+' cartas de los santos.</p>'+(M.length?'<p class="dmi">'+M.join(" · ")+'</p>':'')+
   '<p class="dfe">'+fLarga(iso(new Date(fin*1000)))+" de "+new Date(fin*1000).getFullYear()+'</p><div class="dcod"><small>Código para canjear</small><b>'+albCodigo(grupo.gid)+'</b></div>'+
   '<p class="dpie">Presentá este diploma y canjealo por el álbum impreso de regalo.</p></div></div></div><div class="fpie"><span></span><button class="primary" data-a="album">Volver al álbum</button></div>'; }
function albumCard(){ const e=sobreEstado(), n=Object.keys(albGrupo()).length;
  return '<button class="card albc'+(e.k==="listo"?" listo":"")+'" data-a="album"><span class="sbmini2">'+sobreHTML()+'</span><span class="n"><b>Álbum de santos</b><small>'+(e.k==="listo"?"Tu sobre de la semana está listo":n+" de "+CARTAS.length+" cartas"+(enGrupo()?" entre todos":"")+(e.k==="dias"?" · sobre: "+e.d+"/"+SOBRE_DIAS+" días":""))+'</small></span>'+ic("right")+'</button>'; }

/* ── Tu año con Dios (Scaeli+): el año en historias, como el resumen de fin de año de Spotify ── */
const CRISTO_REY=y=>{ const d=new Date(y,11,3); d.setDate(3-d.getDay()-7); return iso(d); };   // el domingo anterior al 1.º de Adviento (el domingo entre el 27/11 y el 3/12)
const anioListo=()=>hoy()>=CRISTO_REY(parse(hoy()).getFullYear());
function anioDatos(){ const Y=hoy().slice(0,4), ks=[...new Set(Object.keys(days).concat(Object.keys(entrenos)))].filter(k=>k.startsWith(Y)&&/^\d{4}-\d\d-\d\d$/.test(k)).sort(), D={anio:Y,wo:0,dias:0,ros:0,ev:0,lec:0,ex:0,hab:0,or:0,orPal:0,m:0,n:0,pasados:0,meses:{},rmax:0,rIni:"",rFin:"",nov:[],primero:ks[0]||""};
  const ini=Y+"-01-01"; let s2=ini, r=0, ri=""; while(s2<=hoy()){ const d=dayOf(s2); if(rezoAlgo(d)){ if(!r) ri=s2; r++; if(r>D.rmax){ D.rmax=r; D.rIni=ri; D.rFin=s2; } } else r=0; D.pasados++; s2=addDays(s2,1); }
  ks.forEach(k=>{ const d=dayOf(k); if(d.wo&&d.wo.offered) D.wo++; if(rezoAlgo(d)){ D.dias++; const m=k.slice(5,7); D.meses[m]=(D.meses[m]||0)+1; } if(d.r) D.ros+=Math.max(1,d.rn||1); if(d.e) D.ev++; if(d.lec&&d.lec.t) D.lec++; if(d.x) D.ex++; if(d.m) D.m++; if(d.n) D.n++;
    Object.values(d.hb||{}).forEach(x=>{ D.hab+=x.p||0; }); const o=d.or||{}; [o.m,o.n,d.lec&&d.lec.t].forEach(t=>{ if(t){ D.or++; D.orPal+=String(t).split(/\s+/).length; } }); });
  D.mes=Object.entries(D.meses).sort((a,b)=>b[1]-a[1])[0]||null;
  const H=rutina.habitos||[], vc={}; VIRTUDES.forEach(v=>vc[v[0]]=0); ks.forEach(k=>{ const hb=(days[k]||{}).hb||{}; H.forEach(h=>{ const x=hb[h.id]; if(x&&x.p) vc[virtudDe(h)]+=x.p; }); }); D.virtud=Object.entries(vc).sort((a,b)=>b[1]-a[1])[0]; if(!D.virtud[1]) D.virtud=null;
  const hc={}; ks.forEach(k=>{ const hb=(days[k]||{}).hb||{}; H.forEach(h=>{ const x=hb[h.id]; if(x&&x.p) hc[h.id]=(hc[h.id]||0)+x.p; }); }); D.logros=logros().filter(x=>x.ok).length; D.nivel=nivelDe().nivel; const hb1=Object.entries(hc).sort((a,b)=>b[1]-a[1])[0]; D.habTop=hb1?{t:(H.find(h=>h.id===hb1[0])||{}).t||"",n:hb1[1]}:null;
  novenas.forEach(x=>{ const N=NOVENAS.find(n=>n.id===x.id); if(N&&(x.dias||[]).length>=(N.d||9)&&String(x.ult||x.ini||"").startsWith(Y)) D.nov.push(N.n); });
  return D; }
function anioSlides(D){ const nom=(profile&&profile.nombre)||(user&&user.displayName&&user.displayName.split(" ")[0])||"", listo=anioListo(), pct=D.pasados?Math.round(D.dias/D.pasados*100):0, fe=f=>f?fLarga(f).replace(/^\w+ /,""):"";
  const S=[]; const add=(k,h)=>S.push({k,h});
  add("portada",'<div class="eyebrow">Scaeli Daily</div><h2>Tu año con Dios</h2><p class="big">'+D.anio+'</p>'+(nom?'<p class="sub">'+esc(nom)+', esto fue lo que vivieron juntos.</p>':'<p class="sub">Esto fue lo que vivieron juntos.</p>')+(listo?'':'<p class="chico">Hasta hoy. El resumen completo llega en Cristo Rey.</p>'));
  add("dias",'<div class="eyebrow">Días con Dios</div><p class="num">'+D.dias+'</p><p class="sub">'+(D.dias===1?"día":"días")+' en que rezaste algo: el Evangelio, el Rosario, las Horas, el examen o tu oración.</p><p class="chico">'+pct+' % de los días que pasaron del año.</p>');
  if(D.rmax>1) add("racha",'<div class="eyebrow">Tu racha más larga</div><p class="num">'+D.rmax+'</p><p class="sub">días seguidos con Dios.</p><p class="chico">Del '+esc(fe(D.rIni))+' al '+esc(fe(D.rFin))+'.</p>');
  if(D.ros) add("rosario",'<div class="eyebrow">Rosarios</div><p class="num">'+D.ros+'</p><p class="sub">'+(D.ros===1?"Rosario rezado":"Rosarios rezados")+'. '+(D.ros>=50?"María te tuvo muy cerca.":D.ros>=10?"Unas cuantas coronas de rosas.":"Cada uno vale.")+'</p>');
  if(D.ev) add("evangelio",'<div class="eyebrow">La Palabra</div><p class="num">'+D.ev+'</p><p class="sub">'+(D.ev===1?"Evangelio leído":"Evangelios leídos")+'.</p>'+(D.lec?'<p class="chico">Y '+D.lec+' '+(D.lec===1?"Lectio escrita":"Lectios escritas")+'.</p>':''));
  if(D.ex) add("examen",'<div class="eyebrow">Mirar el día</div><p class="num">'+D.ex+'</p><p class="sub">'+(D.ex===1?"examen del día":"exámenes del día")+'. Mirarse con verdad es el primer paso.</p>');
  if(D.or) add("oracion",'<div class="eyebrow">Tus palabras</div><p class="num">'+D.or+'</p><p class="sub">'+(D.or===1?"oración escrita":"oraciones escritas")+' con tus palabras.</p><p class="chico">'+D.orPal+' palabras dichas a Dios.</p>');
  if(D.m||D.n) add("momento",'<div class="eyebrow">Tu momento</div><h2>'+(D.m>=D.n?"Sos de la mañana":"Sos de la noche")+'</h2><p class="sub">'+(D.m>=D.n?D.m+" "+(D.m===1?"mañana":"mañanas")+" empezaron con Dios":D.n+" "+(D.n===1?"noche":"noches")+" terminaron con Dios")+'.</p>');
  if(D.mes) add("mes",'<div class="eyebrow">Tu mes más fiel</div><h2>'+cap(MESES[+D.mes[0]-1])+'</h2><p class="sub">'+D.mes[1]+' días con Dios.</p>');
  if(D.hab) add("habitos",'<div class="eyebrow">Hábitos</div><p class="num">'+D.hab+'</p><p class="sub">veces que sumaste un hábito.</p>'+(D.habTop?'<p class="chico">El que más: «'+esc(D.habTop.t)+'», '+D.habTop.n+' veces.</p>':''));
  if(D.virtud) add("virtud",'<div class="eyebrow">La virtud que más creció</div><h2>'+VNOM(D.virtud[0])+'</h2><p class="sub">'+esc((VIRTUDES.find(v=>v[0]===D.virtud[0])||[])[2]||"")+'</p>');
  if(D.nov.length) add("novenas",'<div class="eyebrow">Novenas completas</div><p class="num">'+D.nov.length+'</p><p class="sub">'+esc(D.nov.slice(0,4).join(" · "))+(D.nov.length>4?" y más":"")+'.</p>');
  if(D.wo) add("evangelio",'<div class="eyebrow">Cuerpo y alma</div><p class="num">'+D.wo+'</p><p class="sub">'+(D.wo===1?"entreno ofrecido":"entrenos ofrecidos")+' a Dios en Scaeli Fit.</p><p class="chico">«Glorifiquen a Dios en su cuerpo» (1 Cor 6,20).</p>');
  add("nivel",'<div class="eyebrow">Tu nivel</div><p class="num">'+D.nivel+'</p><p class="sub">'+esc(nivelDe().titulo)+'. '+D.logros+' '+(D.logros===1?"logro ganado":"logros ganados")+'.</p>');
  add("final",'<div class="eyebrow">'+D.anio+'</div><h2>Gracias por este año</h2><p class="sub">Lo que sembraste con Dios no se pierde. Que el que viene sea todavía más suyo.</p><button class="primary" data-a="anioCompartir">'+ic("heart")+' Compartir mi año</button>');
  return S; }
function shAnio(){ if(!esPlus()) return shPlusPaywall("anio"); const D=sheet.D||(sheet.D=anioDatos()), S=sheet.S||(sheet.S=anioSlides(D)), i=Math.max(0,Math.min(S.length-1,sheet.i||0)), sl=S[i];
  clearTimeout(sheet.timer); if(i<S.length-1) sheet.timer=setTimeout(()=>{ if(sheet&&sheet.view==="anio"&&!sheet.pausa){ sheet.i=i+1; renderSheet(); } },6500);
  return '<div class="story bg-'+sl.k+'"><div class="sbars">'+S.map((x,k)=>'<i class="'+(k<i?"ok":k===i?"on":"")+'"></i>').join("")+'</div>'+
   '<div class="ftop"><span class="ft">Tu año con Dios · '+D.anio+'</span><span style="flex:1"></span><button class="iconbtn ghost g" data-a="cerrar" aria-label="Salir">'+ic("x")+'</button></div>'+
   '<div class="sbody" key="'+i+'">'+(sl.k==="portada"||sl.k==="final"?personajeHTML("vivo","south",150):'')+sl.h+'</div>'+
   '<button class="stap l" data-a="anioIr" data-p="-1" aria-label="Anterior"></button><button class="stap r" data-a="anioIr" data-p="1" aria-label="Siguiente"></button>'+
   '<p class="shint">'+(i+1)+' de '+S.length+' · tocá para pasar</p></div>'; }
/* la imagen para compartir: 1080×1920, como una historia */
async function anioImagen(D){ const cv=document.createElement("canvas"); cv.width=1080; cv.height=1920; const x=cv.getContext("2d");
  const g=x.createLinearGradient(0,0,0,1920); g.addColorStop(0,"#5A1524"); g.addColorStop(.55,"#241116"); g.addColorStop(1,"#170A0D"); x.fillStyle=g; x.fillRect(0,0,1080,1920);
  const fk=fondoActual(); if(fk){ try{ const im=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=ilu(fk); }); x.imageSmoothingEnabled=false; const sc=Math.max(1080/im.width,760/im.height); x.drawImage(im,(1080-im.width*sc)/2,0,im.width*sc,im.height*sc); const g2=x.createLinearGradient(0,300,0,800); g2.addColorStop(0,"rgba(36,17,22,0)"); g2.addColorStop(1,"#1A1420"); x.fillStyle=g2; x.fillRect(0,300,1080,500); }catch(e){} }
  const rg=x.createRadialGradient(540,520,10,540,520,560); rg.addColorStop(0,"rgba(200,65,79,.42)"); rg.addColorStop(1,"rgba(200,65,79,0)"); x.fillStyle=rg; x.fillRect(0,0,1080,1200);
  const pj=document.createElement("canvas"); if(PJ.pintar(pj,profile,"south")){ x.imageSmoothingEnabled=false; x.drawImage(pj,0,0,128,128,540-224,250,448,448); x.imageSmoothingEnabled=true; }
  const nom=(profile&&profile.nombre)||(user&&user.displayName&&user.displayName.split(" ")[0])||"";
  x.textAlign="center"; x.fillStyle="#FFF4D2"; x.font="600 34px -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',Roboto,sans-serif"; x.fillText("SCAELI DAILY · "+D.anio,540,160);
  x.fillStyle="#FBF3E4"; x.font="700 92px -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',Roboto,sans-serif"; x.fillText(nom?"El año de "+nom:"Mi año con Dios",540,800);
  const filas=[[D.dias,"días con Dios"],[D.rmax,"días seguidos, mi racha más larga"],[D.ros,"Rosarios"],[D.ev,"Evangelios"],[D.ex,"exámenes del día"],[D.or,"oraciones con mis palabras"],[D.hab,"hábitos sumados"]].filter(f=>f[0]>0).slice(0,6);
  let y=920; filas.forEach(f=>{ x.textAlign="left"; x.fillStyle="#FFF4D2"; x.font="700 84px -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',Roboto,sans-serif"; x.fillText(String(f[0]),120,y); x.fillStyle="#FBF3E4"; x.font="400 44px -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',Roboto,sans-serif"; x.fillText(f[1],120+x.measureText("").width+Math.max(150,String(f[0]).length*52+40),y-8); y+=136; });
  if(D.virtud){ x.textAlign="center"; x.fillStyle="#A8958F"; x.font="500 34px -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',Roboto,sans-serif"; x.fillText("LA VIRTUD QUE MÁS CRECIÓ",540,y+40); x.fillStyle="#FBF3E4"; x.font="700 72px -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',Roboto,sans-serif"; x.fillText(VNOM(D.virtud[0]),540,y+130); }
  x.textAlign="center"; x.fillStyle="#A8958F"; x.font="400 34px -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',Roboto,sans-serif"; x.fillText("Tu fe, a otro nivel · daily.scaeli.com.ar",540,1840);
  return new Promise(ok=>cv.toBlob(ok,"image/png")); }

/* los caminos guiados (Scaeli+) */
function caminoDia(C){ const h=hoy(); return C.dias.findIndex(d=>d[0]===h); }
/* 2.13 · Adviento (Scaeli+): la corona con las velas de cada semana y un propósito por semana, para ir preparándonos.
   El propósito elegido va en daily_settings/adviento {adviento:{0:"texto",…}}; cada día cumplido, en el día (advp:1). */
let advProp={};
const ADV_PROP=[
  ["Rezar cinco minutos apenas me despierto, antes de mirar el celular","Ir a Misa un día de semana","Dejar el celular afuera de la pieza a la noche"],
  ["Confesarme antes de Navidad","Pedir perdón a quien lastimé","Dejar una costumbre que me aleja de Dios"],
  ["Hacer algo lindo por alguien, sin que se entere","No quejarme: cambiar cada queja por un gracias","Visitar o llamar a alguien que está solo"],
  ["Rezar el Ángelus al mediodía","Preparar el pesebre en casa","Ayudar en casa sin que me lo pidan"]];
const VELAS_ADV=[["morada","Velar"],["morada","Preparar el camino"],["rosa","Alegrarse"],["morada","Decir que sí"]];
function advSemana(f){ const C=CAMINOS.adviento; if(!C||f<C.ini) return -1; if(f>C.fin) return 4; return Math.min(3,Math.floor(Math.round((parse(f)-parse(C.ini))/864e5)/7)); }
function coronaHTML(){ const s=advSemana(hoy()), n=s<0?0:Math.min(4,s+1);
  /* 2.14: las velas en pixel art (assets/vela_*.png, herramientas/velas_adviento.py), como el resto de Scaeli */
  return '<div class="corona2" role="img" aria-label="Corona de Adviento: '+(n===0?"todavía sin velas encendidas":n===1?"una vela encendida":n+" velas encendidas")+'">'+
    VELAS_ADV.map((v,i)=>'<span class="'+(i<n?'on':'')+(i===s?' hoy':'')+'"><img src="assets/vela_'+v[0]+(i<n?'':'_off')+'.png" alt=""><small>'+esc(v[1])+'</small></span>').join("")+'</div>'+
    '<p class="hint" style="text-align:center;margin:6px 0 0">'+(n===0?'El domingo encendemos la primera vela.':n>=4&&s>=4?'Las cuatro velas encendidas: ¡ya llega la Navidad!':'Semana '+(s+1)+' · '+esc(VELAS_ADV[s][1])+(s===2?' · la vela rosa, la de la alegría':''))+'</p>'; }
function propositoHTML(){ const s=advSemana(hoy()); if(s<0||s>3) return ''; const P=(advProp.adviento||{}), t=P[s], hecho=!!dayOf(hoy()).advp;
  if(!t) return '<div class="card pad prop"><div class="eyebrow">Tu propósito de la semana '+(s+1)+'</div><p class="hint" style="margin:6px 0 10px">Elegí uno para prepararte esta semana, o escribí el tuyo.</p>'+
    '<div class="list">'+ADV_PROP[s].map((x,i)=>'<button class="food" data-a="propElegir" data-p="'+i+'"><div><b>'+esc(x)+'</b></div>'+ic("right")+'</button>').join("")+'</div>'+
    '<label class="f" style="margin-top:10px">El mío<input type="text" id="propMio" maxlength="90" placeholder="Por ejemplo: rezar por mi abuela todos los días"></label><button class="ghost g" data-a="propElegir" data-p="mio" style="margin-top:8px;width:100%">Elegir el mío</button></div>';
  const sem=[...Array(7)].map((_,k)=>{ const f=iso(masDias(parse(CAMINOS.adviento.ini),s*7+k)); return {f,ok:!!dayOf(f).advp,fut:f>hoy()}; });
  return '<div class="card pad prop"><div class="eyebrow">Tu propósito de la semana '+(s+1)+'</div><p class="texto" style="margin:6px 0 10px"><b>'+esc(t)+'</b></p>'+
    '<div class="propsem">'+sem.map(d=>'<span class="'+(d.ok?'on':'')+(d.fut?' fut':'')+(d.f===hoy()?' hoy':'')+'" title="'+esc(cap(fLarga(d.f)))+'">'+(d.ok?ic("check"):DOWS[parse(d.f).getDay()])+'</span>').join("")+'</div>'+
    '<button class="'+(hecho?'ghost g':'primary')+'" data-a="propHoy" style="width:100%;margin-top:10px">'+(hecho?ic("check")+' Hoy lo cumplí':'Hoy lo cumplí')+'</button>'+
    '<button class="lnk" data-a="propCambiar" style="display:block;margin:8px auto 0">Cambiar el propósito</button></div>'; }
function shCamino(){ const C=CAMINOS[sheet.p||"adviento"]; if(!esPlus()) return shPlusPaywall("camino");
  const i=caminoDia(C), antes=hoy()<C.ini, hechos=C.dias.filter(d=>(dayOf(d[0]).cam||{})[sheet.p||"adviento"]).length;
  const dom0=masDias(parse(C.ini),-parse(C.ini).getDay()), semana=k=>Math.min(C.semanas.length-1,Math.floor(Math.round((parse(C.dias[k][0])-dom0)/864e5)/7));   // 2.1: semanas de domingo a sábado
  const fila=(d,k)=>{ const ok=!!(dayOf(d[0]).cam||{})[sheet.p||"adviento"], esHoy=k===i, fut=d[0]>hoy();
    return '<div class="camd'+(esHoy?" hoy":"")+(fut?" fut":"")+'"><button class="ck'+(ok?" on":"")+'" data-a="camOk" data-p="'+d[0]+'"'+(fut?" disabled":"")+' aria-label="Hecho">'+(ok?ic("check"):"")+'</button><div class="n"><small>'+esc(cap(fLarga(d[0])))+' · '+esc(d[1])+'</small><button class="lnk cita" data-a="camCita" data-p="'+esc(d[2])+'">'+ic("book")+' '+esc(d[2])+'</button><p>'+esc(d[3])+'</p></div></div>'; };
  const adv=(sheet.p||"adviento")==="adviento", ck=sheet.p||"adviento";   // 2.13: la corona y los propósitos de Adviento
  /* 2.14: ordenado como pantalla y no como texto corrido: arriba el día de hoy en su tarjeta; abajo las semanas, plegadas (abierta la de hoy) */
  const dh=i>=0?C.dias[i]:null, okH=dh&&!!(dayOf(dh[0]).cam||{})[ck];
  const hoyC=dh?'<div class="card pad camhoyc"><div class="eyebrow">Hoy · '+esc(cap(fLarga(dh[0])))+'</div><b class="ct">'+esc(dh[1])+'</b><button class="lnk cita" data-a="camCita" data-p="'+esc(dh[2])+'">'+ic("book")+' Leer '+esc(dh[2])+'</button><p>'+esc(dh[3])+'</p>'+
    '<button class="'+(okH?'ghost g':'primary')+'" data-a="camOk" data-p="'+dh[0]+'" style="width:100%;margin-top:12px">'+(okH?ic("check")+' Rezado hoy':'Recé el día de hoy')+'</button></div>':'';
  const W=[]; C.dias.forEach((d,k)=>{ const w=semana(k); (W[w]=W[w]||[]).push([d,k]); });
  const semanas=W.map((L,w)=>{ if(!L) return ""; const hz=L.filter(([d])=>(dayOf(d[0]).cam||{})[ck]).length, abre=L.some(([,k])=>k===i)||(antes&&w===0);
    return '<details class="camw"'+(abre?' open':'')+'><summary><span class="n"><b>Semana '+(w+1)+' · '+esc(C.semanas[w][0])+'</b><small>'+esc(C.semanas[w][1])+'</small></span><em>'+hz+'/'+L.length+'</em></summary>'+L.map(([d,k])=>fila(d,k)).join("")+'</details>'; }).join("");
  return shTop(esc(C.n),esc(C.sub))+'<div class="scroll"><div class="sbanner"><img src="'+ilu(adv?"plus_adviento":"camino")+'" alt=""><span class="g"></span></div>'+
   '<div class="camprog">'+(antes?'<p class="hint">Empieza el '+esc(fLarga(C.ini))+'. Ya podés ver todo el camino.</p>':'<div class="bar"><i style="width:'+Math.round(hechos/C.dias.length*100)+'%"></i></div><p class="hint">'+hechos+' de '+C.dias.length+' días</p>')+'</div>'+
   (adv?coronaHTML():'')+hoyC+
   /* 2.16 (Lorenzo: «hay mucho texto, que solo aparezca el desafío del día»): lo demás queda plegado */
   '<details class="camw camtodo"'+(sheet&&sheet.todo?' open':'')+'><summary><span class="n"><b>Ver todo el camino</b></span></summary>'+(adv?propositoHTML():'')+semanas+'<p class="texto chico" style="margin-top:14px">'+esc(C.intro)+'</p></details></div><button class="primary ink" data-a="cerrar">Volver</button>'; }

/* ── 2.2 · caminos largos de oración (Scaeli+): no dependen del calendario. Se empiezan cualquier día; cada día se abre
   al día siguiente de marcar el anterior. Progreso en daily_settings/retiros {k:{ini, ok:{i:fecha}}} ── */
let retiros={};
const retiroHechos=k=>Object.keys(((retiros[k]||{}).ok)||{}).length;
const retiroEnCurso=k=>!!(retiros[k]&&retiros[k].ini)&&retiroHechos(k)<RETIROS[k].dias.length;
/* el que estás haciendo (el último que tocaste) */
function retiroActual(){ let mejor=null, t=-1; Object.keys(RETIROS).forEach(k=>{ const R=retiros[k]; if(retiroEnCurso(k)&&(R.t||0)>t){ t=R.t||0; mejor=k; } }); return mejor; }
/* el estado de un día: hecho, abierto (hoy toca) o cerrado (falta el anterior, o se abre mañana) */
function retiroDia(k,i){ const R=retiros[k]||{}, ok=R.ok||{}; if(ok[i]) return {st:"ok",f:ok[i]}; if(!R.ini) return {st:"cerrado"};
  if(i===0) return {st:"abierto"}; const prev=ok[i-1]; if(!prev) return {st:"cerrado"}; return prev<hoy()?{st:"abierto"}:{st:"manana"}; }
async function retirosGuardar(){ await backend.setDoc("daily_settings/retiros",retiros); }
function retiroHoyHTML(){ const k=retiroActual(); if(!k||!esPlus()) return ""; const R=RETIROS[k], i=retiroHechos(k), e=retiroDia(k,i), d=R.dias[i];
  return '<button class="card camhoy" data-a="retiro" data-p="'+k+'"><span class="n"><span class="eyebrow">'+esc(R.n)+' · día '+(i+1)+' de '+R.dias.length+'</span><b>'+esc(d[0])+'</b><small>'+(e.st==="manana"?'Se abre mañana · ya rezaste el de hoy':esc(d[1]))+'</small></span>'+(e.st==="manana"?'<span class="ck on">'+ic("check")+'</span>':ic("right"))+'</button>'; }
function shRetiros(){ const pl=esPlus();
  return shTop("Caminos de oración","Para empezar cualquier día y rezar a tu ritmo")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("retiros")+'" alt=""><span class="g"></span></div>'+
   '<p class="texto chico">Caminos largos, día por día: una cita de la Biblia, una reflexión, una pregunta para rezar y un gesto concreto. Cada día se abre cuando rezaste el anterior.</p>'+
   '<div class="list retl">'+Object.entries(RETIROS).map(([k,R])=>{ const h=retiroHechos(k), en=retiros[k]&&retiros[k].ini, fin=h>=R.dias.length;
     return '<button class="retc" data-a="retiro" data-p="'+k+'"><img src="'+ilu(R.ilu)+'" alt="" loading="lazy"><span class="g"></span><span class="c"><span class="eyebrow">'+esc(R.dias_txt)+(fin?' · terminado':en?' · vas por el día '+(h+1):'')+'</span><b>'+esc(R.n)+'</b><small>'+esc(R.sub)+'</small>'+(en&&!fin?'<span class="bar"><i style="width:'+Math.round(h/R.dias.length*100)+'%"></i></span>':'')+'</span>'+(pl?'':'<span class="plus-mini">'+ic("lock")+' Scaeli+</span>')+'</button>'; }).join("")+'</div>'+
   '<p class="hint" style="margin-top:12px">Los caminos del tiempo litúrgico (Adviento, Navidad, Cuaresma y Pascua) aparecen en Hoy cuando llega su tiempo.</p>'+
   '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }
function shRetiro(){ const k=sheet.p, R=RETIROS[k]; if(!R) return shRetiros(); if(!esPlus()) return shPlusPaywall("retiro");
  const Rs=retiros[k]||{}, h=retiroHechos(k), N=R.dias.length, abierto=sheet.dia!=null?sheet.dia:Math.min(h,N-1);
  const etapa=i=>{ let e=R.etapas[0]; R.etapas.forEach(x=>{ if(i>=x[0]) e=x; }); return e; };
  const fila=(d,i)=>{ const e=retiroDia(k,i), ab=i===abierto&&e.st!=="cerrado", cab=(i===0||etapa(i)!==etapa(i-1))&&R.etapas.length>1?'<div class="sect camsem">'+esc(etapa(i)[1])+'<small class="muted" style="display:block;text-transform:none;letter-spacing:0">'+esc(etapa(i)[2])+'</small></div>':'';
    return cab+'<div class="camd retd'+(ab?" hoy":"")+(e.st==="cerrado"?" fut":"")+'" data-i="'+i+'">'+(e.st==="ok"?'<button class="ck on" data-a="retOk" data-p="'+k+'|'+i+'" aria-label="Desmarcar">'+ic("check")+'</button>':e.st==="cerrado"?'<span class="ck lk">'+ic("lock")+'</span>':'<span class="ck num">'+(i+1)+'</span>')+
     '<div class="n"><button class="rtit" data-a="retVer" data-p="'+i+'"'+(e.st==="cerrado"?" disabled":"")+'><small>Día '+(i+1)+(e.st==="ok"?' · rezado el '+esc(fLarga(e.f).replace(/^\w+ /,"")):e.st==="manana"?' · se abre mañana':'')+'</small><b>'+esc(d[0])+'</b></button>'+
     (ab?'<button class="lnk cita" data-a="camCita" data-p="'+esc(d[1])+'">'+ic("book")+' Leer '+esc(d[1])+'</button>'+d[2].split("\n").filter(Boolean).map(p=>'<p'+(/^«/.test(p)?' class="ract"':'')+'>'+esc(p)+'</p>').join("")+
       '<div class="rpreg"><span>Para rezar</span>'+esc(d[3])+'</div><div class="rgesto"><span>Gesto</span>'+esc(d[4])+'</div>'+
       (e.st==="abierto"?'<button class="primary" data-a="retOk" data-p="'+k+'|'+i+'" style="margin-top:12px">'+ic("check")+' Recé el día '+(i+1)+'</button>':e.st==="manana"?'<p class="hint">Este día se abre mañana. Un día por vez: dejá que lo de hoy decante.</p>':''):'')+'</div></div>'; };
  return shTop(esc(R.n),esc(R.sub))+'<div class="scroll"><div class="sbanner"><img src="'+ilu(R.ilu)+'" alt=""><span class="g"></span></div>'+
   '<p class="texto chico">'+esc(R.intro)+'</p>'+
   (Rs.ini?'<div class="camprog"><div class="bar"><i style="width:'+Math.round(h/N*100)+'%"></i></div><p class="hint">'+(h>=N?'¡Terminaste el camino! Empezaste el '+esc(fLarga(Rs.ini).replace(/^\w+ /,""))+'.':h+' de '+N+' días · empezaste el '+esc(fLarga(Rs.ini).replace(/^\w+ /,"")))+'</p></div>'
     :'<button class="primary" data-a="retEmpezar" data-p="'+k+'" style="margin:14px 0 6px">'+ic("play")+' Empezar hoy</button><p class="hint">Son '+N+' días seguidos. Si un día no podés, seguís al otro desde donde quedaste.</p>')+
   R.dias.map(fila).join("")+
   (Rs.ini?'<p class="hint" style="text-align:center;margin-top:16px"><button class="lnk" data-a="retReiniciar" data-p="'+k+'">Empezar de nuevo</button> · <button class="lnk" data-a="retDejar" data-p="'+k+'">Dejar este camino</button></p>':'')+
   '</div><button class="primary ink" data-a="retiros">'+ic("left")+' Caminos</button>'; }

/* ── 2.2 · el diario: lo que escribís en Tu día. Gratis, los últimos 30 días; con Scaeli+, todo y en PDF ── */
const DIARIO_GRATIS=30;
function diarioLista(){ return Object.keys(days).filter(f=>/^\d{4}-\d\d-\d\d$/.test(f)&&days[f]&&String(days[f].nota||"").trim()).sort().reverse().map(f=>({f,t:String(days[f].nota).trim()})); }
function shDiario(){ const L=diarioLista(), pl=esPlus(), lim=addDays(hoy(),-DIARIO_GRATIS), V=pl?L:L.filter(x=>x.f>lim), ocultas=L.length-V.length, q=sinTilde(sheet.q||"").trim(), W=q?V.filter(x=>sinTilde(x.t).includes(q)):V;
  let html="", mes="";
  W.forEach(x=>{ const m=x.f.slice(0,7); if(m!==mes){ mes=m; const D=parse(m+"-01"); html+='<div class="sect">'+cap(MESES[D.getMonth()])+' '+D.getFullYear()+'</div>'; } html+='<div class="orc"><div class="orh"><span>'+esc(cap(fLarga(x.f)))+'</span></div><p>'+esc(x.t)+'</p></div>'; });
  return shTop("Mi diario",L.length?L.length+(L.length===1?" día escrito":" días escritos"):"Lo que Dios te dice, día por día")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("diario")+'" alt=""><span class="g"></span></div>'+
   (L.length?(pl?'<input type="search" id="diaQ" placeholder="Buscar una palabra…" value="'+esc(sheet.q||"")+'" style="height:46px;margin-bottom:10px">':'')+
     (html||'<p class="empty">No hay días con esa palabra.</p>')+
     (ocultas?'<button class="card plusrow dlock" data-a="plusDesde" data-p="diario"><span class="n"><b>'+ocultas+(ocultas===1?" día más antiguo":" días más antiguos")+'</b><small>Sin Scaeli+ ves los últimos '+DIARIO_GRATIS+' días. Con Scaeli+, todo tu diario, con buscador y para guardar en PDF. No se borra nada.</small></span><span class="plus-mini">'+ic("lock")+' Scaeli+</span></button>':'')
   :'<p class="empty">Todavía no escribiste en tu diario. En Tu día, abajo, contale a Dios qué te dijo hoy: acá vas a poder releerlo.</p>')+
   '</div><div class="grid2"><button class="ghost g" data-a="diarioPdf">'+ic("down")+' PDF'+(pl?'':' · Scaeli+')+'</button><button class="primary ink" data-a="cerrar">Volver</button></div>'; }
/* el PDF: una página para imprimir (o «Guardar como PDF»); en la app nativa, se comparte el archivo */
function diarioHTMLDoc(L){ const nom=(profile&&profile.nombre)||(user&&user.displayName)||"";
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Mi diario · Scaeli Daily</title><style>body{font:15px/1.55 Georgia,serif;color:#241116;margin:40px auto;max-width:640px;padding:0 20px}h1{font-size:26px;margin:0}p.s{color:#7a6560;margin:4px 0 28px}h2{font:600 12px/1 -apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8B1E2F;margin:28px 0 8px;border-bottom:1px solid #e4d6c8;padding-bottom:6px}.e{margin:0 0 16px;break-inside:avoid}.e b{display:block;font:600 13px -apple-system,Segoe UI,Roboto,sans-serif;color:#7a6560;margin-bottom:3px}.e p{margin:0;white-space:pre-wrap}footer{margin-top:40px;color:#a8958f;font-size:12px;text-align:center}</style></head><body>'+
   '<h1>Mi diario'+(nom?' · '+esc(nom):'')+'</h1><p class="s">'+L.length+(L.length===1?" día":" días")+(L.length?' · del '+esc(fLarga(L[L.length-1].f).replace(/^\w+ /,""))+' al '+esc(fLarga(L[0].f).replace(/^\w+ /,"")):'')+'</p>'+
   (()=>{ let o="", m=""; L.slice().reverse().forEach(x=>{ const mm=x.f.slice(0,7); if(mm!==m){ m=mm; const D=parse(mm+"-01"); o+='<h2>'+cap(MESES[D.getMonth()])+' '+D.getFullYear()+'</h2>'; } o+='<div class="e"><b>'+esc(cap(fLarga(x.f)))+'</b><p>'+esc(x.t)+'</p></div>'; }); return o; })()+
   '<footer>Scaeli Daily · Tu fe, a otro nivel</footer></body></html>'; }
async function diarioPdf(){ const L=diarioLista(); if(!L.length){ toast("Tu diario está vacío"); return; } const html=diarioHTMLDoc(L);
  if(esNativo()){ const f=new File([html],"mi-diario-"+hoy()+".html",{type:"text/html"}); try{ if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:"Mi diario"}); return; } }catch(e){ if(/abort/i.test(String(e&&e.name))) return; }
    const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=f.name; a.click(); toast("Diario guardado"); return; }
  const fr=document.createElement("iframe"); fr.style.cssText="position:fixed;width:0;height:0;border:0;right:0;bottom:0"; fr.setAttribute("aria-hidden","true"); document.body.appendChild(fr);
  fr.contentDocument.open(); fr.contentDocument.write(html); fr.contentDocument.close();
  setTimeout(()=>{ try{ fr.contentWindow.focus(); fr.contentWindow.print(); }catch(e){ toast("No se pudo abrir la impresión"); } setTimeout(()=>fr.remove(),60000); },300);
  toast("Elegí «Guardar como PDF» en la impresora"); }

/* ── 2.2 · rezar con música (Scaeli+): suena aunque cierres la pantalla; un botoncito abajo la para ── */
let musMin=lsGet("daily_mus_min")!=null?+lsGet("daily_mus_min"):15, musSel=lsGet("daily_mus_sel")||"organo";
function shMusica(){ if(!esPlus()) return shPlusPaywall("musica"); const E=musicaEstado();
  return shTop("Rezar con música","Para el silencio, la oración o la lectura")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("musica")+'" alt=""><span class="g"></span></div>'+
   '<div class="list musl">'+MUSICAS.map(m=>'<button class="musc'+(musSel===m[0]?" on":"")+'" data-a="musSel" data-p="'+m[0]+'" aria-pressed="'+(musSel===m[0])+'"><span class="mi">'+ic(m[0]==="campana"?"bell":E&&E.k===m[0]?"pause":"play")+'</span><span class="n"><b>'+esc(m[1])+'</b><small>'+esc(m[2])+'</small></span>'+(E&&E.k===m[0]?'<span class="eq"><i></i><i></i><i></i></span>':'')+'</button>').join("")+'</div>'+
   '<div class="eyebrow" style="margin-top:16px">Durante</div><div class="seg mseg">'+[[5,"5 min"],[10,"10 min"],[15,"15 min"],[30,"30 min"],[0,"Sin fin"]].map(x=>'<button data-a="musMin" data-p="'+x[0]+'" aria-pressed="'+(musMin===x[0])+'">'+x[1]+'</button>').join("")+'</div>'+
   '<p class="hint" style="margin-top:10px">Al terminar suena una campana. Podés cerrar esta pantalla, salir de la app o bloquear el celular: la música sigue hasta que la pares (también desde la pantalla bloqueada). La música está hecha por la app.</p>'+
   '</div><div class="grid2">'+(E?'<button class="ghost g" data-a="musStop">'+ic("x")+' Parar</button>':'<button class="ghost g" data-a="cerrar">Volver</button>')+'<button class="primary" data-a="musPlay">'+ic("play")+' '+(E?"Cambiar":"Empezar")+'</button></div>'; }
function musChip(){ let el=$("#musChip"); const E=musicaEstado();
  if(!E){ if(el) el.remove(); clearInterval(musChip.t); musChip.t=null; return; }
  if(!el){ el=document.createElement("div"); el.id="musChip"; el.className="muschip"; document.body.appendChild(el); }
  el.hidden=!!(sheet&&(sheet.view==="musica"||sheet.full));   // en su pantalla y en las de pantalla completa no hace falta
  const resta=E.fin?Math.max(0,Math.round((E.fin-Date.now())/1000)):0;
  el.innerHTML='<button class="mt" data-a="musica"><span class="eq"><i></i><i></i><i></i></span>'+esc(E.n)+(E.fin?' · '+Math.floor(resta/60)+':'+pad(resta%60):'')+'</button><button class="iconbtn" data-a="musStop" aria-label="Parar la música">'+ic("x")+'</button>';
  if(!musChip.t) musChip.t=setInterval(musChip,1000); }
musicaAlCambiar(()=>{ musChip(); if(sheet&&sheet.view==="musica") renderSheetQuieto(); if(view==="rezar") render(); });

/* ── 2.2 · el Rosario guiado con voz (Scaeli+): la app reza en voz alta y pasa sola las cuentas; vos respondés ── */
let rosVoz=false, rosVozK="";
function rosVozTexto(r){ const lt=rosLat(), M=MISTERIOS[r.set], mis=M.m[r.mis], med=(ROS_MED[r.set]||[])[r.mis];
  if(r.fase==="credo") return oraTxt("Señal de la cruz",lt)+" "+oraTxt("Credo de los Apóstoles",lt);
  if(r.fase==="contri") return rosActo()==="pesame"&&!lt?PESAME:oraTxt("Yo confieso",lt);
  if(r.fase==="anuncio") return ["Primer","Segundo","Tercer","Cuarto","Quinto"][r.mis]+" misterio "+(ADJ[r.set]||"")+": "+mis[0]+". "+(med?med[0].replace(/^«|»$/g,""):"");
  if(r.fase==="salve") return oraTxt("Salve",lt);
  let ora; if(r.fase==="papa"||r.fase==="ini") ora=r.c===0?"Padrenuestro":r.c<=3?"Avemaría":"Gloria"; else ora=r.fase==="padre"?"Padrenuestro":r.fase==="ave"?"Avemaría":"Gloria";
  return oraTxt(ora,lt)+(ora==="Gloria"&&r.fase==="gloria"?" "+(lt?oraTxt("Oración de Fátima",1):ROS_FATIMA):""); }
function rosVozSeguir(){ const r=rosario; if(!rosVoz||!sheet||sheet.view!=="rosario"||!r||r.f!==hoy()||!r.fase||r.fase==="fin"||r.fase==="intro"){ if(rosVozK){ rosVozK=""; callar(); } return; }
  const k=r.fase+"|"+r.mis+"|"+r.c; if(k===rosVozK) return; rosVozK=k;
  decir(rosVozTexto(r),()=>{ if(!rosVoz||rosVozK!==k) return; setTimeout(()=>{ if(rosVoz&&rosVozK===k&&sheet&&sheet.view==="rosario") ACC.rosAv(); },r.fase==="anuncio"?7000:900); }); }

/* ── tu oración: a la mañana y a la noche, con tus palabras; queda en tu historial ── */
function shOrar(){ const k=sheet.p==="noche"?"n":"m", d=dayOf(hoy()), prev=((d.or||{})[k])||"", txt=sheet.otxt!=null?sheet.otxt:prev, I=ORAR[k];
  return '<div class="ftop"><button class="iconbtn ghost g" data-a="cerrar" aria-label="Salir">'+ic("x")+'</button><span style="flex:1"></span><span class="ft">'+esc(cap(fLarga(hoy())))+'</span></div>'+
   '<div class="fcuerpo"><div class="fla">'+esc(I[0])+'</div><h2 class="fh">'+esc(I[1])+'</h2><p class="fhint">'+esc(I[2])+'</p>'+
   '<textarea class="fta" id="orTxt" placeholder="Señor…" aria-label="Tu oración">'+esc(txt)+'</textarea>'+
   '<p class="fhint chico">'+ic("lock")+' Solo vos la ves. Queda en tu historial para ver cómo vas creciendo.</p></div>'+
   '<div class="fpie"><button class="lnk" data-a="misOraciones">'+ic("book")+' Mis oraciones</button><button class="primary" data-a="orGuardar">'+(prev?"Guardar":"Amén")+'</button></div>'; }
const OR_NOM={m:"Mañana",n:"Noche",lec:"Lectio",pal:"Palabra del día"};
function misOracionesLista(){ const L=[]; Object.keys(days).filter(f=>/^\d{4}-\d\d-\d\d$/.test(f)).forEach(f=>{ const d=days[f], o=d.or||{};
  if(o.m) L.push({f,k:"m",t:o.m}); if(d.lec&&d.lec.t) L.push({f,k:"lec",t:d.lec.t}); if(d.pal&&(d.pal.q||d.pal.v)) L.push({f,k:"pal",t:(d.pal.r?d.pal.r+" · ":"")+[d.pal.q,d.pal.v].filter(Boolean).join(" — ")}); if(o.n) L.push({f,k:"n",t:o.n}); });
  const ord={n:0,lec:1,pal:2,m:3}; return L.sort((a,b)=>b.f.localeCompare(a.f)||ord[a.k]-ord[b.k]); }
function oracionCerca(L,dias,marg){ const obj=addDays(hoy(),-dias); let mejor=null, dm=1e9;
  L.forEach(x=>{ const dd=Math.abs((parse(x.f)-parse(obj))/864e5); if(dd<=marg&&dd<dm){ dm=dd; mejor=x; } }); return mejor; }
function shMisOraciones(){ const L=misOracionesLista(), q=sinTilde(sheet.q||"").trim(), V=q?L.filter(x=>sinTilde(x.t).includes(q)):L;
  const tarj=(x,cls)=>'<div class="orc'+(cls?" "+cls:"")+'"><div class="orh"><span>'+esc(cap(fLarga(x.f)))+' · '+OR_NOM[x.k]+'</span>'+(cls?'':'<button class="sm" data-a="orBorrar" data-p="'+x.f+'|'+x.k+'" aria-label="Borrar">'+ic("trash")+'</button>')+'</div><p>'+esc(x.t)+'</p></div>';
  const ult=L[0], mes=oracionCerca(L,30,6), anio=oracionCerca(L,365,20);
  const cmp=ult&&(mes||anio)&&!q?'<div class="card orcmp"><div class="eyebrow">Mirá tu camino</div>'+(anio?'<div class="sect">Hace un año</div>'+tarj(anio,"ant"):'')+(mes?'<div class="sect">Hace un mes</div>'+tarj(mes,"ant"):'')+'<div class="sect">La última</div>'+tarj(ult,"ant")+'</div>':'';
  let grupos="", mesAct="";
  V.forEach(x=>{ const m=x.f.slice(0,7); if(m!==mesAct){ mesAct=m; const D=parse(m+"-01"); grupos+='<div class="sect">'+cap(MESES[D.getMonth()])+' '+D.getFullYear()+'</div>'; } grupos+=tarj(x); });
  return shTop("Mis oraciones",L.length?L.length+(L.length===1?" oración":" oraciones")+" desde el "+esc(fLarga(L[L.length-1].f).replace(/^\w+ /,"")):"Lo que le decís a Dios, guardado para vos")+
   '<div class="scroll">'+(L.length?'<input type="search" id="orQ" placeholder="Buscar una palabra…" value="'+esc(sheet.q||"")+'" style="height:46px;margin-bottom:10px">'+cmp+(grupos||'<p class="empty">No hay oraciones con esa palabra.</p>')
     :'<p class="empty">Todavía no guardaste ninguna oración. A la mañana y a la noche, en Hoy, escribile a Dios con tus palabras: acá vas a poder releerlas y ver cómo vas creciendo.</p>')+
   '</div><div class="grid2"><button class="ghost g" data-a="orar" data-p="'+(momento()==="manana"||momento()==="mediodia"?"manana":"noche")+'">'+ic("pen")+' Escribir</button><button class="primary ink" data-a="cerrar">Volver</button></div>'; }

/* 2.4 · el cancionero (js/cancionero.js): letras gratis; acordes, tono y «Mis cantos» con Scaeli+ */
const CANC=cancionero({esc:x=>esc(x),ic:x=>ic(x),shTop:(a,b)=>shTop(a,b),esPlus:()=>esPlus(),hoja:()=>sheet,openSheet:x=>openSheet(x),renderSheet:()=>renderSheet(),renderSheetQuieto:()=>renderSheetQuieto(),toast:x=>toast(x),confirmar:(a,b,c)=>confirmar(a,b,c),tiempoLit:()=>tiempoLit(),
  /* 2.5 · cantos del grupo: documentos {k:"canto", ti, au, l, ton} en los mensajes del grupo; los comparte quien tiene Scaeli+ y los ven todos */
  grupo:{ hay:()=>!!(grupo.gid&&grupo.meta), nombre:()=>(grupo.meta&&grupo.meta.n)||"", yo:()=>yo(), creador:()=>!!(grupo.meta&&grupo.meta.creador===yo()),
    cantos:()=>gExtra.filter(m=>m.k==="canto"&&m.l&&!muroOculto(m)).map(m=>({id:"g-"+m.id,mid:m.id,t:m.ti||"Canto",a:m.au||"",l:m.l,ton:m.ton||"",cat:[],grp:1,por:m.n||"",u:m.u})),
    async compartir(x){ if(!grupo.gid) return false; if(gExtra.filter(m=>m.k==="canto").length>=150){ toast("El grupo ya tiene 150 cantos"); return false; }
      try{ const ref=await grupoBE.escribir(grupo.gid,{n:miFicha().n,tx:("Canto: "+x.t).slice(0,140),k:"canto",ti:x.t,au:x.a||"",l:x.l,ton:x.ton||""}); avisarGrupo(grupo.gid,ref); return true; }catch(e){ return false; } },
    async quitar(mid){ try{ await grupoBE.borrarMsg(grupo.gid,mid); return true; }catch(e){ return false; } } }});
/* ── los libros: clásicos católicos libres de derechos (herramientas/libros_mb.py), un archivo por libro en libros/ ── */
const LIB={}, LIB_K="daily_libros";
function libGuardado(){ try{ return JSON.parse(localStorage.getItem(LIB_K)||"{}")||{}; }catch(e){ return {}; } }
function libMarcar(id,c,fin){ try{ const g=libGuardado(); g[id]={c,t:Date.now(),fin:(g[id]&&g[id].fin)||fin||0}; g.ult=id; localStorage.setItem(LIB_K,JSON.stringify(g)); }catch(e){} }
function libTexto(id){ if(LIB[id]) return Promise.resolve(LIB[id]); return fetch("libros/"+id+".json").then(r=>{ if(!r.ok) throw new Error("x"); return r.json(); }).then(j=>{ LIB[id]=j; return j; }); }
function libUltimo(){ const g=libGuardado(), L=g.ult&&LIBROS.find(x=>x.id===g.ult); return L?{L,c:(g[g.ult]||{}).c||0}:null; }
const libMin=L=>Math.max(1,Math.round(L.w/200/L.n));   // minutos por capítulo, a 200 palabras por minuto
function libParr(p){ if(p.startsWith("## ")) return '<h4 class="bibtit">'+esc(p.slice(3))+'</h4>'; if(p.startsWith("> ")) return '<p class="resumen">'+esc(p.slice(2))+'</p>'; const m=p.match(/^(\d+\.|\[\d+\])\s*/); return '<p'+(p.includes("\n")?' class="verso"':'')+'>'+(m?'<sup>'+esc(m[1].replace(/[\[\].]/g,""))+'</sup>'+esc(p.slice(m[0].length)):esc(p))+'</p>'; }
/* 2.4 · Formación de cada día (Scaeli+): una sección del Catecismo por día, la misma todo el día; «otra» recomienda una distinta.
   El texto no se copia (tiene derechos): se abre en vatican.va. data/catecismo.js trae el índice con los números. */
function catHoy(n){ let h=0; for(const c of hoy()) h=(h*31+c.charCodeAt(0))>>>0; return CIC[(h+(n||0)*37)%CIC.length]; }
const catLeidaHoy=()=>lsGet("daily_cat_leida")===hoy();
function catecismoCard(){ const plus=esPlus(), c=catHoy(0);
  return '<button class="card catc" data-a="catecismo"><span class="n"><span class="eyebrow">Formación de cada día'+(plus?'':' · Scaeli+')+'</span><b>'+(plus?esc(c[1]):'Una sección del Catecismo por día')+'</b><small>'+(plus?'Catecismo · números '+c[2]+' a '+c[3]+(catLeidaHoy()?' · leída hoy':''):'Para ir formándote de a poco, con lo que la Iglesia enseña')+'</small></span>'+(plus?ic("right"):'<span class="plus-mini">'+ic("lock")+' Scaeli+</span>')+'</button>'; }
function shCatecismo(){ const c=catHoy(sheet.n||0), min=Math.max(3,Math.round((c[3]-c[2]+1)*0.45));
  return shTop("Formación de hoy","Catecismo de la Iglesia Católica")+'<div class="scroll"><div class="cath"><div class="eyebrow">'+esc(CIC_PARTES[c[4]])+'</div><h3>'+esc(c[1])+'</h3><p>'+(sheet.n?'Otra parte del Catecismo para leer hoy.':'Lo que te propongo leer hoy. Despacio: no hace falta terminarlo, importa que algo te quede.')+'</p><span class="nums">Números '+c[2]+' a '+c[3]+' · unos '+min+' min</span></div>'+
   '<a class="primary catir" href="'+esc(CIC_URL+c[0])+'" target="_blank" rel="noopener">'+ic("book")+' Leer en vatican.va</a>'+
   '<div class="grid2" style="margin-top:10px"><button class="ghost g" data-a="catOtra">Recomendame otra</button><button class="ghost g" data-a="catLeida"'+(catLeidaHoy()?' disabled':'')+'>'+ic("check")+' '+(catLeidaHoy()?'Leída hoy':'Ya la leí')+'</button></div>'+
   '<p class="hint" style="margin-top:16px">Cada día, una sección distinta del Catecismo: en unos tres meses lo recorrés entero. El texto es de la Santa Sede y tiene derechos, por eso se abre en su sitio oficial.</p>'+
   '</div><button class="ghost g" data-a="libros" data-p="docs" style="justify-content:center;height:48px">'+ic("left")+' Biblioteca</button>'; }
function shLibros(){ const g=libGuardado(), u=libUltimo();
  const aut=[...new Set(LIBROS.map(x=>x.a.split(" · ")[0]))];
  /* 2.4: dos pestañas. «Libros» se leen en la app (dominio público); «Documentos» de la Iglesia y la Suma se abren en su sitio oficial (tienen derechos) */
  const tab=sheet.lt==="docs"?"docs":"libros", seg='<div class="seg gtabs ltabs"><button data-a="libTab" data-p="libros" aria-pressed="'+(tab==="libros")+'">Libros</button><button data-a="libTab" data-p="docs" aria-pressed="'+(tab==="docs")+'">Documentos de la Iglesia</button></div>';
  if(tab==="docs"){ const gs=[...new Set(DOCS.map(x=>x[0]))];
    return shTop("Biblioteca","El Magisterio y Santo Tomás, en su fuente")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("biblioteca")+'" alt=""><span class="g"></span></div>'+seg+
     catecismoCard()+
     gs.map(g=>'<div class="sect">'+esc(g)+'</div>'+DOCS.filter(x=>x[0]===g).map(x=>'<a class="libro fuera doc" href="'+esc(x[3])+'" target="_blank" rel="noopener"><span class="n"><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span>'+ic("right")+'</a>').join("")).join("")+
     '<p class="hint" style="margin-top:14px">Estos textos tienen derechos de autor (Librería Editrice Vaticana y otros): por eso no están copiados en la app y se abren en vatican.va o en el sitio que los publica.</p>'+
     '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }
  return shTop("Biblioteca","Clásicos católicos, libres de derechos")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("biblioteca")+'" alt=""><span class="g"></span></div>'+seg+catecismoCard()+
   (u?'<button class="card lhnow" data-a="libIr" data-p="'+u.L.id+'|'+u.c+'"><span class="n"><span class="eyebrow">Seguir leyendo</span><b>'+esc(u.L.t)+'</b><small>'+esc(u.L.caps?u.L.caps[u.c].t:"capítulo "+(u.c+1))+'</small></span>'+ic("right")+'</button>':'')+
   aut.map(a=>'<div class="sect">'+esc(a)+'</div>'+LIBROS.filter(x=>x.a.split(" · ")[0]===a).map(x=>{ const m=g[x.id]; return '<button class="libro" data-a="libAbrir" data-p="'+x.id+'"><span class="tapa"><i></i><b>'+esc(x.t)+'</b></span><span class="n"><b>'+esc(x.t)+'</b><small>'+esc(x.sub)+'</small><small class="muted">'+x.n+' capítulos · '+libMin(x)+' min cada uno'+(m?' · vas por el '+(m.c+1):'')+'</small></span>'+ic("right")+'</button>'; }).join("")).join("")+
   '<div class="sect">Más de Santa Teresa y San Juan de la Cruz</div><p class="hint">Sus otras obras, en las ediciones antiguas de dominio público, escaneadas en archive.org. Se abren en tu navegador.</p>'+
   LIBROS_FUERA.map(x=>'<a class="libro fuera" href="'+esc(x[3])+'" target="_blank" rel="noopener"><span class="tapa"><i></i><b>'+esc(x[1])+'</b></span><span class="n"><b>'+esc(x[1])+'</b><small>'+esc(x[0])+'</small><small class="muted">'+esc(x[2])+' · archive.org</small></span>'+ic("right")+'</a>').join("")+
   '<p class="hint" style="margin-top:14px">Obras de dominio público: los Ejercicios en el texto autógrafo de San Ignacio la Imitación de Cristo en la traducción clásica del P. Nieremberg (siglo XVII) y el Libro de la vida de Santa Teresa con la ortografía de su época. Puede haber alguna errata de la edición digital.</p>'+
   '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }
function shLibro(){ const L=LIBROS.find(x=>x.id===sheet.p); if(!L) return shTop("Libro")+'<p class="hint">No está.</p>'; const T=LIB[L.id];
  if(!T){ libTexto(L.id).then(()=>renderSheet()).catch(()=>{ sheet.err="No se pudo abrir este libro. Revisá la conexión."; renderSheet(); }); return shTop(esc(L.t),esc(L.a))+'<p class="hint">'+(sheet.err?esc(sheet.err):"Abriendo…")+'</p>'; }
  const g=libGuardado()[L.id];
  if(sheet.m!=="leer"){ let sec=""; return shTop(esc(L.t),esc(L.a)+(L.y?" · "+esc(L.y):""))+'<div class="scroll"><p class="texto chico">'+esc(L.sub)+'</p>'+
    (g?'<button class="card lhnow" data-a="libIr" data-p="'+L.id+'|'+g.c+'"><span class="n"><span class="eyebrow">Seguir leyendo</span><b>'+esc(T.caps[g.c].t)+'</b></span>'+ic("right")+'</button>':'')+
    '<div class="list libcaps">'+T.caps.map((c,i)=>{ const h=c.s&&c.s!==sec?'<div class="sect">'+esc(c.s)+'</div>':""; sec=c.s||sec; return h+'<button class="row" data-a="libIr" data-p="'+L.id+'|'+i+'"><span class="n"><b>'+esc(c.t)+'</b>'+(c.p[0]&&c.p[0].startsWith("> ")?'<small>'+esc(c.p[0].slice(2))+'</small>':'')+'</span>'+(g&&g.c===i?'<span class="ck on">'+ic("check")+'</span>':ic("right"))+'</button>'; }).join("")+'</div>'+
    (L.url?'<p class="hint" style="margin-top:12px">Fuente: <a href="'+esc(L.url)+'" target="_blank" rel="noopener">'+esc(L.fu||"mercaba.es")+'</a>.</p>':'')+'</div><button class="ghost g" data-a="libros" style="justify-content:center;height:48px">'+ic("left")+' Biblioteca</button>'; }
  const i=sheet.c||0, C=T.caps[i];
  return shTop(esc(C.t),'<button class="lnk" data-a="libAbrir" data-p="'+L.id+'" style="padding:0;font-size:12px">'+esc(L.t)+(C.s?' · '+esc(C.s):'')+' · capítulos</button>')+'<div class="scroll biblia lib">'+C.p.map(libParr).join("")+
   (i>=T.caps.length-1?'<p class="hint" style="text-align:center;margin-top:20px">Fin del libro. '+esc(L.a)+'.</p>':'')+
   (yaEnRutina("Leer diez minutos de un libro espiritual")?'':'<button class="plusrow" data-a="bibliAddLeer"><span class="n"><b>Sumar «Leer diez minutos de un libro espiritual»</b><small>Como diaria en Tu día, con su vela</small></span>'+ic("plus")+'</button>')+'</div>'+
   '<div class="grid2"><button class="ghost g" data-a="libIr" data-p="'+L.id+'|'+(i-1)+'"'+(i<=0?" disabled":"")+'>'+ic("left")+' '+(i>0?esc(T.caps[i-1].t.slice(0,16)):"")+'</button><button class="ghost g" data-a="libIr" data-p="'+L.id+'|'+(i+1)+'"'+(i>=T.caps.length-1?" disabled":"")+' style="justify-content:flex-end">'+(i<T.caps.length-1?esc(T.caps[i+1].t.slice(0,16)):"")+' '+ic("right")+'</button></div>'; }

/* ── la biblioteca de hábitos y virtudes: propuestas para sumar a Tu día con un toque ── */
function yaEnRutina(t){ const q=sinTilde(t); return (rutina.diarias||[]).some(x=>sinTilde(x.t)===q)||(rutina.habitos||[]).some(x=>sinTilde(x.t)===q); }
function shBiblioteca(){ const a=sheet.a||"", v=sheet.v||"", g=sheet.g||"", L=BIBLIOTECA.filter(x=>(!a||x.a===a)&&(!v||x.v===v)&&(!g||!x.g||x.g===g));
  const chip=(k,val,txt,on)=>'<button data-a="bibliFiltro" data-p="'+k+'|'+val+'" aria-pressed="'+on+'">'+txt+'</button>';
  return shTop("Biblioteca de hábitos","Elegí lo que querés hacer crecer")+'<div class="scroll">'+
   '<div class="seg lat-seg pub-seg">'+PUBLICOS.map(x=>'<button aria-pressed="'+(g===x[0])+'" data-a="bibliFiltro" data-p="g|'+x[0]+'">'+x[1]+'</button>').join("")+'</div>'+
   '<div class="chips bfil">'+chip("a","","Todas",!a)+AREAS.map(x=>chip("a",x[0],x[1],a===x[0])).join("")+'</div>'+
   '<div class="chips bfil virt">'+chip("v","","Toda virtud",!v)+VIRTUDES.map(x=>chip("v",x[0],x[1],v===x[0])).join("")+'</div>'+
   (v?'<p class="hint" style="margin:4px 0 10px">'+esc(VIRTUDES.find(x=>x[0]===v)[2])+'</p>':'')+
   '<div class="list bibli">'+L.map(x=>{ const ya=yaEnRutina(x.t); return '<div class="brow"><span class="n"><b>'+esc(x.t)+'</b><small>'+VNOM(x.v)+' · '+(x.d?"Diaria":"Hábito")+' · '+esc((AREAS.find(y=>y[0]===x.a)||["",""])[1])+'</small></span>'+(ya?'<span class="ck on" aria-label="Ya está en tu día">'+ic("check")+'</span>':'<button class="ghost g" data-a="bibliAdd" data-p="'+esc(x.t)+'">'+ic("plus")+' Agregar</button>')+'</div>'; }).join("")+'</div>'+
   '<p class="hint" style="margin-top:12px">Las diarias se hacen una vez por día y tienen su vela; los hábitos se suman cada vez que los hacés. Todo esto va a «Tu día», y también podés escribir el tuyo.</p>'+
   '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }

/* un «¿estás seguro?» propio de la app (los diálogos del navegador traban la app nativa) */
/* 2.1: lo que rezás muestra tu fe, y la ley lo trata como un dato sensible: con cuenta, se pide permiso una vez (profile.consent) */
let consentAbierto=false;
function consentPedir(){ if(consentAbierto||!backend||backend.mode!=="firestore"||!profile||profile.consent) return; consentAbierto=true;
  const el=document.createElement("div"); el.className="dlg consent"; el.setAttribute("role","alertdialog"); el.setAttribute("aria-modal","true");
  el.innerHTML='<div class="dlgc"><h3>Tu fe es un dato sensible</h3><p>Scaeli Daily guarda en tu cuenta lo que rezás, tus intenciones, tus hábitos y lo que escribís, para que la app funcione y lo tengas en todos tus dispositivos. Como eso muestra tu fe, la ley lo considera un dato sensible.</p><p>Solo lo usamos para la app: no lo vendemos, no hay publicidad y lo podés borrar cuando quieras desde Más. Tu grupo, si te sumás a uno, ve solo lo que elijas compartir.</p><p class="hint"><a href="privacidad.html" target="_blank" rel="noopener">Leer la política de privacidad</a></p><div class="grid2"><button class="ghost g" data-r="0">No acepto</button><button class="primary" data-r="1">Acepto</button></div></div>';
  el.addEventListener("click",async e=>{ const b=e.target.closest("[data-r]"); if(!b) return; e.preventDefault(); el.remove(); consentAbierto=false;
    if(b.dataset.r==="1"){ try{ await backend.setDoc("daily_settings/profile",{...(profile||{}),consent:{v:1,t:Date.now()}}); }catch(e){} toast("Gracias. Ya podés empezar."); }
    else { toast("Sin tu permiso no guardamos nada en la cuenta. Podés probar sin cuenta."); logout(); } });
  document.body.appendChild(el); }
function confirmar(tit,txt,ok,no){ return new Promise(res=>{ const el=document.createElement("div"); el.className="dlg"; el.setAttribute("role","alertdialog"); el.setAttribute("aria-modal","true");
  el.innerHTML='<div class="dlgc"><h3>'+esc(tit)+'</h3>'+(txt?'<p>'+esc(txt)+'</p>':'')+'<div class="grid2"><button class="ghost g" data-r="0">'+esc(no||"Cancelar")+'</button><button class="primary" data-r="1">'+esc(ok||"Aceptar")+'</button></div></div>';
  const fin=v=>{ el.remove(); res(v); }; el.addEventListener("click",e=>{ const b=e.target.closest("[data-r]"); if(b){ e.stopPropagation(); e.preventDefault(); fin(b.dataset.r==="1"); } else if(e.target===el) fin(false); });
  document.body.appendChild(el); setTimeout(()=>{ const b=el.querySelector('[data-r="0"]'); if(b) b.focus(); },30); }); }

/* la pantalla de Scaeli+ (también aparece al tocar algo premium) */
function shPlusPaywall(desde){ const nat=esNativo(), P=sheet.planes, eq=delEquipo()||plusPrueba(), activo=esPlus();
  if(nat&&comprasDisponibles()&&!P&&!sheet.cargandoP){ sheet.cargandoP=1; comprasPlanes().then(x=>{ if(sheet){ sheet.planes=x||{}; renderSheet(); } }); }
  const precio=(p,def)=>p&&p.product&&p.product.priceString?p.product.priceString:def;
  const ben=[["Caminos largos de oración","La Consagración a María en 33 días, los Ejercicios de San Ignacio en 30, un retiro de 7 días y San Marcos entero en 16. Y los del tiempo litúrgico: Adviento, Navidad, Cuaresma y Pascua."],["Rezar con audio","El Rosario guiado con voz, que pasa solo las cuentas, y música para rezar: órgano suave, noche o silencio con campana."],["Grupos y diario sin límites","Hasta 10 grupos de perseverancia a la vez (gratis, 2) y todo tu diario, con buscador y para guardar en PDF."],["Cancionero con acordes","Los acordes sobre la letra, en Do Re Mi o cifrado americano, el cambio de tono y tus propios cantos."],["Fondos, ropa y acompañante para tu personaje","Más de diez escenas: Belén, el Tabor, la Plaza San Pedro, Asís, las catacumbas… Color de pelo, de pantalón, ropa para cada estación y más de quince acompañantes: San Miguel, la Virgen de Luján, el Cura Brochero, Juan Pablo II…"],["Tienda sin tope y todas tus luchas","El doble de monedas, rosarios y colores exclusivos en la Tienda, todas las luchas y todos los hábitos que quieras (gratis: 1 lucha y 3 hábitos)."],["Tu hoja de confesión en PDF","Para tenerla a mano en el teléfono o imprimirla, con el logo de Scaeli."],["Formación de cada día","Una pregunta del Catecismo por día, con su respuesta, para ir formándote de a poco."],["Tu progreso y tus virtudes","Tus hábitos y tu oración semana a semana, y el esquema de las virtudes que más trabajás y las que te faltan."],["Acceso anticipado al juego","Vas a jugar Scaeli, el juego, antes que nadie: con tu cuenta de Scaeli+ entrás primero cuando salga."],["Sostenés Scaeli","Un proyecto para acercar a los jóvenes a Dios, sin publicidad."]];
  const anual=P&&P.anual, mensual=P&&P.mensual, pa=anual&&anual.product&&anual.product.price, pm=mensual&&mensual.product&&mensual.product.price;
  const ahorro=pa&&pm?Math.round((1-pa/(pm*12))*100):44;
  return shTop("Scaeli+",activo?"Lo tenés activo":"Para crecer en lo que ya rezás")+'<div class="scroll"><div class="plus-hero"><span class="plus-tag">Scaeli<b>+</b></span><p>La oración es gratis siempre. Scaeli+ te ayuda a ver tu camino y a sostenerlo.</p></div>'+
    ({lucha:"Con Scaeli+ podés combatir todos los vicios que quieras, cada uno con su escudo.",habitos:"Con Scaeli+ anotás todos los hábitos que quieras (gratis hasta 3).",tienda:"Con Scaeli+ ganás el doble de monedas y se abren los rosarios y colores exclusivos de la Tienda."}[desde]&&!activo?'<div class="card pad plusctx"><b>'+({lucha:"Sumá otra lucha",habitos:"Sumá más hábitos",tienda:"Lo exclusivo de la Tienda"}[desde])+'</b><p class="texto chico" style="margin:6px 0 0">'+({lucha:"Con Scaeli+ podés combatir todos los vicios que quieras, cada uno con su escudo.",habitos:"Con Scaeli+ anotás todos los hábitos que quieras (gratis hasta 3).",tienda:"Con Scaeli+ ganás el doble de monedas y se abren los rosarios y colores exclusivos de la Tienda."}[desde])+'</p></div>':'')+
   '<div class="list">'+ben.map(b=>'<div class="benef">'+ic("check")+'<div><b>'+b[0]+'</b><small>'+b[1]+'</small></div></div>').join("")+'</div>'+
   (activo?'<p class="hint" style="text-align:center;margin-top:14px">'+(plusDoc&&plusDoc.active?(plusDoc.source==="code"?"Activado con el código "+esc(plusDoc.code||"")+(plusDoc.until?" hasta el "+esc(fLarga(plusDoc.until).replace(/^\w+ /,"")):""):plusDoc.source==="team"?"Acceso del equipo.":"Gracias por sostener Scaeli."+(plusDoc.until?" Renueva el "+esc(fLarga(plusDoc.until).replace(/^\w+ /,""))+".":""))+" Vale también en Scaeli Fit.":(eq&&!plusTienda?"Acceso de prueba activo.":"Gracias por sostener Scaeli."))+'</p>'+(desde?'<button class="primary" data-a="'+({camino:"camino",anio:"anio",retiro:"retiros",tienda:"tienda",lucha:"lucha",musica:"musica",diario:"diario",grupos:"grupo",voz:"rosario",cancionero:"cancionero",catecismo:"catecismo"}[desde]||"progreso")+'" style="margin-top:8px">Abrir</button>':''):
   (nat?'<div class="planes"><button class="plan dest" data-a="plusComprar" data-p="anual"'+(anual?'':' disabled')+'>'+(ahorro>0?'<span class="ah">Ahorrás '+ahorro+'%</span>':'')+'<b>Anual</b><small>'+esc(precio(anual,"USD 19,99"))+' por año</small></button>'+
     '<button class="plan" data-a="plusComprar" data-p="mensual"'+(mensual?'':' disabled')+'><b>Mensual</b><small>'+esc(precio(mensual,"USD 2,99"))+' por mes</small></button></div>'+
     (comprasDisponibles()?'':'<p class="hint" style="text-align:center">Las compras todavía no están activas en esta versión.</p>')+
     '<button class="lnk" data-a="plusRestaurar" style="display:block;margin:10px auto 0">Restaurar compras</button>':
     planesWeb()+
     '<details class="codigo"><summary class="hint">¿Tenés un código?</summary><form data-f="plusCodigo" class="add"><input type="text" name="c" placeholder="Código de Scaeli+" autocomplete="off" style="text-transform:uppercase"><button class="iconbtn acc" type="submit" aria-label="Activar">'+ic("check")+'</button></form></details>'))+
   (eq?'<button class="lnk" data-a="plusComoGratis" style="display:block;margin:12px auto 0">'+(lsGet("daily_plus_como_gratis")==="1"?"Volver a ver Scaeli+":"Ver la app como usuario gratis")+'</button>':'')+
   '<p class="legal">'+(nat?'La suscripción se renueva sola al final de cada período, al mismo precio, salvo que la canceles al menos 24 horas antes desde tu cuenta de Google Play o del App Store. El pago se cobra en tu cuenta de la tienda.':PAGOS_WEB?'Desde la web, la suscripción se renueva sola cada mes o cada año hasta que la canceles desde tu cuenta de Mercado Pago o de PayPal (<a href="gracias.html" target="_blank" rel="noopener">cómo activarla y cancelarla</a>). Si sos menor de 18 años, necesitás la autorización de tu mamá, papá o tutor. <a href="arrepentimiento.html" target="_blank" rel="noopener">Botón de arrepentimiento</a> · <a href="baja.html" target="_blank" rel="noopener">Botón de baja</a> ·':'')+' <a href="terminos.html" target="_blank" rel="noopener">Términos de uso</a> · <a href="privacidad.html" target="_blank" rel="noopener">Privacidad</a></p>'+
   '</div><button class="primary ink" data-a="cerrar">'+(activo?"Volver":"Ahora no")+'</button>'; }
function shPlus(){ return shPlusPaywall(sheet.desde||""); }
/* 2.1.3 · Scaeli+ desde la web (solo en el navegador; en las apps de las tiendas no aparece): Mercado Pago en pesos y PayPal en dólares.
   Después del pago, el código llega por mail (gracias.html) y se canjea en «¿Tenés un código?». Un link vacío muestra el plan sin botón. */
const PAGO_WEB={mp:{mensual:"https://mpago.la/1edv2dB",anual:"https://mpago.la/2HEee7L"},paypal:{mensual:"",anual:""}};   // planes «Scaeli+ mensual» $4.700 y «Scaeli+ anual» $31.600 (comprobados en Mercado Pago el 15/11)
/* 2.2.1 · interruptor de los cobros desde la web (Mercado Pago, PayPal y donaciones). En false: no se muestra ningún botón de pago
   y el paywall dice «Scaeli+ llega pronto»; los códigos ya entregados se siguen canjeando. Antes de pasarlo a true, el chat de
   publicación revisa arrepentimiento.html, baja.html y los términos. En la app nativa NUNCA se muestran (solo Google Play / App Store). */
const PAGOS_WEB=true;   // 2.2.2: activados por Lorenzo el 15/11 («programar: activar pagos web»)
function planesWeb(){ if(!PAGOS_WEB) return '<div class="pronto"><b>Scaeli+ llega pronto</b><small>Estamos terminando de preparar los pagos. Si ya tenés un código, lo podés activar acá abajo.</small></div>'; const L=(href,cls,inner)=>href?'<a class="'+cls+'" href="'+href+'" target="_blank" rel="noopener">'+inner+'</a>':'<div class="'+cls+'">'+inner+'</div>';
  const hay=PAGO_WEB.mp.mensual||PAGO_WEB.mp.anual, pp=PAGO_WEB.paypal.mensual||PAGO_WEB.paypal.anual;
  if(!hay&&!pp) return '<div class="planes"><div class="plan dest"><span class="ah">Ahorrás 44%</span><b>Anual</b><small>USD 19,99 por año</small></div><div class="plan"><b>Mensual</b><small>USD 2,99 por mes</small></div></div><p class="hint" style="text-align:center">Scaeli+ se activa desde la app de Scaeli Daily para Android o iPhone.</p>';
  return (hay?'<div class="eyebrow" style="margin-top:16px">Desde Argentina · Mercado Pago</div><div class="planes" style="margin-top:10px">'+
     L(PAGO_WEB.mp.anual,"plan dest",'<span class="ah">Ahorrás 44%</span><b>Anual</b><small>$31.600 por año</small>')+L(PAGO_WEB.mp.mensual,"plan",'<b>Mensual</b><small>$4.700 por mes</small>')+'</div>':'')+
   (pp?'<div class="eyebrow" style="margin-top:16px">Desde otros países · PayPal</div><div class="planes" style="margin-top:10px">'+
     L(PAGO_WEB.paypal.anual,"plan dest",'<b>Anual</b><small>USD 19,99 por año</small>')+L(PAGO_WEB.paypal.mensual,"plan",'<b>Mensual</b><small>USD 2,99 por mes</small>')+'</div>':'')+
   '<p class="hint" style="text-align:center;margin-top:12px">Después de pagar te llega por mail un código (en menos de 24 horas). Lo escribís acá abajo, en «¿Tenés un código?», y Scaeli+ queda activo.</p>'; }

/* 2.2.1 · donar desde la web: links de pago de Mercado Pago (un pago único, en pesos). Un link vacío muestra el monto sin botón. */
const DONAR_WEB={mp:[["$3.000",""],["$7.500",""],["$15.000",""]]};
function donarWeb(){ if(!PAGOS_WEB) return '<div class="pronto"><b>Las donaciones llegan pronto</b><small>Estamos terminando de preparar los pagos. ¡Gracias por querer ayudar!</small></div>'; const hay=DONAR_WEB.mp.some(x=>x[1]);
  return '<div class="eyebrow" style="margin-top:16px">Desde Argentina · Mercado Pago</div><div class="donmontos" style="margin-top:10px">'+DONAR_WEB.mp.map(x=>x[1]?'<a class="donm" href="'+x[1]+'" target="_blank" rel="noopener">'+ic("heart")+'<b>'+esc(x[0])+'</b></a>':'<span class="donm off">'+ic("heart")+'<b>'+esc(x[0])+'</b></span>').join("")+'</div>'+
   (hay?'<p class="hint" style="margin-top:10px">Es un pago único, con tarjeta, débito o dinero en cuenta. Se abre Mercado Pago y volvés a la app cuando termina. ¡Gracias!</p>':'<p class="hint" style="margin-top:10px">Las donaciones por Mercado Pago se activan en estos días.</p>'); }
/* donar: para quien quiera ayudar, con o sin Scaeli+ */
function shDonar(){ const nat=esNativo(), D=sheet.dons;
  if(nat&&comprasDisponibles()&&!D&&!sheet.cargandoD){ sheet.cargandoD=1; donacionesProductos().then(x=>{ if(sheet){ sheet.dons=x||[]; renderSheet(); } }); }
  const montos=["USD 1,99","USD 4,99","USD 9,99"];
  return shTop("Ayudar a Scaeli","Una donación, cuando quieras")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("donar")+'" alt=""><span class="g"></span></div>'+
   '<p class="texto chico">Scaeli es un proyecto personal de un educador católico de Buenos Aires para acercar a los jóvenes a Dios, sin publicidad y sin vender tus datos. Si te sirve y querés ayudar a sostenerlo, podés hacer una donación. No te da nada extra en la app: es un regalo.</p>'+
   (nat?'<div class="donmontos">'+montos.map((m,i)=>{ const p=D&&D.find(x=>x.identifier==="scaeli_donacion_"+(i+1)); return '<button class="donm" data-a="donar" data-p="'+(i+1)+'"'+(!p?' disabled':'')+'>'+ic("heart")+'<b>'+esc(p&&p.priceString||m)+'</b></button>'; }).join("")+'</div>'+
     (comprasDisponibles()?'':'<p class="hint">Las donaciones todavía no están activas en esta versión.</p>')
    :donarWeb())+
   '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }

/* ── el panel inferior: las oraciones, el rosario, las horas, el examen… ── */
let sheetPila=[];
function hojaAtras(){ if(!sheetPila.length) return false; if(sheet&&sheet.timer) clearTimeout(sheet.timer); sheet=sheetPila.pop(); htmlHoja=null; renderSheet(); return true; }
function openSheet(s){ if(s&&s.view==="grupo"&&!s.gt&&!s.m&&enGrupo()){ if(sheet) closeSheet(); irA("grupo"); return; }   /* 2.31 (Lorenzo: «entrar al chat directamente es raro»): con grupo, se entra a la pantalla Grupo; el chat se abre desde ahí */
  if(!sheet){ lugarPrevio=Math.round(window.scrollY); navHojaAbre(); }
  else if(s&&s.view!==sheet.view){ sheetPila.push(sheet); if(sheetPila.length>8) sheetPila.shift(); }   /* 2.33 (Lorenzo: «que en todas las pantallas se pueda volver para atrás»): la hoja de antes queda guardada y «‹» vuelve a ella */
  sheet=s; htmlHoja=null; $("#scrim").hidden=false; $("#sheet").hidden=false; document.body.classList.add("conhoja"); renderSheet(); }
function closeSheet(deAtras){ if(sheet&&sheet.timer) clearTimeout(sheet.timer); if(deAtras!==true) navHojaCierra(); document.body.classList.remove("conhoja");
  if(sheet){ const yPrev=lugarPrevio, vPrev=view; requestAnimationFrame(()=>{ if(!sheet&&view===vPrev&&Math.abs(window.scrollY-yPrev)>2) window.scrollTo(0,yPrev); }); }
  sheet=null; sheetPila=[]; htmlHoja=null; rosVozSeguir(); if(musicaEstado()) musChip(); $("#scrim").hidden=true; $("#sheet").hidden=true; $("#sheet").classList.remove("full"); document.body.classList.remove("enfoque"); render(); }
function renderSheet(){ if(!sheet) return; if(sheet.view==="grupo"&&!sheet.gt&&!sheet.m&&enGrupo()){ closeSheet(); irA("grupo"); return; }   /* 2.31: al quedar adentro de un grupo, a la pantalla Grupo (no al chat) */
  const S={tienda:shTienda,lucha:shLucha,vicsos:shVicSos,fondo:shFondo,comofunciona:shComoFunciona,hoyEdit:shHoyEdit,palabra:shPalabra,album:shAlbum,sobre:shSobre,figu:shFigu,diploma:shDiploma,hora:shHora,evangelio:shEvangelio,rosario:shRosario,horas:shHoras,hora_lh:shHoraLH,oraciones:shOraciones,oracion:shOracion,novenas:shNovenas,novena:shNovena,examen:shExamen,confesion:shConfesion,misa:shMisa,santo:shSanto,santoral:shSantoral,lectio:shLectio,adoracion:shAdoracion,adoraciones:shAdoraciones,notas:shNotas,nota:shNota,lectioGuia:shLectioGuia,creditos:shCreditos,novedades:shNovedades,modo:shModo,exConf:shExConf,biblia:shBiblia,progreso:shProgreso,camino:shCamino,anio:shAnio,retiros:shRetiros,retiro:shRetiro,diario:shDiario,musica:shMusica,grupo:shGrupo,biblioteca:shBiblioteca,libros:shLibros,libro:shLibro,catecismo:shCatecismo,encuentro:shEncuentro,cancionero:CANC.shCancionero,canto:CANC.shCanto,cantoEd:CANC.shCantoEd,orar:shOrar,misOraciones:shMisOraciones,plus:shPlus,donar:shDonar,borrar:shBorrar}[sheet.view];
  const hh=S?S():""; if(quietoAhora&&hh===htmlHoja) return;   // 2.4: si la hoja no cambió, no se toca (sin parpadeo ni saltos)
  htmlHoja=hh; $("#sheetIn").innerHTML=hh; pintarPersonajes(); cartasAjustar(); $("#sheet").classList.toggle("short",!!sheet.short); $("#sheet").classList.toggle("full",!!sheet.full); document.body.classList.toggle("enfoque",!!sheet.full); const sc=$("#sheet .scroll"); if(sc&&sheet.top!==false) sc.scrollTop=0; rosVozSeguir(); if(musicaEstado()) musChip(); }
let quietoAhora=false, htmlHoja=null;
function renderSheetQuieto(){ const sc=$("#sheet .scroll"), y=sc?sc.scrollTop:0; quietoAhora=true; try{ renderSheet(); }finally{ quietoAhora=false; } const s2=$("#sheet .scroll"); if(s2&&s2!==sc) s2.scrollTop=y; }
const shTop=(t,sub)=>'<h3><span>'+t+(sub?'<small class="muted" style="display:block;font-size:12px;font-weight:400;letter-spacing:0">'+sub+'</small>':'')+'</span>'+(sheetPila.length?'<button class="iconbtn ghost shback" data-a="atras" aria-label="Volver">'+ic("left")+'</button>':'')+'<button class="iconbtn ghost" data-a="cerrar" aria-label="Cerrar">'+ic("x")+'</button></h3>';
const intHTML=()=>intents.length?'<p class="hint">'+ic("heart")+' Tus intenciones: '+intents.map(esc).join(" · ")+'</p>':'';

const amen='<button class="primary" data-a="AOK">Amén</button>';
function shHora(){ const H=HORA[sheet.p]||HORA.mediodia, k=momKey[sheet.p], d=dayOf(hoy());
  return '<div class="scroll"><div class="sbanner"><img src="'+ilu(sheet.p)+'" alt=""><span class="g"></span><button class="iconbtn x" data-a="cerrar" aria-label="Cerrar">'+ic("x")+'</button></div><div class="eyebrow">'+esc(H.s)+'</div><h2 class="st">'+esc(H.t)+'</h2><div class="pray"><p class="q">'+esc(H.txt)+'</p>'+intHTML()+'<p class="hint"><b class="ref">'+esc(H.fin)+'</b></p></div></div>'+
   amen.replace("AOK","horaOk").replace('">',  '" data-p="'+k+'">'); }
/* 2.4: las lecturas de los próximos días (para preparar una misa, una catequesis o un grupo). GitHub deja listo cerca de un mes
   (evangelio/AAAA-MM-DD.json); acá se ofrecen hoy y los 14 días que siguen. sheet.f = el día que se mira; evOtros = lo ya traído. */
const EV_DIAS=14, EV_ATRAS=7, evOtros={};   // 2.12: también la semana pasada (herramientas/evangelio.mjs guarda 7 días viejos)
const fechaMas=n=>{ const d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
async function cargarEvDe(f){ if(evOtros[f]!==undefined) return; evOtros[f]=null;
  try{ const r=await fetch((esNativo()?SITIO:"")+"evangelio/"+f+".json",{cache:"no-store"}); if(!r.ok) throw 0; const j=await r.json(); if(!j||!j.evangelio||!j.evangelio.texto) throw 0; evOtros[f]=evTrad(j); }
  catch(e){ evOtros[f]=false; setTimeout(()=>{ if(evOtros[f]===false) delete evOtros[f]; },60000); }
  if(sheet&&sheet.view==="evangelio"&&sheet.f===f) renderSheet(); }
function evTira(sel){ const DS=["dom","lun","mar","mié","jue","vie","sáb"]; let h='<div class="evtira hscroll" role="tablist" aria-label="Elegir el día">';
  for(let i=-EV_ATRAS;i<=EV_DIAS;i++){ const f=fechaMas(i), d=new Date(f+"T12:00:00"); h+='<button role="tab" aria-selected="'+(f===sel)+'"'+(i<0?' class="ant"':'')+' data-a="evDia" data-p="'+f+'"><small>'+(i===0?"Hoy":i===1?"Mañana":i===-1?"Ayer":DS[d.getDay()])+'</small><b>'+d.getDate()+'</b></button>'; }
  requestAnimationFrame(evTiraCentrar); return h+'</div>'; }
/* 2.12: la tira arranca una semana atrás; al abrir, se corre para que el día elegido quede a la vista (no los días viejos) */
function evTiraCentrar(){ const t=document.querySelector(".evtira"), b=t&&t.querySelector('[aria-selected="true"]'); if(!t||!b||!sheet||sheet._evcen===b.dataset.p) return; sheet._evcen=b.dataset.p; t.scrollLeft=Math.max(0,b.offsetLeft-t.offsetLeft-t.clientWidth/2+b.offsetWidth/2); }
const evTit=x=>esc(String(x||"").replace(/\.\s*$/,""));
function shEvangelioDe(f){ const j=evOtros[f], cab='<div class="scroll lecturas"><div class="sbanner"><img src="'+ilu("evangelio")+'" alt=""><span class="g"></span><button class="iconbtn x" data-a="cerrar" aria-label="Cerrar">'+ic("x")+'</button></div>'+evTira(f);
  const pie='</div><div class="grid2"><button class="ghost g" data-a="evDia" data-p="'+hoy()+'">'+ic("left")+' Volver a hoy</button><button class="primary" data-a="cerrar" style="height:40px;font-size:14px">Listo</button></div>';
  if(j===undefined||j===null){ cargarEvDe(f); return cab+'<p class="hint">Cargando las lecturas…</p>'+pie; }
  if(j===false) return cab+'<div class="eyebrow">'+esc(fLarga(f))+'</div><p class="hint">'+(f<hoy()?'Las lecturas de ese día ya no están guardadas (se guardan las de la última semana) o no hay conexión.':'Las lecturas de ese día todavía no están disponibles o no hay conexión. Probá de nuevo en un rato.')+'</p>'+pie;
  const lec=(rot,x)=>x&&x.texto?'<div class="eyebrow" style="margin-top:18px">'+rot+'</div><h3 class="st" style="font-size:20px;margin:4px 0 2px">'+esc(citaCorta(x.cita))+'</h3>'+(x.titulo?'<h4>'+evTit(x.titulo)+'</h4>':'')+'<p>'+esc(x.texto)+'</p>':'';
  return cab+'<div class="eyebrow">'+esc(fLarga(f))+'</div><h2 class="st" style="font-size:22px">'+esc(String(j.dia||"Lecturas del día").replace(/(\d+)a (semana|domingo)/gi,"$1.ª $2"))+'</h2>'+
   lec("Evangelio",j.evangelio)+lec("Primera lectura",j.primera)+lec("Salmo",j.salmo)+lec("Segunda lectura",j.segunda)+
   tradPie(j)+pie; }
function shEvangelio(){ if(sheet.f&&sheet.f!==hoy()) return shEvangelioDe(sheet.f);
  const ev=evHoy; if(!ev) return shTop("Evangelio del día")+'<p class="hint">Cargando…</p>';
  return '<div class="scroll lecturas"><div class="sbanner"><img src="'+ilu("evangelio")+'" alt=""><span class="g"></span><button class="iconbtn x" data-a="cerrar" aria-label="Cerrar">'+ic("x")+'</button></div>'+(ev.respaldo?'':evTira(hoy()))+'<div class="eyebrow">'+esc(String(ev.dia||"Evangelio del día").replace(/(\d+)a (semana|domingo)/gi,"$1.ª $2"))+'</div><h2 class="st">'+esc(citaCorta(ev.evangelio.cita))+'</h2><h4>'+esc(String(ev.evangelio.titulo||"").replace(/\.\s*$/,""))+'</h4><p>'+esc(ev.evangelio.texto)+'</p>'+(ev.respaldo?'<p class="hint">Hoy no se pudieron traer las lecturas del día; este es un pasaje para quedarse con Él.</p>':tradPie(ev))+
   '<div class="card pad" style="margin-top:12px"><div class="eyebrow">Para hoy</div><p style="margin:6px 0 0">'+esc(ideaHoy())+'</p></div></div>'+'<div class="grid2"><button class="ghost g" data-a="lectio">'+ic("pen")+' Hacer lectio</button>'+(dayOf(hoy()).e?'<button class="ghost g" data-a="desmarcar" data-p="e">'+ic("x")+' Ya leído · sacar</button>':'<button class="primary" data-a="evOk" style="height:40px;font-size:14px">Amén</button>')+'</div>'; }
/* los otros santos de cada día (data/santoral-mas.js, del Martirologio Romano): se cargan recién cuando se abre el santoral */
let MAS=null, masCarga=null;
function cargarMas(){ if(MAS||masCarga) return; masCarga=import("../data/santoral-mas.js").then(m=>{ MAS=m.SANTORAL_MAS||{}; if(sheet&&/santo/.test(sheet.view)) renderSheet(); }).catch(()=>{ masCarga=null; }); }
const masDe=mm=>(MAS&&MAS[mm])||[];
function fichaMas(mm,i){ const x=masDe(mm)[i]; return x?{mm,n:x.n,p:x.p||[],b:x.b,f:null,vida:x.vida||null,src:null,mas:true}:null; }
function shSanto(){ const [mm,iS]=String(sheet.p||hoy().slice(5)).split("|"), i=iS===undefined?-1:+iS; cargarMas();
  const F=i>=0?fichaMas(mm,i):fichaSanto(mm); if(!F) return shTop("Santoral")+'<p class="hint">'+(i>=0?"Cargando…":"Ese día no tiene memoria propia.")+'</p>';
  const t=i>=0?"santo":tipoSanto(F.n,mm), esHoy=mm===hoy().slice(5), [M,D]=mm.split("-").map(Number);
  const ey=(t==="fiesta"?"Fiesta":t==="maria"?"La Virgen":t==="difuntos"?"Hoy rezamos por":esHoy&&i<0?"Santo del día":"Santoral")+' · '+D+' de '+MESES[M-1];
  const otros=[[-1,fichaSanto(mm)],...masDe(mm).map((x,k)=>[k,x])].filter(([k,x])=>x&&k!==i);
  return '<div class="scroll"><div class="sbanner alto"><img src="'+ilu("santo")+'" alt=""><span class="g"></span><button class="iconbtn x" data-a="cerrar" aria-label="Cerrar">'+ic("x")+'</button></div>'+
   '<div class="eyebrow">'+ey+'</div><h2 class="st">'+esc(F.n)+'</h2>'+
   (F.p.length?'<div class="chips tags">'+F.p.map((q,i)=>'<span class="'+(i?"":"on")+'">'+esc(q)+'</span>').join("")+'</div>':'')+
   (F.vida?'<p class="hint vida">'+esc(F.vida)+'</p>':'')+
   '<p class="texto">'+esc(F.b)+'</p>'+(F.f?'<blockquote class="frase">«'+esc(F.f[0])+'»<cite>'+esc(F.f[1])+'</cite></blockquote>':'')+
   '<div class="card pide"><div class="eyebrow">Pedile hoy</div><p class="q sm">'+esc(oracionSanto(F.n,i>=0?"00-00":mm))+'</p></div>'+
   (F.src?'<p class="hint" style="margin-top:12px">Fuente: <a href="'+esc(F.src)+'" target="_blank" rel="noopener">'+esc(fuenteNom(F.src))+'</a></p>':F.mas?'<p class="hint" style="margin-top:12px">Fuente: Martirologio Romano</p>':'')+
   (otros.length?'<div class="sect" style="margin-top:18px">'+(i<0?"También se recuerda hoy":"Ese mismo día")+'</div><div class="list">'+otros.map(([k,x])=>'<button class="food" data-a="salVer" data-p="'+mm+(k>=0?"|"+k:"")+'"><div style="flex:1;min-width:0"><b>'+esc(x.n)+'</b><br><small>'+esc((x.p&&x.p[0])||"")+'</small></div>'+ic("right")+'</button>').join("")+'</div>':'')+'</div>'+
   (sheet.desde?'<div class="grid2"><button class="ghost g" data-a="santoral">'+ic("left")+' Santoral</button><button class="primary" data-a="santoOk" style="height:40px;font-size:14px">Amén</button></div>':(esHoy&&i<0&&dayOf(hoy()).s?'<button class="primary ok" data-a="desmarcar" data-p="s">'+ic("x")+' Ya rezado · sacar la marca</button>':amen.replace("AOK","santoOk"))); }

/* el santoral: todos los días del año, con buscador */
const sinTilde=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function shSantoral(){ const q=sinTilde(sheet.q||""); if(sheet.m==null) sheet.m=+hoy().slice(5,7)-1; const mes=sheet.m; cargarMas();
  const L=Object.keys(SANTOS).sort().filter(k=>q?sinTilde(SANTOS[k][0]+" "+(fichaSanto(k).p||[]).join(" ")).includes(q):(+k.slice(0,2)===mes+1));
  /* en la búsqueda también aparecen los otros santos del día */
  const LM=q&&MAS?Object.keys(MAS).sort().flatMap(k=>MAS[k].map((x,i)=>[k,i,x]).filter(([,,x])=>sinTilde(x.n+" "+(x.p||[]).join(" ")).includes(q))):[];
  return shTop("Santoral","Los santos de cada día")+'<input type="search" id="salQ" placeholder="Buscar un santo…" value="'+esc(sheet.q||"")+'" style="height:46px">'+
   (q?'':'<div class="chips meses">'+MESES.map((m,i)=>'<button data-a="salMes" data-p="'+i+'" aria-pressed="'+(i===mes)+'">'+cap(m.slice(0,3))+'</button>').join("")+'</div>')+
   '<div class="scroll"><div class="list">'+(L.length?L.map(k=>{ const [M,D]=k.split("-").map(Number), F=fichaSanto(k);
     const n=masDe(k).length;
     return '<button class="food sal'+(k===hoy().slice(5)?' hoy':'')+'" data-a="salVer" data-p="'+k+'"><span class="dia"><b>'+D+'</b><small>'+MESES[M-1].slice(0,3)+'</small></span><div style="flex:1;min-width:0"><b>'+esc(F.n)+'</b><br><small>'+esc((F.p[0]||F.b).slice(0,60))+(n&&!q?' · y '+n+' más':'')+'</small></div>'+ic("right")+'</button>'; }).join(""):'')+
     LM.slice(0,60).map(([k,i,x])=>{ const [M,D]=k.split("-").map(Number); return '<button class="food sal" data-a="salVer" data-p="'+k+'|'+i+'"><span class="dia"><b>'+D+'</b><small>'+MESES[M-1].slice(0,3)+'</small></span><div style="flex:1;min-width:0"><b>'+esc(x.n)+'</b><br><small>'+esc((x.p&&x.p[0])||"")+'</small></div>'+ic("right")+'</button>'; }).join("")+
     (!L.length&&!LM.length?'<p class="empty">'+(q&&!MAS?"Buscando…":"No encontré ese santo.")+'</p>':'')+'</div></div>'; }

/* la lectio divina (optativa) sobre el Evangelio del día */
const LECTIO_PASOS=[["Leer","Leé el Evangelio despacio. Si podés, dos veces."],["Meditar","Volvé al texto a tu ritmo. Quedate donde Dios te detenga."],["Rezar","Hablale con tus palabras. Si querés escribir, queda solo para vos."],["Contemplar","Quedate en silencio con Él, el tiempo que quieras."]];
/* la guía de la Lectio: qué es y cómo se hace, sin decirle a nadie qué tiene que sentir */
const LECTIO_GUIA=[
 ["Qué es","La Lectio Divina es una forma antigua de rezar con la Biblia: leer la Palabra de Dios despacio y dejar que Él te hable. No es estudiar ni sacar conclusiones: es escuchar."],
 ["Antes de empezar","Buscá un lugar tranquilo y unos 10 o 15 minutos. Dejá el celular en silencio (salvo para leer). Pedí la ayuda del Espíritu Santo con tus palabras o con un «Ven, Espíritu Santo»."],
 ["1 · Leer","Leé el Evangelio sin apuro, si podés dos veces. Fijate qué dice: quiénes están, qué pasa, qué dice Jesús. Todavía no busques nada para vos."],
 ["2 · Meditar","Volvé al texto. Puede ser que una palabra, una escena o un gesto te detenga: quedate ahí y dejá que resuene. Si nada te detiene, también está bien: seguí leyendo con calma."],
 ["3 · Rezar","Ahora hablale a Dios de lo que apareció: agradecé, pedí, contale lo que te pasa. Con tus palabras, como le hablás a alguien que te quiere. Podés escribirlo."],
 ["4 · Contemplar","Quedate en silencio con Él. No hace falta decir ni pensar nada. Es estar, como dos amigos que se quieren y no necesitan hablar."],
 ["Si te distraés","Es normal. Cuando te des cuenta, volvé al texto sin enojarte. No hay respuestas correctas ni un resultado que tengas que lograr."],
 ["Después","Podés llevarte una palabra para el día, o un pequeño gesto concreto si te nace. La Iglesia la recomienda a todos: «Lectio divina» quiere decir «lectura de Dios»."]];
function shLectioGuia(){ return shTop("Cómo hacer la Lectio","Una guía corta")+'<div class="scroll"><div class="steps">'+LECTIO_GUIA.map((x,i)=>'<div class="step on"><i>'+(i+1)+'</i><div><b>'+esc(x[0])+'</b><p>'+esc(x[1])+'</p></div></div>').join("")+'</div></div>'+
   '<button class="primary" data-a="lectioYa">'+(sheet.desde?"Empezar":"Ir a la Lectio")+'</button>'; }
/* borrar datos o cuenta: siempre con una confirmación clara */
function shBorrar(){ const cuenta=sheet.p==="cuenta", local=backend&&backend.mode==="local";
  const t=local?"Borrar los datos de este dispositivo":cuenta?"Borrar mi cuenta":"Borrar mis datos de Daily";
  const txt=local?"Se borra todo lo que guardaste en Daily en este dispositivo: oraciones marcadas, diario, hábitos, tareas, novenas y tu personaje. No se puede deshacer."
   :cuenta?"Se borra tu cuenta y todo lo que guardaste con ella. No se puede deshacer. Si querés, antes exportá tus datos."   /* 2.49 (Lorenzo): sin nombrar Fit ni el juego */
   :"Se borra todo lo que guardaste en Daily (oraciones marcadas, diario, hábitos, tareas, novenas y tu personaje). Tu cuenta sigue. No se puede deshacer.";
  return shTop(t,"Pensalo un momento")+'<div class="scroll"><p class="texto">'+esc(txt)+'</p>'+(sheet.err?'<p class="hint" style="color:var(--rojo,#d66)">'+esc(sheet.err)+'</p>':'')+'</div>'+
   '<div class="grid2"><button class="ghost g" data-a="cerrar">Cancelar</button><button class="primary peligro" data-a="borrarOk"'+(sheet.busy?' disabled':'')+'>'+(sheet.busy?"Borrando…":"Borrar")+'</button></div>'; }
/* pantalla completa (Lectio, Examen, hoja de confesión): una cosa por pantalla, sin menús */
const fullTop=(i,n,t)=>'<div class="ftop">'+(sheetPila.length?'<button class="iconbtn ghost g" data-a="atras" aria-label="Volver">'+ic("left")+'</button>':'<button class="iconbtn ghost g" data-a="cerrar" aria-label="Salir">'+ic("x")+'</button>')+'<div class="fprog">'+Array.from({length:n},(_,k)=>'<i class="'+(k<i?"ya":k===i?"on":"")+'"></i>').join("")+'</div><span class="ft">'+esc(t||"")+'</span></div>';
const fullPie=(atras,sigA,sigTxt,sigP)=>'<div class="fpie">'+(atras?'<button class="lnk" '+atras+'>'+ic("left")+' Atrás</button>':'<span></span>')+'<button class="primary" data-a="'+sigA+'"'+(sigP!=null?' data-p="'+sigP+'"':'')+'>'+sigTxt+'</button></div>';
function shLectio(){ const ev=evHoy, p=sheet.lp||0, d=dayOf(hoy()), cita=ev?citaCorta(ev.evangelio.cita):"", txt=ev?ev.evangelio.texto:"";
  const N=5, nom=["Antes de empezar","Leer","Meditar","Rezar","Contemplar"][p];
  let c="";
  if(p===0) c='<div class="fcen"><div class="fla">Lectio divina</div><h2 class="fh">'+esc(cita)+'</h2><p class="fq">Ven, Espíritu Santo.\nAbrí mis oídos para escuchar tu Palabra.</p><p class="fhint">Buscá un lugar tranquilo. Vamos a leer, meditar, rezar y quedarnos con Él, una cosa por vez.</p><button class="lnk" data-a="lecGuia">¿Cómo se hace?</button></div>';
  else if(p===1) c='<div class="fla">1 · Leer</div><p class="fhint">'+esc(LECTIO_PASOS[0][1])+'</p><h2 class="fh">'+esc(cita)+'</h2><p class="ftexto">'+esc(txt)+'</p>';
  else if(p===2) c='<div class="fla">2 · Meditar</div><p class="fhint">'+esc(LECTIO_PASOS[1][1])+'</p><p class="ftexto suave">'+esc(txt)+'</p>';
  else if(p===3) c='<div class="fla">3 · Rezar</div><p class="fhint">'+esc(LECTIO_PASOS[2][1])+'</p><textarea class="fta" id="lecTxt" placeholder="Jesús, hoy…">'+esc(sheet.ltxt!=null?sheet.ltxt:((d.lec||{}).t||""))+'</textarea>';
  else c='<div class="fcen"><div class="fla">4 · Contemplar</div><div class="respira" aria-hidden="true"></div><p class="fhint">'+esc(LECTIO_PASOS[3][1])+'</p></div>';
  return fullTop(p,N,nom)+'<div class="scroll fcuerpo">'+c+'</div>'+
   fullPie(p>0?'data-a="lecPaso" data-p="-1"':'data-a="evangelio"',p<4?"lecPaso":"lecOk",p===0?"Empezar":p<4?"Seguir":"Amén",p<4?1:null); }


/* ── 2.27 · Adoración eucarística: un rato con Jesús en el Santísimo, guiado y a tu ritmo, con un lugar para escribir lo que le decís y lo que sentís (queda solo para vos, en el día) ── */
const ADO_PASOS=[
 ["Antes de empezar","Estás delante de Jesús, vivo en la Eucaristía. No hace falta decir mucho: alcanza con estar. Vamos de a un paso, y podés escribir cuando quieras."],
 ["Adorar","Jesús, creo que estás aquí, vivo y verdadero, en el Santísimo Sacramento. Te adoro con todo el corazón. Vos sos mi Señor y mi Dios. Quedate conmigo mientras estoy acá."],
 ["Dar gracias","Agradecele a Jesús por lo que te dio, por lo que te sostuvo y hasta por lo que todavía no entendés. Decíselo con tus palabras."],
 ["Escuchar","Quedate en silencio. No hace falta pensar ni pedir nada. Mirá a Jesús y dejate mirar. Si te distraés, volvé despacito."],
 ["Pedir","Presentale a Jesús lo que llevás: tu familia, tus amigos, tus enfermos, los que sufren, tu propia lucha. Él ya lo sabe; igual le gusta que se lo cuentes."],
 ["Despedirte","Antes de irte, ofrecele lo que escribiste y lo que viviste. Jesús, quedate en mi corazón, y que yo te lleve a los demás. Amén."]];
const ADO_PLACE=["","Lo que quiero decirle a Jesús, o lo que siento…","Gracias, Jesús, por…","Lo que me va diciendo en el silencio…","Le pido por…","Lo que me llevo de este rato…"];
/* 2.33 (Lorenzo: «cuando salís de la adoración y escribiste pero querés ir a leer el Evangelio, se borra todo»): lo escrito y el paso
   quedan guardados en este teléfono como borrador del día, y al volver a entrar seguís donde estabas; «Amén» lo guarda y lo borra */
const adoBorrador=()=>{ try{ const B=JSON.parse(localStorage.getItem("daily_ado_borrador")||"null"); return B&&B.f===hoy()&&(String(B.atxt||"").trim()||B.ap)?B:null; }catch(e){ return null; } };
function adoBorradorGuardar(){ try{ if(sheet&&sheet.view==="adoracion") localStorage.setItem("daily_ado_borrador",JSON.stringify({f:hoy(),ap:sheet.ap||0,atxt:sheet.atxt||""})); }catch(e){} }
function adoBorradorBorrar(){ try{ localStorage.removeItem("daily_ado_borrador"); }catch(e){} }
document.addEventListener("input",e=>{ const t=e.target; if(!t||!sheet) return;
  if(t.id==="adoTxt"&&sheet.view==="adoracion"){ sheet.atxt=t.value; adoBorradorGuardar(); }
  else if(sheet.view==="nota"&&(t.id==="notaTi"||t.id==="notaTx")){ sheet[t.id==="notaTi"?"ti":"tx"]=t.value; sheet.cambio=1; }
  else if(t.id==="notaQ"&&sheet.view==="notas"){ sheet.q=t.value; renderSheetQuieto(); const q=$("#notaQ"); if(q){ q.focus(); q.setSelectionRange(q.value.length,q.value.length); } } });

/* 2.33 (Lorenzo: «agregar la opción de libro de oración o notas»): Mis notas, un cuaderno propio (frases, propósitos, lo que te dijo
   un sacerdote, una oración tuya). Se guarda en el perfil (profile.notas = [{id, ti, tx, f}]), que ya se sincroniza entre dispositivos. */
const notasL=()=>Array.isArray(profile&&profile.notas)?profile.notas.filter(x=>x&&x.id):[];
async function notasGuardar(L){ await backend.setDoc("daily_settings/profile",{...(profile||{}),notas:L.slice(0,300)}); }
async function notaAuto(){ if(!sheet||sheet.view!=="nota"||!sheet.cambio) return; const ti=String(sheet.ti||"").trim().slice(0,80), tx=String(sheet.tx||"").trim().slice(0,6000); sheet.cambio=0;
  if(!ti&&!tx) return; const L=notasL(), i=L.findIndex(x=>x.id===sheet.id), n={id:sheet.id||Date.now().toString(36),ti,tx,f:Date.now()};
  if(i>=0) L[i]=n; else L.unshift(n); sheet.id=n.id; await notasGuardar(L); }
function shNotas(){ const L=notasL().sort((a,b)=>b.f-a.f), q=sinTilde(sheet.q||"").trim(), V=q?L.filter(x=>sinTilde(x.ti+" "+x.tx).includes(q)):L;
  return shTop("Mis notas","Tu libro de oración: lo que querés guardar")+'<div class="scroll notas">'+
   '<button class="primary" data-a="notaNueva">'+ic("plus")+' Nueva nota</button>'+
   (L.length>4?'<input type="search" id="notaQ" placeholder="Buscar en tus notas…" value="'+esc(sheet.q||"")+'">':'')+
   (V.length?'<div class="list notal">'+V.map(x=>'<button class="row" data-a="notaAbrir" data-p="'+esc(x.id)+'"><span class="n"><b>'+esc(x.ti||String(x.tx).split("\n")[0].slice(0,60)||"Sin título")+'</b><small>'+esc(fLarga(new Date(x.f).toISOString().slice(0,10)))+(x.tx&&x.ti?' · '+esc(String(x.tx).replace(/\s+/g," ").slice(0,70)):'')+'</small></span>'+ic("right")+'</button>').join("")+'</div>'
    :(L.length?'<p class="hint">No hay notas con esa palabra.</p>':'<p class="hint">Escribí lo que no querés olvidar: una frase del Evangelio, un propósito, lo que te dijo un sacerdote, una oración tuya. Queda solo para vos.</p>'))+'</div>'; }
function shNota(){ const n=notasL().find(x=>x.id===sheet.id);
  if(sheet.ti==null){ sheet.ti=n?n.ti:""; sheet.tx=n?n.tx:""; }
  return shTop(n?"Tu nota":"Nueva nota",n?"Escrita el "+esc(fLarga(new Date(n.f).toISOString().slice(0,10))):"Se guarda sola al volver")+'<div class="scroll nota">'+
   '<input type="text" id="notaTi" maxlength="80" placeholder="Título" value="'+esc(sheet.ti||"")+'">'+
   '<textarea id="notaTx" placeholder="Escribí acá…">'+esc(sheet.tx||"")+'</textarea>'+
   (n?'<button class="lnk notaborrar" data-a="notaBorrar" data-p="'+esc(n.id)+'">'+ic("trash")+' Borrar esta nota</button>':'')+
   '</div><button class="primary" data-a="notaListo">Guardar</button>'; }
const adoLista=d=>Array.isArray(d&&d.ado)?d.ado.filter(x=>x&&String(x.t||"").trim()):[];
function adoHoyN(){ return adoLista(dayOf(hoy())).length; }
function adoTodas(){ const out=[]; Object.keys(days).filter(f=>/^\d{4}-\d\d-\d\d$/.test(f)).forEach(f=>adoLista(days[f]).forEach((x,i)=>out.push({f,i,h:x.h||"",t:String(x.t).trim()}))); return out.sort((a,b)=>a.f===b.f?String(b.h).localeCompare(String(a.h)):(a.f<b.f?1:-1)); }
function shAdoracion(){ const p=sheet.ap||0, N=ADO_PASOS.length, P=ADO_PASOS[p]; let c="";
  if(p===0) c='<div class="fcen"><div class="fla">Adoración eucarística</div><p class="fq">Jesús, aquí estoy.</p><p class="fhint">'+esc(P[1])+'</p>'+(adoTodas().length?'<button class="lnk" data-a="adoHist">'+ic("book")+' Mis adoraciones · '+adoTodas().length+'</button>':'')+'</div>';
  else { c='<div class="fla">'+p+' · '+esc(P[0])+'</div><p class="'+(p===1||p===5?'ftexto':'fhint')+'">'+esc(P[1])+'</p>'+(p===3?'<div class="respira" aria-hidden="true"></div>':'')+(p===3||p===2?'<button class="lnk adoev" data-a="evangelio">'+ic("book")+' Leer el Evangelio de hoy</button>':'')+
    '<textarea class="fta" id="adoTxt" placeholder="'+esc(ADO_PLACE[p])+'">'+esc(sheet.atxt||"")+'</textarea><p class="fhint" style="margin-top:6px">Lo que escribas queda solo para vos.</p>'; }
  return fullTop(p,N,P[0])+'<div class="scroll fcuerpo">'+c+'</div>'+fullPie(p>0?'data-a="adoPaso" data-p="-1"':'data-a="cerrar"',p<N-1?"adoPaso":"adoOk",p===0?"Empezar":p<N-1?"Seguir":"Amén",p<N-1?1:null); }
function shAdoraciones(){ const L=adoTodas(); let mes="", h=shTop("Mis adoraciones","Lo que le dijiste a Jesús y lo que te dijo")+'<div class="scroll">';
  if(!L.length) h+='<p class="hint" style="text-align:center;padding:24px 0">Todavía no escribiste nada. Cuando pases un rato con Jesús, lo que escribas queda acá.</p>';
  L.forEach(x=>{ const m=x.f.slice(0,7); if(m!==mes){ mes=m; h+='<div class="sect">'+esc(MESES[+m.slice(5)-1]+" "+m.slice(0,4))+'</div>'; } h+='<div class="card" style="margin-bottom:10px"><div class="muted" style="font-size:12px;margin-bottom:6px">'+esc(fLarga(x.f))+(x.h?' · '+esc(x.h):'')+'</div><p style="margin:0;white-space:pre-wrap">'+esc(x.t)+'</p><div style="text-align:right;margin-top:6px"><button class="lnk" data-a="adoBorrar" data-p="'+x.f+'|'+x.i+'">Borrar</button></div></div>'; });
  return h+'</div>'; }

/* el Santo Rosario (2.1, el orden que pidió Lorenzo): señal de la cruz y Credo → Yo confieso o Pésame → 5 decenas (anuncio, Padrenuestro,
   10 Avemarías, Gloria y jaculatoria) → Salve → al final, Padrenuestro, tres Avemarías y Gloria por el Papa y la Iglesia → fin.
   La fase "ini" (Padrenuestro y tres Avemarías al empezar) ya no se usa: queda solo por si llega un Rosario empezado en Fit con el orden viejo. */
const rosActo=()=>(profile&&profile.rosActo)==="pesame"?"pesame":"yo";
const PESAME="Pésame, Dios mío, y me arrepiento de todo corazón de haberte ofendido. Pésame por el infierno que merecí y por el cielo que perdí; pero mucho más me pesa porque, pecando, ofendí a un Dios tan bueno y tan grande como Tú. Antes querría haber muerto que haberte ofendido, y propongo firmemente, con tu gracia, no pecar más y evitar las ocasiones de pecado. Amén.";
function rosNuevo(set){ return {set:set||misteriosHoy(),mis:0,fase:"intro",c:0,f:hoy(),id:Date.now().toString(36)+Math.random().toString(36).slice(2,6)}; }
async function rosGuardar(r){ rosario=r; await backend.setDoc("daily_settings/rosario",r); renderSheet(); }
const rosEnCurso=()=>!!(sheet&&sheet.view==="rosario"&&rosario&&rosario.f===hoy()&&rosario.fase&&rosario.fase!=="fin"&&rosario.fase!=="intro");
/* ── el Santo Rosario, a pantalla completa: elegís los misterios que quieras, cuando quieras ── */
const ORD_M=["1.er","2.º","3.er","4.º","5.º"], ADJ={gozosos:"gozoso",luminosos:"luminoso",dolorosos:"doloroso",gloriosos:"glorioso"};
const diasMist=k=>MISTERIOS[k].d.map(w=>ROS_DIAS_N[w]).join(" y ");
function rosIntro(act){ const d=dayOf(hoy()), hk=misteriosHoy(), sel=sheet.rset||(act&&act.fase==="intro"&&MISTERIOS[act.set]?act.set:hk), n=d.rn||(d.r?1:0);
  return '<div class="ftop"><button class="iconbtn ghost g" data-a="cerrar" aria-label="Salir">'+ic("x")+'</button>'+(vozDisponible()?'<button class="iconbtn ghost g rvoz'+(rosVoz?" on":"")+'" data-a="rosVoz" aria-pressed="'+rosVoz+'" aria-label="Rosario guiado con voz" title="Rosario guiado con voz'+(esPlus()?"":" · Scaeli+")+'">'+ic("voz")+'</button>':'')+'<span style="flex:1"></span><span class="ft">'+(n?(n===1?"Hoy rezaste 1 Rosario":"Hoy rezaste "+n+" Rosarios"):"Santo Rosario")+'</span></div>'+
   '<div class="scroll fcuerpo rosin"><div class="fla">Santo Rosario</div><h2 class="fh">¿Qué misterios querés rezar?</h2><p class="fhint">Los de hoy, '+ROS_DIAS_N[new Date().getDay()]+', son los '+esc(MISTERIOS[hk].n.replace("Misterios ","").toLowerCase())+'. Podés rezar los que quieras, todas las veces que quieras.</p>'+
   '<div class="mgrid">'+Object.keys(MISTERIOS).map(k=>'<button class="mcard'+(k===sel?" on":"")+'" data-a="rosElegir" data-p="'+k+'" aria-pressed="'+(k===sel)+'"><img src="'+ilu(k)+'" alt="" loading="lazy"><span class="g"></span><span class="c"><b>'+esc(MISTERIOS[k].n.replace("Misterios ",""))+'</b><small>'+(k===hk?"Los de hoy":esc(diasMist(k)))+'</small></span>'+(k===sel?'<span class="ok">'+ic("check")+'</span>':'')+'</button>').join("")+'</div>'+
   '<ol class="mlist">'+MISTERIOS[sel].m.map(m=>'<li>'+esc(m[0])+'</li>').join("")+'</ol>'+
   intHTML()+
   (vozDisponible()?'<button class="plusrow rvozrow" data-a="rosVoz"><span class="n"><b>'+(rosVoz?"Rosario guiado con voz · activado":"Rosario guiado con voz")+'</b><small>La app reza en voz alta y pasa sola las cuentas; vos respondés. Ideal para el colectivo o para caminar.</small></span>'+(esPlus()?'<span class="ck'+(rosVoz?" on":"")+'">'+(rosVoz?ic("check"):ic("voz"))+'</span>':'<span class="plus-mini">'+ic("lock")+' Scaeli+</span>')+'</button>':'')+
   '<div class="rini"><div class="eyebrow">Cómo se reza</div><p class="hint">La señal de la cruz y el Credo; el Yo confieso o el Pésame; los cinco misterios; la Salve y, al final, un Padrenuestro, tres Avemarías y un Gloria por el Papa y la Iglesia.</p></div></div>'+
   '<div class="fpie"><span></span><button class="primary" data-a="rosEmpezar" data-p="'+sel+'">Empezar</button></div>'; }
function rosAnillo(n,hechos,actual,padre,centro,sub){ const R=104, c=130, tot=n+1, colg=n===10, H=colg?316:260, pos=k=>{ const ang=(-90+(k+1)*360/tot)*Math.PI/180; return [c+R*Math.cos(ang),c+R*Math.sin(ang)]; };
  let s='<svg class="anillo r-'+rosDis()+'" viewBox="0 0 260 '+H+'" aria-hidden="true"><circle cx="130" cy="130" r="'+R+'" class="hilo"/>';
  if(colg) s+='<path d="M130 240V262" class="hilo"/><path d="M130 266V310M117 279H143" class="cruz"/><circle cx="130" cy="236" r="7" class="cu med'+(hechos>=10?" ya":"")+'"/>';
  for(let k=0;k<n;k++){ const [x,y]=pos(k), st=k<hechos?"ya":k===actual?"on":""; s+=(st==="on"?'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="17" class="halo"/>':'')+'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(st==="on"?10:8)+'" class="cu '+st+'"/>'; }
  s+='<rect x="119" y="'+(c-R-11)+'" width="22" height="22" rx="6" class="cu p '+padre+'"/>'+(padre==="on"?'<rect x="111" y="'+(c-R-19)+'" width="38" height="38" rx="12" class="halo"/>':'');
  return s+'</svg><div class="acentro"><b>'+centro+'</b><span>'+sub+'</span></div>'; }
function shRosario(){ const act=rosario&&rosario.f===hoy()?rosario:null, r=act&&act.fase!=="fin"&&act.fase!=="intro"?act:null; if(!r) return rosIntro(act);
  const M=MISTERIOS[r.set], i=r.mis, mis=M.m[i], med=(ROS_MED[r.set]||[])[i], solo=!!(profile&&profile.rosSolo), fin=r.fase==="salve"||r.fase==="papa";
  const ini=r.fase==="credo"||r.fase==="contri"||r.fase==="ini", etiqueta=fin?"Para terminar":ini?"Para empezar":ORD_M[i]+" misterio "+(ADJ[r.set]||"");
  const vozB=vozDisponible()?'<button class="iconbtn ghost g rvoz'+(rosVoz?" on":"")+'" data-a="rosVoz" aria-pressed="'+rosVoz+'" aria-label="'+(rosVoz?"Rezar sin voz":"Rezar con voz")+'" title="'+(rosVoz?"Rezar sin voz":"Rosario guiado con voz"+(esPlus()?"":" · Scaeli+"))+'">'+ic("voz")+'</button>':'';
  const top='<div class="ftop"><button class="iconbtn ghost g" data-a="cerrar" aria-label="Salir">'+ic("x")+'</button>'+vozB+'<div class="fprog">'+[0,1,2,3,4].map(k=>'<i class="'+(k<i||fin?"ya":k===i&&!ini?"on":"")+'"></i>').join("")+'</div><span class="ft">'+(fin?"Para terminar":ini?"Para empezar":"Misterio "+(i+1)+" de 5")+'</span></div>';
  const pie=(der)=>'<div class="fpie"><button class="lnk" data-a="rosAtras">'+ic("left")+' Atrás</button>'+der+'</div>';
  const irMis='<button class="lnk solo-t" data-a="rosIrMis">Ir a los misterios</button>';
  if(r.fase==="credo"){ const lt=rosLat(); return top+'<div class="scroll fcuerpo ros2"><div class="fla">Para empezar</div><p class="rora senal'+(lt?" lat":"")+'">'+esc(oraTxt("Señal de la cruz",lt))+'</p><h2 class="fh">'+(lt?"Symbolum Apostolorum":"Credo de los Apóstoles")+'</h2><p class="rora'+(lt?" lat":"")+'">'+esc(oraTxt("Credo de los Apóstoles",lt))+'</p>'+
     '<p class="fhint">Después: el Yo confieso o el Pésame.</p><div class="solo-row">'+irMis+'<button class="lnk solo-t" data-a="rosLat">'+(lt?"En español":"En latín")+'</button></div></div>'+pie('<button class="primary" data-a="rosAv">Amén · seguir</button>'); }
  if(r.fase==="contri"){ const lt=rosLat(), pe=rosActo()==="pesame"&&!lt, nom=pe?"Pésame":"Yo confieso";
    return top+'<div class="scroll fcuerpo ros2"><div class="fla">Para empezar</div><h2 class="fh">'+(lt?"Confiteor":nom)+'</h2>'+(lt?'':'<div class="seg rseg"><button data-a="rosActo" data-p="yo" aria-pressed="'+!pe+'">Yo confieso</button><button data-a="rosActo" data-p="pesame" aria-pressed="'+pe+'">Pésame</button></div>')+
     '<p class="rora'+(lt?" lat":"")+'">'+esc(pe?PESAME:oraTxt("Yo confieso",lt))+'</p><p class="fhint">Después: los cinco misterios.</p><div class="solo-row">'+irMis+'<button class="lnk solo-t" data-a="rosLat">'+(lt?"En español":"En latín")+'</button></div></div>'+pie('<button class="primary" data-a="rosAv">Amén · seguir</button>'); }
  if(r.fase==="anuncio") return top+'<div class="scroll fcuerpo ros2"><div class="rmis"><img src="'+ilu(r.set)+'" alt=""><span class="g"></span><div class="tx"><div class="fla">'+esc(etiqueta)+'</div><h2 class="fh">'+esc(mis[0])+'</h2></div></div>'+
     (med?'<p class="rmed">«'+esc(med[0].replace(/^«|»$/g,""))+'»</p><p class="rcita">'+esc(med[1])+'</p><p class="rfruto"><span>Fruto</span>'+esc(med[2])+'</p>':'<p class="rcita">'+esc(mis[1])+'</p>')+'<p class="fhint">Contemplá la escena un momento, en silencio, antes de empezar.</p></div>'+
     pie('<button class="primary" data-a="rosAv">Comenzar la decena</button>');
  if(r.fase==="salve") return top+'<div class="scroll fcuerpo ros2"><div class="fla">Para terminar</div><h2 class="fh">'+(rosLat()?"Salve, Regina":"Dios te salve, Reina y Madre")+'</h2><p class="rora'+(rosLat()?" lat":"")+'">'+esc(oraTxt("Salve",rosLat()))+'</p></div>'+pie('<button class="primary" data-a="rosAv">Amén</button>');
  let ora, anillo;
  if(r.fase==="papa"||r.fase==="ini"){ const c=r.c; ora=c===0?"Padrenuestro":c<=3?"Avemaría":"Gloria"; anillo=rosAnillo(3,c===0?0:Math.min(3,c-1+(c>3?1:0)),c>=1&&c<=3?c-1:-1,c===0?"on":"ya",c>=1&&c<=3?String(c):ora==="Padrenuestro"?ic("cross"):ic("gloria"),c>=1&&c<=3?(r.fase==="ini"?"de 3 · por la "+["fe","esperanza","caridad"][c-1]:"de 3 · Avemaría"):ora); }
  else { ora=r.fase==="padre"?"Padrenuestro":r.fase==="ave"?"Avemaría":"Gloria";
    anillo=rosAnillo(10,r.fase==="ave"?r.c-1:r.fase==="gloria"?10:0,r.fase==="ave"?r.c-1:-1,r.fase==="padre"?"on":"ya",r.fase==="ave"?String(r.c):r.fase==="padre"?ic("cross"):ic("gloria"),r.fase==="ave"?"de 10 · Avemaría":ora); }
  const LBL={Padrenuestro:"Pater noster",Avemaría:"Ave Maria",Gloria:"Gloria Patri"}; if(rosLat()) anillo=anillo.replace(">"+ora+"<",">"+LBL[ora]+"<").replace("· Avemaría","· Ave Maria");
  const lt=rosLat(), texto=solo?'':'<p class="rora'+(lt?" lat":"")+'">'+esc(oraTxt(ora,lt))+'</p>'+(ora==="Gloria"&&r.fase==="gloria"?'<p class="rora jac'+(lt?" lat":"")+'">'+esc(lt?oraTxt("Oración de Fátima",1):ROS_FATIMA)+'</p>':'');
  return top+'<div class="scroll fcuerpo ros2"><div class="rcab">'+(r.fase==="papa"?'Por el Papa y la Iglesia':r.fase==="ini"?'Por la fe, la esperanza y la caridad':esc(mis[0]))+'</div>'+
    '<button class="rtap'+(solo?" solo":"")+(r.fase==="papa"||r.fase==="ini"?"":" colg")+'" data-a="rosAv" aria-label="Pasar la cuenta">'+anillo+'</button><p class="rhint">Tocá el rosario para pasar la cuenta</p>'+texto+
    '<div class="solo-row"><button class="lnk solo-t" data-a="rosSolo">'+(solo?"Mostrar las oraciones":"Solo el contador")+'</button>'+(solo?'':'<button class="lnk solo-t" data-a="rosLat">'+(lt?"En español":"En latín")+'</button>')+(r.fase==="ini"?irMis:'')+'</div></div>'+
    pie('<button class="lnk" data-a="rosSalir">Seguir después</button>'); }
async function rosAvanzar(){ let r={...(rosario||rosNuevo())}; if(r.f!==hoy()) r=rosNuevo(r.set);
  if(r.fase==="intro") r.fase="credo";
  else if(r.fase==="credo"){ r.fase="contri"; r.c=0; }
  else if(r.fase==="contri"){ r.fase="anuncio"; r.mis=0; r.c=0; }
  else if(r.fase==="ini"){ if(r.c<4) r.c++; else { r.fase="anuncio"; r.mis=0; r.c=0; } }
  else if(r.fase==="anuncio"){ r.fase="padre"; r.c=0; }
  else if(r.fase==="padre"){ r.fase="ave"; r.c=1; }
  else if(r.fase==="ave"){ if(r.c<10) r.c++; else r.fase="gloria"; }
  else if(r.fase==="gloria"){ if(r.mis<4){ r.mis++; r.fase="anuncio"; r.c=0; } else { r.fase="salve"; } }
  else if(r.fase==="salve"){ r.fase="papa"; r.c=0; }
  else if(r.fase==="papa"){ if(r.c<4) r.c++; else { r.fase="fin"; const dd=dayOf(hoy()), ya=r.id&&(dd.rids||[]).includes(r.id);
      if(ya) toast("Este Rosario ya estaba contado"); else { const n=(dd.rn||(dd.r?1:0))+1; await setDay(hoy(),{r:1,rn:n,src:"daily",...(r.id?{rids:[...(dd.rids||[]),r.id].slice(-10)}:{}),t:Date.now()}); toast(n>1?"Rezaste "+n+" Rosarios hoy":"Rezaste el Santo Rosario",()=>desmarcar("r")); } } }
  await rosGuardar(r); if(r.fase==="fin") closeSheet(); }
async function rosAtras(){ let r={...rosario}; if(r.fase==="papa"){ if(r.c>0) r.c--; else r.fase="salve"; } else if(r.fase==="salve"){ r.fase="gloria"; r.mis=4; } else if(r.fase==="ave"){ if(r.c>1) r.c--; else r.fase="padre"; } else if(r.fase==="gloria"){ r.fase="ave"; r.c=10; } else if(r.fase==="padre"){ r.fase="anuncio"; } else if(r.fase==="anuncio"&&r.mis>0){ r.mis--; r.fase="gloria"; } else if(r.fase==="anuncio"){ r.fase="contri"; } else if(r.fase==="contri"){ r.fase="credo"; } else if(r.fase==="ini"){ if(r.c>0) r.c--; else r.fase="credo"; } else if(r.fase==="credo"){ r.fase="intro"; sheet.rset=r.set; } await rosGuardar(r); }

/* la Liturgia de las Horas */
/* 2.3: al entrar, qué es y para qué sirve (Lorenzo: «explicar cuando entrás a liturgia de las horas qué es y para qué sirve») */
const LH_PARA={oficio:"Lecturas largas de la Biblia y de los santos, para meditar con calma. Se puede rezar a cualquier hora.",
  laudes:"Alabar a Dios al empezar el día y ofrecerle todo lo que viene. Es una de las dos Horas principales.",
  tercia:"Una pausa corta a media mañana para volver a Dios en medio del estudio o el trabajo. Recuerda la venida del Espíritu Santo en Pentecostés.",
  sexta:"Una pausa corta al mediodía, en el centro de la jornada. Recuerda la cruz de Jesús.",
  nona:"Una pausa corta a media tarde, a la hora en que Jesús entregó su vida en la cruz.",
  visperas:"Agradecer el día que termina, al atardecer. Es la otra Hora principal, junto con Laudes.",
  completas:"La última oración antes de dormir: un breve examen, pedir perdón y ponerse en las manos de Dios."};
const lhQue=abierto=>'<details class="card pad lhque"'+(abierto?' open':'')+'><summary><span class="eyebrow">¿Qué es?</span><b>La oración de toda la Iglesia</b><span class="muted">'+ic("down")+'</span></summary>'+
  '<p>La <b>Liturgia de las Horas</b> es la oración oficial de la Iglesia. La rezan el Papa, los sacerdotes, las consagradas y muchos laicos, en todo el mundo, a las mismas horas del día. Está hecha sobre todo de <b>salmos</b>, la oración que rezaba Jesús, con un himno, una lectura breve de la Biblia y peticiones.</p>'+
  '<p><b>¿Para qué sirve?</b> Para que todo el día sea de Dios, no solo un rato suelto: la mañana, el mediodía, la tarde y la noche. Cuando la rezás te unís a la oración de Cristo y de toda la Iglesia: nunca rezás solo.</p>'+
  '<p><b>¿Por dónde empiezo?</b> Las principales son <b>Laudes</b> (a la mañana) y <b>Vísperas</b> (a la tarde). Tercia, Sexta y Nona son pausas cortas durante el día, y <b>Completas</b>, antes de dormir. Podés empezar por una sola.</p></details>';
function shHoras(){ const f=lhFecha(), mad=f!==hoy(), d=dayOf(f), h=d.h||{}; const sug=horaLHahora();
  return shTop("Liturgia de las Horas",cap(fLarga(f)))+'<div class="scroll"><div class="sbanner"><img src="'+ilu("horas")+'" alt=""><span class="g"></span></div>'+
   (mad?'<div class="card pad lhmad"><b>Es de madrugada</b><p class="hint" style="margin:4px 0 0">Hasta las '+LH_MADRUGADA+' de la mañana seguís en las Horas del '+esc(fLarga(f))+': Completas se rezan antes de dormir, aunque ya sea pasada la medianoche.</p></div>':'')+lhQue(!Object.keys(h).length)+'<div class="list">'+LH_HORAS.map(x=>'<button class="food" data-a="horaLH" data-p="'+x[0]+'"><div><b>'+esc(x[1])+(h[x[0]]?' <span class="ck on mini-ck">'+ic("check")+'</span>':'')+'</b><br><small>'+esc(x[2])+(x[0]===sug?' · ahora':'')+'</small></div>'+ic("right")+'</button>'+(h[x[0]]&&!mad?'<div class="deslinea">'+desLink("h:"+x[0],"Marcar "+esc(x[1])+" como no rezada")+'</div>':'')).join("")+'</div><p class="hint" style="margin-top:12px">Cada Hora se abre en liturgiadelashoras.github.io, en tu navegador. Después la marcás acá como rezada.</p></div><button class="primary ink" data-a="cerrar">Volver</button>'; }
const lhConLeyenda=h=>(h.includes('est c2')?'<div class="lhcoros"><span><i></i>Coro 1</span><span><i class="c2"></i>Coro 2, con sangría</span></div>':'')+h;
/* 2.1: los textos de la Liturgia de las Horas tienen derechos, así que Daily ya no los copia ni los muestra adentro:
   cada Hora se abre en el sitio liturgiadelashoras.github.io (en el navegador) y acá se marca como rezada. */
function shHoraLH(){ const h=sheet.p, x=LH_HORAS.find(y=>y[0]===h)||[h,h,""], nom=x[1], f=lhFecha(), mad=f!==hoy();
  return shTop(esc(nom),"Liturgia de las Horas")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("horas")+'" alt=""><span class="g"></span></div>'+
   lhQue(false)+'<div class="card pad lhlink"><div class="eyebrow">'+esc(x[2]||"Liturgia de las Horas")+'</div><h3 style="margin:6px 0 4px">'+esc(nom)+(mad?' del '+esc(fLarga(f)):' de hoy')+'</h3>'+(LH_PARA[h]?'<p style="margin:0 0 10px">'+esc(LH_PARA[h])+'</p>':'')+'<p class="hint" style="margin:0 0 14px">La Liturgia de las Horas se reza con los textos oficiales de la Iglesia. Se abren en el sitio <b>liturgiadelashoras.github.io</b>, en tu navegador. Cuando termines, volvé y marcala como rezada.</p>'+
   '<a class="primary lhabrir" href="'+esc(lhURL(new Date(f+"T12:00:00"),h))+'" target="_blank" rel="noopener">'+ic("right")+' Abrir '+esc(nom)+'</a>'+
   (lhDonde.f===f&&lhDonde.tipo==="opcion"?'<p class="hint" style="margin:12px 0 0">Hoy hay más de una celebración: se abre la de la Argentina. <a href="'+esc(lhDonde.dia)+'" target="_blank" rel="noopener">Ver las otras</a></p>'
    :lhDonde.f===f&&lhDonde.tipo==="dia"?'<p class="hint" style="margin:12px 0 0">Hoy el sitio te deja elegir la celebración: tocá la que corresponda y después «'+esc(nom)+'».</p>'
    :lhDonde.f===f&&lhDonde.tipo==="sitio"?'<p class="hint" style="margin:12px 0 0">El sitio todavía no publicó las Horas de hoy: se abre su portada, con el calendario.</p>':'')+'</div>'+intHTML()+'</div>'+
   '<div class="grid2"><button class="ghost g" data-a="horas">'+ic("left")+' Horas</button>'+(((dayOf(f).h||{})[h])?(mad?'<button class="ghost g" disabled>'+ic("check")+' Ya rezada</button>':'<button class="ghost g" data-a="desmarcar" data-p="h:'+h+'">'+ic("x")+' Ya rezada · sacar</button>'):'<button class="primary" data-a="lhOk" data-p="'+h+'" style="height:40px;font-size:14px">Amén</button>')+'</div>'; }

/* las oraciones de siempre */
function shOraciones(){ const L=TODAS_ORA(), lat=!!sheet.lat; return shTop("Oraciones","Las de siempre")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("oraciones")+'" alt=""><span class="g"></span></div>'+
  '<div class="seg lat-seg"><button aria-pressed="'+!lat+'" data-a="oraLat" data-p="0">Español</button><button aria-pressed="'+lat+'" data-a="oraLat" data-p="1">Latín</button></div>'+
  oraLista(L,lat)+'</div><button class="primary ink" data-a="cerrar">Volver</button>'; }
/* 2.3.1: las oraciones en orden alfabético (según el idioma que se ve) y las favoritas fijadas arriba (estrella; profile.oraFav, por nombre) */
const oraFavs=()=>Array.isArray(profile&&profile.oraFav)?profile.oraFav:[];
function oraLista(L,lat){ const fav=oraFavs(), nom=o=>lat&&o.la?o.la:o.n;
  const I=L.map((o,i)=>i).sort((a,b)=>sinTilde(nom(L[a])).localeCompare(sinTilde(nom(L[b])),"es"));
  const fila=i=>{ const o=L[i], f=fav.includes(o.n); return '<div class="orow"><button class="food" data-a="oracion" data-p="'+i+'"><div><b>'+esc(nom(o))+'</b>'+(o.la&&sinTilde(o.la)!==sinTilde(o.n)?'<br><small>'+esc(lat?o.n:o.la)+'</small>':'<br><small>'+esc(ORA_SUB[o.n]||(o.la?"Igual en latín":"Oración"))+'</small>')+'</div>'+ic("right")+'</button>'+
    '<button class="ofav'+(f?' on':'')+'" data-a="oraFav" data-p="'+i+'" aria-pressed="'+f+'" aria-label="'+(f?"Quitar de favoritas":"Fijar como favorita")+'">'+ESTRELLA+'</button></div>'; };
  const F=I.filter(i=>fav.includes(L[i].n)), R=I.filter(i=>!fav.includes(L[i].n));
  return (F.length?'<div class="eyebrow">Favoritas</div><div class="list">'+F.map(fila).join("")+'</div><div class="eyebrow">Todas</div>':'')+'<div class="list">'+R.map(fila).join("")+'</div>'; }
const ESTRELLA='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7z"/></svg>';
function shOracion(){ const o=TODAS_ORA()[+sheet.p], lat=!!sheet.lat&&!!(o.lat&&o.lat.length), tx=(lat?o.lat:o.es).join("\n"); const igual=o.la&&sinTilde(o.la)===sinTilde(o.n); return shTop(esc(lat&&o.la?o.la:o.n),o.la&&!igual?esc(lat?o.n:o.la):"")+'<div class="scroll">'+
  (o.lat&&o.lat.length?'<div class="seg lat-seg"><button aria-pressed="'+!lat+'" data-a="oraLat" data-p="0">Español</button><button aria-pressed="'+lat+'" data-a="oraLat" data-p="1">Latín</button></div>':'')+
  '<div class="pray"><p class="q'+(tx.length>500?' sm':'')+(lat?' lat':'')+'">'+esc(tx)+'</p></div></div><div class="grid2"><button class="ghost g" data-a="oraciones">'+ic("left")+' Todas</button><button class="primary" data-a="cerrar" style="height:40px;font-size:14px">Amén</button></div>'; }

/* las novenas */
/* el último día de la novena en un año: fijo (u, MM-DD) o contado desde Pascua o desde el primer domingo de Adviento (movil) */
function novUlt(n,y){ if(!n.movil) return parse(y+"-"+n.u); const [desde,k]=n.movil;
  if(desde==="pascua") return masDias(pascua(y),k);
  const nav=new Date(y,11,25), adv=masDias(masDias(nav,-(nav.getDay()===0?7:nav.getDay())),-21); return masDias(adv,k); }
function novDias(n){ const d=n.d||9, y=new Date().getFullYear(), h=parse(hoy()); let ult=novUlt(n,y); if(ult<h) ult=novUlt(n,y+1);
  const ini=masDias(ult,-(d-1)); const dia=Math.floor((h-ini)/864e5)+1; return {ini:iso(ini),ult:iso(ult),fin:iso(ult),d,dia,falta:Math.round((ini-h)/864e5)}; }
function novRango(D){ const a=parse(D.ini), b=parse(D.ult); return "Se reza del "+a.getDate()+(a.getMonth()!==b.getMonth()?" de "+MESES[a.getMonth()]:"")+" al "+b.getDate()+" de "+MESES[b.getMonth()]; }
/* el texto de cada novena (novenas/<id>.json): el de Catholic.net, separado por días */
const NOVTXT={};
function novChip(){ setTimeout(()=>{ const c=document.querySelector("#sheet .novdias .on"); if(c) c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-40; },80); }
function novTexto(id){ if(NOVTXT[id]) return Promise.resolve(NOVTXT[id]); return fetch("novenas/"+id+".json").then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(j=>(NOVTXT[id]=j)); }
function novParrafos(t,tit){ return String(t||"").split(/\n{2,}/).map((p,k)=>{ const s=p.trim(); if(!s) return ""; if(tit&&k===0&&s.length<90&&!/\n/.test(s)) return '<h4 class="nh">'+esc(s.replace(/:$/,""))+'</h4>';
  const corto=s.length<70&&!/\n/.test(s), mayus=corto&&s===s.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]{3}/.test(s), titulo=corto&&(mayus||/:$/.test(s)||/^(d[ií]a|oraci[oó]n|acto|gozos|invocaci[oó]n|preces|antífona|reflexi[oó]n|compromiso)\b/i.test(s));
  if(titulo) return '<h4 class="nh">'+esc(s.replace(/:$/,""))+'</h4>';
  if(/^(V\.|R\.|V\/|R\/|℣|℟)/.test(s)) return '<p class="vr">'+esc(s)+'</p>';
  return '<p>'+esc(s)+'</p>'; }).join(""); }
const ordenSanto=t=>sinTilde(t).replace(/^(san|santa|santo|santos|beato|beata|nuestra senora de(l| la| los)?|la|los|el|maria)\s+/,"");
function shNovenas(){ const mes=hoy().slice(0,7), todas=sheet.todas!==false, q=sinTilde(sheet.q||"").trim(); const T=NOVENAS.map(n=>({...n,...novEstado(n)}));
  const enCurso=T.filter(novEn); let L=todas?T.filter(n=>!novEn(n)).sort((a,b)=>ordenSanto(a.n).localeCompare(ordenSanto(b.n),"es")):T.filter(n=>!novEn(n)&&(n.fin.slice(0,7)===mes||n.ini.slice(0,7)===mes)).sort((a,b)=>a.fin.localeCompare(b.fin));
  if(q) L=T.filter(n=>!novEn(n)&&(sinTilde(n.n).includes(q)||sinTilde(n.t).includes(q))).sort((a,b)=>ordenSanto(a.n).localeCompare(ordenSanto(b.n),"es"));
  const fila=n=>{ const en=novEn(n), h=n.hechos.length;
    return '<button class="food" data-a="novena" data-p="'+n.id+'"><div><b>'+esc(n.n)+'</b><br><small>'+(en?(n.libre?'La empezaste vos · día '+n.dia+' de '+n.d:'En curso · día '+n.dia+' de '+n.d)+(h?' · '+h+' rezados':''):n.falta>0&&n.falta<=60?'Empieza en '+n.falta+' días ('+esc(fLarga(n.ini).replace(/^\w+ /,''))+')':esc(novRango(n)))+'</small></div>'+(en?'<span class="pill on">'+ic("candle")+' Ahora</span>':ic("right"))+'</button>'; };
  return shTop("Novenas",NOVENAS.length+" novenas para empezar el día que quieras")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("novenas")+'" alt=""><span class="g"></span></div>'+
   '<input type="search" id="novQ" placeholder="Buscar un santo o una advocación…" value="'+esc(sheet.q||"")+'" style="height:46px;margin-bottom:10px">'+
   (q?'':'<div class="seg" style="margin-bottom:10px"><button data-a="novTodas" data-p="1" aria-pressed="'+todas+'">Todas</button><button data-a="novTodas" data-p="0" aria-pressed="'+!todas+'">Las de '+MESES[new Date().getMonth()]+'</button></div>')+
   (enCurso.length&&!q?'<div class="sect">En curso</div><div class="list">'+enCurso.map(fila).join("")+'</div>':'')+
   (L.length?'<div class="sect">'+(q?"Resultados":todas?"Elegí una":"Por fecha, este mes")+'</div><div class="list">'+L.map(fila).join("")+'</div>':(q?'<p class="empty">No hay una novena con ese nombre. Probá con otra palabra.</p>':enCurso.length?'':'<p class="empty">Este mes no hay novenas por fecha. Tocá «Todas» y empezá la que quieras.</p>'))+
   '<a class="ghost g novmas" href="'+NOV_MAS+'" target="_blank" rel="noopener">'+ic("book")+' Más novenas en Catholic.net</a><p class="hint" style="text-align:center;margin-top:6px">Se abre en tu navegador.</p>'+
   '</div><button class="primary ink" data-a="cerrar">Volver</button>'; }
function shNovena(){ const n=NOVENAS.find(x=>x.id===sheet.p); if(!n) return shTop("Novena")+'<p class="hint">Esta novena ya no está en la app.</p><button class="primary ink" data-a="novenas">Novenas</button>';
  const D=novEstado(n), hechos=D.hechos, en=novEn(D), T=NOVTXT[n.id];
  if(!T){ novTexto(n.id).then(()=>{ if(sheet&&sheet.view==="novena"){ renderSheet(); novChip(); } }).catch(()=>{ if(sheet){ sheet.err=1; renderSheet(); } }); }
  const ver=sheet.vd||(en?D.dia:1), nd=T?T.dias.length:0;
  const cuerpo=!T?'<p class="hint">'+(sheet.err?'No se pudo abrir el texto. Revisá la conexión.':'Abriendo…')+'</p>':
   (nd?(T.intro?'<details class="novtodos"'+(sheet.cerrarTodos?'':' open')+'><summary>Para todos los días</summary><div class="novtx">'+novParrafos(T.intro)+'</div></details>':'')+'<div class="novtx">'+novParrafos(T.dias[Math.min(nd,ver)-1],1)+'</div>'
     :'<div class="novtx">'+novParrafos(T.intro)+'</div>');
  const fuente='<p class="novsrc">Texto propio de Scaeli · lecturas de la Biblia Platense (Mons. Juan Straubinger)</p>';
  const chips=nd>1?'<div class="chips novdias">'+T.dias.map((x,k)=>'<button data-a="novVer" data-p="'+(k+1)+'"'+(k+1===ver?' class="on"':'')+'>'+(hechos.includes(k+1)?ic("check"):'')+'Día '+(k+1)+'</button>').join("")+'</div>':'';
  const desNov=hechos.includes(ver)?'<p class="hint" style="margin:4px 0 8px">Día '+ver+' rezado · <button class="lnk des" data-a="novDes" data-p="'+n.id+'|'+ver+'">'+ic("x")+' Desmarcar</button></p>':'';
  const aviso=(en?'<div class="la">'+(D.libre?'La empezaste vos':'En curso')+' · hoy es el día '+D.dia+' de '+D.d+(ver!==D.dia?' · estás viendo el día '+ver:'')+'</div>'
    :'<p class="hint">'+(hechos.length>=D.d&&!D.libre&&D.falta>300?'Ya la rezaste completa. ':'')+esc(novRango(D))+(D.falta>0&&D.falta<=60?': faltan '+D.falta+' días y te la recordamos en Hoy.':'.')+' También podés empezarla hoy y rezarla '+(D.d===30?'treinta':D.d===10?'diez':'nueve')+' días seguidos.</p>')+desNov;
  return shTop(esc(n.n),esc(n.t))+'<div class="scroll">'+aviso+chips+cuerpo+intHTML()+'<div class="beads" style="margin:16px 0 6px">'+Array.from({length:D.d},(x,k)=>'<i class="'+(hechos.includes(k+1)?"on":"")+'"></i>').join("")+'</div>'+fuente+'</div>'+
   '<div class="grid2"><button class="ghost g" data-a="novenas">'+ic("left")+' Novenas</button>'+(en?(D.hoyYa?'<button class="ghost g" data-a="cerrar">Hoy ya rezada</button>':'<button class="primary" data-a="novOk" data-p="'+n.id+'|'+D.dia+'" style="height:40px;font-size:14px">Amén · día '+D.dia+'</button>'):'<button class="primary" data-a="novEmpezar" data-p="'+n.id+'" style="height:40px;font-size:14px">Empezar hoy</button>')+'</div>'; }

/* el examen de conciencia: cinco pasos */
const VICIOS=["Impaciencia","Vanidad","Mentira","Crítica","Desobediencia","Egoísmo"];
function shExamen(){ const ex=sheet.ex||{p:0,no:[],prop:"",gracias:""}; sheet.ex=ex; const P=PASOS_EXAMEN[ex.p];
  let c='<div class="fla">'+(ex.p+1)+' · '+esc(P[0])+'</div><p class="fhint">'+esc(P[1])+'</p>';
  if(ex.p===0) c+=(dayOf(hoy()).x?'<p class="fhint">'+desLink("x","Hoy ya está marcado como hecho · sacar la marca")+'</p>':'')+'<p class="fq">'+esc(EX9_LUZ)+'</p><label class="f">Hoy le doy gracias por…<input type="text" data-ex="gracias" value="'+esc(ex.gracias)+'" placeholder="Una cosa concreta"></label>';
  else if(ex.p===1) c+='<p class="fq">Ven, Espíritu Santo, llená mi corazón y encendé en él el fuego de tu amor.</p><p class="fhint">Mirá el día como lo ve Dios: sin excusas y sin angustia.</p>';
  else if(ex.p===2) c+='<p class="fq">¿Dónde estuvo Dios hoy?\n¿Dónde lo esquivé?</p><p class="fhint">Repasá el día con calma: la mañana, la tarde, la noche. Las personas con las que estuviste.</p>';
  else if(ex.p===3) c+='<p class="fq">¿Dónde le dije que no?</p><div class="sect">Los siete pecados capitales</div><div class="hq cap">'+CAPITALES.map(v=>{ const on=ex.no.includes(v.n); return '<button data-a="exNo" data-p="'+v.n+'" class="'+(on?"on":"")+'"><span class="cb">'+(on?ic("check"):"")+'</span><span><b>'+esc(v.n)+'</b> · '+esc(v.q[0].replace(/^¿|\?$/g,""))+'<small>'+esc(v.s)+'</small></span></button>'; }).join("")+'</div>'+
    '<div class="sect">Otras cosas</div><div class="chips">'+VICIOS.filter(v=>!CAPITALES.some(c=>c.n===v)).map(v=>'<button data-a="exNo" data-p="'+v+'" class="'+(ex.no.includes(v)?"on":"")+'">'+v+'</button>').join("")+'</div><p class="fq sm">'+esc(oraTxt("Acto de contrición"))+'</p>';
  else c+='<label class="f">Mañana, una sola cosa<input type="text" data-ex="prop" value="'+esc(ex.prop)+'" placeholder="Levantarme a la primera alarma"></label><p class="fq">'+esc(EX9_GRACIAS)+'</p>';
  return fullTop(ex.p,PASOS_EXAMEN.length,"Examen del día")+'<div class="scroll fcuerpo">'+c+(ex.p===0?'<button class="lnk" data-a="exConf">Prepararme para confesarme</button>':'')+'</div>'+
   fullPie(ex.p>0?'data-a="exPaso" data-p="-1"':null,ex.p<4?"exPaso":"exOk",ex.p<4?"Seguir":"Amén",ex.p<4?1:null); }

/* el examen para confesarse: pantalla completa, mandamiento por mandamiento; al final, la hoja para llevar.
   La hoja queda solo en este teléfono (no se sube a la cuenta) y se borra con un toque. */
const HOJA_K="daily_hoja";
function hojaLeer(){ let h; try{ h=JSON.parse(localStorage.getItem(HOJA_K)||"null")||{m:{},n:{},u:""}; }catch(e){ h={m:{},n:{},u:""}; }
  /* las hojas de antes se guardaban por número de mandamiento: pasan a guardarse por nombre */
  for(const g of ["m","n"]) for(const k of Object.keys(h[g]||{})) if(/^\d+$/.test(k)&&CONFESION[+k]){ h[g][CONFESION[+k].n]=h[g][k]; delete h[g][k]; }
  return h; }
const exLista=()=>{ const ni=sheet&&sheet.ninos, modo=(sheet&&sheet.modo)||"vida", M=ni?CONFESION_N:CONFESION, C=ni?CAPITALES_N:CAPITALES, V=ni?CONFESION_N:VIDA; return modo==="man"?M:modo==="cap"?C:V; };
function hojaGuardar(h){ try{ localStorage.setItem(HOJA_K,JSON.stringify(h)); }catch(e){} }
/* 2.12 (lo que reportaron: «no se guardan»): la hoja guarda también por dónde hiciste el examen (Mi vida, Mandamientos, Capitales;
   chicos o grandes) y al final junta todo lo marcado, por cualquiera de los caminos. Antes, al volver a entrar se abría «Mi vida»
   y lo marcado por Mandamientos no aparecía en la hoja. */
function hojaItems(h,ni){ const act=exLista(), todas=ni?[CONFESION_N,CAPITALES_N]:[VIDA,CONFESION,CAPITALES], vistos=new Set(), out=[];
  for(const L of [act,...todas.filter(L=>L!==act)]) for(const c of L){ if(vistos.has(c.n)) continue; vistos.add(c.n);
    const m=(h.m[c.n]||[]).map(i=>c.q[i]).filter(Boolean), n=String(h.n[c.n]||"").trim(); if(m.length||n) out.push({c,m,n}); }
  return out; }
const hojaCuenta=h=>Object.values(h.m||{}).reduce((s,a)=>s+((a&&a.length)||0),0)+Object.values(h.n||{}).filter(t=>String(t||"").trim()).length;
/* para el PDF: lo mismo que se ve en «Tu hoja», en bloques de texto */
function hojaBloques(h){ const B=[], items=hojaItems(h,!!(sheet&&sheet.ninos));
  if(h.u) B.push({t:"Mi última confesión: hace "+h.u+"."});
  if(items.length){ B.push({t:CONF_CIERRE.nota,chico:1}); items.forEach(x=>{ B.push({h:x.c.n}); x.m.forEach(q=>B.push({t:"· "+q.replace(/^¿|\?$/g,"")})); if(x.n) B.push({t:x.n,it:1}); }); }
  else B.push({t:"No marcaste nada."});
  B.push({h:"Cómo es la confesión"},{t:"Saludá al sacerdote y hacé la señal de la cruz. Decí cuánto hace de tu última confesión y tus pecados, con claridad. Escuchá el consejo y la penitencia. Rezá el acto de contrición y recibí la absolución."});
  B.push({h:"Acto de contrición"},{t:oraTxt("Acto de contrición")},{h:"Para terminar"},{t:CONF_CIERRE.oracion},{t:CONF_CIERRE.recorda,chico:1});
  return B; }
/* 2.13: el logo de Scaeli para el PDF (el ícono de la app, en 96 × 96, como puntos RGB) */
async function logoRGB(){ try{ const im=await new Promise((ok,mal)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=mal; i.src="icons/icon-192.png"; });
  const c=document.createElement("canvas"); c.width=96; c.height=96; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,96,96); x.drawImage(im,0,0,96,96);
  const d=x.getImageData(0,0,96,96).data, rgb=new Uint8Array(96*96*3); for(let i=0,j=0;i<d.length;i+=4){ rgb[j++]=d[i]; rgb[j++]=d[i+1]; rgb[j++]=d[i+2]; } return {w:96,h:96,rgb}; }catch(e){ return null; } }
/* 2.12: el historial de confesiones sale de los días marcados con «Hoy me confesé» (se guardan en tu cuenta, como el resto del día) */
const confFechas=()=>Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&days[k]&&days[k].cj).sort();
function confHace(){ const F=confFechas(), f=F[F.length-1]; if(!f) return ""; const n=Math.round((new Date(hoy()+"T12:00:00")-new Date(f+"T12:00:00"))/864e5);
  return n<=0?"":n===1?"un día":n<14?n+" días":n<60?Math.round(n/7)+" semanas":n<730?Math.round(n/30.4)+" meses":Math.round(n/365)+" años"; }
function confHistHTML(){ const F=confFechas(); if(!F.length) return '<p class="hint" style="text-align:center;margin:6px 0 0">Cuando marques «Hoy me confesé», acá vas a ver tus confesiones.</p>';
  const u=F[F.length-1], hace=confHace(), anio=F.filter(f=>f.slice(0,4)===hoy().slice(0,4)).length;
  return '<div class="card pad confhist"><div class="eyebrow">Tus confesiones</div><p style="margin:6px 0 4px"><b>La última: '+(u===hoy()?"hoy":"hace "+esc(hace))+'</b> <small class="muted">· '+esc(fLarga(u))+'</small></p>'+
   '<p class="hint" style="margin:0">'+(anio===1?"Una vez este año":anio+" veces este año")+(F.length>anio?" · "+F.length+" en total":"")+'</p>'+
   (F.length>1?'<details><summary class="muted">Ver todas</summary><p class="texto chico">'+F.slice().reverse().slice(0,40).map(f=>esc(cap(fLarga(f)))).join("<br>")+'</p></details>':'')+'</div>'; }
function hojaVacia(h){ return !Object.values(h.m||{}).some(a=>a&&a.length)&&!Object.values(h.n||{}).some(t=>String(t||"").trim()); }
function shExConf(){ const L=exLista(), h=sheet.h, p=sheet.p, N=L.length+2, modo=sheet.modo||"vida";
  if(p===0) return fullTop(0,N,"Para confesarme")+'<div class="scroll fcuerpo"><div class="fcen"><div class="fla">Antes de empezar</div><h2 class="fh">Examen de conciencia</h2><p class="fq">Ven, Espíritu Santo.\nMostrame mi vida como Vos la ves, con verdad y con misericordia.</p><p class="fhint">No se trata de buscar errores por buscar ni de sentir culpa por todo: es mirar tu vida delante de Dios con sinceridad. Tocá las preguntas que te tocan y escribí con tus palabras lo que quieras recordar. Al final te queda una hoja para llevar a la confesión.</p><p class="fhint chico">'+ic("lock")+' La hoja queda solo en este teléfono: no se guarda en tu cuenta ni la ve nadie. La podés borrar cuando quieras.</p>'+
   '<div class="seg" style="margin-top:6px"><button data-a="confNinosF" data-p="0" aria-pressed="'+!sheet.ninos+'">Jóvenes y adultos</button><button data-a="confNinosF" data-p="1" aria-pressed="'+!!sheet.ninos+'">Chicos</button></div>'+
   '<div class="sect" style="margin-top:6px">Examen por</div><div class="seg"><button data-a="confModo" data-p="vida" aria-pressed="'+(modo==="vida")+'">Mi vida</button><button data-a="confModo" data-p="man" aria-pressed="'+(modo==="man")+'">Mandamientos</button><button data-a="confModo" data-p="cap" aria-pressed="'+(modo==="cap")+'">Capitales</button></div>'+
   '<label class="f" style="margin-top:8px">Mi última confesión fue hace…<input type="text" id="hojaU" value="'+esc(h.u||"")+'" placeholder="Por ejemplo: dos meses"></label>'+
   (hojaCuenta(h)?'<div class="hojaya"><span>'+ic("check")+' Tenés una hoja empezada: '+(hojaCuenta(h)===1?"una cosa anotada":hojaCuenta(h)+" cosas anotadas")+'.</span><button class="lnk" data-a="hojaVer">Ver mi hoja</button></div>':'')+'</div></div>'+fullPie(null,"hojaPaso",hojaCuenta(h)?"Seguir el examen":"Empezar",1);
  if(p<=L.length){ const c=L[p-1], k=c.n, m=h.m[k]||[];
    return fullTop(p,N,c.n)+'<div class="scroll fcuerpo"><div class="fla">'+esc(c.n)+'</div><h2 class="fh">'+esc(c.s)+'</h2>'+(c.d?'<p class="fhint">'+esc(c.d)+'</p>':'')+'<div class="hq">'+c.q.map((q,i)=>'<button data-a="hojaQ" data-p="'+i+'" class="'+(m.includes(i)?"on":"")+'"><span class="cb">'+(m.includes(i)?ic("check"):"")+'</span><span>'+esc(q)+'</span></button>').join("")+'</div>'+
     '<label class="f">Con mis palabras<textarea class="fta chico" id="hojaN" placeholder="Lo que quiero decir en la confesión">'+esc(h.n[k]||"")+'</textarea></label></div>'+fullPie('data-a="hojaPaso" data-p="-1"',"hojaPaso","Seguir",1); }
  const items=hojaItems(h,!!sheet.ninos);
  return fullTop(N-1,N,"Tu hoja")+'<div class="scroll fcuerpo"><div class="hoja"><div class="fla">Para confesarme</div>'+(h.u?'<p class="hint">Mi última confesión: hace '+esc(h.u)+'.</p>':'')+
   (items.length?'<p class="hint">'+esc(CONF_CIERRE.nota)+'</p>'+items.map(x=>'<div class="hoja-g"><b>'+esc(x.c.n)+'</b>'+x.m.map(q=>'<p>· '+esc(q.replace(/^¿|\?$/g,""))+'</p>').join("")+(x.n?'<p class="mia">'+esc(x.n)+'</p>':'')+'</div>').join(""):'<p class="hint">No marcaste nada. Si querés, volvé atrás y repasá con calma.</p>')+
   '<div class="hoja-g"><b>Cómo es la confesión</b><p>Saludá al sacerdote y hacé la señal de la cruz. Decí cuánto hace de tu última confesión y tus pecados, con claridad. Escuchá el consejo y la penitencia. Rezá el acto de contrición y recibí la absolución.</p></div>'+
   '<div class="hoja-g"><b>Acto de contrición</b><p>'+esc(oraTxt("Acto de contrición"))+'</p></div>'+
   '<div class="hoja-g"><b>Para terminar</b><p>'+esc(CONF_CIERRE.oracion)+'</p><p class="hint">'+esc(CONF_CIERRE.recorda)+'</p></div></div>'+
   '<button class="ghost g hojapdf" data-a="hojaPDF">'+ic(esPlus()?"down":"lock")+' Descargar en PDF'+(esPlus()?'':' · Scaeli+')+'</button><p class="hint" style="text-align:center;margin:6px 0 0">El PDF queda en tu teléfono: guardalo donde nadie más lo vea.</p>'+
   '<button class="lnk peligro-t" data-a="hojaBorrar">Borrar la hoja</button></div>'+fullPie('data-a="hojaPaso" data-p="-1"',"cerrar","Listo"); }
function hojaNotas(){ if(!sheet||!sheet.h) return; const t=$("#hojaN"), u=$("#hojaU"), c=exLista()[sheet.p-1]; if(t&&c) sheet.h.n[c.n]=t.value; if(u) sheet.h.u=u.value.trim(); hojaGuardar(sheet.h); }
function shConfesion(){ const ninos=!!sheet.ninos, L=ninos?CONFESION_N:CONFESION;
  return shTop("Confesión","Los pasos y el examen")+'<div class="scroll"><div class="sbanner"><img src="'+ilu("confesion")+'" alt=""><span class="g"></span></div><div class="steps">'+PASOS_CONFESION.map((x,i)=>'<div class="step on"><i>'+(i+1)+'</i><div><b>'+esc(x[0])+'</b><p>'+esc(x[1])+'</p></div></div>').join("")+'</div>'+
   '<button class="primary" data-a="exConf" style="margin-top:14px">'+ic("pen")+' Hacer mi examen y armar la hoja</button>'+(dayOf(hoy()).cj?'<p class="hint" style="text-align:center;margin:10px 0 0">Hoy te confesaste: el ánimo volvió a 100. '+desLink("cj","Sacar la marca")+'</p>':'<button class="ghost g" data-a="confHoy" style="margin:10px auto 0;display:flex">'+ic("heart")+' Hoy me confesé</button>')+'<p class="hint" style="text-align:center;margin:6px 0 0">Pantalla completa, sin distracciones. La hoja queda solo en este teléfono.</p>'+confHistHTML()+
   '<p class="hint" style="margin-top:16px;font-style:italic">'+esc(CONF_CIERRE.cita)+'</p><div class="sect" style="margin-top:12px">Examen</div><div class="seg" style="margin:8px 0"><button data-a="confNinos" data-p="0" aria-pressed="'+!ninos+'">Jóvenes y adultos</button><button data-a="confNinos" data-p="1" aria-pressed="'+ninos+'">Chicos</button></div>'+
   (ninos?'':'<div class="sect" style="margin-top:12px">Por áreas de mi vida</div>'+VIDA.map(c=>'<details><summary><b>'+esc(c.n)+'</b> <small class="muted">'+esc(c.s)+'</small></summary><p class="texto chico">'+c.q.map(esc).join("<br>")+'</p></details>').join(""))+
   '<div class="sect" style="margin-top:16px">'+(ninos?'Con Dios, con los demás y conmigo':'Por mandamientos')+'</div>'+L.map(c=>'<details><summary><b>'+esc(c.n)+'</b> <small class="muted">'+esc(c.s)+'</small></summary><p class="texto chico">'+c.q.map(esc).join("<br>")+'</p></details>').join("")+
   '<div class="sect" style="margin-top:16px">Por pecados capitales</div>'+(ninos?CAPITALES_N:CAPITALES).map(c=>'<details><summary><b>'+esc(c.n)+'</b> <small class="muted">'+esc(c.s)+'</small></summary><p class="texto chico">'+(c.d?'<i>'+esc(c.d)+'</i><br>':'')+c.q.map(esc).join("<br>")+'</p></details>').join("")+
   '<div class="sect" style="margin-top:16px">Para decir al confesarte</div><p class="texto chico">'+esc(oraTxt("Yo confieso"))+'</p><div class="sect">Acto de contrición</div><p class="texto chico">'+esc(oraTxt("Acto de contrición"))+'</p></div><button class="primary ink" data-a="cerrar">Volver</button>'; }
/* ── la Misa de hoy: guía del celebrante (calendario de la Argentina, data/ordo/AAAA.json, de GCatholic.org) ── */
const ORDO={}, ordoCarga={};
function ordoDia(f){ const y=f.slice(0,4); if(ORDO[y]) return ORDO[y][f.slice(5)]||null;
  if(!ordoCarga[y]) ordoCarga[y]=fetch("data/ordo/"+y+".json").then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(j=>{ ORDO[y]=j; if(sheet&&sheet.view==="misa") renderSheet(); }).catch(()=>{ ORDO[y]={}; if(sheet&&sheet.view==="misa") renderSheet(); });
  return undefined; }
const COLOR_LIT={w:["Blanco","#EDE7D6"],r:["Rojo","#B0302C"],g:["Verde","#3F7A4F"],v:["Morado","#6A4C93"],p:["Rosa","#D98BA6"],b:["Negro","#1A1A1A"]};
const GRADO={S:"Solemnidad",F:"Fiesta",M:"Memoria obligatoria",m:"Memoria libre",c:"Conmemoración"};
function cicloDe(f){ const d=parse(f), y=d.getFullYear(), nav=new Date(y,11,25), adv=masDias(masDias(nav,-(nav.getDay()===0?7:nav.getDay())),-21), ly=d>=adv?y+1:y;
  return {dom:["C","A","B"][ly%3], fer:ly%2?"I":"II"}; }
function misaGuia(f,O){ const d=parse(f), dow=d.getDay(), T=tiempoLit(d).n, y=d.getFullYear(), P=pascua(y), dP=Math.round((d-P)/864e5);
  const c0=O.c[0]||["","g",""], nom=c0[2], g=c0[0], dom=dow===0&&!g||/Domingo/.test(nom), solem=g==="S", fiesta=g==="F", memo=g==="M";
  const libres=O.c.slice(1).filter(x=>x[0]==="m"||x[0]===""||x[0]==="c");
  const mmdd=f.slice(5), ndc=dP>=0&&dP<=7, ocNav=(mmdd>="12-25"||mmdd==="01-01"), cuaresma=T==="Cuaresma", adv=T==="Adviento";
  const R=[], N=[];
  const ceniza=dP===-46, ramos=dP===-7, jueves=dP===-3, viernes=dP===-2, sabado=dP===-1;
  if(viernes){ N.push("Hoy no se celebra la Misa. A la tarde (cerca de las 15), Celebración de la Pasión del Señor: liturgia de la Palabra con la Pasión según San Juan, oración universal solemne, adoración de la Cruz y comunión con lo reservado el Jueves. Ornamentos rojos."); N.push("Ayuno y abstinencia."); return {R:[],N}; }
  if(sabado){ N.push("Durante el día no se celebra la Misa. La Vigilia Pascual empieza de noche: lucernario, pregón, liturgia de la Palabra (siete lecturas del AT, epístola y Evangelio), liturgia bautismal y liturgia eucarística. Gloria con campanas y Aleluya solemne."); return {R:[],N}; }
  const gloria=solem||fiesta||ndc||(mmdd>="12-25"&&mmdd<="12-31")||mmdd==="01-01"||jueves||(dom&&!adv&&!cuaresma&&!ramos);
  const credo=(dom||solem)&&!jueves;
  R.push(["Gloria",gloria?"Sí":"No"]); R.push(["Credo",credo?"Sí":"No"]);
  R.push(["Antes del Evangelio",cuaresma||ceniza||ramos||jueves?"Aclamación sin Aleluya":"Aleluya"]);
  const sec=dP===0||dP===49?"Secuencia obligatoria":ndc?"Secuencia facultativa":/Cuerpo y la Sangre/.test(nom)?"Secuencia facultativa (Lauda Sion)":/Dolores/.test(nom)?"Secuencia facultativa (Stabat Mater)":"";
  if(sec) R.push(["Secuencia",sec]);
  // prefacio
  let pref=""; const prop=PREF_PROPIO.find(x=>x[0].test(nom));
  if(prop&&(solem||fiesta||dom||jueves||ramos||/Juan Bautista/.test(nom))) pref=prop[1];
  else if(dom&&cuaresma){ const k=Math.round((d-masDias(P,-42))/864e5/7); pref=k===0?"propio: Las tentaciones del Señor":k===1?"propio: La Transfiguración del Señor":"propio del domingo si se leen los Evangelios del ciclo A (la samaritana, el ciego de nacimiento, Lázaro); si no, Cuaresma I o II"; }
  else if(dP===0||ndc) pref="de Pascua I («en este día» / «en esta octava»)";
  else if(T==="Pascua"&&dP>=39) pref="de Pascua I a V o de la Ascensión I o II";
  else if(T==="Pascua") pref="de Pascua I a V";
  else if(adv) pref=mmdd>="12-17"?"de Adviento II":"de Adviento I";
  else if(ramos) pref="propio: La Pasión del Señor";
  else if(cuaresma&&dP>=-6) pref="de la Pasión del Señor II";
  else if(cuaresma&&dP>=-13) pref="de la Pasión del Señor I";
  else if(cuaresma) pref=ceniza?"de Cuaresma III o IV":"de Cuaresma I a IV";
  else if(T==="Navidad") pref=mmdd>="01-06"&&mmdd<"01-14"?"de la Epifanía o de Navidad I a III":"de Navidad I, II o III";
  else if(solem||fiesta||memo){ pref=(prop&&prop[1])||PREF_SANTOS.find(x=>x[0].test(nom))[1]; }
  else if(dom) pref="dominical del Tiempo Ordinario I a VIII";
  else pref="común I a VI (o, si se celebra una memoria libre, el que le corresponde)";
  R.push(["Prefacio",pref]);
  const propio=/^propio/.test(pref);
  R.push(["Plegaria eucarística",jueves?"I (Canon romano), con los textos propios del Jueves Santo":dom||solem?"I o III"+(propio?"":"; la IV, con su prefacio, en un domingo sin prefacio propio"):cuaresma?"II o III; también la de la Reconciliación I o II":"II o III"+(propio?"":"; la IV, con su prefacio, si no hay prefacio propio")]);
  if(ndc||mmdd>="12-25"&&mmdd<="12-31"||mmdd==="01-01"||/Epifan[ií]a|Ascensi[oó]n|Pentecost[eé]s/.test(nom)) N.push("Con la Plegaria I, se dice el «Reunidos en comunión» propio del día.");
  // notas
  if(ceniza) N.push("Bendición e imposición de la ceniza después de la homilía; no se hace el acto penitencial. Ayuno y abstinencia.");
  if(ramos) N.push("Conmemoración de la entrada del Señor en Jerusalén (procesión o entrada solemne) y lectura de la Pasión. Ornamentos rojos.");
  if(jueves) N.push("Misa vespertina de la Cena del Señor: Gloria con campanas, que después callan hasta la Vigilia; lavatorio de los pies (facultativo); al final, traslado del Santísimo al lugar de la reserva. Ornamentos blancos.");
  if(dP===49) N.push("Pentecostés: termina el tiempo pascual; el cirio pascual se apaga y se lleva al baptisterio.");
  if(ndc||dP===49) N.push("Despedida con doble aleluya.");
  if(mmdd==="11-02") N.push("Cada sacerdote puede celebrar tres Misas hoy. Ornamentos morados (o negros).");
  if(mmdd==="12-25") N.push("Hay cuatro formularios: de la vigilia, de la noche, de la aurora y del día. En el Credo, en «y por obra del Espíritu Santo…», todos se arrodillan.");
  if(/Anunciaci[oó]n/.test(nom)) N.push("En el Credo, en «y por obra del Espíritu Santo…», todos se arrodillan.");
  if(dom&&(adv||cuaresma)&&/Gaudete|Laetare/.test(nom)) N.push("Se puede usar el color rosa.");
  if(adv&&!dom&&!solem) N.push(mmdd>="12-17"?"Del 17 al 24 de diciembre las memorias solo pueden hacerse como conmemoración (la colecta del santo); lo demás, de la feria.":"Las memorias libres se pueden celebrar; el Gloria no se dice.");
  if(cuaresma&&!dom&&!ceniza&&!ramos&&dP<-6) N.push("En Cuaresma las memorias pasan a ser conmemoración: se puede decir la colecta del santo en lugar de la de la feria. Sin flores en el altar y con la música más sobria.");
  if(memo&&!adv&&!cuaresma) N.push("Memoria: la colecta es propia del santo; las demás oraciones pueden tomarse del propio o del común correspondiente, o de la feria.");
  if(!g&&!dom&&T==="Ordinario") N.push("Feria del Tiempo Ordinario: se puede celebrar una memoria libre, una Misa votiva, por diversas necesidades o de difuntos.");
  if(dow===6&&T==="Ordinario"&&libres.some(x=>/Santa Mar[ií]a en s[aá]bado/.test(x[2]))) N.push("Sábado: se puede celebrar la memoria de Santa María en sábado.");
  if(dom||solem) N.push("Homilía obligatoria.");
  else if(adv||cuaresma||T==="Pascua") N.push("Homilía muy recomendada en las ferias de este tiempo.");
  return {R,N,libres,dom,g,nom,color:c0[1]}; }
function shMisa(){ const ev=evHoy, f=hoy(), O=ordoDia(f), C=cicloDe(f);
  const lect=ev&&!ev.respaldo?[["1.ª lectura",ev.primera],["Salmo",ev.salmo],["2.ª lectura",ev.segunda],["Evangelio",ev.evangelio]].filter(x=>x[1]&&x[1].cita):[];
  let guia='<p class="hint">Abriendo el calendario…</p>';
  if(O===null) guia='<p class="hint">El calendario de este año todavía no está en la app.</p>';
  else if(O){ const G=misaGuia(f,O), col=COLOR_LIT[G.color]||COLOR_LIT.g;
    guia='<div class="card misahoy"><div class="eyebrow">'+esc(cap(fLarga(f)))+(O.s?' · Semana '+esc(O.s)+' del salterio':'')+'</div><h3>'+esc(G.nom||"")+'</h3>'+
      '<div class="misachips"><span class="lcol"><i style="background:'+col[1]+'"></i>'+col[0]+'</span>'+(G.g?'<span>'+GRADO[G.g]+'</span>':G.dom?'<span>Domingo</span>':'<span>Feria</span>')+'<span>'+(G.dom||G.g==="S"?'Ciclo '+C.dom:'Año '+C.fer)+'</span></div>'+
      (G.libres&&G.libres.length?'<div class="sect">'+(O.c[0][0]===""&&!G.dom&&/Adviento|Cuaresma/.test(tiempoLit(parse(f)).n)?"Se puede hacer conmemoración de":"También se puede celebrar")+'</div>'+G.libres.map(x=>{ const cc=COLOR_LIT[x[1]]||col; return '<p class="lib"><i style="background:'+cc[1]+'"></i>'+esc(x[2])+(x[0]==="m"?' <small>· memoria libre</small>':'')+'</p>'; }).join(""):'')+'</div>'+
      (G.R.length?'<div class="card rubr"><div class="eyebrow">Qué se dice hoy</div>'+G.R.map(r=>'<div class="rrow"><span>'+esc(r[0])+'</span><b class="'+(r[1]==="No"?"no":r[1]==="Sí"?"si":"")+'">'+esc(r[1])+'</b></div>').join("")+'</div>':'')+
      (lect.length?'<div class="card rubr"><div class="eyebrow">Lecturas</div>'+lect.map(x=>'<div class="rrow"><span>'+x[0]+'</span><b>'+esc(citaCorta(x[1].cita))+'</b></div>').join("")+'</div>':'')+
      (G.N.length?'<div class="card"><div class="eyebrow">Para tener en cuenta</div><ul class="notas">'+G.N.map(n=>'<li>'+esc(n)+'</li>').join("")+'</ul></div>':''); }
  const ord='<div class="sect" style="margin-top:18px">El Ordinario de la Misa, paso a paso</div><p class="hint" style="margin:4px 0 8px">Ritos, gestos y posturas, según la Ordenación General del Misal Romano. Los textos están en el Misal.</p>'+
    MISA_ORDINARIO.map(p=>p[1]===null?'<div class="ordp">'+esc(p[0])+'</div>':'<details class="ord"><summary><b>'+esc(p[0])+'</b><small>'+esc(p[2])+'</small></summary><p><span class="ql">Sacerdote</span>'+esc(p[1])+'</p><p><span class="ql">Fieles</span>'+esc(p[2])+'</p>'+(p[3]?'<p class="nota">'+esc(p[3])+'</p>':'')+'</details>').join("");
  const textos=lect.length?'<div class="sect" style="margin-top:18px">Las lecturas completas</div>'+lect.map(x=>'<details class="ord"><summary><b>'+x[0]+'</b><small>'+esc(citaCorta(x[1].cita))+'</small></summary><p class="lecttx">'+esc(x[1].texto||"Esta lectura se puede leer en la Biblia: "+citaCorta(x[1].cita)+".")+'</p></details>').join("")+'<p class="novsrc">Texto: '+TRADS[trad()][1]+' · citas del leccionario</p>':'';
  return shTop("La Misa de hoy","Guía del celebrante")+'<div class="scroll lecturas misa">'+guia+textos+ord+'<p class="novsrc">Calendario de la Argentina: GCatholic.org · Citas de las lecturas: Evangelizo.org</p></div>'+(dayOf(hoy()).misa?'<button class="primary ok" data-a="desmarcar" data-p="misa">'+ic("x")+' Fui a Misa hoy · sacar la marca</button>':'<button class="primary" data-a="misaOk">Fui a Misa hoy</button>'); }

/* ── login ── */
function renderLogin(){ $("#nav").hidden=true;
  $("#app").innerHTML='<div class="login"><div class="marca"><img src="icons/icon-512.png" alt="" width="124" height="124"><div class="wm" role="img" aria-label="Scaeli Daily"><b>Scaeli</b> Daily</div></div>'+
   '<div class="pie"><h1>Tu fe, a otro nivel</h1><p class="hint">El Evangelio, el Rosario, las Horas y el examen del día. Tu semana con Dios, guardada en tu cuenta.</p>'+
   (APPLE_LISTO&&plataforma()!=="android"?'<button class="entrar apple" id="loginApple" data-q="apple">'+LOGO_APPLE+'<span>Continuar con Apple</span></button>':'')+'<button class="entrar google" id="login" data-q="google">'+LOGO_GOOGLE+'<span>Continuar con Google</span></button><button class="ghost g" id="invitado" style="justify-content:center;height:54px;width:100%;font-size:17px">Probar sin cuenta</button>'+
   '<p class="hint" id="status" style="margin:8px 0 0">'+esc(statusTxt||"La misma cuenta que Scaeli Fit y el juego. Nada es público.")+'</p><p class="hint" style="margin:0"><a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a></p></div></div>'; }
function startSession(u,local){ user=u; unsubs.forEach(f=>{try{f()}catch(e){}}); unsubs=[]; setTimeout(novedadesVer,1600); setTimeout(modoOfrecer,2600); setTimeout(abrirPendiente,abrirPend&&abrirPend.a==="grupo"?1500:700); setTimeout(avisosArrancar,1800);
  backend=local?localBackend():userBackend(u.uid,e=>{ if(e&&e.code==="permission-denied") setStatus("La base de datos rechazó la operación: hay que publicar firestore.rules.",true); else setStatus("Sin conexión: los cambios se guardan y se sincronizan después."); });
  setStatus(local?"Guardado solo en este dispositivo":"Sincronizado · "+(u.displayName||u.email||"")); $("#nav").hidden=false;
  const w=(fn)=>{ const un=fn(); if(typeof un==="function") unsubs.push(un); };
  w(()=>backend.watchCol("daily_days",L=>{ const h=hoy(), a=days[h]||{}, prim=!diasOk; diasOk=1; days={}; L.forEach(d=>{ const {id,...r}=d; days[id]=r; }); const b=days[h]||{};
    if(!prim&&b.src==="fit"&&(b.rn||(b.r?1:0))>(a.rn||(a.r?1:0))){ toast("Rosario rezado en Scaeli Fit"); actRegistrar("r"); }
    render(); grupoSync(); nivelAviso(); }));
  w(()=>backend.watchCol("workouts",L=>{ entrenos={}; (L||[]).forEach(d=>{ const {id,...r}=d; if(/^\d{4}-\d\d-\d\d$/.test(id)&&r.done) entrenos[id]=r; }); render(); grupoSync(); }));
  w(()=>backend.watchDoc("daily_settings/profile",p=>{ profile=p||{}; acentoAplicar(); premiosRevisar(); render(); if(sheet&&sheet.view==="rosario") renderSheet(); grupoSync(); consentPedir(); }));
  w(()=>backend.watchDoc("daily_settings/recordatorios",r=>{ recordatorios=recN(r); programarAvisos(); if(view==="mas") render(); }));
  w(()=>backend.watchDoc("daily_settings/intents",v=>{ intents=(v&&v.list)||[]; render(); }));
  w(()=>backend.watchDoc("daily_settings/rosario",r=>{ rosario=r||null; if(sheet&&sheet.view==="rosario") renderSheet(); }));
  w(()=>backend.watchCol("daily_novenas",L=>{ novenas=L; if(sheet&&/novena/.test(sheet.view)) renderSheet(); }));
  w(()=>backend.watchDoc("daily_settings/propositos",v=>{ propositos=(v&&v.list)||[]; if(view==="dia") render(); }));
  grupoBE=local?gruposLocal("local"):gruposBackend(u.uid); grupoCerrar(); plusBE=local?null:plusBackend(u.uid); plusDoc=null; w(()=>plusEscuchar());
  w(()=>backend.watchDoc("daily_settings/actividad",v=>{ actividad={L:(v&&v.L)||[],am:(v&&v.am)||{}}; }));
  w(()=>backend.watchDoc("daily_settings/premios",v=>{ premios={items:(v&&v.items)||[],vis:(v&&v.vis)||[]}; acentoAplicar(); if(view==="yo") render(); premiosRevisar(); }));
  w(()=>backend.watchDoc("daily_settings/album",v=>{ album=albNorm(v); if(album.mig) albGuardar(); if(view==="hoy"||view==="yo") render(); if(sheet&&sheet.view==="album") renderSheetQuieto(); }));
  w(()=>backend.watchDoc("daily_settings/grupo",v=>{ const gid=v&&v.gid||null; gOtros=((v&&v.otros)||[]).filter(x=>x&&x.gid&&x.gid!==gid).slice(0,GRUPOS_PLUS-1); if(gid!==grupo.gid) grupoAbrir(gid); else { render(); if(sheet&&sheet.view==="grupo") renderSheetQuieto(); } }));
  w(()=>backend.watchDoc("daily_settings/adviento",v=>{ advProp=v||{}; if(sheet&&sheet.view==="camino") renderSheetQuieto(); }));   // 2.13
  w(()=>backend.watchDoc("daily_settings/retiros",v=>{ retiros=v||{}; if(view==="hoy"||view==="rezar") render(); if(sheet&&(sheet.view==="retiro"||sheet.view==="retiros")) renderSheetQuieto(); }));
  w(()=>backend.watchDoc("daily_settings/rutina",v=>{ rutina={diarias:(v&&v.diarias)||[],habitos:(v&&v.habitos)||[]}; if(view==="dia"||view==="hoy") render(); if(sheet&&sheet.view==="progreso") renderSheetQuieto(); grupoSync(); }));
  ready=true; render(); volverAlLugar(); cargarEvangelio(); plusRefrescar().catch(()=>{}); if(pushOn()&&!navigator.webdriver) setTimeout(()=>pushEncender(true).catch(()=>{}),4000);
  const inv=lsGet("daily_grupo_inv"); if(inv){ if(local) setTimeout(()=>openSheet({view:"grupo"}),300); else setTimeout(()=>openSheet({view:"grupo",m:"codigo",inv,nuevo:1}),300); } }
function endSession(){ nivelAntes=null; retiros={}; gOtros=[]; rosVoz=false; rosVozK=""; callar(); musicaStop(); plusBE=null; plusDoc=null; grupoCerrar(); grupoBE=null; user=null; backend=null; ready=false; unsubs.forEach(f=>{try{f()}catch(e){}}); unsubs=[]; days={}; entrenos={}; diasOk=0; profile=null; intents=[]; rosario=null; novenas=[]; propositos=[]; rutina={diarias:[],habitos:[]}; sheet=null; $("#scrim").hidden=true; $("#sheet").hidden=true; renderLogin(); }

/* ── recordatorios ──
   2.11: en la web los manda el servidor de avisos (llegan con la app cerrada; avisosSync). Las tareas con hora se avisan solo con la app
   abierta, desde el service worker (en Android Chrome «new Notification» no está permitido). En la app de Android, todo lo programa el teléfono. */
let avisosT=[];
function programarAvisos(){ avisosT.forEach(clearTimeout); avisosT=[];
  /* 2.51: sin tareas en la app: en Android se mandan sin tareas (así se cancelan las que estaban programadas en el teléfono) y en la web no se avisan */
  if(esNativo()){ programarAvisosNativos(recordatorios,[]); return; }
  avisosSync(); }
/* 2.11 · al tocar un aviso se abre lo suyo: ?abrir=evangelio | horas&h=laudes | angelus | grupo&gid=… (lo arma el servidor de avisos) */
let abrirPend=null;
try{ const q=new URLSearchParams(location.search), a=q.get("abrir"); if(a){ abrirPend={a,h:q.get("h"),gid:q.get("gid")}; history.replaceState(null,"",location.pathname); } }catch(e){}
function abrirPendiente(){ const x=abrirPend; abrirPend=null; if(!x||!ready) return; try{
  if(x.a==="evangelio") ACC.evangelio();
  else if(x.a==="horas"&&/^(oficio|laudes|tercia|sexta|nona|visperas|completas)$/.test(x.h||"")) ACC.horaLH(x.h);
  else if(x.a==="horas") ACC.horas();
  else if(x.a==="angelus") ACC.hora("mediodia");
  else if(x.a==="grupo"){ const g=String(x.gid||""); (async()=>{ if(g&&g!==grupo.gid&&gOtros.some(y=>y.gid===g)) await ACC.gCambiar(g); ACC.grupoEn("muro"); })(); }
  }catch(e){} }

/* ── exportar / importar ── */
const COLS=["daily_days","daily_settings","daily_novenas"];
async function exportar(){ const dump=await backend.exportAll(COLS); const b=new Blob([JSON.stringify({app:"scaeli-daily",v:VERSION,fecha:iso(),datos:dump},null,1)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download="scaeli-daily-"+iso()+".json"; a.click(); toast("Exportado"); }
async function importar(file){ try{ const j=JSON.parse(await file.text()); const n=await backend.importAll(j.datos||j); toast("Importados "+n+" registros"); }catch(e){ toast("No se pudo importar ese archivo"); } }

/* ── acciones ── */
const ACC={ ...CANC.ACC,
  hora(p){ p=p||momento(); if(p==="mediodia") openSheet({view:"hora",p}); else if(p==="tarde") ACC.evangelio(); else ACC.orar(p); }, "hora:manana"(){ ACC.orar("manana"); }, "hora:noche"(){ ACC.orar("noche"); },
  orar(p){ openSheet({view:"orar",p:p==="noche"||p==="n"?"noche":p==="manana"||p==="m"?"manana":(momento()==="noche"||momento()==="tarde"?"noche":"manana"),full:1}); },
  async orGuardar(){ const k=sheet.p==="noche"?"n":"m", t=String((($("#orTxt")||{}).value)||sheet.otxt||"").trim(), d=dayOf(hoy()), or={...(d.or||{})};
    if(t) or[k]=t; else delete or[k]; await setDay(hoy(),{[k]:1,or,t:Date.now()}); closeSheet(); amenToast(k,t?"Amén · quedó en tus oraciones":"Amén"); },
  misOraciones(){ openSheet({view:"misOraciones"}); },
  async orBorrar(p){ const [f,k]=String(p).split("|"); if(!(await confirmar("¿Borrar esta oración?","Se borra de tu historial y no se puede recuperar.","Borrar"))) return; const d=dayOf(f);
    if(k==="lec"){ await setDay(f,{lec:{...(d.lec||{}),t:""},t:Date.now()}); } else if(k==="pal"){ await setDay(f,{pal:{...(d.pal||{}),q:"",v:""},t:Date.now()}); } else { const or={...(d.or||{})}; delete or[k]; await setDay(f,{or,t:Date.now()}); } toast("Oración borrada"); },
  async horaOk(p){ await marcar(p); closeSheet(); amenToast(p); },
  async desmarcar(p){ await desmarcar(String(p)); toast("Marca sacada"); if(sheet) renderSheetQuieto(); },
  evangelio(){ openSheet({view:"evangelio"}); },
  evDia(p){ if(!sheet||sheet.view!=="evangelio") return; const x=$("#sheet .evtira"), sl=x?x.scrollLeft:0; sheet.f=p===hoy()?null:p; if(sheet.f) cargarEvDe(sheet.f); renderSheet(); const y=$("#sheet .evtira"); if(y) y.scrollLeft=sl; const sc=$("#sheet .scroll"); if(sc) sc.scrollTop=0; }, async evOk(){ await marcar("e"); closeSheet(); amenToast("e"); },
  lectio(){ let vista=false; try{ vista=localStorage.getItem("daily_lecguia")==="1"; localStorage.setItem("daily_lecguia","1"); }catch(e){}
    openSheet(vista?{view:"lectio",lp:0,full:1}:{view:"lectioGuia",desde:1}); },
  yoTab(p){ if(YO_TABS.some(x=>x[0]===p)){ yoTabSel=p; render(); } },
  adoracion(){ const B=adoBorrador(); openSheet({view:"adoracion",ap:B?Math.min(B.ap||0,ADO_PASOS.length-1):0,atxt:B?B.atxt||"":"",full:1}); if(B&&String(B.atxt||"").trim()) toast("Seguís donde estabas"); },
  notas(){ openSheet({view:"notas"}); },
  notaNueva(){ openSheet({view:"nota",id:null}); },
  notaAbrir(p){ openSheet({view:"nota",id:p}); },
  async notaListo(){ const a=$("#notaTi"), b=$("#notaTx"); if(a) sheet.ti=a.value; if(b) sheet.tx=b.value; sheet.cambio=1; const hay=String(sheet.ti||"").trim()||String(sheet.tx||"").trim(); await notaAuto(); if(!hojaAtras()) closeSheet(); if(hay) toast("Nota guardada"); },
  async notaBorrar(p){ if(!(await confirmar("¿Borrar esta nota?","No se puede recuperar.","Borrar"))) return; sheet.cambio=0; await notasGuardar(notasL().filter(x=>x.id!==p)); if(!hojaAtras()) closeSheet(); toast("Nota borrada"); }, adoHist(){ openSheet({view:"adoraciones"}); },
  adoPaso(p){ const t=$("#adoTxt"); if(t) sheet.atxt=t.value; sheet.ap=Math.max(0,Math.min(ADO_PASOS.length-1,(sheet.ap||0)+(+p))); adoBorradorGuardar(); renderSheet(); },
  async adoOk(){ const t=(($("#adoTxt")||{}).value||sheet.atxt||"").trim(); if(t){ const L=adoLista(dayOf(hoy())).slice(), n=new Date(); L.push({h:String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0"),t}); await setDay(hoy(),{ado:L,adh:1,t:Date.now()}); } else await setDay(hoy(),{adh:1,t:Date.now()}); adoBorradorBorrar(); closeSheet(); toast(t?"Guardado. Que Jesús te acompañe":"Que Jesús te acompañe"); },
  async adoBorrar(p){ const [f,i]=String(p).split("|"); const L=adoLista(days[f]).slice(); L.splice(+i,1); await setDay(f,{ado:L,t:Date.now()}); renderSheet(); },
  lecGuia(){ openSheet({view:"lectioGuia"}); }, creditos(){ openSheet({view:"creditos"}); }, lectioYa(){ openSheet({view:"lectio",lp:0,full:1}); }, lecPaso(p){ const t=$("#lecTxt"); if(t) sheet.ltxt=t.value; sheet.lp=Math.max(0,Math.min(4,(sheet.lp||0)+(+p))); renderSheet(); },
  async lecOk(){ const t=($("#lecTxt")||{}).value||sheet.ltxt||""; await setDay(hoy(),{e:1,lec:{t:t.trim()},t:Date.now()}); closeSheet(); amenToast("e"); },
  santo(p){ openSheet({view:"santo",p:p||hoy().slice(5)}); }, async santoOk(){ const hoyS=sheet&&sheet.p===hoy().slice(5); if(hoyS) await marcar("s"); closeSheet(); if(hoyS) amenToast("s"); },
  santoral(){ const q=sheet&&sheet.view==="santo"&&sheet.desde?sheet.desde:{q:"",m:new Date().getMonth()}; openSheet({view:"santoral",...q}); }, salMes(p){ sheet.m=+p; renderSheet(); },
  salVer(p){ openSheet({view:"santo",p,desde:{q:sheet.q,m:sheet.m}}); },
  rosario(){ openSheet({view:"rosario",full:1}); }, rosElegir(p){ if(MISTERIOS[p]){ sheet.rset=p; renderSheet(); } }, async rosSet(p){ ACC.rosElegir(p); },
  async rosEmpezar(p){ const set=MISTERIOS[p]?p:(sheet.rset||misteriosHoy()); const r=rosNuevo(set); r.fase="credo"; await rosGuardar(r); },
  async actAmen(p){ const am={...(actividad.am||{})}; if(am[p]) delete am[p]; else am[p]=Date.now(); actividad.am=am; await actGuardar(); renderSheetQuieto(); },
  actMas(){ sheet.aver=(sheet.aver||6)+10; renderSheetQuieto(); },
  async actOff(){ await backend.setDoc("daily_settings/profile",{...(profile||{}),actOff:!(profile&&profile.actOff)}); grupoSync(); render(); },
  async rosIrMis(){ if(!rosario) return; await rosGuardar({...rosario,fase:"anuncio",mis:0,c:0}); },
  async rosActo(p){ await backend.setDoc("daily_settings/profile",{...(profile||{}),rosActo:p==="pesame"?"pesame":"yo"}); renderSheet(); },
  rosAv(){ rosAvanzar(); }, rosAtras(){ rosAtras(); },
  async rosCero(){ sheet.rset=rosario&&rosario.set; await rosGuardar(rosNuevo(rosario&&rosario.set)); },
  async rosLat(){ await backend.setDoc("daily_settings/profile",{...(profile||{}),rosLat:!rosLat()}); renderSheet(); },
  async rosSolo(){ await backend.setDoc("daily_settings/profile",{...(profile||{}),rosSolo:!(profile&&profile.rosSolo)}); renderSheet(); },
  horas(){ openSheet({view:"horas"}); lhResolver(); }, horaLH(p){ openSheet({view:"hora_lh",p}); lhResolver(); }, async lhOk(p){ const f=lhFecha(), d=dayOf(f); await setDay(f,{h:{...(d.h||{}),[p]:1},t:Date.now()}); closeSheet(); amenToast("h:"+p); },
  oraciones(){ openSheet({view:"oraciones",lat:latDef()}); }, oracion(p){ openSheet({view:"oracion",p,lat:latDef()}); }, oraLat(p){ sheet.lat=+p; renderSheet(); },
  novenas(){ openSheet({view:"novenas"}); }, novena(p){ openSheet({view:"novena",p}); novChip(); }, novVer(p){ sheet.vd=+p; sheet.cerrarTodos=1; renderSheet(); novChip(); },
  async novOk(p){ const [id,dia]=p.split("|"); const mia=novenas.find(x=>x.id===id)||{}; const dias=Array.from(new Set([...(mia.dias||[]),+dia])).sort((a,b)=>a-b);
    const N=NOVENAS.find(x=>x.id===id)||{d:9}; const doc={ini:mia.ini||hoy(),dias,ult:hoy(),t:Date.now()}; if(mia.libre){ doc.libre=dias.length<(N.d||9)?1:0; } await backend.setDoc("daily_novenas/"+id,doc); await marcar("nov"); actRegistrar(dias.length>=(N.d||9)?"novfin":"nov",N.n||""); closeSheet(); toast(dias.length>=(N.d||9)?(N.d===30?"Treintena completa":N.d===10?"Decenario completo":"Novena completa"):"Amén · día "+dia,()=>ACC.novDes(id+"|"+dia+"|1")); },
  async novDes(p){ const [id,dia,sin]=String(p).split("|"); if(!sin&&!(await confirmar("¿Desmarcar el día "+dia+"?","Queda como no rezado; lo podés volver a marcar.","Desmarcar"))) return; const mia=novenas.find(x=>x.id===id)||{}; const dias=(mia.dias||[]).filter(x=>x!==+dia); const N=NOVENAS.find(x=>x.id===id)||{d:9};
    const doc={...mia,dias,t:Date.now()}; delete doc.id; if(doc.ult===hoy()&&+dia===(mia.dias||[]).length) doc.ult=addDays(hoy(),-1); if(mia.libre!==undefined) doc.libre=dias.length<(N.d||9)?1:0; await backend.setDoc("daily_novenas/"+id,doc); if(!dias.length&&!mia.libre){ /* sin días no hace falta el doc */ } toast("Día "+dia+" desmarcado"); if(sheet&&sheet.view==="novena") renderSheetQuieto(); },
  novTodas(p){ sheet.todas=p==="1"; renderSheet(); },
  async novEmpezar(id){ await backend.setDoc("daily_novenas/"+id,{ini:hoy(),dias:[],libre:1,t:Date.now()}); const N=NOVENAS.find(x=>x.id===id)||{}; toast(N.d===30?"Empezaste la treintena: treinta días":N.d===10?"Empezaste el decenario: diez días":"Empezaste la novena: nueve días"); },
  examen(){ openSheet({view:"examen",ex:{p:0,no:[],prop:"",gracias:""},full:1}); }, exPaso(p){ sheet.ex.p=Math.max(0,Math.min(4,sheet.ex.p+(+p))); renderSheet(); },
  exNo(p){ const i=sheet.ex.no.indexOf(p); if(i>=0) sheet.ex.no.splice(i,1); else sheet.ex.no.push(p); renderSheet(); },
  async exOk(){ const ex=sheet.ex; await setDay(hoy(),{x:1,ex:{no:ex.no,prop:ex.prop,gracias:ex.gracias},t:Date.now()}); if(ex.prop&&tareasApp()){   /* 2.51: sin tareas, el propósito queda guardado en el examen del día */ /* 2.34 (Lorenzo: «cuando completás el examen te queda registrado el anterior y tenés que andar borrándolo»): el propósito
      de un examen nuevo reemplaza a los de exámenes anteriores (los que tienen src "ex", y los viejos sin marca que eran «para mañana») */
    propositos=propositos.filter(q=>!(q.src==="ex"||(!q.src&&q.f&&q.d&&q.f===addDays(q.d,1)&&!q.ok)));
    propositos.push({id:newId("p"),t:ex.prop,f:addDays(hoy(),1),d:hoy(),src:"ex"}); await backend.setDoc("daily_settings/propositos",{list:propositos}); } closeSheet(); amenToast("x"); },
  confesion(){ openSheet({view:"confesion"}); }, async confHoy(){ await marcar("cj"); try{ localStorage.removeItem(HOJA_K); }catch(e){} toast("Bienvenido a casa: recuperaste todos los corazones",()=>desmarcar("cj")); renderSheetQuieto(); },
  plus(){ openSheet({view:"plus"}); }, progreso(){ openSheet({view:"progreso"}); }, camino(p){ openSheet({view:"camino",p:p||"adviento"}); }, donarVer(){ openSheet({view:"donar"}); },
  async plusComprar(p){ const P=sheet.planes||{}, pk=P[p]; if(!pk) return; try{ const D=await comprar(pk); if(D&&D.activo){ plusTienda=true; lsSet("daily_plus_tienda","1"); await plusEscribir({active:true,source:"store",plan:D.plan||p,since:hoy(),until:D.until||null}); toast("¡Bienvenido a Scaeli+! Vale también en Scaeli Fit."); renderSheet(); render(); } }catch(e){ if(!(e&&(e.userCancelled||/cancel/i.test(String(e.message||e))))) toast("No se pudo completar la compra."); } },
  async plusRestaurar(){ try{ const D=await restaurarCompras(); if(D===null){ toast("Las compras no están disponibles."); return; } plusTienda=!!D.activo; lsSet("daily_plus_tienda",D.activo?"1":"0"); if(D.activo) await plusEscribir({active:true,source:"store",plan:D.plan,since:(plusDoc&&plusDoc.since)||hoy(),until:D.until||null}); toast(D.activo?"Scaeli+ restaurado":"No encontramos compras para restaurar"); renderSheet(); render(); }catch(e){ toast("No se pudo restaurar."); } },
  plusComoGratis(){ lsSet("daily_plus_como_gratis",lsGet("daily_plus_como_gratis")==="1"?null:"1"); renderSheet(); render(); },
  async donar(p){ if(!esNativo()){ toast("Se dona desde la app de Android o iPhone"); return; } const D=sheet.dons||[], pr=D.find(x=>x.identifier==="scaeli_donacion_"+p); if(!pr) return; try{ await donar(pr); toast("¡Gracias! Que Dios te lo devuelva."); }catch(e){ if(!(e&&(e.userCancelled||/cancel/i.test(String(e.message||e))))) toast("No se pudo completar la donación."); } },
  /* 2.2 */
  retiros(){ openSheet({view:"retiros"}); },
  retiro(p){ if(!esPlus()){ openSheet({view:"plus",desde:"retiro"}); return; } openSheet({view:"retiro",p}); setTimeout(()=>{ const e=document.querySelector("#sheet .retd.hoy"); if(e) e.scrollIntoView({block:"start"}); },60); },
  retVer(p){ if(!sheet) return; sheet.dia=+p; sheet.top=false; renderSheet(); sheet.top=true; const e=document.querySelector('#sheet .retd[data-i="'+p+'"]'); if(e) e.scrollIntoView({block:"nearest"}); },
  async retDejar(k){ if(!RETIROS[k]||!(await confirmar("¿Dejar este camino?","Se borra lo que llevás en «"+RETIROS[k].n+"» y deja de aparecer en Hoy. Lo podés volver a empezar cuando quieras.","Dejarlo"))) return; const r={...retiros}; delete r[k]; retiros=r; await retirosGuardar(); toast("Dejaste «"+RETIROS[k].n+"»"); openSheet({view:"retiros"}); render(); },
  async retEmpezar(k){ retiros={...retiros,[k]:{ini:hoy(),ok:{},t:Date.now()}}; await retirosGuardar(); sheet.dia=0; renderSheetQuieto(); toast("¡Empezaste! Día 1 de "+RETIROS[k].dias.length); },
  async retOk(p){ const [k,s]=String(p).split("|"), i=+s, R=retiros[k]||{ini:hoy(),ok:{}}, ok={...(R.ok||{})}, N=RETIROS[k].dias.length;
    if(ok[i]){ if(Object.keys(ok).some(j=>+j>i)){ toast("Primero desmarcá los días siguientes"); return; } delete ok[i]; retiros={...retiros,[k]:{...R,ok,t:Date.now()}}; await retirosGuardar(); sheet.dia=i; renderSheetQuieto(); toast("Día "+(i+1)+" desmarcado"); return; }
    ok[i]=hoy(); retiros={...retiros,[k]:{...R,ok,t:Date.now()}}; await retirosGuardar(); sheet.dia=i; renderSheetQuieto();
    toast(Object.keys(ok).length>=N?"¡Terminaste "+RETIROS[k].n+"! Gloria a Dios.":"Día "+(i+1)+" rezado · mañana se abre el "+(i+2)); },
  async retReiniciar(k){ if(!(await confirmar("¿Empezar de nuevo?","Se borra tu avance en «"+RETIROS[k].n+"» y volvés al día 1.","Empezar de nuevo"))) return; const r={...retiros}; delete r[k]; retiros=r; await retirosGuardar(); sheet.dia=null; renderSheet(); },
  diario(){ openSheet({view:"diario"}); }, plusDesde(p){ openSheet({view:"plus",desde:p||""}); },
  diarioPdf(){ if(!esPlus()){ openSheet({view:"plus",desde:"diario"}); return; } diarioPdf(); },
  musica(){ openSheet({view:"musica"}); },
  musSel(p){ musSel=p; lsSet("daily_mus_sel",p); if(musicaEstado()) ACC.musPlay(); else renderSheetQuieto(); },
  musMin(p){ musMin=+p; lsSet("daily_mus_min",String(musMin)); if(musicaEstado()) ACC.musPlay(); else renderSheetQuieto(); },
  musPlay(){ if(!esPlus()){ openSheet({view:"plus",desde:"musica"}); return; } if(!musicaPlay(musSel,musMin)) toast("Este dispositivo no puede reproducir audio"); },
  musStop(){ musicaStop(); },
  rosVoz(){ if(!esPlus()){ openSheet({view:"plus",desde:"voz"}); return; } rosVoz=!rosVoz; rosVozK=""; if(!rosVoz) callar(); toast(rosVoz?"Rosario guiado con voz":"Sin voz"); renderSheetQuieto(); },
  async propElegir(p){ const s=advSemana(hoy()); if(s<0||s>3) return; let t=p==="mio"?String((document.getElementById("propMio")||{}).value||"").trim():ADV_PROP[s][+p];
    if(!t){ toast("Escribí tu propósito"); return; } const P={...advProp}; P.adviento={...(P.adviento||{}),[s]:t.slice(0,90)}; advProp=P; await backend.setDoc("daily_settings/adviento",P); renderSheetQuieto(); toast("Propósito elegido. ¡Adelante!"); },
  async propCambiar(){ const s=advSemana(hoy()); const P={...advProp}; P.adviento={...(P.adviento||{})}; delete P.adviento[s]; advProp=P; await backend.setDoc("daily_settings/adviento",P); renderSheetQuieto(); },
  async propHoy(){ const v=dayOf(hoy()).advp?0:1; await setDay(hoy(),{advp:v,t:Date.now()}); renderSheetQuieto(); if(v) toast("¡Bien! Un paso más hacia la Navidad"); },
  async camOk(p){ const d=dayOf(p), c={...(d.cam||{})}, k=sheet.p||"adviento"; c[k]=c[k]?0:1; await setDay(p,{cam:c,t:Date.now()}); renderSheetQuieto(); },
  async camCita(p){ const m=String(p).match(/^((?:[123] )?\S+) (\d+),(\d+)/); if(!m) return; try{ await bibIndice(); }catch(e){ toast("No se pudo abrir la Biblia."); return; } const r=bibReferencia(m[1]+" "+m[2]+","+m[3]); if(!r) return; openSheet({view:"biblia",m:"libros"}); bibAbrir(r.b,r.c,r.v); },
  grupo(){ if(enGrupo()){ ACC.grupoEn("muro"); return; } openSheet({view:"grupo"}); },
  grupoHub(){ if(enGrupo()){ if(sheet) closeSheet(); irA("grupo"); return; } openSheet({view:"grupo"}); },
  grupoEn(p){ if(!enGrupo()){ openSheet({view:"grupo"}); return; } openSheet({view:"grupo",gt:p}); if(p==="muro"){ lsSet("daily_muro_visto",Date.now()); setTimeout(chatAbajo,60); render(); } },
  encNuevoOVer(){ if(!enGrupo()) return; if(encuentros().length) openSheet({view:"grupo",gt:"ranking"}); else openSheet({view:"encuentro"}); },
  irMas(){ irA("mas"); }, irYo(){ irA("yo"); },
  async pushOn(){ if(pushOn()){ lsSet("daily_push",null); try{ await pushDesactivar(); await backend.setDoc("daily_settings/push",{on:false,t:null,f:hoy()}); }catch(e){} toast("Avisos de Scaeli desactivados"); render(); return; }
    if(pushFaltaInstalar()){ toast("En iPhone: tocá Compartir y «Agregar a inicio»; después activalos desde la app instalada"); return; } await pushEncender(false); },
  async gEjemplo(){ if(!grupoBE||grupoBE.mode!=="local") return; const gid=await grupoBE.crear("Los de la parroquia",miFicha()); const lun=semanaDe(), ant=addDays(lun,-7), ej={};
    [["Juan",{sx:"m",prenda:"remera:azul",peinado:"corto"},[64,120]],["Clari",{sx:"f",prenda:"buzo:bordo",peinado:"suelto"},[92,70]],["Mateo",{sx:"m",prenda:"camisa:blanco",peinado:"base"},[31,150]],["Sofi",{sx:"f",prenda:"pollera:negro",peinado:"corto"},[77,40]]].forEach((x,i)=>{ const u="ej"+i; ej[u]={n:x[0],av:x[1],int:["Por mi abuela, que está enferma","Por los exámenes","Por mi hermano","Por la misión de verano"][i],it:Date.now()-[0,2,9,40][i]*864e5,s:{[lun]:{r:i+1,e:3-(i%2),d:4,x:2,o:1,p:x[2][0]},[ant]:{r:4,e:5,d:6,x:3,o:2,p:x[2][1]}},rece:{local:{n:1,t:Date.now()}},al:i===1?{local:[1,Date.now()]}:{},act:[["r"+i,"r","",Date.now()-(i*55+20)*60000],["e"+i,i%2?"e":"pal","",Date.now()-(i*80+90)*60000]].slice(0,i===3?1:2),am:{},cs:Object.fromEntries(CARTAS.filter((c,j)=>(j*7+i*3)%11===0).map((c,j)=>[c.id,Math.round(Date.now()/1000)-86400*(10-j%9)-i*3600])),t:Date.now()}; });
    Object.values(ej).forEach((x,i)=>{ x.rg=[310,170,90,240][i]; }); grupoBE._sembrar(gid,ej);
    [["Jóvenes de San José",88,12],["Confirmación 2026",71,18],["Pascua Joven",64,9],["Misión Concordia",52,7],["Grupo Santa Teresita",45,11],["Los del Carmen",33,6]].forEach((g,i)=>grupoBE.setRanking("EJR"+i,{n:g[0],sem:lun,pts:g[1],m:g[2],t:Date.now()})); if(grupoBE._sembrarMuro){ const U=Object.keys(ej); grupoBE._sembrarMuro(gid,[{id:"e1",u:U[0],n:ej[U[0]].n,tx:"No se olviden de rezar el Evangelio hoy",tipo:"rec",t:Date.now()-3600e3,a:{[U[1]]:1}},{id:"e2",u:U[1],n:ej[U[1]].n,tx:"Recé la decena por todos, ¡vamos que llegamos al desafío!",t:Date.now()-7200e3,a:{[U[0]]:1,[U[2]||U[0]]:1}},{id:"e3",u:U[2]||U[0],n:ej[U[2]||U[0]].n,tx:"Buen día grupo, hoy ofrezco el día por los que están lejos.",t:Date.now()-86400e3},
      {id:"e4",k:"enc",u:U[0],n:ej[U[0]].n,tx:"Encuentro: Misa y merienda",ti:"Misa y merienda",f:addDays(hoy(),3),h:"19:00",lu:"La parroquia",t:Date.now()-5400e3,a:{[U[0]]:1,[U[1]]:1}},
      {id:"e5",k:"canto",u:U[1],n:ej[U[1]].n,tx:"Canto: Canto de entrada del grupo",ti:"Canto de entrada del grupo",au:"Del grupo",ton:"D",l:"[D]Venimos a tu [G]casa, Se[D]ñor,\ncon el cora[A7]zón en la [D]mano.\n\n> [G]Recibinos, [D]Padre,\n> que so[A7]mos tus [D]hijos.",t:Date.now()-9000e3}]); } await grupoEntrar(gid,"Los de la parroquia"); openSheet({view:"grupo"}); }, grupoModo(p){ sheet.m=p; sheet.err=""; renderSheet(); setTimeout(()=>{ const i=document.querySelector("#sheet form input"); if(i) i.focus(); },40); },
  async gInvitar(){ const G=grupo.meta; if(!G) return; const url=SITIO+"?grupo="+G.id, txt="Sumate a mi grupo «"+G.n+"» en Scaeli Daily para rezar juntos. Código: "+G.id+" · "+url;
    try{ if(navigator.share){ await navigator.share({title:"Scaeli Daily",text:txt}); return; } }catch(e){ if(/abort/i.test(String(e&&e.name))) return; }
    try{ await navigator.clipboard.writeText(txt); toast("Invitación copiada: pegala en WhatsApp"); }catch(e){ window.open("https://wa.me/?text="+encodeURIComponent(txt),"_blank"); } },
  async gRece(p){ if(!grupo.gid) return; const me=(grupo.L||[]).find(x=>x.uid===yo())||{}; const rece={...(me.rece||{})}; rece[p]={n:((rece[p]||{}).n||0)+1,t:Date.now()}; await grupoBE.setMiembro(grupo.gid,{rece}); toast("Rezaste por su intención"); },
  gAliento(p){ sheet.al=sheet.al===p?null:p; renderSheetQuieto(); },
  gMas(p){ sheet.gmas=sheet.gmas===p?null:p; renderSheetQuieto(); },
  gTab(p){ if(!sheet||sheet.view!=="grupo"){ ACC.grupoEn(p); return; } sheet.gt=p; if(p==="muro") lsSet("daily_muro_visto",Date.now()); renderSheetQuieto(); const s=document.querySelector("#sheet .scroll"), t=s&&s.querySelector(".gtabs"); if(s&&t){ const y=t.offsetTop-s.offsetTop; if(s.scrollTop>y) s.scrollTop=y; } if(p==="muro") chatAbajo(); },
  mRec(){ sheet.mrec=!sheet.mrec; renderSheetQuieto(); chatAbajo(); }, mMas(){ sheet.mver=(sheet.mver||40)+40; renderSheetQuieto(); },
  mSel(p){ sheet.msel=sheet.msel===p?null:p; renderSheetQuieto(); },
  encNuevo(){ if(!grupo.gid) return; openSheet({view:"encuentro"}); },
  async encVoy(p){ const m=gExtra.find(x=>x.id===p); if(!m||!grupo.gid) return; const on=!(m.a||{})[yo()]; try{ await grupoBE.amenMsg(grupo.gid,p,on); toast(on?"Anotado: vas":"Listo, ya no figurás"); }catch(e){ toast("No se pudo guardar"); } },
  async encBorrar(p){ if(!grupo.gid) return; if(!(await confirmar("¿Borrar el encuentro?","Se borra para todo el grupo.","Borrar"))) return; try{ await grupoBE.borrarMsg(grupo.gid,p); toast("Encuentro borrado"); }catch(e){ toast("No se pudo borrar"); } },
  gCantos(){ openSheet({view:"cancionero",cat:"grupo"}); },
  async mRecOk(p){ const t=RECORDATORIOS[+p]; if(!t||!grupo.gid) return; sheet.mrec=false; await muroEscribir(t,"rec"); },
  async mAmen(p){ const m=muro.find(x=>x.id===p); if(!m||!grupo.gid) return; const on=!(m.a||{})[yo()]; try{ await grupoBE.amenMsg(grupo.gid,p,on); }catch(e){ toast("No se pudo guardar"); } },
  async mBorrar(p){ if(!grupo.gid) return; try{ await grupoBE.borrarMsg(grupo.gid,p); }catch(e){ toast("No se pudo borrar"); } },
  async gBloquear(uid){ const x=(grupo.L||[]).find(y=>y.uid===uid)||{}; if(!(await confirmar("¿Bloquear a "+(x.n||"esta persona")+"?","No vas a ver sus mensajes, su intención, su actividad ni sus alientos. No se le avisa. Si te molestó algo, también podés reportarlo.","Bloquear"))) return;
    await backend.setDoc("daily_settings/profile",{...(profile||{}),bloq:{...bloq(),[uid]:{n:String(x.n||"").slice(0,24),t:Date.now()}}}); toast("Bloqueado"); renderSheetQuieto(); },
  async gDesbloquear(uid){ const b={...bloq()}; delete b[uid]; await backend.setDoc("daily_settings/profile",{...(profile||{}),bloq:b}); toast("Desbloqueado"); renderSheetQuieto(); },
  async mReportar(p){ if(!grupo.gid) return; try{ await grupoBE.reportarMsg(grupo.gid,p); toast("Mensaje reportado y ocultado"); }catch(e){ toast("No se pudo reportar"); } },
  gPortadaQuitar(){ if(!grupo.gid) return; grupoBE.setMeta(grupo.gid,{portada:null}).then(()=>toast("Portada quitada")).catch(()=>toast("No se pudo quitar")); },
  async gAlientoOk(p){ const [u2,i]=String(p).split("|"); const me=(grupo.L||[]).find(x=>x.uid===yo())||{}; const al={...(me.al||{})}; al[u2]=[+i,Date.now()]; sheet.al=null; await grupoBE.setMiembro(grupo.gid,{al}); toast("Aliento enviado"); },
  async gReportar(p){ if(!(await confirmar("¿Reportar esta intención?","Se oculta para vos; si dos personas la reportan, se oculta para todos.","Reportar"))) return; const me=(grupo.L||[]).find(x=>x.uid===yo())||{}; const rep={...(me.rep||{})}; rep[p]=1; await grupoBE.setMiembro(grupo.gid,{rep}); toast("Intención ocultada"); },
  async gEchar(p){ const x=(grupo.L||[]).find(y=>y.uid===p); if(!x||!(await confirmar("¿Sacar a "+x.n+" del grupo?","Puede volver a entrar con el código.","Sacar"))) return; try{ await grupoBE.echar(grupo.gid,p); toast("Listo"); }catch(e){ toast("No se pudo"); } },
  async gSalir(){ if(!(await confirmar("¿Salir del grupo?","Dejás de ver el chat y las intenciones del grupo; podés volver con el código.","Salir","Quedarme"))) return; const gid=grupo.gid; try{ await grupoBE.salir(gid); }catch(e){} const sig=await grupoDejar(); grupoCerrar(); if(sig){ grupoAbrir(sig.gid); openSheet({view:"grupo"}); toast("Saliste del grupo · ahora ves «"+(sig.n||sig.gid)+"»"); } else { closeSheet(); toast("Saliste del grupo"); } },
  async gCambiar(p){ if(p===grupo.gid) return; const x=gOtros.find(y=>y.gid===p); if(!x) return; await grupoEntrar(p,x.n); grupoAbrir(p); if(sheet) renderSheet(); },
  gOtro(){ if(!esPlus()){ openSheet({view:"plus",desde:"grupos"}); return; } openSheet({view:"grupo",nuevo:1}); },
  async gUnirme(p){ const gid=String(p||"").toUpperCase().trim(); if(!gid) return; let G=null; try{ G=await grupoBE.leer(gid); }catch(e){} if(!G){ sheet.err="No encontramos un grupo con ese código."; sheet.m="codigo"; renderSheet(); return; }
    if(G.tipo){ sheet.err="Ese código es de un grupo de Scaeli Fit."; sheet.m="codigo"; renderSheet(); return; }
    if(gid===grupo.gid||gOtros.some(x=>x.gid===gid)){ lsSet("daily_grupo_inv",null); if(gid!==grupo.gid) await ACC.gCambiar(gid); toast("Ya estás en «"+G.n+"»"); openSheet({view:"grupo"}); return; }
    if(grupo.gid&&grupo.meta&&!esPlus()&&misGrupos()>=GRUPOS_GRATIS){ lsSet("daily_grupo_inv",null); openSheet({view:"plus",desde:"grupos"}); toast("Para estar en más de "+GRUPOS_GRATIS+" grupos, Scaeli+"); return; }
    if(misGrupos()>=GRUPOS_PLUS){ toast("Ya estás en "+GRUPOS_PLUS+" grupos: salí de uno primero"); return; }
    try{ await grupoBE.setMiembro(gid,miFicha()); }catch(e){ sheet.err="No se pudo entrar. Revisá la conexión."; sheet.m="codigo"; renderSheet(); return; } await grupoEntrar(gid,G.n); lsSet("daily_grupo_inv",null); toast("¡Bienvenido a "+G.n+"!"); openSheet({view:"grupo"}); },
  anio(){ openSheet({view:"anio",i:0,full:1}); }, anioIr(p){ if(!sheet||sheet.view!=="anio") return; const n=(sheet.i||0)+(+p); if(n<0) return; if(sheet.S&&n>=sheet.S.length){ closeSheet(); return; } sheet.i=n; renderSheet(); },
  async anioCompartir(){ if(!sheet||!sheet.D) return; sheet.pausa=1; clearTimeout(sheet.timer); try{ const b=await anioImagen(sheet.D); const f=new File([b],"mi-anio-con-dios-"+sheet.D.anio+".png",{type:"image/png"});
      if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:"Mi año con Dios",text:"Mi año con Dios en Scaeli Daily"}); }
      else { const a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=f.name; a.click(); toast("Imagen guardada"); } }catch(e){ if(!/abort/i.test(String(e&&e.name))) toast("No se pudo compartir"); } },
  libros(p){ openSheet({view:"libros",lt:p==="docs"?"docs":"libros"}); }, libTab(p){ sheet.lt=p; renderSheetQuieto(); },
  catecismo(){ if(!esPlus()){ openSheet({view:"plus",desde:"catecismo"}); return; } openSheet({view:"catecismo"}); },
  catOtra(){ sheet.n=(sheet.n||0)+1; renderSheet(); }, catLeida(){ lsSet("daily_cat_leida",hoy()); toast("Formación de hoy, hecha"); renderSheetQuieto(); render(); }, libAbrir(p){ openSheet({view:"libro",p,m:"caps"}); },
  libIr(p){ const [id,c]=String(p).split("|"); const L=LIBROS.find(x=>x.id===id); if(!L) return; const n=Math.max(0,+c); libMarcar(id,n,LIB[id]&&n>=LIB[id].caps.length-1?1:0); openSheet({view:"libro",p:id,m:"leer",c:n}); },
  async bibliAddLeer(){ await ACC.bibliAdd("Leer diez minutos de un libro espiritual"); },
  biblioteca(p){ openSheet({view:"biblioteca",a:p||"",v:""}); }, bibliFiltro(p){ const [k,v]=String(p).split("|"); sheet[k]=v; renderSheetQuieto(); },
  async bibliAdd(p){ const x=BIBLIOTECA.find(y=>y.t===p); if(!x||yaEnRutina(x.t)) return; if(!x.d&&habTope()) return; const r={diarias:[...(rutina.diarias||[])],habitos:[...(rutina.habitos||[])]};
    if(x.d) r.diarias.push({id:newId("d"),t:x.t,v:x.v}); else r.habitos.push({id:newId("h"),t:x.t,v:x.v}); await backend.setDoc("daily_settings/rutina",r); toast((x.d?"Diaria agregada: ":"Hábito agregado: ")+x.t); renderSheetQuieto(); },
  async habSugerido(p){ if(habTope()) return; const [v,...t]=String(p).split("|"); const tx=t.join("|"); const r={diarias:[...(rutina.diarias||[])],habitos:[...(rutina.habitos||[]),{id:newId("h"),t:tx,v}]}; await backend.setDoc("daily_settings/rutina",r); toast("Hábito agregado: "+tx); },
  async habVirtud(p){ const [id,v]=String(p).split("|"); const r={diarias:[...(rutina.diarias||[])],habitos:(rutina.habitos||[]).map(h=>h.id===id?{...h,v}:h)}; await backend.setDoc("daily_settings/rutina",r); },
  biblia(){ openSheet({view:"biblia",m:"libros"}); },
  /* 2.8: cambia la traducción de la Biblia y de las lecturas (queda en el dispositivo) */
  tradSet(p){ if(!TRADS[p]||p===trad()) return; try{ localStorage.setItem("daily_trad",p); }catch(e){}
    BIB.idx=null; BIB.lib={}; BIB.cargando={}; evTrad(evHoy); Object.keys(evOtros).forEach(f=>evTrad(evOtros[f]));
    bibIndice().then(()=>{ if(sheet&&sheet.view==="biblia"&&sheet.b){ const b=BIB.idx.find(x=>x.id===sheet.b); if(!b||(sheet.c||1)>b.k){ sheet.m="libros"; sheet.b=null; } } renderSheet(); }).catch(()=>{});
    toast("Traducción: "+TRADS[p][1]); render(); if(sheet) renderSheet(); },
  bibLibro(p){ const b=BIB.idx&&BIB.idx.find(x=>x.id===p); if(!b) return; if(b.k===1) bibAbrir(p,1); else { sheet.m="caps"; sheet.b=p; renderSheet(); } bibLibro(p).catch(()=>{}); },
  bibCaps(p){ sheet.m="caps"; sheet.b=p; renderSheet(); },
  bibIr(p){ const [b,c,v]=String(p).split("|"); bibAbrir(b,+c,+(v||0)); },
  bibVolver(){ sheet.m="libros"; sheet.res=null; renderSheet(); },
  exConf(){ const h=hojaLeer(); if(!h.u){ const u=confHace(); if(u) h.u=u; } openSheet({view:"exConf",p:0,h,full:1,modo:h.modo||"vida",ninos:!!h.ninos}); },
  confNinosF(p){ hojaNotas(); sheet.ninos=p==="1"; sheet.h.ninos=sheet.ninos; hojaGuardar(sheet.h); renderSheet(); },
  hojaVer(){ hojaNotas(); sheet.p=exLista().length+1; renderSheet(); },
  async hojaPDF(){ hojaNotas(); if(!esPlus()){ openSheet({view:"plus",desde:"pdf"}); return; }   // 2.13: el PDF es de Scaeli+
    try{ const {pdfTexto}=await import("./pdf.js"); const f="Para confesarme.pdf", blob=pdfTexto(hojaBloques(sheet.h),"Para confesarme",await logoRGB());
      const file=typeof File!=="undefined"?new File([blob],f,{type:"application/pdf"}):null;
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file],title:"Para confesarme"}); return; }catch(e){ if(e&&e.name==="AbortError") return; } }
      const u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=f; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); toast("Listo: la hoja quedó en Descargas"); }
    catch(e){ toast("No se pudo armar el PDF. Probá de nuevo"); } },
  hojaPaso(p){ hojaNotas(); sheet.p=Math.max(0,Math.min(exLista().length+1,sheet.p+(+p))); renderSheet(); },
  confModo(p){ hojaNotas(); sheet.modo=p; sheet.h.modo=p; hojaGuardar(sheet.h); renderSheet(); },
  hojaQ(p){ hojaNotas(); const k=exLista()[sheet.p-1].n, i=+p, m=sheet.h.m[k]||(sheet.h.m[k]=[]); const j=m.indexOf(i); if(j>=0) m.splice(j,1); else m.push(i); m.sort((a,b)=>a-b); hojaGuardar(sheet.h); renderSheet(); },
  async hojaBorrar(){ try{ localStorage.removeItem(HOJA_K); }catch(e){} sheet.h={m:{},n:{},u:""}; sheet.p=0; if(await confirmar("¿Ya te confesaste?",sobrio()?"Si hoy te confesaste, lo marcamos en tu día.":"Si hoy te confesaste, lo marcamos y el ánimo vuelve a 100.","Sí, me confesé","Solo borrar")) await marcar("cj"); renderSheet(); toast("Hoja borrada"); }, confNinos(p){ sheet.ninos=p==="1"; renderSheet(); },
  misa(){ openSheet({view:"misa"}); }, async misaOk(){ await marcar("misa"); closeSheet(); amenToast("misa"); },
  cerrar(){ if(rosEnCurso()) ACC.rosSalir(); else { notaAuto(); closeSheet(); } },
  atras(){ if(rosEnCurso()){ ACC.rosSalir(); return; } notaAuto(); if(!hojaAtras()) closeSheet(); },
  cerrarTodo(){ if(rosEnCurso()){ ACC.rosSalir(); return; } notaAuto(); closeSheet(); },
  async rosSalir(){ const P=PJ.normal(profile||{}), r=rosario, M=r&&MISTERIOS[r.set], q=P.sx==="f"?"¿Estás segura?":"¿Estás seguro?";
    const donde=r&&r.fase==="decena"&&M?"en el "+["primer","segundo","tercer","cuarto","quinto"][r.mis]+" misterio":"donde lo dejaste";
    if(await confirmar(q,"Tu Rosario queda guardado "+donde+" y podés seguir hoy desde ahí.","Salir","Seguir rezando")) closeSheet(); },
  async fondoSet(p){ const F=FONDOS.find(x=>x[0]===p); if(!F) return; if(!fondoLibre(F,nivelDe(),logros())){ if(F[2][0]==="plus") ACC.plus(); else toast("Todavía no: "+F[2][2]); return; } await backend.setDoc("daily_settings/profile",{...(profile||{}),fondo:p}); toast("Fondo: "+F[1]); },
  fondoElegir(){ openSheet({view:"fondo"}); },
  comoFunciona(){ openSheet({view:"comofunciona"}); },
  hoyEditar(){ openSheet({view:"hoyEdit"}); },
  async hoyFijar(p){ const L=hoyW().filter(k=>k!==p).concat([p]); await hoyGuardar(L); toast("Listo: está en Hoy"); },
  async hoyQuitar(p){ await hoyGuardar(hoyW().filter(k=>k!==p)); },
  async hoyAuto(p){ const N=((profile||{}).hoyNo||[]), L=N.includes(p)?N.filter(k=>k!==p):N.concat(p); const pr={...(profile||{}),hoyNo:L}; profile=pr; await backend.setDoc("daily_settings/profile",pr); if(sheet&&sheet.view==="hoyEdit") renderSheetQuieto(); render(); },
  lucha(){ openSheet({view:"lucha"}); },
  vicSos(p){ openSheet({view:"vicsos",p}); },
  async vicAdd(p){ const L=vicList(); if(L.some(v=>v.id===p)) return; if(L.length>=1&&!esPlus()){ openSheet({view:"plus",desde:"lucha"}); return; } await vicGuardar(L.concat({id:p,ini:hoy()})); toast("Empezó tu lucha. Hoy es el día 0: cada día sin caer suma."); renderSheetQuieto(); render(); },
  async vicPropio(){ const e=$("#vicPropio"), n=(e&&e.value||"").trim().slice(0,40); if(!n){ toast("Escribí contra qué querés luchar"); return; }
    if(vicList().length>=1&&!esPlus()){ openSheet({view:"plus",desde:"lucha"}); return; }
    await vicGuardar(vicList().concat({id:"x"+Date.now().toString(36),n,ini:hoy()})); toast("Empezó tu lucha. Hoy es el día 0."); renderSheetQuieto(); render(); },
  async vicQuitar(p){ const L=vicList(), v=L.find(x=>x.id===p); if(!v) return; await vicGuardar(L.filter(x=>x.id!==p)); toast("Dejaste de contar «"+vicNom(v)+"»",async()=>{ await vicGuardar(vicList().concat(v)); if(sheet&&sheet.view==="lucha") renderSheetQuieto(); render(); }); renderSheetQuieto(); render(); },
  async vicResisti(p){ const x=(dayOf(hoy()).vc||{})[p], v=vicList().find(y=>y.id===p); if(!v) return;
    if(x===1){ await vicDia(p,0); toast("Marca sacada"); } else { await vicDia(p,1); const S=vicStats(v); toast("¡Bien! Hoy resististe. "+S.racha+" "+(S.racha===1?"día":"días")+" sin caer.",()=>vicDia(p,0)); }
    if(sheet&&sheet.view==="vicsos") ACC.lucha(); else renderSheetQuieto(); },
  tienda(){ openSheet({view:"tienda"}); },
  async tiendaComprar(p){ const [t,id]=String(p).split(":"), B=bolsa(); let precio=0, nom="", poc=null;
    if(t==="poc"){ poc=TIENDA_POC.find(y=>y[0]===id); if(!poc) return; precio=poc[3]; nom=poc[1]; if(B.c>=B.max&&!B.cero){ toast("Ya tenés todos los corazones"); return; } }
    else if(t==="ros"||t==="ac"){ precio=(t==="ros"?TIENDA_ROS:TIENDA_AC)[id]; if(!precio) return; if(tengo(p)){ toast("Ya lo tenés"); return; } if(soloPlus(p)&&!esPlus()){ openSheet({view:"plus",desde:"tienda"}); return; } nom=premioNom(p); }
    else if(t==="fon"){ precio=TIENDA_FON[id]; if(!precio) return; if(tengo(p)){ toast("Ya lo tenés"); return; } nom="Fondo "+((FONDOS.find(y=>y[0]===id)||[])[1]||"").toLowerCase(); }
    else if(t==="prem"){ const x=premList().find(y=>y.id===id); if(!x) return; precio=x.c; nom=x.t; }
    else return;
    if(B.monedas<precio){ toast("Te faltan "+(precio-B.monedas)+" monedas"); return; }
    const patch={gasto:gastoDe()+precio}; if(poc) patch.poc=(Array.isArray((profile||{}).poc)?profile.poc:[]).concat({f:hoy(),n:poc[4]}).slice(-60);
    await perfilSet(patch);
    if(t==="ros"||t==="ac"||t==="fon"){ premios={items:[...new Set([...(premios.items||[]),p])],vis:premios.vis||[]}; await backend.setDoc("daily_settings/premios",premios); acentoAplicar(); }
    toast(t==="fon"?"Es tuyo: "+nom.toLowerCase()+". Ya lo podés usar.":t==="prem"?"¡Disfrutalo! · "+nom:t==="poc"?nom+": listo"+vidaToast():"Es tuyo: "+nom.toLowerCase()+". Lo elegís en Yo."); renderSheetQuieto(); render(); },
  tiendaTab(p){ if(!sheet||sheet.view!=="tienda") return; sheet.tab=TIENDA_TABS.some(x=>x[0]===p)?p:"pj"; renderSheetQuieto(); },
  async premIdea(p){ const x=PREM_IDEAS[+p]; if(!x) return; await perfilSet({prem:premList().concat({id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:x[0],c:x[1]}).slice(-20)}); toast("Premio agregado: "+x[0]); renderSheetQuieto(); },
  async premAdd(){ const t=(($("#premT")||{}).value||"").trim().slice(0,40), c=Math.round(+(($("#premC")||{}).value)||0);
    if(!t){ toast("Escribí cuál es el premio"); return; } if(c<5||c>5000){ toast("El precio va de 5 a 5000 monedas"); return; }
    await perfilSet({prem:premList().concat({id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t,c}).slice(-20)}); toast("Premio agregado"); renderSheetQuieto(); },
  async premQuitar(p){ const x=premList().find(y=>y.id===p); if(!x) return; await perfilSet({prem:premList().filter(y=>y.id!==p)}); toast("Sacaste «"+x.t+"»",async()=>{ await perfilSet({prem:premList().concat(x)}); if(sheet&&sheet.view==="tienda") renderSheetQuieto(); }); renderSheetQuieto(); },
  async vicCai(p){ const x=(dayOf(hoy()).vc||{})[p]; if(x===-1){ await vicDia(p,0); toast("Marca sacada"); } else { await vicDia(p,-1); toast("Caer no es el final. Mañana contás 1 y seguís."+(sobrio()?"":vidaToast()),()=>vicDia(p,0)); } renderSheetQuieto(); },
  async hoyMover(p){ const [k,dir]=String(p).split("|"), L=hoyW(), i=L.indexOf(k), j=i+(+dir); if(i<0||j<0||j>=L.length) return; [L[i],L[j]]=[L[j],L[i]]; await hoyGuardar(L); },
  async acompSet(p){ if(p!=="no"&&!esPlus()){ openSheet({view:"plus",desde:"personaje"}); return; } const pr={...(profile||{})}; if(p==="no"||pr.acomp===p) delete pr.acomp; else pr.acomp=p; await backend.setDoc("daily_settings/profile",pr); if(pr.acomp) toast("Te acompaña "+(ACOMPS.find(m=>m[0]===p)||["",""])[1]); },
  async pjSet(p){ const [c,v]=String(p).split("|"); const pr={...(profile||{})};
    if(((c==="cpelo"||c==="pant")&&v!=="base"||c==="prenda"&&PJ.PLUS_ROPA.includes(String(v).split(":")[0]))&&!esPlus()){ openSheet({view:"plus",desde:"personaje"}); return; }   // 2.13
    if(c==="sx"){ if((pr.sx||"m")===v) return; pr.sx=v; pr.prenda="base"; pr.peinado="base"; }
    else if(c==="acc") pr[v]=pr[v]?0:1;
    else pr[c]=/^(piel|pelo)$/.test(c)?+v:v;
    if(c==="prenda"&&consagrado(pr,pr.sx==="f"?"f":"m")&&!PRENDA_CONS.includes(String(v).split(":")[0])) return;
    if(c==="estado"){ const sx=pr.sx==="f"?"f":"m", cons=consagrado(pr,sx), t=String(pr.prenda||"base").split(":")[0], esC=PRENDA_CONS.includes(t);
      if(cons&&!esC){ pr.prenda=sx==="f"?"consagrada":(v==="sacerdote"?"clergyman":"sotana"); pr.peinado="base"; } else if(!cons&&esC){ pr.prenda="base"; pr.peinado="base"; } }
    await backend.setDoc("daily_settings/profile",pr); },
  async diaria(p){ const d=dayOf(hoy()); if(DIARIAS.some(x=>x[0]===p)){ await setDay(hoy(),{[p]:d[p]?0:1,t:Date.now()}); } else { const dd={...(d.dd||{})}; if(dd[p]) delete dd[p]; else dd[p]=1; await setDay(hoy(),{dd,t:Date.now()}); } },
  /* 2.14 (Lorenzo: «si lo toco sin querer, que se pueda deshacer; mejor uno por día»): un hábito se marca una vez por día;
     tocarlo de nuevo lo desmarca. Lo mismo la caída. */
  async habMas(p){ const f=view==="dia"?habFecha():hoy(), x=((dayOf(f).hb||{})[p])||{}, nom=(((rutina.habitos||[]).find(h=>h.id===p)||{}).t||"");
    if(x.p>0){ const n=x.p; await ACC.habAj(p+"|p|"+(-n)+"|"+f); toast("Desmarcado · "+nom,()=>ACC.habAj(p+"|p|"+n+"|"+f)); } else { await ACC.habAj(p+"|p|1|"+f); toast("Hecho · "+nom+(sobrio()?"":" · +"+XP.hab+" monedas"),()=>ACC.habAj(p+"|p|-1|"+f)); } if(view==="hoy") render(); },
  habDia(p){ const x=$(".habtira"), sl=x?x.scrollLeft:0; habDiaSel=p===hoy()?null:p; render(); const y=$(".habtira"); if(y) y.scrollLeft=sl; },
  habIr(p){ habEd=p; irA("dia"); requestAnimationFrame(()=>{ const e=document.querySelector('.hrow.h3 [data-a="habEd"][data-p="'+p+'"]'); if(e) e.scrollIntoView({block:"center"}); }); },
  irDia(){ irA("dia"); },
  async habMenos(p){ const f=view==="dia"?habFecha():hoy(), x=((dayOf(f).hb||{})[p])||{}, nom=(((rutina.habitos||[]).find(h=>h.id===p)||{}).t||"");
    if(x.m>0){ await ACC.habAj(p+"|m|"+(-x.m)+"|"+f); toast("Caída sacada · "+nom); } else { await ACC.habAj(p+"|m|1|"+f); toast("Caída anotada · "+nom+(sobrio()?"":vidaToast()),()=>ACC.habAj(p+"|m|-1|"+f)); } if(view==="hoy") render(); },
  rutEdit(){ editRut=!editRut; render(); },
  habEd(p){ habEd=habEd===p?null:p; render(); },
  async habAj(p){ const [id,k,dl,ff]=String(p).split("|"); const f=ff||(view==="dia"?habFecha():hoy()), d=dayOf(f), hb={...(d.hb||{})}, x={...(hb[id]||{})}; x[k]=Math.max(0,(x[k]||0)+(+dl)); hb[id]=x; await setDay(f,{hb,t:Date.now()}); },
  deshacer(){ const f=deshacerFn; deshacerFn=null; $("#toast").hidden=true; if(f) f(); },
  calMes(p){ calMes=new Date(calMes.getFullYear(),calMes.getMonth()+(+p),1); calForm=false; render(); },
  calDia(p){ calSel=p; calForm=false; render(); },
  calNuevo(){ calForm=true; render(); },
  async gcalCon(){ try{ const tok=await calendarioToken(); gcal={tok,exp:Date.now()+55*60e3}; try{ localStorage.setItem("daily_gcal",JSON.stringify(gcal)); }catch(e){} gcalEv={}; gcalCarga={}; gcalErr=""; render(); }catch(e){ gcalErr=(e&&e.message)||"No se pudo conectar."; render(); } },
  async rutDel(p){ const [t,id]=String(p).split("|"); const r={diarias:[...(rutina.diarias||[])],habitos:[...(rutina.habitos||[])]}; if(t==="d") r.diarias=r.diarias.filter(x=>x.id!==id); else r.habitos=r.habitos.filter(x=>x.id!==id); await backend.setDoc("daily_settings/rutina",r); },
  async propOk(p){ const x=propositos.find(q=>q.id===p); if(!x) return; x.ok=x.ok?0:1; x.d=hoy(); await backend.setDoc("daily_settings/propositos",{list:propositos}); },
  async propDel(p){ propositos=propositos.filter(q=>q.id!==p); await backend.setDoc("daily_settings/propositos",{list:propositos}); },
  async notaOk(){ const t=$("textarea[data-nota]"); if(!t) return; await setDay(hoy(),{nota:t.value.trim(),t:Date.now()}); toast("Guardado"); },
  async intDel(p){ intents.splice(+p,1); await backend.setDoc("daily_settings/intents",{list:intents}); },
  /* 2.11 · cada recordatorio con su interruptor y su hora; los mensajes del grupo; un aviso de prueba */
  async recTipo(k){ if(!recordatorios[k]) return; const on=!recordatorios[k].on; recordatorios={...recordatorios,[k]:{...recordatorios[k],on}}; await backend.setDoc("daily_settings/recordatorios",recordatorios); programarAvisos(); render();
    if(on&&!recordatorios.on) toast("Prendé «Avisos» para que te lleguen"); },
  async recAng(){ return ACC.recTipo("ang"); },
  async recGr(){ recordatorios={...recordatorios,gr:!recordatorios.gr}; await backend.setDoc("daily_settings/recordatorios",recordatorios); programarAvisos(); render(); },
  async avisoPrueba(){ try{ await avisosSyncYa(true); const it=await idToken(); const r=await fetch(AVISOS_URL+"/prueba",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+it},body:"{}"}); const j=await r.json();
    toast(j.ok?"Te mandamos un aviso: tiene que llegar en unos segundos":"No se pudo mandar el aviso. Apagá y prendé «Avisos» y probá de nuevo"); }catch(e){ toast("No se pudo mandar el aviso. Probá de nuevo con conexión"); } },
  async oraFav(p){ const o=TODAS_ORA()[+p]; if(!o) return; const F=oraFavs(), on=F.includes(o.n), N=on?F.filter(x=>x!==o.n):F.concat(o.n);
    profile={...(profile||{}),oraFav:N}; renderSheetQuieto(); toast(on?"Se quitó de favoritas":"Fijada arriba, en Favoritas"); await backend.setDoc("daily_settings/profile",{...(profile||{}),oraFav:N}); },
  async prefLat(){ await backend.setDoc("daily_settings/profile",{...(profile||{}),lat:!(profile&&profile.lat)}); },
  /* 2.10 · modo sobrio y ranking de grupos opcional (en la cuenta) */
  async sobrioSet(){ const on=!sobrio(); await backend.setDoc("daily_settings/profile",{...(profile||{}),sobrio:on}); toast(on?"Modo sobrio: solo la oración":"Volvió tu personaje"); },
  async rankOff(){ const off=!(profile&&profile.rankOff); await backend.setDoc("daily_settings/profile",{...(profile||{}),rankOff:off}); toast(off?"El ranking de grupos quedó oculto":"Se ve el ranking de grupos"); },
  modoVer(){ openSheet({view:"modo"}); },
  async modoElegir(p){ lsSet("daily_modo_visto","1"); const on=p==="sobrio"; closeSheet(); await backend.setDoc("daily_settings/profile",{...(profile||{}),sobrio:on}); toast(on?"Listo: Scaeli sobrio. Lo cambiás en Yo → Ajustes y más":"Listo: con personaje. Lo cambiás en Yo → Ajustes y más"); },
  /* 2.11: en la web, prender los avisos pide el permiso y suscribe este teléfono al servidor de avisos; apagarlos lo da de baja */
  async recOn(){ const local=backend&&backend.mode==="local"; let on=!recordatorios.on;
    if(esNativo()){ if(on&&!(await pedirPermisoAvisos())){ toast("Sin permiso para avisar: activalo en los ajustes del teléfono"); return; } }
    else if(pushFaltaInstalar()){ toast("En iPhone, primero agregá Scaeli a la pantalla de inicio (Compartir → Agregar a inicio) y abrila desde ahí"); return; }
    else if(!local&&AVISOS_URL){ if(recordatorios.on&&!pushOn()) on=true; if(on&&!(await pushEncender())) return; }
    else if(on&&"Notification" in window&&Notification.permission!=="granted"){ const r=await Notification.requestPermission(); if(r!=="granted"){ toast("Sin permiso para avisar"); return; } }
    recordatorios={...recordatorios,on}; await backend.setDoc("daily_settings/recordatorios",recordatorios); programarAvisos(); render();
    if(on&&!esNativo()&&!local&&AVISOS_URL) toast("Listo: los avisos te van a llegar aunque la app esté cerrada");
    if(!on&&!esNativo()&&!local){ lsSet("daily_push",null); try{ await pushDesactivar(); }catch(e){} } },
  palabra(){ openSheet({view:"palabra"}); },
  async palOk(){ const q=(document.getElementById("palQ")||{}).value||"", v=(document.getElementById("palV")||{}).value||""; const p=palDe(), cita=sheet.cita||palCita(p); const antes=palHecha(dayOf(hoy()));
    await setDay(hoy(),{pal:{r:cita,q:q.trim().slice(0,600),v:v.trim().slice(0,600),t:Date.now()},t:Date.now()}); closeSheet(); toast(q.trim()||v.trim()?(antes?"Guardado en Mis oraciones":"Amén · guardado en Mis oraciones"):"Amén"); grupoSync(); },
  album(){ openSheet({view:"album"}); }, albFiltro(p){ sheet.fr=p||""; renderSheetQuieto(); },
  figu(p){ openSheet({view:"figu",p}); },
  async sobreAbrir(){ const e=sobreEstado(); if(e.k!=="listo"){ toast(e.k==="hecho"?"Ya abriste el sobre de esta semana":e.k==="grupo"?"Para abrir sobres sumate a un grupo":"Te faltan días con Dios esta semana"); return; }
    const G=albGrupo(), sale=albSortear(G), nuevas=sale.filter((id,i)=>!G[id]&&sale.indexOf(id)===i), ahora=Math.round(Date.now()/1000);
    album.c={...(album.c||{})}; album.t={...(album.t||{})}; sale.forEach(id=>{ album.c[id]=(album.c[id]||0)+1; if(!album.t[id]) album.t[id]=ahora; }); album.ab=[...(album.ab||[]),semanaDe()].slice(-60); await albGuardar(); if(nuevas.length) actRegistrar("alb",nuevas.map(id=>CARTA[id].n).join(", ")); openSheet({view:"sobre",full:1,sale,nuevas}); },
  sobreRasgar(){ if(!sheet||sheet.view!=="sobre") return; sheet.abierto=1; renderSheet(); },
  diploma(){ if(Object.keys(albGrupo()).length<CARTAS.length) return; openSheet({view:"diploma",full:1}); },
  async premUsar(p){ const [t,id]=String(p).split(":"); if(!tengo(p)) return; if(soloPlus(p)&&!esPlus()){ openSheet({view:"plus",desde:"tienda"}); return; } await backend.setDoc("daily_settings/profile",{...(profile||{}),[t==="ros"?"ros":"acento"]:id}); toast(t==="ros"?"Vas a rezar con el "+premioNom(p).toLowerCase():"Listo: "+premioNom(p).toLowerCase()); },
  premInfo(p){ if(soloPlus(p)){ openSheet({view:"plus",desde:"tienda"}); return; } toast(premioNom(p)+": premio semanal (7 días con Dios, las misiones 5 días o la meta del grupo). También lo comprás en la Tienda."); },
  pjIr(){ irA("yo"); setTimeout(()=>{ const e=document.getElementById("pjsec"); if(e) e.scrollIntoView({behavior:"smooth",block:"start"}); },60); },
  tema(){ const claro=document.documentElement.getAttribute("data-theme")==="light"; if(claro) document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme","light"); try{ localStorage.setItem("daily_theme",claro?"dark":"light"); }catch(e){} render(); },
  exportar(){ exportar(); }, importar(){ $("#impFile").click(); },
  borrar(p){ openSheet({view:"borrar",p}); },
  async borrarOk(){ if(!sheet||sheet.busy) return; sheet.busy=true; sheet.err=""; renderSheet();
    try{ if(grupo.gid&&grupoBE){ try{ await grupoBE.salir(grupo.gid); }catch(e){} grupoCerrar(); } if(backend.mode==="local"){ await backend.borrarCols(COLS); try{ localStorage.removeItem("daily_invitado"); }catch(e){} invitado=false; closeSheet(); endSession(); toast("Datos borrados"); return; }
      if(sheet.p==="cuenta"){ await borrarCuenta(backend,COLS); invitado=false; closeSheet(); endSession(); toast("Tu cuenta fue borrada"); return; }
      await backend.borrarCols(COLS); closeSheet(); toast("Datos de Daily borrados"); }
    catch(e){ sheet.busy=false; sheet.err=(e&&e.message)||"No se pudo borrar. Probá de nuevo."; renderSheet(); } }
};
document.addEventListener("click",e=>{ const b=e.target.closest("button,a[data-a]"); if(!b) return;
  if(b.id==="login"||b.id==="loginApple"){ const q=b.dataset.q||"google"; b.disabled=true; setStatus(q==="apple"?"Abriendo Apple…":"Abriendo Google…"); login(q).then(()=>setStatus("Entrando…")).catch(err=>{ setStatus(err&&err.message||"No se pudo entrar. Probá de nuevo.",true); b.disabled=false; }); return; }
  if(b.id==="invitado"){ invitado=true; try{ localStorage.setItem("daily_invitado","1"); }catch(e){} startSession({uid:"local",displayName:""},true); return; }
  if(b.id==="logout"){ invitado=false; try{ localStorage.removeItem("daily_invitado"); }catch(e){} if(backend&&backend.mode==="local"){ endSession(); } else logout(); return; }
  if(b.dataset.view){ if(b.dataset.view==="grupo"&&enGrupo()){ ACC.grupoEn("muro"); return; } irA(b.dataset.view); return; }   /* 2.14: Grupo abre directo el chat */
  const a=b.dataset.a; if(a&&ACC[a]){ e.preventDefault(); ACC[a](b.dataset.p); } });
async function muroEscribir(t,tipo){ t=String(t||"").trim().slice(0,CHAT_MAX); if(!t||!grupo.gid||!grupoBE.escribir) return; if(!limpio(t)){ toast("Elegí otras palabras"); return; }
  const ult=muro.find(m=>m.u===yo()); if(ult&&Date.now()-ult.t<2000&&!tipo){ toast("Esperá un momento antes de escribir de nuevo"); return; }
  try{ const ref=await grupoBE.escribir(grupo.gid,{n:miFicha().n,tx:t.slice(0,140),...(t.length>140?{tl:t}:{}),...(tipo?{tipo}:{})}); avisarGrupo(grupo.gid,ref); lsSet("daily_muro_visto",Date.now()); chatAbajo(); }catch(e){ toast("No se pudo enviar"); } }
async function portadaSubir(file){ if(!file||!grupo.gid) return; try{ const url=await new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=no; r.readAsDataURL(file); });
    const img=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=url; });
    const W=800, H=450, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"); const k=Math.max(W/img.width,H/img.height), w=img.width*k, h=img.height*k; x.drawImage(img,(W-w)/2,(H-h)/2,w,h);
    let q=.82, out=c.toDataURL("image/jpeg",q); while(out.length>260000&&q>.4){ q-=.1; out=c.toDataURL("image/jpeg",q); }
    await grupoBE.setMeta(grupo.gid,{portada:out}); toast("Portada cambiada"); }catch(e){ toast("No se pudo usar esa foto"); } }
document.addEventListener("submit",e=>{ const f=e.target; if(!f.dataset.f) return; e.preventDefault();
  if(f.dataset.f==="canto"){ CANC.guardarForm(f); return; }
  if(f.dataset.f==="muro"){ const inp=f.querySelector("input"), t=inp.value; inp.value=""; const rec=!!(sheet&&sheet.mrec); if(rec){ sheet.mrec=false; if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); } chatFoco=!rec; muroEscribir(t,rec?"rec":undefined); return; }   /* 2.5: en el chat el teclado queda abierto para seguir escribiendo */
  if(f.dataset.f==="encuentro"){ encGuardar(f); return; }
  if(f.dataset.f==="plusCodigo"){ const c=String((f.querySelector("input")||{}).value||"").trim().toUpperCase(); if(esNativo()){ toast("Los códigos se canjean desde la web."); return; }
    if(!plusBE){ toast("Para canjear un código, entrá con tu cuenta."); return; } (async()=>{ const r=await plusBE.canjear(c); if(r.ok){ lsSet("daily_plus_como_gratis",null); toast("Scaeli+ activado"+(r.doc.until?" hasta el "+fLarga(r.doc.until).replace(/^\w+ /,""):"")+". Vale también en Scaeli Fit."); } else toast(r.msg); renderSheet(); render(); })(); return; }
  if(f.dataset.f==="grupoCrear"){ const n=String((f.querySelector("input")||{}).value||"").trim().slice(0,40); if(!n) return; if(!limpio(n)){ toast("Elegí otro nombre"); return; }
    if(grupo.gid&&grupo.meta&&!esPlus()&&misGrupos()>=GRUPOS_GRATIS){ openSheet({view:"plus",desde:"grupos"}); return; } if(misGrupos()>=GRUPOS_PLUS&&grupo.gid){ toast("Ya estás en "+GRUPOS_PLUS+" grupos: salí de uno primero"); return; }
    (async()=>{ try{ const gid=await grupoBE.crear(n,miFicha()); await grupoEntrar(gid,n); toast("Grupo creado · código "+gid); openSheet({view:"grupo"}); }catch(e){ toast("No se pudo crear el grupo."); } })(); return; }
  if(f.dataset.f==="grupoUnirse"){ const c=String((f.querySelector("input")||{}).value||"").toUpperCase().replace(/[^A-Z0-9]/g,""); if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); ACC.gUnirme(c); return; }
  if(f.dataset.f==="grupoInt"){ const t=String((f.querySelector("input")||{}).value||"").trim().slice(0,80); if(t&&!limpio(t)){ toast("Elegí otras palabras"); return; } if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); grupoBE.setMiembro(grupo.gid,{int:t,it:t?Date.now():0}).then(()=>toast(t?"Intención guardada":"Intención borrada")).catch(()=>toast("No se pudo guardar")); return; }
  if(f.dataset.f==="bibBuscar"){ const q=($("#bibQ")||{}).value||""; if(!q.trim()) return; const r=bibReferencia(q); if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
    if(r){ sheet.q=""; bibAbrir(r.b,r.c,r.v); } else bibBuscarPalabra(q.trim()); return; } const F=new FormData(f); if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); dirty=true;
  if(f.dataset.f==="prop"){ const t=String(F.get("t")||"").trim(); if(t){ propositos.push({id:newId("p"),t,f:String(F.get("f")||"").trim(),hr:String(F.get("hr")||"").trim(),d:hoy()}); backend.setDoc("daily_settings/propositos",{list:propositos}); programarAvisos(); } f.reset(); }
  if(f.dataset.f==="evento"){ const t=String(F.get("t")||"").trim(), hi=String(F.get("hi")||""), hf=String(F.get("hf")||""); if(!t) return;
    const tz=Intl.DateTimeFormat().resolvedOptions().timeZone; const body={summary:t};
    if(hi){ const a=new Date(calSel+"T"+hi), b=hf?new Date(calSel+"T"+hf):new Date(a.getTime()+60*60e3); body.start={dateTime:a.toISOString(),timeZone:tz}; body.end={dateTime:b.toISOString(),timeZone:tz}; }
    else { body.start={date:calSel}; body.end={date:addDays(calSel,1)}; }
    gcalPedir("calendars/primary/events",{method:"POST",body:JSON.stringify(body)}).then(()=>{ calForm=false; delete gcalCarga[calSel.slice(0,7)]; delete gcalEv[calSel.slice(0,7)]; toast("Evento guardado en Google Calendar"); render(); }).catch(e=>{ gcalErr=e.message; render(); }); return; }
  if(f.dataset.f==="diaria"||f.dataset.f==="habito"){ const t=String(F.get("t")||"").trim(); if(t&&!(f.dataset.f==="habito"&&habTope())){ const r={diarias:[...(rutina.diarias||[])],habitos:[...(rutina.habitos||[])]}; (f.dataset.f==="diaria"?r.diarias:r.habitos).push(f.dataset.f==="diaria"?{id:newId("d"),t}:{id:newId("h"),t,v:virtudSugerida(t)}); backend.setDoc("daily_settings/rutina",r); } f.reset(); }
  if(f.dataset.f==="int"){ const t=String(F.get("t")||"").trim(); if(t){ intents.push(t); backend.setDoc("daily_settings/intents",{list:intents}); } f.reset(); } });
document.addEventListener("change",e=>{ const t=e.target; if(t.id==="impFile"&&t.files[0]) importar(t.files[0]);
  if(t.id==="gPortada"&&t.files[0]){ portadaSubir(t.files[0]); t.value=""; }
  if(t.dataset.rec){ const k=t.dataset.rec; if(recordatorios[k]&&/^\d\d:\d\d$/.test(t.value)){ recordatorios={...recordatorios,[k]:{...recordatorios[k],h:t.value}}; backend.setDoc("daily_settings/recordatorios",recordatorios); } }
  if(t.dataset.nombre!==undefined){ backend.setDoc("daily_settings/profile",{...(profile||{}),nombre:t.value.trim()}); }
  if(t.dataset.ex){ sheet.ex[t.dataset.ex]=t.value; } });
document.addEventListener("input",e=>{ const t=e.target; if(t.dataset.ex) sheet.ex[t.dataset.ex]=t.value;
  if((t.id==="hojaN"||t.id==="hojaU")&&sheet&&sheet.h) hojaNotas();
  if(t.id==="orTxt"&&sheet) sheet.otxt=t.value;
  if((t.id==="orQ"||t.id==="diaQ"||t.id==="cancQ")&&sheet){ const id=t.id; sheet.q=t.value; const pos=t.selectionStart; sheet.top=false; renderSheet(); sheet.top=true; const n=$("#"+id); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} } }
  if(t.id==="novQ"&&sheet){ sheet.q=t.value; const pos=t.selectionStart; sheet.top=false; renderSheet(); sheet.top=true; const n=$("#novQ"); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} } }
  if(t.id==="salQ"&&sheet){ sheet.q=t.value; const pos=t.selectionStart; renderSheet(); const n=$("#salQ"); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} } }
  if(t.id==="lecTxt"&&sheet) sheet.ltxt=t.value; });
document.addEventListener("focusout",()=>{ if(dirty){ dirty=false; setTimeout(()=>{ if(!typing()) renderNow(); },50); } });
$("#scrim").addEventListener("click",()=>ACC.cerrar());
document.addEventListener("toggle",e=>{ const d=e.target; if(sheet&&d&&d.classList&&d.classList.contains("camtodo")) sheet.todo=d.open; },true);
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&sheet&&!document.querySelector(".dlg")) ACC.cerrar(); });
try{ if(localStorage.getItem("daily_theme")==="light") document.documentElement.setAttribute("data-theme","light"); }catch(e){}
/* 2.3: avisos de actualización (Lorenzo: «cada vez que actualicemos la app tiene que aparecer un aviso, ya que la están usando personas»).
   1) Con la app abierta: si llega una versión nueva (el service worker nuevo toma el control), un aviso fijo «Hay una versión nueva · Actualizar».
   2) Al abrir la versión nueva: una vez, la hoja «Novedades» con lo que cambió desde la última que viste (NOVEDADES, la más nueva primero).
   En cada versión nueva hay que sumar su entrada acá (t38 lo comprueba). */
const NOVEDADES=[   /* 2.4 (Lorenzo: «presentemos lo más importante, no cosas mínimas»): pocas líneas por versión, solo lo que alguien notaría; una versión de arreglos lleva [] y no abre el aviso */
  ["2.56.1",["Todos los tonos de piel quedan parejos, en todas las edades: se tiñen la cara entera (también la oreja, el mentón y las líneas de los ojos), el cuello, los brazos, las manos y las piernas.","La ropa ya no cambia de color con la piel: el abrigo, la túnica del pastor, la capa del peregrino y el short del niño quedan como son.","Con pelo rubio y piel oscura ya no se ven las orejas amarillas.","El pelo ondulado (y algún otro peinado) ya no se ve cortado arriba.","Cuando sale una versión nueva, la app la toma entera de una vez, sin mezclar dibujos viejos."]],
  ["2.56",["La música para rezar sigue sonando aunque salgas de la app o bloquees el celular, y se maneja desde la pantalla bloqueada.","El cuello del varón, derecho y unido a la cabeza con todos los peinados y todos los tonos de piel."]],
  ["2.55",["Tienda nueva: Especiales, con la ropa de la temporada, trajes de santos y fondos (muy pronto) y «Apoyá Scaeli», con tu insignia de bienhechor.","Las monedas se ganan con constancia: 7 y 30 días seguidos con Dios y los desafíos de tu grupo. Lo que ya juntaste sigue siendo tuyo.","Con tus monedas podés canjear los colores del pantalón, para siempre."]],
  ["2.54",["El Evangelio de los domingos y las fiestas trae un comentario de los santos: san Agustín, san Gregorio Magno, san Beda, san Juan Crisóstomo y otros.","El personaje con pelo corto y ondulado, con el cuello derecho."]],
  ["2.53",["Tu personaje siempre queda adentro del fondo, en el celular y en la compu.","En la compu, la barra marca la sección abierta y las columnas quedan parejas.","Si usaste Daily sin cuenta, al entrar todo pasa solo a tu cuenta.","Lo que hacés en un dispositivo ya no se pisa con lo de otro. Si se te borró Mi lucha, ahí mismo podés recuperar tus días anotados.","Mi lucha y las demás hojas, con más aire.","Día queda más simple: sin la lista de diarias."]],
  ["2.52.1",["El Niño Jesús vuelve a aparecer para quien tiene Scaeli+ del equipo o comprado en la tienda."]],
  ["2.52",["En la compu, Daily tiene su propio diseño: barra a la izquierda y Hoy en dos columnas.","Tu personaje, tu rango, tus monedas y lo que compraste se ven igual en el celular y en la compu.","Si usaste Daily sin cuenta, al entrar podés pasar todo a tu cuenta."]],
  ["2.51",["Un solo rango: todo lo que rezás y hacés suma, y cada rango trae un premio.","Tus corazones están en Hoy: se pierden si no entrás y se recuperan rezando.","Protectores de rango, solo con monedas, y una ayuda de cómo se ganan.","Mi lucha ahora da medallas que suman a tu rango.","Sin tareas: Día queda más simple."]],
  ["2.50",["En tu grupo te ven con la ropa y el pelo que tenés puestos ahora.","Tu personaje ya no salta al cambiar de ropa o de estado de vida.","El pelo con ondas toma bien todos los colores."]],
  ["2.49",["Daily estrena diseño: pergamino y, si preferís, el modo negro en Ajustes.","Cuatro pestañas: Hoy, Rezar, Día y Yo. A tu grupo entrás desde Hoy o desde Yo.","Mi lucha con escudos nuevos, de hierro a vicio dominado, y tres misiones por día para subir.","Las Horas te muestran la que toca; a la noche, Completas.","Tu racha cuenta también tus diarias, la Misa, la Lectio y la adoración."]],
  ["2.46.1",["Sin manchas en la cara con el pelo rapado.","Las miniaturas de Ropa muestran tu personaje con tu edad."]],["2.46",["Cada skin entera, tal como la dibujó PixelLab.","Peinados nuevos para cada skin, con la cara de siempre."]],
  ["2.45",["Los pies del personaje, prolijos otra vez."]],
  ["2.44",["Tu personaje vuelve a verse como antes.","El fogón del grupo, más limpio."]],
  ["2.43",["Color de ojos para tu personaje (Scaeli+).","El color de pelo ya no deja mechones ni puntitos de otro color.","Más peinados: el joven adulto y los conjuntos de ella los tienen todos.","Anteojos nuevos, finos.","El fogón del grupo en ronda, y medalla para el grupo que va primero."]],
  ["2.42",["Navidad: leé el Evangelio el 24 o el 25 y recibí la ropa de pastorcito, para siempre.","El Niño Jesús de acompañante queda para quienes sostienen Scaeli+."]],
  ["2.41",["Personalización más prolija: más aire, colores con nombre y la ropa ordenada por tipo.","El Niño Jesús se puede volver a elegir en Compañía.","Ropa combinada más pareja: brazos, manos y tobillos corregidos.","En el fogón, los más constantes quedan cerca del fuego."]],
  ["2.40",["Ropa con miniaturas: cada prenda se ve antes de elegirla.","Nueva edad: joven adulto (y el adulto de siempre).","Los niños, rediseñados con el mismo estilo que el resto.","Pantalones más prolijos: colores y bordes corregidos."]],
  ["2.39",["Ropa por separado: en Yo → Ropa elegís arriba, abajo y calzado, cada uno con sus colores, y los combinás como quieras. Lo que ya tenías puesto queda igual.","El color de pelo ya no mancha los ojos ni las cejas.","Con la bombacha de campo vuelven los brazos."]],
  ["2.38",["Los colores de pelo ahora son gratis para todos.","El ángel de la guarda es gratis. San José, Santa Teresita y la Virgen de Luján se ganan con una misión: 10 Evangelios, 7 días con Dios y 30 Rosarios.","Misiones especiales de la semana: tres por semana, y cada una cumplida suma 20 puntos a tu rango. En «Tu rango» está explicado cómo se suman los puntos.","Ropa nueva: jean y alpargatas, y bermuda y zuecos (gratis), y bombacha de campo (Scaeli+).","Las cosas que ya hiciste hoy tienen su tilde en Rezar: la Misa, las oraciones, la novena, la adoración, el santoral y más.","El botón Grupo te lleva a la pantalla de tu grupo; el chat se abre desde ahí."]],
  ["2.37",["Grupo con fogón: la portada de tu grupo es una noche junto al fuego, con los personajes de todos alrededor. El que ya rezó hoy tiene su velita encendida.","El chat del grupo se abre con una entrada más suave.","Si agregás la app a la pantalla de inicio del iPhone, ahora se llama Scaeli.","Los fondos de tu personaje ya no repiten las portadas de la app. Si tenías uno de esos, te pusimos uno nuevo que se gana con lo mismo, y lo que compraste con monedas pasó al fondo nuevo."]],
  ["2.36",["Acomodá a tu personaje: en Yo, tocá «Acomodar» y movelo con el dedo, junto con tu acompañante, y agrandalo o achicalo. Cada fondo recuerda su lugar.","Probátelo: la ropa, los fondos y los acompañantes de Scaeli+ se pueden probar antes de tenerlos.","El pastorcito ya no se ve cortado y la Virgen del Valle quedó centrada."]],
  ["2.35",["Navidad: si leés el Evangelio el 24 o el 25 de diciembre, recibís al Niño Jesús de acompañante, tuyo para siempre (con o sin Scaeli+).","Nuevo fondo de Scaeli+: Noche de Belén.","Ropa nueva de Scaeli+: pastorcito y pastorcita de Belén.","Scaeli+ ahora incluye el acceso anticipado a Scaeli, el juego."]],
  ["2.34",["Ropa nueva para tu personaje: uniforme de colegio y monaguillo/a (gratis) y gaucho/paisana (Scaeli+).","Catorce fondos nuevos para tu personaje: la Basílica de Luján, una capilla en la Quebrada, la pampa, las Misiones jesuíticas, Fátima, Emaús, el Tabor, Roma, Asís y más.","Ocho acompañantes nuevos con Scaeli+: el Cura Brochero, Mama Antula, Ceferino Namuncurá, San Francisco, el Padre Pío, Santa Rosa de Lima, San Juan Pablo II y la Madre Teresa.","Ropa nueva con Scaeli+: abrigo, peregrino, verano y campamento.","El examen de conciencia ya no te deja el propósito anterior: el nuevo lo reemplaza."]],
  ["2.33",["Nuevo: Mis notas, tu libro de oración. Guardá frases, propósitos u oraciones tuyas (en Rezar, «Para ir más hondo»).","Ahora siempre podés volver atrás: si abriste una pantalla desde otra, la flecha «‹» te lleva a la anterior.","Si salís de la Adoración a leer el Evangelio, lo que escribiste te espera al volver.","Mi lucha, más prolija; el chat del grupo se abre como las demás pantallas; y con un color de la app elegido ya no queda nada en bordó."]],
  ["2.32",["Los avisos largos ahora se leen enteros, en una caja prolija.","Tu acompañante va abajo a la izquierda, así se ve mejor el fondo."]],
  ["2.31",["Con Scaeli+, nuevo color de la app «Litúrgico»: cambia solo con el tiempo de la Iglesia (morado en Adviento y Cuaresma, blanco en Navidad y Pascua, verde en el Tiempo Ordinario, rojo en Pentecostés y rosa en Gaudete y Laetare). Lo elegís en Yo, en Color de la app.","Los fondos de tu personaje se ven enteros y nítidos, como una escena.","Al entrar a tu grupo ves primero la pantalla del grupo; el chat se abre desde ahí.","Los colores de la app que ganaste vuelven a aplicarse."]],
  ["2.30",["Tu personaje ahora está parado en su escena, en Hoy y en Yo, y la oración del momento va en su propia tarjeta.","En Yo, el personaje se arma por pestañas: Cuerpo, Pelo, Ropa y Compañía.","Íconos nuevos abajo, que se rellenan al tocarlos, y títulos con letra clásica en toda la app."]],
  ["2.29",["Nuevos colores: negro o blanco según el tema que elijas, con los detalles en ámbar y bordó de Scaeli. Y la misma letra en toda la app.","Íconos nuevos en la barra de abajo y una Tienda más ordenada, con las cinco pestañas a la vista.","Personalizar Hoy ahora tiene un interruptor para cada cosa, y lo que sacás ya no vuelve a aparecer."]],
  ["2.28",["Scaeli Daily se renovó: letras más elegantes para los títulos y las oraciones, tarjetas más cuidadas y una barra de abajo nueva.","Rezar ahora tiene una tarjeta destacada y secciones para deslizar: Para hoy, Rezar y Para ir más hondo."]],
  ["2.27",["Nueva Adoración eucarística en Rezar: unrecorrido para adorar, dar gracias, escuchar y pedir, con un lugar para escribir lo que le decís a Jesús. Lo que escribas queda guardado solo para vos, con su historial.","Los fondos de Hoy ya no se ven con zoom: se muestra la escena entera."]],
  ["2.26",["Tienda: los acompañantes ahora se ven grandes, uno por tarjeta, con su descripción debajo. Y en Hoy van un poco más separados de tu personaje."]],
  ["2.25",["Acompañantes nuevos, más chiquitos y con el mismo estilo: San Miguel, ángel de la guarda, Virgen de Luján, Virgen del Valle, Santa Teresita, San José y San Carlo Acutis."]],
  ["2.24",["Nueva Treintena a San José: treinta días de oración, con la Palabra de Dios cada día, para rezar antes de su fiesta del 19 de marzo. La encontrás en Novenas."]],
  ["2.23",["Hoy: tu personaje más grande, parado sobre una base y no flotando en el fondo. Un solo «Tu rango», claro: la medalla, la barra al siguiente y cuánto falta (se fueron los niveles de Hoy y de Yo). En la Tienda, los acompañantes se ven grandes, cada uno con su descripción, y la ropa aparte."]],
  ["2.22",["La Tienda ahora está arriba en Hoy (tus monedas la abren), con pestañas y más cosas: fondos para comprar con monedas, tres rosarios nuevos e ideas de premios.","Tu personaje apoya los pies en el piso, sin flotar. Los acompañantes de Scaeli+ tienen el diseño de tu personaje, en chico. Sin el álbum de santos."]],
  ["2.21",["Con Scaeli+, un acompañante al lado de tu personaje: San Miguel, el ángel de la guarda, la Virgen de Luján o del Valle, Santa Teresita, San José o San Carlo Acutis. Se elige en Yo o en la Tienda."]],
  ["2.20",["Hoy: tu personaje al centro, sin marcos de colores; el rango (Bronce, Plata…) y los días para el próximo nivel van juntos en una sola tarjeta.","«Mi lucha» y tus corazones aparecen directo en Hoy.","Quien es sacerdote, seminarista o religioso se viste solo con ropa de su estado.","La Tienda, con vista previa de la ropa, los rosarios y los colores. Sacamos el calendario."]],
  ["2.19",["Con Scaeli+: el doble de monedas y rosarios y colores exclusivos en la Tienda (los ves y los juntás aunque todavía no estés suscripto).","Gratis: 1 lucha y 3 hábitos; con Scaeli+, todos los que quieras. Lo que ya tenías no se toca.","La oración sigue siendo gratis siempre."]],
  ["2.18",["Ahora tenés corazones y monedas, como en Habitica: cada caída te saca un corazón y cada día con Dios te devuelve uno; lo que hacés suma monedas.","Nueva Tienda: canjeás tus propios premios (un rato de serie, un helado), comprás velas para recuperar corazones y rosarios y colores nuevos.","No cambia tu nivel: sigue subiendo cada 5 días con Dios y nunca baja."]],
  ["2.17",["Nueva sección «Mi lucha» para combatir vicios: contás los días sin caer, tu escudo crece (madera, hierro, plata, oro) y hay un botón para cuando te viene la tentación.","Tu crecimiento se ve más claro: puntitos con tus días con Dios, el nivel pegado al personaje y un marco del color de tu título.","Es solo tuyo: no se comparte con el grupo."]],
  ["2.16",["Podés sacar de Hoy tu rango, los caminos, el retiro y la novena (en Personalizar Hoy).","Adviento más corto: solo el desafío del día; el resto está en «Ver todo el camino».","Grupo: el desafío de la semana va primero, y el chat tiene un botón «Salir» bien visible.","Más cantos en el cancionero, «Mis oraciones» más lindo, y un lápiz sobre tu fondo para cambiarlo."]],
   ["2.15",["Con Scaeli+: dos ropas nuevas para tu personaje, Elegante y Navideña.","Personalizar Hoy se lee mejor, y sacamos textos que sobraban en Hoy, Día, Grupo y Ajustes."]],
  ["2.14",["Hoy es tuyo: fijá lo que quieras (el Evangelio, el Rosario, tus hábitos, el grupo, el álbum…) con «Personalizar Hoy». Y arriba, tu rango.","Niveles más simples: cada 5 días con Dios subís uno, y nunca baja. Tocá tu nivel para ver cómo funciona.","El grupo se abre directo en el chat, como WhatsApp.","Si marcaste un hábito sin querer, tocalo de nuevo y se desmarca.","El camino de Adviento, ordenado por semanas, con la corona en pixel art. Y ya podés dejar un camino que empezaste.","Con Scaeli+: el pesebre como fondo para tu personaje."]],
  ["2.13",["Con Scaeli+: color de pelo, de pantalón y ropa nueva para tu personaje.","Con Scaeli+: el camino de Adviento con la corona y un propósito por semana, y el fondo de la corona.","Completas de madrugada: hasta las 4 seguís en las Horas del día anterior."]],
  ["2.12",["El Evangelio de los días anteriores: tocá «Ayer» o cualquier día de la semana pasada.","Tu hoja de confesión recuerda todo lo que marcaste y la podés descargar en PDF.","En Confesión, tu historial: cuándo fue la última."]],
  ["2.11",["Los recordatorios llegan aunque la app esté cerrada: Evangelio del día, Laudes, Ángelus, Vísperas y Completas, cada uno a la hora que elijas.","Avisos cuando alguien escribe en tu grupo.","En iPhone, con Scaeli agregada a la pantalla de inicio. Se prenden en Yo → Ajustes y más."]],
  ["2.10",["Modo sobrio: Scaeli sin personaje ni juego, solo la oración. Está en Yo → Ajustes y más.","El ranking de grupos ahora es «Constancia de los grupos», y lo podés ocultar.","Las vestimentas de consagrados aparecen al marcar tu estado de vida en Yo.","El rango más alto ahora se llama Glorioso."]],
  ["2.9",["El cancionero, ordenado por momento de la Misa: entrada, ofrendas, comunión, salida…","Se suma el ordinario en latín: Kyrie, Gloria, Credo, Sanctus, Pater noster y Agnus Dei.","Quedan solo cantos litúrgicos."]],
  ["2.8.2",[]],
  ["2.8.1",[]],
  ["2.8",["La Biblia y las lecturas de la Misa, ahora en la traducción de Torres Amat.","Si preferís la Platense, la elegís al pie de las lecturas o en la Biblia."]],
  ["2.7",["Scaeli+: cuatro fondos especiales para tu personaje.","Cada intención del grupo dice de cuándo es.","La barba corta es nueva: ya no se parece al candado."]],
  ["2.6",["El grupo tiene su pantalla: está abajo, entre Rezar y Día.","Avisos de Scaeli: activalos en Yo → Ajustes y más.","Personaje: barbas, caras nuevas y consagrados adultos y mayores.","Ahora podés estar en 2 grupos; con Scaeli+, hasta 10.","La piel oscura del personaje quedó más pareja."]],
  ["2.5",["El muro del grupo ahora es un chat, con recordatorios.","Encuentros del grupo: proponé el día y cada uno avisa si va.","Las intenciones del grupo tienen su propio lugar.","Cantos del grupo: los carga uno y los ven todos.","Cancionero: 20 cantos más."]],
  ["2.4",["Las lecturas de los próximos días, para preparar con tiempo.","El salmo de la Misa ahora es el que corresponde, y dice «el Señor».","Hábitos: anotá los de ayer o de la semana, y deshacé un toque equivocado.","Cancionero con acordes, y en la Biblioteca: Santa Teresa y los documentos de la Iglesia.","Tu grupo, más claro: Hoy, Muro, Miembros y Ranking."]],
  ["2.3.2",["Oraciones en orden alfabético, con tus favoritas arriba."]],
  ["2.3.1",["Tu personaje puede ser niño, joven, adulto o mayor (en Yo)."]],
  ["2.3",["Elegí el tono de piel de tu personaje (en Yo).","Lo que ya rezaste hoy aparece con un tilde."]],
  ["2.2.7",[]],
  ["2.2.6",["Ya se puede conectar Google Calendar."]]];
const cmpV=(a,b)=>{ const x=String(a).split(".").map(Number), y=String(b).split(".").map(Number); for(let i=0;i<3;i++){ const d=(x[i]||0)-(y[i]||0); if(d) return d; } return 0; };
/* quién ya usaba la app antes de este aviso: se mira al cargar, antes de que esta sesión guarde nada */
let USO_PREVIO=false; try{ USO_PREVIO=Object.keys(localStorage).some(k=>/^(scaeli-daily-local|daily_(invitado|theme|lecguia|gcal|plus))/.test(k)); if(!USO_PREVIO&&!localStorage.getItem("daily_ver_vista")) localStorage.setItem("daily_ver_vista",VERSION); }catch(e){}
function novedadesVer(){ let v=null; const viejo=USO_PREVIO; try{ v=localStorage.getItem("daily_ver_vista");
    if(navigator.webdriver&&!localStorage.getItem("daily_prueba_novedades")) return; }catch(e){ return; }   // en las pruebas automáticas no tapa la pantalla (t38 lo prueba a propósito)
  if(!v&&!viejo){ lsSet("daily_ver_vista",VERSION); return; }   // primera vez: nada que avisar
  if(v&&cmpV(v,VERSION)>=0) return;
  const L=[]; NOVEDADES.filter(n=>cmpV(n[0],v||"2.2.7")>0&&cmpV(n[0],VERSION)<=0).forEach(n=>n[1].forEach(t=>L.push(t)));
  lsSet("daily_ver_vista",VERSION); if(!L.length||sheet) return; openSheet({view:"novedades",L:L.slice(0,5)}); }
function shNovedades(){ const L=sheet.L||[];
  return shTop("Novedades","Scaeli Daily "+VERSION)+'<div class="scroll nov-lista"><div class="card pad"><div class="eyebrow">Lo más importante · versión '+esc(VERSION)+'</div><ul>'+L.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul></div></div><button class="primary" data-a="cerrar">Amén, ¡vamos!</button>'; }
/* 2.10 · una vez al entrar: «¿Cómo querés usar Scaeli?» (con personaje o sobrio). No bloquea: se cierra y queda como estaba.
   Se ofrece a quien todavía no eligió (profile.sobrio sin definir); después se cambia en Yo → Ajustes y más. */
function shModo(){ const op=(k,ilus,t,s)=>'<button class="modop" data-a="modoElegir" data-p="'+k+'"><img src="'+ilu(ilus)+'" alt="" loading="lazy"><span class="n"><b>'+t+'</b><small>'+s+'</small></span>'+ic("right")+'</button>';
  return shTop("¿Cómo querés usar Scaeli?","Lo podés cambiar cuando quieras")+'<div class="scroll modo">'+
   op("pj","mediodia","Con personaje","Tu personaje, niveles, rangos y los premios de la semana.")+
   op("sobrio","oraciones","Sobrio","Solo la oración: Evangelio, Rosario, Horas, examen y tu grupo, sin personaje ni juego.")+
   '<p class="hint" style="margin-top:12px">Lo que rezás es lo mismo en los dos. Está en Yo → Ajustes y más.</p></div><button class="ghost g" data-a="cerrar" style="justify-content:center;height:48px">Ahora no</button>'; }
function modoOfrecer(){ try{ if(navigator.webdriver&&!localStorage.getItem("daily_prueba_modo")) return; }catch(e){ return; }   // en las pruebas automáticas no tapa la pantalla (t46 lo prueba a propósito)
  if(!ready||!profile||profile.sobrio!==undefined||lsGet("daily_modo_visto")||sheet) return; lsSet("daily_modo_visto","1"); openSheet({view:"modo"}); }
function avisoVersionNueva(){ if(document.getElementById("avisoNueva")) return; const d=document.createElement("div"); d.id="avisoNueva"; d.className="aviso-nueva"; d.setAttribute("role","status");
  d.innerHTML='<span>'+ic("star")+' Hay una versión nueva de Scaeli</span><button type="button">Actualizar</button>'; d.querySelector("button").onclick=()=>location.reload(); document.body.appendChild(d); }
if(!esNativo()&&navigator.serviceWorker&&navigator.serviceWorker.register&&location.protocol!=="file:"){ window.addEventListener("load",()=>{
  const habia=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{ if(habia) avisoVersionNueva(); });
  navigator.serviceWorker.register("sw.js").then(r=>{ const buscar=()=>{ try{ r.update(); }catch(e){} }; setInterval(buscar,30*60e3); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) buscar(); }); }).catch(()=>{}); }); }
renderLogin();
try{ const inv=new URLSearchParams(location.search).get("grupo"); if(inv){ lsSet("daily_grupo_inv",inv.toUpperCase().slice(0,8)); history.replaceState(null,"",location.pathname); } }catch(e){}
let invitado=false; try{ invitado=localStorage.getItem("daily_invitado")==="1"; }catch(e){}
if(invitado){ startSession({uid:"local",displayName:""},true); }
finishRedirect().then(()=>{ watchAuth(u=>{ if(u){ try{ localStorage.removeItem("daily_invitado"); }catch(e){} startSession(u,false); } else if(!invitado&&!(backend&&backend.mode==="local")){ endSession(); } }); }).catch(()=>{});
/* iPhone instalado desde Safari: la barra de estado tapa la fecha si env(safe-area-inset-top) todavía vale 0 al arrancar */
try{ if(navigator.standalone&&/iPhone|iPad/.test(navigator.userAgent)){ const H=Math.max(screen.width,screen.height), notch=H>=812, isla=H>=852&&!/iPad/.test(navigator.userAgent);
  const r=document.documentElement; r.classList.add("ios-pwa"); r.style.setProperty("--sat-min",(isla?59:notch?47:20)+"px"); r.style.setProperty("--sab-min",(notch?34:0)+"px"); } }catch(e){}
/* 2.35 · Navidad: fondo «Noche de Belén» de Scaeli+ (se arma igual que las catacumbas, con otra clave y otro nombre) */
try{ const c=FONDOS.find(f=>Array.isArray(f)&&f[0]==="fon_catacumbas"); if(c&&!FONDOS.some(f=>f[0]==="fon_belen")){ const n=c.slice(); n[0]="fon_belen"; n[1]="Noche de Belén"; FONDOS.push(n); } }catch(e){}
/* 2.35 · Navidad: al leer el Evangelio el 24 o el 25 llega el Niño Jesús (y se pone de acompañante); en Hoy, un aviso esos dos días */
async function ninoRegalar(){ if(!profile||ninoTiene()||!NINO_DIAS.includes(hoy())) return false;
  const pr={...profile,regalos:[...(Array.isArray(profile.regalos)?profile.regalos:[]),"nino2026"],acomp:"nino"}; profile=pr;
  try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){}
  render(); setTimeout(()=>{ try{ if(typeof toast==="function") toast("Feliz Navidad: el Niño Jesús ya camina con vos. Es tuyo para siempre."); }catch(e){} },400); return true; }
{ const evOk0=ACC.evOk; if(evOk0) ACC.evOk=async function(...a){ const r=await evOk0.apply(this,a); try{ await ninoRegalar(); }catch(e){} return r; };
  const acSet0=ACC.acompSet; ACC.acompSet=async function(p,...a){ if(p!=="nino") return acSet0?acSet0.apply(this,[p,...a]):undefined;
    if(!ninoTiene()||!profile) return; const pr={...profile,acomp:profile.acomp==="nino"?null:"nino"}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render(); }; }
{ const renderHoy0=renderHoy; renderHoy=function(){ const h=renderHoy0(); if(!profile||ninoTiene()||!NINO_DIAS.includes(hoy())) return h;
    return '<button class="nino-aviso" data-a="evangelio"><img src="assets/acompanantes/nino.png" width="64" height="64" alt=""><span><b>Leé el Evangelio de hoy y recibí al Niño Jesús</b><small>Un regalo de Navidad que es tuyo para siempre. Solo el 24 y el 25.</small></span>'+ic("right")+'</button>'+h; }; }
/* 2.36 · ACOMODAR (Lorenzo: «que el usuario mueva el personaje y el acompañante a su gusto, incluso achicarlo… me puse la Basílica de Luján
   y la tapo toda»). profile.acomodo = {claveDelFondo: {x,y,s,mx,my,ms}}: x/y en fracción del ancho/alto del recuadro, s = escala; m* el acompañante.
   Cada fondo recuerda el suyo; ACOMODO_DEF es el de entrada, pensado para que se vea lo importante de cada escena. Es gratis. */
const ACOMODO_DEF={fon_lujan:{x:.2},fon_belen:{x:-.16,s:.9},fon_roma:{x:-.2},fon_nieve:{x:-.16},fon_jardin:{x:.18},plus_escalera:{x:.2},plus_pesebre:{x:.2},plus_catedral:{x:.2}};
const ACO_LIM={x:[-.45,.45],y:[-.3,.2],s:[.6,1.4]};
let aco=null;   // mientras se acomoda: {key, sel:"pj"|"masc", v}
const fondoClave=box=>{ const i=box&&box.querySelector("img.bg"); const m=i&&String(i.getAttribute("src")||"").match(/daily_([a-z0-9_]+)\.png/); return m?m[1]:"mediodia"; };
const acoDe=k=>({x:0,y:0,s:1,mx:0,my:0,ms:1,...(ACOMODO_DEF[k]||{}),...(((profile||{}).acomodo||{})[k]||{})});
function acoAplicar(box,v){ if(!box) return; const r=box.getBoundingClientRect(); if(!r.width) return; const cv=box.querySelector("canvas.pj"), m=box.querySelector("img.masc");
  if(cv){ cv.style.translate=(v.x*r.width).toFixed(1)+"px "+(v.y*r.height).toFixed(1)+"px"; cv.style.scale=String(v.s); cv.style.transformOrigin="50% 100%"; }
  if(m){ m.style.translate=(v.mx*r.width).toFixed(1)+"px "+(v.my*r.height).toFixed(1)+"px"; m.style.scale=String(v.ms); m.style.transformOrigin="50% 100%"; } }
function acoTodo(){ if(sobrio()) return; document.querySelectorAll(".hero2,#pjsec").forEach(box=>{ const k=fondoClave(box); acoAplicar(box,aco&&box.id==="pjsec"&&aco.key===k?aco.v:acoDe(k)); });
  const y=document.getElementById("pjsec"); if(y&&!y.querySelector(".acolap")){ const b=document.createElement("button"); b.className="acolap"; b.setAttribute("data-a","acomodar"); b.setAttribute("aria-label","Acomodar el personaje"); b.innerHTML=ic("edit")+'<span>Acomodar</span>'; y.appendChild(b); } }
{ const rn0=renderNow; renderNow=function(){ rn0(); try{ acoTodo(); }catch(e){} }; window.addEventListener("resize",()=>{ try{ acoTodo(); }catch(e){} }); }
ACC.acomodar=()=>{ const box=document.getElementById("pjsec"); if(!box||aco) return; const k=fondoClave(box); aco={key:k,sel:"pj",v:acoDe(k)}; box.classList.add("acomodando");
  const hayM=!!box.querySelector("img.masc"), bar=document.createElement("div"); bar.className="acobar"; bar.id="acobar";
  bar.innerHTML=(hayM?'<div class="seg" role="group" aria-label="Qué mover"><button type="button" data-s="pj" aria-pressed="true">Personaje</button><button type="button" data-s="masc" aria-pressed="false">Acompañante</button></div>':'')+
   '<label class="acotam"><span>Tamaño</span><input type="range" min="60" max="140" step="1" value="'+Math.round(aco.v.s*100)+'" aria-label="Tamaño"></label><p class="hint">Arrastralo con el dedo adonde quieras. Este fondo lo recuerda.</p>'+
   '<div class="acobtns"><button type="button" class="ghost" data-x="reset">Volver a como estaba</button><button type="button" class="btn" data-x="listo">Listo</button></div>';
  box.insertAdjacentElement("afterend",bar);
  const rng=bar.querySelector("input"), cl=(n,[a,b])=>Math.max(a,Math.min(b,n)), K=()=>aco.sel==="pj"?["x","y","s"]:["mx","my","ms"];
  const pinta=()=>acoAplicar(box,aco.v);
  bar.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ aco.sel=b.dataset.s; bar.querySelectorAll("[data-s]").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); rng.value=Math.round(aco.v[K()[2]]*100); });
  rng.oninput=()=>{ aco.v[K()[2]]=cl(rng.value/100,ACO_LIM.s); pinta(); };
  let ini=null; box.onpointerdown=e=>{ if(e.target.closest("button")) return; const r=box.getBoundingClientRect(), [kx,ky]=K(); ini={px:e.clientX,py:e.clientY,x:aco.v[kx],y:aco.v[ky],w:r.width,h:r.height}; try{ box.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); };
  box.onpointermove=e=>{ if(!ini) return; const [kx,ky]=K(); aco.v[kx]=cl(ini.x+(e.clientX-ini.px)/ini.w,ACO_LIM.x); aco.v[ky]=cl(ini.y+(e.clientY-ini.py)/ini.h,ACO_LIM.y); pinta(); };
  box.onpointerup=box.onpointercancel=()=>{ ini=null; };
  const fin=async guardar=>{ const k=aco.key, v=aco.v; aco=null; box.classList.remove("acomodando"); box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=null; bar.remove();
    if(guardar!==undefined&&profile){ const ac={...(profile.acomodo||{})}; if(guardar) ac[k]={x:+v.x.toFixed(3),y:+v.y.toFixed(3),s:+v.s.toFixed(2),mx:+v.mx.toFixed(3),my:+v.my.toFixed(3),ms:+v.ms.toFixed(2)}; else delete ac[k];
      const pr={...profile,acomodo:ac}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} }
    acoTodo(); if(guardar===false) toast("Volvió a como estaba"); };
  bar.querySelector('[data-x="listo"]').onclick=()=>fin(true); bar.querySelector('[data-x="reset"]').onclick=()=>fin(false); };

/* 2.36 · PROBÁTELO (Lorenzo: «que la persona que no tiene Scaeli+ pueda apretarlo y ver cómo le quedaría»): sin Scaeli+, la ropa, los colores,
   los fondos y los acompañantes de Scaeli+ se muestran puestos en tu personaje en una ventana aparte; no se guarda nada. */
function probar(c,v,nombre,nota){ document.getElementById("probar")?.remove(); if(!profile) return;
  const P={...(pjVisible(profile)||{})}; if(["prenda","cpelo","pant"].includes(c)) P[c]=v;
  if(["arriba","abajo","calzado","ccalzado","carriba"].includes(c)){ if(!P.arriba&&!P.abajo&&!P.calzado) Object.assign(P,ropaPiezasDe(profile)); P[c]=v; }   // 2.39: probarse una pieza
  const bgK=c==="fondo"?v:fondoClave(document.querySelector("#pjsec,.hero2")), mk=c==="acomp"?v:mascota();
  const d=document.createElement("div"); d.id="probar"; d.className="probar"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Probátelo");
  d.innerHTML='<div class="pcard"><div class="pvis"><img class="bg" src="'+ilu(bgK)+'" alt=""><canvas class="pj" width="128" height="128"></canvas>'+(mk?'<img class="masc" src="assets/acompanantes/'+mk+'.png" width="112" height="112" alt="">':'')+'</div>'+
   '<div class="ptx"><span class="eyebrow">Probátelo</span><b>Así te queda'+(nombre?': '+esc(nombre):'')+'</b><small>'+(nota?esc(nota):'Es de Scaeli+. Con Scaeli+ te lo quedás, junto con todo lo demás.')+'</small></div>'+
   '<button type="button" class="btn" data-x="plus">Quedátelo con Scaeli+</button><button type="button" class="ghost g" data-x="no">Ahora no</button></div>';
  document.body.appendChild(d); const cv=d.querySelector("canvas"); try{ PJ.pintar(cv,P,"south",256); }catch(e){}
  const cerrarP=()=>d.remove(); d.onclick=e=>{ if(e.target===d) cerrarP(); };
  d.querySelector('[data-x="no"]').onclick=cerrarP; d.querySelector('[data-x="plus"]').onclick=()=>{ cerrarP(); if(ACC.plus) ACC.plus(); else openSheet({view:"plus"}); }; }
{ const pj0=ACC.pjSet; ACC.pjSet=async function(p,...a){ const [c,v]=String(p).split("|");
    /* 2.38: los colores de pelo son gratis para todos */
    if(c==="cpelo"&&!esPlus()&&profile){ const pr={...profile,cpelo:v}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render(); return; }
    const esP=c==="pant"&&v!=="base"||c==="prenda"&&PJ.PLUS_ROPA.includes(String(v).split(":")[0]);
    if(esP&&!esPlus()&&!sobrio()){ const L=(PJ.PRENDAS&&PJ.PRENDAS[(PJ.normal(profile||{}).sx)||"m"])||[]; const n=(L.find(x=>x[0]===String(v).split(":")[0])||[])[1]; probar(c,v,c==="prenda"&&n?n.replace(/ \(Scaeli\+\)/,""):""); return; }
    return pj0.apply(this,[p,...a]); };
  const ac0=ACC.acompSet; ACC.acompSet=async function(p,...a){ const x=ACOMPS.find(m=>m[0]===p);
    if(x&&!esPlus()&&!sobrio()){
      if(acompLibre(p)&&profile){ const pr={...profile,acomp:profile.acomp===p?null:p}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render(); return; }   // 2.38: gratis o ganado con una misión
      const M=acompMision(p); probar("acomp",p,x[1],M?"Se gana con una misión: "+M[2]+" (llevás "+Math.min(M[1],misionCuenta(M[0]))+" de "+M[1]+"). O venite a Scaeli+ y lo tenés ya.":""); return; }
    return ac0.apply(this,[p,...a]); };
  const fs0=ACC.fondoSet; if(fs0) ACC.fondoSet=async function(p,...a){ const bt=document.querySelector('.fondo.plus[data-p="'+String(p).replace(/"/g,"")+'"]');
    if(bt&&!esPlus()&&!sobrio()){ probar("fondo",p,(bt.querySelector("b")||{}).textContent||""); return; } return fs0.apply(this,[p,...a]); }; }
/* 2.37 (Lorenzo: «todos los fondos que usás para portadas de alguna sección, no los pongas como fondo del personaje»): salen del personaje
   los nueve que también son portada (horas, misterios del Rosario, evangelio, santo, misa, oraciones). Sus niveles y logros pasan a los
   fondos nuevos, y a quien tenía puesto uno de ellos se le pone su reemplazo (FONDO_REEMPLAZO), que desbloqueó con lo mismo. */
const FONDO_SALE=["horas","luminosos","gloriosos","gozosos","evangelio","dolorosos","santo","misa","oraciones"];
const FONDO_REEMPLAZO={horas:"fon_jardin",luminosos:"fon_emaus",gloriosos:"fon_lujan",gozosos:"fon_fatima",evangelio:"fon_quebrada",dolorosos:"fon_misiones",santo:"fon_pampa",oraciones:"fon_pampa",misa:"mediodia"};
try{ const nuevo={fon_jardin:["nivel",3,"Nivel 3"],fon_lujan:["nivel",5,"Nivel 5"],fon_emaus:["logro","r7","7 días seguidos"],fon_pampa:["nivel",10,"Nivel 10"],fon_quebrada:["logro","ev10","10 Evangelios"],fon_misiones:["logro","nov1","Una novena completa"],fon_fatima:["logro","ros30","30 Rosarios"]};
  const L=FONDOS.filter(f=>!FONDO_SALE.includes(f[0])).map(f=>nuevo[f[0]]?[f[0],f[1],nuevo[f[0]]]:f);
  const orden=f=>!f[2]?0:f[2][0]==="plus"?2:1, rk=f=>f[2]&&f[2][0]==="nivel"?f[2][1]:f[2]&&f[2][0]==="logro"?50:0;
  L.sort((a,b)=>orden(a)-orden(b)||(orden(a)===1?rk(a)-rk(b):0)); FONDOS.splice(0,FONDOS.length,...L); }catch(e){}
try{ FONDO_SALE.forEach(k=>{ delete TIENDA_FON[k]; }); Object.assign(TIENDA_FON,{fon_jardin:150,fon_lujan:150,fon_emaus:150,fon_quebrada:200,fon_misiones:200,fon_pampa:250,fon_fatima:300}); }catch(e){}   // los fondos que se compran con monedas
let fondoMigrado=false, premMigrado=false;
function fondoMigrar(){
  try{ if(!premMigrado&&typeof premios!=="undefined"&&premios&&Array.isArray(premios.items)&&premios.items.some(x=>FONDO_REEMPLAZO[String(x).replace(/^fon:/,"")]&&/^fon:/.test(x))){ premMigrado=true;   // los fondos comprados con monedas pasan a su reemplazo
      const it=[...new Set(premios.items.map(x=>/^fon:/.test(x)&&FONDO_REEMPLAZO[x.slice(4)]?"fon:"+FONDO_REEMPLAZO[x.slice(4)]:x))]; premios={...premios,items:it}; backend.setDoc("daily_settings/premios",premios); } }catch(e){}
  if(fondoMigrado||!profile) return; const r=FONDO_REEMPLAZO[profile.fondo]; if(!r) return; fondoMigrado=true;
  const pr={...profile,fondo:r}; profile=pr; try{ backend.setDoc("daily_settings/profile",pr); }catch(e){} }
{ const rn1=renderNow; renderNow=function(){ try{ fondoMigrar(); }catch(e){} rn1(); }; }
/* 2.37 · EL FOGÓN DEL GRUPO (Lorenzo eligió la idea 2: «es muy abrupto entrar a grupo e ir directamente al chat»). La portada de Grupo es
   una escena de noche con un fogón y los personajes de todos los del grupo alrededor, cada uno con su ropa (y su acompañante, si lo comparte);
   el que ya rezó hoy tiene su velita encendida. El chat entra con una animación suave. */
const FOGON_POS=[[.36,.92],[.64,.92],[.24,.95],[.76,.95],[.13,.975],[.87,.975],[.04,.99],[.96,.99]], FOGON_TAM=104;   // 2.41: del más cerca del fuego al más lejos
const inicioHoy=()=>{ const d=new Date(); d.setHours(0,0,0,0); return d.getTime(); };
let fogYo=null;   // la uid propia dentro del grupo: la del miembro que coincide con mi ficha
function esYoMiembro(m){ if(!m) return false; if(m.uid==="local"||m.uid===fogYo||(yo()&&m.uid===yo())) return true; if(fogYo) return false;   // 2.50: por la cuenta (antes, por la ficha: con ropa nueva no se reconocía)
  try{ const f=miFicha(); if(f&&f.n===m.n&&JSON.stringify(f.av||{})===JSON.stringify(m.av||{})){ fogYo=m.uid; return true; } }catch(e){} return false; }
function rezoHoyMiembro(m){ if(!m) return false; if(esYoMiembro(m)) return rezoAlgo(dayOf(hoy()));
  const t0=inicioHoy(); return Array.isArray(m.act)&&m.act.some(a=>Array.isArray(a)&&+a[3]>=t0); }
function fogonPintar(){ if(view!=="grupo"||sobrio()) return; const ban=document.querySelector("#app .sbanner.gban"); if(!ban||!grupo||!Array.isArray(grupo.L)||!grupo.L.length) return;
  /* 2.41 (Lorenzo: «se ven todos en distintos tamaños… los de mayor rango más cerca del fuego, y los que no usan la app más lejos»):
     todos del mismo tamaño, en fila alrededor del fuego; el orden sale de quién está activo (rezó en los últimos 7 días) y de su rango. */
  const act7=m=>{ const t0=Date.now()-7*864e5; return esYoMiembro(m)||(Array.isArray(m.act)&&m.act.some(a=>Array.isArray(a)&&+a[3]>=t0)); };
  const pts=m=>esYoMiembro(m)?(()=>{ try{ return +(typeof rangoPuntos==="function"?rangoPuntos():m.rg)||0; }catch(e){ return +m.rg||0; } })():(+m.rg||0);
  const L=grupo.L.slice().sort((a,b)=>(act7(b)-act7(a))||(pts(b)-pts(a))).slice(0,FOGON_POS.length), firma=L.map(m=>m.uid+":"+JSON.stringify(m.av||{})+":"+(m.ac||"")+":"+rezoHoyMiembro(m)).join("|");
  if(ban.dataset.fog===firma) return; ban.dataset.fog=firma; ban.classList.add("fog");
  const img=ban.querySelector("img"); if(img) img.setAttribute("src","assets/ilus/daily_fogon.png");
  ban.querySelector(".fogon")?.remove(); const f=document.createElement("span"); f.className="fogon"; f.setAttribute("aria-hidden","true");
  L.forEach((m,i)=>{ const [x,y]=FOGON_POS[i], tam=FOGON_TAM, yo=esYoMiembro(m), av=yo?pjVisible(profile):(m.av||{});
    const s=document.createElement("span"); s.className="fm"+(rezoHoyMiembro(m)?" rezo":"")+(act7(m)?"":" lejos"); s.style.left=(x*100)+"%"; s.style.top=(y*100)+"%"; s.style.zIndex=String(Math.round(y*100));
    s.innerHTML='<canvas width="128" height="128"></canvas>'+((yo?mascota():m.ac)&&ACOMPS.concat([NINO]).some(a=>a[0]===(yo?mascota():m.ac))?'<img class="fma" src="assets/acompanantes/'+(yo?mascota():m.ac)+'.png" width="40" height="40" alt="">':'')+'<i class="fv"></i><em>'+esc(String(m.n||"").split(" ")[0])+'</em>';
    f.appendChild(s); try{ PJ.pintar(s.querySelector("canvas"),av,"south",tam); }catch(e){} });
  ban.appendChild(f); }
{ const rn2=renderNow; renderNow=function(){ rn2(); try{ fogonPintar(); }catch(e){} }; window.addEventListener("pj-mascaras",()=>{ try{ const b=document.querySelector("#app .sbanner.gban"); if(b) delete b.dataset.fog; fogonPintar(); }catch(e){} }); }
/* en la ficha del grupo va también el acompañante elegido (para verlo en el fogón) */
{ const mf0=miFicha; miFicha=function(...a){ const r=mf0.apply(this,a); try{ if(r&&typeof r==="object"){ const k=mascota(); if(k) r.ac=k; else delete r.ac; } }catch(e){} return r; }; }
{ const ge0=ACC.grupoEn; if(ge0) ACC.grupoEn=async function(p,...a){ const r=await ge0.apply(this,[p,...a]);
    try{ if(p==="muro"){ const s=document.getElementById("sheet"); if(s&&s.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches) s.animate([{transform:"translateY(40px)",opacity:0},{transform:"none",opacity:1}],{duration:360,easing:"cubic-bezier(.2,.8,.2,1)"}); } }catch(e){} return r; }; }
/* 2.39 · ROPA POR SEPARADO (Lorenzo: «que el usuario elija por separado arriba, pantalón y calzado, cada uno con sus colores…
   lo que el usuario ya tiene guardado tiene que seguir andando»). En el perfil: arriba, carriba (color de la remera, el buzo o la
   camisa), abajo, pant (el color de abajo, el mismo campo de siempre), calzado y ccalzado. Mientras no se elige ninguna pieza,
   se dibuja el conjunto de siempre («prenda»); al elegir la primera, las otras dos arrancan con las del conjunto que tenía puesto.
   «prenda» se sigue guardando (el conjunto más parecido) para las versiones viejas de la app y el grupo. Elegir un conjunto entero
   (pjSet prenda) vuelve al conjunto. Las piezas que vienen de ropa de Scaeli+ y los colores del calzado son de Scaeli+ (se prueban). */
const PIEZA_CAMPOS=["arriba","carriba","abajo","calzado","ccalzado"];
function ropaPiezasDe(p){ const N=PJ.normal(p||{}); const [a,ca]=String(N.arriba||"base").split(":"); return {arriba:a,carriba:ca||undefined,abajo:N.abajo||"base",calzado:N.calzado||"base"}; }
ACC.ropaSet=async p=>{ if(!profile) return; const [c,v]=String(p).split("|"); if(!PIEZA_CAMPOS.includes(c)) return;
  const esP=(["arriba","abajo","calzado"].includes(c)&&PJ.esPiezaPlus(v))||(c==="ccalzado"&&v!=="base");
  if(esP&&!esPlus()){ const N=PJ.PIEZA_NOM[PJ.normal(profile).sx]||{}; const nom=c==="ccalzado"?"Calzado de color":((N[c]||{})[v]||""); probar(c,v,nom); return; }
  const pr={...profile}; if(!pr.arriba&&!pr.abajo&&!pr.calzado) Object.assign(pr,ropaPiezasDe(profile));
  pr[c]=v; if(c==="arriba"&&!PJ.CON_COLOR.includes(v)) delete pr.carriba;
  const t=pr.arriba||"base"; pr.prenda=PJ.CON_COLOR.includes(t)?t+":"+(pr.carriba||"gris"):t;   // el conjunto más parecido, para las versiones viejas
  Object.keys(pr).forEach(k=>{ if(pr[k]===undefined) delete pr[k]; });
  profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render(); try{ pintarPersonajes(); }catch(e){} };
{ const pjs0=ACC.pjSet; ACC.pjSet=async function(p,...a){ const r=await pjs0.apply(this,[p,...a]);
    try{ const [c]=String(p).split("|"); if(c==="prenda"&&profile&&!document.getElementById("probar")&&PIEZA_CAMPOS.some(k=>profile[k]!==undefined)){ const pr={...profile}; PIEZA_CAMPOS.forEach(k=>delete pr[k]); profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render(); }
      // el color de abajo vale para cualquier pantalón o pollera: si todavía va el conjunto, se pasa a sus tres piezas (la hoja solo tiñe el jean)
      else if(c==="pant"&&String(p).split("|")[1]!=="base"&&profile&&!document.getElementById("probar")&&!profile.arriba&&!profile.abajo&&!profile.calzado&&document.querySelector('.yopan[data-tab="ropa"] [data-a="ropaSet"]')&&!PJ.esConjunto(PJ.normal(profile).sx,PJ.normal(profile).tipo)){
        const pr={...profile,...ropaPiezasDe(profile)}; Object.keys(pr).forEach(k=>{ if(pr[k]===undefined) delete pr[k]; }); profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render(); try{ pintarPersonajes(); }catch(e){} } }catch(e){}
    return r; }; }
/* sin Scaeli+, las piezas de Scaeli+ y el color del calzado no se ven (quedan guardados) */
{ const pv1=pjVisible; pjVisible=function(p){ const q=pv1(p); if(!q||!p||esPlus()) return q; const r={...q};
    ["arriba","abajo","calzado"].forEach(k=>{ if(r[k]&&PJ.esPiezaPlus(r[k])) r[k]="base"; }); if(r.ccalzado) r.ccalzado="base"; return r; }; }
/* en la ficha del grupo van las piezas (el fogón las muestra; las versiones viejas ven «prenda») */
{ const mf1=miFicha; miFicha=function(...a){ const r=mf1.apply(this,a); try{ if(r&&r.av&&profile&&profile.arriba){ const v=pjVisible(profile); r.av={...r.av}; PIEZA_CAMPOS.concat(["pant"]).forEach(k=>{ if(v[k]!==undefined) r.av[k]=v[k]; }); } }catch(e){} return r; }; }
/* la pestaña Ropa de Yo: Arriba, Abajo, Calzado (cada uno con sus colores) y los conjuntos enteros que no se separan */
function ropaPanelHTML(panel){ const N=PJ.normal(profile||{}); if(!PJ.piezasHay(N.sx)||!["joven","jadulto","adulto","mayor"].includes(N.edad)||N.velo||(typeof consagrado==="function"&&consagrado())) return null;
  const O=PJ.piezasOpc(N); if(!O) return null; const conj=PJ.esConjunto(N.sx,N.tipo)&&!N.piezas, plus=esPlus();
  /* 2.40: cada pieza con su miniatura (Lorenzo: «una miniatura de la prenda que voy a elegir… está todo muy juntito») */
  const chip=(c,[k,n,pl])=>{ const on=!conj&&String(N[c]).split(":")[0]===k, cl=c==="arriba"&&PJ.CON_COLOR.includes(k)?k+":"+((String(N.arriba).split(":")[0]===k&&String(N.arriba).split(":")[1])||"gris"):k, u=PJ.miniPieza?PJ.miniPieza(N.sx,c,cl):"";
    return '<button class="pzt" data-a="ropaSet" data-p="'+c+'|'+k+'" aria-pressed="'+on+'" aria-label="'+esc(n)+(pl?" (Scaeli+)":"")+'">'+(u?'<img alt="" src="'+u+'">':'')+'<span>'+esc(String(n).replace(/\s*\(Scaeli\+\)/,""))+'</span>'+(pl?splusHTML():'')+'</button>'; };   /* 2.51 (Lorenzo: «el círculo gris parece un botón de agregar»): una etiqueta dorada chiquita, «S+» */
  const sw=(acc,campo,L,actual,conPlus)=>L.map(([k,n,col])=>{ const lk=conPlus&&k!=="base"&&!plus; return '<button data-a="'+acc+'" data-p="'+campo+'|'+k+'" aria-pressed="'+(actual===k)+'" aria-label="'+esc(n)+(lk?" (Scaeli+)":"")+'" title="'+esc(n)+'" style="background:'+col+'"'+(lk?' class="lock">'+ic("lock"):'>')+'</button>'; }).join("");
  const colA=String(N.arriba).split(":")[1]||"";
  let h='<div class="eyebrow">Ropa</div><div class="pzgrid">'+ordenRopa("arriba",O.arriba).map(x=>chip("arriba",x)).join("")+'</div>';
  if(O.colArriba.length&&!conj) h+='<div class="eyebrow">Color de arriba</div><div class="sw pjsw">'+sw("ropaSet","carriba",O.colArriba,colA,false)+'</div>';
  h+='<div class="eyebrow">Abajo</div><div class="pzgrid">'+ordenRopa("abajo",O.abajo).map(x=>chip("abajo",x)).join("")+'</div>';
  if(!conj) h+='<div class="eyebrow">Color de abajo · Scaeli+</div><div class="sw pjsw">'+sw("pjSet","pant",O.colAbajo.map(([k,n,c],i)=>[k,i===0&&N.abajo!=="base"?"Original":n,c]),N.pant,true)+'</div>';
  h+='<div class="eyebrow">Calzado</div><div class="pzgrid">'+ordenRopa("calzado",O.calzado).map(x=>chip("calzado",x)).join("")+'</div>';
  if(!conj) h+='<div class="eyebrow">Color del calzado · Scaeli+</div><div class="sw pjsw">'+sw("ropaSet","ccalzado",O.colCalzado,N.ccalzado,true)+'</div>';
  const enteros=[...panel.querySelectorAll('[data-p^="prenda|"]')].filter(b=>PJ.esConjunto(N.sx,b.dataset.p.slice(7).split(":")[0]));
  if(enteros.length) h+='<div class="eyebrow">Conjuntos enteros</div><div class="pzgrid">'+enteros.map(b=>{ const pr=b.dataset.p.slice(7), on=conj&&pr.split(":")[0]===N.tipo, u=PJ.miniConjunto?PJ.miniConjunto(N.hoja,pr):"", lk=b.classList.contains("lock")||/Scaeli\+/.test(b.textContent)||PJ.PLUS_ROPA.includes(pr.split(":")[0]);
    return '<button class="pzt" data-a="'+esc(b.dataset.a||"pjSet")+'" data-p="'+esc(b.dataset.p)+'" aria-pressed="'+on+'" aria-label="'+esc(b.getAttribute("aria-label")||b.textContent)+'">'+(u?'<img alt="" src="'+u+'">':'')+'<span>'+esc(b.textContent.replace(/\s*\(Scaeli\+\)|\s*\+\s*$|★|S\+$/g,"").trim())+'</span>'+(lk?splusHTML():'')+'</button>'; }).join("")+'</div>';
  return h; }
let ropaFirma="";
function ropaRetocar(){ try{ const f=JSON.stringify(PIEZA_CAMPOS.concat(["pant","prenda"]).map(k=>(profile||{})[k])); if(f!==ropaFirma){ const antes=ropaFirma; ropaFirma=f; if(antes) pintarPersonajes(); } }catch(e){}   // las piezas no cambian el HTML: se repinta igual
  if(view!=="yo"||sobrio()) return; const pan=document.querySelector('#app .yopan[data-tab="ropa"]'); if(!pan) return;
  if(!pan.dataset.orig) pan.dataset.orig="1";
  const h=ropaPanelHTML(pan); if(h==null) return; if(pan.dataset.pz===h) return; pan.innerHTML=h; pan.dataset.pz=h; }
{ const rn4=renderNow; renderNow=function(){ rn4(); try{ ropaRetocar(); }catch(e){} }; }
/* 2.38 (Lorenzo: «la idea cuando entrás a Grupo no es ir directo al chat»): el botón Grupo de la barra lleva a la pantalla del grupo
   (el fogón); el chat se abre desde ahí. Se adelanta al manejador viejo, que abría la hoja del chat. */
document.addEventListener("click",e=>{ const b=e.target&&e.target.closest&&e.target.closest('.nav button[data-view="grupo"]'); if(!b||!ready) return;
  e.stopImmediatePropagation(); e.preventDefault(); try{ if(sheet&&ACC.cerrarTodo) ACC.cerrarTodo(); }catch(_){} irA("grupo"); },true);
/* 2.38 · el color de pelo se ve sin Scaeli+; en Yo los colores de pelo pierden el candado y el ángel y los acompañantes ganados también */
{ const pv0=pjVisible; pjVisible=function(p){ const q=pv0(p); if(q&&p&&q!==p&&p.cpelo) return {...q,cpelo:p.cpelo}; return q; }; }
function yoRetocar(){ if(view!=="yo") return; document.querySelectorAll('#app [data-p^="cpelo|"]').forEach(b=>{ b.classList.remove("lock"); b.querySelector("svg")?.remove(); const l=b.getAttribute("aria-label"); if(l) b.setAttribute("aria-label",l.replace(/ \(Scaeli\+\)/,"")); });
  document.querySelectorAll("#app .eyebrow").forEach(e=>{ if(e.textContent==="Color de pelo · Scaeli+") e.textContent="Color de pelo"; });
  document.querySelectorAll('#app .chips.mascs button[data-p]').forEach(b=>{ const k=b.dataset.p; if(k!=="no"&&acompLibre(k)){ b.classList.remove("lock"); b.querySelector("svg")?.remove(); } }); }
{ const rn3=renderNow; renderNow=function(){ rn3(); try{ yoRetocar(); }catch(e){} }; }

/* 2.38 · MISIONES ESPECIALES (Lorenzo: «aclarar cómo se suman los puntos para subir de rango y dar misiones especiales»): cada semana
   (lunes a domingo) tocan tres misiones, iguales para todos; cada una cumplida suma +20 puntos al rango (+25 la de Misa) durante 30 días. */
const ESP_POOL=[["r",3,"Rezá el Rosario 3 días",20],["e",5,"Leé el Evangelio 5 días",20],["x",4,"Hacé el examen 4 noches",20],["h",3,"Rezá una hora de la Liturgia 3 días",20],["pal",4,"Rezá la Palabra del día 4 días",20],["m",5,"Ofrecé tu mañana 5 días",20],["s",3,"Conocé al santo del día 3 días",20],["misa",2,"Andá a Misa 2 veces",25]];
function espMisiones(lun){ const L=ESP_POOL.map((m,i)=>[m,semilla(lun+"mis"+i)]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]); return L; }
const espHizo=(d,k)=>k==="h"?Object.values(d.h||{}).some(Boolean):k==="pal"?palHecha(d):!!d[k];
function espEstado(m,lun){ let n=0, dia=null; for(let i=0;i<7;i++){ const f=addDays(lun,i); if(f>hoy()) break; if(espHizo(dayOf(f),m[0])){ n++; if(n===m[1]&&!dia) dia=f; } } return {n:Math.min(n,m[1]),meta:m[1],dia,ok:!!dia}; }
function espBonus30(){ let b=0; const lim=addDays(hoy(),-29); for(let w=0;w<5;w++){ const lun=addDays(lunesDe(hoy()),-7*w); espMisiones(lun).forEach(m=>{ const s=espEstado(m,lun); if(s.dia&&s.dia>=lim) b+=m[3]; }); } return b; }
/* las pruebas viejas del rango (t30, t31) cuentan puntos exactos: con el navegador automático las misiones no suman, salvo que se pida (daily_prueba_mis) */
const espCuenta=()=>{ try{ return !navigator.webdriver||!!localStorage.getItem("daily_prueba_mis"); }catch(e){ return true; } };
try{ const rp0=rangoPts; rangoPts=function(...a){ const r=rp0.apply(this,a); try{ const b=espCuenta()?espBonus30():0; if(r&&typeof r==="object"&&b){ r.mis=b; const p0=r.pts||0; r.pts=p0>=940?p0:Math.min(940,p0+b); } }catch(e){} return r; }; }catch(e){}   // el tope del rango sigue siendo 940
function espHTML(corto){ const lun=lunesDe(hoy()), L=espMisiones(lun).map(m=>[m,espEstado(m,lun)]), hechas=L.filter(x=>x[1].ok).length;
  const fila=([m,s])=>'<div class="misf'+(s.ok?' ok':'')+'"><span class="misk">'+(s.ok?ic("check"):'')+'</span><span class="misn"><b>'+esc(m[2])+'</b><span class="misb"><i style="width:'+Math.round(100*s.n/s.meta)+'%"></i></span></span><em>+'+m[3]+'</em></div>';
  return (corto?'<button class="card misc" data-a="comoFunciona">':'<div class="card pad misc">')+'<div class="mish"><span class="eyebrow">Misiones especiales de la semana</span><small>'+hechas+' de 3 · se renuevan el lunes</small></div>'+L.map(fila).join("")+(corto?'</button>':'</div>'); }
const espPuntosHTML=()=>'<div class="card pad cfun ptsc"><p class="texto chico" style="margin:0 0 8px"><b>Cómo sumás puntos.</b> Se cuentan los últimos 30 días:</p><ul class="ptsl"><li><b>+10</b> por cada día en que rezás algo (el Evangelio, el Rosario, una oración, el examen, una hora…). Hacer varias cosas el mismo día suma igual: lo que cuenta es volver cada día.</li><li><b>+5</b> por cada día de tu racha más larga del mes.</li><li><b>+3</b> por cada Rosario, hasta 30.</li><li><b>+20</b> por cada misión especial cumplida (la de Misa, +25).</li></ul><p class="texto chico" style="margin:8px 0 0">Ejemplo: si rezás 5 días seguidos, 2 de ellos con Rosario, y cumplís una misión: 50 + 25 + 6 + 20 = <b>101 puntos</b>.</p></div>';
try{ const scf0=shComoFunciona; shComoFunciona=function(...a){ const h=scf0.apply(this,a); if(typeof h!=="string") return h; const i=h.lastIndexOf('</div><div class="fpie">'); return i<0?h:h.slice(0,i)+espPuntosHTML()+espHTML(false)+h.slice(i); }; }catch(e){}
{ const rh1=renderHoy; renderHoy=function(){ const h=rh1(); if(sobrio()||typeof h!=="string") return h; const i=h.indexOf('class="card progc"'); if(i<0) return h; const j=h.indexOf("</button>",i); return j<0?h:h.slice(0,j+9)+espHTML(true)+h.slice(j+9); }; }
/* 2.41 (Lorenzo: «ordenar bien eso»): las prendas agrupadas por tipo (remeras, camisas, abrigos; jeans, pantalones, cortos) */
const ORDEN_ROPA={arriba:["remera","alpargatas","zuecos","deportiva","verano","base","camisa","campo","colegio","buzo","moderna","scout","elegante","gaucho","abrigo"],
  abajo:["base","alpargatas","moderna","verano","elegante","colegio","scout","campo","gaucho","pollera","deportiva","zuecos"],
  calzado:["base","remera","alpargatas","moderna","deportiva","scout","elegante","campo","gaucho","colegio","zuecos"]};
function ordenRopa(t,L){ const o=ORDEN_ROPA[t]||[], r=k=>{ const i=o.indexOf(k); return i<0?99:i; }; return (L||[]).slice().sort((a,b)=>r(a[0])-r(b[0])); }
/* 2.41 (Lorenzo: «el Niño Jesús… si te lo sacás y lo cambiás por otro, no lo podés volver a elegir»; «en la personalización está todo
   muy pegado»): la pestaña Compañía pasa a una grilla de tarjetas como la ropa, con el Niño Jesús arriba para quien lo recibió. */
function compRetocar(){ try{ const ch=document.querySelector('.yopan[data-tab="comp"] .chips.mascs'); if(!ch) return; const k=mascota()||"no";
    const t=(p,img,n,extra)=>'<button class="pzt masct" data-a="acompSet" data-p="'+p+'" aria-pressed="'+(k===p)+'" aria-label="'+esc(n)+'">'+(img?'<img alt="" src="assets/acompanantes/'+img+'.png">':'<span class="mnone">'+ic("x")+'</span>')+'<span>'+esc(n)+'</span>'+(extra||"")+'</button>';
    let h=t("no","","Ninguno");
    if(typeof ninoTiene==="function"&&ninoTiene()) h+=t("nino","nino","Niño Jesús",'<i class="pzp">★</i>');
    h+=ACOMPS.map(x=>t(x[0],x[0],x[1],(esPlus()||acompLibre(x[0]))?"":'<i class="pzl">'+ic("lock")+'</i>')).join("");
    const g=document.createElement("div"); g.className="pzgrid mascg"; g.innerHTML=h; ch.replaceWith(g); }catch(e){} }
{ const rn5=renderNow; renderNow=function(){ rn5(); compRetocar(); }; }
/* 2.42 (Lorenzo, 24/12: «sacá la skin del Niño Jesús solo para pagos, ni siquiera los que tienen código promocional; regalamos a la gente
   un pastorcito»). El Niño Jesús queda solo para Scaeli+ pagado (tienda o pago web; no el canjeado con código): plusPago() mira
   users/{uid}/settings/plus.source. A todos, al leer el Evangelio el 24 o el 25, la ropa de pastorcito/pastorcita para siempre
   (profile.regalos ∋ "pastor2026"; quien ya había recibido al Niño también la tiene). */
let plusFuente={uid:null,doc:null,listo:false};
function plusPago(){ try{ if(localStorage.getItem("daily_plus_prueba")) return localStorage.getItem("daily_plus_prueba")!=="code"; }catch(e){}
  if(lsGet("daily_plus_como_gratis")!=="1"&&(delEquipo()||plusTienda)) return true;   /* 2.52.1: el equipo y las compras en las tiendas cuentan como pagado (el creador no tiene documento de pago y no veía al Niño Jesús) */
  if(!esPlus()||!user||!user.uid||user.uid==="local") return false;
  if(plusFuente.uid!==user.uid){ plusFuente={uid:user.uid,doc:null,listo:false}; const u=user.uid;
    try{ plusBackend(u).leer().then(d=>{ if(plusFuente.uid!==u) return; plusFuente={uid:u,doc:d,listo:true}; render(); }).catch(()=>{}); }catch(e){} return false; }
  const d=plusFuente.doc; return !!(d&&d.active!==false&&d.source&&!["code","regalo"].includes(d.source)&&!d.code); }   // equipo, tiendas o pago web; no el código ni el regalo
const regalosDe=()=>Array.isArray((profile||{}).regalos)?profile.regalos:[];
const pastorTiene=()=>regalosDe().includes("pastor2026")||regalosDe().includes("nino2026");
try{ ninoRegalar=async function(){ if(!profile||!NINO_DIAS.includes(hoy())) return false; const R=regalosDe().slice(); let nino=false, past=false;
    if(!R.includes("pastor2026")){ R.push("pastor2026"); past=true; }
    if(plusPago()&&!R.includes("nino2026")){ R.push("nino2026"); nino=true; }
    if(!nino&&!past) return false; const pr={...profile,regalos:R}; if(nino) pr.acomp="nino"; profile=pr;
    try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render();
    setTimeout(()=>{ try{ toast(nino?"Feliz Navidad: el Niño Jesús ya camina con vos"+(past?", y te regalamos la ropa de pastorcito.":".")+" Es tuyo para siempre.":"Feliz Navidad: te regalamos la ropa de pastorcito. Está en Yo → Ropa y es tuya para siempre."); }catch(e){} },400); return true; }; }catch(e){}
/* el aviso de Hoy: el pastorcito para todos; el Niño, además, para Scaeli+ pagado */
{ const rh2=renderHoy; renderHoy=function(){ let h=rh2(); if(typeof h!=="string") return h; h=h.replace(/<button class="nino-aviso"[\s\S]*?<\/button>/,"");
    if(!profile||!NINO_DIAS.includes(hoy())) return h; const fNino=plusPago()&&!regalosDe().includes("nino2026"), fPast=!pastorTiene(); if(!fNino&&!fPast) return h;
    let img="assets/acompanantes/nino.png"; if(!fNino){ try{ const N=PJ.normal(profile); const u=PJ.miniConjunto&&PJ.miniConjunto(N.hoja,"pastor"); if(u) img=u; }catch(e){} }
    return '<button class="nino-aviso" data-a="evangelio"><img src="'+img+'" width="64" height="64" alt=""><span><b>'+(fNino?"Leé el Evangelio de hoy y recibí al Niño Jesús":"Leé el Evangelio de hoy y recibí la ropa de pastorcito")+'</b><small>Un regalo de Navidad que es tuyo para siempre. Solo el 24 y el 25.</small></span>'+ic("right")+'</button>'+h; }; }
/* la ropa de pastorcito regalada se elige y se ve sin Scaeli+ */
const esPastor=v=>/^pastor(:|$)/.test(String(v||""));
{ const pj3=ACC.pjSet; ACC.pjSet=async function(p,...a){ const [c,v]=String(p).split("|");
    if(c==="prenda"&&esPastor(v)&&!esPlus()&&pastorTiene()&&profile){ const pr={...profile,prenda:v}; PIEZA_CAMPOS.forEach(k=>delete pr[k]); profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} render(); try{ pintarPersonajes(); }catch(e){} return; }
    return pj3.apply(this,[p,...a]); }; }
{ const pv2=pjVisible; pjVisible=function(p){ const q=pv2(p); if(q&&p&&!esPlus()&&esPastor(p.prenda)&&pastorTiene()&&!p.arriba&&!p.abajo&&!p.calzado) return {...q,prenda:p.prenda}; return q; }; }
function pastorRetocar(){ if(view!=="yo"||esPlus()||!pastorTiene()) return;
  document.querySelectorAll('#app [data-p^="prenda|pastor"]').forEach(b=>{ b.classList.remove("lock"); b.querySelectorAll(".pzl,.splus,svg").forEach(x=>x.remove());
    const l=b.getAttribute("aria-label"); if(l) b.setAttribute("aria-label",l.replace(/ \(Scaeli\+\)/,"")); if(!b.querySelector(".pzp")&&b.classList.contains("pzt")) b.insertAdjacentHTML("beforeend",'<i class="pzp">★</i>'); }); }
{ const rn6=renderNow; renderNow=function(){ rn6(); try{ pastorRetocar(); }catch(e){} }; }

/* 2.43 · COLOR DE OJOS (Scaeli+; Lorenzo: «que no se le cambie el ojo de color… no tenemos opción de ojos de distinto color, estaría bueno
   agregarlo, más con las chicas»). En Yo → Pelo, después del color de pelo. Sin Scaeli+, «Probátelo». */
function ojosRetocar(){ if(view!=="yo"||!profile) return; const pan=document.querySelector('#app .yopan[data-tab="pelo"]'); if(!pan) return;
  let N; try{ N=PJ.normal(pjVisible(profile)||profile); }catch(e){ return; } const O=(PJ.opciones(N).ojos)||[]; const ya=pan.querySelector(".ojsw");
  if(!O.length){ ya?.previousElementSibling?.remove(); ya?.remove(); return; }
  const plus=esPlus(), act=N.ojos||"base", h=O.map(([k,n,c])=>{ const lk=!plus&&k!=="base";
    return '<button data-a="pjSet" data-p="ojos|'+k+'" aria-pressed="'+(k===act)+'" aria-label="'+esc(n)+(lk?' (Scaeli+)':'')+'" title="'+esc(n)+'" style="background:'+c+'"'+(lk?' class="lock">'+ic("lock"):'>')+'</button>'; }).join("");
  if(ya){ if(ya.dataset.h!==h){ ya.innerHTML=h; ya.dataset.h=h; } return; }
  const sw=[...pan.querySelectorAll(".sw")].find(s=>s.querySelector('[data-p^="cpelo|"]')); const ref=sw||pan.lastElementChild;
  const d=document.createElement("div"); d.className="sw pjsw ojsw"; d.innerHTML=h; d.dataset.h=h;
  const e=document.createElement("div"); e.className="eyebrow"; e.textContent="Color de ojos"+(plus?"":" · Scaeli+");
  ref.insertAdjacentElement("afterend",d); d.insertAdjacentElement("beforebegin",e); }
/* 2.44: el color de ojos se sacó junto con los retoques del personaje (Lorenzo: «terminaste estropeando un montón de ropa… no lo hagas vos:
   o lo hacés con PixelLab o con Gemini»). ojosRetocar queda sin usar hasta que haya máscaras de ojos hechas sobre dibujos de PixelLab. */

/* 2.43 · EL FOGÓN EN RONDA (Lorenzo: «preferible que hagamos una ronda y nos veamos todos, mejor que no le pongamos nombre, solo la skin»).
   Todos alrededor del fuego, sin nombres y sin taparse: los que rezaron en la semana en la ronda de adentro (los de más rango, a los
   costados del fuego); los demás, en la de afuera y en penumbra. Nadie queda delante ni detrás del fuego. Cada uno con su personaje
   de hoy (el dibujo actual, por piezas). */
const FOGON_C={x:.5,y:.79}, FOGON_TAM2=90;
function fogonRonda(n,adentro){ const R=adentro?{x:.31,y:.13}:{x:.45,y:.19}, out=[];
  // lugares parejos a lo ancho de la ronda (así nadie queda detrás de otro); los del medio van atrás del fuego (nunca delante),
  // los de los costados, alternados adelante y atrás. Los primeros (más rango) toman los lugares junto al fuego, a los costados.
  if(!n) return out; const xs=n===1?[-.85]:Array.from({length:n},(_,i)=>-1+2*i/(n-1));
  const L=xs.map((x,i)=>{ const atras=Math.abs(x)<.45||i%2===1, yy=Math.sqrt(Math.max(0,1-x*x))*(atras?-1:1)*(Math.abs(x)>.95?0:1); return {x,y:yy}; });
  L.sort((a,b)=>(Math.abs(b.x)-Math.abs(a.x))||(b.y-a.y));
  L.forEach(q=>out.push([FOGON_C.x+R.x*q.x,FOGON_C.y+R.y*q.y])); return out; }
/* 2.49: en la parroquia, de pie frente al altar: los que rezaron en la semana adelante (hasta 6), los demás en la fila de atrás, en penumbra.
   Cada fila, pareja a lo ancho y centrada; la de atrás va corrida medio lugar para que nadie quede tapado. [x, y de los pies] */
function parroquiaFilas(n,adelante){ if(!n) return []; const y=adelante?.97:.84, ancho=adelante?.72:.8, paso=n>1?Math.min(adelante?.15:.1,ancho/(n-1)):0, x0=.5-paso*(n-1)/2+(adelante?0:(n%2?paso/2:0));
  return Array.from({length:n},(_,i)=>[Math.max(.1,Math.min(.9,x0+i*paso)),y]); }
try{ fogonPintar=function(){ if(view!=="grupo"||sobrio()) return; const ban=document.querySelector("#app .sbanner.gban"); if(!ban||!grupo||!Array.isArray(grupo.L)||!grupo.L.length) return;
  const act7=m=>{ const t0=Date.now()-7*864e5; return esYoMiembro(m)||(Array.isArray(m.act)&&m.act.some(a=>Array.isArray(a)&&+a[3]>=t0)); };
  const pts=m=>esYoMiembro(m)?(()=>{ try{ return +(typeof rangoPuntos==="function"?rangoPuntos():m.rg)||0; }catch(e){ return +m.rg||0; } })():(+m.rg||0);
  const T=grupo.L.slice().sort((a,b)=>(act7(b)-act7(a))||(pts(b)-pts(a))), A=T.filter(act7).slice(0,6), B=T.filter(m=>!act7(m)).slice(0,10-A.length);
  const firma="p1|"+A.concat(B).map(m=>{ const yo1=esYoMiembro(m); return m.uid+":"+JSON.stringify(yo1?pjVisible(profile):(m.av||{}))+":"+(yo1?mascota():(m.ac||""))+":"+rezoHoyMiembro(m); }).join("|");   // 2.50: el propio, con lo que tiene puesto ahora
  if(ban.dataset.fog===firma) return; ban.dataset.fog=firma; ban.classList.add("fog","ronda","parr");
  /* 2.49 (Lorenzo: «sacá la escena del fogón; poné a los miembros parados frente al altar, adentro de una parroquia»): el fondo es el
     interior de la parroquia de PixelLab (herramientas/pixellab_parroquia/) y los personajes, de pie en dos filas frente al altar */
  const img=ban.querySelector("img"); if(img) img.setAttribute("src","assets/ilus/daily_parroquia.png");
  ban.querySelector(".fogon")?.remove(); const f=document.createElement("span"); f.className="fogon"; f.setAttribute("aria-hidden","true");
  const PA=parroquiaFilas(A.length,true), PB=parroquiaFilas(B.length,false);
  A.concat(B).forEach((m,i)=>{ const dentro=i<A.length, [x,y]=dentro?PA[i]:PB[i-A.length], yo=esYoMiembro(m), av=yo?pjVisible(profile):(m.av||{}), ac=yo?mascota():m.ac;
    const s=document.createElement("span"); s.className="fm"+(rezoHoyMiembro(m)?" rezo":"")+(dentro?"":" lejos")+(x>FOGON_C.x?" der":" izq");
    s.style.left=(x*100)+"%"; s.style.top=(y*100)+"%"; s.style.zIndex=String(Math.round(y*100));
    s.innerHTML='<canvas width="128" height="128"></canvas>'+(ac&&ACOMPS.concat([NINO]).some(a=>a[0]===ac)?'<img class="fma" src="assets/acompanantes/'+ac+'.png" width="40" height="40" alt="">':'');   // 2.44: sin la velita (Lorenzo: «no sé qué son esas luces amarillas»)
    f.appendChild(s); try{ PJ.pintar(s.querySelector("canvas"),av,"south",FOGON_TAM2); }catch(e){} });
  ban.appendChild(f); }; }catch(e){}

/* 2.43 · MEDALLA DE CONSTANCIA (Lorenzo: «medalla al grupo o logro por haber estado en el ranking 1»): cuando tu grupo va 1.º en la
   constancia de los grupos (de al menos dos), esa semana gana una medalla; se guarda en profile.medallas[gid] = [lunes de cada semana].
   Se ve en la portada del grupo y en «Constancia de los grupos». */
const semanaMed=()=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.toISOString().slice(0,10); };
const medallasDe=gid=>{ const M=(profile&&profile.medallas)||{}; return Array.isArray(M[gid])?M[gid]:[]; };
function medallaRetocar(){ if(view!=="grupo"||!profile||!grupo||!grupo.gid||sobrio()) return; const ban=document.querySelector("#app .sbanner.gban"); if(!ban) return;
  const t=ban.textContent||"", m=t.match(/(\d+)\.º de (\d+) grupos/), gid=grupo.gid, L=medallasDe(gid);
  if(m&&+m[1]===1&&+m[2]>=2&&!L.includes(semanaMed())){ const M={...(profile.medallas||{})}; M[gid]=L.concat([semanaMed()]).slice(-104); const pr={...profile,medallas:M}; profile=pr;
    try{ backend.setDoc("daily_settings/profile",pr); }catch(e){} setTimeout(()=>{ try{ toast("¡Medalla de constancia! Tu grupo va primero esta semana."); }catch(e){} },300); }
  const n=medallasDe(gid).length, gt=ban.querySelector(".gt"); if(!gt) return; let b=gt.querySelector(".gmed");
  if(!n){ b?.remove(); return; } const h='<span class="gmedi" aria-hidden="true"></span>'+(n===1?"Medalla de constancia":n+" medallas de constancia");
  if(!b){ b=document.createElement("span"); b.className="gmed"; gt.appendChild(b); } if(b.innerHTML!==h) b.innerHTML=h; b.setAttribute("aria-label",(n===1?"Una medalla":n+" medallas")+" de constancia: semanas en que el grupo fue primero"); }
{ const rn8=renderNow; renderNow=function(){ rn8(); try{ medallaRetocar(); }catch(e){} }; try{ window.__medalla=medallaRetocar; }catch(e){} }
/* ═════════ 2.49 · EL SISTEMA DE DISEÑO SOBRE LA 2.46.1 (guía de Lorenzo del 26/12/2026) ═════════
   La 2.46.1 queda como estaba (sus dibujos, la skin grande en Hoy, el fogón, sus pantallas) y encima van los tokens (css/tokens.css),
   las piezas (css/componentes.css), los ocho estilos de letra (css/v5-tipos.css, generado), el ajuste fino (css/v5.css) y js/v5.js
   (los modos, los íconos pixel, la cruz que no se va al bajar, vibraciones y festejos). Cuatro pestañas: Hoy, Rezar, Día y Yo;
   a Grupo se entra desde Hoy y desde Yo, con «volver» arriba a la izquierda. */
let vistaOrigen="hoy";
{ const ia=irA; irA=function(v,deAtras){ if((v==="grupo"||v==="mas")&&view!=="grupo"&&view!=="mas") vistaOrigen=view==="rezar"||view==="dia"||view==="yo"?view:"hoy"; return ia.call(this,v,deAtras); }; }
const subTop=(t,der)=>'<div class="subtop"><button class="iconbtn" data-a="volverTab" aria-label="Volver">'+ic("left")+'</button><b class="st">'+t+'</b><span class="r">'+(der||'')+'</span></div>';
/* 2.49 (Lorenzo: «dice Grupo, GRUPO y Tu grupo: dejá uno solo»): el encabezado de la pantalla pasa a la barra fija de arriba
   (volver, el título y su acción a la derecha) y se saca el de abajo */
const CAB_RE=/^<div class="top"><div class="l"><div class="eyebrow">[\s\S]*?<\/div><h1 class="title">([\s\S]*?)<\/h1><\/div><div class="r">([\s\S]*?)<\/div><\/div>/;
const unaCabecera=(h,def)=>{ if(typeof h!=="string") return h; const m=h.match(CAB_RE); if(!m) return subTop(def)+h; return subTop(m[1].replace(/<br\s*\/?>/g," "),m[2].replace(/<button class="iconbtn" data-a="irYo"[\s\S]*?<\/button>/,""))+h.slice(m[0].length); };
{ const rg=renderGrupo; renderGrupo=function(){ return unaCabecera(rg(),"Grupo"); }; }
{ const rm=renderMas; renderMas=function(){ return unaCabecera(rm(),"Ajustes"); }; }
ACC.irGrupo=function(){ irA("grupo"); };
ACC.volverTab=function(){ const v=view==="mas"?"yo":(vistaOrigen||"hoy"); irA(v==="grupo"||v==="mas"?"hoy":v); };
ACC.irYo=function(){ irA("yo"); };
/* En Hoy, al grupo se entra por su tarjeta («Tu grupo», fija de entrada). Si alguien la saca en «Personalizar Hoy», no vuelve por otro
   lado (regla de la 2.29): le queda «Mi grupo» en Yo. */
/* las pestañas: en Grupo se ilumina la de donde viniste; en Ajustes, Yo. Y cada pantalla pasa por los retoques del sistema */
{ const rn=renderNow; renderNow=function(){ rn(); try{ if(view==="grupo"){ document.querySelectorAll('.nav button[data-view="'+vistaOrigen+'"]').forEach(b=>b.setAttribute("aria-current","page")); }
    document.body.dataset.vista=view; v5Retocar("app"); if(ready&&profile) vicRevisar(); }catch(e){} }; }
{ const rs=renderSheet; renderSheet=function(){ rs(); try{ v5Retocar("hoja"); }catch(e){} }; }
/* Mi lucha: las tres misiones del día (d.vm = {lucha: [1,0,1]}) */
ACC.vicMis=async function(p){ const [id,i]=String(p).split("|"), d=dayOf(hoy()), vm={...(d.vm||{})}, L=Array.isArray(vm[id])?vm[id].slice(0,3):[0,0,0]; while(L.length<3) L.push(0);
  L[+i]=L[+i]?0:1; vm[id]=L; await setDay(hoy(),{vm,t:Date.now()}); if(sheet&&sheet.view==="lucha") renderSheetQuieto(); vicRevisar(); };
{ const vr=ACC.vicResisti; ACC.vicResisti=async function(...a){ const r=await vr.apply(this,a); try{ vicRevisar(); }catch(e){} return r; }; }
/* festejo mediano: completar todas las diarias de hoy (el personaje salta y lo dice) */
{ const da=ACC.diaria; ACC.diaria=async function(p,...a){ const antes=diariasHoy().filter(x=>!x.ok).length; const r=await da.apply(this,[p,...a]);
    try{ const D=diariasHoy(); if(antes>0&&D.length>1&&D.every(x=>x.ok)) festejoMediano("¡Completaste las diarias de hoy!","Todo lo de hoy, ofrecido a Dios. Mañana, de nuevo."); }catch(e){} return r; }; }
/* Ajustes: vibración y festejos, que se pueden apagar */
ACC.vibrarSet=function(){ vibrarSet(!vibraOn()); render(); };
ACC.festejosSet=function(){ festejosSet(!festejosOn()); render(); };
try{ v5Instalar({get:()=>({view,sheet,profile,pj:(()=>{ try{ return pjVisible(profile); }catch(e){ return profile; } })()})}); }catch(e){}

/* ═════════ 2.50 (Lorenzo, 26/12: «actualizar la ropa que uso en el grupo», «sacar rapado», el aviso cortado, «fijate en el video
   que cambia el tamaño del personaje», el pelo ondas de la mujer con los colores) ═════════
   En el grupo, cada uno se ve como se ve en Yo: la ficha lleva todo lo que se ve del personaje (ropa, peinado, edad, piel, color de pelo y
   de pantalón, barba, cara y altura), con lo que se ve con Scaeli+ o sin él. Las versiones viejas leen sexo, ropa y peinado, como siempre.
   Se manda sola cada vez que cambia (grupoSync compara con lo último que mandó: si no cambió, no escribe). */
const FICHA_DEF={edad:"joven",tono:"base",alt:"media",barba:"no",cara:"base",cpelo:"base",pant:"base"};
function fichaAv(){ const N=PJ.normal(pjVisible(profile||{})||{}), av={sx:N.sx,prenda:N.prenda,peinado:N.peinado};
  const v={edad:N.edad,tono:N.tono,alt:N.alt,barba:N.barba,cara:N.cara,cpelo:N.pelo,pant:N.pant};
  Object.keys(v).forEach(k=>{ if(v[k]!=null&&v[k]!==FICHA_DEF[k]) av[k]=v[k]; }); return av; }
{ const mf2=miFicha; miFicha=function(...a){ const r=mf2.apply(this,a); try{ if(r&&typeof r==="object"&&profile) r.av=fichaAv(); }catch(e){} return r; }; }
/* Al cambiar algo en Yo (estado de vida, ropa…) la pantalla se vuelve a armar y el fondo y el acompañante desaparecían un instante
   (la imagen nueva tarda un cuadro en verse): se reusan las imágenes que ya estaban, si son las mismas. */
const IMG_FIJAS="#app #pjsec img, #app .hero2 img, #app .sbanner img";
{ const rn9=renderNow; renderNow=function(){ const prev=new Map();
    try{ document.querySelectorAll(IMG_FIJAS).forEach(i=>{ const s=i.getAttribute("src"); if(s&&i.complete&&i.naturalWidth&&!prev.has(s)) prev.set(s,i); }); }catch(e){}
    rn9();
    try{ if(prev.size) document.querySelectorAll(IMG_FIJAS).forEach(n=>{ const s=n.getAttribute("src"), o=prev.get(s); if(!o||o===n||o.isConnected) return; prev.delete(s);
      [...o.attributes].forEach(a=>{ if(!n.hasAttribute(a.name)) o.removeAttribute(a.name); }); [...n.attributes].forEach(a=>{ if(o.getAttribute(a.name)!==a.value) o.setAttribute(a.name,a.value); }); n.replaceWith(o); }); }catch(e){}
    try{ if(grupo&&grupo.gid&&profile) grupoSync(); }catch(e){} }; }

/* ═════════ 2.51 (Lorenzo, 27/12): UN SOLO RANGO GENERAL, como Habitica: todo lo que hacés suma y lo que dejás de hacer resta; los
   corazones se pierden por los días sin entrar y se recuperan rezando; el personaje pierde el color de a poco y lo recupera al rezar;
   protectores de rango (solo con monedas); las medallas de Mi lucha suman al rango; un premio por cada rango, que no se compra;
   sin tareas; cómo se ganan las monedas; la etiqueta «S+»; la Tienda y el panel «Acomodar» ═════════
   Todo se calcula de los días guardados (si destildás algo, se corrige solo). Lo nuevo que se guarda:
   · profile.rg2 = {ini}  desde qué día cuentan los días sin entrar (el día que se abrió la 2.51: nadie pierde por lo de antes)
   · daily_days/<fecha>.ent = 1 y .ddn = cuántas diarias propias había ese día (para las que quedaron sin hacer)
   · profile.prot = [{f}]  los protectores comprados (se gastan solos, en orden, el primer día sin entrar después de comprarlos)
   · profile.rgMax  el mejor rango alcanzado (los premios quedan aunque el rango baje) · profile.iconoOro / auraNo  usar o no esos premios */
/* la app puede dibujar Hoy antes de que este bloque termine de cargarse (los datos llegan mientras el módulo espera): lo que se llama
   desde el código de arriba pasa por estas funciones, que se izan y no fallan antes de tiempo (RG_LISTO es var: vale undefined hasta el final) */
var RG_LISTO;
function hoy251(k){ if(!RG_LISTO) return ''; return k==="rango"?rangoHoyHTML():extranioHTML(); }
function medPts(i){ return RG_LISTO?(MEDALLA_PTS[i]||0):0; }
function splusHTML(){ return '<i class="splus" aria-hidden="true">S+</i>'; }
function rgPremioOk(k){ return RG_LISTO?rgPremio(k):false; }
function tareasApp(){ return false; }
const TAREAS_APP=false, SPLUS=splusHTML();
const RG_UMBRAL=[0,300,1000,2500,5000,9000,15000,25000];
const RG_TITULO=["","Fiel en lo poco","Constante","Perseverante","Firme en la fe","Lámpara encendida","Alma de oración","Testigo de la luz"];
const RG_PREMIO=[null,
  ["titulo","Un título bajo tu nombre","«Fiel en lo poco», y cambia con cada rango. Se ve en Yo y en tu grupo."],
  ["marco","Marco dorado","Para tu personaje y tu nombre, en Yo y en tu grupo."],
  ["tema","Colores «Vitral»","El azul de los vitrales en toda la app."],
  ["icono","Ícono dorado","El logo de Scaeli en oro."],
  ["aura","Aura de luz","Una luz dorada alrededor de tu personaje."],
  ["comp","Un compañero especial","Un acompañante que no está en la Tienda."],
  ["santo","La ropa de un santo","Una skin de santo que no está en la Tienda."]];
const RG_RESTA={ausente:25,caida:3,diaria:2}, MEDALLA_PTS=[0,10,50,150,400,800,1500], PROT_PRECIO=100, PROT_MAX=2, XP_EXTRA={lec:10,ado:10};
ACENTOS.push(["vitral","Vitral","#7FA8E0","#2C5A94"]);
/* la Lectio y la adoración también suman (como cuentan para la racha desde la 2.49) */
{ const xd0=xpDia; xpDia=function(f){ let p=xd0(f); const d=dayOf(f); if(d){ if(d.lec&&typeof d.lec==="object"&&Object.keys(d.lec).length) p+=XP_EXTRA.lec; if(d.adh||(Array.isArray(d.ado)&&d.ado.length)) p+=XP_EXTRA.ado; } return p; }; }
const visitado=f=>{ const d=dayOf(f); return !!(d&&(d.ent||rezoAlgo(d)||Object.keys(d.hb||{}).length||Object.keys(d.vc||{}).length||d.nota)); };
/* cuántas cosas rezaste un día: cada una te devuelve un corazón */
const rezosDia=d=>{ if(!d) return 0; let n=0; ["m","n","e","x","s","misa","nov","a","ta"].forEach(k=>{ if(d[k]) n++; }); if(d.r) n+=Math.max(1,d.rn||1);
  n+=Object.values(d.h||{}).filter(Boolean).length+Object.values(d.cam||{}).filter(Boolean).length; if(d.adh||(Array.isArray(d.ado)&&d.ado.length)) n++;
  if(d.lec&&typeof d.lec==="object"&&Object.keys(d.lec).length) n++; if(d.wo&&d.wo.offered) n++; return n; };
const rgIni=()=>{ const r=(profile||{}).rg2; return (r&&/^\d{4}-\d\d-\d\d$/.test(r.ini||""))?r.ini:hoy(); };
const protList=()=>Array.isArray((profile||{}).prot)?profile.prot.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.f||"")):[];
function medallasPts(){ let s=0; const M=(profile||{}).vicEsc||{}; vicList().forEach(v=>{ let b=+M[v.id]||0; try{ b=Math.max(b,vicProg(v).mejorI); }catch(e){} for(let i=1;i<=b&&i<MEDALLA_PTS.length;i++) s+=MEDALLA_PTS[i]; }); return s; }
let rgMemo={k:"",v:null};
function rgCalc(){ const H=hoy(), ini=rgIni(), ks=Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=H).sort();
  let firma=H+"|"+ini+"|"+ks.length+"|"+JSON.stringify([(profile||{}).prot,(profile||{}).vicEsc,(profile||{}).vic,espCuenta()]); ks.forEach(k=>{ const d=days[k]; firma+="|"+((d&&d.t)||0)+(d&&d.ent?"e":""); });
  if(rgMemo.k===firma&&rgMemo.v) return rgMemo.v;
  const desde=ks.length&&ks[0]<ini?ks[0]:ini, compras=protList().map(x=>x.f).sort(), espB={};
  if(espCuenta()) for(let lun=lunesDe(desde); lun<=H; lun=addDays(lun,7)) espMisiones(lun).forEach(m=>{ const s=espEstado(m,lun); if(s.dia) espB[s.dia]=(espB[s.dia]||0)+m[3]; });
  let pts=0, suma=0, resta=0, aus=0, disp=0, ci=0, fuera=0; const usados=[];
  for(let f=desde; f<=H; f=addDays(f,1)){ while(ci<compras.length&&compras[ci]<f){ disp++; ci++; }
    const d=dayOf(f); let g=xpDia(f)+(espB[f]||0), r=0; Object.values(d.hb||{}).forEach(x=>{ r+=RG_RESTA.caida*((x&&x.m)||0); });
    if(f>=ini&&f<H){ if(!visitado(f)){ fuera++; if(disp>0){ disp--; usados.push(f); } else { r+=RG_RESTA.ausente; aus++; } }
      else { fuera=0; if(typeof d.ddn==="number") r+=RG_RESTA.diaria*Math.max(0,d.ddn-Object.values(d.dd||{}).filter(Boolean).length); } }
    pts=Math.max(0,pts+g-r); suma+=g; resta+=r; }
  disp+=compras.length-ci; const med=medallasPts();
  const v={pts:pts+med,suma,resta,aus,usados,prot:disp,med,fuera}; rgMemo={k:firma,v}; return v; }
function rgInfo(i){ i=Math.max(0,Math.min(RANGOS.length-1,+i||0)); return {i,n:RANGOS[i],base:RANGOS[i],arch:RG_ARCH[i],sub:"",piso:RG_UMBRAL[i],sig:i+1<RG_UMBRAL.length?RG_UMBRAL[i+1]:null,sigN:i+1<RANGOS.length?RANGOS[i+1]:"",tit:RG_TITULO[i]}; }
rangoDe=function(p){ p=+p||0; let i=0; while(i+1<RG_UMBRAL.length&&p>=RG_UMBRAL[i+1]) i++; return rgInfo(i); };
rangoPts=function(){ return rgCalc(); };
insignia=function(rg,tam){ return '<span class="rgi'+(tam<40?' ch':'')+'"><img class="escudo px" src="assets/rangos/'+rg.arch+'.png" width="'+tam+'" height="'+tam+'" alt="Rango '+esc(rg.n)+'"></span>'; };
const rgMejor=()=>Math.max(+((profile||{}).rgMax)||0,rangoDe(rgCalc().pts).i);
const rgPremio=k=>{ const i=RG_PREMIO.findIndex(x=>x&&x[0]===k); return i>0&&rgMejor()>=i; };
/* el rango de los demás: las versiones nuevas mandan rk (el escalón); las viejas, sus puntos de la escala de antes */
function rgDeMiembro(x,esYo){ if(!RG_LISTO) return {i:0,n:"Hierro",base:"Hierro",arch:"hierro",sub:"",piso:0,sig:null,sigN:"",tit:""}; if(esYo) return rangoDe(rgCalc().pts); if(x&&typeof x.rk==="number") return rgInfo(x.rk); const p=+((x||{}).rg)||0; let k=0; while(k+1<RANGOS.length&&p>=RG_PISO[(k+1)*3]) k++; return rgInfo(k); }
function rgMini(uid){ if(!RG_LISTO||sobrio()) return ''; const m=((grupo&&grupo.L)||[]).find(y=>y.uid===uid); if(!m&&uid!==yo()) return ''; const rg=rgDeMiembro(m||{},uid===yo()); return '<img class="rgmini px" src="assets/rangos/'+rg.arch+'.png" width="16" height="16" alt="'+esc(rg.n)+'" title="'+esc(rg.n)+'"> '; }
/* la ficha del grupo: el escalón (rk), el mejor alcanzado (rkm, para el marco) y, para las versiones viejas, rg en su escala */
{ const mf3=miFicha; miFicha=function(...a){ const r=mf3.apply(this,a); try{ if(r&&typeof r==="object"){ const rg=rangoDe(rgCalc().pts); r.rk=rg.i; r.rkm=rgMejor(); r.rg=RG_PISO[rg.i*3]; } }catch(e){} return r; }; }

/* ── corazones: se pierde uno por cada día sin entrar; cada oración que rezás devuelve uno; confesarte, todos. Nunca se compran ── */
function vida2(){ const H=hoy(); let c=VIDA_MAX, fuera=0, antes=0;
  for(let f=rgIni(); f<=H; f=addDays(f,1)){ const d=dayOf(f); if(f<H&&!visitado(f)){ c=Math.max(0,c-1); fuera++; continue; } if(f===H) antes=fuera; fuera=0; c=Math.min(VIDA_MAX,c+rezosDia(d)); if(d.cj) c=VIDA_MAX; }
  return {c,max:VIDA_MAX,fuera:antes}; }
vidaDe=function(){ const V=vida2(); return {c:V.c,ganadas:0,cero:false,max:V.max,caidasHoy:0}; };
/* las monedas: 1 por cada punto de lo que rezás y hacés (el doble con Scaeli+), menos lo gastado. Ya no se cortan por los corazones */
bolsa=function(){ const V=vida2(), x=esPlus()?2:1; let g=0; Object.keys(days).forEach(k=>{ if(/^\d{4}-\d\d-\d\d$/.test(k)&&k<=hoy()) g+=xpDia(k); });
  return {c:V.c,max:V.max,cero:false,ganadas:g*x,doble:x===2,monedas:Math.max(0,g*x-gastoDe()),caidasHoy:0,fuera:V.fuera}; };
vidaToast=function(){ return ""; };
vidaHoyHTML=function(){ return ""; };   // los corazones van en la tarjeta del rango
const corazonesHTML=(V,cls)=>'<span class="rgcor'+(cls?" "+cls:"")+'" role="img" aria-label="'+V.c+' de '+V.max+' corazones">'+Array.from({length:V.max},(_,i)=>'<img class="px'+(i<V.c?'':' off')+'" src="assets/iconos/corazon.png" width="32" height="32" alt="">').join("")+'</span>';
/* qué hacer hoy para subir: lo que todavía no rezaste, lo que más suma primero */
function rgSugerencias(){ const d=dayOf(hoy()), mo=momento(), S=[];
  if(!d.r) S.push(["el Rosario",XP.r]); if(!d.e) S.push(["el Evangelio",XP.e]);
  const k=mo==="manana"?"m":mo==="noche"?"n":null; if(k&&!d[k]) S.push([k==="m"?"la oración de la mañana":"la oración de la noche",XP[k]]);
  if(!d.x&&(mo==="tarde"||mo==="noche")) S.push(["el examen",XP.x]);
  try{ const lh=horaLHahora(); if(!((d.h||{})[lh])) S.push(["una hora de la Liturgia",XP.h]); }catch(e){}
  return S.sort((a,b)=>b[1]-a[1]); }
function rgPct(C,rg){ return rg.sig!=null?Math.max(3,Math.min(100,Math.round((C.pts-rg.piso)/(rg.sig-rg.piso)*100))):100; }
const faltaTxt=(C,rg)=>rg.sig!=null?'Te '+(rg.sig-C.pts===1?'falta 1 punto':'faltan '+(rg.sig-C.pts).toLocaleString("es-AR")+' puntos')+' para '+esc(rg.sigN):'Llegaste al rango más alto';
function rangoHoyHTML(){ if(sobrio()) return ''; const C=rgCalc(), rg=rangoDe(C.pts), V=vida2(), pct=rgPct(C,rg), sug=rgSugerencias().slice(0,2), ay=addDays(hoy(),-1);
  return '<button class="card rgh" data-a="rango" aria-label="Tu rango: '+esc(rg.n)+'. Cómo se sube">'+insignia(rg,64)+
   '<span class="n"><span class="eyebrow">Tu rango</span><b>'+esc(rg.n)+'</b>'+corazonesHTML(V,"rgarriba")+'<span class="bar v5lbar" aria-hidden="true"><i data-k="rango" data-a="'+pct+'" style="width:'+pct+'%"></i></span><small>'+faltaTxt(C,rg)+'</small>'+
   (sug.length?'<small class="rgsube">Para subir hoy: '+sug.map(s=>esc(s[0])+' <b>+'+s[1]+'</b>').join(' · ')+'</small>':'<small class="rgsube">Hoy ya sumaste '+xpDia(hoy())+' puntos</small>')+'</span>'+
   '<span class="rgpie">'+/* 2.52: los corazones subieron, junto al nombre del rango; abajo queda la leyenda */'<small>'+(V.c>=V.max?'Corazones llenos':V.c+' de '+V.max+' · se recuperan rezando')+(C.usados.includes(ay)?' · tu protector cuidó tu rango ayer':'')+'</small></span></button>'; }
/* el personaje pierde el color de a poco (con 0 corazones queda gris) y te lo dice con cariño */
function extranioHTML(){ if(sobrio()||!profile) return ''; const V=vida2(); if(V.c>=V.max) return ''; const hoyRezo=rezosDia(dayOf(hoy()))>0;
  const t=hoyRezo?"¡Gracias por volver! Ya tengo más color. Cada oración que rezás me devuelve un corazón.":V.c===0?"¡Te extrañé mucho! Me fui quedando gris mientras no estabas. Rezá algo conmigo y vuelvo a tener color.":"¡Te extrañé!"+(V.fuera>1?" Pasaron "+V.fuera+" días.":"")+" Cada oración que rezás me devuelve un poco de color.";
  return '<div class="ds-dialogo extranio" role="status"><span class="ds-retrato" data-retrato="64"></span><p><b>Tu personaje</b>'+esc(t)+'</p></div>'; }
function pjColor(){ try{ /* el retrato del diálogo se dibuja una sola vez: si salió vacío (los dibujos todavía no habían cargado), se rehace */
    document.querySelectorAll(".extranio .ds-retrato canvas").forEach(c=>{ try{ const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data; let hay=false; for(let i=3;i<d.length;i+=16) if(d[i]){ hay=true; break; } if(!hay){ c.remove(); v5Retocar("app"); } }catch(e){} }); }catch(e){}
  try{ const V=vida2(), r=document.documentElement; r.style.setProperty("--pj-sat",String(Math.round(V.c/V.max*100)/100)); r.classList.toggle("pj-aura",rgPremio("aura")&&!(profile||{}).auraNo&&!sobrio());
    const oro=rgPremio("icono")&&!!(profile||{}).iconoOro; document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(l=>{ const base=l.rel==="icon"?"icon-192.png":"apple-touch-icon.png", h="icons/"+(oro?"oro/":"")+base; if(l.getAttribute("href")!==h) l.setAttribute("href",h); });
    document.querySelectorAll('img[src="icons/icon-192.png"],img[src="icons/oro/icon-192.png"]').forEach(i=>{ const h=oro?"icons/oro/icon-192.png":"icons/icon-192.png"; if(i.getAttribute("src")!==h) i.setAttribute("src",h); }); }catch(e){} }
/* los colores «Vitral» (premio del rango Oro) se usan desde Tu rango */
{ const aa0=acentoAplicar; acentoAplicar=function(){ const a=(profile||{}).acento; if(a==="vitral"&&rgPremio("tema")){ document.documentElement.setAttribute("data-acento","vitral"); document.documentElement.removeAttribute("data-lit"); return; } return aa0(); }; }

/* ── la entrada de cada día y subir de rango ── */
let entHecha="";
function entradaMarcar(){ if(!ready||!profile||!backend||!diasOk) return; const H=hoy(); if(entHecha===H) return; entHecha=H; const P=[];
  if(!(profile.rg2&&profile.rg2.ini)){ const pr={...profile,rg2:{ini:H}}; profile=pr; P.push(backend.setDoc("daily_settings/profile",pr)); }
  const d=dayOf(H); if(!d.ent){ days[H]={...d,ent:1,ddn:0};   /* 2.53: sin diarias en la app, no restan */ P.push(backend.setDoc("daily_days/"+H,days[H])); }
  Promise.all(P).catch(()=>{}); }
let rgRevisando=false;
function rgRevisar(){ if(rgRevisando||!profile||!backend||!diasOk||sobrio()||!(profile.rg2&&profile.rg2.ini)) return; /* sin inicio (datos recién borrados) no se escribe nada */ const i=rangoDe(rgCalc().pts).i, ant=profile.rgMax;
  if(typeof ant==="number"&&i<=ant) return; rgRevisando=true; const pr={...profile,rgMax:Math.max(i,+ant||0)}; profile=pr;
  Promise.resolve(backend.setDoc("daily_settings/profile",pr)).catch(()=>{}).finally(()=>{ rgRevisando=false; });
  if(typeof ant==="number"&&i>ant){ const R=rgInfo(i), P=RG_PREMIO[i]; setTimeout(()=>{ try{ festejoGrande({img:"assets/rangos/"+R.arch+".png",titulo:"¡Subiste a "+R.n+"!",texto:(P?"Ganaste: "+P[1]+". ":"")+"Lo que ganás queda, aunque un día bajes. Seguí rezando cada día."}); }catch(e){} },400); } }
{ const rn10=renderNow; renderNow=function(){ rn10(); try{ entradaMarcar(); pjColor(); if(ready&&profile) rgRevisar(); }catch(e){} }; }
{ const es10=endSession; endSession=function(){ entHecha=""; return es10(); }; }
{ const rs10=renderSheet; renderSheet=function(){ rs10(); try{ pjColor(); }catch(e){} }; }

/* ── Yo: el nombre con el rango, su título y su marco ── */
function placaHTML(){ if(sobrio()) return ''; const raw=profile||{}, P=PJ.normal(pjVisible(raw)), nom=raw.nombre||(user&&user.displayName&&user.displayName.split(" ")[0])||(P.sx==="f"?"Peregrina":"Peregrino"), rg=rangoDe(rgCalc().pts);
  return '<button class="placa'+(rgPremio("marco")?' rgmarco':'')+'" data-a="rango" aria-label="Tu rango: '+esc(rg.n)+'">'+insignia(rg,32)+'<span class="n"><b>'+esc(nom)+'</b><small>Rango '+esc(rg.n)+(rg.i>=1?' · <i>'+esc(rg.tit)+'</i>':'')+'</small></span>'+ic("right")+'</button>'; }
{ const ry0=renderYo; renderYo=function(...a){ let h=ry0.apply(this,a); if(typeof h!=="string"||sobrio()) return h; if(rgPremio("marco")) h=h.replace('class="card big confondo yohero','class="card big confondo yohero rgmarco2');
    return h.replace(/(<span>Fondo<\/span><\/button><\/div>)/,'$1'+placaHTML()); }; }

/* ── la hoja «Tu rango»: la escalera con sus premios, qué suma y qué resta, los corazones y los protectores. Y la de las monedas ── */
const SUMA_LISTA=()=>[["rosario","El Rosario","cada uno",XP.r],["evangelio","El Evangelio del día","",XP.e],["manana","La oración de la mañana","",XP.m],["noche","La oración de la noche","",XP.n],["examen","El examen del día","",XP.x],
  ["cruz","La Misa","",XP.misa],["novena","Un día de novena","",XP.nov],["lectio","La Lectio","",XP_EXTRA.lec],["adoracion","La adoración","",XP_EXTRA.ado],["caminos","Un día de un camino o retiro","",XP.cam],
  ["diarias","Cada diaria tuya cumplida","",XP.dd],["horas","Cada hora de la Liturgia","",XP.h],["santo","El santo del día","",XP.s],["habitos","Cada vez que sumás un hábito","",XP.hab],["lucha","Cada día que resistís en Mi lucha","",XP.vic]];
const filaSuma=x=>'<li><img class="px" src="assets/iconos/'+x[0]+'.png" width="32" height="32" alt=""><span>'+esc(x[1])+(x[2]?' <small>· '+esc(x[2])+'</small>':'')+'</span><b>+'+x[3]+'</b></li>';
/* 2.52 (Lorenzo: «acomodaría cómo presentamos el qué suma»): en grupos y en fichas de a dos, en vez de una lista larga */
const SUMA_GRUPOS=(conRango)=>{ const L=SUMA_LISTA(), by=k=>L.find(x=>x[0]===k);
  return [["Rezando","cada una suma una vez por día",["rosario","evangelio","manana","noche","examen","cruz","novena","lectio","adoracion","caminos"].map(by)],
    ["Tu día","",["horas","santo","habitos"].map(by)],
    [conRango?"Mi lucha y las misiones":"Mi lucha","",[by("lucha")].concat(conRango?[["escudos/plata","Cada medalla de Mi lucha","de 1, 7, 30, 90, 180 y 365 días: desde +10",1500,"hasta +1.500"],["estrella","Cada misión especial de la semana","",20]]:[])]].map(g=>[g[0],g[1],g[2].filter(Boolean)]); };
const fichaSuma=(x,signo)=>'<li class="rgt'+(signo==="−"?' menos':'')+'"><img class="px" src="assets/'+(x[0].includes("/")?x[0]:"iconos/"+x[0])+'.png" width="32" height="32" alt=""><span class="tl">'+esc(x[1])+(x[2]?'<small>'+esc(x[2])+'</small>':'')+'</span><b>'+(x[4]||((signo||"+")+x[3]))+'</b></li>';
const sumaHTML=(conRango)=>SUMA_GRUPOS(conRango).map(g=>'<div class="rgg"><span>'+esc(g[0])+'</span>'+(g[1]?'<small>'+esc(g[1])+'</small>':'')+'</div><ul class="rgtiles">'+g[2].map(x=>fichaSuma(x)).join("")+'</ul>').join("");
function shMonedas(){ const B=bolsa();
  return shTop("Cómo se ganan las monedas","Rezando y con tus hábitos; nunca con plata")+'<div class="scroll rgsheet">'+
   '<div class="card pad mntop"><img class="px" src="assets/iconos/monedas.png" width="64" height="64" alt=""><div><b>'+monedaHTML(B.monedas)+'</b><small>'+(B.doble?'Con Scaeli+ ganás el doble':'Tus monedas para la Tienda')+'</small></div></div>'+
   '<div class="card pad rgsuma"><div class="eyebrow">Cada cosa te da</div>'+sumaHTML(false)+
   '<p class="hint" style="margin:10px 0 0">'+(B.doble?'Estos números se duplican mientras tengas Scaeli+. ':'Con Scaeli+, el doble. ')+'Las monedas no se compran con plata. Se gastan en la Tienda: ropa, fondos, rosarios, colores, protectores de rango y tus propios premios.</p></div>'+
   '<button class="primary" data-a="tienda">'+ic("star")+' Ir a la Tienda</button></div>'; }
shComoFunciona=function(){ if(sheet&&sheet.p==="monedas") return shMonedas();
  const C=rgCalc(), rg=rangoDe(C.pts), mejor=rgMejor(), pct=rgPct(C,rg), V=vida2(), P=profile||{};
  const usar=(k,on,txt)=>'<button class="ghost g rgusar" data-a="rgUsar" data-p="'+k+'" aria-pressed="'+on+'">'+(on?ic("check")+' ':'')+txt+'</button>';
  const fila=(n,i)=>{ const R=rgInfo(i), pr=RG_PREMIO[i], gano=i<=mejor, yo1=i===rg.i, falta=Math.max(0,R.piso-C.pts);
    let acc=''; if(pr&&gano){ if(pr[0]==="tema") acc=usar("tema",P.acento==="vitral","Usar estos colores"); else if(pr[0]==="icono") acc=usar("icono",!!P.iconoOro,"Usar el ícono dorado"); else if(pr[0]==="aura") acc=usar("aura",!P.auraNo,"Mostrar el aura"); else if(pr[0]==="comp"||pr[0]==="santo") acc='<small class="muted">Llega en una próxima versión, y es tuyo.</small>'; }
    return '<div class="rgfila'+(yo1?' yo':'')+(gano?' ok':'')+'">'+insignia(R,40)+'<span class="n"><b>'+esc(n)+(yo1?' · hoy':'')+'</b><small>'+(i?R.piso.toLocaleString("es-AR")+' puntos':'El comienzo')+(i&&!gano?' · te faltan '+falta.toLocaleString("es-AR"):'')+'</small></span>'+
      (pr?'<span class="rgpr"><b>'+(gano?ic("check")+' ':'')+esc(pr[1])+'</b><small>'+esc(pr[2])+'</small>'+acc+'</span>':'<span class="rgpr"><small>Tu primer rango</small></span>')+'</div>'; };
  return shTop("Tu rango","Una sola escalera: lo que hacés suma, lo que dejás de hacer resta")+'<div class="scroll rgsheet">'+
   '<div class="card pad rgtop">'+insignia(rg,128)+'<div class="n"><span class="eyebrow">Hoy sos</span><b class="t-titulo">'+esc(rg.n)+'</b>'+(rg.i>=1?'<small class="rgtit">«'+esc(rg.tit)+'»</small>':'')+'<span class="bar v5lbar" aria-hidden="true"><i data-k="rangoH" data-a="'+pct+'" style="width:'+pct+'%"></i></span><small>'+C.pts.toLocaleString("es-AR")+' puntos · '+faltaTxt(C,rg)+'</small></div></div>'+
   '<div class="card pad rgsuma"><div class="eyebrow">Qué suma</div>'+sumaHTML(true)+'</div>'+
   '<div class="card pad rgsuma"><div class="eyebrow">Qué resta</div><ul class="rgtiles uno">'+
     [["salir","Un día sin entrar a la app","salvo que tengas un protector",RG_RESTA.ausente],["habitos","Cada caída en un hábito","",RG_RESTA.caida]].map(x=>fichaSuma(x,"−")).join("")+'</ul>'+
     '<p class="hint" style="margin:10px 0 0">Caer en Mi lucha no resta: la cuenta de días vuelve a 0, pero las medallas quedan.</p></div>'+
   '<div class="card pad rgesc2"><div class="eyebrow">La escalera y sus premios</div>'+RANGOS.map(fila).join("")+'<p class="hint" style="margin:10px 0 0">Los premios no se compran: se ganan subiendo. Si un día bajás, lo que ganaste sigue siendo tuyo. Rezar es siempre gratis y para todos: nunca se premia con oraciones.</p></div>'+
   '<div class="card pad"><div class="eyebrow">Tus corazones</div>'+corazonesHTML(V,"grande")+'<p class="hint" style="margin:8px 0 0">Perdés un corazón por cada día que no entrás. Cada oración que rezás te devuelve uno; confesarte, todos. No se compran. Sin corazones tu personaje queda gris, y vuelve a tener color en cuanto rezás.</p></div>'+
   '<div class="card pad rgprot"><img class="px" src="assets/iconos/lampara.png" width="32" height="32" alt=""><div class="n"><b>'+(C.prot?'Tenés '+C.prot+(C.prot===1?' protector':' protectores'):'Sin protectores')+'</b><small>Un protector cuida tu rango un día que no entres: ese día no resta. Se compran solo con monedas, '+PROT_PRECIO+' cada uno, hasta '+PROT_MAX+'. No se usan en Mi lucha.'+(C.usados.length?' Usados: '+C.usados.slice(-3).map(f=>f.slice(8)+"/"+f.slice(5,7)).join(", ")+'.':'')+'</small></div><button class="ghost g" data-a="tiendaTab" data-p="prot">Tienda</button></div>'+
   espHTML(false)+'</div>'; };
/* la tarjeta del rango en Yo: la misma escalera única (ya no «de perseverancia» ni de los últimos 30 días) */
rangoHTML=function(){ if(!RG_LISTO||sobrio()) return ''; const C=rgCalc(), rg=rangoDe(C.pts), pct=rgPct(C,rg);
  return '<div class="card rangoc r-'+rg.arch+'"><div class="rgtop">'+insignia(rg,64)+'<div class="n"><div class="eyebrow">Tu rango</div><b>'+esc(rg.n)+'</b><small>'+(rg.i>=1?'«'+esc(rg.tit)+'»':'Lo que hacés suma, lo que dejás de hacer resta')+'</small></div><div class="pt"><b>'+C.pts.toLocaleString("es-AR")+'</b><small>puntos</small></div></div>'+
   '<div class="rgesc" role="img" aria-label="Escalera de rangos: '+RANGOS.join(", ")+'">'+RANGOS.map((n,k)=>'<span class="'+(k===rg.i?"yo":k>rg.i?"falta":"")+'"><img class="escudo px" src="assets/rangos/'+RG_ARCH[k]+'.png" width="32" height="32" alt="">'+n+'</span>').join("")+'</div>'+
   '<div class="bar3"><i style="width:'+pct+'%"></i></div><p class="hint" style="margin:8px 0 12px">'+faltaTxt(C,rg)+'.</p>'+
   '<button class="ghost g" data-a="rango">Cómo se sube y los premios '+ic("right")+'</button></div>'; };
ACC.rango=()=>openSheet({view:"comofunciona"});
ACC.comoFunciona=ACC.comoFunciona||ACC.rango;
ACC.monedas=()=>openSheet({view:"comofunciona",p:"monedas"});
ACC.rgUsar=async p=>{ if(!profile) return; const pr={...profile};
  if(p==="tema"){ if(!rgPremio("tema")) return; pr.acento=pr.acento==="vitral"?"ambar":"vitral"; }
  else if(p==="icono"){ if(!rgPremio("icono")) return; pr.iconoOro=!pr.iconoOro; }
  else if(p==="aura"){ if(!rgPremio("aura")) return; pr.auraNo=!pr.auraNo; } else return;
  profile=pr; acentoAplicar(); pjColor(); try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} renderSheetQuieto(); render(); };

/* ── la Tienda: sin corazones a la venta (se recuperan rezando), con protectores; «¿Cómo se ganan?»; los botones centrados ── */
const TIENDA_TABS2=[["pj","Personaje","user"],["fon","Fondos","image"],["rez","Rezar","rosary"],["prot","Protector","flame"],["prem","Premios","star"]];
shTienda=function(){ const B=bolsa(), P=premList(), C=rgCalc(); let tab=(sheet&&sheet.tab)||"pj"; if(tab==="vida") tab="prot";
  const grid=h=>'<div class="tgrid">'+h+'</div>', sec=(t,s,h,cls)=>'<section class="tsec'+(cls?" "+cls:"")+'"><div class="tsech"><h4>'+t+'</h4>'+(s?'<p>'+s+'</p>':'')+'</div>'+h+'</section>',
    plusNota=esPlus()?'':'<button class="tplus" data-a="plus"><span class="n"><b>Con Scaeli+</b><small>Usás la ropa y los acompañantes, y ganás el doble de monedas</small></span>'+ic("right")+'</button>';
  let cuerpo="";
  if(tab==="pj") cuerpo=plusNota+sec("Ropa","Para tu personaje",grid(ropaCards()),"plusx")+sec("Acompañantes","Caminan con vos, al lado de tu personaje",'<div class="tfilas">'+acompCards()+'</div>',"plusx");
  else if(tab==="fon"){ const Fs=FONDOS.filter(F=>F[2]); cuerpo=sec("Fondos","Se desbloquean con tus días con Dios y tus logros, o los comprás con monedas",grid(Fs.filter(F=>F[2][0]!=="plus").map(F=>fonCard(F,B)).join("")))+sec("Especiales","Con Scaeli+",grid(Fs.filter(F=>F[2][0]==="plus").map(F=>fonCard(F,B)).join(""))); }
  else if(tab==="rez") cuerpo=sec("Rosarios","Las cuentas con que rezás el Rosario en la app",grid(Object.keys(TIENDA_ROS).map(id=>tCard("ros:"+id,B)).join("")))+sec("Colores de la app","El detalle de color de botones y marcas",grid(Object.keys(TIENDA_AC).map(id=>tCard("ac:"+id,B)).join("")));
  else if(tab==="prot"){ const lleno=C.prot>=PROT_MAX, ok=B.monedas>=PROT_PRECIO&&!lleno;
    cuerpo=sec("Protector de rango","Como la lámpara con aceite de las vírgenes prudentes: te guarda el lugar",'<div class="card pad tprot"><img class="px" src="assets/iconos/lampara.png" width="64" height="64" alt=""><div class="n"><b>'+(C.prot?'Tenés '+C.prot+' de '+PROT_MAX:'No tenés ninguno')+'</b><small>Si un día no entrás, se usa solo y tu rango no baja. Solo se compra con las monedas que ganás, nunca con plata. No se usa en Mi lucha.</small></div>'+
      (lleno?'<span class="ttuyo">Tenés el máximo</span>':'<button class="buy'+(ok?'':' no')+'" data-a="protComprar"'+(ok?'':' aria-disabled="true"')+'>'+monedaHTML(PROT_PRECIO)+'</button>')+'</div>'); }
  else cuerpo='<section class="tsec"><div class="tsech"><h4>Mis premios</h4><p>Vos elegís el premio y cuánto cuesta</p></div><div class="card pad tlista">'+
   (P.length?P.map(x=>'<div class="titem"><span class="n"><b>'+esc(x.t)+'</b></span><button class="buy'+(B.monedas>=x.c?'':' no')+'" data-a="tiendaComprar" data-p="prem:'+x.id+'"'+(B.monedas>=x.c?'':' aria-disabled="true"')+'>'+monedaHTML(x.c)+'</button><button class="tx" data-a="premQuitar" data-p="'+x.id+'" aria-label="Quitar «'+esc(x.t)+'»">'+ic("x")+'</button></div>').join(""):'<p class="hint" style="margin:6px 0 10px">Ponete un premio por cada cosa difícil. Vos elegís cuánto cuesta, y lo canjeás con tus monedas.</p>')+
   '<div class="vprop"><input id="premT" type="text" maxlength="40" placeholder="Un premio para vos" aria-label="Premio"><input id="premC" type="number" inputmode="numeric" min="5" max="5000" value="30" aria-label="Precio en monedas" style="max-width:76px"><button class="ghost" data-a="premAdd">Agregar</button></div>'+
   '<div class="eyebrow" style="margin-top:14px">Ideas</div><div class="chips">'+PREM_IDEAS.map((x,n)=>'<button data-a="premIdea" data-p="'+n+'">'+esc(x[0])+' · '+x[1]+'</button>').join("")+'</div></div></section>';
  return shTop("Tienda","Lo que ganás, lo gastás en lo que te hace bien")+'<div class="scroll tienda">'+
   '<div class="card pad tbolsa"><div class="tmon">'+monedaHTML(B.monedas)+'<small>monedas'+(B.doble?' · el doble con Scaeli+':'')+'</small><button class="lnk" data-a="monedas">¿Cómo se ganan?</button></div><div class="tvid">'+corazonesHTML({c:B.c,max:B.max},"chico")+'<small>'+B.c+' de '+B.max+' · se recuperan rezando</small></div></div>'+
   '<div class="ttabs" role="tablist">'+TIENDA_TABS2.map(x=>'<button role="tab" data-a="tiendaTab" data-p="'+x[0]+'" aria-selected="'+(tab===x[0])+'">'+ic(x[2])+'<span>'+x[1]+'</span></button>').join("")+'</div>'+cuerpo+
   '<p class="hint">Ganás monedas rezando, con tus hábitos y resistiendo en Mi lucha. Nunca se compran con plata.</p></div>'; };
ACC.tiendaTab=function(p){ const t=TIENDA_TABS2.some(x=>x[0]===p)?p:"pj"; if(!sheet||sheet.view!=="tienda"){ openSheet({view:"tienda",tab:t}); return; } sheet.tab=t; renderSheetQuieto(); };
ACC.protComprar=async()=>{ if(!profile) return; const B=bolsa(), C=rgCalc(); if(C.prot>=PROT_MAX){ toast("Ya tenés "+PROT_MAX+" protectores: es el máximo"); return; }
  if(B.monedas<PROT_PRECIO){ toast("Te faltan "+(PROT_PRECIO-B.monedas)+" monedas"); return; }
  const pr={...profile,prot:protList().concat([{f:hoy(),t:Date.now()}]),gasto:gastoDe()+PROT_PRECIO}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){}
  renderSheetQuieto(); render(); toast("Listo: tenés "+(C.prot+1)+(C.prot+1===1?" protector":" protectores")+". Cuida tu rango un día que no entres."); };
/* la hoja para confesarse (Lorenzo, 27/12: «cuando voy a querer confesarme sigue apareciéndome la hoja anterior»): la hoja sabe de qué día es;
   si después de armarla te confesaste (cualquier marca de confesión), se empieza una nueva sola; si es de otro día, se puede empezar de cero */
{ const hg0=hojaGuardar; hojaGuardar=function(h){ if(h&&typeof h==="object"){ if(!h.f0) h.f0=hoy(); h.f=hoy(); } return hg0(h); }; }
const hojaVieja=h=>{ const F=confFechas(), u=F[F.length-1]; return !!(u&&h&&h.f&&u>h.f); };   /* el mismo día ya la borra «Hoy me confesé»; sin fecha (hojas de antes) no se borra sola */
{ const ec0=ACC.exConf; ACC.exConf=function(...a){ try{ const h=hojaLeer(); if(hojaCuenta(h)&&hojaVieja(h)) localStorage.removeItem(HOJA_K); }catch(e){} return ec0.apply(this,a); }; }
{ const se0=shExConf; shExConf=function(...a){ const h0=se0.apply(this,a); if(!sheet||sheet.p!==0||!sheet.h||typeof h0!=="string") return h0; const n=hojaCuenta(sheet.h); if(!n) return h0;
    const f=sheet.h.f, cuando=f===hoy()?"de hoy":f?"del "+f.slice(8)+"/"+f.slice(5,7):"de antes";
    const aviso='<div class="hojaya arriba"><span>'+ic("check")+' Tenés una hoja '+cuando+': '+(n===1?"una cosa anotada":n+" cosas anotadas")+'.</span><span class="hojab"><button class="lnk" data-a="hojaVer">Ver mi hoja</button><button class="lnk" data-a="hojaNueva">Empezar una nueva</button></span></div>';
    return h0.replace(/<div class="hojaya">[\s\S]*?<\/div>/,'').replace('<div class="fcen">','<div class="fcen">'+aviso); }; }   /* arriba de todo, para que se vea al entrar */
ACC.hojaNueva=async function(){ if(!sheet||!sheet.h) return; if(!(await confirmar("¿Empezar una hoja nueva?","La hoja anterior se borra de este teléfono.","Empezar una nueva","Cancelar"))) return;
  const u=confHace(); sheet.h={m:{},n:{},u:u||"",modo:sheet.h.modo,ninos:sheet.h.ninos}; try{ localStorage.removeItem(HOJA_K); }catch(e){} sheet.p=0; sheet.modo=sheet.h.modo||"vida"; renderSheet(); toast("Listo: empezás una hoja nueva"); };
/* los corazones ya no se venden (ni la vela ni el agua bendita): se recuperan rezando */
{ const tc5=ACC.tiendaComprar; ACC.tiendaComprar=function(p,...a){ if(/^poc:/.test(String(p||""))){ toast("Los corazones no se compran: se recuperan rezando"); return; } return tc5.apply(this,[p,...a]); }; }
/* una sola escalera: el «nivel» ya no se nombra (era otra escala). Lo que desbloqueaba sigue igual, dicho en días con Dios (cada 5 días era un nivel) */
FONDOS.forEach(F=>{ if(F[2]&&F[2][0]==="nivel"){ const n=(F[2][1]-1)*DIAS_NIVEL; F[2]=[F[2][0],F[2][1],n+" días con Dios"]; } });
LOGROS.forEach(l=>{ if(l[0]==="n5"){ l[1]="20 días con Dios"; } if(l[0]==="n10"){ l[1]="45 días con Dios"; } });
nivelAviso=function(){ const N=nivelDe(); nivelAntes=N; return N; };
{ const sf2=shFondo; shFondo=function(){ return String(sf2()).replace("Se desbloquean con tu nivel y tus logros.","Se desbloquean con tus días con Dios y tus logros."); }; }
RG_LISTO=true; try{ if(ready) render(); }catch(e){}

/* ══ 2.52 (Lorenzo, 27/12 20:51): la compu con diseño propio, el personaje y el progreso iguales en todos lados, los corazones
   más arriba y «Qué suma» en grupos ══ */

/* ── 1 · todo en la cuenta. Con cuenta ya se guardaba todo en la nube (users/{uid}/daily_*): el personaje (skin, ropa, colores,
   peinado, acompañante, fondo y acomodo van en daily_settings/profile), los días (de ahí salen el rango, los corazones y las
   monedas), lo gastado y lo comprado (profile.gasto, daily_settings/premios). Lo que no llegaba a la compu: (a) lo hecho con
   «Probar sin cuenta», que vive solo en ese dispositivo y al entrar con la cuenta no se pasaba; (b) un cambio hecho en otro
   dispositivo con la app abierta: llegaba el perfil nuevo pero el personaje no se volvía a dibujar si la pantalla era igual. ── */
const LOCAL_K="scaeli-daily-local";
const APARIENCIA=["sx","prenda","peinado","piel","pelo","alt","edad","cara","acomp","fondo","acomodo","tono","barba","velo","cpelo","pant","color","tipo"];
function localPend(){ try{ const s=JSON.parse(localStorage.getItem(LOCAL_K)||"{}"); const nd=Object.keys(s).filter(k=>/^daily_days\/\d{4}-\d\d-\d\d$/.test(k)).length;
    const P=s["daily_settings/profile"]||{}, ap=APARIENCIA.some(k=>P[k]!=null); return (nd||ap)?{s,nd,ap}:null; }catch(e){ return null; } }
const esObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
/* juntar sin perder nada: números → el mayor; sí/no → sí si alguno; listas → todo sin repetir (las de objetos con id, por id); objetos → campo por campo; texto → el de la cuenta */
function mezclaVal(a,b){ if(a==null) return b; if(b==null) return a;
  if(Array.isArray(a)&&Array.isArray(b)){ const vis=new Set(), out=[]; a.concat(b).forEach(x=>{ const k=esObj(x)&&x.id!=null?"id:"+x.id:JSON.stringify(x); if(!vis.has(k)){ vis.add(k); out.push(x); } }); return out; }
  if(esObj(a)&&esObj(b)){ const o={...a}; Object.keys(b).forEach(k=>{ o[k]=mezclaVal(a[k],b[k]); }); return o; }
  if(typeof a==="number"&&typeof b==="number") return Math.max(a,b);
  if(typeof a==="boolean"||typeof b==="boolean") return !!(a||b);
  return a; }
/* el perfil: el personaje y los ajustes del dispositivo que se pasa mandan (es el que eligió la persona); el progreso se suma */
const PROGRESO=["gasto","rgMax","rg2","prot","regalos","logros","prem","poc","notas","vic","vicEsc","consent"];
function mezclaPerfil(A,P,dispManda=true){ A=A||{}; P=P||{}; const R=mezclaVal(A,P);
  /* 2.53: al pasar solo (sin que nadie elija), el personaje y los ajustes de la cuenta se respetan; los del dispositivo completan lo que falte.
     El personaje del dispositivo entra entero solo si la cuenta no tenía ninguno. */
  const usarP=dispManda||!APARIENCIA.some(k=>A[k]!=null);
  Object.keys(P).forEach(k=>{ if(PROGRESO.includes(k)) return; if(APARIENCIA.includes(k)){ if(usarP) R[k]=P[k]; else if(A[k]===undefined) delete R[k]; else R[k]=A[k]; return; } R[k]=dispManda||A[k]===undefined?P[k]:A[k]; });
  R.gasto=(+A.gasto||0)+(+P.gasto||0); if(!R.gasto) delete R.gasto;
  if(A.rg2&&P.rg2){ const ini=[A.rg2.ini,P.rg2.ini].filter(Boolean).sort()[0]; R.rg2={...A.rg2,...P.rg2}; if(ini) R.rg2.ini=ini; }
  return R; }
const leer1=(be,p)=>new Promise(res=>{ let un=null, ya=false; const fin=v=>{ if(ya) return; ya=true; clearTimeout(t); setTimeout(()=>{ try{ un&&un(); }catch(e){} },0); res(v); }; const t=setTimeout(()=>fin(undefined),9000); un=be.watchDoc(p,v=>fin(v)); });
const leerCol1=(be,c)=>new Promise(res=>{ let un=null, ya=false; const fin=v=>{ if(ya) return; ya=true; clearTimeout(t); setTimeout(()=>{ try{ un&&un(); }catch(e){} },0); res(v); }; const t=setTimeout(()=>fin(undefined),9000); un=be.watchCol(c,L=>fin(L||[])); });
/* arma lo que va a la cuenta (todo junto, en tandas) y lo escribe */
async function migrarCon(be,s,dispManda=false){ const dump={daily_days:{},daily_novenas:{},daily_settings:{}}, keys=Object.keys(s);
  /* 2.53: se lee lo que hay en la nube, no lo guardado en el dispositivo (que puede ser viejo o faltar y hacía pisar la cuenta) */
  const col=async c=>{ const L=be.leerColServidor?await be.leerColServidor(c).catch(()=>undefined):await leerCol1(be,c); if(L===undefined) throw new Error("sin conexión"); const M={}; L.forEach(d=>{ const {id,...r}=d; M[id]=r; }); return M; };
  const D=await col("daily_days"), N=await col("daily_novenas");
  for(const k of keys){ let m=k.match(/^daily_days\/(.+)$/); if(m){ dump.daily_days[m[1]]=D[m[1]]?mezclaVal(D[m[1]],s[k]):s[k]; continue; }
    m=k.match(/^daily_novenas\/(.+)$/); if(m){ dump.daily_novenas[m[1]]=N[m[1]]?mezclaVal(N[m[1]],s[k]):s[k]; continue; }
    m=k.match(/^daily_settings\/(.+)$/); if(m&&m[1]!=="grupo"){ const a=be.leerServidor?await be.leerServidor(k).catch(()=>undefined):await leer1(be,k); if(a===undefined) throw new Error("sin conexión"); dump.daily_settings[m[1]]=m[1]==="profile"?mezclaPerfil(a,s[k],dispManda):(a?mezclaVal(a,s[k]):s[k]); } }
  Object.keys(dump).forEach(c=>Object.keys(dump[c]).forEach(id=>{ dump[c][id]=limpiarFS(dump[c][id])||{}; }));
  /* todo junto; si la nube rechaza la tanda, documento por documento, y lo que no entre queda en el dispositivo para la próxima */
  try{ const n=await be.importAll(dump); return {n,quedan:{}}; }
  catch(e){ const quedan={}; let n=0; for(const c of Object.keys(dump)) for(const id of Object.keys(dump[c])){ try{ await be.setDoc(c+"/"+id,dump[c][id]); n++; }catch(_){ if(s[c+"/"+id]!==undefined) quedan[c+"/"+id]=s[c+"/"+id]; } }
    return {n,quedan}; } }
/* 2.53 (Lorenzo: «en Yo sigue el aviso … con la sesión iniciada. Pasá esos datos a la cuenta solos y sacá el aviso»): ya no se
   pregunta. Al entrar con la cuenta, lo que quedó de «Probar sin cuenta» pasa solo y en silencio. Como nadie eligió, el personaje
   que ya tiene la cuenta se respeta (el del dispositivo entra solo si la cuenta no tenía ninguno); los días, lo comprado y lo
   gastado se suman. Lo que la nube rechace (Firestore no guarda «undefined» ni listas dentro de listas) se limpia antes; si algo
   igual falla, queda en el dispositivo y se vuelve a probar la próxima vez, sin avisos. */
let migPreg=false, migBusy=false, migVeces=0;
const limpiarFS=v=>{ if(v===undefined) return undefined; if(Array.isArray(v)) return v.map(x=>Array.isArray(x)?Object.fromEntries(x.map((y,i)=>[i,limpiarFS(y)])):limpiarFS(x)).filter(x=>x!==undefined);
  if(esObj(v)){ const o={}; Object.keys(v).forEach(k=>{ const w=limpiarFS(v[k]); if(w!==undefined) o[k]=w; }); return o; } return typeof v==="number"&&!isFinite(v)?0:v; };
async function migrarYa(){ const L=localPend(); if(!L||!backend||backend.mode!=="firestore"||migBusy) return; migBusy=true;
  try{ const r=await migrarCon(backend,L.s); try{ if(r&&r.quedan&&Object.keys(r.quedan).length) localStorage.setItem(LOCAL_K,JSON.stringify(r.quedan)); else localStorage.removeItem(LOCAL_K); }catch(e){}
    migBusy=false; htmlApp=null; render(); if(r&&r.n) toast("Pasamos a tu cuenta lo que tenías en este dispositivo"); }
  catch(e){ migBusy=false; if(++migVeces<3) setTimeout(migrarOfrecer,20000); } }
function migrarOfrecer(){ if(migPreg||!backend||backend.mode!=="firestore"||!user||!ready) return; if(!localPend()) return;
  if(!diasOk||profile==null){ setTimeout(migrarOfrecer,2500); return; } migPreg=true; migrarYa().finally(()=>{ migPreg=false; }); }
ACC.migrar=()=>migrarYa();
{ const ss52=startSession; startSession=function(u,local,...a){ migPreg=false; migVeces=0; const r=ss52.apply(this,[u,local,...a]); if(!local) setTimeout(migrarOfrecer,4200); return r; }; }
/* el aviso en Yo, solo sin cuenta: «entrá para tenerlo en todos lados». Con cuenta ya no hay aviso: se pasa solo */
function sincroHTML(){ if(!backend||backend.mode!=="local") return ''; return '<div class="card pad sincro"><img class="px" src="assets/iconos/yo.png" width="32" height="32" alt=""><div class="n"><b>Guardado solo en este dispositivo</b><small>Entrá con tu cuenta y tu personaje, tu rango y tus monedas se ven igual en el celular y en la compu.</small></div><button class="ghost g" id="login" data-q="google">Entrar</button></div>'; }
{ const ry52=renderYo; renderYo=function(...a){ const h=ry52.apply(this,a); if(typeof h!=="string"||sobrio()) return h; const s=sincroHTML(); if(!s) return h; const i=h.indexOf('<div class="seg yotabs"'); return i<0?h+s:h.slice(0,i)+s+h.slice(i); }; }   /* debajo del personaje, antes de las pestañas */
/* (b) si el perfil cambia (por ejemplo desde el celular, con la compu abierta), el personaje se vuelve a dibujar aunque la pantalla sea la misma */
let pjPerfilUlt=null;

/* ── 2 · la compu: desde 900 px, barra lateral y el contenido a lo ancho (css/v6-ancho.css). En el celular no cambia nada:
   las columnas se arman solo con la pantalla ancha. ── */
const ANCHO_MQ=window.matchMedia?window.matchMedia("(min-width:900px)"):null;
const ancho=()=>!!(ANCHO_MQ&&ANCHO_MQ.matches);
function anchoCols(h,izq){ if(typeof h!=="string") return h; const t=document.createElement("template"); t.innerHTML=h; const kids=[...t.content.children], cab=[], A=[], B=[];
  kids.forEach(e=>{ if(!A.length&&!B.length&&e.matches(".top,.subtop,.bar")) cab.push(e); else if(e.matches(izq)) A.push(e); else B.push(e); });
  if(!A.length||!B.length) return h; const out=document.createElement("div"), w=document.createElement("div"), ca=document.createElement("div"), cb=document.createElement("div");
  w.className="ancols"; ca.className="ancol izq"; cb.className="ancol der"; A.forEach(e=>ca.appendChild(e)); B.forEach(e=>cb.appendChild(e)); w.append(ca,cb); cab.forEach(e=>out.appendChild(e)); out.appendChild(w); return out.innerHTML; }
{ const rh52=renderHoy; renderHoy=function(...a){ const h=rh52.apply(this,a); return ancho()?anchoCols(h,".hero2,.extranio,.rgh"):h; }; }
{ const rd52=renderDia; renderDia=function(...a){ const h=rd52.apply(this,a); return ancho()?anchoCols(h,".hab"):h; }; }
{ const ry53=renderYo; renderYo=function(...a){ const h=ry53.apply(this,a); return ancho()?anchoCols(h,".yohero,.placa,.yotabs,.yoed,.sincro"):h; }; }
{ const rn52=renderNow; renderNow=function(...a){ try{ document.body.dataset.vista=view||"hoy"; }catch(e){} const hAntes=htmlApp; rn52.apply(this,a);
    try{ const nav=document.getElementById("nav"); document.body.classList.toggle("sinnav",!!(nav&&nav.hidden));
      if(ancho()&&view==="mas"){ const y=document.querySelector('.nav .in > button[data-view="yo"]'); if(y) y.removeAttribute("aria-current"); }
      if(ready&&profile&&profile!==pjPerfilUlt){ const prim=pjPerfilUlt===null; pjPerfilUlt=profile; if(!prim&&htmlApp===hAntes) pintarPersonajes(); } }catch(e){} }; }
{ const rl52=renderLogin; renderLogin=function(...a){ const r=rl52.apply(this,a); try{ document.body.classList.add("sinnav"); }catch(e){} return r; }; }
if(ANCHO_MQ){ const cambio=()=>{ htmlApp=null; try{ render(); }catch(e){} }; if(ANCHO_MQ.addEventListener) ANCHO_MQ.addEventListener("change",cambio); else if(ANCHO_MQ.addListener) ANCHO_MQ.addListener(cambio); }
try{ if(ready){ htmlApp=null; render(); } }catch(e){}

/* ══ 2.53 (Lorenzo, 28/12 11:10, revisando la web 2.52.1): «arreglá solo esto y dejá igual todo lo demás» ══ */

/* ── 1 · el personaje, siempre adentro del fondo. Se mide lo que de verdad está dibujado en el lienzo y se lo entra en el alto del
   cuadro con margen fijo arriba (12 px) y abajo (8 px), y de costado (4 px). Lo acomodado a mano (x, y, tamaño) se respeta mientras
   quede adentro; si se saldría, se lo frena en el borde, también mientras se acomoda. Con el tamaño de siempre y un personaje que
   entra, queda exactamente donde estaba. ── */
const PJ_MARGEN={arriba:12,abajo:8,lado:4};
function dibujoCaja(cv){ try{ const w=cv.width,h=cv.height; if(!w||!h) return null; const d=cv.getContext("2d").getImageData(0,0,w,h).data; let t=h,b=-1,l=w,r=-1;
    for(let y=0;y<h;y++){ const f=y*w*4; for(let x=0;x<w;x++){ if(d[f+x*4+3]>16){ if(y<t) t=y; if(y>b) b=y; if(x<l) l=x; if(x>r) r=x; } } }
    return b<0?null:{t,b:b+1,l,r:r+1,w,h}; }catch(e){ return null; } }
let acoReintento=0;
{ const aa53=acoAplicar; acoAplicar=function(box,v){ if(!box||!v) return aa53(box,v); const R=box.getBoundingClientRect(); if(!R.width||!R.height) return aa53(box,v);
    const cv=box.querySelector("canvas.pj"), m=box.querySelector("img.masc"), M=PJ_MARGEN;
    if(cv){ cv.style.translate="0px 0px"; cv.style.scale="1"; cv.style.transformOrigin="50% 100%"; const bb=dibujoCaja(cv), q=cv.getBoundingClientRect();
      if(!bb||!q.height){ aa53(box,v); if(acoReintento++<8) setTimeout(()=>{ try{ acoTodo(); }catch(e){} },250); }
      else{ const ky=q.height/bb.h, kx=q.width/bb.w, Oy=q.bottom-R.top, Ox=q.left-R.left+q.width/2;
        const dT=q.top-R.top+bb.t*ky, dB=q.top-R.top+bb.b*ky, dL=q.left-R.left+bb.l*kx, dR=q.left-R.left+bb.r*kx;
        const cabe=(R.height-M.arriba-M.abajo)/Math.max(1,dB-dT), sU=+v.s||1, S=Math.min(sU*Math.min(1,cabe),cabe);
        let tx=(+v.x||0)*R.width, ty=(+v.y||0)*R.height;
        const Y=p=>Oy+(p-Oy)*S+ty, X=p=>Ox+(p-Ox)*S+tx;
        if(Y(dB)>R.height-M.abajo) ty-=Y(dB)-(R.height-M.abajo); if(Y(dT)<M.arriba) ty+=M.arriba-Y(dT);
        if(X(dR)>R.width-M.lado) tx-=X(dR)-(R.width-M.lado); if(X(dL)<M.lado) tx+=M.lado-X(dL);
        cv.style.translate=tx.toFixed(1)+"px "+ty.toFixed(1)+"px"; cv.style.scale=S.toFixed(4);
        if(aco&&aco.v===v){ v.x=+(tx/R.width).toFixed(3); v.y=+(ty/R.height).toFixed(3); if(sU*Math.min(1,cabe)>cabe) v.s=+Math.max(1,cabe).toFixed(2); } } }
    if(m){ m.style.translate="0px 0px"; m.style.scale="1"; m.style.transformOrigin="50% 100%"; const q=m.getBoundingClientRect();
      if(q.width&&q.height){ const S=Math.min(+v.ms||1,(R.height-M.arriba-M.abajo)/q.height), Oy=q.bottom-R.top, Ox=q.left-R.left+q.width/2; let tx=(+v.mx||0)*R.width, ty=(+v.my||0)*R.height;
        const top0=Oy-q.height*S, izq0=Ox-(q.width/2)*S, der0=Ox+(q.width/2)*S;   /* ya escalado desde abajo al medio, antes de mover */
        const maxBot=Math.max(R.height,Oy);   /* el acompañante puede quedar apoyado como siempre; solo no se lo deja ir más abajo */
        if(Oy+ty>maxBot) ty=maxBot-Oy; if(top0+ty<M.arriba) ty=M.arriba-top0;
        if(der0+tx>R.width-M.lado) tx=R.width-M.lado-der0; if(izq0+tx<M.lado) tx=M.lado-izq0;
        m.style.translate=tx.toFixed(1)+"px "+ty.toFixed(1)+"px"; m.style.scale=S.toFixed(4);
        if(aco&&aco.v===v){ v.mx=+(tx/R.width).toFixed(3); v.my=+(ty/R.height).toFixed(3); v.ms=+S.toFixed(2); } } } }; }
/* cuando el dibujo termina de cargarse, se vuelve a acomodar (antes quedaba con la medida del lienzo vacío) */
{ const pp53=pintarPersonajes; pintarPersonajes=function(...a){ const r=pp53.apply(this,a); acoReintento=0; setTimeout(()=>{ try{ acoTodo(); }catch(e){} },80); setTimeout(()=>{ try{ acoTodo(); }catch(e){} },450); return r; }; }

/* ── 2 y 3 · la barra lateral: marcada la sección abierta y ninguna otra (Grupo, Tienda y Ajustes incluidos); tocar cualquier sección
   la abre desde cualquier pantalla, aunque haya una hoja abierta (la cierra antes). Solo en la compu. ── */
function navMarcar(){ if(!ancho()) return; const k=(sheet&&sheet.view==="tienda")?"tienda":view;
  document.querySelectorAll("#nav .in button").forEach(b=>{ const s=b.dataset.view||b.dataset.nv; if(s===k) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); }); }
{ const nav=document.getElementById("nav"); if(nav) nav.addEventListener("click",e=>{ if(!ancho()) return; const b=e.target.closest("button"); if(!b||!sheet) return; try{ (ACC.cerrarTodo||closeSheet)(); }catch(_){ try{ closeSheet(); }catch(__){} } },true); }
{ const rs53=renderSheet; renderSheet=function(...a){ const r=rs53.apply(this,a); try{ navMarcar(); }catch(e){} return r; }; }
{ const cs53=closeSheet; closeSheet=function(...a){ const r=cs53.apply(this,a); try{ navMarcar(); }catch(e){} return r; }; }

/* ── 5 · columnas parejas en la compu. Hoy: a la izquierda el personaje, el rango, Mi lucha y los hábitos; a la derecha la oración
   y los accesos. Día y Ajustes: cada tarjeta, en orden, va a la columna más corta. Se arma ya dibujada, midiendo. ── */
const EQ_VISTAS={hoy:{iz:".hero2,.extranio,.rgh,.luchac,.habhoy",resto:"der"},dia:{iz:"",resto:"parejo"},mas:{iz:"",resto:"parejo"}};
{ const ac53=anchoCols; anchoCols=function(h,izq){ return EQ_VISTAS[view]?h:ac53(h,izq); }; }
function equilibrar(){ const app=document.getElementById("app"); if(!app) return; const c=EQ_VISTAS[view]; app.classList.remove("anceq"); if(!ancho()||!c) return;
  if(app.querySelector(":scope > .ancols")){ app.classList.add("anceq"); return; }
  const kids=[...app.children], cab=[]; let i=0; while(i<kids.length&&kids[i].matches(".top,.subtop,.bar")){ cab.push(kids[i]); i++; }
  const cuerpo=kids.slice(i); if(cuerpo.length<2) return;
  const w=document.createElement("div"), iz=document.createElement("div"), de=document.createElement("div"); w.className="ancols"; iz.className="ancol izq"; de.className="ancol der"; w.append(iz,de);
  app.classList.add("anceq"); app.insertBefore(w,cuerpo[0]);
  cuerpo.forEach(e=>{ if(c.iz&&e.matches(c.iz)) iz.appendChild(e); else if(c.resto==="der") de.appendChild(e); else (iz.offsetHeight<=de.offsetHeight?iz:de).appendChild(e); }); }
let eqResize=0; window.addEventListener("resize",()=>{ if(!ancho()||!EQ_VISTAS[view]) return; clearTimeout(eqResize); eqResize=setTimeout(()=>{ htmlApp=null; try{ render(); }catch(e){} },300); });

/* ── 6 y 7 · en la compu: los títulos en una línea si entran; «este dispositivo» en vez de «este teléfono»; sin las flechas de volver
   (en v6-ancho.css) ni los accesos de Yo que ya están en la barra (ídem). ── */
const unaLinea=h=>typeof h==="string"&&ancho()?h.replace(/(<h1 class="title">[^<]*)<br\s*\/?>/,"$1 "):h;
{ const rh53=renderHoy; renderHoy=function(...a){ return unaLinea(rh53.apply(this,a)); }; }
{ const rr53=renderRezar; renderRezar=function(...a){ return unaLinea(rr53.apply(this,a)); }; }
{ const rm53=renderMas; renderMas=function(...a){ const h=rm53.apply(this,a); return typeof h==="string"&&ancho()?h.replace(/este teléfono/g,"este dispositivo").replace(/Avisos del teléfono/g,"Avisos del dispositivo").replace(/ajustes del teléfono/g,"ajustes del dispositivo"):h; }; }

/* ── 9 · sin las diarias en Día (Lorenzo: «sacar las tareas: la lista Diarias … y su contador»): ni la tarjeta, ni «0 de 5», ni su
   barra. Ya no restan en el rango (ddn 0) ni aparecen en «Qué suma». Los hábitos, Mis oraciones y el diario quedan. ── */
{ const rd53=renderDia; renderDia=function(...a){ const h=rd53.apply(this,a); if(typeof h!=="string") return h; const t=document.createElement("template"); t.innerHTML=h;
    [...t.content.children].forEach(e=>{ if(e.matches(".bar")) e.remove(); else if(e.matches(".card.hab")&&/^\s*Diarias/.test((e.querySelector(".eyebrow, h2, h3, b")||e).textContent)) e.remove(); });
    const r=t.content.querySelector(".top .r"); if(r&&/\d+\s*de\s*\d+/.test(r.textContent)) r.innerHTML="";
    return t.innerHTML; }; }

{ const rn53=renderNow; renderNow=function(...a){ rn53.apply(this,a); try{ const ya=document.querySelector("#app > .ancols"); equilibrar(); if(!ya&&document.querySelector("#app > .ancols")) acoTodo(); navMarcar(); }catch(e){} }; }
try{ if(ready){ htmlApp=null; render(); } }catch(e){}

/* ── 2.53 · QUE NO SE PIERDA NADA (Lorenzo, 28/12: «se borró mi progreso con Mi lucha, no sé por qué»). La causa: cada cambio
   reescribía el perfil entero (y el día entero) con lo que el dispositivo tenía en memoria. Al abrir la app, Firestore entrega primero
   lo guardado en ese dispositivo, que puede ser de hace días; si en ese momento se anotaba algo solo (la entrada del día, el rango,
   las medallas de Mi lucha) o se pasaban los datos de «Probar sin cuenta», se escribía el perfil viejo encima del nuevo y se perdía
   lo hecho en el otro dispositivo (por ejemplo, la lucha y su cuenta de días). Ahora:
   (1) se escriben solo los campos que cambiaron (o se suman, si no se sabe qué hay en la nube), nunca el documento entero;
   (2) lo que se anota solo espera a que llegue lo de la nube;
   (3) al pasar los datos sin cuenta se lee la nube, no el dispositivo;
   (4) en Mi lucha, si hay días anotados de una lucha que ya no está (o de antes de cuando empezó), se ofrece recuperarlos. ── */
const copiaJ=v=>v==null?v:JSON.parse(JSON.stringify(v));
let frescoP=false, frescoD=false;
const frescos=()=>!backend||backend.mode!=="firestore"||(frescoP&&frescoD);
function blindar(be){ if(!be||be.__bl||typeof be.actualizar!=="function") return; be.__bl=true; const sd=be.setDoc.bind(be), B={perfil:undefined,dias:undefined};
  const u1=be.watchDoc("daily_settings/profile",v=>{ B.perfil=copiaJ(v); }), u2=be.watchCol("daily_days",L=>{ const M={}; (L||[]).forEach(d=>{ const {id,...r}=d; M[id]=copiaJ(r); }); B.dias=M; });
  [u1,u2].forEach(u=>{ if(typeof u==="function") unsubs.push(u); });
  be.setDoc=async function(p,data){ let base;
    if(p==="daily_settings/profile") base=B.perfil; else if(/^daily_days\/\d{4}-\d\d-\d\d$/.test(p)) base=B.dias&&B.dias[p.slice(11)]; else return sd(p,data);
    if(!esObj(data)) return sd(p,data);
    if(!esObj(base)) return be.mezclarDoc(p,limpiarFS(data)||{});   /* no se sabe qué hay en la nube: se suma, sin borrar nada */
    const cam={}, bor=[]; Object.keys(data).forEach(k=>{ if(data[k]!==undefined&&JSON.stringify(data[k])!==JSON.stringify(base[k])) cam[k]=data[k]; });
    Object.keys(base).forEach(k=>{ if(data[k]===undefined) bor.push(k); });
    if(!Object.keys(cam).length&&!bor.length) return;
    if(p==="daily_settings/profile") B.perfil={...base,...copiaJ(cam)}; else if(B.dias) B.dias[p.slice(11)]={...base,...copiaJ(cam)}; bor.forEach(k=>{ const o=p==="daily_settings/profile"?B.perfil:B.dias[p.slice(11)]; if(o) delete o[k]; });
    try{ return await be.actualizar(p,cam,bor); }catch(e){ if(e&&/not-found/.test(String(e.code||e.message||""))) return sd(p,data); throw e; } }; }
function frescoSeguir(be){ frescoP=frescoD=be.mode!=="firestore"; if(be.mode!=="firestore"||typeof be.alServidor!=="function") { frescoP=frescoD=true; return; }
  const listo=()=>{ if(frescos()) setTimeout(()=>{ try{ htmlApp=null; render(); }catch(e){} },0); };
  [be.alServidor("daily_settings/profile",()=>{ frescoP=true; listo(); }),be.alServidor("daily_days",()=>{ frescoD=true; listo(); })].forEach(u=>{ if(typeof u==="function") unsubs.push(u); }); }
{ const ss53=startSession; startSession=function(u,local,...a){ const r=ss53.apply(this,[u,local,...a]); try{ blindar(backend); frescoSeguir(backend); }catch(e){} return r; }; }
try{ if(backend&&!backend.__bl){ blindar(backend); frescoSeguir(backend); } }catch(e){}
/* lo que se anota solo espera a la nube (vuelven a probar en cada pantalla) */
{ const g=f=>function(...a){ if(!frescos()) return; return f.apply(this,a); };
  entradaMarcar=g(entradaMarcar); rgRevisar=g(rgRevisar); vicRevisar=g(vicRevisar); fondoMigrar=g(fondoMigrar); medallaRetocar=g(medallaRetocar);
  const mo=migrarOfrecer; migrarOfrecer=function(...a){ if(!frescos()){ if(backend&&backend.mode==="firestore"&&localPend()) setTimeout(migrarOfrecer,2500); return; } return mo.apply(this,a); }; }

/* (4) recuperar una lucha: los días anotados (d.vc, d.vm) quedan aunque se pierda la lista */
const vicNoL=()=>Array.isArray((profile||{}).vicNo)?profile.vicNo:[];
const MES53=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const fechaTxt53=f=>{ const [y,m,d]=String(f).split("-").map(Number); return d+" de "+MES53[m-1]+(y!==new Date().getFullYear()?" de "+y:""); };
function vicRescates(){ if(!profile||!diasOk) return []; const h=hoy(), pri={};
  Object.keys(days).forEach(k=>{ if(!/^\d{4}-\d\d-\d\d$/.test(k)||k>h) return; const d=days[k]||{}, vc=d.vc||{}, vm=d.vm||{};
    Object.keys(vc).filter(i=>vc[i]).concat(Object.keys(vm).filter(i=>Array.isArray(vm[i])&&vm[i].some(Boolean))).forEach(i=>{ if(!pri[i]||k<pri[i]) pri[i]=k; }); });
  const L=vicList(), no=vicNoL(), out=[];
  Object.keys(pri).forEach(id=>{ if(no.includes(id)) return; const v=L.find(x=>x.id===id);
    if(v){ if((v.ini||h)>pri[id]) out.push({id,ini:pri[id],n:v.n,ya:1}); } else if(!L.length||esPlus()) out.push({id,ini:pri[id]}); });
  return out; }
function rescateHTML(){ return vicRescates().map(r=>{ const v={id:r.id,ini:r.ini,n:r.n}, S=vicStats(v);
  return '<div class="card pad vresc"><div class="eyebrow">Tus días anotados</div><p class="texto">Encontramos lo que anotaste de <b>'+esc(vicNom(v))+'</b> desde el '+esc(fechaTxt53(r.ini))+': '+diasTxt(S.racha)+' sin caer'+(S.mejor>S.racha?' (tu mejor racha: '+diasTxt(S.mejor)+')':'')+'. ¿Lo recuperás?</p>'+
   '<div class="vbtn"><button class="primary" data-a="vicRescatar" data-p="'+esc(r.id)+'">Recuperar</button><button class="ghost" data-a="vicRescNo" data-p="'+esc(r.id)+'">No, gracias</button></div></div>'; }).join(""); }
{ const sl53=shLucha; shLucha=function(...a){ const h=sl53.apply(this,a); if(typeof h!=="string") return h; const r=rescateHTML(), k='<div class="scroll">', i=h.indexOf(k); return !r||i<0?h:h.slice(0,i+k.length)+r+h.slice(i+k.length); }; }
ACC.vicRescatar=async function(id){ const r=vicRescates().find(x=>x.id===id); if(!r) return; const L=vicList().slice(), i=L.findIndex(v=>v.id===id);
  if(i>=0) L[i]={...L[i],ini:r.ini}; else L.push({id,ini:r.ini}); const pr={...(profile||{}),vic:L}; profile=pr;
  try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} toast("Listo: recuperaste tus días de "+vicNom({id,n:r.n}).toLowerCase()); if(sheet&&sheet.view==="lucha") renderSheetQuieto(); render(); };
ACC.vicRescNo=async function(id){ const pr={...(profile||{}),vicNo:[...new Set([...vicNoL(),id])]}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} if(sheet&&sheet.view==="lucha") renderSheetQuieto(); };
/* ── 2.54 · Comentario de los santos al Evangelio de los domingos y las fiestas (Lorenzo, 30/12: «agregá las homilías de domingos y
   festividades»). Los textos están en data/homilias.js (de la Catena Aurea de santo Tomás, traducción de Scaeli) y se eligen por la cita
   del Evangelio del día que muestra la hoja (h2.st). La tarjeta va antes de «Para hoy»; si la hoja se vuelve a dibujar (otro día, otra
   traducción), se vuelve a poner. Es contenido de oración: gratis para todos. */
let HOM53=null, homPidiendo=null;
function homCargar(){ if(HOM53) return Promise.resolve(HOM53); if(!homPidiendo) homPidiendo=import("../data/homilias.js").then(m=>(HOM53=m)).catch(()=>{ homPidiendo=null; return null; }); return homPidiendo; }
function homiliaHTML(h,M){ return '<div class="card pad homcard"><div class="eyebrow">Comentario de los santos</div><h3 class="homaut">'+esc(h.a)+'</h3>'+(h.o?'<small class="homobra">'+esc(h.o)+'</small>':'')+
  h.t.map(p=>'<p>'+esc(p)+'</p>').join("")+'<p class="novsrc">'+esc(M.FUENTE_HOMILIAS)+'</p></div>'; }
function homPoner(){ try{ if(!sheet||sheet.view!=="evangelio") return; const sc=document.querySelector("#sheet .scroll.lecturas"); if(!sc) return;
  const st=sc.querySelector("h2.st"), cita=st?st.textContent.trim():""; const ya=sc.querySelector(".homcard");
  if(ya&&ya.dataset.cita===cita) return;
  homCargar().then(M=>{ if(!M||!sheet||sheet.view!=="evangelio") return; const sc2=document.querySelector("#sheet .scroll.lecturas"); if(!sc2) return;
    const st2=sc2.querySelector("h2.st"), c2=st2?st2.textContent.trim():""; sc2.querySelectorAll(".homcard").forEach(x=>x.remove());
    const h=M.homiliaDe(c2); if(!h) return;
    const tmp=document.createElement("div"); tmp.innerHTML=homiliaHTML(h,M); const card=tmp.firstChild; card.dataset.cita=c2;
    const para=[...sc2.querySelectorAll(":scope > .card")].find(x=>/^\s*Para hoy/.test((x.querySelector(".eyebrow")||{}).textContent||""));
    if(para) sc2.insertBefore(card,para); else sc2.appendChild(card); }); }catch(e){} }
{ let homT=0; try{ const sh=document.getElementById("sheet"); if(sh&&window.MutationObserver) new MutationObserver(()=>{ clearTimeout(homT); homT=setTimeout(homPoner,30); }).observe(sh,{childList:true,subtree:true}); }catch(e){} }

/* si la persona deja una lucha a propósito, no se le ofrece recuperarla */
{ const vg53=vicGuardar; vicGuardar=async function(L){ const ahora=(L||[]).map(v=>v.id), fuera=vicList().map(v=>v.id).filter(id=>!ahora.includes(id));
    if(!fuera.length) return vg53.call(this,L); const pr={...(profile||{}),vic:L,vicNo:[...new Set([...vicNoL(),...fuera])]}; profile=pr; await backend.setDoc("daily_settings/profile",pr); }; }

/* ══ 2.55 · LA TIENDA NUEVA (propuesta de Lorenzo del 26/12, «Dale generar la tienda», 30/12) ══
   Reglas fijas: rezar es siempre gratis; solo se venden cosas que se ven (ropa, trajes, fondos, marcos) y el apoyo; nada hace subir en
   Mi lucha ni toca la racha; nunca oraciones, misas ni intenciones por plata; sin cajas sorpresa, ofertas con reloj ni mensajes que culpen.
   (1) La Tienda tiene dos lados: «Con monedas» (lo de siempre: Personaje, Fondos, Rezar, Protector y Premios) y «Especiales», con cuatro
       secciones: Temporada, Trajes de santos, Fondos y Apoyá Scaeli. Lo que todavía no tiene dibujo (PixelLab) se ve «Muy pronto».
   (2) Especiales se compran con la tienda (Google Play Billing por RevenueCat, js/nativo.js): los cosméticos son no consumibles y quedan
       para siempre (profile.tienda.ids); Apoyá Scaeli es consumible y da la insignia de bienhechor (profile.bien = {n, f}, la más alta).
       El precio es el que da la tienda. «Restaurar compras» lee lo comprado. En la web: «Se compra desde la app de Android».
   (3) Scaeli+ incluye el pack de la temporada en curso mientras esté activo.
   (4) Monedas: desde el día siguiente al primero que se abre esta versión (profile.mon2.ini, nunca antes del 31/12/2026) se ganan solo con
       constancia: +100 cada vez que la racha de días con Dios llega a 7, 14, 21…, +300 a los 30, 60, 90… y +100 por cada semana que
       tu grupo sale primero (medalla de constancia). Lo juntado antes (lo rezado, con el doble de Scaeli+) sigue siendo tuyo. Nunca se venden.
   (5) Con monedas se canjean los colores del pantalón, para siempre (profile.canje = ["pant:negro", …]); el pelo ya era gratis. ── */
const MON2_DESDE="2026-12-31", MON_R7=100, MON_R30=300, MON_GRUPO=100, CANJE_PANT=150;
PROGRESO.push("mon2","canje","tienda","bien");
const mon2Ini=()=>{ const m=(profile||{}).mon2, i=m&&/^\d{4}-\d\d-\d\d$/.test(m.ini||"")?m.ini:addDays(hoy(),1); return i<MON2_DESDE?MON2_DESDE:i; };
let mon2H="";
{ const es55=endSession; endSession=function(...a){ mon2H=""; return es55.apply(this,a); }; }
function mon2Marcar(){ if(!ready||!profile||!backend||!diasOk||!frescos()) return; if(profile.mon2&&profile.mon2.ini) return;
  if(!(profile.rg2&&profile.rg2.ini)||mon2H===hoy()) return; mon2H=hoy();   /* como el rango: con los datos recién borrados no se escribe nada */
  const pr={...profile,mon2:{ini:mon2Ini()}}; profile=pr; Promise.resolve(backend.setDoc("daily_settings/profile",pr)).catch(()=>{}); }
{ const em55=entradaMarcar; entradaMarcar=function(...a){ const r=em55.apply(this,a); try{ mon2Marcar(); }catch(e){} return r; }; }
let monMemo={k:"",v:null};
function monConst(){ const H=hoy(), ini=mon2Ini(), ks=Object.keys(days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=H).sort(), M=(profile||{}).medallas||{};
  let firma=H+"|"+ini+"|"+JSON.stringify(M); ks.forEach(k=>{ const d=days[k]; firma+="|"+k+":"+((d&&d.t)||0); });
  if(monMemo.k===firma&&monMemo.v) return monMemo.v;
  const v={r7:0,r30:0,grupo:0,total:0,racha:0}; let s=0, prev=null;
  for(const k of ks){ if(!rezoAlgo(dayOf(k))) continue; s=(prev&&addDays(prev,1)===k)?s+1:1; prev=k; if(k>=ini){ if(s%7===0) v.r7++; if(s%30===0) v.r30++; } }
  v.racha=(prev===H||prev===addDays(H,-1))?s:0;
  const sem=new Set(); Object.values(M).forEach(L=>{ if(Array.isArray(L)) L.forEach(l=>{ if(/^\d{4}-\d\d-\d\d$/.test(l)&&addDays(l,6)>=ini) sem.add(l); }); }); v.grupo=sem.size;
  v.total=v.r7*MON_R7+v.r30*MON_R30+v.grupo*MON_GRUPO; monMemo={k:firma,v}; return v; }
bolsa=function(){ const V=vida2(), x=esPlus()?2:1, ini=mon2Ini(), H=hoy(); let g=0; Object.keys(days).forEach(k=>{ if(/^\d{4}-\d\d-\d\d$/.test(k)&&k<=H&&k<ini) g+=xpDia(k); });
  const C=monConst(), gan=g*x+C.total;
  return {c:V.c,max:V.max,cero:false,ganadas:gan,doble:false,monedas:Math.max(0,gan-gastoDe()),caidasHoy:0,fuera:V.fuera,antes:g*x,constancia:C}; };
shMonedas=function(){ const B=bolsa(), C=B.constancia||monConst(), r=C.racha, f7=7-(r%7);
  const fila=(img,t,s,v)=>'<li class="rgt"><img class="px" src="assets/iconos/'+img+'.png" width="32" height="32" alt=""><span class="tl">'+esc(t)+(s?'<small>'+esc(s)+'</small>':'')+'</span><b>+'+v+'</b></li>';
  const va=r?'Llevás '+diasTxt(r)+' seguidos con Dios: te '+(f7===1?'falta 1 día':'faltan '+f7+' días')+' para las próximas '+MON_R7+' monedas.':'Rezá algo hoy y empezá tu racha: a los 7 días seguidos ganás '+MON_R7+' monedas.';
  return shTop("Cómo se ganan las monedas","Con constancia; nunca con plata")+'<div class="scroll rgsheet">'+
   '<div class="card pad mntop"><img class="px" src="assets/iconos/monedas.png" width="64" height="64" alt=""><div><b>'+monedaHTML(B.monedas)+'</b><small>Tus monedas para la Tienda</small></div></div>'+
   '<div class="card pad rgsuma mncons"><div class="eyebrow">Se ganan con constancia</div><ul class="rgtiles uno">'+
     fila("racha","7 días seguidos con Dios","a los 7, 14, 21… días de tu racha",MON_R7)+fila("racha","30 días seguidos con Dios","a los 30, 60, 90…, además de lo anterior",MON_R30)+
     fila("desafio","Tu grupo, primero de la semana","la medalla de constancia de los grupos",MON_GRUPO)+'</ul>'+
   '<p class="hint mnva">'+esc(va)+'</p></div>'+
   '<p class="hint">No se ganan por cantidad de oraciones ni se compran con plata: rezar no es para juntar monedas.'+(B.antes>0?' Lo que juntaste antes de este cambio sigue siendo tuyo.':'')+' Se gastan en la Tienda, en el lado «Con monedas»: colores del pantalón, fondos, rosarios, colores de la app, protectores de rango y tus propios premios.</p>'+
   '<button class="primary" data-a="tienda">'+ic("star")+' Ir a la Tienda</button></div>'; };

/* (5) los colores del pantalón con monedas */
const canjeLista=()=>Array.isArray((profile||{}).canje)?profile.canje.filter(x=>typeof x==="string"):[];
const canjeTiene=k=>canjeLista().includes(k);
const pantUsable=v=>v==="base"||esPlus()||canjeTiene("pant:"+v);
try{ const pv55=pjVisible; pjVisible=function(raw,...a){ const r=pv55.call(this,raw,...a);
    try{ if(raw&&r&&typeof r==="object"&&raw.pant&&raw.pant!=="base"&&!esPlus()&&canjeTiene("pant:"+raw.pant)&&r.pant!==raw.pant) return {...r,pant:raw.pant}; }catch(e){} return r; }; }catch(e){}
{ const ps55=ACC.pjSet; ACC.pjSet=async function(p,...a){ const [c,v]=String(p).split("|");
    if(c==="pant"&&v&&v!=="base"&&!esPlus()&&profile&&canjeTiene("pant:"+v)){ const pr={...profile,pant:v}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){}
      render(); try{ pintarPersonajes(); }catch(e){} if(sheet&&sheet.view==="tienda") renderSheetQuieto(); return; }
    return ps55.apply(this,[p,...a]); }; }
ACC.canjeComprar=async function(k){ if(!profile) return; const v=String(k||"").replace(/^pant:/,""); if(!/^pant:/.test(String(k))||v==="base"||!PJ.PANTS.some(x=>x[0]===v)) return;
  if(canjeTiene(k)){ toast("Ya es tuyo"); return; } const B=bolsa(); if(B.monedas<CANJE_PANT){ toast("Te faltan "+(CANJE_PANT-B.monedas)+" monedas"); return; }
  const pr={...profile,canje:canjeLista().concat([k]),gasto:gastoDe()+CANJE_PANT}; profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){}
  renderSheetQuieto(); render(); toast("¡Es tuyo para siempre! Tocá «Usar» o elegilo en Yo."); };
function pantCanjeHTML(){ const B=bolsa(), L=PJ.PANTS.filter(x=>x[0]!=="base"), puesto=(PJ.normal(pjVisible(profile||{})||{})||{}).pant;
  return '<section class="tsec tcanje"><div class="tsech"><h4>Colores del pantalón</h4><p>Con tus monedas, para siempre. Se ven con la ropa que tiene pantalón.</p></div><div class="tgrid">'+L.map(x=>{ const k="pant:"+x[0], mio=canjeTiene(k), ok=B.monedas>=CANJE_PANT;
    const acc=mio?(puesto===x[0]?'<span class="ttuyo">Puesto</span>':'<button class="buy on" data-a="pjSet" data-p="pant|'+x[0]+'">Usar</button>'):'<button class="buy'+(ok?'':' no')+'" data-a="canjeComprar" data-p="'+k+'"'+(ok?'':' aria-disabled="true"')+'>'+monedaHTML(CANJE_PANT)+'</button>';
    return '<div class="tcard tcol"><span class="tsw" style="background:'+x[2]+'" aria-hidden="true"></span><b>'+esc(x[1])+'</b><small>Pantalón</small>'+acc+'</div>'; }).join("")+'</div></section>'; }
function pantDesbloquear(root){ try{ if(!root) return; root.querySelectorAll('button[data-a="pjSet"][data-p^="pant|"].lock').forEach(b=>{ const v=b.dataset.p.split("|")[1]; if(!canjeTiene("pant:"+v)) return;
    b.classList.remove("lock"); const s=b.querySelector("svg"); if(s) s.remove(); b.setAttribute("aria-label",(b.getAttribute("aria-label")||"").replace(/\s*\(Scaeli\+\)/,"")); }); }catch(e){} }

/* (2) y (3) los Especiales */
const TSC_TEMP=[{id:"pack_cuaresma_2027",t:"Cuaresma y Pascua",d:"Ropa, fondo y marco para la Cuaresma y la Pascua",ini:"2027-02-10",fin:"2027-05-15",pronto:true},
  {id:"pack_pentecostes_2027",t:"Pentecostés",d:"Ropa, fondo y marco del tiempo del Espíritu Santo",ini:"2027-05-16",fin:"2027-11-27",pronto:true}];
/* los trajes son como los de la fiesta de Todos los Santos: el santo tal cual (hábito incluido), para cualquier estado de vida */
const TSC_TRAJES=[{id:"traje_san_francisco",t:"San Francisco de Asís",d:"El hábito marrón, el cordón y la tau",img:"francisco",sx:"m",pronto:true},
  {id:"traje_santa_teresita",t:"Santa Teresita",d:"El hábito del Carmelo, con sus rosas",img:"teresita",sx:"f",pronto:true},
  {id:"traje_carlo_acutis",t:"San Carlo Acutis",d:"El buzo rojo, la mochila y el rosario",img:"carlo",sx:"m",pronto:true},
  {id:"traje_juan_pablo_ii",t:"San Juan Pablo II",d:"La sotana blanca y la cruz de pastor",img:"jpii",sx:"m",pronto:true}];
const TSC_FONDOS=[{id:"fondo_lujan",t:"Luján",d:"La basílica de noche, con la peregrinación",pronto:true},{id:"fondo_ermita",t:"La ermita",d:"Una capilla de piedra en las sierras",pronto:true},
  {id:"fondo_montana",t:"La montaña",d:"La cruz en la cumbre",pronto:true},{id:"fondo_fogon_noche",t:"El fogón de noche",d:"Carpas, guitarra y estrellas",pronto:true}];
const TSC_APOYO=[{id:"apoyo_semilla",n:"semilla",t:"Semilla",d:"Una ayuda chica que da fruto"},{id:"apoyo_pan",n:"pan",t:"Pan",d:"Para el pan de cada día del proyecto"},{id:"apoyo_cosecha",n:"cosecha",t:"Cosecha",d:"Para que Scaeli llegue a más chicos"}];
const TSC_TODOS=TSC_TEMP.map(x=>({...x,k:"temp"})).concat(TSC_TRAJES.map(x=>({...x,k:"traje"})),TSC_FONDOS.map(x=>({...x,k:"fondo"})),TSC_APOYO.map(x=>({...x,k:"apoyo"})));
const TSC_COSM=TSC_TODOS.filter(x=>x.k!=="apoyo").map(x=>x.id);
const BIEN=["semilla","pan","cosecha"], BIEN_NOM={semilla:"Semilla",pan:"Pan",cosecha:"Cosecha"};
const BIEN_DE={apoyo_semilla:"semilla",apoyo_pan:"pan",apoyo_cosecha:"cosecha",scaeli_donacion_1:"semilla",scaeli_donacion_2:"pan",scaeli_donacion_3:"cosecha"};   // las donaciones de antes también cuentan
const tscItem=id=>TSC_TODOS.find(x=>x.id===id)||null;
const tempEn=f=>TSC_TEMP.find(x=>f>=x.ini&&f<=x.fin)||null;
const tempProx=f=>TSC_TEMP.filter(x=>x.ini>f).sort((a,b)=>a.ini<b.ini?-1:1)[0]||null;
const tscIds=()=>{ const T=(profile||{}).tienda; return Array.isArray(T&&T.ids)?T.ids.filter(x=>typeof x==="string"):[]; };
const tscTiene=id=>tscIds().includes(id)||(esPlus()&&(tempEn(hoy())||{}).id===id);
const bienDe=()=>{ const b=(profile||{}).bien; return b&&BIEN.includes(b.n)?b:null; };
const bienMax=L=>{ let m=null; (L||[]).forEach(id=>{ const n=BIEN_DE[id]; if(n&&(!m||BIEN.indexOf(n)>BIEN.indexOf(m))) m=n; }); return m; };
let TSC_PROD={}, tscCargando=false, tscLeido=false;
async function tscGuardar(ids,nuevoBien){ if(!profile) return; const ya=tscIds(), nu=[...new Set(ya.concat((ids||[]).filter(i=>TSC_COSM.includes(i))))];
  let b=bienDe(); const cand=bienMax([nuevoBien&&("apoyo_"+nuevoBien)].concat(ids||[])); const sube=cand&&(!b||BIEN.indexOf(cand)>BIEN.indexOf(b.n));
  if(nu.length===ya.length&&!sube) return; const pr={...profile,tienda:{...(esObj(profile.tienda)?profile.tienda:{}),ids:nu}}; if(sube) pr.bien={n:cand,f:hoy()};
  profile=pr; try{ await backend.setDoc("daily_settings/profile",pr); }catch(e){} }
async function tscCargar(){ if(tscCargando||!esNativo()||!comprasDisponibles()) return; tscCargando=true;
  try{ const L=await tiendaProductos(TSC_TODOS.map(x=>x.id)); (L||[]).forEach(p=>{ if(p&&p.identifier) TSC_PROD[p.identifier]=p; }); }catch(e){}
  try{ if(!tscLeido){ tscLeido=true; const ids=await tiendaComprados(); if(ids&&ids.length) await tscGuardar(ids); } }catch(e){}
  tscCargando=false; if(sheet&&sheet.view==="tienda"&&sheet.lado==="sc") renderSheetQuieto(); }
function tscBoton(it){ if(it.k!=="apoyo"&&tscTiene(it.id)) return '<span class="ttuyo">'+ic("check")+' '+(tscIds().includes(it.id)?'Tuyo':'Con tu Scaeli+')+'</span>';
  if(it.pronto) return '<span class="tpronto">Muy pronto</span>';
  if(!esNativo()) return '<span class="tsolo">En la app de Android</span>';
  const P=TSC_PROD[it.id]; if(!P) return '<button class="buy no" data-a="tscComprar" data-p="'+it.id+'" aria-disabled="true">…</button>';
  return '<button class="buy" data-a="tscComprar" data-p="'+it.id+'">'+esc(P.priceString||"Comprar")+'</button>'; }
const bienChip=b=>'<em class="bienh b-'+b.n+'"><img class="px" src="assets/iconos/donar.png" width="16" height="16" alt="">Bienhechor · '+esc(BIEN_NOM[b.n])+'</em>';
function tscHTML(){ const H=hoy(), cur=tempEn(H), prox=tempProx(H), b=bienDe();
  const sec=(ico,t,s,h)=>'<section class="tsec tscs"><div class="tsech"><h4><img class="px" src="assets/iconos/'+ico+'.png" width="24" height="24" alt="">'+esc(t)+'</h4>'+(s?'<p>'+esc(s)+'</p>':'')+'</div>'+h+'</section>';
  const temp=[cur,prox].filter(Boolean).map(it=>{ const ahora=it===cur, x={...it,k:"temp"};
    return '<div class="tfila tsc"><span class="tvit tico"><img class="px" src="assets/iconos/premio.png" width="64" height="64" alt=""></span><div class="ti"><b>'+esc(it.t)+'</b><small>'+esc(it.d)+'</small>'+
      '<em class="tfecha">'+(ahora?'Ahora, hasta el '+esc(fechaTxt53(it.fin)):'Desde el '+esc(fechaTxt53(it.ini)))+'</em>'+(ahora&&esPlus()?'':'<small class="tplusn">Con Scaeli+ lo tenés mientras dura su temporada</small>')+tscBoton(x)+'</div></div>'; }).join("")||'<p class="hint">La próxima temporada llega pronto.</p>';
  const trajes='<div class="tgrid">'+TSC_TRAJES.map(it=>'<div class="tcard tsc"><span class="tvit"><img class="acimg" src="assets/acompanantes/'+it.img+'.png" width="128" height="128" alt=""></span><b>'+esc(it.t)+'</b><small>'+esc(it.d)+' · '+(it.sx==="f"?'para ella':'para él')+'</small>'+tscBoton({...it,k:"traje"})+'</div>').join("")+'</div>';
  const fondos='<div class="tgrid">'+TSC_FONDOS.map(it=>'<div class="tcard tsc"><span class="tvit fon tph"><img class="px" src="assets/iconos/fondo.png" width="48" height="48" alt=""></span><b>'+esc(it.t)+'</b><small>'+esc(it.d)+'</small>'+tscBoton({...it,k:"fondo"})+'</div>').join("")+'</div>';
  const apoyo='<div class="tfilas tapl">'+TSC_APOYO.map(it=>'<div class="tfila tsc tap b-'+it.n+'"><span class="tvit tico"><img class="px" src="assets/iconos/donar.png" width="64" height="64" alt=""></span><div class="ti"><b>'+esc(it.t)+'</b><small>'+esc(it.d)+'.</small>'+tscBoton({...it,k:"apoyo"})+'</div></div>').join("")+'</div>';
  return '<div class="card pad tscintro"><img class="px" src="assets/iconos/tienda.png" width="48" height="48" alt=""><div class="n"><b>Lo que comprás acá es para siempre</b><small>Son cosas para tu personaje y una forma de apoyar el proyecto. Rezar es siempre gratis: nada de esto te hace subir ni cambia tu racha.</small></div></div>'+
   (b?'<div class="card pad tscbien b-'+b.n+'"><img class="px" src="assets/iconos/donar.png" width="40" height="40" alt=""><div class="n"><b>Sos bienhechor de Scaeli · '+esc(BIEN_NOM[b.n])+'</b><small>Gracias por sostener el proyecto. Tu insignia se ve en Yo.</small></div></div>':'')+
   sec("premio","Temporada","La ropa, el fondo y el marco de cada tiempo litúrgico",temp)+
   sec("santo","Trajes de santos","Un traje completo para tu personaje",trajes)+
   sec("fondo","Fondos","Para Hoy y para tu perfil",fondos)+
   sec("donar","Apoyá Scaeli","Te da la insignia de bienhechor en tu perfil, nada más: es un regalo para el proyecto",apoyo)+
   (esNativo()?'<button class="ghost g trest" data-a="tscRestaurar">Restaurar compras</button>':'<p class="hint">Se compra desde la app de Android. Con tu cuenta, lo que compres se ve también acá.</p>')+
   '<p class="hint">Sin sorpresas: ves lo que comprás y su precio antes de tocar. Nunca se venden oraciones, misas ni intenciones.</p>'; }
{ const st55=shTienda; shTienda=function(...a){ const lado=sheet&&sheet.lado==="sc"?"sc":"mon";
    const seg='<div class="tlado" role="tablist">'+[["mon","Con monedas","monedas"],["sc","Especiales","tienda"]].map(x=>'<button role="tab" data-a="tiendaLado" data-p="'+x[0]+'" aria-selected="'+(lado===x[0])+'"><img class="px" src="assets/iconos/'+x[2]+'.png" width="24" height="24" alt=""><span>'+x[1]+'</span></button>').join("")+'</div>';
    if(lado==="sc") return shTop("Tienda","Para tu personaje y para apoyar a Scaeli")+'<div class="scroll tienda tsc">'+seg+tscHTML()+'</div>';
    let h=String(st55.apply(this,a)); const k='<div class="scroll tienda">';
    h=h.replace(k,k+seg).replace("Usás la ropa y los acompañantes, y ganás el doble de monedas","Usás la ropa y los acompañantes, y tenés el pack de la temporada")
     .replace("Ganás monedas rezando, con tus hábitos y resistiendo en Mi lucha. Nunca se compran con plata.","Las monedas se ganan con constancia: 7 y 30 días seguidos con Dios y los desafíos de tu grupo. Nunca se compran con plata.");
    if(((sheet&&sheet.tab)||"pj")==="pj"){ const i=h.lastIndexOf('<p class="hint">'); if(i>0) h=h.slice(0,i)+pantCanjeHTML()+h.slice(i); }
    return h; }; }
ACC.tiendaLado=function(p){ const l=p==="sc"?"sc":"mon"; if(!sheet||sheet.view!=="tienda"){ openSheet({view:"tienda",lado:l}); if(l==="sc") tscCargar(); return; } sheet.lado=l; renderSheetQuieto(); if(l==="sc") tscCargar();
  try{ const s=document.querySelector("#sheet .scroll"); if(s) s.scrollTop=0; }catch(e){} };
ACC.tiendaEsp=()=>ACC.tiendaLado("sc");
{ const tt55=ACC.tiendaTab; ACC.tiendaTab=function(...a){ if(sheet&&sheet.view==="tienda") sheet.lado="mon"; return tt55.apply(this,a); }; }
ACC.tscComprar=async function(id){ const it=tscItem(id); if(!it) return;
  if(it.k!=="apoyo"&&tscTiene(id)){ toast("Ya es tuyo"); return; }
  if(it.pronto){ toast("Muy pronto en la Tienda"); return; }
  if(!esNativo()){ toast("Se compra desde la app de Android"); return; }
  const P=TSC_PROD[id]; if(!comprasDisponibles()||!P){ toast("La compra todavía no está lista. Probá en un rato."); tscCargar(); return; }
  try{ const ids=await tiendaComprar(P);
    if(it.k==="apoyo"){ await tscGuardar(ids,it.n); toast("¡Gracias! Que Dios te lo devuelva."); }
    else { await tscGuardar((ids||[]).concat([id])); toast("¡Es tuyo para siempre!"); }
    if(sheet&&sheet.view==="tienda") renderSheetQuieto(); render(); }
  catch(e){ if(!(e&&(e.userCancelled||/cancel/i.test(String(e.message||e))))) toast("No se pudo completar la compra."); } };
ACC.tscRestaurar=async function(){ if(!esNativo()){ toast("Restaurar compras se usa en la app de Android o iPhone"); return; }
  try{ const r=await tiendaRestaurar(); if(!r){ toast("La tienda todavía no está lista"); return; } await tscGuardar(r.ids);
    toast((r.ids||[]).some(i=>TSC_COSM.includes(i)||BIEN_DE[i])?"Listo: recuperaste tus compras":"No encontramos compras para recuperar");
    if(sheet&&sheet.view==="tienda") renderSheetQuieto(); render(); }catch(e){ toast("No se pudo restaurar. Probá de nuevo."); } };
/* la insignia de bienhechor en Yo, bajo el nombre */
{ const pl55=placaHTML; placaHTML=function(...a){ const h=pl55.apply(this,a), b=bienDe(); if(!h||!b) return h; const i=h.indexOf("</small></span>"); return i<0?h:h.slice(0,i+8)+bienChip(b)+h.slice(i+8); }; }
/* Scaeli+: ya no dice «el doble de monedas» (las monedas nuevas son de constancia); suma el pack de la temporada */
function plusTexto(){ try{ if(!sheet||sheet.view!=="plus") return; const w=document.createTreeWalker(document.getElementById("sheet"),NodeFilter.SHOW_TEXT); let n;
    while((n=w.nextNode())){ if(/El doble de monedas, /.test(n.nodeValue)) n.nodeValue=n.nodeValue.replace("El doble de monedas, ","El pack de la temporada, "); } }catch(e){} }
{ const rs55=renderSheet; renderSheet=function(...a){ const r=rs55.apply(this,a); try{ pantDesbloquear(document.getElementById("sheet")); plusTexto(); }catch(e){} return r; }; }
try{ const rq55=renderSheetQuieto; renderSheetQuieto=function(...a){ const r=rq55.apply(this,a); try{ pantDesbloquear(document.getElementById("sheet")); plusTexto(); }catch(e){} return r; }; }catch(e){}
{ const rn55=renderNow; renderNow=function(...a){ const r=rn55.apply(this,a); try{ pantDesbloquear(document.getElementById("app")); }catch(e){} return r; }; }
try{ const os55=openSheet; openSheet=function(o,...a){ const r=os55.call(this,o,...a); try{ if(o&&o.view==="tienda"&&o.lado==="sc") tscCargar(); }catch(e){} return r; }; }catch(e){}
try{ if(ready){ htmlApp=null; render(); } }catch(e){}

/* ══ 2.56 (31/12, Lorenzo: «sería bueno seguir escuchando la música de oración incluso cuando salgo de la app») ══
   La música ahora suena en un elemento de audio (js/audio.js) y sigue con la app atrás o la pantalla bloqueada. Al abrir la hoja
   de la música (y al elegir otra) se arma antes el archivo, para que al tocar «Empezar» suene enseguida. ── */
{ const mu56=ACC.musica; ACC.musica=function(...a){ const r=mu56.apply(this,a); import("./audio.js").then(A=>{ try{ if(A.musicaPreparar) A.musicaPreparar(musSel); }catch(e){} }).catch(()=>{}); return r; }; }
{ const ms56=ACC.musSel; ACC.musSel=function(p,...a){ import("./audio.js").then(A=>{ try{ if(A.musicaPreparar) A.musicaPreparar(p); }catch(e){} }).catch(()=>{}); return ms56.apply(this,[p,...a]); }; }

/* para las pruebas */
window.DAILY={get:()=>({view,sheet,days,profile,rosario,intents,propositos,novenas,evHoy,backend:backend&&backend.mode,grupo}),ACC,openSheet,closeSheet,render,tiempoLit,ir:irA,grupoBE:()=>grupoBE,miFicha,
  be:()=>backend, m52:{mezclaVal,mezclaPerfil,migrarCon,localPend,ancho}, m53:{blindar,vicRescates,frescos},
  m55:{bolsa:()=>bolsa(),monConst,mon2Ini,pjVisible:p=>pjVisible(p),tscTiene,tscGuardar,bienDe,tempEn,TSC_TODOS,prod:TSC_PROD}};
