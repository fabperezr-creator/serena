/* Vacunas, desparasitación, antipulgas y consultas de Serena, con próximas fechas.
   Colección compartida: salud. */
(()=>{
const ST=window.SerenaStore;if(!ST)return;
const $=s=>document.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=864e5;
// [nombre, días hasta la siguiente]
const TIPOS={
 vacuna:{n:'💉 Vacuna',o:[['Múltiple (moquillo, parvovirus, hepatitis…)',365],['Rabia',365],['Leptospirosis',365],['Bordetella (tos de las perreras)',365],['Múltiple: dosis de cachorro',21]]},
 despar:{n:'🪱 Desparasitación interna',o:[['Desparasitante interno',90]]},
 pulgas:{n:'🐜 Pulgas y garrapatas',o:[['Pastilla mensual',30],['Pastilla trimestral',90],['Pipeta',30],['Collar',240]]},
 consulta:{n:'🩺 Consulta',o:[['Revisión general',365],['Revisión senior (cada 6 meses)',182],['Limpieza dental',365]]},
 otro:{n:'📋 Otro',o:[['Otro',0]]}
};
const today=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const addDays=(f,n)=>{const d=new Date(f+'T12:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const fmt=f=>new Date(f+'T12:00').toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'});
const daysTo=f=>Math.round((Date.parse(f+'T12:00')-Date.parse(today()+'T12:00'))/DAY);

const sec=document.createElement('section');sec.className='band hidden';sec.id='p-vac';
sec.innerHTML=`<div class="wrap grid"><div>
<h2>💉 Vacunas y cuidados</h2>
<p class="note" style="margin-top:-6px">Anota lo que le aplican y la app te avisa en Inicio cuando se acerque la siguiente fecha. Lo ve toda la familia.</p>
<div class="fields">
<label class="field">¿Qué fue?<select id="vTipo">${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</select></label>
<label class="field">Nombre<select id="vNom"></select></label>
<label class="field hidden" id="vOtroL">¿Cuál?<input id="vOtro" maxlength="60" placeholder="Ej. Vacuna de influenza"></label>
<label class="field">Fecha en que se aplicó<input id="vF" type="date"></label>
<label class="field">Próxima fecha<input id="vProx" type="date"></label>
<label class="field">Veterinario o marca (opcional)<input id="vVet" maxlength="60" placeholder="Dra. López · Nexgard"></label>
</div>
<input class="search" id="vNota" maxlength="200" placeholder="Nota (lote, reacción, peso ese día…)" style="max-width:none">
<div class="act"><button class="btn pri" id="vSave">Guardar</button><span class="note" id="vMsg" style="align-self:center"></span></div>
<details class="card" style="margin-top:16px"><summary><b>Calendario recomendado para una berner</b></summary>
<ul style="margin:10px 0 0;padding-left:20px">
<li><b>Cachorra:</b> vacuna múltiple a las 6–8, 10–12 y 14–16 semanas; rabia a partir de las 12–16 semanas.</li>
<li><b>Adulta:</b> refuerzo de múltiple y rabia (en México la rabia es obligatoria y suele aplicarse cada año). Leptospirosis y Bordetella cada año si sale al campo, a guardería u hotel.</li>
<li><b>Desparasitación interna:</b> cada 3 meses (o según su veterinario).</li>
<li><b>Pulgas y garrapatas:</b> todo el año, según el producto (mensual, trimestral o collar).</li>
<li><b>Consulta:</b> cada año; desde los 6–7 años, cada 6 meses (los berners envejecen antes).</li>
</ul><p class="note">Esto es una guía general (WSAVA). Su veterinario decide el esquema exacto.</p></details>
</div>
<aside class="res" id="vRes" aria-live="polite"></aside></div>`;
$('main').appendChild(sec);

function fillNom(){
 const t=$('#vTipo').value;$('#vNom').innerHTML=TIPOS[t].o.map((o,i)=>`<option value="${i}">${esc(o[0])}</option>`).join('');
 $('#vOtroL').classList.toggle('hidden',t!=='otro');sugProx();
}
function sugProx(){const t=$('#vTipo').value,o=TIPOS[t].o[+$('#vNom').value||0],f=$('#vF').value||today();$('#vProx').value=o&&o[1]?addDays(f,o[1]):''}
$('#vTipo').onchange=fillNom;$('#vNom').onchange=sugProx;$('#vF').onchange=sugProx;
$('#vF').value=today();fillNom();

$('#vSave').onclick=async()=>{
 const tipo=$('#vTipo').value,o=TIPOS[tipo].o[+$('#vNom').value||0];
 const nombre=tipo==='otro'?$('#vOtro').value.trim().slice(0,60):o[0];
 if(!nombre){$('#vMsg').textContent='Escribe qué fue.';return}
 const fecha=$('#vF').value||today();
 await ST.add('salud',{t:Date.parse(fecha+'T12:00')||Date.now(),tipo,nombre,fecha,proxima:$('#vProx').value||'',vet:$('#vVet').value.trim().slice(0,60),nota:$('#vNota').value.trim().slice(0,200)});
 $('#vMsg').textContent='Guardado.';$('#vNota').value='';$('#vVet').value='';$('#vOtro').value='';setTimeout(()=>{$('#vMsg').textContent=''},4000);
};

// Lo más reciente de cada cosa, con su próxima fecha
function estado(){
 const L=ST.list('salud'),last={};
 L.forEach(r=>{const k=r.tipo+'|'+r.nombre;if(!last[k]||r.fecha>last[k].fecha)last[k]=r});
 return Object.values(last).filter(r=>r.proxima).map(r=>({r,d:daysTo(r.proxima)})).sort((a,b)=>a.d-b.d);
}
const badge=d=>d<0?`<span class="pill" style="background:var(--warn);color:#fff;border-color:var(--warn)">Vencida hace ${-d} ${-d===1?'día':'días'}</span>`:d<=30?`<span class="pill" style="background:#f6b93b;color:#2a1d14;border-color:#f6b93b">${d===0?'Hoy':d===1?'Mañana':'En '+d+' días'}</span>`:`<span class="pill">En ${d>60?Math.round(d/30)+' meses':d+' días'}</span>`;
function ics(r){
 const d=r.proxima.replace(/-/g,''),e=addDays(r.proxima,1).replace(/-/g,'');
 const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Serena//ES','BEGIN:VEVENT','UID:serena-'+r.id+'@serena','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+e,'SUMMARY:Serena: '+r.nombre.replace(/[,;\n]/g,' '),'DESCRIPTION:Recordatorio de El traductor de Serena','BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Serena: '+r.nombre.replace(/[,;\n]/g,' '),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='serena-'+r.nombre.split(' ')[0].toLowerCase()+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function render(){
 const E=estado(),L=ST.list('salud');
 $('#vRes').innerHTML=`<h3>Próximos</h3>${E.length?E.map(x=>`<div class="card" style="margin-bottom:8px;padding:10px 14px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b>${esc(x.r.nombre)}</b>${badge(x.d)}</div><p>${fmt(x.r.proxima)} · última: ${fmt(x.r.fecha)}</p><button class="btn" data-ics="${esc(x.r.id)}" style="margin-top:6px;min-height:36px;font-size:14px">📅 Agregar a mi calendario</button></div>`).join(''):'<p class="note">Anota su última vacuna, desparasitación o antipulgas y aquí verás cuándo toca la siguiente.</p>'}
 <h3 style="margin-top:16px">Historial</h3>${L.length?L.slice().sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,30).map(r=>`<div class="card" style="margin-bottom:8px;padding:10px 14px"><span class="tag">${fmt(r.fecha)}</span>${r.quien?` <span class="who">· ${esc(r.quien)}</span>`:''}<h3 style="font-size:17px">${esc(r.nombre)}</h3><p>${esc((TIPOS[r.tipo]||TIPOS.otro).n)}${r.vet?' · '+esc(r.vet):''}${r.nota?' · <i>'+esc(r.nota)+'</i>':''}</p><button class="btn" data-vdel="${esc(r.id)}" style="margin-top:6px;min-height:36px;font-size:14px">Borrar</button></div>`).join(''):'<p class="note">Sin registros todavía.</p>'}`;
}
$('#vRes').addEventListener('click',e=>{const t=e.target;if(t.dataset.ics){const r=ST.list('salud').find(x=>x.id===t.dataset.ics);if(r)ics(r)}if(t.dataset.vdel&&confirm('¿Borrar este registro?'))ST.del('salud',t.dataset.vdel)});
ST.on('salud',()=>{render();dispatchEvent(new Event('serena-salud'))});
window.SerenaVacunas={estado,badge,fmt};
})();
