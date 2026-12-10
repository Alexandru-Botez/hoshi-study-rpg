(function app(){
 'use strict';
 const G=HoshiGame, $=id=>document.getElementById(id);
 const icons={
  dome:'M2 19h20M4 19v-5h16v5M5 14a7 7 0 0 1 14 0M12 4v3M3 11l2 1',
  book:'M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2zM12 6v14',
  map:'M2 5l7-3 6 3 7-3v16l-7 3-6-3-7 3zM9 3v15M15 5v15',
  compass:'M12 2a10 10 0 1 0 .1 0M16 8l-3 6-5 2 3-6z',
  calendar:'M3 6h18v15H3zM7 3v6M17 3v6M3 11h18',
  leaf:'M20 3C10 2 3 6 5 14c2 6 13 6 15-11zM3 21l12-12',
  play:'M7 4l13 8-13 8z', chat:'M3 3h18v13H9l-5 5v-5H3zM7 9h2m2 0h2m2 0h2',
  flask:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
  scroll:'M5 3h12q3 0 3 3v2h-4V6q0-3 2-3M5 3q-2 0-2 3v2h3v10q0 3 3 3h10q2 0 2-4H11q0 4-3 4M9 8h4m-4 4h4',
  cards:'M5 6L2 7l4 14 9-2M7 3h13v15H7zM14 7l2 3-2 3-2-3z',
  moon:'M19 16A8 8 0 0 1 9 4a9 9 0 1 0 10 12z'
 };
 function icon(key){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`}
 document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
 const patterns=[[[4,29],[17,11],[33,18],[49,6],[56,26]],[[4,30],[17,26],[28,9],[39,22],[54,17]],[[4,20],[18,10],[28,30],[44,23],[55,4]],[[5,32],[17,12],[32,20],[43,8],[54,17]],[[5,15],[22,23],[31,8],[41,28],[53,20]]];
 function constellation(i){
  const pts=patterns[i];return `<span class="art"><svg viewBox="0 0 60 40" aria-hidden="true"><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="currentColor" opacity=".6"/>${pts.map(([x,y],j)=>`<path fill="currentColor" d="M${x} ${y-(j%2?3:4)}l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>`).join('')}</svg></span>`
 }
 const key='hoshi.study.v1';
 const blank=()=>({entries:[],session:null,plan:null,selection:null});
 let state=blank(), available=true;
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.entries))state={...state,...saved}}catch{available=false}
 function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{available=false;notify('Il browser non può salvare i progressi su questo dispositivo.')}}
 const selectedDay=()=>G.clampDay(state.session?.day||(state.pickedOn===G.localDay()&&state.selection)||G.localDay());
 let day=selectedDay();
 let quoteIndex=0,mode='',timerMode='',duration=25,selectedHelp='',noticeTimer,sceneOverride='';
 const dateLabel=(date,opts)=>new Date(date+'T12:00:00').toLocaleDateString('it-IT',opts||{day:'numeric',month:'long'});
 const formatMin=n=>n<60?`${n} min`:`${Math.floor(n/60)} h${n%60?' '+n%60+' min':''}`;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function notify(msg){clearTimeout(noticeTimer);$('toast').textContent=msg;noticeTimer=setTimeout(()=>$('toast').textContent='',4200)}
 function quote(){
  const m=G.mission(day);const lines=[m.step,'Ti tengo compagnia. Qual è una cosa che vuoi capire prima di chiudere il quaderno?','Se un passaggio si inceppa, segnalo a margine. Possiamo ripartire proprio da lì.','La cupola è tranquilla. Quanto tempo vuoi dedicare a questa pagina?'];
  $('quote').textContent='«'+(sceneOverride||(quoteIndex===0 && m.index===0?'Facciamo spazio a una sola idea. Apri una nota, io preparo il telescopio.':lines[quoteIndex%lines.length]))+'»';
 }
 function setDay(value){
  if(!value||value!==G.clampDay(value)){notify('Scegli una data dal 3 dicembre al 12 gennaio.');$('day').value=day;return}
  if(state.session&&value!==state.session.day){notify('Chiudi la sessione prima di cambiare giornata.');$('day').value=day;return}
  day=value;state.selection=day;state.pickedOn=G.localDay();save();quoteIndex=0;sceneOverride='';duration=G.mission(day).activity==='Simulazione Moodle'?120:25;render()
 }
 function render(){
  const route=location.hash.slice(1);const page=['atlante','diario'].includes(route)?route:'studio';
  for(const id of ['studio','atlante','diario']){ $(id).hidden=page!==id; const nav=$('nav-'+id);if(id===page)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current')}
  $('page-title').textContent={studio:'Osservatorio',atlante:'Atlante del percorso',diario:'Diario di bordo'}[page];
  const m=G.mission(day),tot=G.totals(state.entries,day);
  $('day').value=day;$('day-label').textContent=dateLabel(day,{day:'numeric',month:'long',year:'numeric'});$('level').textContent='Lv. '+tot.level;
  $('mission-title').textContent=m.index===3?m.activity:m.title;$('task').textContent=m.task;
  $('goal').textContent=`${formatMin(tot.today)} / ${m.activity==='Simulazione Moodle'?'2–3 h':formatMin(m.goal)}`;
  $('daily-progress').max=m.goal;$('daily-progress').value=Math.min(tot.today,m.goal);
  $('chapters').innerHTML=G.phases.map((p,i)=>`<button class="chap ${p.color} ${m.index===i?'active':''}" data-act="phase" data-i="${i}">${constellation(i)}<span class="symbol">${icon(p.icon)}</span><div class="phase-kicker">FASE 0${i+1}${m.index===i?' · ATTIVA':''}</div><h3>${p.name}</h3><small>${p.dates}</small></button>`).join('');
  $('atlas-list').innerHTML=G.phases.map((p,i)=>`<article class="atlas-card ${p.color}"><span class="atlas-icon">${icon(p.icon)}</span><div><div class="phase-kicker">FASE 0${i+1} · ${p.dates}</div><h2>${p.name}</h2><p>${p.task||'Alterna uno scritto Moodle a tempo e un giorno di correzione.'}</p><small>${p.time}</small></div><button class="secondary" data-act="phase" data-i="${i}">Vedi missione</button></article>`).join('');
  quote();timerMode='';timer();if(page==='diario')journal(tot);document.title=$('page-title').textContent+' · Hoshi';
 }
 function journal(t){
  const locked=G.stories.filter(s=>s[0]>t.minutes);
  $('journal').innerHTML=`<div class="stats">${[['Livello',t.level],['Esperienza',t.xp+' XP'],['Studio totale',formatMin(t.minutes)]].map(([n,v])=>`<div class="panel"><div class="metric-label">${n.toUpperCase()}</div><div class="metric">${v}</div></div>`).join('')}</div><div class="section-title"><h2>Ricordi con Hoshi</h2><span>${5-locked.length} / 5</span></div><div class="stories">${G.stories.map(([n,title,story],i)=>`<article class="story">${constellation(i)}<h3>${title}</h3>${t.minutes>=n?`<p>${story}</p>`:`<small>Si apre a ${formatMin(n)} di studio</small>`}</article>`).join('')}</div><div class="section-title"><h2>Sessioni registrate</h2></div><div class="panel">${state.entries.length?[...state.entries].reverse().map(e=>`<div class="log"><div>${esc(e.activity)}<br><small>${dateLabel(e.day)} · ${esc(e.action||'Sessione di studio')}</small></div><strong>${e.minutes} min</strong></div>`).join(''):'<p>Al termine della prima sessione troverai qui i minuti studiati e la missione svolta.</p>'}</div>`;
 }
 function modal(title,body,kicker='HOSHI',name=''){
  mode=name;$('modal-body').innerHTML=`<div class="eyebrow">✦ &nbsp; ${kicker}</div><h2 id="modal-title">${title}</h2>${body}`;
  if(!$('dialog').open)$('dialog').showModal();else $('dialog').scrollTop=0;
 }
 function close(){$('dialog').close();mode=''}
 function timer(){
  const s=state.session,rem=s?G.remaining(s):0,kind=!s?'idle':rem<=0?'done':s.end===null?'pause':'run';
  if(kind!==timerMode){
   timerMode=kind;const m=G.mission(day);if(kind==='idle'){
    const choices=m.activity==='Simulazione Moodle'?[2,15,25,50,120,150,180]:[2,15,25,50,60];if(!choices.includes(duration))duration=25;
    $('timer-panel').innerHTML=`<div class="timer-actions"><select id="duration" aria-label="Durata della sessione">${choices.map(n=>`<option value="${n}" ${n===duration?'selected':''}>${n} min</option>`).join('')}</select><button class="primary" data-act="start">${icon('play')} Inizia sessione</button></div>`;
   }else{
    $('timer-panel').innerHTML=`<div class="inline"><div class="time" id="clock" role="timer" aria-label="Tempo rimanente"></div><span class="timer-info">${{run:'In corso',pause:'In pausa',done:'Tempo concluso'}[kind]}</span></div><div class="timer-info">${esc(s.action)}</div><div class="timer-actions">${kind==='done'?'':`<button class="secondary" data-act="pause">${kind==='run'?'Pausa':'Riprendi'}</button>`}<button class="primary" data-act="finish">${kind==='done'?'Registra sessione':'Termina sessione'}</button></div>`;
   }$('support').hidden=!!s;
  }
  if(s){const sec=Math.ceil(rem/1000);$('clock').textContent=`${Math.floor(sec/60).toString().padStart(2,'0')}:${(sec%60).toString().padStart(2,'0')}`}
 }
 function start(n,action,activity){
  if(state.session)return;const m=G.mission(day);
  state.session={id:crypto.randomUUID?.()||`${Date.now()}-${Math.random()}`,day,duration:n,left:n*60000,end:Date.now()+n*60000,action:action||m.step,activity:activity||m.activity};
  sceneOverride='Ho aperto il quaderno anch’io. Ci ritroviamo qui alla fine della sessione.';save();if($('dialog').open)close();location.hash='studio';render()
 }
 function finish(){
  const s=state.session;if(!s)return;
  if(s.end!==null){s.left=G.remaining(s);s.end=null;save();timer()}
  const n=G.earned(s);
  modal('Com’è andata?',`<p>${n?`Hai cronometrato ${formatMin(n)}. Conferma i minuti dedicati a «${esc(s.activity)}» per aggiungerli al diario.`:'È trascorso meno di un minuto. Puoi chiudere qui o tornare alla sessione in pausa.'}</p>${n?`<label for="credit">Minuti studiati</label><input id="credit" class="field" type="number" min="1" max="${n}" step="1" value="${n}"><button class="primary full" data-act="credit">Registra studio</button>`:''}<button class="secondary full" data-act="discard">Chiudi senza registrare</button><button class="secondary full" data-act="close">Torna al timer</button>`,'FINE SESSIONE','finish')
 }
 function credit(){
  const s=state.session,input=$('credit');if(!s||!input||!input.reportValidity())return;
  const n=Number(input.value);if(!Number.isInteger(n)||n<1||n>G.earned(s))return;
  const before=G.totals(state.entries,day);if(!state.entries.some(e=>e.id===s.id))state.entries.push({id:s.id,day:s.day,activity:s.activity,action:s.action,minutes:n});
  state.session=null;save();const after=G.totals(state.entries,day);const unlocked=G.stories.filter(([at])=>before.minutes<at&&after.minutes>=at);
  sceneOverride=after.today>=G.mission(day).goal?'Hai raggiunto il traguardo di oggi. Chiudiamo il quaderno e godiamoci il cielo.':'Ho segnato il tuo lavoro sulla carta. È un buon momento per fare una pausa.';render();
  modal('Una stella sul diario',`<p>${formatMin(n)} di studio · +${n*2} XP${before.level<after.level?' · Livello '+after.level+' raggiunto':''}.</p>${unlocked.map(([,title,story])=>`<h3 class="help-copy">${title}</h3><p>${story}</p>`).join('')}<p class="help-copy">${sceneOverride}</p><button class="primary full" data-act="close">Chiudi il quaderno</button>`,'SESSIONE REGISTRATA')
 }
 function support(){
  modal('Da dove partiamo?',`<p>Scegli quello che senti adesso. Troviamo insieme un gesto concreto per questa missione.</p><button class="choice" data-act="plan">Continuo a rimandare</button><button class="choice" data-act="fear">Ho paura di sbagliare</button><button class="choice" data-act="tiny">Mi sembra troppo da fare</button>${state.plan?`<div class="saved-plan">Il tuo piano<br><strong>${esc(state.plan)}</strong></div>`:''}`,'UNA MANO DA HOSHI')
 }
 function plan(){
  modal('Quando succede, farò questo',`<p>Collega un momento riconoscibile alla tua prima azione. Puoi modificare entrambi.</p><label for="cue">Se…</label><input class="field" id="cue" maxlength="120" value="mi accorgo che sto rimandando"><label for="action">allora…</label><input class="field" id="action" maxlength="180" value="${esc(G.mission(day).step)}"><button class="primary full" data-act="useplan">Salva il piano e inizia · 2 min</button>`,'PRIMO PASSO')
 }
 function ladder(){
  const m=G.mission(day);const actions=[m.step,'Prova il primo passaggio con gli appunti aperti.','Prova un passaggio a memoria, poi controllalo.'];
  modal('Scegli un passo alla tua portata',`<p>Puoi ripetere lo stesso passo ogni volta che vuoi. Quale ti sembra affrontabile oggi?</p>${actions.map((a,i)=>`<button class="choice" data-act="step" data-i="${i}">${esc(a)}</button>`).join('')}`,'PAURA DI SBAGLIARE');
 }
 function phase(i){
  const p=G.phases[i];let chosen=day>=p.from&&day<=p.to?day:p.from;
  modal(p.title,`<p><b>${p.name}</b> · ${p.dates}</p><p class="help-copy">${p.task||'Dal 28 dicembre alterna prove a tempo e correzioni. Scegli la data per vedere la missione prevista.'}</p><p>${p.time}.</p><label for="phase-day">Giorno della missione</label><input class="field" id="phase-day" type="date" min="${p.from}" max="${p.to}" required value="${chosen}"><button class="primary full" data-act="choose">Apri questa giornata</button>`,'ATLANTE · FASE 0'+(i+1))
 }
 function sources(){
  modal('Come funziona Hoshi',`<p>Ogni minuto di studio confermato vale 2 XP. Ogni 100 XP sali di livello. I ricordi restano nel diario anche dopo una pausa di più giorni.</p><p class="source">Missioni e ricordi rendono visibile il lavoro fatto. Gli effetti della gamification variano tra gli studi. <a href="https://doi.org/10.1007/s10648-019-09498-w" target="_blank" rel="noreferrer">Sailer e Homner</a></p><p class="source">Il piano «se… allora…» associa un segnale a una prima azione. <a href="https://doi.org/10.1080/10463283.2024.2334563" target="_blank" rel="noreferrer">Meta-analisi sui piani di attuazione</a></p><p class="source">La scelta di un passo affrontabile si ispira al lavoro graduale sulle paure. Hoshi offre un aiuto allo studio. Se l’ansia interferisce spesso con la vita quotidiana, puoi parlarne con un professionista. <a href="https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/facing-your-fears/" target="_blank" rel="noreferrer">Guida NHS</a></p><p>Il piano va dal 3 dicembre 2026 al 12 gennaio 2027. Sessioni e piano personale vengono salvati in questo browser.</p>`,'METODO E FONTI')
 }
 document.addEventListener('click',event=>{
  const b=event.target.closest('[data-act]');if(!b)return;
  const act=b.dataset.act,i=Number(b.dataset.i),m=G.mission(day);
  if(act==='phase')phase(i);
  if(act==='choose'){const d=$('phase-day');if(!d.reportValidity())return;const v=d.value;close();setDay(v);location.hash='studio'}
  if(act==='close')close();
  if(act==='start'){
   duration=Number($('duration').value);
   if(m.index===4){modal('Che cosa alleni?',`<p>Le due attività contribuiscono allo stesso obiettivo di due ore.</p><button class="choice" data-act="anki">Anki · rispondi a voce</button><button class="choice" data-act="practice">Prova pratica Moodle</button>`,'MISSIONE DEL GIORNO')}
   else start(duration,m.activity==='Simulazione Moodle'?'Svolgi lo scritto Moodle a tempo.':m.task);
  }
  if(act==='anki')start(duration,m.step,'Anki · orale');
  if(act==='practice')start(duration,'Svolgi un esercizio Moodle e controlla i passaggi.','Moodle · pratica');
  if(act==='pause'&&state.session){const s=state.session;if(s.end===null)s.end=Date.now()+s.left;else {s.left=G.remaining(s);s.end=null}save();timer()}
  if(act==='finish')finish();
  if(act==='credit')credit();
  if(act==='discard'){state.session=null;save();close();render();notify('Sessione chiusa.')}
  if(act==='plan')plan();
  if(act==='fear')ladder();
  if(act==='step'||act==='tiny'){
   selectedHelp=act==='tiny'||i===0?m.step:i===1?'Prova il primo passaggio con gli appunti aperti.':'Prova un passaggio a memoria, poi controllalo.';
   modal('Solo due minuti',`<p>${esc(selectedHelp)}</p><button class="primary full" data-act="micro">Inizia il primo passo</button>`,'PICCOLA MISSIONE');
  }
  if(act==='micro')start(2,selectedHelp);
  if(act==='useplan'){
   const cue=$('cue').value.trim(),a=$('action').value.trim();if(!cue||!a){notify('Completa entrambe le parti del piano.');return}state.plan=`Se ${cue}, allora ${a}`;start(2,state.plan)
  }
 });
 $('dialog').querySelector('.close').onclick=close;$('dialog').addEventListener('close',()=>mode='');
 $('talk').onclick=()=>{sceneOverride='';quoteIndex++;quote()};$('support').onclick=support;$('sources').onclick=sources;
 $('day').onchange=e=>setDay(e.target.value);$('player').onclick=()=>location.hash='diario';
 window.addEventListener('hashchange',render);
 window.addEventListener('storage',e=>{if(e.key!==key||!e.newValue)return;try{const next=JSON.parse(e.newValue);if(!Array.isArray(next.entries))return;state=next;day=selectedDay();if($('dialog').open)close();render()}catch{}});
 duration=G.mission(day).activity==='Simulazione Moodle'?120:25;
 render();setInterval(timer,500);if(!available)notify('Salvataggio locale non disponibile in questo browser.');
})();
