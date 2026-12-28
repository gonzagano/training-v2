// Prueba del lado ATLETA (entra como u1 = Meier Matias, con rutina asignada).
// Pantallas, carga de un kilo con el teclado real, tilde, y que el dato quede
// guardado EN SU documento (personal/u1) y se vuelva a ver al re-dibujar.
(async function(){
  const wait=(ms=600)=>new Promise(r=>setTimeout(r,ms));
  const errs=[]; window.addEventListener('error',e=>errs.push(e.message)); window.addEventListener('unhandledrejection',e=>errs.push('rej '+(e.reason?.message||e.reason)));
  const fails=[]; const ok=(c,msg)=>{ if(!c) fails.push(msg); };
  const txtBad=(name)=>{ const t=document.getElementById('main').innerText; ['undefined','NaN','[object'].forEach(b=>{ if(t.includes(b)) fails.push(name+': aparece "'+b+'"'); }); if(document.documentElement.scrollWidth>innerWidth+1) fails.push(name+': scroll horizontal'); };
  const R={};
  const db=()=>JSON.parse(localStorage.getItem('__db')||'{}');
  ok(S.isAdmin===false,'entró como atleta (no admin)');
  ok(!!S.assignedRoutine,'tiene rutina asignada');
  // ── pantallas del atleta ──
  for(const v of ['session','calendar','progress','wellness','stats','settings']){
    try{ switchView(v); }catch(e){ fails.push('switchView '+v+': '+e.message); continue; }
    await wait(900); txtBad('atleta '+v);
  }
  // ── el atleta carga su teléfono en Ajustes ──
  { const i=document.getElementById('my-phone'); ok(!!i,'ajustes: campo de teléfono');
    if(i){ i.value='221 555 1234'; i.dispatchEvent(new Event('blur')); await wait(500);
      ok(db().users.u1.phone==='+5492215551234','ajustes: el teléfono queda en su propio usuario');
      ok(!db().users.u0.phone,'ajustes: el teléfono no cae en otro atleta');
      const j=document.getElementById('my-phone'); ok(j&&j.value==='+54 9 221 555 1234','ajustes: el teléfono se muestra prolijo'); } }
  // Carga los mismos kilos en un ejercicio como lo haría el atleta: con series ("Cambiar
  // kilos" + tocar cada serie) o, si el ejercicio no tiene número de series, en el campo de carga.
  const putKg=async(exId,v)=>{ const row=()=>document.getElementById('exrow-'+exId);
    const inp=row()?.querySelector('input.field-inp.load');
    if(inp){ inp.value=String(v); inp.dispatchEvent(new Event('change',{bubbles:true})); return; }
    // tocar cada serie (la marca y abre sus kilos) y escribir el peso
    for(let i=0;i<row().querySelectorAll('.set-t').length;i++){ row().querySelectorAll('.set-t')[i].click();
      const k=row().querySelector('.set-kg'); k.value=String(v); k.dispatchEvent(new Event('change',{bubbles:true})); } };
  // ── cargar un kilo en el primer ejercicio de la sesión ──
  switchView('session'); await wait(900);
  const sessions=Object.keys(S.assignedRoutine?.sessions||{});
  ok(sessions.length>0,'la rutina tiene días');
  if(sessions.length){ S.currentSession=sessions[0]; renderMain(); await wait(600); }
  const row=document.querySelector('.ex-row');
  ok(!!row,'hay ejercicios en la sesión');
  if(row){
    const exId=row.id.replace('exrow-','');
    const inp=row.querySelector('input.field-inp.load'), sets=!!row.querySelector('.set-t');
    ok(!!inp||sets,'hay donde cargar los kilos (campo o series)');
    if(inp||sets){
      await putKg(exId,'83,5');
      await wait(500);
      if(!sets) row.querySelector('.ex-check')?.click();
      await wait(3500);
      const raw=localStorage.getItem('__db')||'';
      const mine=JSON.stringify(db().personal?.u1||{});
      ok(mine.includes('83,5'),'la carga quedó guardada en personal/u1');
      ok(!JSON.stringify(db().personal?.u2||{}).includes('83,5'),'la carga NO cayó en otro atleta');
      ok(!JSON.stringify(db().personal?.admin1||{}).includes('83,5'),'la carga NO cayó en el admin');
      renderMain(); await wait(600);
      const again=sets?document.querySelector('#exrow-'+exId+' .set-t b span:last-child')?.textContent:document.querySelector('#exrow-'+exId+' input.field-inp.load')?.value;
      ok(again==='83,5','la carga se ve al re-dibujar ('+again+')');
      ok(document.querySelector('#exrow-'+exId+' .ex-check.checked'),'el tilde queda marcado');
      txtBad('sesión con carga');
    }
  }
  // ── "Hoy toca X kg" (Día 1: sentadilla al 75% con RM 110 → 82,5, redondeado al disco) ──
  if(sessions.includes('Día 1')){
    S.currentSession='Día 1'; renderMain(); await wait(600);
    // los bloques arrancan plegados: se mira el contenido del DOM, no solo lo visible
    ok(/hoy toca 82,5 kg/i.test(document.getElementById('main').textContent),'aparece "Hoy toca 82,5 kg" (redondeado al disco) en el ejercicio con %RM');
  }
  // ── series como botones: tocar una serie guarda solo esa (con sus kilos); el tilde grande marca todas ──
  { switchView('session'); await wait(400); S.currentSession='Día 1'; S.rmCalcTabActive=false; renderMain(); await wait(500);
    const sk=()=>JSON.parse(localStorage.getItem('__db')).personal.u1.history?.[sessionKey(getRoutineWeek(),'Día 1')]?.exercises?.x1, row=()=>document.getElementById('exrow-x1');
    ok(!!row()?.querySelector('.set-t'),'series: la sentadilla muestra las series como botones');
    if(row()?.querySelector('.set-t')){
      const d=getED(getRoutineWeek(),S.currentSession,'x1'); delete d.setDone; delete d.setKg; d.load=''; d.checked=false; renderMain(); await wait(300);
      const n=row().querySelectorAll('.set-t').length, kg0=row().querySelector('.set-t b span:last-child').textContent, prog0=document.querySelector('#sess-prog b')?.textContent;
      ok(kg0==='82,5','series: cada serie arranca con lo que toca hoy ('+kg0+')');
      row().querySelector('.set-t').click(); await wait(1500);
      const e=sk();
      ok(e&&e.setDone?.[0]===true&&e.setDone.filter(Boolean).length===1&&e.load==='82,5'&&!e.checked,'series: tocar la serie 1 guarda solo esa, con sus kilos ('+JSON.stringify(e&&{d:e.setDone,l:e.load,c:e.checked})+')');
      ok(!!prog0&&document.querySelector('#sess-prog b').textContent!==prog0,'series: la barra de arriba suma la serie ('+prog0+' → '+document.querySelector('#sess-prog b')?.textContent+')');
      ok(document.getElementById('rest-timer-fab')?.classList.contains('rt-run')&&document.getElementById('rest-timer-panel')?.style.display!=='block','series: al terminar una serie arranca el descanso (en el botón, sin tapar las series)');
      ok(/Serie 1/.test(row().querySelector('.set-ed')?.textContent||'')&&!!row().querySelector('.set-ed .set-kg'),'series: al tocar la serie se abren sus kilos ahí mismo');
      row().querySelectorAll('.set-ed .set-adj')[1].click(); await wait(1200);
      ok(sk()?.setKg?.[0]==='85'&&sk()?.load==='85'&&row().querySelector('.set-t b span:last-child').textContent==='85','series: el + sube 2,5 kg esa serie ('+sk()?.load+')');
      row().querySelector('.set-t').click(); await wait(300);
      ok(row().querySelector('.set-t').classList.contains('on'),'series: tocar una serie ya hecha no la desmarca');
      row().querySelector('.set-ed .set-edit').click(); await wait(1200);
      ok(sk()?.setDone?.[0]===false&&!row().querySelector('.set-t').classList.contains('on'),'series: "Desmarcar" la desmarca');
      row().querySelector('.set-t').click(); await wait(300);
      row().querySelector('.ex-check').click(); await wait(1500);
      const e2=sk();
      ok(e2&&e2.setDone.length===n&&e2.setDone.every(Boolean)&&e2.checked&&e2.load==='85/82,5/82,5/82,5','series: el tilde grande marca todas ('+(e2&&e2.load)+')');
      ok(!JSON.stringify(JSON.parse(localStorage.getItem('__db')).personal.u2||{}).includes('setDone'),'series: no cae en otro atleta');
      // reps por serie: la casilla dice "6×82,5"; si cambia las reps se guarda "5x82,5" y queda subrayado
      ok(/^6×82,5$/.test(row().querySelectorAll('.set-t b')[1].textContent),'series: la casilla muestra reps × kilos ('+row().querySelectorAll('.set-t b')[1].textContent+')');
      // rango planificado (Press banca "6–8"): la casilla lleva un solo número
      { const t=document.querySelector('#exrow-x2 .set-t b'); ok(!!t&&/^6×/.test(t.textContent)&&!/[–-]/.test(t.textContent),'series: con rango 6–8 la casilla dice un solo número ('+(t?.textContent||'sin casilla')+')'); }
      row().querySelectorAll('.set-t')[1].click(); await wait(300);
      const rp=row().querySelector('.set-ed .set-rep'); ok(!!rp&&/×/.test(row().querySelector('.set-ed-r').textContent),'series: al tocar se editan reps y kilos con el × en el medio');
      if(rp){ rp.value='5'; rp.dispatchEvent(new Event('change',{bubbles:true})); await wait(1200);
        ok(sk()?.setReps?.[1]==='5'&&/^6x85\/5x82,5\/6x82,5\/6x82,5$/.test(sk()?.load||'')&&!!row().querySelectorAll('.set-t b')[1].querySelector('.set-chg'),'series: cambiar las reps se guarda como reps x kilos y queda subrayado ('+sk()?.load+')');
        delete getED(getRoutineWeek(),S.currentSession,'x1').setReps; S._setSel=null; }
      const P={n:4,reps:['8','6','6','4'],kg:['75','77,5','80','80']};
      ok(setsLoadText({done:[true,true,false,false],reps:['8','5','6','4'],kg:['75','80','80','80']},P)==='8x75/5x80'&&setsLoadText({done:[true,true,true,true],reps:['8','6','6','4'],kg:['75','77,5','80','80']},P)==='8x75/6x77,5/6x80/4x80'&&setsLoadText({done:[true,true,true,true],reps:['6','6','6','6'],kg:['80','80','80','80']},{n:4,reps:['6','6','6','6'],kg:[]})==='80','series: lo que se guarda (8/6/6/4 al 75/77,5/80/80)');
      ok(parseLoadSets('8x75/5x80').map(s=>s.kg+'@'+s.reps).join(' ')==='75@8 80@5','series: el RM automático lee las reps y los kilos de "8x75/5x80"');
      resetRestTimer(); txtBad('sesión con series'); } }
  // ── wellness por pasos: una pregunta por pantalla, horas con − / +, frase al final ──
  { const dd=new Date(); dd.setDate(dd.getDate()-2); const wk=toLocalDateStr(dd);
    delete S.wellness[wk]; S._wStep=null; S.wellnessViewDate=wk; switchView('wellness'); await wait(600);
    const q=()=>document.querySelector('.wl-q')?.textContent;
    ok(q()==='Fatiga','wellness: arranca por la primera pregunta ('+q()+')');
    document.querySelector('.wl-face').click(); await wait(450);
    ok(q()==='Calidad del sueño','wellness: al tocar una carita pasa sola a la siguiente ('+q()+')');
    document.querySelector('.wl-face').click(); await wait(450);
    ok(q()==='Horas de sueño','wellness: tercera pregunta, las horas de sueño ('+q()+')');
    document.querySelectorAll('.wl-adj')[0].click(); await wait(200);
    ok(/7,5 h/.test(document.getElementById('wl-hnum')?.textContent||''),'wellness: el − baja media hora (8 → 7,5)');
    document.querySelector('.wl-steps .wellness-submit').click(); await wait(300);
    ok(q()==='Estrés','wellness: Siguiente pasa a Estrés ('+q()+')');
    for(let i=0;i<3;i++){ document.querySelector('.wl-face').click(); await wait(450); }
    ok(!document.querySelector('.wl-q')&&/100%/.test(document.querySelector('.wl-score')?.textContent||'')&&!document.querySelector('.wl-phr'),'wellness: al final el puntaje (100 %), todavía sin frases ('+(document.querySelector('.wl-score')?.textContent||'').trim()+')');
    document.querySelector('.wl-steps .wellness-submit').click(); await wait(2500);
    const sv=JSON.parse(localStorage.getItem('__db')).personal.u1.wellness?.[wk];
    ok(sv&&sv.submitted&&sv.fatiga===5&&sv['sueño_horas']===7.5&&sv.humor===5,'wellness por pasos: queda guardado en personal/u1 ('+JSON.stringify(sv)+')');
    ok(wellnessPhrases({'sueño_horas':4,fatiga:1},40).some(p=>/Dormiste 4 h/.test(p))&&wellnessPhrases({},90)[0].startsWith('Estás muy bien')&&wellnessPhrases({},40)[0].includes('contale al profe'),'wellness: las frases salen del puntaje y de las respuestas');
    ok(document.documentElement.scrollWidth<=innerWidth+1,'wellness por pasos: sin scroll horizontal');
    S.wellnessViewDate=null; S._wStep=null; txtBad('wellness por pasos'); }
  // ── la carga de su deporte dice "Entrenamiento de handball" (lo hereda del equipo) ──
  ok(mySport()==='Handball','deporte del atleta: lo toma de su equipo ('+mySport()+')');
  { const pel=LOAD_ACTIVITIES.find(x=>x.key==='pelota'); const h=renderLoadItemRow(pel, todayLocal(), mySport()); ok(/Entrenamiento de handball/.test(h)&&h.includes('<svg class="sp-ic"'),'carga del atleta: "Entrenamiento de handball" con dibujo'); ok(!/Pelota/.test(h),'carga del atleta: ya no dice "Pelota"'); }
  // ── inicio: tarjeta de la sesión, semana (7 días, uno marcado como hoy) y wellness ──
  switchView('dashboard'); await wait(700); txtBad('inicio atleta');
  ok(/Hola, Matias!/.test(document.querySelector('.home-head .page-title').textContent),'inicio: saluda por el nombre ('+document.querySelector('.home-head .page-title').textContent+')');
  ok(!!document.querySelector('.home-hero .home-cta') && document.querySelectorAll('.home-week .hw-d').length===7 && document.querySelectorAll('.home-week .hw-today').length===1 && !!document.querySelector('.home-row'),'inicio: sesión de hoy, semana y wellness');
  document.querySelector('.home-row').click(); await wait(500); ok(S.currentView==='wellness','inicio: la fila de wellness abre Wellness');
  switchView('dashboard'); await wait(500); document.querySelector('.home-hero').click(); await wait(500); ok(S.currentView==='session','inicio: la tarjeta abre la sesión');
  // ── cierre de sesión: RPE en botones (sin valor por defecto), duración con +/− y UA en vivo ──
  openSessionFeedback(); await wait(250);
  ok(document.getElementById('sf-rpe').value==='' && !document.querySelector('.sf-rpe-b.on'),'RPE: arranca sin elegir');
  document.querySelectorAll('.sf-rpe-b')[6].click(); document.getElementById('sf-mins').value=''; adjSfMins(5); adjSfMins(-5);
  ok(document.getElementById('sf-rpe').value==='7' && document.querySelectorAll('.sf-rpe-b.on').length===1 && /7 · Muy duro/.test(document.getElementById('sf-rpe-val').textContent),'RPE: botón 7 elegido');
  ok(document.getElementById('sf-mins').value==='55' && document.getElementById('sf-ua-preview').textContent==='385 UA','duración 55 y carga 385 UA en vivo ('+document.getElementById('sf-mins').value+' / '+document.getElementById('sf-ua-preview').textContent+')');
  ok(document.documentElement.scrollWidth<=innerWidth+1,'cierre de sesión: sin scroll horizontal');
  closeSessionFeedback(); openSessionFeedback(); await wait(150); ok(document.getElementById('sf-rpe').value==='','RPE: se limpia al reabrir'); closeSessionFeedback();
  // ── "Semana actual" es la del calendario, aunque el programa haya empezado hace meses ──
  { const keep=S.startDate, keepW=S.currentWeek; S.startDate='2026-06-07'; S.currentWeek=2; if(typeof renderAll==='function') renderAll(); else renderMain(); await wait(400);
    const now=new Date(); const mon=new Date(now); mon.setDate(now.getDate()-((now.getDay()+6)%7)); const sun=new Date(mon); sun.setDate(mon.getDate()+6);
    const f=d=>d.toLocaleDateString('es-AR',{day:'numeric',month:'short'}); const want=f(mon)+' – '+f(sun);
    ok(getWeekHeaderLabel()==='Semana actual · '+want,'semana actual: es la del calendario ('+getWeekHeaderLabel()+')');
    ok(document.getElementById('week-pill').textContent===want,'semana actual: la barra de arriba muestra esta semana ('+document.getElementById('week-pill').textContent+')');
    S.startDate=keep; S.currentWeek=keepW; }
  // ── calculadora: método "Reps + RPE" ──
  { switchView('session'); await wait(600); openRMCalcTab(); await wait(500);
    const lift=document.querySelector('[onclick^="setRMCalcMode"][onclick*="rpe"]'); ok(!!lift,'calculadora: está el método Reps + RPE'); lift.click(); await wait(300);
    const kg=[...document.querySelectorAll('#main input.field-inp')].find(i=>/rpeKg/.test(i.getAttribute('onchange')||'')); kg.value='140'; kg.dispatchEvent(new Event('change',{bubbles:true})); await wait(200);
    const sels=()=>[...document.querySelectorAll('#main select.field-inp')]; const rs=sels().find(x=>/rpeReps/.test(x.getAttribute('onchange'))); rs.value='2'; rs.dispatchEvent(new Event('change',{bubbles:true})); await wait(200);
    const rp=sels().find(x=>/rpeRpe/.test(x.getAttribute('onchange'))); rp.value='8.5'; rp.dispatchEvent(new Event('change',{bubbles:true})); await wait(300);
    const txt=document.getElementById('main').innerText.replace(/\s+/g,' '); ok(txt.includes('157 kg · 1RM estimado'),'calculadora: 140 × 2 a RPE 8,5 → 1RM 157 kg');
    const cells=[...document.querySelectorAll('.rmc-reps > div b')].map(b=>b.textContent); ok(cells.length===12&&cells[0]==='157,5'&&cells[1]==='150','calculadora: carga para 1 a 12 reps, redondeada al disco ('+cells.slice(0,3).join(' / ')+')'); txtBad('calculadora RPE'); }
  // ── el atleta registra kilos y RPE → su RM se actualiza solo ──
  { switchView('session'); await wait(500); S.currentSession='Día 1'; S.rmCalcTabActive=false; renderMain(); await wait(500);
    const row=document.getElementById('exrow-x1'); ok(!!row,'sesión: está la sentadilla');
    if(row){ await putKg('x1',100);
      const rp=row.querySelector('select.rpe-sel'); ok(!!rp&&[...rp.options].some(o=>o.value==='8.5'&&o.textContent==='8,5')&&rp.options[1].value==='10','sesión: el RPE es una lista con medios puntos (8,5) y el 10 arriba'); rp.value='8'; rp.dispatchEvent(new Event('change',{bubbles:true})); await wait(1500);
      const pr=prescribedRepsForRM(getExPrescriptionForWeek(S.assignedRoutine.sessions['Día 1'].flatMap(b=>b.categories[0].exercises).find(x=>x.id==='x1'), toRoutineRelativeWeek(getRoutineWeek(),S.userData)).reps).reps;
      const want=Math.round(100/rpePct(pr,8)*2)/2;
      ok(S.oneRM.sentadilla_barra===want&&JSON.parse(localStorage.getItem('__db')).personal.u1.oneRM.sentadilla_barra===want,'atleta: su RM pasó a '+want+' kg y quedó guardado ('+S.oneRM.sentadilla_barra+')');
      const rp2=document.getElementById('exrow-x1').querySelector('select.rpe-sel'); rp2.value='8.5'; rp2.dispatchEvent(new Event('change',{bubbles:true})); await wait(1500);
      const want2=Math.round(100/rpePct(pr,8.5)*2)/2;
      ok(JSON.parse(localStorage.getItem('__db')).personal.u1.history[Object.keys(JSON.parse(localStorage.getItem('__db')).personal.u1.history).find(k=>/Día 1$/.test(k)&&JSON.parse(localStorage.getItem('__db')).personal.u1.history[k]?.exercises?.x1?.rpe==='8.5')]&&S.oneRM.sentadilla_barra===want2,'atleta: RPE 8,5 desde la lista queda guardado y mueve el RM ('+S.oneRM.sentadilla_barra+' / '+want2+')');
      { const C=(v,t)=>getIntensityColor(v,t||'RPE'), az='#3b7dd8', na='#f0a030', ro='#e05030';
        ok(C(4)===az&&C(6)===az&&C(6.5)===az&&C(7)===na&&C(8.5)===na&&C(9)===ro&&C(10)===ro&&C(0,'RIR')===ro&&C(2,'RIR')===na&&C(5,'RIR')===az,'RPE: 4-6 azul, 7-8 naranja, 9-10 rojo (y el RIR al revés)'); }
      renderMain(); await wait(300); const rp3=document.getElementById('exrow-x1')?.querySelector('select.rpe-sel'); ok(rp3&&rp3.value==='8.5','sesión: al volver a dibujar, la lista muestra el 8,5 elegido');
      // ── tarjeta de récord: solo cuando supera su carga máxima; no interrumpe la carga (pastilla) y sale al terminar ──
      // una sentadilla de la semana anterior, para tener con qué comparar (la de esta sesión no cuenta)
      const pk='w'+(getRoutineWeek()-1)+'-'+S.currentSession, keepPk=S.history[pk];
      S.history[pk]={...(keepPk||{}), date:todayLocal(), exercises:{...(keepPk?.exercises||{}), x1:{...(keepPk?.exercises?.x1||{}), load:100}}};
      { const m=loadSeriesMax(findExInAssignedRoutine('x1')).max; ok(m>0,'récord: hay cargas anteriores de la sentadilla para comparar ('+m+')');
        const put=v=>putKg('x1',v);
        const pill=()=>document.getElementById('rec-pill');
        put(m-10); await wait(1500); ok(!pill()&&!document.getElementById('record-card'),'récord: una carga menor a la máxima no marca récord');
        put(m+5); await wait(1500);
        ok(!document.getElementById('record-card'),'récord: no interrumpe la carga (la tarjeta no salta en el medio)');
        ok(/Récord · Sentadilla con barra/.test(pill()?.textContent||''),'récord: aparece la pastilla chica con el récord');
        put(m+7); await wait(1500); const r0=Object.values(S._recs||{})[0];
        ok(Object.keys(S._recs||{}).length===1&&r0?.kg===m+7&&r0?.prev===m,'récord: si corrige el peso, sigue siendo uno y se compara con las semanas anteriores ('+(r0&&r0.prev)+')');
        // otro ejercicio de fuerza que NO es de los 5 del RM: solo cuenta en la semana de récords que marca el profe
        { const x4=findExInAssignedRoutine('x4'), rel=toRoutineRelativeWeek(getRoutineWeek(),S.userData), fake={max:50,pts:[{w:1,kg:50},{w:2,kg:50},{w:3,kg:50},{w:4,kg:50}]};
          ok(checkLoadRecord(x4,fake,'60')===false,'récord: el remo con barra (no es de los 5) no da récord en una semana común');
          const keepPr=S.assignedRoutine.prWeeks; S.assignedRoutine.prWeeks=[rel];
          ok(checkLoadRecord(x4,fake,'60')===true,'récord: en la semana de récords ⭐ el remo con barra sí da récord');
          renderMain(); await wait(300); ok(/Semana de récords/.test(document.querySelector('#main .pr-chip')?.textContent||''),'récord: el atleta ve que es semana de récords');
          ok(/2 récords/.test(pill()?.textContent||''),'récord: la pastilla junta los récords de la sesión');
          checkLoadRecord(x4,fake,'40'); if(keepPr===undefined) delete S.assignedRoutine.prWeeks; else S.assignedRoutine.prWeeks=keepPr; renderMain(); await wait(300); }
        // al terminar la sesión (después de la encuesta, aunque la omita) salen las tarjetas
        openSessionFeedback(); await wait(200); document.querySelector('#session-feedback-modal button[onclick="closeSessionFeedback()"]').click();
        let rc=null; for(let i=0;i<40&&!(rc=document.getElementById('record-card'));i++) await wait(100);
        const im=rc?.querySelector('img.rc-img'); if(im&&!im.complete) await new Promise(r=>{ im.onload=r; setTimeout(r,2000); });
        ok(!!im&&/^blob:/.test(im.src)&&im.naturalWidth===1080&&im.naturalHeight===1920,'récord: al terminar la sesión → tarjeta de historia (1080×1920)');
        ok(!!rc&&[...rc.querySelectorAll('button')].some(b=>/^(Compartir|Descargar imagen)$/.test(b.textContent.trim())),'récord: tiene el botón para compartir');
        closeRecordCard(); ok(!document.getElementById('record-card')&&!pill(),'récord: se cierra y se va la pastilla');
        put(m+9); await wait(1500); put(m); await wait(1500); ok(!pill()&&!document.getElementById('record-card'),'récord: si lo baja a su máxima anterior, deja de ser récord');
        put(100); await wait(1500); closeRecordCard(); }
      if(keepPk===undefined) delete S.history[pk]; else S.history[pk]=keepPk; } }
  // ── el atleta también ve por qué está así su ACWR ──
  { switchView('dashboard'); await wait(600); const tap=document.querySelector('#main .ax-tap'); ok(!!tap,'inicio: el ACWR se puede tocar');
    if(tap){ tap.click(); await wait(300); const t=document.querySelector('#acwr-overlay')?.innerText||''; ok(/Tu carga, explicada/.test(t)&&/Carga por semana/i.test(t)&&!/undefined|NaN/.test(t),'atleta: ve la explicación de su ACWR'); closeAcwrExplain(); } }
  // ── ejercicio personalizado con otro de la biblioteca: el atleta ve ese nombre y su video ──
  { const lib2=S.library.find(l=>l.id!=='lsq'&&!/sentadilla/i.test(l.name)); S.videos[lib2.id]='https://youtu.be/abc123';
    if(!S.routineOverrides) S.routineOverrides={}; const rid=S.assignedRoutine.id;
    S.routineOverrides[rid]={...(S.routineOverrides[rid]||{}), 'Día 1':{x1:{fromWeek:1, name:lib2.name, libId:lib2.id, series:'4', reps:'6', rpe:'', note:''}}};
    switchView('session'); await wait(400); S.currentSession='Día 1'; S.rmCalcTabActive=false; renderMain(); await wait(500);
    const row=document.getElementById('exrow-x1'); const vb=row&&row.querySelector('[data-videokey]');
    ok(row&&row.textContent.includes(lib2.name),'atleta: ve el ejercicio que eligió el profe ('+lib2.name+')');
    ok(vb&&vb.getAttribute('data-videokey')===lib2.id&&vb.classList.contains('has-video'),'atleta: el video es el del ejercicio nuevo');
    const vt=row&&row.querySelector('.vt');
    const vh=exVideoThumbHtml(lib2.id,'x'); ok(vt&&(vt.getAttribute('onclick')||'').includes(lib2.id)&&/abc123\/mq1\.jpg/.test(vh)&&/mq2\.jpg/.test(vh)&&/mq3\.jpg/.test(vh),'atleta: miniatura con las 3 fotos del video, al lado del ejercicio');
    if(vt){ vt.click(); await wait(300); ok(document.getElementById('video-overlay')?.classList.contains('open')===true,'atleta: tocando la miniatura se abre el video'); try{ closeVideoModal(); }catch(e){} }
    // solo las 3 fotos oficiales: nada de leer la página de YouTube para sacar más cuadros
    { const keepF=window.fetch; let asked=false; window.fetch=async(u,o)=>{ if(String(u).includes('/api/yt-frames')) asked=true; return keepF(u,o); };
      renderMain(); await wait(800); window.fetch=keepF;
      ok(!asked&&!document.querySelector('.vt-sb')&&typeof window.ytFramesFor==='undefined','atleta: la miniatura usa solo las 3 fotos oficiales de YouTube'); }
    delete S.routineOverrides[rid]['Día 1']; renderMain(); }
  // ── un bloque que arranca en una semana futura no aparece todavía; al ir a esa semana, sí ──
  { switchView('session'); await wait(300); S.currentSession='Día 1'; S.rmCalcTabActive=false; resetRoutineWeekView(); await wait(300);
    const rw=toRoutineRelativeWeek(getRoutineWeek(),S.userData); const blk=S.assignedRoutine.sessions['Día 1'].find(b=>b.categories.some(c=>c.exercises.some(e=>e.id==='x1')));
    blk.fromWeek=rw+1; renderMain(); await wait(300);
    ok(!document.getElementById('exrow-x1'),'atleta: el bloque que empieza la semana que viene no aparece en esta');
    browseRoutineWeek(1); await wait(400); ok(!!document.getElementById('exrow-x1'),'atleta: en la semana siguiente sí aparece');
    resetRoutineWeekView(); delete blk.fromWeek; renderMain(); await wait(200); txtBad('semanas de bloques (atleta)'); }
  // ── el atleta de EQUIPO recorre las semanas de su rutina con las flechas (antes solo el individual) ──
  { ok(isTeamAthlete(),'semanas: esta prueba corre con un atleta de equipo');
    switchView('session'); await wait(300); S.currentSession='Día 1'; renderAll(); await wait(300);
    const wbr=()=>document.getElementById('week-browser'), btn=i=>wbr()?.querySelectorAll('button')[i], cur=S.currentWeek, rel=toRoutineRelativeWeek(cur,S.userData);
    ok(new RegExp('Semana '+rel+' de 4').test(wbr()?.innerText||''),'semanas: el de equipo ve las flechas y "Semana '+rel+' de 4" ('+(wbr()?.innerText||'no está')+')');
    if(wbr()){
      // reemplazo dentro del bloque: x1 hasta la semana 3 y otro ejercicio, en su lugar, desde la 4
      const cat=S.assignedRoutine.sessions['Día 1'].flatMap(b=>b.categories).find(c=>c.exercises.some(e=>e.id==='x1')), i=cat.exercises.findIndex(e=>e.id==='x1'), x1=cat.exercises[i];
      x1.untilWeek=3; cat.exercises.splice(i+1,0,{...JSON.parse(JSON.stringify(x1)),id:'x1b',name:'Prensa de prueba',libId:null,untilWeek:undefined,fromWeek:4});
      const h0=JSON.stringify(db().personal.u1.history);
      for(let k=0;k<8&&!btn(1).disabled;k++){ btn(1).click(); await wait(200);
        const r=toRoutineRelativeWeek(getRoutineWeek(),S.userData); ok(!!document.getElementById('exrow-x1')===(r<4)&&!!document.getElementById('exrow-x1b')===(r>=4),'semanas: en la '+r+' ve el ejercicio que corresponde'); }
      ok(/Semana 4 de 4/.test(wbr().innerText)&&btn(1).disabled,'semanas: llega hasta la última de la rutina y ahí frena ('+wbr().innerText+')'); txtBad('semana 4 (atleta de equipo)');
      for(let k=0;k<8&&!btn(0).disabled;k++){ btn(0).click(); await wait(200); }
      ok(/Semana 1 de 4/.test(wbr().innerText)&&btn(0).disabled,'semanas: para atrás llega hasta la 1');
      ok(S.currentWeek===cur&&JSON.stringify(db().personal.u1.history)===h0,'semanas: mirar otras semanas no mueve la real ni guarda nada');
      switchView('dashboard'); await wait(300); ok(getRoutineWeek()===cur&&new RegExp('Semana '+rel+' de 4').test(document.querySelector('.home-hero')?.innerText||''),'semanas: Inicio sigue en la semana real aunque haya quedado mirando otra');
      cat.exercises.splice(i+1,1); delete x1.untilWeek;
      // los días sueltos del equipo no cambian por semana: sin flechas
      const keep=S.assignedRoutine; S.assignedRoutine={...keep,id:null,fromTeam:true}; switchView('session'); await wait(300); ok(!wbr(),'semanas: sin rutina asignada (días del equipo) no hay flechas');
      S.assignedRoutine=keep; renderAll(); await wait(200); } }
  // ── rutina en pausa: la ve en pausa, la puede retomar con el botón, y si entrena se reanuda sola ──
  { const kH=JSON.stringify(S.history), kDb=localStorage.getItem('__db'), kP=S.userData.routinePauses, kS=S.currentSession, W0=S.currentWeek; const day=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-n); return toLocalDateStr(d); };
    const DP=()=>db().users.u1.routinePauses, setP=async(ps,hist)=>{ const D=db(); D.users.u1.routinePauses=ps; localStorage.setItem('__db',JSON.stringify(D)); S.userData.routinePauses=ps; S.history={_sessionLogs:S.history._sessionLogs||[],...hist}; refreshTodaysTrainingContext(); switchView('dashboard'); await wait(300); };
    await setP([{from:day(9)}],{}); const W=S.currentWeek, home=()=>document.getElementById('home-paused');
    ok(W===W0-1&&/Rutina en pausa/.test(home()?.innerText||'')&&!/Empezar sesión/.test(document.querySelector('.home-cards').innerText),'pausa (atleta): Inicio muestra "Rutina en pausa" y la semana congelada ('+W+')'); txtBad('inicio en pausa');
    switchView('session'); await wait(300); S.currentSession='Día 1'; renderAll(); await wait(300);
    ok(/En pausa desde el/.test(document.querySelector('.rt-paused')?.innerText||'')&&!!document.querySelector('.card.block'),'pausa (atleta): en Mi Rutina ve la pausa y puede mirar los ejercicios'); txtBad('mi rutina en pausa');
    ok(!DP()[0].to,'pausa (atleta): mirar la rutina no la saca');
    switchView('dashboard'); await wait(300); home().querySelector('button').click(); await wait(200);
    ok(new RegExp('semana '+toRoutineRelativeWeek(W,S.userData)).test(document.getElementById('confirm-modal-body').textContent)&&!DP()[0].to,'pausa (atleta): "Volver a entrenar" pide confirmación'); confirmModalConfirm(); await wait(600);
    ok(DP()[0].to===todayLocal()&&S.currentView==='session'&&S.currentWeek===W&&!document.querySelector('.rt-paused'),'pausa (atleta): al confirmar se reanuda en la misma semana');
    // el profe se olvidó de sacarla: el atleta entrena y se reanuda sola
    await setP([{from:day(9)}],{}); switchView('session'); await wait(300); S.currentSession='Día 1'; renderAll(); await wait(200);
    setField('x1','load','90'); await wait(900);
    ok(DP()[0].to===todayLocal()&&!document.querySelector('.rt-paused')&&S.currentSession==='Día 1'&&S.currentWeek===W&&db().personal.u1.history[sessionKey(W,'Día 1')]?.exercises?.x1?.load==='90','pausa (atleta): al cargar un ejercicio se reanuda sola, sin moverlo de sesión ni perder la carga');
    // corregir una sesión de antes de la pausa no la saca
    await setP([{from:day(9)}],{[sessionKey(W,'Día 1')]:{date:day(9),exercises:{x1:{load:'80',checked:true}}}}); switchView('session'); await wait(300); S.currentSession='Día 1'; renderAll(); await wait(200);
    setField('x1','load','82'); await wait(700); ok(!DP()[0].to,'pausa (atleta): corregir una sesión anterior a la pausa no la saca');
    finishSession(); await wait(900); ok(DP()[0].to===todayLocal(),'pausa (atleta): completar la sesión sí la saca'); closeSessionFeedback(); await wait(200);
    // entrenó sin señal hace 2 días: al volver a entrar, la pausa termina ese día
    await setP([{from:day(9)}],{[sessionKey(W,'Día 1')]:{date:day(2),done:true,exercises:{}}});
    ok(resumeIfTrained('u1',S.userData,S.history)===true,'pausa (atleta): detecta lo entrenado sin señal'); await wait(500); ok(DP()[0].to===day(2)&&!resumeIfTrained('u1',S.userData,S.history),'pausa (atleta): termina el día que entrenó, una sola vez');
    localStorage.setItem('__db',kDb); S.history=JSON.parse(kH); if(kP) S.userData.routinePauses=kP; else delete S.userData.routinePauses; refreshTodaysTrainingContext(); S.currentSession=kS; S._recs={}; updateRecordPill(); switchView('dashboard'); await wait(300);
    ok(S.currentWeek===W0,'pausa (atleta): sin pausa la semana es la de siempre'); }
  // ── inicio: sin wellness hoy, "Completar wellness" arriba de todo; racha de días seguidos ──
  { const td=todayLocal(), keep=S.wellness[td]; const dAgo=n=>{const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-n); return toLocalDateStr(d);};
    const full=JSON.parse(JSON.stringify(Object.values(S.wellness).find(w=>getWellnessScore(w).allFilled)||null));
    if(full){ for(let i=1;i<=3;i++) if(!getWellnessScore(S.wellness[dAgo(i)]).allFilled) S.wellness[dAgo(i)]=JSON.parse(JSON.stringify(full)); }
    delete S.wellness[td]; switchView('dashboard'); await wait(500);
    const first=document.querySelector('.home-cards')?.firstElementChild;
    ok(first&&first.classList.contains('home-wl')&&/Completar wellness/.test(first.innerText),'inicio: sin wellness hoy, "Completar wellness" es lo primero');
    ok(!full||(wellnessStreak(S.wellness)>=3&&/\d+ días/.test(document.querySelector('.home-streak')?.innerText||'')),'inicio: se ve la racha de días seguidos ('+wellnessStreak(S.wellness)+')');
    if(full){ S.wellness[td]=JSON.parse(JSON.stringify(full)); renderMain(); await wait(300);
      ok(!document.querySelector('.home-wl')&&/Wellness hecho/.test(document.querySelector('.home-cards')?.innerText||''),'inicio: hecho el wellness, queda la fila chica con el tilde'); }
    if(keep) S.wellness[td]=keep; else delete S.wellness[td]; renderMain(); txtBad&&txtBad('inicio con racha'); }
  // ── objetivos: el atleta elige hasta 4 de la lista, con meta; se guardan en SU documento ──
  { S.goals=[]; switchView('dashboard'); await wait(400);
    ok(/Elegí tus objetivos/.test(document.querySelector('.home-cards')?.innerText||''),'inicio: invita a elegir objetivos');
    openGoalsEditor('self'); await wait(200);
    ok(document.querySelectorAll('#goals-overlay .ge-opt').length===GOAL_TYPES.length&&/Otro$/.test([...document.querySelectorAll('#goals-overlay .ge-opt b')].pop()?.textContent||''),'objetivos: lista fija con "Otro" al final');
    S.oneRM=S.oneRM||{}; const keepRM=S.oneRM.sentadilla_barra; S.oneRM.sentadilla_barra=100;
    ['rm_sentadilla','frecuencia','lesion','dormir','movilidad'].forEach(id=>toggleGoal(id)); await wait(150);
    ok(S._goalsEdit.list.length===4,'objetivos: no deja elegir más de 4');
    setGoalField('rm_sentadilla','target','120'); setGoalField('frecuencia','target','4'); setGoalField('lesion','pct',50);
    await saveGoals(); await wait(500);
    const D=JSON.parse(localStorage.getItem('__db')); const gs=D.personal.u1?.goals||[];
    ok(gs.length===4&&gs.find(g=>g.type==='rm_sentadilla')?.target===120&&gs.find(g=>g.type==='lesion')?.pct===50,'objetivos: quedan guardados en personal/u1');
    S.oneRM.sentadilla_barra=110; renderMain(); await wait(300);
    const it=[...document.querySelectorAll('.gl-card .gl-it')].find(x=>/sentadilla/i.test(x.innerText));
    ok(it&&/110/.test(it.innerText)&&/120/.test(it.innerText)&&it.querySelector('.gl-bar i').style.width==='50%','objetivos: la sentadilla avanza sola con el RM (100 → 110 de 120 = 50%)');
    txtBad('inicio con objetivos');
    if(keepRM==null) delete S.oneRM.sentadilla_barra; else S.oneRM.sentadilla_barra=keepRM; }
  // ── composición corporal: se lee el informe, se confirma, y mueve los objetivos (números inventados) ──
  { const keep={goals:S.goals,body:S.bodyComp,weight:S.userData.weight,read:window.readPdfItems}, day=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return toLocalDateStr(d); }, dmy=s=>s.split('-').reverse().join('.')+'. 10:30';
    const report=(date,o={})=>{ const v={water:'45,0',prot:'12,2',min:'4,30',fat:'15,0',kg:'76,5',mus:'34,9',pct:'19,6',...o}; return [['[InBody270S]',48,5],[dmy(date),43.7,9.3],[v.water,43.6,16.1],['37,0~45,2',49.4,16],[v.prot,43.6,18.4],[v.min,43.6,20.8],[v.fat,43.6,23.2],[v.kg,43.6,25.5],[v.kg,33.6,35.6],[v.mus,30,38.6],[v.fat,35.6,41.6],['25,0',30.3,49.9],[v.pct,36.4,54.2],['28,0',30.3,52.9],[v.kg,15,88.6],[v.mus2||v.mus,15,92.1],[v.pct,15,95.7]]; };
    const m=parseInBody(report(day(-20)));
    ok(m&&m.date===day(-20)&&m.weight===76.5&&m.muscle===34.9&&m.fat===15,'informe: lee fecha, peso, músculo y grasa');
    ok(!parseInBody(report(day(-20),{water:'54,0'}))&&!parseInBody(report(day(-20),{mus2:'39,4'}))&&!parseInBody(report(day(-20)).slice(1)),'informe: si los números no cierran o es de otro modelo, no inventa');
    S.goals=[{type:'masa_muscular',start:null,startDate:day(-30),target:null,pct:50}]; S.bodyComp={}; switchView('dashboard'); await wait(300);
    const goal=t=>[...document.querySelectorAll('.gl-list:not(.bc-tiles) .gl-it')].find(x=>x.innerText.includes(t));
    ok(/50%/.test(goal('Ganar masa muscular')?.innerText||''),'objetivos: el "Ganar masa muscular" marcado a mano no se pierde');
    openGoalsEditor('self'); await wait(150); toggleGoal('masa_adiposa'); setGoalField('masa_muscular','target','36,9'); setGoalField('masa_adiposa','target','13'); S._goalsEdit.list.forEach(g=>g.startDate=day(-30)); await saveGoals(); await wait(300);
    ok(/Disminuir masa adiposa/.test(document.querySelector('.home-cards').innerText)&&document.getElementById('body-card'),'objetivos: "Disminuir masa adiposa" está en la lista y aparece la composición corporal');
    const up=async(items,fix)=>{ window.readPdfItems=async()=>{ if(!items) throw new Error('roto'); return items; }; bodyPdfChosen({files:[{}],value:''},'self'); await wait(350); if(fix) fix(); document.getElementById('ask-ok')?.click(); await wait(450); };
    const F=(i,v)=>{ document.getElementById('ask-f'+i).value=v; };
    let shown; await up(report(day(-20)),()=>{ shown=[0,1,2,3,4].map(i=>document.getElementById('ask-f'+i).value).join('|'); });
    ok(shown===[day(-20),'InBody','76,5','34,9','15'].join('|'),'informe: muestra los números para confirmar ('+shown+')');
    const P=()=>JSON.parse(localStorage.getItem('__db')).personal.u1.bodyComp||{};
    ok(P()[day(-20)+'-inbody']?.fat===15&&Object.keys(P()).length===1,'informe: queda guardado en personal/u1');
    await up(report(day(-1),{water:'46,0',fat:'14,0',mus:'35,9',pct:'18,3'}));
    ok(goal('Disminuir masa adiposa')?.querySelector('i').style.width==='50%'&&goal('Ganar masa muscular')?.querySelector('i').style.width==='50%','objetivos: avanzan solos con la medición nueva (15 → 14 de 13 y 34,9 → 35,9 de 36,9 = 50%)');
    await up(null,()=>{ F(0,day(0)); F(1,'Antropometría'); F(2,'76'); F(3,'36'); F(4,'20'); });
    ok(P()[day(0)+'-antro']?.fat===20&&goal('Disminuir masa adiposa')?.querySelector('i').style.width==='50%','objetivos: una medición con otro método no se mezcla con las del InBody');
    const W=()=>JSON.parse(localStorage.getItem('__db')).users.u1.weight; ok(W()===76&&S.userData.weight===76,'medición: actualiza el peso del perfil');
    await saveMyProfileField('weight','74'); await wait(200);
    editBodyMeasure('self',day(0)+'-antro'); await wait(250); F(4,'20,5'); document.getElementById('ask-ok').click(); await wait(450);
    ok(P()[day(0)+'-antro'].fat===20.5&&W()===74,'medición: corregir la grasa no pisa el peso cargado a mano');
    editBodyMeasure('self',day(-20)+'-inbody'); await wait(250); F(2,'79'); document.getElementById('ask-ok').click(); await wait(450);
    ok(P()[day(-20)+'-inbody'].weight===79&&W()===74,'medición: una que no es la última no cambia el peso del perfil');
    editBodyMeasure('self'); await wait(250); F(2,'76'); F(3,'50'); F(4,'40'); document.getElementById('ask-ok').click(); await wait(450);
    ok(document.getElementById('ask-overlay')&&Object.keys(P()).length===3,'medición: no guarda números imposibles'); document.getElementById('ask-cancel').click(); await wait(300);
    ok(document.querySelectorAll('#body-card .bc-row').length===3&&document.documentElement.scrollWidth<=innerWidth,'composición corporal: se ve el historial, sin scroll horizontal'); txtBad('inicio con composición corporal');
    deleteBodyMeasure('self',day(0)+'-antro'); confirmModalConfirm(); await wait(400); ok(Object.keys(P()).length===2&&S.bodyComp[day(-1)+'-inbody'],'medición: se borra solo la elegida');
    switchView('settings'); await wait(300); ok(document.getElementById('body-card'),'perfil del atleta: tiene la composición corporal');
    window.readPdfItems=keep.read; const D=JSON.parse(localStorage.getItem('__db')); delete D.personal.u1.bodyComp; D.users.u1.weight=S.userData.weight=keep.weight; D.personal.u1.goals=keep.goals||[]; localStorage.setItem('__db',JSON.stringify(D)); S.goals=keep.goals||[]; S.bodyComp=keep.body; }
  // ── revisión: con rutina propia y equipo, el Calendario muestra el equipo ──
  { switchView('calendar'); await wait(500);
    ok(!/no estás vinculado/.test(document.getElementById('main').innerText)&&/Handball/.test(document.querySelector('.page-subtitle')?.innerText||''),'calendario: el atleta con rutina propia ve el calendario de su equipo');
    // Primer uso (onboarding): "Atrás" no es rojo, botones parejos, Continuar bloqueado hasta elegir, resumen en filas
    { const keepOC=S.userData.onboardingComplete, keepD=JSON.parse(JSON.stringify(S.onboardingData||{})), keepStep=S.onboardingStep;
      S.userData.onboardingComplete=false; S.onboardingData={lastName:'Meier',firstName:'Matias',age:'16',height:'176',weight:'71'}; S.currentView='onboarding';
      S.onboardingStep=2; renderAll(); await wait(300);
      ok(!document.querySelector('#main .abtn-d')&&!!document.querySelector('#main .ob-back'),'primer uso: "Atrás" es un botón secundario, no rojo');
      const next=[...document.querySelectorAll('#main .ob-nav .wellness-submit')].pop(); ok(!!next&&next.disabled,'primer uso: Continuar bloqueado hasta poner el código de invitación');
      ok(!!document.getElementById('ob-code')&&!document.querySelector('#main .ob-choice')&&!document.querySelector('#main select'),'primer uso: se entra con el código del entrenador (sin lista de clubes ni tipo de atleta)');
      S.onboardingData.athleteType='individual'; S.onboardingStep=4; renderAll(); await wait(300);
      ok(document.querySelectorAll('#main .ob-sum > div').length===6&&/16 años/.test(document.querySelector('#main .ob-sum').innerText),'primer uso: resumen final en 6 filas');
      const b=document.querySelector('#main .ob-back'), f=document.getElementById('onboarding-finish-btn'); ok(b&&f&&Math.abs(b.getBoundingClientRect().height-f.getBoundingClientRect().height)<2,'primer uso: Atrás y Finalizar con la misma altura');
      txtBad('primer uso');
      S.userData.onboardingComplete=keepOC; S.onboardingData=keepD; S.onboardingStep=keepStep; switchView('dashboard'); await wait(300); }
    // Portada del profe arriba del inicio (sin portada cargada no aparece nada)
    { const keepB=S.branding; S.branding={}; switchView('dashboard'); await wait(400);
      ok(playBrandingSplash()===false&&!document.getElementById('br-splash'),'bienvenida: si el profe no configuró nada, no aparece nada');
      S.branding={name:'Gonzalo Ganora',role:'Preparador físico'}; ok(playBrandingSplash()===true,'bienvenida: con nombre del profe, aparece'); await wait(300);
      const sp=document.getElementById('br-splash'); ok(!!sp&&/Gonzalo Ganora/.test(sp.innerText)&&/Preparador físico/.test(sp.innerText)&&!sp.querySelector('img'),'bienvenida: muestra nombre y subtítulo (sin foto si no la subió)');
      await wait(2200); ok(!document.getElementById('br-splash'),'bienvenida: se va sola');
      showLoading(); hideLoadingWhenReady(()=>playBrandingSplash()); await wait(450);
      ok(document.getElementById('loading').style.display==='none'&&!!document.getElementById('br-splash'),'apertura: se va el logo de carga y entra la bienvenida');
      await wait(2200); ok(!document.getElementById('br-splash'),'apertura: después de la bienvenida queda el inicio');
      ok(!document.querySelector('#main .br-splash'),'inicio: la portada ya no ocupa lugar en el inicio');
      const keepP=S.userData.photoUrl; S.userData.photoUrl=null; renderMain(); await wait(200); ok(!document.querySelector('.home-hi .home-me'),'inicio: sin foto propia, no aparece nada al lado del saludo');
      S.userData.photoUrl='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='; renderMain(); await wait(200);
      ok(!!document.querySelector('.home-hi .home-hi-n img.home-me'),'inicio: su foto aparece a la derecha del "Hola"');
      ok(document.documentElement.scrollWidth<=innerWidth+1,'inicio con foto: sin scroll horizontal'); S.userData.photoUrl=keepP; S.branding=keepB; renderMain(); }
    // Logo nuevo (mancuerna con el gráfico que sube): encabezado e íconos de la app
    { ok(document.querySelector('#topbar .gm-word')?.textContent.trim()==='G-METRICS'&&!!document.querySelector('#topbar .app-logo svg.lm use[href="#gm-mark"]'),'logo: encabezado con el logo (sin recuadro) y "G-METRICS"');
      { const m=document.querySelector('#topbar .app-logo svg.lm'), r=m.getBoundingClientRect(), g=getComputedStyle(m).getPropertyValue('--lm-g').trim().toLowerCase();
        ok(r.width>=28&&r.height>=28&&g===(innerWidth<900||document.documentElement.dataset.theme==='dark'?'#fff':'#243b6b'),'logo: se ve y las G contrastan con el fondo de la barra ('+g+')'); }
      const man=await (await fetch('manifest.json')).json(); const mk=man.icons.find(i=>i.purpose==='maskable');
      const rs=await Promise.all(man.icons.map(i=>fetch(i.src)));
      ok(mk&&mk.src==='icons/icon-512-maskable.png'&&rs.every(r=>r.ok),'logo: los íconos de la app (incluido el adaptable de Android) existen'); }
    // Mis Tests sin ningún test: un solo mensaje, no 4 tarjetas "Sin datos"
    if(!Object.values(S.evalData||{}).some(a=>Array.isArray(a)&&a.length)){ switchView('evals'); await wait(600);
      ok(!!document.getElementById('eval-empty')&&!document.querySelector('.ev-tile'),'mis tests: sin datos muestra un solo mensaje'); }
    // Deslizar: pasa a la sección de al lado (y vuelve), también con un gesto real del dedo
    { switchView('dashboard'); await wait(400);
      swipeNav(1); await wait(500); ok(document.querySelector('#bottombar .bb-btn.active')?.id==='bb-session','deslizar: de Inicio pasa a Mi Rutina');
      swipeNav(-1); await wait(500); ok(document.querySelector('#bottombar .bb-btn.active')?.id==='bb-dashboard','deslizar: vuelve a Inicio');
      ok(swipeNav(-1)===false,'deslizar: en la primera sección no hace nada');
      if(innerWidth<900){ const m=document.getElementById('main'); const T=(x)=>new Touch({identifier:7,target:m,clientX:x,clientY:420});
        try{ m.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(300)],changedTouches:[T(300)]})); document.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(140)]})); }catch(e){ fails.push('deslizar: no se pudo simular el dedo: '+e.message); }
        await wait(500); ok(document.querySelector('#bottombar .bb-btn.active')?.id==='bb-session','deslizar con el dedo (celular): de Inicio a Mi Rutina');
        switchView('dashboard'); await wait(300); } }
    // Contraseña = DNI: al primer ingreso pide una propia y no deja seguir sin ella
    { S.userData.mustChangePassword=true; localStorage.removeItem('__lastPasswordSet');
      const p=requirePasswordChange(); await wait(300);
      const fill=(a,b)=>{ document.getElementById('ask-f0').value=a; document.getElementById('ask-f1').value=b; document.getElementById('ask-ok').click(); };
      ok(!!document.getElementById('ask-f1'),'contraseña: al entrar pide elegir una nueva');
      fill('corta','corta'); await wait(400); ok(!!document.getElementById('ask-f0')&&!localStorage.getItem('__lastPasswordSet'),'contraseña: corta no se acepta y vuelve a pedir');
      document.getElementById('ask-cancel').click(); await wait(400); ok(!!document.getElementById('ask-f0'),'contraseña: cancelar no la saltea');
      fill('Handball2026','Handball2027'); await wait(400); ok(!localStorage.getItem('__lastPasswordSet'),'contraseña: si no coinciden no se guarda');
      fill('Handball2026','Handball2026'); await p; await wait(300);
      const ls=JSON.parse(localStorage.getItem('__lastPasswordSet')||'null');
      ok(ls&&ls.uid==='u1'&&ls.pass==='Handball2026','contraseña: se guarda la nueva para este atleta');
      ok(!S.userData.mustChangePassword&&!(db().users?.u1||{}).mustChangePassword,'contraseña: ya no la vuelve a pedir (marca borrada en su usuario)'); localStorage.removeItem('gm-pw-ok-u1'); }
    // Notificaciones sin nada: mensaje del sistema (no el texto suelto de antes)
    switchView('notifications'); await wait(500);
    const hasN=document.querySelectorAll('#main .wellness-card').length>0;
    ok(hasN||!!document.getElementById('notif-empty'),'notificaciones: sin avisos muestra el estado vacío del sistema');
    // Esqueleto de carga: se dibuja con la forma de la pantalla y se anuncia como "Cargando"
    { const d=document.createElement('div'); d.innerHTML=skelHtml('dash'); ok(d.querySelectorAll('.sk-tile').length===4&&d.firstElementChild.getAttribute('aria-label')==='Cargando','esqueleto de carga: 4 contadores + lista, con aviso para lectores de pantalla'); }
    // Stats salió de la barra de abajo: se entra desde Inicio → "Ver estadísticas"
    ok(!document.getElementById('bb-stats')&&!/Stats/.test(document.getElementById('bottombar').innerText),'barra de abajo: ya no tiene Stats');
    switchView('dashboard'); await wait(500);
    const sl=document.getElementById('home-stats-link'); ok(!!sl,'inicio: hay acceso a estadísticas desde Control de carga');
    if(sl){ sl.click(); await wait(600); }
    ok(S.currentView==='stats','inicio: "Ver estadísticas" abre Estadísticas');
    ok(document.querySelector('#bottombar .bb-btn.active')?.id==='bb-dashboard','estadísticas: la barra marca Inicio como sección activa');
    const act=[...document.querySelectorAll('#main div')].find(d=>/Actividad — últimos 7 días/.test(d.textContent)&&d.children.length>=2);
    ok(!act||act.querySelectorAll('div[style*="var(--accent)"]').length>0||!(S.history?._sessionLogs||[]).length,'estadísticas: los días entrenados (prácticas y partidos) cuentan como activos');
    switchView('wellness'); await wait(400); ok(!/\d{4}-\d{2}-\d{2}/.test(document.querySelector('.page-header')?.innerText||''),'wellness: sin la fecha cruda AAAA-MM-DD arriba'); }
  // ── el atleta ve la carga por semana de lunes a domingo, sin selector ──
  { try{ localStorage.setItem('gm-load-week','roll'); }catch(e){} ok(loadWeekMode()==='cal','atleta: siempre lunes a domingo');
    openAcwrExplain('self'); await wait(300); const ov=document.getElementById('acwr-overlay');
    ok(!!ov&&!ov.querySelector('.lw-tg')&&/Esta semana/.test(ov.innerText),'atleta: sin el selector del profe'); closeAcwrExplain(); try{ localStorage.removeItem('gm-load-week'); }catch(e){} }
  R.fails=fails; R.errs=errs; R.view=innerWidth+'x'+innerHeight;
  window.__athlete=R;
})();
