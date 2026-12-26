const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor:2 }); const errs=[]; p.on('pageerror', e => errs.push('PAGEERROR '+e.message));
  const ok=(c,m)=>{ if(!c) errs.push('FALLA '+m); };
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1500); await p.click('#invitado'); await p.waitForTimeout(1500);
  const A = async (a, q, ms = 400) => { await p.evaluate(([a, q]) => window.DAILY.ACC[a](q), [a, q]); await p.waitForTimeout(ms); };
  await A('irDia'); ok(!!(await p.$('form[data-f="habito"]')),'cta habitos');   // 2.47: los hábitos, en Día (no en Hoy)
  for (const t of ['Rezar antes de comer','No quejarme']) { await p.fill('form[data-f="habito"] input', t); await p.press('form[data-f="habito"] input','Enter'); await p.waitForTimeout(300); }
  await A('irDia');
  const hs=await p.$$eval('.card.hab [data-a="habMas"]',e=>e.map(x=>x.dataset.p)); ok(hs.length===2,'2 habitos en Día');
  await A('habMas',hs[0],600); ok(await p.$eval('.card.hab [data-a="habMas"][data-p="'+hs[0]+'"]',e=>/\bon\b/.test(e.className)||e.querySelector('svg')!==null||/[1-9]/.test(e.textContent)).catch(()=>false),'el hábito sumó');
  await p.screenshot({path:'r_hab.png'});
  await p.click('#nav button[data-view="yo"]'); await p.waitForTimeout(600); await A('pjSet','alt|alta',600); await p.screenshot({path:'r_alta.png'}); await A('pjSet','alt|baja',600); await p.screenshot({path:'r_baja.png'});
  ok((await p.textContent('#app')).includes('Altura'),'altura ui');
  console.log('T17',errs.join('\n')||'OK'); await b.close(); })();
