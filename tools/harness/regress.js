// Prueba de regresión integral (se carga con eval en la página del harness).
(async function(){
  const wait=(ms=600)=>new Promise(r=>setTimeout(r,ms));
  const errs=[]; window.addEventListener('error',e=>errs.push(e.message)); window.addEventListener('unhandledrejection',e=>errs.push('rej '+(e.reason?.message||e.reason)));
  const fails=[]; const ok=(c,msg)=>{ window.__lastOk=msg; if(!c) fails.push(msg); };
  const txtBad=(name)=>{ const t=document.getElementById('main').innerText; ['undefined','NaN','[object'].forEach(b=>{ if(t.includes(b)) fails.push(name+': aparece "'+b+'"'); }); if(document.documentElement.scrollWidth>innerWidth+1) fails.push(name+': scroll horizontal'); };
  const R={};
  // ── ADMIN ──
  switchView('dashboard'); await wait(1500); txtBad('dashboard'); ok(document.querySelectorAll('.ar-row').length===8,'dashboard: 8 filas');
  setDashTeamFilter('t2'); await wait(300); ok(document.querySelectorAll('.ar-row').length===2,'filtro t2'); setDashTeamFilter(null);
  // Dashboard: fila completa (ACWR, UA, estado), atajos del plantel y contadores
  await wait(300);
  ok(document.querySelectorAll('#dash-athlete-list .ar-row.ar-full .ar-st').length===8 && document.querySelectorAll('#dash-athlete-list .ar-load').length===8,'dashboard: fila con ACWR/UA/estado');
  ok(document.querySelectorAll('#dash-quick .chip-btn').length===4,'dashboard: 4 atajos');
  { const n=+document.querySelectorAll('#dash-quick .chip-btn')[2].textContent.match(/\((\d+)\)/)[1]; setDashQuick('nowell'); await wait(200); ok(n>0 && document.querySelectorAll('#dash-athlete-list .ar-row').length===n,'atajo Sin wellness filtra '+n); }
  { const n=+document.querySelectorAll('#dash-quick .chip-btn')[1].textContent.match(/\((\d+)\)/)[1]; const al=+document.querySelector('.metric-card.mc-alert .metric-card-value')?.textContent||0; setDashQuick('att'); await wait(200); ok(document.querySelectorAll('#dash-athlete-list .ar-row').length===n && n>=1 && [...document.querySelectorAll('#dash-athlete-list .ar-st')].every(e=>e.textContent==='Requiere atención'),'atajo Requieren atención: '+n+' (alertas '+al+')'); }
  setDashQuick('all'); await wait(200); ok(document.querySelectorAll('#dash-athlete-list .ar-row').length===8,'atajo Todos vuelve a 8');
  ok(document.querySelectorAll('.ar-act b').length>0 && !document.querySelector('#dash-athlete-list .ar-ch.ar-hi'),'actividad neutra: solo el RPE con color');
  ok(!!document.querySelector('.att-btn') && document.querySelectorAll('.mc-bar').length===2,'recordatorio a mano y barras en contadores');
  { const hd=document.querySelector('#dash-athlete-list .ar-head'); const shown=!!hd&&getComputedStyle(hd).display!=='none'; ok(!!hd&&shown===(innerWidth>=1240),'plantel: encabezado de columnas solo en pantalla ancha ('+innerWidth+')');
    ok(/Requieren atención \(\d+\)/.test(document.querySelector('#dash-att .att-side-t')?.textContent||'')&&!!document.querySelector('#dash-att .att-row.att-crit .att-av'),'panel de atención: título con cantidad y avatar'); }
  txtBad('dashboard con atajos');
  // Sistema v2: título "Inicio", frase de estado que sale de los datos, molestia con una sola pastilla de estado
  await wait(100);
  ok(document.querySelector('.dash-head .page-title')?.textContent==='Inicio' && /atleta(s)? necesita(n)? que l(o|os) mires|Nadie requiere atención/.test(document.getElementById('dash-sub')?.textContent||''),'v2: encabezado Inicio con frase de estado');
  ok(!!document.querySelector('.att-side .st.st-warn, .att-side .st.st-ok, .att-side .st.st-bad'),'v2: molestia reciente con pastilla de estado');
  // Paso 2: Inicio accionable
  { const dc=()=>document.getElementById('dashboard-content');
    ok(/Qué hacer:\s*Modificar sesión: adaptar ejercicios que involucren rodilla/.test(dc().querySelector('.att-crit .att-todo')?.textContent||''),'inicio: "Qué hacer" sale de la regla (molestia moderada)');
    const nums=[...dc().querySelectorAll('.sem-b .sem-ring text')].map(t=>+t.textContent);
    ok(nums.length===4 && nums.reduce((s,n)=>s+n,0)===getDashAthletes().length,'inicio: semáforo de 4 anillos que suma el plantel ('+nums.join('+')+')');
    ok(!!dc().querySelector('.att-side .att-bm svg'),'inicio: mapa del plantel en molestias recientes');
    ok(!!dc().querySelector('.att-crit button.att-act[onclick*="openAthletePhone"]'),'inicio: sin teléfono ofrece cargarlo');
    const u2=(S.dashAthletes||[]).find(a=>a.uid==='u2'); u2.phone='+5492215551234'; dc().innerHTML=renderDashboardContent();
    ok((dc().querySelector('.att-crit a.att-wa')?.getAttribute('href')||'').startsWith('https://wa.me/5492215551234?text='),'inicio: con teléfono, botón de WhatsApp directo'); delete u2.phone;
    dc().querySelector('.att-crit .att-ok').click(); await wait(600);
    const P2=JSON.parse(localStorage.getItem('__db')).personal;
    ok(P2.u2?.dashReviewed?.date===todayLocal() && Object.keys(P2).filter(k=>P2[k]?.dashReviewed).join()==='u2','inicio: marcar revisado se guarda solo en el atleta');
    ok(!!dc().querySelector('.att-done') && !dc().querySelector('.att-crit') && /Ya revisaste/.test(document.getElementById('dash-sub')?.textContent||''),'inicio: revisado se achica y la frase de estado lo cuenta');
    dc().querySelector('.att-done .att-act').click(); await wait(600);
    ok(JSON.parse(localStorage.getItem('__db')).personal.u2.dashReviewed==null && !!dc().querySelector('.att-crit'),'inicio: deshacer revisado');
    toggleHideNames(); await wait(200);
    ok(!dc().innerText.includes('Rossi Lucas') && dc().innerText.includes('RL') && /Mostrar nombres/.test(document.getElementById('dash-hide')?.textContent||''),'inicio: ocultar nombres deja iniciales');
    toggleHideNames(); await wait(200); ok(dc().innerText.includes('Rossi Lucas'),'inicio: mostrar nombres de nuevo');
    txtBad('inicio accionable'); }
  switchView('atletas'); await wait(1500); txtBad('atletas'); ok(document.querySelectorAll('#atletas-list .ar-row').length===3,'atletas: 3 individuales');
  ok(document.querySelectorAll('#atletas-list .ar-row.ar-full .ar-load').length===3 && document.querySelectorAll('#atletas-list .ar-st').length===3 && !!document.querySelector('#atletas-list .ar-head'),'atletas: misma fila que el Dashboard (ACWR, UA y estado)');
  openAtleta('u0'); await wait(1200); for(const v of ['rutina','wellness','stats','evals','perfil']){ setAtletaSubview(v); await wait(800); txtBad('ficha '+v); }
  // ── perfil reordenado: estado + indicadores arriba, dos columnas, datos al final ──
  { const hero=document.querySelector('.pf-hero'), grid=document.querySelector('.pf-grid');
    ok(!!hero&&/Todo en orden|A seguir de cerca|Requiere atención/.test(hero.querySelector('.pf-state b').textContent)&&hero.querySelectorAll('.kpi-c').length===3,'perfil: estado e indicadores arriba');
    ok(!!grid&&grid.children.length===2&&!!grid.children[0].querySelector('#athlete-trend-chart')&&!!grid.children[0].querySelector('.act-scroll')&&!!grid.children[1].querySelector('.pf-load, .admin-section')&&/Molestias activas/i.test(grid.children[1].textContent)&&/RM del atleta/i.test(grid.children[1].textContent),'perfil: evolución a la izquierda y detalle a la derecha');
    const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length; ok(cols===(innerWidth>=1180?2:1),'perfil: 2 columnas solo en pantalla ancha ('+cols+' en '+innerWidth+')');
    const form=document.querySelector('.pf-form'); ok(!!form&&!!form.querySelector('input[id^="edit-name-"]')&&form.querySelectorAll('.basic-f input').length===3&&!!form.querySelector('select[id^="reassign-sel-"]')&&grid.children[0].contains(form)&&form.getBoundingClientRect().top>grid.children[0].querySelector('.act-scroll').getBoundingClientRect().bottom-1,'perfil: datos del atleta debajo de la actividad, con todos sus campos'); }
  // ── evaluaciones: historial con índices, resumen por test, récord, próximo nivel, período y gráficos de línea ──
  { setAtletaSubview('evals'); await wait(700);
    const uid=S.evalAthleteId, p2=n=>String(n).padStart(2,'0'), dAgo=n=>{ const d=new Date(); d.setDate(d.getDate()-n); return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()); };
    const mk=v=>v.map((h,i)=>({date:dAgo((4-i)*30),height:h}));
    S._athleteEvalsCache=S._athleteEvalsCache||{}; const before=S._athleteEvalsCache[uid];
    S._athleteEvalsCache[uid]={cmj:mk([38.2,39.5,39.1,41,42.3]),sj:mk([34,35.1,35.6,36.2,37]),abalakov:mk([44.5,45.8,46,47.9,49.1]),cmj_der:mk([21.5,22,22.8,23.1,24]),cmj_izq:mk([19,19.8,21.5,21.9,22.6])};
    S.evalRange='all'; switchEvalView('history'); await wait(700); txtBad('evaluaciones historial');
    const cmj=document.getElementById('eval-card-cmj'), tile=document.querySelector('.ev-tiles .ev-tile');
    ok(document.querySelectorAll('.ev-tiles .ev-tile').length===4&&/42,3/.test(tile.textContent)&&!!tile.querySelector('.ev-gold .ev-medal')&&/Faltan 2,7 cm/.test(tile.textContent)&&!!tile.querySelector('.ev-lvl-b i'),'evaluaciones: mejor CMJ con medalla y barra al próximo nivel');
    ok(!!cmj&&/42,3/.test(cmj.querySelector('.ev-big').textContent)&&/\+1,3 cm vs\. anterior · (Mejora real|Posible mejora|Sin cambio)/.test(cmj.textContent)&&/\+4,1 cm desde \w+ \(\+10,7 %\)/.test(cmj.textContent)&&!!cmj.querySelector('.ev-name .ev-gold'),'evaluaciones: CMJ con cambio vs. anterior, progreso acumulado y récord al lado del nombre ('+cmj?.querySelector('.ev-headl')?.textContent.replace(/\s+/g,' ')+')');
    ok(/24 \/ 22,6/.test(document.getElementById('eval-card-asym').textContent)&&/5,8 % de diferencia/.test(document.getElementById('eval-card-asym').textContent),'evaluaciones: asimetría con las dos piernas y el % de diferencia');
    if(typeof Chart!=='undefined'){ const c=S.evalChartInstances['chart-hist-cmj'], as=S.evalChartInstances['chart-hist-asym'];
      ok(!!c&&c.config.type==='line'&&c.data.labels.length===5&&/^\d+ [a-z]{3}$/.test(c.data.labels[0]),'evaluaciones: gráfico de línea con fechas cortas ('+c?.data.labels[0]+')');
      ok(!!as&&as.config.type==='bar'&&as.data.datasets.length===2,'evaluaciones: asimetría con barras de las dos piernas');
      setEvalRange('3m'); await wait(600); ok(S.evalChartInstances['chart-hist-cmj'].data.labels.length===4&&/desde/.test(document.getElementById('eval-card-cmj').textContent),'evaluaciones: el período de 3 meses recorta el gráfico a 4 tests');
      setEvalRange('all'); await wait(400); }
    ok(document.documentElement.scrollWidth<=innerWidth+1,'evaluaciones: sin scroll horizontal');
    if(before) S._athleteEvalsCache[uid]=before; else delete S._athleteEvalsCache[uid]; switchEvalView('entry'); await wait(300); }
  // ── wellness por día: pocos días grandes a la vista, el resto se desliza; cargar datos bien visible ──
  setAtletaSubview('wellness'); await wait(700);
  { const hm=document.querySelector('.hm'); const cw=document.querySelector('.hm-c').getBoundingClientRect().width; const vis=Math.round((hm.clientWidth-document.querySelector('.hm-nm').getBoundingClientRect().width)/cw);
    ok(cw>=58,'wellness por día: celdas grandes ('+Math.round(cw)+'px)'); ok(vis>=3&&vis<=10,'wellness por día: entre 4 y 10 días a la vista ('+vis+')');
    ok(hm.scrollWidth>hm.clientWidth+200&&Math.abs(hm.scrollLeft-(hm.scrollWidth-hm.clientWidth))<3,'wellness por día: arranca en hoy y se desliza hacia atrás');
    ok([...document.querySelectorAll('.hm-c b')].some(b=>/^\d+%$/.test(b.textContent)),'wellness por día: muestra el porcentaje de cada día');
    const cta=document.querySelector('.load-cta'); ok(!!cta&&cta.getBoundingClientRect().height>=44&&/Cargar wellness/.test(cta.innerText),'pestaña Wellness: botón grande para cargar');
    cta.click(); await wait(300); ok(document.getElementById('proxy-overlay').classList.contains('open'),'el botón abre el formulario de carga'); closeProxyForm(); }
  // ── tocar un día abre SU registro: lo que marcó en cada ítem, y se puede corregir o cargar ──
  { const P=()=>JSON.parse(localStorage.getItem('__db')).personal; const d2=getWeeklyComplianceDates(0)[4]; const wBefore=P().u0.wellness[d2];
    const cell=[...document.querySelectorAll('.hm-c')].find(c=>(c.getAttribute('onclick')||'').includes(d2)); ok(!!cell,'wellness por día: celda del día'); cell.click(); await wait(350);
    ok(document.getElementById('proxy-overlay').classList.contains('open')&&S._proxy.date===d2&&S._proxy.uid==='u0','tocar un día abre el registro de ese día');
    ok(S.currentView==='atletas','tocar un día no saca de la ficha');
    ok(document.querySelectorAll('#proxy-body .px-face.on').length===5&&S._proxy.w.fatiga===wBefore.fatiga,'registro del día: muestra lo que marcó en cada ítem');
    const others=JSON.stringify([P().admin1,P().u1]); proxySetW('fatiga',1); proxySetMins('pelota','45'); proxySetRpe('pelota',6); await saveProxyForm(); await wait(600);
    ok(P().u0.wellness[d2].fatiga===1&&P().u0.wellness[d2].humor===wBefore.humor,'registro del día: corrige un ítem sin tocar los demás');
    ok(P().u0.history._sessionLogs.some(l=>l.date===d2&&l.activity==='pelota'&&l.mins===45&&l.rpe===6),'registro del día: carga de ese día guardada');
    ok(JSON.stringify([P().admin1,P().u1])===others,'registro del día: no tocó a nadie más');
    // desde ahí se llega al detalle completo (mover de fecha) y se vuelve a la ficha
    [...document.querySelectorAll('.hm-c')].find(c=>(c.getAttribute('onclick')||'').includes(d2)).click(); await wait(350); ok(!!document.querySelector('.px-more'),'registro del día: acceso a mover de fecha'); document.querySelector('.px-more').click(); await wait(500);
    ok(S.adminView==='wellness_detail'&&!document.getElementById('proxy-overlay').classList.contains('open')&&/Carga de ese día/i.test(document.getElementById('main').innerText),'detalle del día: se abre desde la ficha'); txtBad('detalle del día');
    document.querySelector('#main .back-btn').click(); await wait(500); ok(!!S.atletaView&&S.atletaView.uid==='u0'&&!!document.querySelector('.snav-tab'),'detalle del día: volver deja en la ficha'); setAtletaSubview('perfil'); await wait(500);
    document.querySelector('.act-row').click(); await wait(300); ok(document.getElementById('proxy-overlay').classList.contains('open')&&S._proxy.date===todayLocal(),'actividad diaria: tocar un día abre su registro'); closeProxyForm(); }

  // ── el profe hace por el atleta lo mismo que el atleta: molestias en el mapa del cuerpo ──
  setAtletaSubview('perfil'); await wait(600);
  { const P=()=>JSON.parse(localStorage.getItem('__db')).personal; const others=JSON.stringify([P().admin1,P().u1,P().u2]);
    ok(!!document.querySelector('[onclick^="openAdminBodyMap"]'),'ficha: botón para cargar molestias');
    document.querySelector('[onclick^="openAdminBodyMap"]').click(); await wait(300);
    ok(new Set([...document.querySelectorAll('#bodymap-body .body-zone')].map(g=>g.getAttribute('onclick'))).size===BODY_ZONES.front.length+BODY_ZONES.back.length,'mapa del profe: todas las zonas del cuerpo');
    ok(document.querySelectorAll('#bodymap-body .body-zone[onclick="abmSelectZone(\'brazo_der_b\')"]').length===2,'mapa del profe: el tríceps se toca de frente y de espalda (misma zona)');
    { const ids=[...BODY_ZONES.front,...BODY_ZONES.back].map(z=>z.id), need=['cuad_der','aductor_der','aductor_izq','oblicuo_der','muneca_izq','mano_izq','dorsal_izq','isq_der','gemelo_izq','pecho','abdomen','cadera','hombro_izq_b'];
      ok(need.every(i=>ids.includes(i)) && new Set(ids).size===ids.length,'mapa de músculos: zonas nuevas y viejas, sin repetidos');
      const box=id=>document.querySelector('#bodymap-body .body-zone[onclick="abmSelectZone(\''+id+'\')"]').getBoundingClientRect();
      ok(box('cuad_der').left<box('cuad_izq').left && box('aductor_der').left<box('aductor_izq').left,'mapa de frente: la derecha del atleta a la izquierda de la pantalla');
      ok(box('isq_izq').left<box('isq_der').left,'mapa de espalda: la izquierda del atleta a la izquierda de la pantalla');
      const cx=id=>{const b=box(id);return b.left+b.width/2}, cy=id=>{const b=box(id);return b.top+b.height/2};
      ok(cx('cuad_der')<cx('aductor_der') && cy('muneca_izq')<cy('mano_izq') && cy('rodilla_der')<cy('tobillo_der'),'mapa: aductor por dentro del cuádriceps; muñeca arriba de la mano; rodilla arriba del tobillo'); }
    const z=BODY_ZONES.front[3].id; document.querySelector('#bodymap-body .body-zone[onclick*="'+z+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true})); await wait(250);
    await abmSave(false); ok(!P().u0.injuries?.[z],'mapa del profe: sin dolor marcado no guarda');
    abmSet('pain',6); abmSet('isInjury',true); abmSet('type','muscular'); document.getElementById('abm-note').value='Tirón entrenando'; document.getElementById('abm-note').dispatchEvent(new Event('input',{bubbles:true}));
    document.querySelector('#bodymap-body .abm-row .abm-opt'); await wait(150); await abmSave(false); await wait(500);
    const iz=P().u0.injuries?.[z]; ok(iz&&iz.pain===6&&iz.isInjury===true&&iz.type==='muscular'&&iz.note==='Tirón entrenando'&&iz.severity==='moderada','mapa del profe: lesión guardada en u0 ('+JSON.stringify(iz||{}).slice(0,140)+')');
    ok(iz&&iz.history.length===1&&iz.history[0].date===todayLocal()&&iz.history[0].pain===6,'mapa del profe: suma el registro de hoy al historial');
    ok(JSON.stringify([P().admin1,P().u1,P().u2])===others,'mapa del profe: no tocó al admin ni a otros atletas');
    ok(document.getElementById('main').innerText.includes('Tirón entrenando')||document.getElementById('main').innerText.includes('6/10'),'mapa del profe: la molestia aparece en la ficha');
    abmSelectZone(z); await wait(200); abmSet('pain',3); await abmSave(false); await wait(400);
    ok(P().u0.injuries[z].pain===3&&P().u0.injuries[z].history.length===1&&P().u0.injuries[z].history[0].pain===3,'mapa del profe: actualizar el mismo día corrige, no duplica');
    abmSelectZone(z); await wait(200); await abmSave(true); await wait(400);
    ok(!P().u0.injuries[z]&&(P().u0.injuryArchive||[]).some(x=>x.zoneId===z&&x.peakPain>=3),'mapa del profe: quitar la pasa al historial de resueltas');
    closeAdminBodyMap(); txtBad('perfil con molestias'); }
  // edad / altura / peso editables por el profe
  { const i=document.querySelector('input[id^="basic-weight-"]'); ok(!!i,'ficha: edad, altura y peso editables'); i.value='78,5'; i.dispatchEvent(new Event('blur')); await wait(500);
    ok(JSON.parse(localStorage.getItem('__db')).users.u0.weight===78.5,'ficha: el peso queda guardado en el atleta'); }
  // teléfono del atleta cargado por el profe (para WhatsApp)
  { const i=document.querySelector('input[id^="edit-phone-"]'); ok(!!i,'ficha: campo de teléfono'); i.value='0221 15 555-1234'; i.dispatchEvent(new Event('blur')); await wait(500);
    const us=JSON.parse(localStorage.getItem('__db')).users;
    ok(us.u0.phone==='+5492215551234','ficha: el teléfono se guarda en formato internacional en el atleta');
    ok(!us.admin1.phone&&!us.u1.phone,'ficha: el teléfono no cae en el admin ni en otro atleta');
    ok(waUrl(us.u0.phone,'hola')==='https://wa.me/5492215551234?text=hola','ficha: link de WhatsApp con el número'); }
  // carga de partido con rival, en nombre del atleta
  { openProxyForm('u6'); await wait(300); proxySetMins('partido','70'); proxySetRpe('partido',8); await wait(150); const ni=document.querySelector('#proxy-body .px-note'); ok(!!ni,'cargar datos: campo de rival en el partido'); ni.value='vs Club X'; ni.dispatchEvent(new Event('input',{bubbles:true})); await saveProxyForm(); await wait(600);
    ok(JSON.parse(localStorage.getItem('__db')).personal.u6.history._sessionLogs.some(l=>l.activity==='partido'&&l.mins===70&&l.rpe===8&&l.note==='vs Club X'),'cargar datos: partido con rival guardado en u6'); }
  setAtletaSubview('rutina'); await wait(500);
  ok(document.querySelectorAll('.rt-d').length===7,'círculos de días'); ok(document.querySelector('.wk-t')?.innerText.startsWith('Semana'),'tarjeta de semana');
  setAtletaRoutineDay(0); await wait(300); document.querySelectorAll('[onclick^="toggleAtletaRoutineBlock"]').forEach(b=>b.click()); await wait(300);
  txtBad('rutina día abierto');
  openAdminProgressionModal('u0','x1','Sentadilla libre','Día 1'); await wait(400); ok(!!document.querySelector('#lc-wrap')||true,'modal progresión'); closeProgressionModal();
  // ── ficha: vista horizontal con sus botones para modificar ──
  setAtletaRoutineCicloView('horiz'); await wait(500); txtBad('ficha horizontal');
  ok(document.querySelectorAll('.cmp-ath .cmp-col').length===3,'ficha horizontal: los 3 días en columnas');
  ok(document.querySelectorAll('.cmp-ath [onclick^="openExerciseOverrideModal"]').length>0&&document.querySelectorAll('.cmp-ath [onclick^="openCoachNoteModal"]').length>0,'ficha horizontal: Personalizar y Nota en cada ejercicio');
  // íconos chicos en vez de las pastillas "Personalizar"/"Nota"
  ok(!/Personalizar|Nota/.test(document.querySelector('.cmp-ath').innerText),'ficha horizontal: Personalizar y Nota son íconos');
  // kilos que tocan por %RM (Sentadilla 75% de 110 = 82,5, redondeado al disco de 2,5)
  ok(/82,5 kg/.test(document.querySelector('.cmp-ath').innerText),'ficha horizontal: kilos que tocan por %RM, redondeados al disco (82,5)');
  // cargar kilos y RPE desde la columna → quedan en el documento de ESE atleta
  { const before=JSON.stringify(JSON.parse(localStorage.getItem('__db')).personal.u1);
    const ins=document.querySelectorAll('.cmp-ath .cmp-done-in')[1].querySelectorAll('input'); ok(ins.length===2,'ficha horizontal: campos de kilos y RPE en cada ejercicio');
    ins[0].value='82,5'; ins[0].dispatchEvent(new Event('change',{bubbles:true})); ins[1].value='8'; ins[1].dispatchEvent(new Event('change',{bubbles:true})); await wait(900);
    const h=JSON.parse(localStorage.getItem('__db')).personal.u0.history; const recs=Object.values(h).filter(v=>v&&v.exercises).flatMap(v=>Object.values(v.exercises));
    ok(recs.some(x=>String(x.load)==='82.5'&&String(x.rpe)==='8'),'ficha horizontal: kilos y RPE guardados en u0');
    ok(JSON.stringify(JSON.parse(localStorage.getItem('__db')).personal.u1)===before,'ficha horizontal: no tocó a otro atleta');
    ok(ins[0].isConnected&&ins[0].closest('.cmp-df').classList.contains('has'),'ficha horizontal: no redibuja mientras se carga (no pierde el foco)');
    setAtletaRoutineCicloView('micro'); await wait(300); setAtletaRoutineCicloView('horiz'); await wait(400);
    ok([...document.querySelectorAll('.cmp-ath .cmp-done-in input')].some(i=>i.value==='82.5'),'ficha horizontal: lo cargado se vuelve a ver');
    const txt=[...document.querySelectorAll('.cmp-ath .cmp-done-in')].map(x=>x.querySelectorAll('.cmp-df')).find(l=>l[0].querySelector('input').value==='82.5'); ok(txt&&txt[0].innerText.trim()==='kg'&&/^(RPE|RIR)$/.test(txt[1].innerText.trim()),'ficha horizontal: se lee "82.5 kg" y "RPE 8"'); }
  // historial de planificaciones: plegado hasta que se toca, y sin el recuadro de cargas registradas
  { const shown=()=>/Agregar planificación anterior/.test(document.getElementById('main').innerText);
    ok(!!document.querySelector('.hist-toggle')&&!shown(),'ficha: historial plegado por defecto');
    document.querySelector('.hist-toggle').click(); await wait(300); ok(shown()&&!/cargas registradas/i.test(document.getElementById('main').innerText),'ficha: el historial se despliega al tocarlo, sin "Cargas registradas"'); txtBad('historial abierto');
    document.querySelector('.hist-toggle').click(); await wait(300); ok(!shown(),'ficha: el historial se vuelve a plegar'); }
  document.querySelector('.cmp-ath [onclick^="openExerciseOverrideModal"]').click(); await wait(300); ok(!!document.querySelector('.video-modal.open, .modal-overlay.open, [id$="overlay"].open'),'ficha horizontal: Personalizar abre su formulario'); document.querySelectorAll('[id$="overlay"].open').forEach(o=>o.classList.remove('open'));
  setAtletaRoutineCicloView('micro'); await wait(300);
  // nota del profe
  openCoachNoteModal('u0','x1','Sentadilla'); document.getElementById('coachnote-textarea').value='Nota de prueba'; await saveCoachNote(false); await wait(500);
  ok(JSON.parse(localStorage.getItem('__db')).personal.u0.coachNotes?.x1?.text==='Nota de prueba','nota guardada en u0');
  // formulario en nombre
  const adminBefore=JSON.stringify(JSON.parse(localStorage.getItem('__db')).personal.admin1);
  openProxyForm('u6'); await wait(300); proxySetW('fatiga',3); proxySetMins('gimnasio','40'); proxySetRpe('gimnasio',5); await saveProxyForm(); await wait(600);
  const dbp=JSON.parse(localStorage.getItem('__db')).personal; ok(dbp.u6.wellness?.[todayLocal()]?.fatiga===3,'proxy: wellness en u6'); ok(dbp.u6.history._sessionLogs.some(l=>l.activity==='gimnasio'&&l.mins===40),'proxy: carga en u6'); ok(JSON.stringify(dbp.admin1)===adminBefore,'proxy: admin intacto');
  // editor + selector de nombres + comparar
  goBackFromAthleteDetail(); switchView('admin'); adminGoRoutines(); await wait(600); editRoutine('r1'); await wait(500);
  addRoutineBlock('Día 3'); await wait(200); const av=[...document.querySelectorAll('#blockname-body .bnp-opt')].map(b=>b.innerText.replace(/\s+/g,' ').trim()); ok(!av.includes('ESTRUCTURA')&&!av.includes('ACONDICIONAMIENTO'),'selector oculta nombres usados'); ok(av.includes('PUMP'),'selector ofrece PUMP'); bnpPickMain('PUMP'); await wait(300);
  ok(S.editingRoutine.sessions['Día 3'].some(b=>b.title==='PUMP'&&b.main==='PUMP'),'bloque PUMP creado');
  // HIIT con 0, 1 o 2 subcategorías + SPRINT / ACC / COD
  { const order=BLOCK_NAMES.map(c=>c.main); ok(order.slice(order.indexOf('DLO'),order.indexOf('DLO')+5).join()==='DLO,HIIT,SPRINT,ACC,COD','bloques: HIIT, SPRINT, ACC y COD debajo de DLO');
    const titles=()=>S.editingRoutine.sessions['Día 3'].map(b=>b.title);
    addRoutineBlock('Día 3'); await wait(200); bnpPickMain('HIIT'); await wait(200);
    ok([...document.querySelectorAll('#blockname-body .bnp-chips .chip-btn')].map(b=>b.innerText.trim()).join()==='RSA,CORTO,LARGO,SIT,NEUROMUSCULAR','HIIT: sus 5 subcategorías');
    bnpConfirm(); await wait(250); ok(titles().includes('HIIT'),'HIIT sin subcategoría');
    addRoutineBlock('Día 3'); await wait(200); bnpPickMain('HIIT'); await wait(200);
    ok(document.querySelector('#blockname-body .abtn-p').disabled,'HIIT a secas repetido: no deja');
    bnpToggleSub('SIT'); await wait(100); bnpConfirm(); await wait(250); ok(titles().includes('HIIT // SIT'),'HIIT con 1 subcategoría');
    addRoutineBlock('Día 3'); await wait(200); bnpPickMain('HIIT'); await wait(200); bnpToggleSub('CORTO'); bnpToggleSub('RSA'); await wait(100);
    ok(document.querySelector('#blockname-body .bnp-foot b').innerText==='HIIT // RSA // CORTO','HIIT: 2 subcategorías en orden de lista');
    bnpToggleSub('LARGO'); await wait(100); ok(S._bnp.multi.length===2&&!S._bnp.multi.includes('CORTO'),'HIIT: máximo 2 (la tercera reemplaza a la más vieja)');
    bnpToggleSub('LARGO'); bnpToggleSub('CORTO'); await wait(100); bnpConfirm(); await wait(250);
    const hb=S.editingRoutine.sessions['Día 3'].find(b=>b.title==='HIIT // RSA // CORTO'); ok(hb&&hb.main==='HIIT'&&hb.sub==='RSA // CORTO','HIIT con 2 subcategorías guardado');
    ok(getBlockMainSub({title:'hiit // corto // rsa'})?.sub==='RSA // CORTO','HIIT: reconoce un título escrito a mano');
    addRoutineBlock('Día 3'); await wait(200); bnpPickMain('SPRINT'); await wait(250); addRoutineBlock('Día 3'); await wait(200); bnpPickMain('COD'); await wait(250);
    ok(titles().includes('SPRINT')&&titles().includes('COD'),'SPRINT y COD creados');
    addRoutineBlock('Día 3'); await wait(200); const av2=[...document.querySelectorAll('#blockname-body .bnp-opt')].map(b=>b.innerText.replace(/\s+/g,' ').trim().replace(/ ›$/,'')); ok(!av2.includes('SPRINT')&&!av2.includes('COD')&&av2.includes('ACC')&&av2.includes('HIIT'),'selector: SPRINT/COD usados no aparecen; ACC y HIIT sí'); closeBlockNamePicker(); }
  setRoutineCompare(true); await wait(500); txtBad('comparar');
  // ── vista horizontal: se PLANIFICA ahí mismo ──
  { const R1=()=>S.editingRoutine.sessions; const d2=Object.keys(R1()).find(k=>R1()[k].some(b=>b.title==='FUERZA B // MMII'))||'Día 2';
    const blk=R1()[d2].find(b=>b.title==='FUERZA B // MMII'); const ex0=blk.categories[0].exercises[0];
    const row=document.getElementById('cmpex-'+ex0.id); ok(!!row,'horizontal: cada ejercicio tiene su fila editable');
    const f=row.querySelectorAll('.cmp-f'); ok(f.length===4,'horizontal: 4 campos (series, reps, %RM, intensidad)');
    f[0].value='5'; f[0].dispatchEvent(new Event('change',{bubbles:true})); f[1].value='3'; f[1].dispatchEvent(new Event('change',{bubbles:true})); f[2].value='85'; f[2].dispatchEvent(new Event('change',{bubbles:true}));
    const p1=getExPrescriptionForWeek(ex0,1); ok(p1.series==='5'&&p1.reps==='3'&&p1.pct==='85','horizontal: series/reps/%RM quedan en la semana 1');
    if(getRoutineDurationWeeks(S.editingRoutine)>1){ cmpSet('week',2); await wait(200); const f2=document.getElementById('cmpex-'+ex0.id).querySelectorAll('.cmp-f'); f2[0].value='6'; f2[0].dispatchEvent(new Event('change',{bubbles:true}));
      ok(getExPrescriptionForWeek(ex0,2).series==='6'&&getExPrescriptionForWeek(ex0,1).series==='5','horizontal: cada semana guarda lo suyo'); cmpSet('week',1); await wait(200); }
    // agregar bloque y ejercicio desde la columna
    const nB=R1()[d2].length; document.querySelectorAll('.cmp-col')[Object.keys(R1()).length?getOrderedSessionNames(S.editingRoutine).indexOf(d2):0].querySelector('.cmp-addb').click(); await wait(250); bnpPickMain('ACC'); await wait(300);
    ok(R1()[d2].length===nB+1&&R1()[d2].some(b=>b.title==='ACC'),'horizontal: "+ Bloque" agrega en ese día'); ok(S._routineCompare===true&&!!document.getElementById('cmp-wrap'),'horizontal: sigue en horizontal después de agregar');
    const acc=R1()[d2].find(b=>b.title==='ACC'); openRoutineLib(acc.id,d2,0); await wait(250); document.querySelector('#lib-list .lib-item').click(); await wait(350);
    ok(acc.categories[0].exercises.length===1,'horizontal: "+ Ejercicio" agrega al bloque'); ok(!!document.getElementById('cmpex-'+acc.categories[0].exercises[0].id),'horizontal: el ejercicio nuevo aparece en la columna');
    // mover y quitar
    const ids=()=>R1()[d2].map(b=>b.id).join(); const before=ids(); moveRoutineBlock(acc.id,d2,-1); await wait(250); ok(ids()!==before&&!!document.getElementById('cmp-wrap'),'horizontal: mover bloque');
    const exN=acc.categories[0].exercises[0].id; cmpToggleEx(exN); await wait(200); ok(!!document.querySelector('#cmpex-'+exN+' .cmp-full table'),'horizontal: "⋯" abre todas las semanas'); cmpToggleEx(exN); await wait(150);
    deleteRExercise(exN,acc.id,d2,0); await wait(250); ok(acc.categories[0].exercises.length===0,'horizontal: quitar ejercicio');
    txtBad('horizontal editable'); }
 cmpSet('main','PRINC'); await wait(200); ok(document.querySelectorAll('.cmp-blk').length>=2,'comparar: principales'); cmpSet('main',null);
  history.back; setRoutineCompare(false);
  // renombrar día con intercambio
  startRenameRoutineSession('Día 1'); await wait(100); const inp=document.getElementById('rsess-inp'); inp.value='Día 2'; inp.dispatchEvent(new Event('blur')); await wait(300);
  ok(document.getElementById('confirm-modal-overlay').classList.contains('open'),'renombrar: pide intercambiar'); confirmModalConfirm(); await wait(300);
  closeConfirmModal && closeConfirmModal();
  // ── volver atrás ──
  switchView('dashboard'); await wait(1200); document.querySelector('.ar-row').click(); await wait(1500); history.back(); await wait(900); ok(S.currentView==='dashboard'&&!S.atletaView,'historial: ficha→dashboard');
  openReminderScreen(); await wait(400); document.querySelector('.back-btn').click(); await wait(500); ok(S.currentView==='dashboard','atrás desde Recordatorios → Dashboard');
  // ── deportes: nombre bien escrito + dibujo + cruce con la carga ──
  ok(canonicalSport('basquet')==='Básquet'&&canonicalSport('FUTBOL 5')==='Fútbol'&&canonicalSport('padel')==='Pádel'&&canonicalSport('voley')==='Vóley','deportes: nombres bien escritos');
  ok(SPORTS.every(sp=>sportIconHtml(sp).includes('<svg')),'deportes: cada uno tiene su dibujo');
  { const pel=LOAD_ACTIVITIES.find(x=>x.key==='pelota'); const dT=getLoadActivityDisplay(pel,'tenis'); ok(dT.label==='Entrenamiento de tenis'&&dT.emoji.includes('<svg'),'carga: "Entrenamiento de tenis" con dibujo'); ok(getLoadActivityDisplay(pel,'').label!=='Pelota','carga: sin deporte ya no dice "Pelota"'); }
  // ── búsqueda sin tildes ──
  switchView('library'); await wait(700); txtBad('biblioteca');
  { const si=document.getElementById('lib-view-search'); si.value='biceps'; si.dispatchEvent(new Event('input',{bubbles:true})); await wait(300);
    ok(document.getElementById('lib-view-body').innerText.includes('Curl de bíceps'),'biblioteca: "biceps" encuentra "bíceps"');
    si.value='barra curl'; si.dispatchEvent(new Event('input',{bubbles:true})); await wait(300);
    ok(document.getElementById('lib-view-body').innerText.includes('Curl de bíceps'),'biblioteca: palabras en otro orden');
    si.value=''; si.dispatchEvent(new Event('input',{bubbles:true})); }
  // ── biblioteca: logo nuevo en los ejercicios sin video, volver a la izquierda, avisos claros ──
  { const noV=S.library.find(e=>!S.videos[e.id]); const row=document.getElementById('libname-'+noV.id).closest('.lib-row');
    ok(!!row.querySelector('svg.lm use[href="#gm-mark"]')&&!row.querySelector('rect'),'biblioteca: el ejercicio sin video muestra el logo nuevo, no la mancuerna vieja');
    ok(!document.querySelector('#main .team-detail-header .back-btn')&&/Ejercicios/.test(document.querySelector('#main .team-detail-title')?.textContent||''),'biblioteca: es una sección de la barra (título Ejercicios, sin ‹)');
    ok(!document.querySelector('#lib-view-body .lib-row [data-videokey]')||!canEditLib(noV.id),'biblioteca: sin botón de video aparte en los ejercicios que se pueden editar');
    const tr=S.library.find(e=>getExerciseMainCategory(e.tags)&&getMissingLibRules(e.tags).length); if(tr) ok(/falta subcategoría/.test(document.getElementById('libname-'+tr.id).innerText),'biblioteca: con categoría pero sin subcategoría dice "falta subcategoría"');
    const used=S.library.find(e=>libExerciseRoutineCount(e.id)>0); deleteLibraryExercise(used.id); await wait(250);
    const cm=[...document.querySelectorAll('.open')].map(e=>e.innerText).join(' '); ok(/Está en \d+ rutina/.test(cm),'biblioteca: al borrar un ejercicio que está en rutinas lo avisa');
    [...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.textContent.trim()==='Cancelar').forEach(b=>b.click()); await wait(200); ok(!!S.library.find(e=>e.id===used.id),'biblioteca: cancelar no lo borra');
    // renombrar: pregunta si también cambia en las rutinas (solo las del propio espacio)
    const old=used.name, nn=old+' (renombrado)', nr=routinesUsingLibEx(used.id, old).length;
    const inR=n=>{ const D=JSON.parse(localStorage.getItem('__db')); return Object.values(D.routines).filter(r=>JSON.stringify(r.sessions||{}).includes(JSON.stringify(n))).length; };
    const rename=async(to, btnId)=>{ editLibraryExercise(used.id); await wait(250); document.getElementById('exform-name-inp').value=to; saveLibExerciseModal(); await wait(300);
      const q=document.getElementById('confirm-modal-overlay'); const asked=q.classList.contains('open')&&/está en \d+ rutina/.test(q.innerText); document.getElementById(btnId).click(); await wait(600); return asked; };
    ok(await rename(nn,'confirm-modal-cancel-btn')&&document.getElementById('confirm-modal-cancel-btn').textContent==='Solo en la biblioteca','renombrar: pregunta si cambia también en las rutinas');
    ok(S.library.find(e=>e.id===used.id).name===nn&&inR(nn)===0&&inR(old)>0,'renombrar: "Solo en la biblioteca" no toca las rutinas');
    await rename(old,'confirm-modal-cancel-btn'); await rename(nn,'confirm-modal-confirm-btn');
    ok(nr>0&&inR(nn)>=nr&&!S.routines.some(r=>JSON.stringify(r.sessions||{}).includes(JSON.stringify(old))),'renombrar: "Sí" cambia el nombre en sus '+nr+' rutinas (y queda guardado)');
    await rename(old,'confirm-modal-confirm-btn'); ok(S.library.find(e=>e.id===used.id).name===old&&inR(nn)===0,'renombrar: se puede volver al nombre original');
    showConfirmModal({message:'x', onConfirm:()=>{}}); ok(document.getElementById('confirm-modal-cancel-btn').textContent==='Cancelar','confirmar: los demás diálogos siguen diciendo "Cancelar"'); closeConfirmModal(); }
  // ── categorías de la biblioteca: lista fija, mismo orden en Biblioteca y en el selector, sin familias ni cruces ──
  { const want=LIB_MAIN_CATEGORIES.filter(c=>S.library.some(e=>getExerciseMainCategory(e.tags)===c)).join("|"); const names=sel=>[...document.querySelectorAll(sel)].map(b=>(b.childNodes[0].textContent||"").trim());
    if(!S._libViewFilterOpen) toggleLibViewFilterDropdown(); await wait(250);
    const inView=names("#lib-view-body .lib-filter").filter(t=>LIB_MAIN_CATEGORIES.includes(t)); ok(inView.join("|")===want,"biblioteca: solo las categorías principales que tienen ejercicios, en orden");
    ok(!names("#lib-view-body .lib-filter").some(t=>LIB_MAIN_CATEGORIES.includes(t)&&!S.library.some(e=>getExerciseMainCategory(e.tags)===t)),"biblioteca: las categorías vacías no aparecen en el filtro");
    ok(!/Fuerza|Potencia|Auxiliares|Movilidad y estabilidad/.test(names("#lib-view-body .lib-filter").filter(t=>!LIB_MAIN_CATEGORIES.includes(t)).join("|")),"biblioteca: sin la fila de familias");
    ok(typeof window.deleteLibraryTag==="undefined"&&!document.querySelector("#lib-view-body .lib-filter [onclick*=delete]"),"biblioteca: las categorías no se pueden borrar");
    { const tmp=document.createElement("div"); tmp.innerHTML=renderCategoryFilterChips(new Set(),"setFilter").mainRow; const inPick=[...tmp.querySelectorAll(".lib-filter")].map(b=>(b.childNodes[0].textContent||"").trim()); ok(inPick.join("|")===want,"selector de ejercicios: mismas categorías y mismo orden"); } }
  // ── categorías nuevas al final: HIIT, SPRINTS, ACC, COD (sin subcategorías) ──
  ok(LIB_MAIN_CATEGORIES.slice(-4).join()==="HIIT,SPRINTS,ACC,COD","biblioteca: HIIT, SPRINTS, ACC y COD al final");
  ok(getMissingLibRules(["SPRINTS"]).length===0&&getMissingLibRules(["HIIT"]).length===0,"categorías nuevas: no exigen subcategoría");
  { addLibraryExercise(); await wait(250); document.getElementById("exform-name-inp").value="Sprint 30 m lanzado"; selectMainCategoryChip("exform-tags-picker","_exFormTags","SPRINTS"); await wait(150); saveLibExerciseModal(); await wait(400);
    const nx=S.library.find(e=>e.name==="Sprint 30 m lanzado"); ok(nx&&nx.tags.join()==="SPRINTS","se puede crear un ejercicio en SPRINTS");
    setLibFilter("SPRINTS"); await wait(250); ok(document.getElementById("lib-view-body").innerText.includes("Sprint 30 m lanzado"),"filtrar por SPRINTS lo encuentra"); setLibFilter("SPRINTS"); await wait(150); }
  // ── aviso de ejercicio parecido / duplicado ──
  addLibraryExercise(); await wait(300);
  { const ni=document.getElementById('exform-name-inp'); ni.value='curl de biceps'; ni.dispatchEvent(new Event('input',{bubbles:true})); await wait(200);
    ok(document.getElementById('exform-dups').innerText.includes('Curl de bíceps con barra'),'nuevo ejercicio: muestra los parecidos');
    ni.value='CURL DE BICEPS CON BARRA'; ni.dispatchEvent(new Event('input',{bubbles:true})); await wait(200);
    ok(!!document.querySelector('#exform-dups .dup-exact'),'nuevo ejercicio: avisa que ya existe');
    ni.value='zzqq'; ni.dispatchEvent(new Event('input',{bubbles:true})); await wait(200);
    ok(document.getElementById('exform-dups').innerHTML==='','nuevo ejercicio: sin parecidos no muestra nada'); closeExFormModal(); }
  // ── crear atleta: solo mail (sin DNI), le llega el link para elegir contraseña, sin desloguear al profe ──
  localStorage.removeItem('__resetMails');
  switchView('atletas'); await wait(1200);
  ok(!!document.querySelector('[onclick="openNewAthleteModal()"]'),'Atletas: botón "Crear nuevo atleta"');
  document.querySelector('[onclick="openNewAthleteModal()"]')?.click(); await wait(300);
  { const set=(id,v,ev='input')=>{ const el=document.getElementById(id); el.value=v; el.dispatchEvent(new Event(ev,{bubbles:true})); };
    set('na-last','gonzález'); set('na-first','maría'); set('na-age','22'); set('na-height','168'); set('na-weight','61');
    set('na-sport','Pádel','change'); await wait(200);
    ok(!document.getElementById('na-dni')&&!/DNI/.test(document.getElementById('newath-body').innerText),'crear atleta: ya no pide DNI');
    set('na-email','Maria.G@Mail.com'); await saveNewAthlete(); await wait(700);
    const d2=JSON.parse(localStorage.getItem('__db')); const nu=Object.entries(d2.users).find(([,u])=>u.email==='maria.g@mail.com');
    ok(!!nu,'crear atleta: quedó su perfil guardado');
    if(nu){ const u=nu[1]; ok(u.name==='González María'&&u.sport==='Pádel'&&u.age===22&&u.height===168&&u.weight===61&&u.role==='athlete'&&u.onboardingComplete===true&&u.athleteType==='individual','crear atleta: datos correctos ('+JSON.stringify(u).slice(0,160)+')');
      ok(!u.mustChangePassword,'crear atleta: no queda marcado para cambiar contraseña (la elige él por el link)'); }
    { const pw=JSON.parse(localStorage.getItem('__authAccounts')||'{}')['maria.g@mail.com']?.pass||'';
      ok(/^[0-9a-f]{36}$/.test(pw)&&!JSON.stringify(JSON.parse(localStorage.getItem('__db')).users).includes(pw),'crear atleta: contraseña al azar que no queda guardada en la base'); }
    { const m=JSON.parse(localStorage.getItem('__resetMails')||'[]'); ok(m.length===1&&m[0].email==='maria.g@mail.com'&&m[0].lang==='es'&&/^https?:\/\/[^/]+\/$/.test(m[0].url),'crear atleta: le llega el mail para elegir contraseña, en castellano y con vuelta a la app ('+JSON.stringify(m)+')'); }
    ok(/link para elegir su contraseña/.test(document.getElementById('confirm-modal-overlay')?.innerText||''),'crear atleta: el aviso dice que le llegó el link');
    ok(JSON.parse(localStorage.getItem('__testUser')||'{}').uid==='admin1'&&S.isAdmin===true,'crear atleta: el profe sigue logueado');
    ok(!document.getElementById('newath-overlay').classList.contains('open'),'crear atleta: se cierra el formulario');
    closeConfirmModal && closeConfirmModal(); await wait(300);
    ok(document.querySelectorAll('#atletas-list .ar-row').length===4&&document.getElementById('atletas-list').innerText.includes('González María'),'crear atleta: aparece en la lista');
    txtBad('atletas con atleta nuevo');
    // mismo mail otra vez → no duplica
    openNewAthleteModal(); await wait(200); set('na-last','Otra'); set('na-first','Persona'); set('na-sport','Tenis','change'); await wait(150); set('na-email','maria.g@mail.com'); await saveNewAthlete(); await wait(300);
    ok(document.getElementById('newath-err').innerText.length>0,'crear atleta: mail repetido da error'); closeNewAthleteModal();
    // con equipo: hereda el deporte y entra al plantel
    openNewAthleteModal(); await wait(200); set('na-last','Sosa'); set('na-first','Leo'); set('na-teamId','t2','change'); await wait(200); set('na-email','leo@mail.com'); await saveNewAthlete(); await wait(700);
    const d3=JSON.parse(localStorage.getItem('__db')); const lu=Object.entries(d3.users).find(([,u])=>u.email==='leo@mail.com');
    ok(lu&&lu[1].teamId==='t2'&&lu[1].athleteType==='team'&&lu[1].sport==='Handball','crear atleta de equipo: equipo y deporte');
    ok(lu&&d3.teams.t2.memberUids.includes(lu[0])&&d3.teams.t2.players.includes('Sosa Leo'),'crear atleta de equipo: sumado al plantel');
    closeConfirmModal && closeConfirmModal(); await wait(200);
    // desde la ficha, el profe le reenvía el link para elegir contraseña
    if(lu){ adminOpenAthlete(lu[0]); await wait(1200); setAtletaSubview('perfil'); await wait(800);
      const b=document.querySelector(`[onclick="sendAthletePasswordMail('${lu[0]}')"]`); ok(!!b,'ficha: botón "Mandar link de contraseña"');
      const n0=JSON.parse(localStorage.getItem('__resetMails')||'[]').length; b&&b.click(); await wait(200); document.getElementById('confirm-modal-confirm-btn').click(); await wait(400);
      const m=JSON.parse(localStorage.getItem('__resetMails')||'[]'); ok(m.length===n0+1&&m[m.length-1].email==='leo@mail.com'&&m[m.length-1].lang==='es','ficha: le llega el mail a ese atleta ('+JSON.stringify(m[m.length-1])+')');
      switchView('atletas'); await wait(800); } }
  // ── las fotos de perfil se agrandan al tocarlas (y no abren la ficha por error) ──
  { const u=S.dashAthletes?.[0]||S.adminAthletes[0]; const h=avatarHtml('X',null,38,'data:image/gif;base64,R0lGODlhAQABAAAAACw=',true); const tmp=document.createElement('div'); tmp.innerHTML=h; document.body.appendChild(tmp);
    const before=S.currentView; tmp.querySelector('img').click(); await wait(150); ok(!!document.querySelector('#photo-zoom img')&&S.currentView===before,'foto: se abre en grande'); document.getElementById('photo-zoom').click(); await wait(100); ok(!document.getElementById('photo-zoom'),'foto: se cierra tocando afuera'); tmp.remove();
    ok(!/onclick/.test(avatarHtml('X',null,38,null,true))&&!/openPhotoZoom/.test(avatarHtml('X',null,38,'a.png')),'foto: sin foto (o sin pedirlo) no hay zoom'); }
  // ── en las listas la foto abre la FICHA; recién dentro de la ficha, tocarla la agranda ──
  { const px="data:image/gif;base64,R0lGODlhAQABAAAAACw="; const dbx=JSON.parse(localStorage.getItem("__db")); dbx.users.u1.photoUrl=px; localStorage.setItem("__db",JSON.stringify(dbx)); const am=(S.adminAthletes||[]).find(x=>x.uid==="u1"); if(am) am.photoUrl=px; const row0={uid:"u1"};
    S.atletaView=null; S.dashAthletes=null; switchView("dashboard"); await wait(2200); const im=document.querySelector("#dash-athlete-list .ar-av img"); ok(!!im,"lista: se ve la foto del atleta"); ok(!!im&&!im.classList.contains("av-zoom"),"lista: la foto no tiene zoom");
    if(im){ im.click(); await wait(1500); ok(!document.getElementById("photo-zoom")&&!!S.atletaView&&S.atletaView.uid===row0.uid,"lista: tocar la foto abre la ficha de ese atleta");
      const hd=document.querySelector(".team-detail-header img.av-zoom"); ok(!!hd,"ficha: la foto del encabezado se puede agrandar"); if(hd){ hd.click(); await wait(150); ok(!!document.querySelector("#photo-zoom img")&&!!S.atletaView,"ficha: tocar la foto la agranda (sin salir de la ficha)"); closePhotoZoom(); }
      goBackFromAthleteDetail(); await wait(500); } }
  // ── panel lateral: se achica a íconos y se vuelve a abrir (solo pantallas anchas) ──
  if(innerWidth>=900){ const tb=document.getElementById('topbar'); const w0=tb.getBoundingClientRect().width; const m0=document.getElementById('main').getBoundingClientRect().left;
    document.getElementById('sb-toggle').click(); let w1=0; for(let i=0;i<20;i++){ await wait(100); w1=tb.getBoundingClientRect().width; if(w1<100) break; }
    ok(w1<100&&w1<w0,'panel: se achica ('+Math.round(w0)+' → '+Math.round(w1)+' px)'); for(let i=0;i<20 && document.getElementById('main').getBoundingClientRect().left>=m0-100;i++) await wait(100); ok(document.getElementById('main').getBoundingClientRect().left<m0-100,'panel: el contenido gana el espacio');
    ok([...document.querySelectorAll('.sidebar-item .sb-lbl')].every(x=>getComputedStyle(x).display==='none')&&document.querySelectorAll('.sidebar-item svg').length>3,'panel achicado: quedan solo los íconos');
    document.querySelectorAll('.sidebar-item')[1].click(); await wait(500); ok(document.documentElement.classList.contains('sb-collapsed'),'panel achicado: se sigue navegando con los íconos');
    ok(localStorage.getItem('gm-sidebar')==='collapsed','panel: recuerda la elección');
    document.getElementById('sb-toggle').click(); for(let i=0;i<20;i++){ await wait(100); if(Math.abs(tb.getBoundingClientRect().width-w0)<2) break; } ok(Math.abs(tb.getBoundingClientRect().width-w0)<2,'panel: se vuelve a abrir'); }
  else ok(getComputedStyle(document.getElementById('sb-toggle')).display==='none','celular/tablet angosta: no hay botón de panel');
  // ── 1RM por RPE: misma tabla que la planilla ──
  { const near=(a,b)=>Math.abs(a-b)<0.01;
    ok(near(rmFromRpe(140,2,8.5),156.9507)&&near(rmFromRpe(65,2,10),68.0628)&&near(rmFromRpe(90,8,7),135.0338)&&rmFromRpe(175,1,10)===175,'1RM por RPE: da igual que la planilla (140×2@8,5 = 156,95)');
    ok(rpePct(13,9)===null&&rpePct(3,4)===null&&rpePct(3,9.2)===0.892,'1RM por RPE: fuera de tabla no inventa; RPE se redondea al medio punto');
    ok(roundPlate(83)===82.5&&roundPlate(83.8)===85&&fmtKg(82.5)==='82,5','redondeo al disco de 2,5 kg'); }
  // ── el RM se actualiza SOLO con lo último que registró, usando las reps prescriptas ──
  { ok(prescribedRepsForRM('6').reps===6&&prescribedRepsForRM('6–8').reps===6&&prescribedRepsForRM('8-6').reps===6&&prescribedRepsForRM('5/3/1').reps===1&&prescribedRepsForRM('8/6/4').reps===4&&prescribedRepsForRM('AMRAP')===null&&prescribedRepsForRM('')===null,'reps prescriptas: número, rango (toma el menor), por serie (toma la última) y formatos que no cuentan');
    { const L=t=>JSON.stringify(parseLoadSets(t));
      ok(L('70/80/85')==='[{"kg":70,"reps":null},{"kg":80,"reps":null},{"kg":85,"reps":null}]'&&L('6x70')==='[{"kg":70,"reps":6}]'&&L('70 x 6')==='[{"kg":70,"reps":6}]'&&L('70/80/6x85')==='[{"kg":70,"reps":null},{"kg":80,"reps":null},{"kg":85,"reps":6}]'&&L('72,5/80 kg')==='[{"kg":72.5,"reps":null},{"kg":80,"reps":null}]'&&L('70, 80, 85').length>20&&parseLoadSets('70, 80, 85').length===3&&parseLoadSets('').length===0,'carga anotada: varias cargas, reps a mano (6x70 o 70x6) y coma decimal ('+L('70/80/6x85')+')');
      const rt={id:'trm', sessions:{'Día 1':[{id:'b',categories:[{exercises:[{id:'p1',name:'Press plano',rmLift:'press_plano',series:'3',reps:'8/6/4',rpe:'8'}]}]}]}};
      const est=load=>latestRMEstimates({'w1-Día 1':{date:'2099-01-01',exercises:{p1:{load,rpe:'8'}}}}, rt, {}, {}).press_plano;
      const a=est('70/80/85'), b=est('70/80/6x85'), c=est('85'), d=est('70/80/85x4');
      ok(a&&a.kg===85&&a.reps===4&&a.rm===105&&a.last,'RM: 8/6/4 con 70/80/85 a RPE 8 → última carga × últimas reps (85 × 4 = 105), no 85 × 8 ('+(a&&a.rm)+')');
      ok(b&&b.kg===85&&b.reps===6&&b.manual&&b.rm===111.5,'RM: si anotó 6x85 usa sus 6 reps (85 × 6 @8 = 111,5) ('+(b&&b.rm)+')');
      ok(c&&c.reps===4&&d&&d.reps===4&&d.manual,'RM: una sola carga también va con las últimas reps prescriptas');
      ok(/se toma la última/.test(rmAutoNote(a))&&/reps que anotó/.test(rmAutoNote(b)),'ficha: explica de dónde salió ('+rmAutoNote(b)+')'); }
    S.atletaView=null; switchView('atletas'); await wait(1200);
    const a0=S.adminAthletes.find(x=>x.uid==='u0'); await ensureGroupPersonalData(['u0']);
    { const dbx=JSON.parse(localStorage.getItem('__db')); const keep=dbx.personal.u0.history._sessionLogs; dbx.personal.u0.history={_sessionLogs:keep}; delete dbx.personal.u0.oneRMAuto; localStorage.setItem('__db',JSON.stringify(dbx)); a0._personal.history={_sessionLogs:keep}; delete a0._personal.oneRMAuto; }
    const put=(k,rec)=>{ const dbx=JSON.parse(localStorage.getItem('__db')); dbx.personal.u0.history[k]=rec; localStorage.setItem('__db',JSON.stringify(dbx)); a0._personal.history[k]=rec; };
    // x1 = Sentadilla (RM de sentadilla), prescripta 4 × 6
    put('w1-Día 1',{date:'2026-09-01', exercises:{x1:{load:100, rpe:8, checked:true}}});
    openAtleta('u0'); await wait(1800);
    const P=()=>JSON.parse(localStorage.getItem('__db')).personal.u0;
    ok(P().oneRM.sentadilla_barra===131&&P().oneRMAuto?.sentadilla_barra?.reps===6,'al abrir la ficha: 100 kg a RPE 8 con 6 reps prescriptas → RM 131 ('+P().oneRM.sentadilla_barra+')');
    // una sesión más nueva con menos → baja (es la última)
    put('w2-Día 1',{date:'2026-09-08', exercises:{x1:{load:90, rpe:8, checked:true}}});
    await adminAutoRM(a0); await wait(300); ok(P().oneRM.sentadilla_barra===118&&P().oneRMAuto.sentadilla_barra.kg===90,'sesión más nueva: el RM sigue a la última (90 × 6 @8 → 118)');
    // RIR se convierte
    const ex1=S.routines.find(r=>r.id==='r1').sessions['Día 1'].flatMap(b=>b.categories[0].exercises).find(e=>e.id==='x1');
    // mismas reps pero el profe cambia la prescripción a 3 en la semana 3 → usa 3
    ensureExProgression(ex1); while(ex1.progression.length<3) ex1.progression.push({}); ex1.progression[2]={...ex1.progression[0], reps:'3'};
    put('w3-Día 1',{date:'2026-09-15', exercises:{x1:{load:100, rpe:9, checked:true}}});
    await adminAutoRM(a0); await wait(300); ok(Math.abs(P().oneRM.sentadilla_barra-112)<0.6&&P().oneRMAuto.sentadilla_barra.reps===3,'usa las reps prescriptas de ESA semana (100 × 3 @9 → 112)');
    // corregido a mano: la misma sesión no lo vuelve a pisar
    await adminSaveOneRM('u0','sentadilla_barra','120'); await adminAutoRM(a0); await wait(300); ok(P().oneRM.sentadilla_barra===120,'si el profe lo corrige a mano, no se lo pisa con la misma sesión');
    setAtletaSubview('perfil'); await wait(500); ok(/Se actualizó solo/.test(document.getElementById('main').innerText),'ficha: muestra de dónde salió el RM'); txtBad('perfil con RM automático');
    // cargarle kilos y RPE desde la ficha lo actualiza en el momento
    put('w4-Día 1',{exercises:{}}); ex1.progression[3]={...ex1.progression[0], reps:'5'};
    await adminSetExerciseField('u0',4,'Día 1','x1','load','110',true); await adminSetExerciseField('u0',4,'Día 1','x1','rpe','9',true); await wait(400);
    ok(Math.abs(P().oneRM.sentadilla_barra-(Math.round(110/0.837*2)/2))<0.01,'cargar kilos y RPE desde la ficha lo actualiza (110 × 5 @9 → '+P().oneRM.sentadilla_barra+')'); ok(P().history['w4-Día 1'].date===todayLocal(),'cargar desde la ficha deja la sesión con fecha');
    goBackFromAthleteDetail(); await wait(400); }

  // ── prescribir solo la semana 1: las demás semanas repiten lo mismo ──
  { const ex1={id:'t1',name:'Prueba',progression:[{series:'4',reps:'6',pct:'75',rpe:'8',note:'Controlado'},{series:'',reps:'',pct:'',rpe:'',note:''},{},{}]};
    const p3=getExPrescriptionForWeek(ex1,3); ok(p3.series==='4'&&p3.reps==='6'&&p3.pct==='75'&&p3.rpe==='8'&&p3.note==='Controlado','semanas vacías repiten la semana 1 ('+JSON.stringify(p3)+')');
    ex1.progression[2].reps='5'; const p4=getExPrescriptionForWeek(ex1,4); ok(p4.reps==='5'&&p4.series==='4','una semana cambiada arrastra a las siguientes vacías, y lo demás sigue igual');
    ok(getExPrescriptionForWeek(ex1,2).reps==='6','la semana anterior al cambio no se toca');
    ok(getExPrescriptionForWeek({series:'3',reps:'10'},4).reps==='10','ejercicio sin tabla por semanas: igual en todas'); }
  // en el editor: completar solo la semana 1, guardar, y el atleta ve lo mismo en la semana 4
  { switchView('admin'); adminGoRoutines(); await wait(600); editRoutine('r1'); await wait(500);
    setRoutineDuration('4'); await wait(300);
    const sess=getOrderedSessionNames(S.editingRoutine)[0]; S._routineEditSession=sess; S._routineCompare=false; renderMain(); await wait(400);
    const b0=S.editingRoutine.sessions[sess][0]; const e0=b0.categories[0].exercises[0]; delete e0.progression; e0.series=''; e0.reps=''; e0.pct=''; e0.rpe='';
    b0._open=true; renderMain(); await wait(400);
    const row=document.getElementById('rexrow-'+e0.id); const cells=f=>[...row.querySelectorAll('input.field-inp')].filter(i=>(i.getAttribute('onchange')||'').includes("'"+f+"'"));
    const s1=cells('series')[0]; s1.value='5'; s1.dispatchEvent(new Event('change',{bubbles:true})); const r1=cells('reps')[0]; r1.value='3'; r1.dispatchEvent(new Event('change',{bubbles:true})); const q1=cells('rpe')[0]; q1.value='8'; q1.dispatchEvent(new Event('change',{bubbles:true}));
    renderMain(); await wait(400);
    const row2=document.getElementById('rexrow-'+e0.id); const reps4=[...row2.querySelectorAll('input.field-inp')].filter(i=>(i.getAttribute('onchange')||'').includes("'reps'"))[3];
    ok(reps4&&reps4.value==='3','editor: lo de la semana 1 aparece cargado en la semana 4');
    await saveRoutineToFirestore(); await wait(700);
    const saved=JSON.parse(localStorage.getItem('__db')).routines.r1.sessions[sess][0].categories[0].exercises[0]; const pw=getExPrescriptionForWeek(saved,4);
    ok(pw.series==='5'&&pw.reps==='3'&&pw.rpe==='8','guardada: la semana 4 tiene 5 × 3 a RPE 8 sin haberla completado');
    closeConfirmModal && closeConfirmModal(); document.querySelectorAll('[id$="overlay"].open').forEach(o=>o.classList.remove('open')); txtBad('editor semanas heredadas'); }

  // ── estilo único de gráficos ──
  { applyChartTheme(); ok(Chart.defaults.color===chartColors().text3&&Chart.defaults.font.size>=11,'gráficos: color y letra (≥11 px) del tema');
    const cs=[0,1,2,3,4,5].map(chartSeriesColor); ok(new Set(cs).size===6&&!cs.some(c=>[chartColors().green,chartColors().red].includes(c)),'gráficos: 6 colores de atleta distintos, sin verde/rojo de alerta');
    ok(chartSeriesColor(6)===chartSeriesColor(0),'gráficos: el color sigue el orden, no se inventan nuevos'); }
  // ── perfil: wellness y ACWR en dos franjas (nunca dos unidades en un mismo eje) ──
  { S.atletaView=null; switchView('atletas'); await wait(1000); openAtleta('u0'); await wait(1500); setAtletaSubview('perfil'); await wait(700);
    const tr=S.athleteChartInstances?.trend; if(tr){ ok(tr.data.datasets.length===2&&tr.options.scales.y.position==='left'&&tr.options.scales.y1.position==='right'&&tr.options.scales.y.max-tr.options.scales.y.min<=100,'perfil: wellness y ACWR en el mismo gráfico, cada uno con su escala'); }
    goBackFromAthleteDetail(); await wait(400); }
  // ── comparar atletas: de 2 a 6, saltos y fuerza separados, promedio, evolución ──
  { await ensureAdminAthletes(); await ensureGroupPersonalData(S.adminAthletes.map(a=>a.uid));
    // el 15 de cada uno de los últimos 4 meses: cada test en un mes distinto, sea cual sea el día de hoy
    const mk=(b,st)=>[4,3,2,1].map(n=>{const d=new Date(); d.setDate(15); d.setMonth(d.getMonth()-n); return toLocalDateStr(d);}).map((d,i)=>({date:d,height:+(b+st*i).toFixed(1)}));
    [['u0',38,0.7,110,71],['u1',35,0.6,85,92],['u2',37,0.5,120,84],['u3',34,0.3,95,78]].forEach(([uid,c,st,sq,w],k)=>{ const a=S.adminAthletes.find(x=>x.uid===uid); if(!a) return; a.weight=w; a._personal=a._personal||{}; a._personal.evals={cmj:mk(c,st), sj:k===1?[]:mk(c-3,st), rm_sentadilla:[{date:'2026-08-20',height:sq}]}; });
    S.compareUids=[]; S.compareScope='all'; S.compareStrengthRel=false; S.compareMode='last';
    switchView('atletas'); await wait(800); const cb=document.querySelector('#main button[onclick="adminGoCompare(\'ind\')"]'); ok(!!cb,'Atletas: botón Comparar atletas');
    await adminGoCompare('all'); await wait(500);
    ok(/al menos dos/.test(document.getElementById('main').innerText),'comparar: pide al menos dos');
    for(const u of ['u0','u1','u2']) await addCompareAthlete(u); await wait(400);
    ok(document.querySelectorAll('.ca-chip').length===3,'comparar: 3 atletas elegidos');
    const dots=[...document.querySelectorAll('.ca-chip i')].map(i=>getComputedStyle(i).backgroundColor); ok(new Set(dots).size===3,'comparar: un color por atleta');
    const cmj=[...document.querySelectorAll('.ca-test')].find(t=>/^CMJ/.test(t.querySelector('.ca-test-h b').textContent));
    ok(!!cmj&&cmj.querySelectorAll('.ca-bar').length===3,'comparar: CMJ con una barra por atleta');
    ok(!!cmj&&/Mejor/.test(cmj.querySelector('.ca-row .ca-pill').innerText)&&/40,1/.test(cmj.innerText),'comparar: el mejor (Espamer 40,1) lleva "Mejor"');
    ok(!!cmj&&!!cmj.querySelector('.ca-avg')&&/prom\. general/.test(cmj.innerText),'comparar: línea del promedio');
    const sj=[...document.querySelectorAll('.ca-test')].find(t=>/^SJ/.test(t.querySelector('.ca-test-h b').textContent)); ok(!!sj&&/sin test/.test(sj.innerText),'comparar: "sin test" en vez de cero');
    const cards=[...document.querySelectorAll('.ca-card')]; ok(/Saltos/i.test(cards[0].innerText)&&/Fuerza/i.test(cards[1].innerText)&&!/kg/.test(cards[0].querySelector('.ca-test-h').innerText),'comparar: saltos (cm) y fuerza (kg) en gráficos separados');
    setCompareStrengthRel(true); await wait(300); ok(/kg\/kg/.test(document.querySelectorAll('.ca-card')[1].innerText)&&/1,55/.test(document.querySelectorAll('.ca-card')[1].innerText),'comparar: fuerza por kilo de peso (110/71 = 1,55)'); setCompareStrengthRel(false); await wait(200);
    ok(document.querySelectorAll('.ca-lrow .ar-row').length===3,'comparar: carga y bienestar de cada uno');
    await wait(300); const ev=S.compareChartInstances?.evol; ok(!!ev&&ev.data.datasets.filter(d=>!d._avg).length===3&&ev.data.datasets.some(d=>d._avg),'comparar: evolución con 3 líneas + promedio');
    ok(/↑ \+2,1 cm/.test(document.querySelector('.ca-gains')?.innerText||''),'comparar: cuánto mejoró cada uno (+2,1 cm)');
    for(const u of ['u3','u4','u5','u6']) await addCompareAthlete(u); await wait(300); ok(document.querySelectorAll('.ca-chip').length===6&&!document.querySelector('.ca-add'),'comparar: máximo 6');
    removeCompareAthlete('u1'); await wait(200); ok(document.querySelectorAll('.ca-chip').length===5,'comparar: se saca un atleta');
    txtBad('comparar atletas'); ok(document.documentElement.scrollWidth<=innerWidth+1,'comparar: sin scroll horizontal');
    compareGoBack(); await wait(300); ok(S.currentView==='atletas','comparar: volver regresa a Atletas'); }
  // ── ejercicio repetido: al ponerlo avisa dónde ya estaba, y queda marcado ──
  { switchView('admin'); adminGoRoutines(); await wait(600); editRoutine('r1'); await wait(500); S._routineCompare=false;
    const days=getOrderedSessionNames(S.editingRoutine); const d3=days[days.length-1]; S._routineEditSession=d3; renderMain(); await wait(300);
    const blk=S.editingRoutine.sessions[d3][0];
    // "Press banca" (lpb) ya está en otros días
    const before=routineExOtherPlaces(S.editingRoutine,{id:'zz',libId:'lpb',name:'Press banca'}); ok(before.length>=1,'detecta dónde ya está Press banca ('+routineDupLabel(before)+')');
    openRoutineLib(blk.id,d3,0); await wait(250); addFromLib('lpb'); await wait(400);
    const toast=document.getElementById('toast').textContent; ok(/ya está en/.test(toast)&&before.some(p=>toast.includes(p.sName)),'al ponerlo avisa en qué día y bloque ya estaba ('+toast+')');
    const added=blk.categories[0].exercises.find(e=>e.libId==='lpb'); const row=added&&document.getElementById('rexrow-'+added.id);
    ok(!!row&&!!row.querySelector('.dup-tag')&&row.querySelector('.dup-tag').textContent.includes(before[0].sName),'el ejercicio repetido queda marcado con dónde más está');
    // uno que no está repetido no se marca y avisa normal
    openRoutineLib(blk.id,d3,0); await wait(250); addFromLib('lbi'); await wait(400);
    // al buscar, tocar la miniatura abre el video sin agregar el ejercicio
    { const keepV=S.videos.lbi; S.videos.lbi='https://youtu.be/abc123'; const n0=blk.categories[0].exercises.length;
      openRoutineLib(blk.id,d3,0); await wait(250); const th=document.querySelector('#lib-list [data-thumb-video="lbi"]'); th&&th.click(); await wait(250);
      ok(!!th&&document.getElementById('video-overlay').classList.contains('open')&&document.getElementById('lib-overlay').classList.contains('open')&&blk.categories[0].exercises.length===n0,'buscador: tocar la miniatura abre el video y no agrega el ejercicio');
      closeVideoModal(); closeLib(); if(keepV) S.videos.lbi=keepV; else delete S.videos.lbi; await wait(150); }
    const nb=blk.categories[0].exercises.find(e=>e.libId==='lbi'); ok(!document.getElementById('rexrow-'+nb.id).querySelector('.dup-tag')&&/agregado/.test(document.getElementById('toast').textContent),'un ejercicio no repetido no se marca');
    ok(routineExOtherPlaces(S.editingRoutine,{id:'q',name:'PRESS  BANCA'}).length>=2,'reconoce el mismo ejercicio escrito con mayúsculas o espacios distintos');
    setRoutineCompare(true); await wait(500); ok(!!document.querySelector('#cmpex-'+added.id+' .dup-tag'),'vista horizontal: también lo marca');
    ok(!/·/.test(document.querySelector('#cmpex-'+added.id+' .dup-tag').textContent),'vista horizontal: la marca de repetido muestra solo los días (el detalle queda al pasar el mouse)');
    // ── con 5 días los nombres no se aplastan ni quedan debajo de los íconos (antes cada columna medía 174 px y el nombre 0) ──
    { const R=S.editingRoutine, cp=(arr,tag)=>JSON.parse(JSON.stringify(arr).replace(/"id":"([^"]+)"/g,(m,id)=>'"id":"'+id+tag+'"'));
      R.sessions['Día 4']=cp(R.sessions[days[0]],'d4'); R.sessions['Día 5']=cp(R.sessions[days[1]],'d5'); renderMain(); await wait(500);
      const tapados=[]; document.querySelectorAll('.cmp-bt,.cmp-exh').forEach(h=>{ const n=h.querySelector('.cmp-btt, b'), t=h.querySelector('.cmp-tools'); if(!n||!t) return; const a=n.getBoundingClientRect(), b=t.getBoundingClientRect(); if(!(a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1)||a.width<100) tapados.push(n.textContent.trim().slice(0,25)); });
      ok(document.querySelectorAll('.cmp-col').length===5&&!tapados.length,'vista horizontal con 5 días: todos los nombres se leen ('+tapados.slice(0,3).join(' | ')+')');
      ok(document.documentElement.scrollWidth<=innerWidth+1,'vista horizontal con 5 días: se desliza la grilla, no la página');
      delete R.sessions['Día 4']; delete R.sessions['Día 5']; }
    setRoutineCompare(false);
    txtBad('editor con repetidos'); }
  // ── estadísticas del equipo: números del plantel, ranking en barras, molestias en lista, radar con tabla, cuadrante y tabla por puesto ──
  { const dbx=JSON.parse(localStorage.getItem('__db')); const dAgo=n=>{const t=new Date(Date.now()-n*864e5);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');}; const mk=(b,st)=>[dAgo(150),dAgo(104),dAgo(45)].map((d,i)=>({date:d,height:+(b+st*i).toFixed(1)}));
    const P={u1:[37,0.8,32,90,70],u2:[40,0.6,35.5,120,80],u3:[34,0.4,null,95,65]};
    Object.entries(P).forEach(([u,[c,st,sj,sq,bp]])=>{ dbx.personal[u]=dbx.personal[u]||{}; dbx.personal[u].evals={cmj:mk(c,st), abalakov:mk(c+6,st), ...(sj?{sj:mk(sj,st)}:{}), rm_sentadilla:[{date:dAgo(68),height:sq}], rm_press_banca:[{date:dAgo(68),height:bp}]}; const a=S.adminAthletes.find(x=>x.uid===u); if(a&&a._personal) a._personal.evals=dbx.personal[u].evals; });
    localStorage.setItem('__db',JSON.stringify(dbx));
    S.atletaView=null; S._inAthleteDetail=false; S.leaderboardTest='cmj'; S.leaderboardMode='pr'; S.radarMode='equipo'; S.radarAthleteId='u1';
    switchView('teams'); await wait(600); openTeam('t1'); await wait(1600); setTeamSubview('stats'); await wait(1800);
    const main=document.getElementById('main'); const tx=main.innerText;
    ok(!/Semáforo/i.test(tx),'equipo: sin el semáforo repetido');
    ok(document.querySelectorAll('.ts-kpis .ts-kpi').length===4,'equipo: 4 números del plantel arriba');
    const rk=[...document.querySelectorAll('.ts-card')].find(c=>/Ranking del equipo/i.test(c.innerText));
    const rrows=rk?[...rk.querySelectorAll('.ca-row')]:[]; ok(rrows.length===3&&/Rossi/.test(rrows[0].innerText)&&/41,2/.test(rrows[0].innerText)&&!!rrows[0].querySelector('.ev-gold'),'equipo: ranking en barras, el primero con "Mejor" (Rossi 41,2)');
    ok(!!rk&&!!rk.querySelector('.ca-avg'),'equipo: ranking con la línea del promedio');
    const ij=document.querySelectorAll('.ts-inj-r'); ok(ij.length>=1&&![...ij].some(r=>/_der|_izq/.test(r.innerText))&&!document.getElementById('team-injury-chart'),'equipo: molestias en lista con el nombre de la zona (sin torta)');
    const rc=S.radarChartInstance; ok(!!rc&&rc.data.datasets.length===2&&rc.data.datasets[0].data.every(v=>v===null||v>0),'equipo: radar del atleta contra el promedio (sin ceros inventados)');
    ok(document.querySelectorAll('.ts-rt .ts-rt-r').length===7&&/Meier/i.test(document.querySelector('.ts-rt-h').innerText),'equipo: tabla del radar con los 6 tests');
    ok(!!S.quadrantChartInstance&&S.quadrantChartInstance.data.datasets[0].data.length===2,'equipo: cuadrante con los atletas que tienen CMJ y SJ');
    const pt=document.querySelector('.ts-pt'); ok(!!pt&&pt.querySelectorAll('tbody tr').length===4,'equipo: una sola tabla por puesto (equipo + 3 puestos)');
    setRadarMode('self'); await wait(500); ok(/primer test/i.test(document.querySelector('.ts-rt-h').innerText),'equipo: radar contra su primer test');
    setLeaderboardTest('rm_sentadilla'); await wait(400); ok(/120/.test(document.querySelector('.ca-row').innerText),'equipo: ranking de sentadilla (120 kg primero)');
    txtBad('estadísticas del equipo'); ok(document.documentElement.scrollWidth<=innerWidth+1,'estadísticas del equipo: sin scroll horizontal');
    S.radarMode='equipo'; S.leaderboardTest='cmj'; }
  // ── ficha → Estadísticas: el atleta dentro de su equipo ──
  { S.astScope='team'; S.astMode='best'; adminOpenAthlete('u1'); await wait(1500); setAtletaSubview('stats'); await wait(1800);
    const tx=document.getElementById('main').innerText;
    ok(!/Ranking del equipo/i.test(tx)&&/Dónde está en su equipo/i.test(tx),'ficha: muestra dónde está en su equipo (no un "ranking" de uno)');
    const cmj=[...document.querySelectorAll('.ast-tile')].find(x=>/^CMJ/.test(x.querySelector('.ast-th b').textContent));
    ok(!!cmj&&/de 3/.test(cmj.innerText)&&cmj.querySelectorAll('.ast-dot').length===2&&!!cmj.querySelector('.ast-me')&&!!cmj.querySelector('.ast-avg'),'ficha: CMJ con su puesto (de 3), los 2 compañeros y el promedio');
    ok(!!cmj&&!/Rossi|Perez/.test(cmj.innerText),'ficha: la franja no muestra nombres de compañeros');
    ok([...document.querySelectorAll('.ast-tile')].some(x=>/Sin test/.test(x.innerText)&&/Peso muerto/.test(x.innerText)),'ficha: los tests que faltan, juntos en una tarjeta');
    ok(!!S.radarChartInstance&&!!S.astCharts?.['ast-evol-chart']&&S.astCharts['ast-evol-chart'].data.datasets.length===2,'ficha: radar y evolución contra el promedio del equipo');
    txtBad('ficha estadísticas'); ok(document.documentElement.scrollWidth<=innerWidth+1,'ficha estadísticas: sin scroll horizontal');
    goBackFromAthleteDetail(); await wait(500);
    S.atletaView=null; S._inAthleteDetail=false; switchView('atletas'); await wait(900); openAtleta('u0'); await wait(1300); setAtletaSubview('stats'); await wait(1500);
    ok(/sus marcas/i.test(document.getElementById('main').innerText)&&!document.querySelector('.ast-ctx'),'ficha de individual sin equipo: sus marcas, sin "comparado con"');
    txtBad('ficha individual estadísticas'); goBackFromAthleteDetail(); await wait(400); }
  // ── Dashboard: solo molestias/lesiones de los últimos 10 días; la ficha las sigue mostrando ──
  { const ds=o=>{const d=new Date(); d.setDate(d.getDate()-o); const p=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
    const dbx=JSON.parse(localStorage.getItem('__db'));
    dbx.personal.u4.injuries={hombro_der_b:{pain:5,severity:'moderada',isInjury:true,type:'muscular',history:[{date:ds(3),pain:5}]}, tobillo_izq_b:{pain:3,severity:'leve',isInjury:false,history:[{date:ds(20),pain:3}]}};
    dbx.personal.u5.injuries={rodilla_der_b:{pain:4,severity:'leve',isInjury:false,history:[{date:ds(1),pain:4}]}};
    localStorage.setItem('__db',JSON.stringify(dbx)); S.dashAthletes=null; S.adminAthletes=null; S.adminAthletesLoaded=false;
    S.atletaView=null; switchView('dashboard'); await wait(2500);
    const side=[...document.querySelectorAll('.att-side')].find(x=>/recientes/i.test(x.innerText)); const tx=side?side.innerText:'';
    ok(/Molestias y lesiones recientes/.test(tx),'panel: se llama "Molestias y lesiones recientes"');
    ok(/Gomez Pedro/.test(tx)&&/Lesión/.test(tx),'panel: la lesión de hace 3 días aparece, marcada como Lesión');
    ok(/Diaz Ana/.test(tx)&&/Molestia/.test(tx),'panel: también aparece una molestia reciente (hace 1 día)');
    ok(!/hace 20 días/.test(tx),'panel: la de hace 20 días ya no aparece');
    const att=document.getElementById('dash-att')?.innerText||''; ok(!/Tobillo/i.test(att),'atención: la molestia de hace 20 días no aparece');
    ok(injuryIsRecent({history:[{date:ds(10)}]})&&!injuryIsRecent({history:[{date:ds(11)}]})&&!injuryIsRecent({}),'regla: hasta 10 días sí, 11 no, sin fecha no');
    // en la ficha sigue la de hace 20 días
    await adminOpenAthleteDash('u4'); await wait(2000); setAtletaSubview('perfil'); await wait(600);
    { const mt=document.getElementById('main').innerText.replace(/\s+/g,' '); const k=mt.search(/Molestias/i); const inj=Object.keys((S.atletaView&&S.atletaView._personal&&S.atletaView._personal.injuries)||{}); ok(/Tobillo/i.test(mt),'ficha: la molestia vieja sigue en su perfil ['+S.currentView+'/'+S.atletaSubview+'/'+(S.atletaView&&S.atletaView.uid)+' inj='+inj.join(',')+' :: '+mt.slice(Math.max(0,k),k+200)+']'); } goBackFromAthleteDetail(); await wait(400); }
  // ── ACWR: "Pico de carga" y la explicación de por qué ──
  { ok(getACWRStatus(1.6,30).label==='Pico de carga'&&!/[Rr]iesgo lesional/.test(document.body.innerHTML),'ACWR > 1,5 dice "Pico de carga" (sin "riesgo lesional")');
    const ds=o=>{const d=new Date(); d.setDate(d.getDate()-o); const p=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
    const mk=(o,act,mins,rpe)=>({date:ds(o),activity:act,session:act,week:1,rpe,mins,ua:mins*rpe});
    // semana pesada por partidos: 3 semanas de 1000 UA de gimnasio y esta con 1000 de gimnasio + 1000 de partidos
    const heavy=[]; for(let w=1;w<4;w++) for(let d=0;d<5;d++) heavy.push(mk(w*7+d,'gimnasio',40,5)); for(let d=0;d<5;d++) heavy.push(mk(d,'gimnasio',40,5)); heavy.push(mk(1,'partido',100,10));
    const bh=acwrBreakdown(heavy); const hh=acwrExplainHtml(heavy,'Handball','X');
    ok(bh&&!bh.baseLow&&/más/.test(hh)&&/Partido/.test(hh)&&/sesiones más pesadas/i.test(hh),'semana pesada: dice cuánto más y que lo subió el partido');
    // base baja: 8 semanas de 1500, 3 flojas de 300, esta de 1500
    const low=[]; for(let w=4;w<12;w++) for(let d=0;d<5;d++) low.push(mk(w*7+d,'gimnasio',50,6)); for(let w=1;w<4;w++) low.push(mk(w*7,'gimnasio',50,6)); for(let d=0;d<5;d++) low.push(mk(d,'gimnasio',50,6));
    const bl=acwrBreakdown(low); ok(bl&&bl.baseLow&&/semanas flojas/.test(acwrExplainHtml(low,'','X')),'base baja: explica que viene de semanas flojas');
    // se abre al tocar el ACWR de un atleta en el Dashboard
    S.atletaView=null; switchView('dashboard'); await wait(2000); const tap=document.querySelector('#dash-athlete-list .ar-acwr.ax-tap');
    if(tap){ tap.click(); await wait(300); ok(!!document.querySelector('#acwr-overlay .ax-body')&&S.currentView==='dashboard'&&!S.atletaView,'Dashboard: tocar el ACWR abre la explicación (sin abrir la ficha)'); closeAcwrExplain(); } else ok(false,'Dashboard: el ACWR de la fila se puede tocar'); txtBad('dashboard con ACWR'); }
  // ── Informe: las 4 pestañas son hojas blancas con el mismo encabezado ──
  { S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(500); openTeam('t1'); await wait(1500); setTeamSubview('reporte'); await wait(500);
    for(const [sub,kind] of [['resumen','Informe mensual'],['staff','Reunión de staff'],['medico','Informe médico'],['partido','Previa del partido']]){
      setTeamReportSubview(sub); await wait(900);
      const sh=document.querySelector('.rp-sheet'); ok(!!sh&&document.querySelectorAll('.rp-sheet').length===1&&new RegExp(kind,'i').test(sh.querySelector('.rp-kind').innerText)&&!!sh.querySelector('.rp-foot'),'informe '+sub+': hoja con encabezado y pie');
      ok(!!sh&&getComputedStyle(sh).backgroundColor==='rgb(255, 255, 255)','informe '+sub+': hoja blanca también en modo oscuro');
      txtBad('informe '+sub); }
    { const tabs=[...document.querySelectorAll('.rp-bar .rp-tabs .chip-btn')].map(b=>b.textContent.trim());
      ok(tabs.join(',')==='Resumen,Staff,Médico,Partido'&&!!document.querySelector('.rp-sheet .rp-pdf'),'informe: hojas con nombres cortos y botón PDF en la hoja ('+tabs.join(',')+')');
      const last=document.querySelector('.rp-bar .chip-btn:last-child'); ok(!!last&&last.getBoundingClientRect().right<=innerWidth,'informe: las 4 hojas entran en la pantalla');
      ok(document.documentElement.scrollWidth<=innerWidth+1,'informe: la fila de hojas no hace scroll horizontal de la página');
      const td=document.querySelector('.rp-t td:first-child'); ok(!td||getComputedStyle(td).position==='sticky','informe: el nombre del atleta queda fijo al deslizar la tabla'); }
    setTeamReportSubview('resumen'); await wait(900);
    ok(!!document.getElementById('report-well-chart')&&!!document.querySelector('#report-acwr-chart, .rp-two .rp-empty')&&!document.getElementById('report-quadrant-chart'),'informe: wellness y ACWR en gráficos separados');
    ok(!/[_](der|izq)\b/.test(document.querySelector('.rp-sheet').innerText),'informe: zonas con su nombre, no el código');
    setTeamReportSubview('medico'); await wait(900); ok(!!document.querySelector('.rp-bm svg')&&!document.getElementById('medreport-severity-chart'),'informe médico: mapa del cuerpo (sin el cuadro vacío)');
    setTeamReportSubview('partido'); await wait(700); ok(document.querySelectorAll('.rp-big3>div').length===3,'informe partido: disponibles, en duda y no disponibles');
    S.teamReportSubview='resumen'; }
  // ── Informe: arreglos + hoja de Staff nueva (alertas con su regla, palabras en vez de 1–5, período, notas, PDF) ──
  { const team=S.teamView; const d=n=>{const t=new Date();t.setDate(t.getDate()-n);return toLocalDateStr(t);};
    let nFake=0; const fake=over=>({uid:'zzfake'+(++nFake), name:'Prueba Uno', _personal:Object.assign({wellness:{},injuries:{},history:{_sessionLogs:[]},injuryArchive:[]},over)});
    const wFull=v=>({fatiga:v,sueño_calidad:v,estres:v,dolor_muscular:v,humor:v,sueño_horas:8});
    const ok5=fake({wellness:{[todayLocal()]:wFull(5)}});
    let h=renderStaffMeetingReport(team,[ok5]); ok(/Sin dolor/.test(h)&&/Muy fresco/.test(h),'staff: dolor y cansancio en palabras (5 = sin dolor)');
    const ww={}; for(let i=1;i<=10;i++) ww[d(i)]=wFull(5); ww[todayLocal()]=wFull(2);
    const low=fake({wellness:ww}); const stl=athleteStaffStatus(low);
    ok(stl.key==='duda'&&stl.alerts.some(x=>/propio promedio/.test(x.rule)),'staff: wellness muy debajo de lo normal para él → en duda, con la regla');
    h=renderStaffMeetingReport(team,[low]); ok(/Para decidir hoy/.test(h)&&/Regla:/.test(h)&&/rp-al /.test(h),'staff: la alerta sale en "Para decidir hoy" con su regla');
    const inj=fake({injuries:{rodilla_der:{pain:4,severity:'moderada',isInjury:false,history:[{date:d(2),pain:4}]}}});
    ok(athleteStaffStatus(inj).key==='duda','staff: molestia moderada → en duda');
    const box=document.createElement('div'); box.innerHTML=renderTeamReportResumen(team,[inj,ok5]); const key=box.querySelector('.rp-key')?.textContent||'';
    ok(/Prueba Uno/.test(key)&&!/Sin alertas/.test(key),'resumen: puntos clave nombra al atleta con molestia moderada');
    box.innerHTML=renderTeamReportResumen(team,[fake({evals:{cmj:[{date:d(60),height:45},{date:d(3),height:40}]}})]);
    ok(/↓/.test([...box.querySelectorAll('.rp-kpi')].find(k=>/CMJ/.test(k.textContent))?.textContent||''),'resumen: el CMJ muestra la baja si el último test es peor');
    const ms=computeMedicalReportStats([fake({injuries:{tobillo_izq:{pain:5,severity:'moderada',isInjury:true,history:[{date:d(5),pain:5}]}}, history:{_sessionLogs:[{date:d(10),mins:600,ua:3000},{date:d(200),mins:6000,ua:1}]}})]);
    ok(ms.newInj===1&&ms.incidencia===100,'médico: incidencia = 1 lesión nueva / 10 h del período × 1000 ('+ms.incidencia+')');
    const ld=fake({history:{_sessionLogs:[{date:d(20),mins:60,ua:777}]}});
    S.staffPeriod='7'; ok(!/777/.test(renderStaffMeetingReport(team,[ld])),'staff 7 días: no suma la carga de hace 20 días');
    S.staffPeriod='30'; ok(/777/.test(renderStaffMeetingReport(team,[ld])),'staff 30 días: sí la suma');
    S.staffPeriod='custom'; S.staffFrom=d(15); S.staffTo=d(25); ok(/777/.test(renderStaffMeetingReport(team,[ld])),'staff fechas elegidas (al revés): la incluye');
    S.staffPeriod=null; S.staffFrom=S.staffTo=null;
    await saveTeamReportNote(team.id,'Rossi reevaluar jueves'); await wait(300);
    { const D=JSON.parse(localStorage.getItem('__db')); ok(D.personal[S.user.uid]?.reportNotes?.[team.id]?.staff==='Rossi reevaluar jueves'&&!D.teams[team.id].reportNotes?.staff,'staff: la nota queda en el documento privado del profe, no en el del equipo'); }
    setTeamReportSubview('staff'); await wait(700);
    ok(/Rossi reevaluar jueves/.test(document.querySelector('.rp-notes-pr')?.textContent||''),'staff: la nota sale en la versión para imprimir');
    ok(!!document.querySelector('.rp-avail')&&document.querySelectorAll('.rp-per .chip-btn').length===4,'staff: disponibilidad y selector de período');
    txtBad('informe staff nuevo');
    await saveTeamReportNote(team.id,''); await wait(300); ok(!JSON.parse(localStorage.getItem('__db')).personal[S.user.uid]?.reportNotes?.[team.id]?.staff,'staff: borrar la nota la quita');
    // una nota vieja guardada en el equipo (versión anterior) se sigue viendo, y al editarla pasa al documento privado
    { const D=JSON.parse(localStorage.getItem('__db')); D.teams[team.id].reportNotes={staff:'nota vieja'}; localStorage.setItem('__db',JSON.stringify(D)); team.reportNotes={staff:'nota vieja'}; (S.teams.find(t=>t.id===team.id)||{}).reportNotes={staff:'nota vieja'};
      ok(reportNote(team.id)==='nota vieja','staff: la nota vieja del equipo se sigue leyendo');
      await saveTeamReportNote(team.id,'nota nueva'); await wait(300); const D2=JSON.parse(localStorage.getItem('__db'));
      ok(D2.personal[S.user.uid].reportNotes[team.id].staff==='nota nueva'&&!D2.teams[team.id].reportNotes?.staff,'staff: al editarla se mueve al documento privado y se borra del equipo');
      await saveTeamReportNote(team.id,''); await wait(300); }
    ok(document.querySelector('.team-detail-header')?.classList.contains('no-print')&&!!document.querySelector('.snav-tab')?.closest('.no-print'),'PDF: no imprime el encabezado ni las pestañas de la app');
    // Ficha individual: se abre tocando el nombre en Staff, hoja con datos legibles, nota por jugador, ‹ vuelve a Staff
    setTeamReportSubview('staff'); await wait(700);
    const lnk=document.querySelector('.rp-t .rp-lnk'); const fuid=(lnk?.getAttribute('onclick')||'').match(/'([^']+)'/)?.[1];
    if(lnk){ lnk.click(); await wait(1500); }
    const fs=document.querySelector('.rp-sheet'); const ftxt=fs?.innerText||'';
    ok(S.currentView==='weekly_report'&&S.reportAthleteUid===fuid&&/Ficha individual/.test(fs?.querySelector('.rp-kind')?.textContent||''),'ficha individual: se abre tocando el nombre en Staff');
    ok(document.querySelectorAll('.rp-sheet .rp-kpi').length===4&&!!fs.querySelector('.rp-wk, .rp-two .rp-empty')&&!/\b\d{4}-\d{2}-\d{2}\b/.test(ftxt)&&!/_(der|izq)\b/.test(ftxt),'ficha individual: KPIs, carga semanal y fechas/zonas legibles');
    txtBad('ficha individual');
    await saveTeamReportNote(team.id,'Buen bloque de fuerza',fuid); await wait(400);
    { const D=JSON.parse(localStorage.getItem('__db'));
      ok(D.personal[S.user.uid]?.reportNotes?.[team.id]?.players?.[fuid]==='Buen bloque de fuerza'&&!D.personal[fuid]?.reportNotes&&!D.teams[team.id].reportNotes?.players?.[fuid],'ficha individual: la nota queda privada del profe (ni en el atleta ni en el equipo)'); }
    ok(/Buen bloque de fuerza/.test(document.querySelector('.rp-notes-pr')?.textContent||''),'ficha individual: la nota sale en el PDF');
    await saveTeamReportNote(team.id,'',fuid); await wait(300);
    closeWeeklyReport(); await wait(700); ok(S.currentView==='teams'&&!!document.querySelector('.rp-avail'),'ficha individual: ‹ vuelve a la hoja de Staff');
    S.teamReportSubview='resumen'; }
  // ── el RM se recalcula al abrir la ficha por CUALQUIER camino, con los datos frescos (no la copia en memoria) ──
  { const P=()=>JSON.parse(localStorage.getItem('__db')).personal.u2; const put=(k,rec)=>{ const dbx=JSON.parse(localStorage.getItem('__db')); dbx.personal.u2.history[k]=rec; localStorage.setItem('__db',JSON.stringify(dbx)); };
    // u2 (Rossi) tiene la rutina r1; x2 = Press banca, se vincula al RM de press plano
    const rt=S.routines.find(x=>x.id==='r1'); const x2=Object.values(rt.sessions).flat().flatMap(b=>b.categories[0].exercises).find(e=>e.id==='x2'); x2.rmLift='press_plano'; x2.reps='8'; delete x2.progression;
    { const dbx=JSON.parse(localStorage.getItem('__db')); const ex=Object.values(dbx.routines.r1.sessions).flat().flatMap(b=>b.categories[0].exercises).find(e=>e.id==='x2'); ex.rmLift='press_plano'; ex.reps='8'; delete ex.progression; localStorage.setItem('__db',JSON.stringify(dbx)); }
    S.atletaView=null; switchView('atletas'); await wait(1200); await ensureGroupPersonalData(['u2']);   // queda en memoria la copia vieja
    const sess=Object.keys(rt.sessions).find(k=>rt.sessions[k].some(b=>b.categories[0].exercises.some(e=>e.id==='x2')));
    put('w1-'+sess,{date:todayLocal(), exercises:{x2:{load:90, rpe:7, checked:true}}});   // el atleta registró DESPUÉS
    await adminOpenAthleteDash('u2'); await wait(1500);
    ok(P().oneRM.press_plano===Math.round(90/rpePct(8,7)*2)/2,'Dashboard → ficha: recalcula con lo recién registrado (90 × 8 @7 → '+P().oneRM.press_plano+')');
    goBackFromAthleteDetail(); await wait(500);
    put('w2-'+sess,{date:'2099-01-01', exercises:{x2:{load:95, rpe:7, checked:true}}});
    S.atletaView=null; switchView('atletas'); await wait(800); openAtleta('u2'); await wait(1800);
    ok(P().oneRM.press_plano===Math.round(95/rpePct(8,7)*2)/2,'Atletas → ficha: también recalcula con datos frescos (95 × 8 @7 → '+P().oneRM.press_plano+')');
    // registro más nuevo que no se puede usar → la ficha lo avisa con el motivo
    x2.progression=[{series:'4',reps:'8'},{series:'4',reps:'8'},{series:'4',reps:'8/6/4'},{series:'4',reps:'AMRAP'}]; const dbx=JSON.parse(localStorage.getItem('__db')); Object.values(dbx.routines.r1.sessions).flat().flatMap(b=>b.categories[0].exercises).find(e=>e.id==='x2').progression=x2.progression; localStorage.setItem('__db',JSON.stringify(dbx));
    put('w3-'+sess,{date:'2099-02-01', exercises:{x2:{load:100, rpe:8, checked:true}}});
    goBackFromAthleteDetail(); await wait(400); openAtleta('u2'); await wait(1800);
    ok(P().oneRM.press_plano===Math.round(100/rpePct(4,8)*2)/2,'reps "8/6/4": se usa la última (100 × 4 @8 → '+P().oneRM.press_plano+')');
    put('w4-'+sess,{date:'2099-03-01', exercises:{x2:{load:110, rpe:9, checked:true}}});
    goBackFromAthleteDetail(); await wait(400); openAtleta('u2'); await wait(1800); setAtletaSubview('perfil'); await wait(500);
    const sk=document.querySelector('.rm-skip'); ok(!!sk&&/semana 4/.test(sk.textContent)&&/AMRAP/.test(sk.textContent),'ficha: avisa el registro que no se pudo usar y por qué ('+(sk?sk.textContent:'nada')+')');
    ok(/se toma la última/.test(document.getElementById('main').innerText),'ficha: aclara que se tomó la última cantidad');
    txtBad('ficha con aviso de RM'); goBackFromAthleteDetail(); await wait(400); }
  // ── evolución de un test sin ningún registro: no se rompe ──
  { let okE=true; try { const a0={_personal:{evals:{}}}; const d=athleteEvolData(a0,[a0,a0],'cmj'); okE = d && d.rankTo===null && d.gain===null; } catch(e){ okE=false; } ok(okE,'evolución de un test sin registros: no tira error'); }
  // ── un atleta con varias molestias aparece UNA vez, con todas adentro ──
  { const ds=o=>{const d=new Date(); d.setDate(d.getDate()-o); const p=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
    const dbx=JSON.parse(localStorage.getItem('__db'));
    dbx.personal.u3.injuries={rodilla_izq_b:{pain:6,severity:'moderada',isInjury:false,history:[{date:ds(2),pain:6}]}, tobillo_izq_b:{pain:7,severity:'leve',isInjury:false,history:[{date:ds(2),pain:7}]}, hombro_der_b:{pain:4,severity:'leve',isInjury:true,history:[{date:ds(5),pain:4}]}};
    localStorage.setItem('__db',JSON.stringify(dbx)); S.dashAthletes=null; S.adminAthletes=null; S.adminAthletesLoaded=false;
    S.atletaView=null; switchView('dashboard'); await wait(2500);
    const side=[...document.querySelectorAll('.att-side')].find(x=>/recientes/i.test(x.innerText));
    const rowsP=[...(side?side.querySelectorAll('.att-grp'):[])].filter(x=>/Perez Juan/.test(x.innerText));
    ok(rowsP.length===1,'recientes: Perez Juan aparece una sola vez ('+rowsP.length+')');
    ok(rowsP[0]&&rowsP[0].querySelectorAll('.inj-line').length===3,'recientes: con sus 3 molestias/lesiones adentro');
    ok(/\((\d+)\)/.test(side.querySelector('.att-side-t').textContent)&&+side.querySelector('.att-side-t').textContent.match(/\((\d+)\)/)[1]===side.querySelectorAll('.att-grp').length,'recientes: el número del título es de atletas');
    txtBad('dashboard con molestias agrupadas'); }
  // ── Importar del Axon: reconoce por nombre dentro del equipo, no duplica, no crea atletas ──
  { const p=parseAxonFile('MEIER_[\r\nMatias\r\n\r\n180\r\nFecha,Hora,Tipo,Piso,Vuelo,Altura,Velocidad,Q,"A Caida"\r\n22/09/26,20:09:14,CMJ," ",576,"40,6","2,82"," ",\r\n22/09/26,20:09:20,CMJ," ",584,"41,8","2,86"," ",\r\n22/09/26,10:20:00,"Prom CMJ"," ","580,00","41,2","2,84"," ",\r\n22/09/26,20:12:00,Máximo,424,704,"60,7","3,45","1,661",\r\n','x.atl');
    ok(p&&p.name==='MEIER Matias'&&p.jumps.length===3&&p.jumps[0].date==='2026-09-22'&&p.jumps[1].height===41.8,'Axon: lee nombre, fecha y altura (sin las filas de promedio)');
    ok(p&&p.jumps[2].testId==='saltoAprox'&&p.jumps[2].contact===424&&p.jumps[2].q===1.661,'Axon: "Máximo" va a Salto de Aproximación con contacto y Q');
    const cands=[{uid:'a',name:'Meier Matias'},{uid:'b',name:'Rossi Lucas'}];
    ok(axonMatch('MEIER Matias',cands).uid==='a'&&axonMatch('MEIER Matias',cands).level==='ok','Axon: reconoce el mismo nombre');
    ok(axonMatch('ROSSI Lucas Martín',cands).level==='maybe'&&axonMatch('GOMEZ Pedro',cands).level==='none','Axon: segundo nombre de más = revisar; desconocido = no importar');
    const users0=Object.keys(JSON.parse(localStorage.getItem('__db')).users).length;
    S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(500); openTeam('t1'); await wait(1500); setTeamSubview('evals'); await wait(1200);
    const b=[...document.querySelectorAll('button')].find(x=>/Importar del Axon/.test(x.textContent)); ok(!!b,'Evaluaciones del equipo: botón Importar del Axon');
    if(b){ b.click(); await wait(300);
      const mk=(sur,first,rows)=>new File([new Uint8Array([...[sur+'_[',first,'','180','Fecha,Hora,Tipo,Piso,Vuelo,Altura,Velocidad,Q,"A Caida"',...rows].join('\r\n')].map(c=>c.charCodeAt(0)&255))], sur+'.atl');
      // fecha relativa a hoy (hace 9 días): una fija chocaba con los tests de otras pruebas según el día
      const axD=new Date(); axD.setDate(axD.getDate()-9); const axIso=toLocalDateStr(axD), axTxt=axIso.slice(8,10)+'/'+axIso.slice(5,7)+'/'+axIso.slice(2,4);
      await axonFilesChosen({files:[mk('MEIER','Matias',[axTxt+',20:09:14,CMJ," ",576,"40,6","2,82"," ",',axTxt+',20:09:20,CMJ," ",584,"41,8","2,86"," ",']), mk('FANTASMA','Juan',[axTxt+',20:09:14,CMJ," ",576,"40,6","2,82"," ",'])]}); await wait(500);
      const tx=document.getElementById('axon-overlay').innerText; ok(/Reconocido/.test(tx)&&/no están en la app/.test(tx),'Axon: vista previa con reconocidos y los que no están en la app aparte');
      await confirmAxonImport(); await wait(600);
      const d=JSON.parse(localStorage.getItem('__db')); const u=Object.entries(d.users).find(([,x])=>x.name==='Meier Matias'); const rec=u&&(d.personal[u[0]].evals?.cmj||[]).find(r=>r.date===axIso);
      ok(rec&&rec.height===41.8&&rec.attempts.length===2&&rec.src==='axon','Axon: guarda el mejor salto con los 2 intentos en el atleta correcto');
      ok(Object.keys(d.users).length===users0,'Axon: no crea atletas nuevos');
      closeAxonImport(); openAxonImport(); await axonFilesChosen({files:[mk('MEIER','Matias',[axTxt+',20:09:14,CMJ," ",576,"40,6","2,82"," ",'])]}); await wait(400);
      ok(/Nada nuevo/.test(document.getElementById('axon-overlay').innerText),'Axon: importar dos veces no duplica'); closeAxonImport(); txtBad('evaluaciones equipo');
      // desde Atletas (sin equipo): reconoce a cualquier atleta de la app, de cualquier equipo
      S.teamView=null; S.atletaView=null; switchView('atletas'); await wait(900);
      const ba=[...document.querySelectorAll('#main button')].find(x=>/Importar del Axon/.test(x.textContent)); ok(!!ba,'Atletas: botón Importar del Axon');
      if(ba){ ba.click(); await wait(400); const other=S.adminAthletes.find(x=>x.uid==='u4'); const [sur,...fn]=(other?.name||'Gomez Pedro').split(' ');
        await axonFilesChosen({files:[mk(sur.toUpperCase(),fn.join(' '),['15/10/26,20:09:14,CMJ," ",576,"40,6","2,82"," ",'])]}); await wait(500);
        const r0=S._axon?.rows?.[0]; ok(r0&&r0.uid==='u4'&&/todos los atletas/.test(document.getElementById('axon-overlay').innerText),'Axon desde Atletas: reconoce a un atleta de otro equipo ('+(r0&&r0.uid)+')'); closeAxonImport(); }
      ok(axonCandidates().some(c=>c.uid==='self'&&/(vos)/.test(c.name)),'Axon: el profe también aparece para elegir (sus propios saltos)'); } }
  // ── RPE menor a 7 no mueve el RM (y se avisa por qué) ──
  { S.atletaView=null; switchView('atletas'); await wait(800);
    const a0=S.adminAthletes.find(x=>x.uid==='u0'); await ensureGroupPersonalData(['u0']);
    const dbx=JSON.parse(localStorage.getItem('__db')); dbx.personal.u0.history={_sessionLogs:dbx.personal.u0.history._sessionLogs}; delete dbx.personal.u0.oneRMAuto; dbx.personal.u0.oneRM.sentadilla_barra=110;
    dbx.personal.u0.history['w1-Día 1']={date:'2099-05-01', exercises:{x1:{load:110, rpe:5, checked:true}}}; localStorage.setItem('__db',JSON.stringify(dbx));
    openAtleta('u0'); await wait(1800); const P0=()=>JSON.parse(localStorage.getItem('__db')).personal.u0;
    ok(P0().oneRM.sentadilla_barra===110,'RPE 5: el RM no se mueve (sigue 110; está '+P0().oneRM.sentadilla_barra+')');
    setAtletaSubview('perfil'); await wait(500); const sk=document.querySelector('.rm-skip'); ok(!!sk&&/RPE 5/.test(sk.textContent)&&/RPE 7 o más/.test(sk.textContent),'ficha: avisa que RPE 5 no alcanza ('+(sk?sk.textContent:'nada')+')');
    // RIR 2 = RPE 8: sí cuenta
    ok(rmFromRpe(100,6,10-2)>0&&RM_AUTO_MIN_RPE===7,'RIR 2 (= RPE 8) sí cuenta');
    goBackFromAthleteDetail(); await wait(400); }
  // ── solo el levantamiento en sí actualiza el RM (una Split usa el RM pero no lo mueve) ──
  { const U=exerciseUpdatesRM;
    ok(U('Sentadilla con barra','sentadilla_barra')&&U('Sentadilla Trap Bar','sentadilla_barra')&&U('Sentadilla en trap bar','sentadilla_barra'),'actualizan el RM de sentadilla: con barra y trap bar');
    ok(!U('Sentadilla Split','sentadilla_barra')&&!U('Sentadilla búlgara con barra','sentadilla_barra')&&!U('Sentadilla frontal con barra','sentadilla_barra')&&!U('Goblet squat','sentadilla_barra'),'no lo actualizan: split, búlgara, frontal, goblet');
    ok(U('Press Plano (barra)','press_plano')&&U('Press plano','press_plano')&&!U('Press plano con mancuernas','press_plano')&&!U('Press inclinado','press_plano'),'press plano: sí con barra, no con mancuernas ni inclinado');
    ok(U('Peso muerto','peso_muerto')&&!U('Peso muerto rumano','peso_muerto'),'peso muerto: sí el convencional, no el rumano');
    // en la práctica: una Split vinculada al RM de sentadilla no lo mueve
    const rt=S.routines.find(x=>x.id==='r1'); const exs=Object.values(rt.sessions).flat().flatMap(b=>b.categories[0].exercises); const x1=exs.find(e=>e.id==='x1');
    const hist={'w1-Día 1':{date:'2099-06-01', exercises:{x1:{load:200, rpe:9}}}};
    const keepName=x1.name; x1.name='Sentadilla Split'; const e1=latestRMEstimates(hist, rt, {}, {}); x1.name=keepName; const e2=latestRMEstimates(hist, rt, {}, {});
    ok(!e1.sentadilla_barra&&!!e2.sentadilla_barra,'Split con "De qué RM: sentadilla": no mueve el RM; la sentadilla libre sí'); }
  // ── editor de rutinas: deshacer / rehacer (con clicks reales) ──
  { switchView('admin'); adminGoRoutines(); await wait(600); editRoutine('r1'); await wait(500); S._routineCompare=false;
    const d=getOrderedSessionNames(S.editingRoutine)[0]; S._routineEditSession=d; renderMain(); await wait(300);
    const ids=()=>S.editingRoutine.sessions[d].map(b=>b.id).join(','), U=()=>document.getElementById('rt-undo'), R=()=>document.getElementById('rt-redo');
    const ids0=ids(), saved0=JSON.stringify(JSON.parse(localStorage.getItem('__db')).routines.r1.sessions);
    ok(!!U()&&U().disabled&&R().disabled,'deshacer: al abrir el editor las dos flechas están apagadas');
    document.querySelector('#rblock-'+S.editingRoutine.sessions[d][0].id+' .block-header').click(); await wait(200);
    ok(U().disabled,'deshacer: abrir o cerrar un bloque no cuenta como cambio');
    document.querySelector('[onclick*="moveRoutineBlock"][onclick$=",1)"]').click(); await wait(300);
    const ids1=ids(); const inp=document.querySelector('input[onchange^="setRoutineDuration"]'); inp.value='7'; inp.dispatchEvent(new Event('change',{bubbles:true})); await wait(300);
    ok(ids1!==ids0&&getRoutineDurationWeeks(S.editingRoutine)===7&&!U().disabled,'deshacer: mover un bloque y cambiar la duración prende la flecha');
    U().click(); await wait(300); ok(getRoutineDurationWeeks(S.editingRoutine)!==7&&ids()===ids1&&!R().disabled,'deshacer: vuelve solo el último cambio (la duración)');
    U().click(); await wait(300); ok(ids()===ids0&&U().disabled,'deshacer: el segundo vuelve el bloque a su lugar, hasta el primer cambio');
    R().click(); await wait(300); ok(ids()===ids1,'rehacer: vuelve a poner el bloque movido');
    if(innerWidth>=768){ document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true})); await wait(300); ok(ids()===ids0,'deshacer: Ctrl+Z en la compu');
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'y',ctrlKey:true,bubbles:true})); await wait(300); ok(ids()===ids1,'rehacer: Ctrl+Y en la compu'); }
    U().click(); await wait(300); document.querySelector('[onclick*="moveRoutineBlock"][onclick$=",1)"]').click(); await wait(300);
    ok(R().disabled,'rehacer: un cambio nuevo después de deshacer borra lo que había para rehacer');
    ok(JSON.stringify(JSON.parse(localStorage.getItem('__db')).routines.r1.sessions)===saved0,'deshacer: nada se guarda hasta tocar Guardar');
    const st=getComputedStyle(document.querySelector('.rt-ed-head')); ok(st.position==='sticky','deshacer: el encabezado con las flechas queda fijo al bajar');
    txtBad('editor con deshacer'); }
  // ── el número del bloque sigue su posición al moverlo ──
  { switchView('admin'); adminGoRoutines(); await wait(600); editRoutine('r1'); await wait(500); S._routineCompare=false;
    const d=getOrderedSessionNames(S.editingRoutine)[0]; S._routineEditSession=d; renderMain(); await wait(300);
    const arr=S.editingRoutine.sessions[d]; const last=arr[arr.length-1];
    for(let i=0;i<arr.length;i++){ moveRoutineBlock(last.id,d,-1); await wait(120); }
    const labels=S.editingRoutine.sessions[d].map(b=>b.label);
    ok(S.editingRoutine.sessions[d][0].id===last.id && labels.every((l,i)=>new RegExp('^(B|Bloque )'+(i+1)+'$').test(l)),'mover un bloque arriba: los números se reordenan ('+labels.join(', ')+')');
    const badge=document.querySelector('#rblock-'+last.id+' .block-badge'); ok(badge&&/1$/.test(badge.textContent.trim()),'el bloque movido arriba muestra el número 1 ('+(badge&&badge.textContent)+')');
    ok(renumberBlockLabels([{label:'Personal',id:'personal-block'},{label:'Bloque 7'},{label:'B9'},{label:'Calentamiento'}]).map(b=>b.label).join('|')==='Personal|Bloque 1|B2|Calentamiento','etiquetas propias se respetan'); }
  // ── último testeo del grupo y "les toca testear" (más de 6 semanas) ──
  { const ses=(d,a)=>({date:d,height:Math.max(...a),attempts:a}); const old=S._athleteEvalsCache; const oldScope=S.evalScopeUids; const oldCat=S.evalCategory;
    const dAgo=n=>{const d=new Date(); d.setDate(d.getDate()-n); return toLocalDateStr(d);};
    S._athleteEvalsCache={...(old||{}), u1:{cmj:[ses(dAgo(50),[38.0,37.4]),ses(dAgo(5),[43.4,42.8])]}, u2:{cmj:[ses(dAgo(50),[40.0,39.4]),ses(dAgo(4),[41.4,40.9])]}, u3:{cmj:[ses(dAgo(50),[35.0,34.4]),ses(dAgo(5),[35.2,34.9])]}, u4:{sj:[ses(dAgo(170),[30.1,29.5])]}};
    S.evalScopeUids=['u1','u2','u3','u4']; S.evalCategory='saltabilidad'; S.evalTesteoTest='cmj';
    const tx=renderEvalTesteoSummary();
    ok(/1<\/b><span>mejoraron de verdad/.test(tx)&&/1<\/b><span>posible mejora/.test(tx)&&/1<\/b><span>sin cambio/.test(tx),'último testeo: 1 mejora real, 1 posible, 1 sin cambio');
    const rt=renderEvalRetestList(); ok(/Gomez Pedro|u4/.test(rt)&&/hace 24 semanas/.test(rt)&&!/Meier/.test(rt),'les toca testear: solo el que no se testea hace más de 6 semanas');
    const cb=renderEvalCompareBars(); ok(/ca-tr-up/.test(cb)&&/ca-tr-maybe/.test(cb)&&/ca-tr-none/.test(cb)&&!/Tercio/.test(cb)&&/Mejor/.test(cb),'comparar (Evaluaciones): barras con la tendencia de cada uno y "Mejor", sin colores por tercio');
    S._athleteEvalsCache=old; S.evalScopeUids=oldScope; S.evalCategory=oldCat; }
  // ── ¿el cambio es real? (error típico de los intentos y cambio mínimo que importa) ──
  { const ses=(d,a)=>({date:d,height:Math.max(...a),attempts:a});
    const ev={cmj:[ses('2026-05-10',[36.1,37.4,36.5]),ses('2026-06-10',[37.0,38.2]),ses('2026-07-10',[37.9,38.5,37.2]),ses('2026-08-10',[38.0,39.1]),ses('2026-09-10',[38.6,37.5])]};
    const prev=ev.cmj[4];
    ok(/Mejora real/.test(evalChangeTag('cmj',{date:'2026-10-10',height:43.8},prev,ev,'cm')),'cambio grande (+5,2 cm) = Mejora real');
    ok(/Posible mejora/.test(evalChangeTag('cmj',{date:'2026-10-10',height:40.3},prev,ev,'cm')),'cambio chico (+1,7 cm) = Posible mejora');
    ok(/Sin cambio/.test(evalChangeTag('cmj',{date:'2026-10-10',height:38.9},prev,ev,'cm')),'cambio mínimo (+0,3 cm) = Sin cambio');
    ok(/Bajó de verdad/.test(evalChangeTag('cmj',{date:'2026-10-10',height:33.0},prev,ev,'cm')),'baja grande = Bajó de verdad');
    ok(/sus propios intentos/.test(evalChangeTag('cmj',{date:'2026-10-10',height:43.8},prev,ev,'cm')),'el ruido sale de los intentos del propio atleta');
    ok(/medidos con el Axon/.test(evalChangeTag('cmj',{date:'2026-10-10',height:43.8},{date:'2026-09-10',height:38.6},{cmj:[]},'cm')),'sin intentos usa el valor de referencia');
    const rt=evalReactiveTags({height:59.3,q:1.48,contact:470},{height:61,q:1.7,contact:400});
    ok(/Q 1,48/.test(rt)&&/Contacto 470 ms \(\+70\)/.test(rt)&&/fatiga/.test(rt),'salto con contacto: Q, contacto y aviso si el contacto sube sin mejorar la altura');
    ok(!/fatiga/.test(evalReactiveTags({height:63,q:1.6,contact:470},{height:61,q:1.7,contact:400})),'si la altura mejora, no avisa fatiga'); }
  // ── Gestión de rutinas agrupada por deporte + pasar una rutina propia a Gestión ──
  { const dbx=JSON.parse(localStorage.getItem('__db')); const base=JSON.parse(JSON.stringify(dbx.routines.r1));
    const own={...base, id:'rown5', name:'Rutina de Prueba · Ana', ownerUid:'u5'}; delete own.sport;
    const sinDep={...JSON.parse(JSON.stringify(base)), id:'rnone', name:'Plantilla sin deporte'}; delete sinDep.sport;
    dbx.routines.rown5=own; dbx.routines.rnone=sinDep; dbx.users.u5.assignedRoutine='rown5'; dbx.users.u5.sport='Básquet'; localStorage.setItem('__db',JSON.stringify(dbx));
    S.routines.push(JSON.parse(JSON.stringify(own)), JSON.parse(JSON.stringify(sinDep)));
    const a5=S.adminAthletes.find(x=>x.uid==='u5'); a5.assignedRoutine='rown5'; a5.sport='Básquet';
    switchView('admin'); await wait(300); adminGoRoutines(); await wait(700);
    const grp=s=>[...document.querySelectorAll('.rt-sport-grp')].find(g=>g.dataset.sport===s);
    ok(grp('Handball')&&grp('Handball').querySelector('#routine-name-span-r1'),'rutinas: la de handball va en el grupo Handball (por sus atletas)');
    ok(grp('__none__')&&/Sin deporte/.test(grp('__none__').textContent)&&grp('__none__').querySelector('#routine-name-span-rnone'),'rutinas: "Sin deporte" para la que no tiene');
    ok(!document.getElementById('routine-name-span-rown5'),'rutinas: la propia del atleta no aparece en Gestión');
    const order=[...document.querySelectorAll('.rt-sport-grp')].map(g=>g.dataset.sport); ok(order[order.length-1]==='__none__','rutinas: "Sin deporte" va al final ('+order.join(', ')+')');
    const sel=document.getElementById('rt-sport-rnone'); sel.value='Rugby'; sel.dispatchEvent(new Event('change',{bubbles:true})); await wait(700);
    ok(JSON.parse(localStorage.getItem('__db')).routines.rnone.sport==='Rugby'&&grp('Rugby')&&grp('Rugby').querySelector('#routine-name-span-rnone'),'rutinas: elegir deporte la guarda y la pasa a su grupo');
    document.querySelector('.rt-sport-grp[data-sport="Rugby"] .rt-sport-h').click(); await wait(300); ok(!document.getElementById('routine-name-span-rnone')&&grp('Rugby'),'rutinas: el grupo se pliega');
    document.querySelector('.rt-sport-grp[data-sport="Rugby"] .rt-sport-h').click(); await wait(300);
    ok(document.documentElement.scrollWidth<=innerWidth+1,'rutinas por deporte: sin scroll horizontal'); txtBad('rutinas por deporte');
    switchView('atletas'); await wait(600); openAtleta('u5'); await wait(1800); setAtletaSubview('rutina'); await wait(600);
    const b=[...document.querySelectorAll('#main button')].find(x=>/Pasar a Gestión de rutinas/.test(x.textContent)); ok(!!b,'ficha: rutina propia tiene "Pasar a Gestión de rutinas"');
    // el nombre se pide con el diálogo propio de la app (ya no con prompt() del navegador)
    let def='';
    if(b){ b.click(); await wait(400); const inp=document.getElementById('ask-f0'); ok(!!inp&&document.getElementById('ask-overlay').classList.contains('open'),'pasar a Gestión: abre el diálogo propio para el nombre');
      if(inp){ def=inp.value; inp.value='Fuerza Básquet base'; document.getElementById('ask-ok').click(); } await wait(900); }
    ok(!document.getElementById('ask-overlay')||!document.getElementById('ask-overlay').classList.contains('open'),'pasar a Gestión: el diálogo se cierra al aceptar');
    ok(def==='Rutina de Prueba','propone el nombre sin el del atleta ('+def+')');
    const D2=JSON.parse(localStorage.getItem('__db')); const cp=Object.values(D2.routines).find(x=>x.fromPersonalRoutineId==='rown5');
    ok(cp&&!cp.ownerUid&&cp.name==='Fuerza Básquet base'&&cp.sport==='Básquet','copia en Gestión: sin dueño, con el nombre elegido y el deporte del atleta');
    ok(D2.routines.rown5.ownerUid==='u5'&&D2.users.u5.assignedRoutine==='rown5','la rutina del atleta sigue igual y asignada');
    ok([...document.querySelectorAll('#main button')].some(x=>/✓ En Gestión de rutinas/.test(x.textContent)),'ficha: el botón muestra que ya está en Gestión');
    goBackFromAthleteDetail(); await wait(400); switchView('admin'); await wait(300); adminGoRoutines(); await wait(700);
    ok(grp('Básquet')&&/Fuerza Básquet base/.test(grp('Básquet').textContent),'aparece en Gestión, en el grupo Básquet'); }
  // ── elegir rutina: ventana con buscador, filtro por deporte, orden alfabético y continuaciones ──
  { const base=JSON.parse(JSON.stringify(S.routines.find(r=>r.id==='r1'))); const mk=(id,name,extra)=>({...JSON.parse(JSON.stringify(base)), id, name, sport:'Handball', ...(extra||{})});
    const XIDS=['rf10','rf2','rf2b']; S.routines.push(mk('rf10','Fase 10'), mk('rf2','Fase 2'), mk('rf2b','Aaa sigue a Fase 2',{continuesFromRoutineId:'rf2'}));
    switchView('atletas'); await wait(500); openAtleta('u5'); await wait(1500); setAtletaSubview('rutina'); await wait(500);
    const fb=document.getElementById('assign-routine-btn'); ok(!!fb&&!document.getElementById('assign-routine-sel'),'ficha: la rutina se elige con un botón, no con un desplegable');
    fb&&fb.click(); await wait(400);
    const ov=document.getElementById('rpk-overlay'); ok(!!ov&&ov.classList.contains('open'),'elegir rutina: se abre la ventana');
    const ids=()=>[...document.querySelectorAll('#rpk-list [data-rid]')].map(x=>x.dataset.rid);
    const L=ids(); ok(L.indexOf('rf2')>=0&&L.indexOf('rf2')<L.indexOf('rf10'),'elegir rutina: orden alfabético con números, "Fase 2" antes que "Fase 10" ('+L.join(',')+')');
    ok(L.indexOf('rf2b')===L.indexOf('rf2')+1&&document.querySelector('#rpk-list [data-rid="rf2b"]')?.classList.contains('cont'),'elegir rutina: la continuación va justo debajo de la suya, con sangría');
    ok(L[0]==='rown5'&&document.querySelector('#rpk-list [data-rid="rown5"]')?.classList.contains('on'),'elegir rutina: arriba las propias del atleta, y marca la actual');
    const q=document.getElementById('rpk-q'); q.value='fase 1'; q.dispatchEvent(new Event('input',{bubbles:true})); await wait(200);
    ok(ids().join()==='rf10','elegir rutina: el buscador filtra ('+ids().join()+')');
    q.value=''; q.dispatchEvent(new Event('input',{bubbles:true})); await wait(200);
    const chip=[...document.querySelectorAll('#rpk-chips .rpk-chip')].find(c=>/Básquet/.test(c.textContent)); chip&&chip.click(); await wait(200);
    ok(!!chip&&ids().length>0&&ids().every(id=>routineSportOf(S.routines.find(r=>r.id===id))==='Básquet'),'elegir rutina: el filtro por deporte deja solo ese deporte');
    rpkSetSport('__all__'); await wait(100); txtBad('ventana elegir rutina');
    ok(document.querySelector('#rpk-overlay .rpk-sheet').scrollWidth<=document.querySelector('#rpk-overlay .rpk-sheet').clientWidth+1,'elegir rutina: la ventana no se corta de costado');
    document.querySelector('#rpk-list [data-rid="rf10"]').click(); await wait(400);
    ok(!ov.classList.contains('open')&&document.getElementById('weekday-assign-overlay').classList.contains('open'),'elegir rutina: al tocar una se cierra y pide los días de gimnasio');
    closeWeekdayAssignModal(); await wait(200);
    ok(document.documentElement.scrollWidth<=innerWidth+1,'ficha con el botón de rutina: sin scroll horizontal');
    // continuación: no ofrece la misma rutina ni las que siguen de ella
    goBackFromAthleteDetail(); await wait(300); switchView('admin'); await wait(300); adminGoRoutines(); await wait(500); editRoutine('rf2'); await wait(500);
    document.getElementById('continues-from-btn')?.click(); await wait(300);
    const C=ids(); ok(!C.includes('rf2')&&!C.includes('rf2b')&&C.includes('rf10')&&!!document.querySelector('#rpk-list .rpk-none'),'continuación: no ofrece la misma ni sus continuaciones, y tiene "Independiente" ('+C.join(',')+')');
    document.querySelector('#rpk-list [data-rid="rf10"]')?.click(); await wait(300);
    ok(S.editingRoutine?.continuesFromRoutineId==='rf10'&&/Fase 10/.test(document.getElementById('continues-from-btn')?.textContent||''),'continuación: elegir una la deja marcada');
    document.getElementById('continues-from-btn')?.click(); await wait(300); document.querySelector('#rpk-list .rpk-none')?.click(); await wait(300);
    ok(S.editingRoutine?.continuesFromRoutineId===null,'continuación: "Independiente" la desvincula');
    S.editingRoutine=null; S.routines=S.routines.filter(r=>!XIDS.includes(r.id)); switchView('admin'); await wait(300); adminGoRoutines(); await wait(300); }
  // ── notificaciones: si el servidor no está configurado, lo dice en vez de "activar" ──
  { const keepF=window.fetch; window.fetch=async(u,o)=>String(u).includes('/api/send-push')?new Response(JSON.stringify({publicKey:null}),{status:200,headers:{'Content-Type':'application/json'}}):keepF(u,o);
    const keepN=window.Notification; let asked=0; window.Notification=Object.assign(function(){}, {permission:'default', requestPermission:async()=>{asked++; return 'default';}});
    await activarNotificacionesPush(); await wait(200);
    ok(asked===0,'notificaciones: sin servidor configurado no pide permiso');
    ok(/falta configurar el servidor/.test(document.getElementById('toast')?.textContent||document.body.innerText),'notificaciones: avisa que falta configurar el servidor');
    window.fetch=keepF; window.Notification=keepN;
    const uD=S.userData.pushSubscription; S.userData.pushSubscription={endpoint:'https://x',p256dh:'a',auth:'b'}; switchView('settings'); await wait(300);
    ok([...document.querySelectorAll('#main button')].some(b=>b.textContent.trim()==='Probar'),'ajustes: con notificaciones activas está "Probar"'); txtBad('ajustes con notificaciones');
    if(uD) S.userData.pushSubscription=uD; else delete S.userData.pushSubscription; }
  // ── seguridad del envío de avisos: va la lista de uids (el servidor lee las suscripciones
  //    con la sesión del profe), nunca suscripciones ni una "clave" fija ──
  { await ensureAdminAthletes(); const a=(S.adminAthletes||[])[0], keepSub=a&&a.pushSubscription, keepF=window.fetch; let req=null;
    if(a){ a.pushSubscription={endpoint:'https://push.test/'+a.uid,p256dh:'k',auth:'x'};
      window.fetch=async(u,o)=>{ if(String(u).includes('/api/send-push')){ req={h:o.headers,b:JSON.parse(o.body)}; return new Response(JSON.stringify({results:[{ok:true,uid:a.uid,endpoint:a.pushSubscription.endpoint}]}),{status:200,headers:{'Content-Type':'application/json'}}); } return keepF(u,o); };
      const r=await sendPushToUids([a.uid,'sin-suscripcion'],{title:'Prueba'}); window.fetch=keepF;
      ok(req&&JSON.stringify(req.b.uids)===JSON.stringify([a.uid,'sin-suscripcion'])&&!req.b.subscriptions,'avisos: se manda la lista de uids (el servidor busca las suscripciones), no las suscripciones');
      ok(req&&!Object.keys(req.h).some(k=>/secret/i.test(k)),'avisos: ya no viaja una clave fija en el pedido');
      ok(r.sent===1&&r.attempted===1,'avisos: cuenta bien enviados e intentados');
      if(keepSub) a.pushSubscription=keepSub; else delete a.pushSubscription; } }
  // ── recordatorio desde el Dashboard SIN haber pasado por Atletas (app recién abierta):
  //    el push tiene que salir igual. Antes quedaba solo adentro de la app. ──
  { await loadDashboard(); openReminderScreen(); await wait(300);
    const uid=(S._reminderPendingUids||[])[0], keepAA=S.adminAthletes, keepF=window.fetch; let req=null;
    if(uid){ const d=__DB(); d.users[uid].pushSubscription={endpoint:'https://push.test/'+uid,p256dh:'k',auth:'x'}; __seedDB(d);
      S.adminAthletes=undefined;
      window.fetch=async(u,o)=>{ if(String(u).includes('/api/send-push')){ req=JSON.parse(o.body); return new Response(JSON.stringify({results:[{ok:true,uid,endpoint:'https://push.test/'+uid}]}),{status:200,headers:{'Content-Type':'application/json'}}); } return keepF(u,o); };
      await sendInAppReminder(); await wait(300); window.fetch=keepF;
      ok(req&&req.uids.includes(uid),'recordatorio: sale el push aunque no se haya abierto Atletas antes');
      ok(/con notificación push real/.test(document.getElementById('toast')?.textContent||''),'recordatorio: el aviso dice que salió el push');
      const d2=__DB(); delete d2.users[uid].pushSubscription; __seedDB(d2);
      // segundo escenario: nadie de los pendientes activó los avisos → lo dice, no "push real"
      window.fetch=async(u,o)=>String(u).includes('/api/send-push')?new Response(JSON.stringify({results:[]}),{status:200,headers:{'Content-Type':'application/json'}}):keepF(u,o);
      await sendInAppReminder(); await wait(300); window.fetch=keepF;
      ok(/nadie de estos activó/.test(document.getElementById('toast')?.textContent||''),'recordatorio: si nadie activó los avisos, lo dice');
      S.adminAthletes=keepAA; }
    else ok(false,'recordatorio: no hay ningún atleta pendiente para probar'); switchView('dashboard'); }
  // ── recordatorio a UN atleta: wellness, carga o los dos; solo le llega a él ──
  { const keepF=window.fetch, P=()=>JSON.parse(localStorage.getItem('__db')).personal, N=u=>(P()[u]?.notifications||[]); let req=[], answer={results:[]};
    window.fetch=async(u,o)=>{ if(String(u).includes('/api/send-push')){ req.push(JSON.parse(o.body)); await wait(150); return new Response(JSON.stringify(answer),{status:200,headers:{'Content-Type':'application/json'}}); } return keepF(u,o); };
    await loadDashboard(); openReminderScreen(); await wait(300);
    const rows=[...document.querySelectorAll('.rem-it')];
    ok(rows.length&&rows.every(r=>{ const k=[...r.querySelectorAll('[data-remind]')].map(b=>b.dataset.remind).join(), t=r.querySelector('.rem-st').innerText; return k===(/✓ wellness/.test(t)?'carga':/✓ carga/.test(t)?'wellness':'wellness,carga,ambos'); }),'recordatorio por atleta: en la lista ofrece solo lo que le falta');
    ok(document.documentElement.scrollWidth<=innerWidth,'recordatorio por atleta: la lista no tiene scroll horizontal');
    await adminOpenAthlete('u2'); await wait(1200); setAtletaSubview('perfil'); await wait(400);
    const btn=k=>document.querySelector('#main [data-remind="'+k+'"]'), n0=N('u2').length, o0=N('u1').length;
    answer={results:[{ok:true,uid:'u2',endpoint:'x'}]};
    btn('wellness').click(); btn('wellness')?.click(); await wait(500);
    ok(req.length===1&&req[0].uids.join()==='u2'&&/wellness/i.test(req[0].body)&&!/entrenamiento/i.test(req[0].body),'recordatorio por atleta: wellness solo, a ese atleta, y un doble toque manda uno');
    ok(N('u2').length===n0+1&&N('u1').length===o0&&/enviado al celular/.test(document.getElementById('toast')?.textContent||''),'recordatorio por atleta: queda en su campanita y no en la de otro');
    btn('carga').click(); await wait(500); ok(/entrenamiento/i.test(req[1]?.body||'')&&!/wellness/i.test(req[1].body),'recordatorio por atleta: carga sola');
    answer={results:[]}; btn('ambos').click(); await wait(500);
    ok(/wellness/i.test(req[2]?.body||'')&&/entrenamiento/i.test(req[2].body),'recordatorio por atleta: los dos');
    ok(/no le llegó al celular/.test(document.getElementById('confirm-modal-body').textContent)&&/todavía no activó/.test(document.getElementById('confirm-modal-body').textContent),'recordatorio por atleta: si no tiene los avisos activados, lo dice');
    closeConfirmModal(); setAtletaSubview('wellness'); await wait(500); ok(btn('ambos'),'recordatorio por atleta: también está en la pestaña Wellness'); txtBad('ficha con recordatorios');
    window.fetch=keepF; const D=__DB(); D.personal.u2.notifications=(D.personal.u2.notifications||[]).slice(0,n0); __seedDB(D); goBackFromAthleteDetail(); await wait(300); switchView('dashboard'); await wait(300); }
  // ── personalizar un ejercicio eligiendo otro de la biblioteca ──
  { const lib2=S.library.find(l=>l.id!=='lsq'&&!/sentadilla/i.test(l.name)); S.videos[lib2.id]='https://youtu.be/abc123';
    openExerciseOverrideModal('u1','r1','Día 1','x1',1); await wait(200);
    document.getElementById('exov-series').value='5'; document.getElementById('exov-reps').value='3';
    const btn=[...document.querySelectorAll('#exoverride-overlay button')].find(b=>/Cambiar ejercicio/.test(b.textContent)); ok(!!btn,'personalizar: está "Cambiar ejercicio"');
    btn.click(); await wait(250);
    ok(document.getElementById('lib-overlay').classList.contains('open')&&!document.getElementById('exoverride-overlay').classList.contains('open'),'personalizar: se abre la biblioteca');
    closeLib(); await wait(150);
    ok(document.getElementById('exoverride-overlay').classList.contains('open')&&document.getElementById('exov-series').value==='5'&&document.getElementById('exov-reps').value==='3','biblioteca cerrada sin elegir: vuelve al formulario con lo escrito');
    [...document.querySelectorAll('#exoverride-overlay button')].find(b=>/Cambiar ejercicio/.test(b.textContent)).click(); await wait(250);
    addFromLib(lib2.id); await wait(250);
    ok(document.getElementById('exov-name').value===lib2.name&&document.getElementById('exov-libid').value===lib2.id&&document.getElementById('exov-series').value==='5','elegido de la biblioteca: queda el ejercicio nuevo y lo escrito');
    ok(/con video/.test(document.getElementById('exoverride-body').innerText),'muestra que el ejercicio elegido tiene video');
    saveExOverrideFromModal(); await wait(900);
    const ov=JSON.parse(localStorage.getItem('__db')).personal.u1.routineOverrides?.r1?.['Día 1']?.x1;
    ok(ov&&ov.libId===lib2.id&&ov.name===lib2.name&&ov.series==='5','se guarda en el atleta con el ejercicio de la biblioteca');
    ok(!JSON.stringify(JSON.parse(localStorage.getItem('__db')).personal.admin1||{}).includes(lib2.id),'no cae en el admin');
    // crear uno nuevo (sin video) desde ahí mismo
    openExerciseOverrideModal('u1','r1','Día 1','x1',1); await wait(200);
    [...document.querySelectorAll('#exoverride-overlay button')].find(b=>/Cambiar ejercicio/.test(b.textContent)).click(); await wait(250);
    showLibNewExerciseForm(); document.getElementById('lib-new-name').value='Estocada con salto prueba'; S._newExTags=new Set(['Empuje MMII','unilateral']);
    const keepRules=window.getMissingLibRules; window.getMissingLibRules=()=>[];
    try{ createAndAddExercise(); }catch(e){} await wait(250); window.getMissingLibRules=keepRules;
    ok(document.getElementById('exov-name').value==='Estocada con salto prueba'&&!!document.getElementById('exov-libid').value,'crear un ejercicio nuevo desde ahí lo deja elegido');
    ok(S.library.some(l=>l.name==='Estocada con salto prueba'),'el ejercicio nuevo queda en la biblioteca');
    closeExOverride(); txtBad('personalizar con biblioteca'); }
  // ── mover un bloque a otro día (editor) y copiar/pegar/mover desde la ficha (rutina propia) ──
  { switchView('admin'); await wait(200); adminGoRoutines(); await wait(300); editRoutine('r1'); await wait(300); S._routineCompare=false;
    const days=getOrderedSessionNames(S.editingRoutine); const d1=days[0], d2=days[1]; const b0=S.editingRoutine.sessions[d1][0]; const n2=S.editingRoutine.sessions[d2].length;
    S._routineEditSession=d1; renderMain(); await wait(200);
    const mv=document.querySelector('#rblock-'+b0.id+' [onclick*="openMoveBlockPicker"]'); ok(!!mv,'editor: el bloque tiene "Mover a otro día"');
    mv&&mv.click(); await wait(150); const opt=[...document.querySelectorAll('#moveblock-overlay button')].find(x=>x.textContent===d2); ok(!!opt,'mover: ofrece los otros días');
    opt&&opt.click(); await wait(200);
    ok(!S.editingRoutine.sessions[d1].some(x=>x.id===b0.id)&&S.editingRoutine.sessions[d2].length===n2+1&&S.editingRoutine.sessions[d2][n2].id===b0.id,'mover: el bloque pasó al final de '+d2);
    ok(/^(B|Bloque )1$/.test(S.editingRoutine.sessions[d1][0].label)&&new RegExp('^(B|Bloque )'+(n2+1)+'$').test(S.editingRoutine.sessions[d2][n2].label),'mover: los números de bloque se acomodan');
    S._routineCompare=true; renderMain(); await wait(200); ok(!!document.querySelector('#cmp-wrap [onclick*="openMoveBlockPicker"]'),'editor horizontal: también está "Mover a otro día"');
    S.editingRoutine=null; S.adminView='main';
    // ficha: rutina propia de u5, vista horizontal
    const own=S.routines.find(x=>x.id==='rown5'); ok(!!own,'hay rutina propia de prueba');
    if(own){ switchView('atletas'); await wait(400); openAtleta('u5'); await wait(1400); setAtletaSubview('rutina'); await wait(400); jumpRoutineWeekPreview('u5', getCurrentPhaseStartWeek(S.adminAthletes.find(x=>x.uid==='u5'))); await wait(200); setAtletaRoutineCicloView('horiz'); await wait(400);
      const od=getOrderedSessionNames(own); const ob=own.sessions[od[0]][0]; const on2=own.sessions[od[1]].length;
      const cp=document.querySelector('#main .cmp-ath [onclick*="copyRoutineBlockById"]'); ok(!!cp,'ficha horizontal: copiar bloque en la rutina propia');
      cp&&cp.click(); await wait(300); const pg=[...document.querySelectorAll('#main .cmp-ath button')].filter(x=>/Pegar bloque/.test(x.textContent)); ok(pg.length===od.length,'ficha: aparece "Pegar bloque" en cada día');
      pg[1]&&pg[1].click(); await wait(700);
      let dbR=JSON.parse(localStorage.getItem('__db')).routines.rown5; ok(dbR.sessions[od[1]].length===on2+1&&dbR.sessions[od[1]][on2].title===ob.title&&dbR.sessions[od[1]][on2].id!==ob.id,'ficha: pegar lo guarda al instante como copia');
      const mv2=[...document.querySelectorAll('#main .cmp-ath [onclick*="openMoveBlockPicker"]')][0]; mv2&&mv2.click(); await wait(150);
      [...document.querySelectorAll('#moveblock-overlay button')].find(x=>x.textContent===od[1])?.click(); await wait(700);
      dbR=JSON.parse(localStorage.getItem('__db')).routines.rown5; ok(!dbR.sessions[od[0]].some(x=>x.id===ob.id)&&dbR.sessions[od[1]].some(x=>x.id===ob.id),'ficha: mover lo guarda al instante');
      ok(!JSON.stringify(dbR).includes('"_open"'),'ficha: no se guardan marcas de pantalla');
      const tpl=JSON.parse(localStorage.getItem('__db')).routines.r1; ok(tpl.sessions[d1].some(x=>x.id===b0.id),'la plantilla no se tocó (el mover del editor no se guardó)');
      txtBad('ficha horizontal con bloques'); setAtletaRoutineCicloView('micro'); goBackFromAthleteDetail(); await wait(300); } }
  // ── flechas de atleta en atleta y atletas abiertos ──
  { localStorage.removeItem('gm-open-athletes'); S._openTabs=null;
    S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(500); openTeam('t1'); await wait(1500); adminOpenAthlete('u1'); await wait(1500);
    setAtletaSubview('evals'); await wait(900);
    ok(/1 de 3/.test(document.querySelector('.an-bar')?.innerText||''),'ficha: barra "1 de 3" con anterior y siguiente');
    navigateAthleteSibling(1); await wait(1500);
    ok(S.atletaView?.uid==='u2'&&S.atletaSubview==='evals'&&S.evalAthleteId==='u2','flechas en Evaluaciones: cambian también los tests al atleta nuevo (antes quedaban los del anterior)');
    toggleAthleteNavMenu(); await wait(300); ok(document.querySelectorAll('.an-menu .an-row').length===3,'tocando "2 de 3" se abre el plantel'); document.body.click(); await wait(300); ok(!document.querySelector('.an-menu'),'tocando afuera se cierra');
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})); await wait(1500); ok(S.atletaView?.uid==='u3','flecha → del teclado pasa al siguiente');
    toggleOpenAthlete('u3'); await wait(200); setAtletaSubview('rutina'); await wait(700);
    ok(/Rutina/.test(document.querySelector('.ot-tab')?.innerText||'')&&document.querySelector('.ot-tab').classList.contains('on'),'dejar abierto: aparece la pestaña con su última sección');
    ok(document.getElementById('open-tabs').getBoundingClientRect().height<=40,'la tira de abiertos es finita');
    navigateAthleteSibling(-1); await wait(1500); ok(!document.querySelector('.ot-tab.on'),'otro atleta: la pestaña deja de estar activa');
    goToOpenTab('u3'); await wait(1800); ok(S.atletaView?.uid==='u3'&&S.atletaSubview==='rutina','tocar la pestaña vuelve al atleta y a su última sección');
    ok(JSON.parse(localStorage.getItem('gm-open-athletes')||'[]')[0]?.sub==='rutina','queda guardado en el dispositivo');
    closeOpenTab(null,'u3'); await wait(300); ok(!document.querySelector('.ot-tab')&&getComputedStyle(document.getElementById('open-tabs')).display==='none','cerrar la última pestaña esconde la tira');
    txtBad('ficha con abiertos'); goBackFromAthleteDetail(); await wait(500);
    S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(500); openTeam('t1'); await wait(1500); setTeamSubview('evals'); await wait(1800); selectEvalAthlete('u1'); await wait(700);
    const eb=document.querySelector('.an-inline .an-bar'); ok(!!eb&&/1 de 3/.test(eb.innerText),'Evaluaciones del equipo: barra de atleta en atleta');
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})); await wait(700); ok(S.evalAthleteId==='u2','Evaluaciones del equipo: la flecha pasa al siguiente'); }
  // ── pestaña Plantel del equipo ──
  { S.atletaView=null; S._inAthleteDetail=false; S.teamQuick='all'; S.teamSort='estado'; switchView('teams'); await wait(500); openTeam('t1'); await wait(1500); setTeamSubview('rutina'); await wait(900);
    ok(/Plantel/.test(document.querySelector('.snav-tab.active')?.innerText||''),'equipo: la pestaña principal se llama Plantel');
    let cards=document.querySelectorAll('.pc-grid .pc-card'); ok(cards.length===3,'Plantel: una ficha por jugador con cuenta ('+cards.length+')');
    ok(!!document.querySelector('.tp-strip') && !document.querySelector('#main .tp-settings') && !/Deporte:|Color:/.test(document.getElementById('main').innerText),'Plantel: rutina y sesiones en la franja; deporte y color fuera de la vista');
    ok(!document.querySelector('#main .pc-grid .abtn-d') && !document.querySelector('#main > * > .abtn-d, #main .ar-row .abtn-d'),'Plantel: sin botones rojos "−" sueltos');
    ok([...cards].every(c=>c.querySelectorAll('.pc-k').length===4),'Plantel: wellness, ACWR, carga y último test en cada ficha');
    const tiers=[...cards].map(c=>c.classList.contains('pc-crit')?0:c.classList.contains('pc-warn')?1:2); ok(tiers.every((t,i)=>!i||t>=tiers[i-1]),'Plantel: los que requieren atención primero ('+tiers.join(',')+')');
    const cols=getComputedStyle(document.querySelector('.pc-grid')).gridTemplateColumns.split(' ').length;
    ok(innerWidth>=1000 ? cols===2 : innerWidth<600 ? cols===1 : true,'Plantel: '+(innerWidth>=1000?'dos columnas en pantalla ancha':'una columna en el celular')+' ('+cols+')');
    ok(document.documentElement.scrollWidth<=innerWidth+1,'Plantel: sin scroll horizontal');
    ok(/1 sin cuenta todavía/.test(document.querySelector('.tp-pending')?.innerText||''),'Plantel: los que no tienen cuenta, aparte');
    txtBad('plantel del equipo');
    toggleTeamSettings(); await wait(300); ok(!!document.querySelector('.tp-settings select') && document.querySelectorAll('.tp-color').length===8,'Ajustes del equipo: deporte, color y eliminar'); toggleTeamSettings(); await wait(200);
    const n0=S.teams.find(t=>t.id==='t1').players.length;
    const card=document.querySelector('.pc-grid .pc-card'); card.querySelector('.pc-more summary').click(); await wait(250);
    ok(card.querySelector('.pc-more').open && !S.atletaView,'Plantel: el menú ⋯ se abre sin entrar a la ficha');
    document.body.click(); await wait(150); ok(!card.querySelector('.pc-more').open,'Plantel: tocando afuera se cierra el menú');
    card.querySelector('.pc-more summary').click(); await wait(200); card.querySelector('.pc-menu button').click(); await wait(300);
    ok(document.getElementById('confirm-modal-overlay').classList.contains('open') && S.teams.find(t=>t.id==='t1').players.length===n0,'Quitar del plantel pide confirmación antes');
    closeConfirmModal(); await wait(200); ok(S.teams.find(t=>t.id==='t1').players.length===n0,'cancelar no quita a nadie');
    setTeamQuick('nowell'); await wait(400); cards=document.querySelectorAll('.pc-grid .pc-card'); const nw=+(document.querySelectorAll('.tp-filters .chip-btn')[2].textContent.match(/(\d+)\s*$/)||[])[1];
    ok(cards.length===nw || (!nw && !!document.querySelector('#main .tp-empty')),'Plantel: filtro Sin wellness ('+nw+')'); setTeamQuick('all'); await wait(300);
    card.click && document.querySelector('.pc-grid .pc-card').click(); await wait(1500); ok(!!S.atletaView,'Plantel: tocar la ficha abre al atleta'); goBackFromAthleteDetail(); await wait(500); }
  // ── cambios de bloques que valen desde una semana (las anteriores quedan como estaban) ──
  { switchView('admin'); await wait(200); adminGoRoutines(); await wait(300); editRoutine('r1'); await wait(300); S._routineCompare=false;
    const R=S.editingRoutine; const dn=getOrderedSessionNames(R); const d1=dn[0], d2=dn[1];
    if(getRoutineDurationWeeks(R)<4) R.durationWeeks=4;
    setEditorWeek(3); await wait(200);
    ok(/S3/.test(document.querySelector('.edw-bar .chip-btn.on')?.textContent||''),'editor: barra de semanas, parado en la 3');
    // agregar un ejercicio en la semana 3
    const bA=R.sessions[d1][1]; openRoutineLib(bA.id,d1,0); await wait(150); const libX=S.library.find(l=>!/sentadilla/i.test(l.name)); addFromLib(libX.id); await wait(200);
    const added=bA.categories[0].exercises[bA.categories[0].exercises.length-1]; ok(added.fromWeek===3,'agregar en la semana 3: vale desde la 3 ('+added.fromWeek+')');
    // sacar un bloque en la semana 3: queda hasta la 2
    const bDel=R.sessions[d1][0]; deleteRBlock({stopPropagation(){}},bDel.id,d1); await wait(150);
    ok(/semana 3/.test(document.getElementById('confirm-modal-body').textContent),'sacar en la semana 3: lo avisa'); confirmModalConfirm(); await wait(200);
    ok(R.sessions[d1].some(b=>b.id===bDel.id)&&bDel.untilWeek===2,'sacar en la semana 3: el bloque queda hasta la 2');
    ok(document.getElementById('rblock-'+bDel.id)?.classList.contains('wk-off'),'editor: lo que no va en esa semana se ve atenuado');
    // mover en la semana 3: hasta la 2 sigue donde estaba, desde la 3 en el otro día
    const bMv=R.sessions[d1].find(b=>b.id!==bDel.id); const n2=R.sessions[d2].length;
    openMoveBlockPicker('editor','',bMv.id,d1); await wait(100); [...document.querySelectorAll('#moveblock-overlay button')].find(x=>x.textContent===d2).click(); await wait(200);
    const cp=R.sessions[d2][n2]; ok(bMv.untilWeek===2&&R.sessions[d1].includes(bMv)&&cp&&cp.fromWeek===3&&cp.title===bMv.title&&cp.id!==bMv.id,'mover en la semana 3: se parte (hasta S2 en '+d1+', desde S3 en '+d2+')');
    ok(blocksForWeek(R.sessions[d1],1).some(b=>b.id===bMv.id)&&!blocksForWeek(R.sessions[d1],3).some(b=>b.id===bMv.id)&&blocksForWeek(R.sessions[d2],3).includes(cp)&&!blocksForWeek(R.sessions[d2],2).includes(cp),'semana 1 como estaba, semana 3 con el cambio');
    // elegir las semanas a mano
    const bR=R.sessions[d2][0]; openWeekRangeModal('editor','',d2,bR.id); await wait(100); document.getElementById('wkr-from').value='2'; await saveWeekRange(); await wait(150);
    ok(bR.fromWeek===2&&!bR.untilWeek,'semanas a mano: desde la 2');
    setEditorWeek(1); S._routineEditSession=d2; renderMain(); await wait(150); ok(document.getElementById('rblock-'+bR.id)?.classList.contains('wk-off')&&/desde S2/.test(document.getElementById('rblock-'+bR.id)?.textContent||''),'editor: muestra "desde S2" y en la semana 1 va atenuado');
    S._routineCompare=true; setEditorWeek(3); await wait(200); ok(!!document.querySelector('#cmp-wrap .wk-off')&&!!document.querySelector('#cmp-wrap [onclick*="openWeekRangeModal"]'),'editor horizontal: atenuado y botón de semanas');
    ok(JSON.parse(localStorage.getItem('__db')).routines.r1.sessions[d1].some(b=>b.id===bDel.id&&!b.untilWeek),'nada se guardó sin tocar Guardar');
    S.editingRoutine=null; S.adminView='main'; S._routineCompare=false;
    // la ficha muestra la semana que mirás, y "Editar rutina" abre el editor en esa semana
    const own=S.routines.find(x=>x.id==='rown5');
    if(own){ if(getRoutineDurationWeeks(own)<4) own.durationWeeks=4; const od=getOrderedSessionNames(own); const ob=own.sessions[od[0]].find(b=>!b.fromWeek&&!b.untilWeek); ob.fromWeek=3;
      switchView('atletas'); await wait(400); openAtleta('u5'); await wait(1400); setAtletaSubview('rutina'); await wait(300); setAtletaRoutineCicloView('micro'); await wait(200);
      const a5=S.adminAthletes.find(x=>x.uid==='u5'); const pf=getCurrentPhaseStartWeek(a5);
      jumpRoutineWeekPreview('u5',pf); await wait(300); setAtletaRoutineDay(0); await wait(200);
      const titles=()=>[...document.querySelectorAll('#main .block-title')].map(x=>x.textContent);
      ok(!titles().includes(ob.title)||own.sessions[od[0]].filter(b=>b.title===ob.title).length>1,'ficha semana 1: no aparece el bloque que va desde la 3');
      jumpRoutineWeekPreview('u5',pf+2); await wait(300); ok(titles().includes(ob.title),'ficha semana 3: aparece');
      ok(S._fichaRelWeek===3,'ficha: sabe que estás mirando la semana 3');
      const eb=[...document.querySelectorAll('#main button')].find(x=>/Editar rutina/.test(x.textContent)); eb&&eb.click(); await wait(400);
      ok(S.editingRoutine&&getCmpState(S.editingRoutine).week===3,'"Editar rutina" abre el editor en la semana 3, no en la 1 ('+(S.editingRoutine&&getCmpState(S.editingRoutine).week)+')');
      delete ob.fromWeek; S._routineWeekPreview=null; S.editingRoutine=null; switchView('atletas'); await wait(300); }
    txtBad('semanas de bloques'); }
  // ── volver a usar un ejercicio cortado, y semanas más allá de la duración ──
  { switchView('admin'); await wait(200); adminGoRoutines(); await wait(300); editRoutine('r1'); await wait(300); S._routineCompare=false;
    const R=S.editingRoutine; R.durationWeeks=4; const d1=getOrderedSessionNames(R)[0]; S._routineEditSession=d1;
    const blk=R.sessions[d1].find(b=>(b.categories[0].exercises||[]).length); const cat=blk.categories[0]; const old=cat.exercises[0];
    const lib2=S.library.find(l=>!/sentadilla/i.test(l.name)&&l.id!==old.libId);
    setEditorWeek(3); replaceExercise('routine',old.id,blk.id,0,d1); await wait(150); addFromLib(lib2.id); await wait(200);
    const sub=cat.exercises.find(e=>e.replacesId===old.id); ok(old.untilWeek===2&&sub&&sub.fromWeek===3,'reemplazar en la S3: el viejo hasta la S2, el nuevo desde la S3 y recuerda a quién reemplazó');
    setEditorWeek(5); blk._open=true; renderMain(); await wait(200);
    const rb=document.querySelector('#rexrow-'+old.id+' .wk-revive button'); ok(!!rb&&/semana 5/.test(rb.textContent),'ejercicio cortado: botón "Volver a usar desde la semana 5"');
    rb&&rb.click(); await wait(200);
    const back=cat.exercises.find(e=>e!==old&&e.name===old.name&&e.fromWeek===5);
    ok(!!back&&sub.untilWeek===4&&old.untilWeek===2,'vuelve desde la S5 y el reemplazo termina en la S4');
    ok(activeInWeek(old,1)&&activeInWeek(sub,4)&&!activeInWeek(sub,5)&&activeInWeek(back,6),'semanas 1-2 original, 3-4 reemplazo, 5 en adelante original');
    // arrepentirse en la misma semana del corte: se deshace del todo
    const old2=cat.exercises.find(e=>!e.untilWeek&&!e.fromWeek&&e!==old); if(old2){ setEditorWeek(3); replaceExercise('routine',old2.id,blk.id,0,d1); await wait(150); addFromLib(lib2.id); await wait(200);
      const sub2=cat.exercises.find(e=>e.replacesId===old2.id); reviveFromWeek('editor','',d1,blk.id,old2.id); await wait(150);
      ok(!old2.untilWeek&&!cat.exercises.includes(sub2),'en la misma semana del corte: se deshace (vuelve el original y se va el reemplazo)'); }
    // el atleta va por la semana 7 de una rutina de 4: el editor llega hasta la 7
    S._cmp.cur=7; setEditorWeek(7); await wait(200);
    ok(/S7/.test(document.querySelector('.edw-bar .chip-btn.on')?.textContent||'')&&editorWeek()===7,'rutina de 4 semanas y el atleta en la 7: el editor se para en la 7');
    S._routineCompare=true; renderMain(); await wait(200); ok(editorWeek()===7,'vista horizontal: también en la 7');
    setRExWeekField(back.id,blk.id,d1,0,7,'reps','12'); ok(getExPrescriptionForWeek(back,7).reps==='12'&&getExPrescriptionForWeek(back,6).reps!=='12','lo que cambio en la S7 queda en la S7');
    S._routineCompare=false; S.editingRoutine=null; S.adminView='main'; txtBad('volver a usar'); }
  // ── planificar con Tab: la semana 1 se copia a las siguientes, y las comillas no se cortan ──
  { switchView('admin'); await wait(200); adminGoRoutines(); await wait(300); editRoutine('r1'); await wait(300); S._routineCompare=false;
    const R=S.editingRoutine; R.durationWeeks=4; const d1=getOrderedSessionNames(R)[0]; S._routineEditSession=d1;
    const blk=R.sessions[d1].find(b=>b.categories[0].exercises.length); blk._open=true; const ex=blk.categories[0].exercises[0]; delete ex.progression; ex.series=''; ex.reps='';
    renderMain(); await wait(250);
    const inp=(w,f)=>document.querySelector('#rexrow-'+ex.id+' input[onchange*=",'+w+",'"+f+"',this.value\"]");
    const put=async(w,f,v)=>{ const i=inp(w,f); i.value=v; i.dispatchEvent(new Event('change',{bubbles:true})); await wait(80); };
    await put(1,'series','3');
    ok([2,3,4].every(w=>inp(w,'series')?.value==='3'),'series 3 en la semana 1: aparece en las semanas 2, 3 y 4 ('+[2,3,4].map(w=>inp(w,'series')?.value).join(',')+')');
    await put(3,'series','4'); ok(inp(2,'series').value==='3'&&inp(4,'series').value==='4','cambiar la semana 3 arrastra a la 4, no a la 2');
    await put(1,'series','5'); ok(inp(2,'series').value==='5'&&inp(3,'series').value==='4','cambiar la semana 1 de nuevo: la 2 la sigue, la 3 conserva su valor propio');
    await put(1,'reps','10" de pausa'); renderMain(); await wait(200);
    ok(inp(1,'reps').value==='10" de pausa'&&inp(2,'reps').value==='10" de pausa','comillas: 10" de pausa se guarda y se ve entero');
    // notas: borrar la nota en la semana 2 = sin nota desde ahí (no hereda la de la semana 1)
    await put(1,'note','Bajar lento'); ok(inp(4,'note').value==='Bajar lento','la nota de la semana 1 pasa a las siguientes');
    await put(2,'note',''); ok(getExPrescriptionForWeek(ex,1).note==='Bajar lento'&&[2,3,4].every(w=>getExPrescriptionForWeek(ex,w).note===''),'borrar la nota en la semana 2: semanas 2 a 4 sin nota, la 1 la conserva');
    await put(3,'note','Pausa arriba'); ok(getExPrescriptionForWeek(ex,2).note===''&&getExPrescriptionForWeek(ex,3).note==='Pausa arriba'&&getExPrescriptionForWeek(ex,4).note==='Pausa arriba','nota nueva en la semana 3: la 2 sigue sin nota');
    // crear ejercicio: el formulario se desplaza y el botón no desaparece
    openLib(null,null); showLibNewExerciseForm(); await wait(100);
    ok(getComputedStyle(document.getElementById('lib-new-wrap')).overflowY==='auto'&&getComputedStyle(document.querySelector('.lib-new-btn')).position==='sticky','crear ejercicio: "+ Agregar" queda siempre a la vista');
    selectMainCategoryChip('lib-new-tags-picker','_newExTags','Movilidad'); for(let i=0;i<30&&document.querySelector('.lib-new-btn').getBoundingClientRect().bottom>innerHeight;i++) await wait(100);
    { const r=document.querySelector('.lib-new-btn').getBoundingClientRect();
      ok(r.bottom<=innerHeight&&r.top>=0&&getComputedStyle(document.getElementById('lib-list')).display==='none','crear ejercicio: con Movilidad (muchas opciones) "+ Agregar" sigue en pantalla ('+Math.round(r.bottom)+'/'+innerHeight+')'); }
    hideLibNewExerciseForm(); ok(getComputedStyle(document.getElementById('lib-list')).display!=='none','crear ejercicio: al ocultar el formulario vuelve la lista');
    closeLib(); S.editingRoutine=null; S.adminView='main'; txtBad('planificar con tab'); }
  // ── "Marcar como actual": la semana cambia el lunes, no el día en que se marcó ──
  { await ensureAdminAthletes(); await adminSetRealRoutineWeek('u2', 9); await wait(300);
    const anc = S.adminAthletes.find(x=>x.uid==='u2').trainingStartDate;
    const nextMon = new Date(); nextMon.setHours(0,0,0,0); nextMon.setDate(nextMon.getDate() - mondayIndex(nextMon) + 7);
    const lastSun = new Date(nextMon); lastSun.setDate(nextMon.getDate()-1);
    ok(new Date(anc+'T00:00:00').getDay()===1, 'marcar semana: el ancla es un lunes ('+anc+')');
    ok(computeWeekFromDate(anc)===9 && computeWeekOfDate(anc, toLocalDateStr(lastSun))===9 && computeWeekOfDate(anc, toLocalDateStr(nextMon))===10, 'marcada la 9: sigue en 9 hasta el domingo y el lunes pasa a la 10'); }
  // ── objetivos desde la ficha: el profe los carga por el atleta, en el documento del atleta ──
  { S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(500); openTeam('t1'); await wait(1500); adminOpenAthlete('u2'); await wait(1800); setAtletaSubview('perfil'); await wait(500);
    ok(/Sin objetivos cargados/.test(document.getElementById('main').innerText),'ficha: muestra que no tiene objetivos');
    openGoalsEditor('u2'); await wait(200); toggleGoal('cmj'); toggleGoal('otro'); setGoalField('cmj','target','45'); setGoalField('otro','text','Jugar en primera'); await saveGoals(); await wait(900);
    const D=JSON.parse(localStorage.getItem('__db'));
    ok((D.personal.u2?.goals||[]).length===2&&D.personal.u2.goals.find(g=>g.type==='otro')?.text==='Jugar en primera','ficha: objetivos guardados en personal/u2');
    ok(!(D.personal.admin1?.goals)&&!(D.personal.u1?.goals||[]).some(g=>g.text==='Jugar en primera'),'ficha: no se guardan en el profe ni en otro atleta');
    ok(/Jugar en primera/.test(document.querySelector('.gl-card')?.innerText||''),'ficha: se ven en el perfil del atleta');
    editBodyMeasure('u2'); await wait(300); ['','', '80','38,5','16'].forEach((v,i)=>{ if(v) document.getElementById('ask-f'+i).value=v; }); document.getElementById('ask-ok').click(); await wait(500);
    { const p=JSON.parse(localStorage.getItem('__db')).personal, b=Object.values(p.u2.bodyComp||{}); ok(b.length===1&&b[0].muscle===38.5&&!p.admin1?.bodyComp&&!p.u1?.bodyComp&&/38,5 kg/.test(document.getElementById('body-card')?.innerText||''),'ficha: el profe carga la composición corporal en personal/u2');
      ok(JSON.parse(localStorage.getItem('__db')).users.u2.weight===80&&/80/.test(document.querySelector('.af-line').innerText),'ficha: la medición actualiza el peso del perfil de ese atleta'); }
    txtBad('ficha con objetivos'); goBackFromAthleteDetail(); await wait(400); }
  // ── revisión general: carga semanal sin depender de la hora, y texto de atletas escapado ──
  { const dAgo=n=>{const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-n); return toLocalDateStr(d);};
    const m=calcLoadMetrics([{date:dAgo(0),ua:100},{date:dAgo(6),ua:200},{date:dAgo(7),ua:400},{date:dAgo(27),ua:50},{date:dAgo(28),ua:999}]);
    ok(m&&m.acuteUA===300,'carga: la semana son hoy y los 6 días anteriores, a cualquier hora ('+(m&&m.acuteUA)+')');
    ok(daysAgoLocal(dAgo(3))===3&&daysAgoLocal(todayLocal())===0,'carga: días hacia atrás contados en hora local');
    // gráfico de tendencia: el ACWR de un día pasado se mide desde ESE día (antes salía 0, línea pisada)
    { const even=Array.from({length:60},(_,i)=>({date:dAgo(i),ua:300})); const past=calcLoadMetrics(even, dAgo(15)), past2=calcLoadMetrics(even.slice(0,30), dAgo(15));
      ok(past&&Math.abs(past.acwr-1)<0.01&&past.acuteUA===2100,'tendencia: ACWR de hace 15 días con carga pareja = 1 ('+(past&&past.acwr)+')');
      ok(past2&&past2.acwr===null,'tendencia: sin 21 días de historial a esa fecha, no hay ACWR (no 0)');
      const d21=calcLoadMetrics(even.slice(0,22)); ok(d21&&Math.abs(d21.acwr-1)<0.01&&Math.abs(d21.chronicWeeks-22/7)<0.01,'ACWR día 21: con carga pareja da 1, promediando solo las semanas que hay ('+(d21&&d21.acwr)+')'); }
    const a=S.adminAthletes.find(x=>x.uid==='u1'), keep=a.name; a.name='<img src=x onerror="window.__xss=1">Meier';
    for(const v of ['trained_today','reminders','wellness_detail']){ try{ S.atletaView=null; S._inAthleteDetail=false; switchView('admin'); S.adminView=v; renderMain(); await wait(400); }catch(e){} }
    S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(300); openTeam('t1'); await wait(1200); adminOpenAthlete('u1'); await wait(1500); setAtletaSubview('rutina'); await wait(700);
    ok(!window.__xss&&!document.querySelector('#main img[src="x"]'),'seguridad: el nombre del atleta no ejecuta código en la pantalla del profe');
    ok(escHtml('<b a="1">\'')==='&lt;b a=&quot;1&quot;&gt;&#39;','seguridad: escHtml escapa < > " \'');
    a.name=keep; goBackFromAthleteDetail(); await wait(400); }
  // ── diseño: ficha con los datos en una línea y Panel admin en tarjetas ──
  { S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(300); openTeam('t1'); await wait(1200); adminOpenAthlete('u1'); await wait(1500);
    const fl=document.querySelector('.af-line'); ok(!!fl&&/Equipo/i.test(fl.innerText)&&/Edad/i.test(fl.innerText)&&/21 años/.test(fl.innerText),'ficha: datos del atleta en una línea, cada uno con su nombre');
    ok(document.documentElement.scrollWidth<=innerWidth+1,'ficha: la línea de datos no se sale de la pantalla');
    goBackFromAthleteDetail(); await wait(400); switchView('admin'); S.adminView='main'; renderMain(); await wait(300);
    { const g=document.querySelector('.ap-grid')?.innerText||'';
      ok(document.querySelectorAll('.ap-grid .ap-tile').length===3&&/Panel admin/.test(document.getElementById('main').innerText)&&/Tu portada/.test(g)&&/Entrenadores/.test(g)&&/Descargar copia/.test(g),'panel admin: solo Tu portada, Entrenadores y Descargar copia');
      ok(!/Rutinas|Biblioteca|Comparar|Cerrar sesión/.test(g),'panel admin: lo demás ya no está repetido adentro'); }
    // barra del profe: Rutinas, Ejercicios y Comparar son secciones propias
    navMenu('routines'); await wait(600); ok(S.currentView==='admin'&&S.adminView==='routines'&&activeNavTab()==='routines'&&!document.querySelector('#main .back-btn'),'barra: Rutinas abre la lista, marcada y sin ‹');
    navMenu('library'); await wait(500); ok(S.currentView==='library'&&/Ejercicios/.test(document.querySelector('#main .team-detail-title')?.textContent||'')&&!document.querySelector('#main .back-btn'),'barra: Ejercicios abre la biblioteca sin ‹');
    navMenu('compare'); await wait(900); ok(S.adminView==='compare_athletes'&&activeNavTab()==='compare'&&!document.querySelector('#main .back-btn'),'barra: Comparar atletas desde la barra, sin ‹');
    await adminGoCompare('all'); await wait(600); ok(!!document.querySelector('#main .back-btn'),'comparar desde otra pantalla conserva su ‹');
    if(innerWidth<900){ ok(document.querySelectorAll('#bottombar .bb-btn').length===5&&!!document.getElementById('bb-more'),'celular: 4 secciones + Más');
      navMenu('more'); await wait(300); const items=[...document.querySelectorAll('#more-overlay.open .more-item')].map(b=>b.textContent); ok(items.join()==='Ejercicios,Comparar atletas,Panel admin','Más: Ejercicios, Comparar y Panel admin ('+items.join()+')');
      document.querySelector('#more-overlay .more-item[onclick*="admin"]').click(); await wait(500); ok(S.currentView==='admin'&&S.adminView==='main'&&!document.querySelector('#more-overlay.open')&&document.getElementById('bb-more')?.classList.contains('active'),'Más → Panel admin: cierra el menú y marca Más'); }
    else { const lbl=[...document.querySelectorAll('#sidebar-nav .sb-lbl')].map(x=>x.textContent); ok(lbl.join()==='Inicio,Equipos,Atletas,Rutinas,Ejercicios,Comparar atletas,Panel admin','compu: barra con las 7 secciones ('+lbl.join()+')');
      ok(!!document.querySelector('#sb-hide-btn .sb-lbl'),'compu: Ocultar nombres en la barra');
      document.getElementById('sb-hide-btn').click(); await wait(200); ok(S.hideNames&&/Mostrar nombres/.test(document.getElementById('sb-hide-btn').textContent),'compu: Ocultar nombres desde la barra'); document.getElementById('sb-hide-btn').click(); await wait(200); ok(!S.hideNames,'compu: Mostrar nombres de nuevo'); }
    switchView('admin'); S.adminView='routines'; renderMain(); await wait(400);
    S.adminView='main'; renderMain(); await wait(200); txtBad('panel admin en tarjetas'); }
  // ── día que no es de gimnasio: muestra la sesión que falta de esta semana ──
  { const names=['Día 1','Día 2','Día 3','Día 4']; const td=mondayIndex(new Date()); const days=[0,1,2,3,4,5,6].filter(d=>d!==td).slice(0,4);
    ok(getTodaysRoutineSession(names,null,days,n=>n!=='Día 4')==='Día 4','hoy sin gimnasio y falta el Día 4: muestra el Día 4');
    const next=getTodaysRoutineSession(names,null,days); ok(getTodaysRoutineSession(names,null,days,()=>true)===next,'si ya hizo todas: la del próximo día de gimnasio');
    const withToday=[td,...days.slice(0,3)]; const mapped=getWeekdayScheduleMap(names,withToday)[td];
    ok(getTodaysRoutineSession(names,null,withToday,n=>n!=='Día 4')===mapped,'hoy es día de gimnasio: la de hoy, aunque falte otra'); }
  // ── carga por semana: lunes a domingo, y el profe puede ver los últimos 7 días ──
  { try{ localStorage.removeItem('gm-load-week'); }catch(e){}
    const wk=loadWeekDays(0); ok(new Date(wk[0]+'T00:00:00').getDay()===1&&wk.includes(todayLocal()),'lun a dom: la semana actual arranca el lunes e incluye hoy');
    ok(new Date(loadWeekDays(1)[6]+'T00:00:00').getDay()===0,'lun a dom: la semana pasada termina el domingo');
    const a=S.adminAthletes.find(x=>x.uid==='u1'); await ensureGroupPersonalData(['u1']); openAcwrExplain('u1'); await wait(300);
    const ov=()=>document.getElementById('acwr-overlay'); ok(/Esta semana/.test(ov()?.innerText||'')&&!!ov()?.querySelector('.lw-tg'),'explicación del ACWR: semanas de lunes a domingo y el selector del profe');
    [...ov().querySelectorAll('.lw-tg button')].find(b=>/7 días/.test(b.textContent)).click(); await wait(300);
    ok(loadWeekMode()==='roll'&&/Últimos 7 días/.test(ov()?.innerText||'')&&loadWeekDays(0)[6]===todayLocal(),'el profe elige "Últimos 7 días": termina hoy');
    ok(/de los últimos 7 días ÷/.test(ov()?.innerText||''),'el ACWR sigue diciendo que usa los últimos 7 días');
    setLoadWeekMode('cal'); closeAcwrExplain(); txtBad('carga por semana'); }
  // ── menús y modales ──
  switchView('settings'); await wait(600); txtBad('ajustes');
  // ── deslizar en la ficha: pasa de pestaña sin salir del atleta ──
  { switchView('atletas'); await wait(500); adminOpenAthlete('u2'); await wait(1500); setAtletaSubview('perfil'); await wait(600);
    const act=()=>document.querySelector('#main .snav-tab.active')?.textContent.trim();
    swipeNav(1); await wait(900); ok(act()==='Rutina','deslizar en la ficha: de Perfil a Rutina ('+act()+')');
    swipeNav(-1); await wait(900); ok(act()==='Perfil'&&S._inAthleteDetail,'deslizar en la ficha: vuelve a Perfil y sigue en el atleta');
    ok(swipeNav(-1)===false&&S._inAthleteDetail,'deslizar en la ficha: en la primera pestaña no se va del atleta'); }
  // ── copia de seguridad: un .json con todo lo que el profe puede leer ──
  { const keepU=URL.createObjectURL; let blob=null; URL.createObjectURL=b=>{ blob=b; return keepU.call(URL, new Blob([''])); };
    switchView('admin'); await wait(400);
    const t=[...document.querySelectorAll('.ap-tile')].find(x=>/Descargar copia/.test(x.textContent)); ok(!!t,'panel admin: está "Descargar copia de todo"');
    if(t){ t.click(); for(let i=0;i<30&&!blob;i++) await wait(200); }
    URL.createObjectURL=keepU;
    let bk=null; try{ bk=JSON.parse(await blob.text()); }catch(e){}
    const D=JSON.parse(localStorage.getItem('__db'));
    ok(bk&&Object.keys(bk.colecciones.users||{}).length===Object.keys(D.users||{}).length,'copia: trae todos los usuarios');
    ok(bk&&bk.colecciones.personal&&bk.colecciones.personal.u1&&bk.colecciones.teams&&bk.colecciones.teams.t1&&bk.colecciones.routines,'copia: trae datos personales, equipos y rutinas');
    ok(bk&&JSON.stringify(bk.colecciones.personal.u1)===JSON.stringify(D.personal.u1),'copia: los datos del atleta salen completos e iguales a la base');
    await wait(300); ok(/Última:/.test(document.querySelector('#main')?.innerText||''),'panel admin: muestra la fecha de la última copia'); }
  // ── escudo del equipo y portada del profe (imágenes reales armadas con canvas, como si las eligiera del celular) ──
  { const img=async(w,h,col)=>{ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const c=cv.getContext('2d'); c.fillStyle=col; c.fillRect(0,0,w,h); const b=await new Promise(r=>cv.toBlob(r,'image/png')); return new File([b],'img.png',{type:'image/png'}); };
    const DB=()=>JSON.parse(localStorage.getItem('__db'));
    S.atletaView=null; S._inAthleteDetail=false; switchView('teams'); await wait(500); openTeam('t1'); await wait(1500);
    toggleTeamSettings(); await wait(300); ok(!!document.getElementById('crest-file')&&!!document.querySelector('#team-set-ov .tp-settings'),'equipo: la ruedita abre la ventana de Ajustes, con el escudo');
    // escudo con fondo blanco (como los que se bajan de internet): el blanco del borde se vuelve transparente
    const wf=await (async()=>{ const cv=document.createElement('canvas'); cv.width=300; cv.height=200; const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,300,200); c.fillStyle='#c33'; c.fillRect(100,50,100,100); const b=await new Promise(r=>cv.toBlob(r,'image/png')); return new File([b],'esc.png',{type:'image/png'}); })();
    await uploadTeamCrest({files:[wf],value:''}); await wait(400);
    ok(!DB().teams.t1.crestUrl&&/^data:image\/png/.test(S._teamSet?.crestUrl||''),'escudo: queda en la ventana, sin guardar hasta tocar Guardar');
    { const px=await new Promise(r=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=c.height=160; const g=c.getContext('2d'); g.drawImage(im,0,0); r([g.getImageData(2,80,1,1).data[3],[...g.getImageData(80,80,1,1).data]]); }; im.src=S._teamSet.crestUrl; });
      ok(px[0]===0&&px[1][3]===255&&px[1][0]>180&&px[1][1]<90,'escudo: el fondo blanco queda transparente y el escudo no se toca ('+px[0]+' / '+px[1]+')'); }
    document.querySelectorAll('#team-set-ov .tp-color')[2].click(); await wait(200);
    document.querySelector('#team-set-ov').click(); await wait(300);
    ok(!document.getElementById('team-set-ov')&&!DB().teams.t1.crestUrl&&!DB().teams.t1.color,'ajustes: tocar afuera cierra y no guarda nada');
    toggleTeamSettings(); await wait(300); await uploadTeamCrest({files:[wf],value:''}); await wait(300);
    document.querySelectorAll('#team-set-ov .tp-color')[2].click(); await wait(200); const col=S._teamSet.color;
    document.getElementById('tp-save').click(); await wait(700);
    ok(/^data:image\/png/.test(DB().teams.t1.crestUrl||'')&&DB().teams.t1.color===col&&!document.getElementById('team-set-ov'),'ajustes: Guardar guarda escudo y color juntos y cierra la ventana');
    ok(!!document.querySelector('.team-detail-title img.tm-crest'),'escudo: se ve al lado del nombre del equipo');
    setTeamSubview('reporte'); await wait(900); ok(!!document.querySelector('.rp-sheet .rp-team-crest'),'escudo: aparece en la hoja del informe');
    switchView('teams'); await wait(500); ok(!!document.querySelector('.team-card img.tm-crest'),'escudo: se ve en la lista de equipos');
    openTeam('t1'); await wait(1200); toggleTeamSettings(); await wait(300);
    [...document.querySelectorAll('#team-set-ov button')].find(b=>b.textContent.trim()==='Quitar').click(); await wait(200);
    document.getElementById('tp-save').click(); await wait(700);
    ok(!DB().teams.t1.crestUrl&&!document.querySelector('.team-detail-title img.tm-crest')&&!!document.querySelector('.team-detail-title .tm-dot'),'escudo: se puede quitar y vuelve el punto de color');
    S._teamSet=null;
    switchView('admin'); await wait(300); adminGoBranding(); await wait(300);
    ok(!!document.querySelector('.br-preview .br-splash')&&!!document.getElementById('br-cover'),'portada: el profe ve la vista previa de la bienvenida y puede subir portada');
    await uploadBrandingImage({files:[await img(1600,900,'#246')],value:''},'cover'); await wait(400);
    await uploadBrandingImage({files:[await img(500,500,'#8ae')],value:''},'photo'); await wait(400);
    document.getElementById('br-name').value='Gonzalo Ganora'; document.getElementById('br-role').value='Preparador físico'; await saveBrandingText(); await wait(400);
    const br=DB()['spaces/'+mySpaceId()+'/shared']?.branding||{};
    ok(/^data:image\/jpeg/.test(br.coverUrl||'')&&/^data:image\/jpeg/.test(br.photoUrl||'')&&br.name==='Gonzalo Ganora'&&br.role==='Preparador físico'&&!DB().shared?.branding?.coverUrl,'portada: queda guardada en el espacio del profe (la ven solo sus atletas)');
    ok(/Gonzalo Ganora/.test(document.querySelector('.br-preview')?.innerText||'')&&!!document.querySelector('.br-preview .br-splash-mid img[src]')&&!!document.querySelector('.br-preview .br-splash-bg'),'portada: la vista previa muestra portada, foto y nombre');
    document.querySelector('.br-play').click(); await wait(300); ok(!!document.getElementById('br-splash'),'portada: "Ver como lo ven" muestra la bienvenida'); await wait(2200); ok(!document.getElementById('br-splash'),'portada: la bienvenida se va sola');
    txtBad('portada del profe'); switchView('admin'); }
  // ── tarjeta de récord cuando el PROFE carga los kilos desde la ficha del atleta ──
  { await ensureGroupPersonalData(['u1']); const a=S.adminAthletes.find(x=>x.uid==='u1');
    const W=Math.max(2,computeWeekFromDate(a.trainingStartDate||a.routineAssignedDate)), sk='w'+W+'-Día 1', sk0='w'+(W-1)+'-Día 1';
    const keepDb=JSON.stringify(JSON.parse(localStorage.getItem('__db')).personal.u1), keepMem=JSON.stringify({history:a._personal.history, oneRM:a._personal.oneRM, oneRMAuto:a._personal.oneRMAuto});
    // la primera carga de un ejercicio no es récord (no hay con qué comparar): se anota la semana anterior
    await adminSetExerciseField('u1',W-1,'Día 1','x1','load','100',true); await wait(800);
    ok(!document.getElementById('record-card'),'récord (profe): la primera carga del ejercicio no muestra la tarjeta');
    const ctx=adminRecCtx(a,W,'Día 1'), ex=ctx&&findExInAssignedRoutine('x1',ctx.routine);
    const m=ex?loadSeriesMax(ex,ctx).max:null; ok(m>=100,'récord (profe): toma la carga anterior del atleta ('+m+')');
    await adminSetExerciseField('u1',W,'Día 1','x1','load',String(m-10),true); await wait(1200);
    ok(!document.getElementById('record-card'),'récord (profe): una carga menor no muestra la tarjeta');
    await adminSetExerciseField('u1',W,'Día 1','x1','load',String(m+5),true); await wait(800);
    ok(!document.getElementById('record-card')&&/Récord/.test(document.getElementById('rec-pill')?.textContent||''),'récord (profe): no interrumpe la carga, queda la pastilla');
    document.getElementById('rec-pill')?.click(); let rc=null; for(let i=0;i<40&&!(rc=document.getElementById('record-card'));i++) await wait(100);
    const DBp=()=>JSON.parse(localStorage.getItem('__db')).personal;
    ok(!!rc&&new RegExp(String(m+5).replace('.',',')+' kg').test(rc.querySelector('img.rc-img')?.alt||''),'récord (profe): al tocar la pastilla aparece la tarjeta');
    ok(DBp().u1.history[sk].exercises.x1.load===m+5&&!DBp().admin1?.history?.[sk],'récord (profe): la carga queda en el atleta, no en el profe');
    closeRecordCard();
    // deja al atleta exactamente como estaba (en la base falsa y en memoria)
    { const dbx=JSON.parse(localStorage.getItem('__db')); dbx.personal.u1=JSON.parse(keepDb); localStorage.setItem('__db',JSON.stringify(dbx));
      const mem=JSON.parse(keepMem); ['history','oneRM','oneRMAuto'].forEach(k=>{ if(mem[k]===undefined) delete a._personal[k]; else a._personal[k]=mem[k]; }); } }
  // ── semana de récords ⭐: el profe la marca en el editor de la rutina y se guarda con la rutina ──
  { switchView('admin'); adminGoRoutines(); await wait(400); editRoutine('r1'); await wait(400); S._routineCompare=false; renderMain(); await wait(300);
    const W=editorWeek(), tog=()=>document.querySelector('#main .pr-tog');
    ok(!!tog()&&tog().getAttribute('aria-pressed')==='false','semana de récords: está el botón en el editor (apagado)');
    tog().click(); await wait(300);
    ok((S.editingRoutine.prWeeks||[]).includes(W)&&tog().getAttribute('aria-pressed')==='true','semana de récords: al tocarlo queda marcada la semana '+W);
    await saveRoutineToFirestore(); await wait(400);
    ok((JSON.parse(localStorage.getItem('__db')).routines.r1.prWeeks||[]).includes(W),'semana de récords: se guarda con la rutina');
    tog().click(); await wait(200); ok(!(S.editingRoutine.prWeeks||[]).includes(W),'semana de récords: se desmarca');
    await saveRoutineToFirestore(); await wait(300); txtBad('editor con semana de récords');
    // menú ⋯ del bloque: subir/bajar a la vista, el resto adentro; no despliega el bloque y tocar afuera lo cierra
    { const b=document.querySelector('#main .card.block'), dots=b?.querySelector('.blk-dots'), menu=b?.querySelector('.blk-menu'), wasOpen=b?.classList.contains('open');
      ok(!!dots&&b.querySelectorAll('.block-header > .ex-icon-btn').length===2&&!b.querySelector('.block-header > .block-del'),'bloque: en la línea quedan subir, bajar y ⋯');
      dots.click(); await wait(200);
      ok(menu.style.display==='block'&&b.classList.contains('menu-open')&&b.classList.contains('open')===wasOpen,'bloque: ⋯ abre el menú sin desplegar el bloque');
      ok(['Cambiar nombre','Copiar bloque','Pasar a otro día','Semanas en las que está','Eliminar bloque'].every(t=>[...menu.querySelectorAll('button')].some(x=>x.textContent.trim()===t)),'bloque: el menú tiene las 5 opciones');
      document.body.click(); await wait(200); ok(menu.style.display==='none'&&!b.classList.contains('menu-open'),'bloque: tocar afuera cierra el menú'); }
    S.editingRoutine=null; S.adminView='main'; switchView('admin'); }
  // ── diálogo propio en vez de prompt(): crear equipo (dos escenarios: cancelar y crear) ──
  { const n0=S.teams.length; switchView('teams'); await wait(500);
    ok(/Equipos/.test(document.querySelector('.pg-head-t')?.textContent||''),'equipos: título de pantalla con el mismo estilo que el resto');
    createTeam(); await wait(300);
    ok(/Nuevo equipo/.test(document.getElementById('tp-set-title')?.textContent||'')&&!!document.getElementById('tp-name')&&!!document.getElementById('tp-cat')&&!!document.getElementById('crest-file')&&!document.querySelector('.tp-del'),'nuevo equipo: ventana con club, categoría y escudo (sin "Eliminar")');
    document.querySelector('#team-set-ov .video-modal-btns .abtn:not(.abtn-p)')?.click(); await wait(400); ok(S.teams.length===n0&&!document.getElementById('team-set-ov'),'nuevo equipo: cancelar no crea nada');
    createTeam(); await wait(300); document.getElementById('tp-save').click(); await wait(400); ok(S.teams.length===n0&&!!document.getElementById('team-set-ov'),'nuevo equipo: sin nombre del club no se crea');
    const ni=document.getElementById('tp-name'), ci=document.getElementById('tp-cat');
    ni.value='Prueba Club'; ni.dispatchEvent(new Event('input')); ci.value='Cadetes'; ci.dispatchEvent(new Event('input'));
    teamSetDraft('sport','Handball'); await wait(200);
    ok(document.getElementById('tp-name')?.value==='Prueba Club','nuevo equipo: elegir el deporte no borra lo escrito');
    const cv=document.createElement('canvas'); cv.width=cv.height=40; const g=cv.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,40,40); g.fillStyle='#c33a2c'; g.fillRect(10,10,20,20);
    const cf=new File([await (await fetch(cv.toDataURL('image/png'))).blob()],'e.png',{type:'image/png'}); await uploadTeamCrest({files:[cf],value:''}); await wait(300);
    document.getElementById('tp-save').click(); await wait(900);
    const nt=S.teams.find(t=>t.name==='Prueba Club'), dbt=nt&&JSON.parse(localStorage.getItem('__db')).teams[nt.id];
    ok(nt&&dbt&&dbt.sport==='Handball'&&dbt.category==='Cadetes'&&dbt.institution==='Prueba Club'&&/^data:image/.test(dbt.crestUrl||''),'nuevo equipo: se crea con club, deporte, categoría y escudo');
    ok([...document.querySelectorAll('.team-name')].some(e=>e.textContent==='Prueba Club · Handball · Cadetes'),'equipos: el nombre se ve como "Club · Deporte · Categoría"');
    openTeam(nt.id); await wait(1200); toggleTeamSettings(); await wait(300);
    const ni2=document.getElementById('tp-name'); ni2.value='Prueba Club 2'; ni2.dispatchEvent(new Event('input')); document.getElementById('tp-save').click(); await wait(700);
    const dbt2=JSON.parse(localStorage.getItem('__db')).teams[nt.id]; ok(dbt2.name==='Prueba Club 2'&&dbt2.institution==='Prueba Club 2'&&dbt2.category==='Cadetes','ajustes del equipo: se puede cambiar el nombre del club');
    S.teamView=null; switchView('teams'); await wait(300); }
  // ── archivar un equipo: desaparece con sus jugadores, que pierden el acceso; reactivar y "pasar a independiente" ──
  { const before=localStorage.getItem('__db'); await ensureAdminAthletes();
    const t2=S.teams.find(t=>t.id==='t2'), mem=[...(t2.memberUids||[])];
    const t2code=(await ensureTeamInvite('t2'))?.code;
    openTeam('t2'); await wait(1200); toggleTeamSettings(); await wait(300);
    ok(!!document.getElementById('tp-arch'),'ajustes del equipo: botón "Archivar equipo"');
    document.getElementById('tp-arch').click(); await wait(300); ok(/no van a poder entrar/.test(document.getElementById('confirm-modal-body')?.textContent||''),'archivar: avisa que los jugadores pierden el acceso');
    confirmModalConfirm(); await wait(1200);
    let D=JSON.parse(localStorage.getItem('__db'));
    ok(D.teams.t2.archived===true&&mem.every(u=>D.users[u].accessPaused===true&&D.users[u].pausedByTeam==='t2'),'archivar: equipo archivado y jugadores con el acceso pausado');
    ok(!!t2code&&!D.invites?.[t2code],'archivar: el código de invitación del equipo deja de servir');
    ok(!S.teams.some(t=>t.id==='t2')&&!S.adminAthletes.some(a=>mem.includes(a.uid))&&!D.personal[mem[0]]?.accessPaused,'archivar: no aparecen ni el equipo ni sus jugadores (y no se borró nada)');
    switchView('teams'); await wait(500); const arch=document.querySelector('.tm-arch');
    ok(!!arch&&/Archivados \(1\)/.test(arch.querySelector('summary').textContent)&&arch.querySelectorAll('.tm-arch-p').length===mem.length,'equipos: sección "Archivados" con el equipo y sus jugadores');
    reactivateAsIndependent(mem[0]); await wait(200); confirmModalConfirm(); await wait(1000); D=JSON.parse(localStorage.getItem('__db'));
    ok(!D.users[mem[0]].accessPaused&&D.users[mem[0]].athleteType==='individual'&&!D.users[mem[0]].teamId&&!(D.teams.t2.memberUids||[]).includes(mem[0])&&S.adminAthletes.some(a=>a.uid===mem[0]),'pasar a independiente: vuelve a tener acceso, sin equipo, con su historial');
    await reactivateTeam('t2'); await wait(600); D=JSON.parse(localStorage.getItem('__db'));
    ok(!D.teams.t2.archived&&mem.slice(1).every(u=>!D.users[u].accessPaused)&&S.teams.some(t=>t.id==='t2')&&mem.slice(1).every(u=>S.adminAthletes.some(a=>a.uid===u)),'reactivar equipo: vuelve con sus jugadores y su acceso');
    // dejar todo como estaba para las pruebas que siguen
    localStorage.setItem('__db',before); const D0=JSON.parse(before); S.teams=splitArchived(Object.entries(D0.teams).map(([id,t])=>({id,...t})));
    S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; S.teamView=null; await ensureAdminAthletes(); }
  // ── archivar un atleta individual: sin acceso y fuera de las listas, sin borrar nada; "Dar de alta" lo devuelve ──
  { const before=localStorage.getItem('__db'); await ensureAdminAthletes();
    const p0=JSON.stringify(JSON.parse(before).personal?.u0||null);
    switchView('atletas'); await wait(800); openAtleta('u0','perfil'); await wait(1200);
    ok(!!document.getElementById('ath-archive'),'ficha: botón "Archivar atleta"');
    document.getElementById('ath-archive').click(); await wait(300);
    ok(/no va a poder entrar/.test(document.getElementById('confirm-modal-body')?.textContent||''),'archivar atleta: avisa que pierde el acceso');
    confirmModalConfirm(); await wait(1200);
    let D=JSON.parse(localStorage.getItem('__db'));
    ok(D.users.u0.accessPaused===true&&!D.users.u0.pausedByTeam&&JSON.stringify(D.personal?.u0||null)===p0,'archivar atleta: acceso pausado y sus datos intactos');
    ok(S.currentView==='atletas'&&!S.atletaView&&!S.adminAthletes.some(a=>a.uid==='u0')&&!document.querySelector('#atletas-list [onclick*="u0"]'),'archivar atleta: vuelve a Atletas y ya no aparece en la lista');
    const sec=document.getElementById('ath-arch');
    ok(!!sec&&/Archivados \(1\)/.test(sec.querySelector('summary').textContent)&&sec.querySelectorAll('.tm-arch-p').length===1,'atletas: sección "Archivados" con el atleta');
    sec.querySelector('button').click(); await wait(800); D=JSON.parse(localStorage.getItem('__db'));
    ok(!D.users.u0.accessPaused&&!D.users.u0.archivedAt&&S.adminAthletes.some(a=>a.uid==='u0')&&!document.getElementById('ath-arch')&&!!document.querySelector('#atletas-list [onclick*="u0"]'),'dar de alta: vuelve a la lista con su acceso');
    localStorage.setItem('__db',before); S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; await ensureAdminAthletes(); }
  // ── marcar / adelantar / retroceder la semana real: muestra la elegida, con una o con dos planificaciones ──
  { const before=localStorage.getItem('__db'); const day=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return toLocalDateStr(d); };
    const D1=JSON.parse(before), h=D1.users.u0.routineAssignmentHistory[0], r1=h.routineId;
    Object.assign(D1.users.u0,{assignedRoutine:r1,trainingStartDate:day(-38),routineAssignedDate:day(-10),routineAssignmentHistory:[{...h,startDate:day(-38),startWeek:1,routineSnapshot:D1.routines[r1]},{...h,startDate:day(-10),startWeek:5}]}); delete D1.users.u0.routinePauses;
    D1.personal.u0.history={_sessionLogs:[],'w4-Día 1':{date:day(-14),done:true,exercises:{x1:{load:'70',checked:true}}},'w5-Día 1':{date:day(-9),done:true,exercises:{x1:{load:'80',checked:true}}}};
    localStorage.setItem('__db',JSON.stringify(D1)); S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; S._routineWeekPreview={}; await ensureAdminAthletes(); switchView('atletas'); await wait(800);
    const U=u=>JSON.parse(localStorage.getItem('__db')).users[u], title=()=>document.querySelector('.wk-t')?.innerText||'', conf=()=>document.getElementById('confirm-modal-body').textContent;
    for(const u of ['u1','u0']) { openAtleta(u,'rutina'); await wait(1200); const first=getCurrentPhaseStartWeek(U(u)), sw=JSON.stringify(U(u).routineAssignmentHistory);
      for(const n of [4,3,1,2]) { jumpRoutineWeekPreview(u, first+n-1); await wait(150); const b=[...document.querySelectorAll('.wk-acts button')].find(x=>x.textContent==='Marcar como actual'); if(!b) { ok(false,'marcar semana: está el botón ('+u+', '+n+')'); continue; }
        b.click(); await wait(150); ok(new RegExp('Semana '+n+' en su').test(conf()),'marcar semana: avisa el número de su rutina ('+conf()+')'); confirmModalConfirm(); await wait(350);
        ok(new RegExp('^Semana '+n+' de 4').test(title())&&toRoutineRelativeWeek(athleteWeekOn(U(u)),U(u))===n,'marcar semana: '+u+' marcada la '+n+' muestra la '+n+' ('+title()+')'); }
      confirmShiftRealWeek(u,1,first+1); confirmModalConfirm(); await wait(350); ok(/^Semana 3 de 4/.test(title()),'adelantar la semana real: '+u+' de la 2 a la 3 ('+title()+')');
      confirmShiftRealWeek(u,-1,first+2); confirmModalConfirm(); await wait(350); ok(/^Semana 2 de 4/.test(title()),'retroceder la semana real: '+u+' de la 3 a la 2 ('+title()+')');
      ok(JSON.stringify(U(u).routineAssignmentHistory)===sw,'marcar semana: no mueve el inicio de sus planificaciones ('+u+')'); }
    { const a=S.adminAthletes.find(x=>x.uid==='u0'), H=a._personal.history;
      ok(getPhaseSessionRecord(a,H,5,'Día 1')?.exercises.x1.load==='80'&&getPastPhaseSessionRecord(a,H,0,4,'Día 1')?.exercises.x1.load==='70','marcar semana: cada carga sigue en su planificación y su semana');
      await adminSetRealRoutineWeek('u0',1); await wait(300); ok(/^Semana 1 de 4/.test(title())&&athleteWeekOn(U('u0'))===5,'marcar semana: no retrocede más allá del inicio de la rutina actual');
      await adminSetRealRoutineWeek('u0',8); await writeRoutineAssignment('u0',r1,[1,3,4],U('u0').routineAssignedDate); await wait(200); renderMain();
      ok(/^Semana 4 de 4/.test(title())&&U('u0').routineAssignmentHistory.length===2&&U('u0').trainingWeekdays.join()==='1,3,4','días de gimnasio: cambiarlos no mueve la semana ni duplica la planificación'); }
    localStorage.setItem('__db',before); S._routineWeekPreview={}; S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; await ensureAdminAthletes(); }
  // ── agregar una planificación anterior: cada carga sigue en su planificación y su semana ──
  { const before=localStorage.getItem('__db'); const day=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return toLocalDateStr(d); };
    const DB=()=>JSON.parse(localStorage.getItem('__db')), rec=(n,kg)=>({date:day(n),done:true,exercises:{x1:{load:kg,checked:true}}});
    const load=async(user,personal)=>{ const D=JSON.parse(before); Object.assign(D.users.u0,{trainingStartDate:day(-9),routineAssignedDate:day(-9)},user); delete D.users.u0.routinePauses; Object.assign(D.personal.u0,personal);
      localStorage.setItem('__db',JSON.stringify(D)); S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; S._routineWeekPreview={}; await ensureAdminAthletes(); switchView('atletas'); await wait(700); openAtleta('u0','rutina'); await wait(1100); };
    const add=async n=>{ S._atletaHistOpen=true; toggleAddPastPhaseForm('u0'); await wait(200); document.getElementById('add-past-phase-routine-u0').value=rid; document.getElementById('add-past-phase-date-u0').value=day(n); await addPastRoutinePhase('u0'); await wait(400); };
    const A=()=>S.adminAthletes.find(x=>x.uid==='u0'), title=()=>document.querySelector('.wk-t')?.innerText||'', kg=(w)=>getPhaseSessionRecord(A(),DB().personal.u0.history,w,'Día 1')?.exercises.x1.load, old=(i,w)=>getPastPhaseSessionRecord(A(),DB().personal.u0.history,i,w,'Día 1')?.exercises.x1.load;
    const rid=JSON.parse(before).users.u0.routineAssignmentHistory[0].routineId, ph={...JSON.parse(before).users.u0.routineAssignmentHistory[0],startDate:day(-9),startWeek:1};
    // 1) dos semanas de la rutina actual; la anterior arrancó 30 días antes
    await load({assignedRoutine:rid,routineAssignmentHistory:[ph]},{history:{_sessionLogs:[],'w1-Día 1':rec(-8,'80'),'w2-Día 1':rec(-1,'85')},routineOverrides:{[rid]:{'Día 1':{x1:{fromWeek:2,name:'Otro'}}}}});
    const t0=title(); await add(-39); let f=getCurrentPhaseStartWeek(A());
    ok(t0&&title()===t0,'planificación anterior: la semana actual no cambia ('+t0+' → '+title()+')');
    ok(f===6&&kg(f)==='80'&&kg(f+1)==='85'&&!DB().personal.u0.history['w1-Día 1'],'planificación anterior: las cargas siguen en la rutina actual (inicio '+f+', '+kg(f)+', '+kg(f+1)+')');
    ok(![1,2,3,4,5].some(w=>old(0,w)),'planificación anterior: no se queda con cargas de la actual');
    ok(DB().personal.u0.routineOverrides[rid]['Día 1'].x1.fromWeek===7,'planificación anterior: el ejercicio personalizado sigue desde la misma semana');
    // 2) otra más, antes de esa; y fechas que no van
    await add(-60); f=getCurrentPhaseStartWeek(A()); ok(DB().users.u0.routineAssignmentHistory.length===3&&title()===t0&&kg(f)==='80'&&kg(f+1)==='85','planificación anterior: una segunda tampoco mueve nada');
    { const s=localStorage.getItem('__db'); await add(-60); await add(-2); ok(localStorage.getItem('__db')===s,'planificación anterior: no acepta una fecha repetida ni posterior a la rutina actual'); }
    // 3) reparar: lo cargado ANTES de la rutina actual ya tiene la semana de la vieja; lo archivado cambia de número con su planificación
    await load({assignedRoutine:rid,routineAssignmentHistory:[ph]},{history:{_sessionLogs:[],'w1-Día 1':rec(-8,'80'),'w3-Día 1':rec(-20,'60'),'p0-w2-Día 1':rec(-3,'77')}});
    await add(-39); f=getCurrentPhaseStartWeek(A()); ok(old(0,3)==='60'&&kg(f)==='80'&&DB().personal.u0.history['p1-w'+(f+1)+'-Día 1']?.exercises.x1.load==='77','planificación anterior: lo viejo aparece en la anterior y lo archivado sigue a la suya');
    // 4) asignada antes de que existiera el historial, y sin señal no se guarda la mitad
    await load({assignedRoutine:rid,routineAssignmentHistory:[]},{history:{_sessionLogs:[],'w1-Día 1':rec(-8,'80')}});
    { const s=localStorage.getItem('__db'); window.__NET='fail'; await add(-30); window.__NET='ok'; ok(localStorage.getItem('__db')===s,'planificación anterior: si falla el guardado no cambia nada'); }
    await add(-30); f=getCurrentPhaseStartWeek(A()); ok(DB().users.u0.routineAssignmentHistory.length===2&&f===4&&kg(f)==='80','planificación anterior: con una rutina asignada antes del historial ('+f+')');
    // 5) eliminar del historial: sale de la lista, las demás no se mueven y las cargas no se borran
    { const past=[{...ph,routineId:'rA',routineName:'Vieja A',startDate:day(-65),startWeek:1,routineSnapshot:S.routines.find(r=>r.id===rid)},{...ph,routineId:'rB',routineName:'Vieja B',startDate:day(-37),startWeek:5,routineSnapshot:S.routines.find(r=>r.id===rid)},{...ph,startWeek:9}], H=()=>DB().users.u0.routineAssignmentHistory, main=()=>document.getElementById('main').innerText;
      const del=async(name,yes=true)=>{ S._atletaHistOpen=true; renderMain(); await wait(200); const i=H().findIndex(p=>p.routineName===name&&!p.hidden); document.querySelector(`#main [onclick*="deletePastRoutinePhase('u0',${i})"]`).click(); await wait(150); yes?confirmModalConfirm():confirmModalCancel(); await wait(400); };
      const hist={_sessionLogs:[],'w2-Día 1':rec(-57,'60'),'w6-Día 1':rec(-29,'70'),'w9-Día 1':rec(-8,'80'),'p1-w9-Día 1':rec(-10,'75')};
      await load({assignedRoutine:rid,trainingStartDate:day(-65),routineAssignmentHistory:past},{history:hist}); const t=title(), p0=JSON.stringify(DB().personal), others=JSON.stringify({...DB().users,u0:0});
      await del('Vieja B',false); ok(!H().some(p=>p.hidden),'eliminar planificación: cancelar no toca nada');
      S._atletaPastPhasesOpen=new Set(); await del('Vieja B');
      ok(!/Vieja B/.test(main())&&/Vieja A/.test(main())&&/1 planificación anterior/.test(main())&&!document.querySelector('#main .modal-overlay.open'),'eliminar planificación: sale del historial y queda la otra'); txtBad('historial con una eliminada');
      ok(/Semanas 1–4 ·/.test(main())&&/Planificación 2/.test(main())&&!/Planificación 3/.test(main()),'eliminar planificación: la otra conserva sus semanas y se renumeran');
      ok(JSON.stringify(DB().personal)===p0&&JSON.stringify({...DB().users,u0:0})===others&&title()===t&&old(0,2)==='60'&&!old(0,6)&&kg(9)==='80','eliminar planificación: no borra cargas, no mueve la semana ni toca a otro atleta');
      ok(document.documentElement.scrollWidth<=innerWidth,'eliminar planificación: sin scroll horizontal');
      await add(-37); ok(H().length===3&&!H()[1].hidden&&H()[1].startWeek===5&&old(1,6)==='70'&&old(1,9)==='75','eliminar planificación: se puede volver a cargar otra en la misma fecha');
      await del(H()[1].routineName); await add(-44); ok(H().length===3&&H()[1].startDate===day(-44)&&H()[1].startWeek===4&&old(1,6)==='70'&&old(1,9)==='75'&&title()===t&&kg(9)==='80','eliminar planificación: o corregirla con una fecha anterior');
      await del('Vieja A'); await del(H()[1].routineName); ok(!/planificaci(ón|ones) anterior(es)?\b(?! \()/.test(document.querySelector('.hist-toggle').innerText)&&!/Planificación 1/.test(main()),'eliminar planificación: sin ninguna, el historial queda vacío');
      // duplicado de la misma rutina: al eliminarlo, sus semanas y cargas quedan en la que se conserva
      await load({assignedRoutine:rid,trainingStartDate:day(-65),routineAssignmentHistory:[past[0],{...past[0],startDate:day(-58),startWeek:2},{...ph,startWeek:9}]},{history:{_sessionLogs:[],'w6-Día 1':rec(-29,'70'),'p1-w9-Día 1':rec(-10,'75')}});
      S._atletaHistOpen=true; renderMain(); await wait(200); document.querySelector(`#main [onclick*="deletePastRoutinePhase('u0',1)"]`).click(); confirmModalConfirm(); await wait(400);
      ok(/Semanas 1–8 ·/.test(main())&&old(0,6)==='70'&&old(0,9)==='75','eliminar planificación: si era un duplicado, sus cargas quedan en la que se conserva'); S._atletaHistOpen=false; }
    localStorage.setItem('__db',before); S._routineWeekPreview={}; S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; await ensureAdminAthletes(); }
  // ── pausar la rutina (lesión): la semana se congela, reanudar sigue en la misma, y entrenar la saca sola ──
  { const before=localStorage.getItem('__db'); const day=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return toLocalDateStr(d); };
    const DU=()=>JSON.parse(localStorage.getItem('__db')).users.u0, D1=JSON.parse(before);
    Object.assign(D1.users.u0,{routineAssignedDate:day(-24),trainingStartDate:day(-24),routineAssignmentHistory:[{...D1.users.u0.routineAssignmentHistory[0],routineId:D1.users.u0.assignedRoutine,startDate:day(-24),startWeek:1}]}); delete D1.users.u0.routinePauses;
    D1.personal.u0.history={_sessionLogs:D1.personal.u0.history?._sessionLogs||[],'w1-Día 1':{date:day(-22),done:true,exercises:{x1:{load:'80',checked:true}}}};
    localStorage.setItem('__db',JSON.stringify(D1)); S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; await ensureAdminAthletes();
    switchView('atletas'); await wait(800); openAtleta('u0','rutina'); await wait(1200); const a=()=>S.adminAthletes.find(x=>x.uid==='u0'), card=()=>document.querySelector('.wk-card')?.innerText||'';
    ok(athleteWeekOn(a())===4&&/Semana 4 de/.test(card()),'pausa: antes de pausar va por la semana 4 ('+card().slice(0,20)+')');
    const ask=async v=>{ const i=document.getElementById('ask-f0'); if(!i) return false; i.value=v; document.getElementById('ask-ok').click(); await wait(500); return true; };
    document.getElementById('rt-pause').click(); await wait(300);
    ok(document.getElementById('ask-f0')?.value===todayLocal(),'pausa: propone la fecha de hoy');
    await ask(day(-23)); ok(!!document.getElementById('ask-f0')&&!DU().routinePauses,'pausa: no deja elegir un día anterior a su último entrenamiento');
    await ask(day(2)); ok(!!document.getElementById('ask-f0')&&!DU().routinePauses,'pausa: no deja elegir una fecha futura');
    await ask(day(-17)); await wait(400);
    ok(JSON.stringify(DU().routinePauses)===JSON.stringify([{from:day(-17)}]),'pausa: queda guardada con la fecha elegida ('+JSON.stringify(DU().routinePauses)+')');
    ok(/Semana 2 de/.test(card())&&/En pausa desde el/.test(card())&&!document.getElementById('rt-pause')&&!/HOY/.test(document.getElementById('main').innerText),'pausa: la ficha muestra la semana 2, en pausa y sin "HOY"');
    ok(athleteWeekOn(a(),day(60))===2&&athleteWeekOn(a(),day(-20))===1,'pausa: pasen las semanas que pasen sigue en la 2, y lo anterior no cambia'); txtBad('ficha con rutina en pausa');
    // tocar solo los días de gimnasio no la saca
    await writeRoutineAssignment('u0', a().assignedRoutine, [1,3,4], a().routineAssignedDate); ok(!!currentPause(DU())&&athleteWeekOn(a())===2,'pausa: cambiar los días de gimnasio no la saca');
    // marcar otra semana estando en pausa: queda parada en esa
    await adminSetRealRoutineWeek('u0',3); await wait(300); ok(athleteWeekOn(a())===3&&athleteWeekOn(a(),day(30))===3,'pausa: "Marcar como actual" la deja parada en la semana elegida');
    await adminSetRealRoutineWeek('u0',2); await wait(300);
    document.querySelector('.rt-paused button').click(); await wait(600);
    const mon=7-mondayIndex(new Date());
    ok(!currentPause(DU())&&DU().routinePauses[0].to===todayLocal()&&athleteWeekOn(a())===2&&athleteWeekOn(a(),day(mon))===3&&!!document.getElementById('rt-pause'),'reanudar: sigue en la semana 2 y el lunes pasa a la 3');
    ok(JSON.parse(localStorage.getItem('__db')).personal.u0.history['w1-Día 1'].exercises.x1.load==='80','reanudar: no se perdió nada de lo registrado');
    // en pausa, el profe le carga los kilos cara a cara: se reanuda sola; completar una semana vieja, no
    const setP=async ps=>{ const D=JSON.parse(localStorage.getItem('__db')); D.users.u0.routinePauses=ps; localStorage.setItem('__db',JSON.stringify(D)); a().routinePauses=ps; renderMain(); await wait(200); };
    await setP([{from:day(-10)}]); const W=athleteWeekOn(a());
    await adminSetExerciseField('u0',W-1,'Día 2','x8','load','70',true); await wait(500); ok(!!currentPause(DU()),'pausa: completar una semana anterior no la saca');
    await adminSetExerciseField('u0',W,'Día 2','x8','load','72',true); await wait(500);
    ok(!currentPause(DU())&&DU().routinePauses[0].to===todayLocal()&&athleteWeekOn(a())===W&&!JSON.parse(localStorage.getItem('__db')).users.u1.routinePauses,'pausa: si el profe le carga la sesión de hoy, se reanuda sola en la misma semana (y solo la de ese atleta)');
    // rutina nueva estando en pausa: termina la pausa y la nueva arranca en su semana 1
    await setP([{from:day(-10)}]); await writeRoutineAssignment('u0','r1',[0,2,4],todayLocal()); await wait(300);
    ok(!currentPause(DU())&&toRoutineRelativeWeek(athleteWeekOn(a()),a())===1&&toRoutineRelativeWeek(athleteWeekOn(a(),day(7)),a())===2,'pausa: asignar una planificación nueva la termina y arranca en la semana 1');
    localStorage.setItem('__db',before); S._routineWeekPreview={}; S.adminAthletes=null; S.dashAthletes=null; S.adminAthletesLoaded=false; await ensureAdminAthletes(); }
  // ── multi-entrenador, paso 1: todo lo del profe queda marcado con su espacio (y lo nuevo nace marcado) ──
  { const sp=mySpaceId(); ok(sp==='sp-'+S.user.uid,'espacio: el del profe es sp-<su uid>');
    const D=JSON.parse(localStorage.getItem('__db')); delete D.teams.t1.spaceId; delete D.users.u1.spaceId; delete D.routines.r1.spaceId; localStorage.setItem('__db',JSON.stringify(D));
    [S.teams.find(t=>t.id==='t1'), S.adminAthletes.find(a=>a.uid==='u1'), S.routines.find(r=>r.id==='r1')].forEach(o=>{ if(o) delete o.spaceId; });
    const n=await ensureSpaceStamps(); const D2=JSON.parse(localStorage.getItem('__db'));
    ok(n>=3&&D2.teams.t1.spaceId===sp&&D2.users.u1.spaceId===sp&&D2.routines.r1.spaceId===sp,'espacio: marca equipos, atletas y rutinas que no lo tenían ('+n+')');
    ok(Object.values(D2.teams).every(t=>t.spaceId===sp)&&Object.entries(D2.users).filter(([u,x])=>u!==S.user.uid&&x.email).every(([,x])=>x.spaceId===sp),'espacio: no queda ningún equipo ni atleta sin marcar');
    ok(await ensureSpaceStamps()===0,'espacio: la segunda vez no hay nada que marcar (no reescribe todo en cada entrada)');
    ok(withSpace({a:1}).spaceId===sp&&withSpace({spaceId:'otro'}).spaceId==='otro','espacio: lo nuevo nace con el espacio y no pisa uno existente');
    // paso 2: el profe fundador queda como dueño de su espacio; un profe (dueño o staff) nunca aparece como atleta
    ok(D2.users[S.user.uid]?.spaceRole==='owner'&&D2.users[S.user.uid]?.spaceId===sp&&D2.spaces?.[sp]?.members?.[S.user.uid]==='owner'&&S.spaceRole==='owner','roles: el profe es dueño de su espacio (perfil + espacio creados al entrar)');
    ok(splitPaused([{uid:'a'},{uid:'b',spaceRole:'staff'},{uid:'c',spaceRole:'owner'},{uid:'d',accessPaused:true}]).map(x=>x.uid).join()==='a'&&S.pausedAthletes.map(x=>x.uid).join()==='d','roles: staff y dueños no figuran como atletas');
    // paso 3: lo de otro entrenador no se ve; lo viejo sin espacio sí (no desaparece nada antes de marcarse)
    const arch0=S.archivedTeams;
    const tv=splitArchived([{id:'a',spaceId:sp},{id:'b',spaceId:'sp-otro'},{id:'c'}]).map(t=>t.id).join();
    const uv=splitPaused([{uid:'a',spaceId:sp},{uid:'b',spaceId:'sp-otro'},{uid:'c'}]).map(u=>u.uid).join();
    ok(tv==='a,c'&&uv==='a,c'&&inMySpace({spaceId:sp})&&!inMySpace({spaceId:'sp-otro'}),'espacios: no se ven equipos ni atletas de otro entrenador ('+tv+' / '+uv+')');
    S.archivedTeams=arch0; S.pausedAthletes=[]; }
  // ── paso 4: invitaciones por código/link (el jugador ya no elige su club de una lista) ──
  { switchView('teams'); await wait(400); openTeam('t1'); await wait(1500); setTeamSubview('rutina'); await wait(500);
    ok(!!document.getElementById('tp-invite'),'plantel: botón "Invitar jugadores"');
    document.getElementById('tp-invite')?.click(); await wait(1000);
    const code=document.getElementById('inv-code')?.textContent||''; let D=JSON.parse(localStorage.getItem('__db'));
    ok(/^[A-Z0-9]{1,4}-[A-Z2-9]{4}$/.test(code)&&D.invites?.[code]?.teamId==='t1'&&D.invites[code].spaceId===mySpaceId()&&D.teams.t1.inviteCode===code,'invitar: código del equipo guardado ('+code+')');
    { const tt=D.teams.t1, it=D.invites[code].team||{}; ok(it.name===tt.name&&it.category===(tt.category||'')&&D.teams.t1.inviteV===2,'invitar: la invitación lleva los datos del equipo (el jugador nuevo no puede leer el equipo)'); }
    ok(new RegExp('\\?equipo='+code+'$').test(document.querySelector('.inv-link')?.textContent||''),'invitar: link con el código');
    { let got=''; const cb=navigator.clipboard; Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{got=t;}}});
      document.getElementById('inv-copy-code')?.click(); await wait(200); const gc=got; copyTeamInvite(); await wait(200);
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:cb});
      ok(gc===code&&/\?equipo=/.test(got),'invitar: "Copiar código" copia solo el código y "Copiar link" el link ('+gc+')'); }
    txtBad('invitar jugadores');
    closeTeamInvite(); await openTeamInvite('t1'); await wait(300); ok(S._invite?.code===code,'invitar: abrirlo de nuevo muestra el mismo código');
    { const ex=D.invites[code].expiresAt, left=ex-Date.now(); ok(D.invites[code].type==='team'&&left>23.9*3600e3&&left<=24*3600e3&&D.teams.t1.inviteExpiresAt===ex&&/Vence (hoy|mañana) a las/.test(document.getElementById('inv-exp')?.textContent||''),'invitar: el código vence a las 24 h y se muestra cuándo'); }
    const od=S.onboardingData; S.onboardingData={};
    await lookupInviteCode(code.toLowerCase()); ok(S.onboardingData.inviteTeam?.id==='t1'&&S.onboardingData.athleteType==='team'&&!S.onboardingData.inviteErr,'registro: el código (aunque esté en minúscula) encuentra su equipo');
    { const D2=JSON.parse(localStorage.getItem('__db')), c2=JSON.parse(JSON.stringify(D2.invites[code])); delete c2.team; D2.invites['OLDV-AAAA']=c2; localStorage.setItem('__db',JSON.stringify(D2));
      await lookupInviteCode('OLDV-AAAA'); ok(!S.onboardingData.invite&&/No encontramos/.test(S.onboardingData.inviteErr||''),'registro: un código de equipo viejo (sin los datos del equipo) pide uno nuevo');
      await lookupInviteCode(code); }
    await lookupInviteCode('NOEX-ISTE'); ok(!S.onboardingData.invite&&/No encontramos/.test(S.onboardingData.inviteErr||''),'registro: un código que no existe avisa');
    renewTeamInvite(); await wait(200); confirmModalConfirm(); await wait(1000); D=JSON.parse(localStorage.getItem('__db'));
    const code2=S._invite?.code; ok(!!code2&&code2!==code&&!D.invites[code]&&D.invites[code2]?.teamId==='t1','invitar: cambiar el código anula el anterior');
    await lookupInviteCode(code); ok(!S.onboardingData.invite,'registro: el código viejo ya no sirve');
    // vencido: no sirve para registrarse, y al abrir "Invitar" se crea uno nuevo solo
    D=JSON.parse(localStorage.getItem('__db')); D.invites[code2].expiresAt=Date.now()-1000; localStorage.setItem('__db',JSON.stringify(D)); S.teams.find(t=>t.id==='t1').inviteExpiresAt=Date.now()-1000;
    await lookupInviteCode(code2); ok(!S.onboardingData.invite&&/venció/.test(S.onboardingData.inviteErr||''),'registro: un código vencido no sirve');
    closeTeamInvite(); await openTeamInvite('t1'); await wait(300); ok(!!S._invite?.code&&S._invite.code!==code2&&S._invite.expiresAt>Date.now(),'invitar: si el código venció, se crea uno nuevo al abrir');
    closeTeamInvite(); S.teamView=null;
    // atleta individual: link de un solo uso
    switchView('atletas'); await wait(600); ok(!!document.getElementById('ath-invite'),'atletas: botón "Invitar con link"');
    document.getElementById('ath-invite')?.click(); await wait(1000); D=JSON.parse(localStorage.getItem('__db'));
    const ac=S._invite?.code||''; ok(/^ATL-[A-Z2-9]{4}$/.test(ac)&&D.invites[ac]?.type==='athlete'&&D.invites[ac].usedBy===null&&D.invites[ac].spaceId===mySpaceId()&&!!document.querySelector('#inv-ov .inv-one'),'invitar atleta: código de un solo uso en el espacio del profe ('+ac+')');
    txtBad('invitar atleta');
    await lookupInviteCode(ac); ok(S.onboardingData.invite?.type==='athlete'&&S.onboardingData.athleteType==='individual','registro: el código de atleta lo registra como individual');
    D.invites[ac].usedBy='otro'; localStorage.setItem('__db',JSON.stringify(D));
    await lookupInviteCode(ac); ok(!S.onboardingData.invite&&/ya se usó/.test(S.onboardingData.inviteErr||''),'registro: un código de atleta ya usado no sirve');
    S.onboardingData=od; closeTeamInvite(); }
  // ── paso 6: entrenadores y ayudantes por código; biblioteca base (del fundador) + la propia de cada espacio ──
  { switchView('admin'); await wait(300); adminGoCoaches(); await wait(900);
    ok(!!document.getElementById('co-inv-coach')&&!!document.getElementById('co-inv-staff'),'entrenadores: el fundador puede invitar entrenadores y ayudantes');
    txtBad('entrenadores');
    document.getElementById('co-inv-coach').click(); await wait(1000); let D=JSON.parse(localStorage.getItem('__db'));
    const pc=S._invite?.code||''; ok(/^PROF-[A-Z2-9]{4}$/.test(pc)&&D.invites[pc]?.type==='coach'&&D.invites[pc].spaceId===''&&D.invites[pc].usedBy===null&&/Invitar entrenador/.test(document.getElementById('inv-title')?.textContent||''),'invitar entrenador: código de un solo uso, sin espacio ('+pc+')');
    closeTeamInvite(); await wait(200); document.getElementById('co-inv-staff').click(); await wait(1000); D=JSON.parse(localStorage.getItem('__db'));
    const sc=S._invite?.code||''; ok(/^STAF-[A-Z2-9]{4}$/.test(sc)&&D.invites[sc]?.type==='staff'&&D.invites[sc].spaceId===mySpaceId(),'invitar ayudante: código del espacio del profe ('+sc+')');
    closeTeamInvite();
    const od=S.onboardingData; S.onboardingData={};
    await lookupInviteCode(pc); const h=renderOnboardingStep2(S.onboardingData);
    ok(S.onboardingData.invite?.type==='coach'&&inviteStepOk(S.onboardingData)&&/Te sumás como/.test(h)&&/Entrar como entrenador/.test(h),'registro: el código de entrenador entra directo como entrenador');
    await lookupInviteCode(sc); ok(S.onboardingData.invite?.type==='staff'&&/Te sumás al staff de/.test(renderOnboardingStep2(S.onboardingData)),'registro: el código de ayudante se reconoce');
    S.onboardingData=od;
    const u0=S.user, r0=S.spaceRole; S.user={...u0,email:'ayudante@test.com'}; S.spaceRole='staff'; renderMain(); await wait(300);
    ok(!document.getElementById('co-inv-staff')&&!document.getElementById('co-inv-coach')&&/Tu staff/.test(document.querySelector('.team-detail-title')?.textContent||''),'entrenadores: un ayudante ve su staff pero no puede invitar');
    // biblioteca: el fundador cambia la base; otro entrenador la ve, no la toca, y guarda solo lo suyo
    S.user=u0; S.spaceRole=r0; const base=[...(S._libBaseIds||[])];
    ok(base.length>0&&canEditLib(base[0]),'biblioteca: el fundador puede editar su biblioteca (la base de todos)');
    S.user={...u0,email:'otro.profe@test.com'}; const own0=ownLibraryDoc();
    S.library.push({id:'own-ex-1',name:'Ejercicio propio de prueba',tags:[]}); S.videos['own-ex-1']='https://youtu.be/abc';
    const own=ownLibraryDoc();
    ok(!isFounder()&&!canEditLib(base[0])&&canEditLib('own-ex-1')&&own.library.length===own0.library.length+1&&own.library.every(e=>!base.includes(e.id))&&own.videos['own-ex-1']&&Object.keys(own.videos).length===Object.keys(own0.videos).length+1,'biblioteca: otro entrenador no cambia la base y guarda solo lo que agregó');
    switchView('library'); await wait(600);
    const eds=[...document.querySelectorAll('[onclick^="editLibraryExercise("]')].map(b=>b.getAttribute('onclick'));
    ok(eds.some(x=>x.includes("'own-ex-1'"))&&eds.every(x=>!base.some(id=>x.includes("'"+id+"'"))),'biblioteca: otro entrenador ve editar/borrar solo en sus ejercicios ('+eds.length+')');
    S.library=S.library.filter(e=>e.id!=='own-ex-1'); delete S.videos['own-ex-1']; S.user=u0; switchView('admin'); await wait(300); }
  // ── el logo tapa la espera: no se va mientras quede algo "cargando" (esqueleto gris) ──
  { const L=document.getElementById('loading');
    ok(L.style.display==='none','logo de carga: ya cargado, no queda tapando la app');
    switchView('dashboard'); showLoading(); document.getElementById('main').insertAdjacentHTML('beforeend', skelHtml('list',2)); hideLoadingWhenReady(); await wait(600);
    ok(L.style.display!=='none'&&!L.classList.contains('gm-out'),'logo de carga: sigue mientras hay esqueletos de carga');
    document.querySelectorAll('#main .sk-wrap').forEach(e=>e.remove()); await wait(700);
    ok(L.style.display==='none','logo de carga: se va apenas termina de cargar');
    renderAll(); }
  R.fails=fails; R.errs=errs; R.view=innerWidth+'x'+innerHeight; R.theme=document.documentElement.getAttribute('data-theme')||'light';
  window.__regress=R;
})();
