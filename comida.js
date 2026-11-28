/* Registro de comida, alimentos y peso de Serena, con análisis.
   Colecciones compartidas: comidas, pesos; el catálogo de alimentos vive en ajustes.alimentos. */
(()=>{
const ST=window.SerenaStore;if(!ST)return;
const $=s=>document.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PROT=['Pollo','Res','Cordero','Pescado o salmón','Cerdo','Pavo','Huevo','Lácteos','Proteína novedosa (venado, conejo, canguro…)','Hidrolizada (dieta veterinaria)','Varias mezcladas','Otra'];
const COMIO=[['todo','Se lo comió todo'],['rapido','Comió muy rápido'],['poco','Dejó un poco'],['mitad','Dejó la mitad o más'],['nada','No comió']];
const TIPO=[['comida','Comida'],['premio','Premio'],['extra','Casero o extra']];
const DAY=864e5;
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const nowLocal=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
const cssCol=(v,fb)=>{const s=document.createElement('span');s.style.color='var('+v+')';document.body.appendChild(s);const c=getComputedStyle(s).color;s.remove();return c||fb};

/* ---------- Interfaz ---------- */
const sec=document.createElement('section');sec.className='band hidden';sec.id='p-com';
sec.innerHTML=`<div class="wrap grid"><div>
<h2>🍽️ ¿Qué le diste?</h2>
<p class="note" style="margin-top:-6px">Anota cada comida y premio. Con eso la app calcula si le alcanza o se pasa, cómo va su apetito y si algún alimento le cae mal.</p>
<div class="fields">
<label class="field">Alimento<select id="cAli"></select></label>
<label class="field">Cantidad (g)<input id="cG" type="number" inputmode="decimal" min="1" max="3000" step="1" placeholder="250"></label>
<label class="field">Tipo<select id="cTipo">${TIPO.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select></label>
<label class="field">Cuándo<input id="cWhen" type="datetime-local"></label>
</div>
<p style="font-weight:700;margin:0 0 6px">¿Cómo comió?</p>
<div class="chips" id="cComio">${COMIO.map((c,i)=>`<label class="chip"><input type="radio" name="comio" value="${c[0]}"${i?'':' checked'}>${c[1]}</label>`).join('')}</div>
<input class="search" id="cNota" type="text" maxlength="200" placeholder="Nota: le mezclé pollo, estaba inquieta…" aria-label="Nota" style="margin-top:10px;max-width:none">
<div class="act"><button class="btn pri" id="cSave">Guardar comida</button><span class="note" id="cMsg" style="align-self:center"></span></div>

<details class="card" id="cNew" style="margin-top:16px"><summary><b>＋ Mis alimentos</b> <span class="note">croquetas, latas, premios, casero</span></summary>
<p class="note">Las kcal/kg vienen en la etiqueta como «energía metabolizable». Si viene en kcal por taza o por pieza, pregúntame y la convertimos.</p>
<div class="fields">
<label class="field">Nombre<input id="aNom" maxlength="60" placeholder="Croqueta raza grande adulto"></label>
<label class="field">kcal por kg<input id="aKcal" type="number" inputmode="numeric" min="300" max="7000" placeholder="3600"></label>
<label class="field">Proteína principal<select id="aProtF">${PROT.map(p=>`<option>${esc(p)}</option>`).join('')}</select></label>
</div>
<div class="act"><button class="btn pri" id="aAdd">Guardar alimento</button><span class="note" id="aMsgF" style="align-self:center"></span></div>
<div id="aLista" style="margin-top:10px"></div>
</details>

<div class="card" style="margin-top:16px"><h3>⚖️ Peso</h3>
<div class="fields" style="margin-bottom:8px"><label class="field">Kilos<input id="pKg" type="number" inputmode="decimal" min="1" max="90" step="0.1" placeholder="42.5"></label><label class="field">Fecha<input id="pF" type="date"></label></div>
<div class="act" style="margin-top:0"><button class="btn pri" id="pSave">Guardar peso</button><span class="note" id="pMsg" style="align-self:center"></span></div>
<div class="fig" style="min-height:130px"><canvas id="pChart" aria-label="Peso en el tiempo"></canvas></div>
<p class="note" id="pTxt"></p>
</div>
<div style="margin-top:16px"><h3>Últimas comidas</h3><div id="cList"></div></div>
</div>
<aside class="res" id="cRes" aria-live="polite"></aside></div>`;
const ali=$('#p-ali');ali.parentNode.insertBefore(sec,ali);
$('#cWhen').value=nowLocal();$('#pF').value=nowLocal().slice(0,10);

const alims=()=>(ST.ajustes.alimentos||[]);
const alimById=id=>alims().find(a=>a.id===id);
function fillAlims(){
 const L=alims(),sel=$('#cAli'),cur=sel.value;
 sel.innerHTML=L.length?L.map(a=>`<option value="${esc(a.id)}">${esc(a.nombre)}</option>`).join(''):'<option value="">Primero agrega un alimento ↓</option>';
 const last=ST.list('comidas').find(c=>alimById(c.alim));
 sel.value=cur&&alimById(cur)?cur:last?last.alim:(L[0]&&L[0].id)||'';
 $('#aLista').innerHTML=L.length?L.map(a=>`<div class="card" style="padding:10px 14px;margin-bottom:8px;display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b>${esc(a.nombre)}</b><p>${a.kcal?esc(a.kcal)+' kcal/kg':'sin kcal'} · ${esc(String(a.prot||'').split(' (')[0])}</p></div><button class="btn" data-adel="${esc(a.id)}" style="min-height:36px;font-size:14px">Quitar</button></div>`).join(''):'<p class="note">Aún no hay alimentos.</p>';
 if(!L.length)$('#cNew').open=true;
}
$('#aAdd').onclick=()=>{
 const nombre=$('#aNom').value.trim().slice(0,60),kcal=+$('#aKcal').value||0,prot=$('#aProtF').value;
 if(!nombre){$('#aMsgF').textContent='Escribe el nombre.';return}
 const id='al'+Date.now().toString(36);ST.setAjuste('alimentos',[...alims(),{id,nombre,kcal:kcal>=300&&kcal<=7000?kcal:0,prot}]);
 $('#aNom').value='';$('#aKcal').value='';$('#aMsgF').textContent='Guardado.';setTimeout(()=>{$('#aMsgF').textContent='';$('#cAli').value=id},300);
};
$('#aLista').addEventListener('click',e=>{const id=e.target.dataset&&e.target.dataset.adel;if(!id)return;if(confirm('¿Quitar este alimento de la lista? Las comidas ya anotadas se conservan.'))ST.setAjuste('alimentos',alims().filter(a=>a.id!==id))});

$('#cSave').onclick=async()=>{
 const alim=$('#cAli').value,g=+$('#cG').value,m=$('#cMsg');
 if(!alim){m.textContent='Primero agrega un alimento.';$('#cNew').open=true;return}
 if(!(g>0&&g<=3000)){m.textContent='Escribe cuántos gramos.';return}
 const t=Date.parse($('#cWhen').value)||Date.now(),c=document.querySelector('#cComio input:checked');
 try{await ST.add('comidas',{t,alim,g,tipo:$('#cTipo').value,comio:c?c.value:'todo',nota:$('#cNota').value.trim().slice(0,200)});
  m.textContent='Guardado.';$('#cG').value='';$('#cNota').value='';$('#cWhen').value=nowLocal();setTimeout(()=>{m.textContent=''},4000)}
 catch(_){m.textContent='No se pudo guardar.'}
};
$('#cList').addEventListener('click',e=>{const id=e.target.dataset&&e.target.dataset.cdel;if(id&&confirm('¿Borrar esta comida?'))ST.del('comidas',id)});

$('#pSave').onclick=async()=>{
 const kg=+$('#pKg').value,f=$('#pF').value,m=$('#pMsg');
 if(!(kg>1&&kg<90)){m.textContent='Escribe su peso en kilos.';return}
 const t=f===nowLocal().slice(0,10)?Date.now():(Date.parse(f+'T12:00')||Date.now());
 await ST.add('pesos',{t,f,kg});
 ST.setAjuste('racion',Object.assign({},ST.ajustes.racion||{},{peso:String(kg)})); // la calculadora usa su peso más reciente
 $('#pKg').value='';m.textContent='Guardado. También actualicé su peso en la calculadora de ración.';setTimeout(()=>{m.textContent=''},5000);
};

/* ---------- Análisis ---------- */
function kcalOf(c){const a=alimById(c.alim);return a&&a.kcal?c.g*a.kcal/1000:null}
function analyze(){
 const C=ST.list('comidas'),A=ST.list('alergias'),P=ST.list('pesos'),now=Date.now();
 const meta=window.SerenaRacion&&window.SerenaRacion.kcal||null;
 const hoy=dkey(now),cHoy=C.filter(c=>dkey(c.t)===hoy);
 const kHoy=cHoy.reduce((s,c)=>s+(kcalOf(c)||0),0),sinK=cHoy.filter(c=>kcalOf(c)==null).length;
 const main=(()=>{const n={};C.filter(c=>c.tipo==='comida'&&kcalOf(c)!=null).slice(0,30).forEach(c=>{n[c.alim]=(n[c.alim]||0)+1});const id=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return alimById(id)})();
 let h='';
 // Hoy
 if(!C.length&&!alims().length){h=`<div class="empty"><div class="bubble"><small>Su plato dice…</small>Agrega su alimento y anota lo que le das hoy.</div></div>`}
 else{
  const pct=meta?Math.min(130,Math.round(kHoy/meta*100)):null;
  h+=`<h3>Hoy</h3>${meta?`<div class="bar" style="grid-template-columns:minmax(0,1fr) 5.5em"><i style="height:14px"><b style="width:${Math.min(100,pct)}%;${pct>105?'background:var(--warn)':''}"></b></i><span>${Math.round(kHoy)} / ${meta}</span></div>`:''}
  <p style="margin:6px 0 0">${cHoy.length?`Lleva <b>${Math.round(kHoy)} kcal</b>${meta?` de unas ${meta} que necesita`:''}.`:'Todavía no anotan nada hoy.'}
  ${meta&&kHoy<meta*.95&&main&&main.kcal?` Le faltan unas ${Math.round(meta-kHoy)} kcal, como <b>${Math.round((meta-kHoy)/(main.kcal/1000))} g</b> de ${esc(main.nombre)}.`:''}
  ${meta&&kHoy>meta*1.05?` <b>Ya se pasó ${Math.round(kHoy-meta)} kcal</b> de lo recomendado.`:''}</p>
  ${sinK?`<p class="note">${sinK} ${sinK>1?'comidas no tienen':'comida no tiene'} kcal registradas; agrégalas en «Mis alimentos» para contarlas.</p>`:''}
  ${meta?'':'<p class="note">Para saber cuánto le toca, llena la calculadora de ración (abajo) o anota su peso.</p>'}`;
  // Últimos 7 días
  const days=[...Array(7)].map((_,i)=>{const d=dkey(now-(6-i)*DAY);const cs=C.filter(c=>dkey(c.t)===d);return{d,k:cs.reduce((s,c)=>s+(kcalOf(c)||0),0),n:cs.length}});
  const conD=days.filter(x=>x.n),avg=conD.length?conD.reduce((s,x)=>s+x.k,0)/conD.length:0,mx=Math.max(meta||0,...days.map(x=>x.k))||1;
  h+=`<h3 style="margin-top:16px">Últimos 7 días</h3><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:90px">${days.map(x=>`<div title="${x.d}: ${Math.round(x.k)} kcal" style="height:${Math.max(3,x.k/mx*80)}px;border-radius:6px 6px 2px 2px;background:${meta&&x.k>meta*1.05?'var(--warn)':'var(--acc)'};opacity:${x.n?1:.25}"></div>`).join('')}</div>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;font-size:11px;color:var(--mut);text-align:center">${days.map(x=>`<span>${new Date(x.d+'T12:00').toLocaleDateString('es-MX',{weekday:'short'}).slice(0,2)}</span>`).join('')}</div>
  ${conD.length?`<p style="margin:6px 0 0">Promedio: <b>${Math.round(avg)} kcal/día</b>${meta?` (${Math.round(avg/meta*100)}% de lo recomendado)`:''}.</p>`:''}`;
  // Hallazgos
  const ins=[];
  const meals=d=>C.filter(c=>c.tipo==='comida'&&now-c.t<d*DAY);
  const m14=meals(14),mPrev=C.filter(c=>c.tipo==='comida'&&now-c.t>=14*DAY&&now-c.t<28*DAY);
  const left=a=>a.length?a.filter(c=>['poco','mitad','nada'].includes(c.comio)).length/a.length:0;
  const recent=C.filter(c=>c.tipo==='comida').slice(0,2);
  if(recent.length===2&&recent.every(c=>c.comio==='nada'))ins.push(['warn','No comió en sus dos últimas comidas. En un perro grande, si pasa más de 24 horas sin comer, o además vomita o está decaída, llévala al veterinario.']);
  if(m14.length>=4&&left(m14)>=.4)ins.push(['warn',`Dejó comida en ${Math.round(left(m14)*100)}% de sus comidas de las últimas 2 semanas${mPrev.length>=4?` (antes ${Math.round(left(mPrev)*100)}%)`:''}. Revisa la pestaña de señales al comer y, si sigue, coméntalo con su veterinario.`]);
  if(m14.length>=4&&m14.filter(c=>c.comio==='rapido').length/m14.length>=.4)ins.push(['ok','Come muy rápido seguido: un plato antivoracidad y repartir en 2–3 comidas baja el riesgo de torsión gástrica.']);
  const w7=C.filter(c=>now-c.t<7*DAY),kT=w7.reduce((s,c)=>s+(kcalOf(c)||0),0),kP=w7.filter(c=>c.tipo==='premio').reduce((s,c)=>s+(kcalOf(c)||0),0);
  if(kT>0&&kP/kT>.12)ins.push(['ok',`Los premios son ${Math.round(kP/kT*100)}% de sus calorías esta semana; lo ideal es 10% o menos.`]);
  if(meta&&conD.length>=4&&avg>meta*1.1)ins.push(['ok',`En promedio come ${Math.round(avg/meta*100-100)}% más de lo recomendado. Con su tendencia a subir de peso, conviene ajustar la ración.`]);
  if(meta&&conD.length>=4&&avg<meta*.8)ins.push(['ok',`En promedio come ${Math.round(100-avg/meta*100)}% menos de lo recomendado. Si además está bajando de peso, consúltalo.`]);
  // Por alimento, cruzando con el diario de comezón y heces
  const rows=alims().map(a=>{
   const cs=C.filter(c=>c.alim===a.id);
   const ag=A.filter(r=>{const fed=C.filter(c=>c.t<=r.t+DAY/2&&r.t-c.t<=3*DAY);if(!fed.length)return false;const g={};fed.forEach(c=>{g[c.alim]=(g[c.alim]||0)+c.g});return Object.keys(g).sort((x,y)=>g[y]-g[x])[0]===a.id});
   return{a,n:cs.length,left:left(cs.filter(c=>c.tipo==='comida')),itch:ag.length?ag.reduce((s,r)=>s+r.itch,0)/ag.length:null,soft:ag.length?ag.filter(r=>r.poop!=='ok').length/ag.length:null,na:ag.length};
  }).filter(r=>r.n);
  const withI=rows.filter(r=>r.na>=3).sort((x,y)=>y.itch-x.itch);
  if(withI.length>=2&&withI[0].itch-withI[withI.length-1].itch>=2)ins.push(['warn',`Los días que come <b>${esc(withI[0].a.nombre)}</b> tiene más comezón (${withI[0].itch.toFixed(1)}/10) que con ${esc(withI[withI.length-1].a.nombre)} (${withI[withI.length-1].itch.toFixed(1)}/10). Es una pista, no un diagnóstico: coméntalo con su veterinario antes de cambiarle la dieta.`]);
  const soft=rows.filter(r=>r.na>=3&&r.soft>=.5);soft.forEach(r=>ins.push(['ok',`Con ${esc(r.a.nombre)} tuvo heces blandas en ${Math.round(r.soft*100)}% de los registros.`]));
  if(ins.length)h+=`<h3 style="margin-top:16px">Lo que noto</h3>`+ins.map(x=>`<div class="${x[0]}">${x[1]}</div>`).join('');
  if(rows.length)h+=`<h3 style="margin-top:16px">Por alimento</h3><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="text-align:left;color:var(--mut)"><th style="padding:4px">Alimento</th><th>Veces</th><th>Dejó</th><th>Comezón</th></tr>${rows.map(r=>`<tr style="border-top:1px solid var(--line)"><td style="padding:6px 4px">${esc(r.a.nombre)}</td><td>${r.n}</td><td>${Math.round(r.left*100)}%</td><td>${r.itch==null?'—':r.itch.toFixed(1)}</td></tr>`).join('')}</table></div><p class="note">«Comezón» cruza con el diario de alergias: el alimento que más comió en los 3 días previos a cada registro.</p>`;
 }
 $('#cRes').innerHTML=h;
 // Lista
 $('#cList').innerHTML=C.length?C.slice(0,12).map(c=>{const a=alimById(c.alim),k=kcalOf(c);return`<div class="card" style="margin-bottom:8px"><span class="tag">${esc(new Date(c.t).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'}))}</span>${c.quien?` <span class="who">· ${esc(c.quien)}</span>`:''}<h3>${esc(a?a.nombre:'Alimento borrado')} · ${c.g} g${k?` · ${Math.round(k)} kcal`:''}</h3><p>${esc((TIPO.find(x=>x[0]===c.tipo)||['',''])[1])} · ${esc((COMIO.find(x=>x[0]===c.comio)||['',''])[1])}${c.nota?' · <i>'+esc(c.nota)+'</i>':''}</p><button class="btn" data-cdel="${esc(c.id)}" style="margin-top:6px;min-height:36px;font-size:14px">Borrar</button></div>`}).join(''):'<p class="note">Todavía no hay comidas anotadas.</p>';
 drawPeso(P);
}
function drawPeso(P){
 const cv=$('#pChart'),R=P.slice(0,60).reverse();
 const last=P[0],old=P.find(p=>last&&last.t-p.t>=21*DAY);
 $('#pTxt').innerHTML=last?`Último: <b>${last.kg} kg</b> (${new Date(last.t).toLocaleDateString('es-MX',{dateStyle:'medium'})})${old?`. Cambio: <b>${(last.kg-old.kg>0?'+':'')+(last.kg-old.kg).toFixed(1)} kg</b> en ${Math.round((last.t-old.t)/DAY)} días (${((last.kg-old.kg)/((last.t-old.t)/(7*DAY))).toFixed(2)} kg por semana).`:''}`:'Pésala cada 2–4 semanas para ver su tendencia.';
 if(!cv||!cv.clientWidth)return;
 const W=cv.clientWidth,H=cv.clientHeight,dpr=devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);g.clearRect(0,0,W,H);
 const acc=cssCol('--acc','#2457e6'),line=cssCol('--line','#ddd'),mut=cssCol('--mut','#888');g.font='12px "Nunito Sans",sans-serif';g.fillStyle=mut;
 if(R.length<2){g.fillText('La gráfica aparece con 2 pesos o más.',8,H/2);return}
 const ks=R.map(p=>p.kg),lo=Math.floor(Math.min(...ks)-1),hi=Math.ceil(Math.max(...ks)+1),t0=R[0].t,t1=R[R.length-1].t;
 const x=t=>34+(t-t0)/((t1-t0)||1)*(W-42),y=v=>H-16-(v-lo)/((hi-lo)||1)*(H-26);
 g.strokeStyle=line;[lo,hi].forEach(v=>{g.beginPath();g.moveTo(30,y(v));g.lineTo(W,y(v));g.stroke();g.fillText(v,2,y(v)+4)});
 g.strokeStyle=acc;g.lineWidth=2.5;g.beginPath();R.forEach((p,i)=>i?g.lineTo(x(p.t),y(p.kg)):g.moveTo(x(p.t),y(p.kg)));g.stroke();
 g.fillStyle=acc;R.forEach(p=>{g.beginPath();g.arc(x(p.t),y(p.kg),3.5,0,7);g.fill()});
}
ST.on('ajustes',()=>{fillAlims();analyze()});
ST.on('comidas',analyze);ST.on('alergias',analyze);ST.on('pesos',analyze);
addEventListener('serena-racion',analyze);addEventListener('serena-tab',()=>drawPeso(ST.list('pesos')));addEventListener('resize',()=>drawPeso(ST.list('pesos')));
})();
