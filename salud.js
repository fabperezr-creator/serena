/* Alimentación y alergias de Serena (Boyera de Berna). Todo se guarda en este dispositivo. */
(()=>{
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST=window.SerenaStore;
const DATA={alg:ST.list('alergias')};
const chips=(id,groups)=>groups.map(g=>`<div class="grp"><h3>${esc(g.t)}</h3><div class="chips">${g.o.map((o,i)=>`<label class="chip"><input type="checkbox" data-g="${g.id}" data-i="${i}">${esc(o[0])}</label>`).join('')}</div></div>`).join('');
const picked=(form,groups)=>[...document.querySelectorAll(form+' input:checked')].map(c=>groups.find(g=>g.id===c.dataset.g).o[+c.dataset.i]);

/* ================= ALIMENTACIÓN ================= */
const F={
gdv:{n:'Riesgo de torsión gástrica',sev:'pre',m:'Los Boyeros de Berna son raza grande de pecho profundo. Comer muy rápido, una sola comida grande al día y el ejercicio cerca de la comida son los factores de riesgo más estudiados para la dilatación-torsión gástrica.',
 d:['Divide su ración en 2 o 3 comidas al día.','Usa un plato antivoracidad o reparte la croqueta en un tapete olfativo.','Nada de ejercicio intenso 1 hora antes ni 2 horas después de comer.','No uses plato elevado: en razas grandes se asoció a más riesgo (Glickman, 2000).','Pregunta a su veterinario por la gastropexia preventiva (se puede hacer junto con la esterilización).']},
voraz:{n:'Come con ansiedad',sev:'casa',m:'Tragar sin masticar suele ser hábito o ansiedad por la comida (competencia con otros perros, hambre acumulada). Además de incómodo, sube el riesgo de torsión.',
 d:['Plato antivoracidad, juguetes rellenables o croquetas esparcidas.','Que coma en un lugar tranquilo y separada de otros animales.','Horarios fijos: la previsibilidad baja la ansiedad.']},
inapetencia:{n:'Falta de apetito',sev:'vet',m:'Un perro grande que deja de comer casi siempre tiene un motivo: dolor (dientes, articulaciones), malestar digestivo, calor, estrés o una enfermedad.',
 d:['Si no come en 24 horas, o deja de comer y además vomita, está decaída o tiene fiebre, llévala al veterinario.','Revisa encías y dientes, y si el calor la está afectando.','No cambies de alimento muchas veces: puede volverla selectiva.']},
selectiva:{n:'Comedora selectiva (aprendida)',sev:'casa',m:'Cuando dejar la comida trae algo más rico, muchos perros aprenden a esperar el «extra». Si está sana y con buen peso, suele ser conducta, no enfermedad.',
 d:['Sirve su ración 15–20 minutos y retira lo que deje, sin agregar nada.','Premios dentro del 10% de sus calorías del día.','Descarta primero dolor dental o malestar con su veterinario.']},
dental:{n:'Posible dolor en la boca',sev:'vet',m:'Masticar de un lado, dejar caer comida o babear más de lo normal suelen indicar dolor dental, encías inflamadas o algo atorado.',
 d:['Revisa su boca con buena luz (dientes rotos, sarro, encías rojas, mal olor).','Consulta al veterinario para limpieza o revisión dental.','Mientras tanto, ofrece la croqueta remojada en agua tibia.']},
digest:{n:'Malestar digestivo',sev:'vet',m:'Vómito, regurgitación, gases o heces blandas pueden venir de un cambio brusco de alimento, comer algo indebido, parásitos, intolerancia o alergia alimentaria.',
 d:['Cambia de alimento siempre en 7–10 días, mezclando poco a poco.','Desparasitación al día.','Si se repite más de 2–3 días, hay sangre, decaimiento o pérdida de peso, al veterinario.','Regurgitar (sale sin esfuerzo, comida sin digerir) no es lo mismo que vomitar: coméntalo así al veterinario.']},
alergia:{n:'Posible reacción al alimento',sev:'vet',m:'Comezón en patas, orejas o cola junto con heces blandas o más de 3 evacuaciones al día es un patrón típico de alergia alimentaria.',
 d:['Revisa la pestaña «Alergias» para un análisis más completo.','El diagnóstico se hace con una dieta de eliminación de 8 semanas supervisada por el veterinario.']},
guarding:{n:'Protege su comida',sev:'casa',m:'Proteger el plato es una conducta natural (protección de recursos). Quitarle el plato o castigarla suele empeorarla porque confirma que alguien viene a quitársela.',
 d:['Déjala comer en un lugar tranquilo, sin que nadie se acerque.','Al pasar cerca, agrega algo rico a su plato y aléjate: así aprende que acercarse es bueno.','Si gruñe, muestra dientes o ya mordió, busca un etólogo clínico o adiestrador en refuerzo positivo.']},
peso:{n:'Exceso de calorías o sobrepeso',sev:'casa',m:'Los berners tienden a subir de peso, y cada kilo extra carga sus caderas y codos, propensos a displasia. En un estudio con labradores, los perros que comieron 25% menos vivieron en promedio casi 2 años más (Kealy, 2002).',
 d:['Usa la calculadora de ración y pesa la croqueta con báscula de cocina.','Premios en máximo 10% de sus calorías del día; usa parte de su croqueta como premio.','Pésala cada 2–4 semanas.','Verduras como ejote o zanahoria sirven como premio bajo en calorías.']},
pica:{n:'Come cosas que no son comida',sev:'vet',m:'Comer heces es común y muchas veces conductual; comer objetos (calcetines, piedras, juguetes) puede causar obstrucción intestinal, una emergencia en perros grandes.',
 d:['Si se tragó un objeto y vomita, tiene arcadas o no hace popó, al veterinario de inmediato.','Más ejercicio, juguetes de masticar seguros y enriquecimiento.','Recoge las heces pronto y supervisa en el jardín.','Si empieza de repente, revisa con el veterinario (parásitos, dieta, malabsorción).']},
sed:{n:'Sed excesiva',sev:'vet',m:'Beber mucho más de lo normal (más de unos 100 ml por kilo al día) puede indicar problemas de riñón, diabetes, infección urinaria o desórdenes hormonales.',
 d:['Mide cuánta agua toma en 24 horas.','Si de verdad bebe más de lo normal, llévala al veterinario con una muestra de orina.']},
cachorro:{n:'Crecimiento de raza grande',sev:'casa',m:'En cachorros de raza grande, crecer demasiado rápido y el exceso de calcio se asocian a problemas de cadera y codo.',
 d:['Alimento formulado para cachorro de raza grande, sin suplementos de calcio extra.','Mantenla delgada mientras crece: costillas fáciles de sentir.','Ejercicio moderado; evita saltos y escaleras repetidas hasta que el veterinario lo autorice.']}
};
const FG=[
{id:'como',t:'Cómo come',o:[
['Traga muy rápido, sin masticar',{voraz:3,gdv:2}],
['Come una sola vez al día, ración grande',{gdv:3}],
['Corre o juega fuerte justo antes o después de comer',{gdv:3}],
['Gruñe o se tensa si alguien se acerca a su plato',{guarding:4}],
['Deja comida o tarda mucho en comer',{selectiva:2,inapetencia:1,dental:1}],
['Solo come si le agregas algo rico',{selectiva:4}],
['Mastica de un lado, deja caer comida o babea',{dental:4}],
['Pide comida todo el tiempo o la roba',{peso:3,voraz:1}]]},
{id:'despues',t:'Después de comer',o:[
['Arcadas sin vomitar, panza hinchada o muy inquieta',{gdv:10}],
['Vomita o regurgita poco después de comer',{digest:3}],
['Gases frecuentes',{digest:2,alergia:1}],
['Heces blandas, diarrea o más de 3 evacuaciones al día',{digest:2,alergia:2}],
['Se rasca o lame las patas después de ciertos alimentos',{alergia:4}]]},
{id:'otras',t:'Otras señales',o:[
['Come pasto a menudo',{digest:1}],
['Come heces',{pica:3}],
['Come objetos: calcetines, piedras, juguetes',{pica:5}],
['Bebe mucha más agua de lo normal',{sed:5}],
['No ha comido en más de 24 horas',{inapetencia:6}],
['Bajó de peso sin estar a dieta',{inapetencia:4}],
['Subió de peso',{peso:4}],
['Es cachorra (menos de 18 meses)',{cachorro:4}]]}];
const SEV={pre:['Prevención importante',0],vet:['Consúltalo con su veterinario',1],casa:['Se maneja en casa',2]};

$('#aliForm').innerHTML=chips('ali',FG);

// Comparte las kcal recomendadas con el registro de comida (comida.js)
function setMeta(k){const o=window.SerenaRacion&&window.SerenaRacion.kcal;window.SerenaRacion=k?{kcal:k}:null;if(o!==k)setTimeout(()=>dispatchEvent(new Event('serena-racion')),0)}
function ration(){
 const w=parseFloat($('#peso').value),k=parseFloat($('#kcal').value);
 if(!(w>0)){setMeta(null);return '<p class="note">Escribe su peso para calcular cuánto debe comer al día.</p>'}
 const et=$('#etapa').value,ester=$('#ester').value==='1',act=$('#activ').value,bcs=+$('#bcs').value;
 const pup=et[0]==='c';
 let ideal=w,fac;
 if(pup)fac={c1:3,c2:2,c3:1.8}[et];
 else if(et==='s')fac={b:1.2,m:1.4,a:1.6}[act];
 else fac=({b:1.4,m:1.6,a:2}[act])+(ester?0:.2);
 let nota='';
 if(!pup&&bcs>=6){ideal=w/(1+.1*(bcs-5));fac=1.0;nota=`Para bajar de peso con seguridad, la ración se calcula con su peso meta aproximado (${ideal.toFixed(1)} kg). Busca bajar 1–2% de su peso por semana y confírmalo con su veterinario.`}
 if(!pup&&bcs<=2){fac*=1.15;nota='Está delgada: la ración sube 15%. Si bajó de peso sin razón, consúltalo con su veterinario.'}
 if(pup&&bcs>=6)nota='En cachorros no se hace dieta de reducción sin el veterinario; pídele que ajuste la ración.';
 const rer=70*Math.pow(ideal,.75),kc=Math.round(rer*fac),prem=Math.round(kc*.1);setMeta(kc);
 const meals=pup&&et==='c1'?4:pup?3:2;
 const g=k>0?Math.round((kc-prem)/(k/1000)):null;
 return `<div class="kpis"><div class="kpi"><b>${kc.toLocaleString('es-MX')}</b><span>kcal al día</span></div>
 <div class="kpi"><b>${g?g.toLocaleString('es-MX')+' g':'—'}</b><span>${g?'de croqueta al día':'Agrega las kcal/kg de su alimento'}</span></div>
 <div class="kpi"><b>${meals}${pup?'':'–3'}</b><span>comidas al día</span></div>
 <div class="kpi"><b>${prem}</b><span>kcal máximo en premios</span></div></div>
 ${g?`<p class="note" style="margin:0">Unos <b>${Math.round(g/meals)} g por comida</b> si le das ${meals} comidas. Ya descuenta el 10% para premios. Las kcal/kg vienen en la etiqueta del costal como «energía metabolizable».</p>`:''}
 ${nota?`<div class="ok">${esc(nota)}</div>`:''}`;
}
function renderAli(){
 const sel=picked('#aliForm',FG);const sc={};
 sel.forEach(o=>{for(const k in o[1])sc[k]=(sc[k]||0)+o[1][k]});
 const ks=Object.keys(sc).sort((a,b)=>SEV[F[a].sev][1]-SEV[F[b].sev][1]||sc[b]-sc[a]);
 let h;
 if(!ks.length)h=`<div class="empty"><div class="bubble"><small>Su plato dice…</small>Marca lo que notas para analizar cómo come.</div></div>`;
 else{
  const top=F[ks[0]];
  h=`<div class="bubble"><small>Lo más importante ahora</small>${esc(top.n)}</div>
  ${ks.includes('gdv')&&sel.some(o=>o[0].startsWith('Arcadas'))?'<div class="warn"><b>URGENTE:</b> arcadas sin vomitar, panza hinchada o inquietud después de comer pueden ser torsión gástrica. Es una emergencia que puede ser mortal en horas: llévala al veterinario ahora mismo.</div>':''}
  ${ks.map(k=>{const f=F[k];return `<div class="${f.sev==='pre'?'warn':'ok'}" style="margin-top:14px"><b>${esc(f.n)}</b> <span class="pill" style="font-size:12px">${esc(SEV[f.sev][0])}</span><p style="margin:6px 0 0">${esc(f.m)}</p><ul>${f.d.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`}).join('')}`;
 }
 $('#aliRes').innerHTML=h+`<div class="sub"><h3>Su ración diaria</h3>${ration()}</div>
 <div class="sub"><h3>Básicos para una berner</h3><ul class="note" style="padding-left:20px;margin:0">
 <li>Alimento completo y balanceado (que diga «completo» según AAFCO o FEDIAF).</li>
 <li>Las dietas «sin granos» no son más sanas: la FDA investigó su posible relación con cardiomiopatía dilatada, sobre todo en razas grandes. Consúltalo antes de elegir una.</li>
 <li>Agua fresca siempre; en calor, más de un bebedero.</li>
 <li>Tóxicos para perros: uva y pasa, chocolate, cebolla, ajo, xilitol, aguacate en grandes cantidades, alcohol, huesos cocidos.</li></ul></div>`;
}
$('#p-ali').addEventListener('input',renderAli);$('#p-ali').addEventListener('change',renderAli);
// La ración (peso, alimento…) se comparte con la familia
const RF=['peso','etapa','ester','activ','bcs','kcal'];
ST.on('ajustes',a=>{const p=a.racion;if(!p)return;const act=document.activeElement;RF.forEach(i=>{if(p[i]!=null&&$('#'+i)!==act)$('#'+i).value=p[i]});renderAli()});
$('#p-ali').addEventListener('change',()=>{const p={};RF.forEach(i=>p[i]=$('#'+i).value);ST.setAjuste('racion',p)});
renderAli();

/* ================= ALERGIAS ================= */
const A={
pulgas:{n:'Alergia a la picadura de pulga',m:'Es la alergia de piel más común en perros. Basta una sola picadura para días de comezón, y muchas veces no se ven pulgas porque ella se las quita al rascarse.',
 d:['Antipulgas cada mes, todo el año, en todos los animales de la casa (pregunta por los orales de isoxazolinas).','Lava su cama con agua caliente y aspira alfombras y sillones.','Si la comezón está en el lomo bajo y la base de la cola, es lo primero a descartar.']},
atopia:{n:'Alergia ambiental (dermatitis atópica)',m:'Reacción a pólenes, ácaros del polvo o mohos. Suele empezar entre los 6 meses y los 3 años, al inicio en ciertas temporadas, y afecta patas, cara, orejas, axilas y panza.',
 d:['Limpia sus patas y panza con un paño húmedo al volver del paseo.','Baños con champú suave o el que indique su veterinario; sécala muy bien: con su manto grueso, la humedad provoca hot spots.','Lava su cama cada semana con agua caliente para bajar los ácaros.','Hay tratamientos eficaces para la comezón (oclacitinib, lokivetmab, inmunoterapia): pregúntale a su veterinario o a un dermatólogo veterinario.','Los ácidos grasos omega-3 ayudan a la barrera de la piel.']},
alimento:{n:'Alergia o intolerancia alimentaria',m:'Reacción a una proteína de la dieta. Las más reportadas en perros son res, lácteos, pollo y trigo (Mueller, Olivry y Prélaud, 2016). Causa comezón todo el año y a menudo síntomas digestivos.',
 d:['La única prueba confiable es una dieta de eliminación de 8 semanas: proteína hidrolizada o una que nunca haya comido, y NADA más (sin premios, huesos, sobras ni medicinas saborizadas).','Si mejora, se reintroduce la comida anterior: si la comezón vuelve en 1 a 14 días, se confirma.','Las pruebas de sangre, pelo o saliva no sirven para diagnosticar alergia alimentaria.','Usa el diario de abajo para registrar proteína y comezón.']},
contacto:{n:'Dermatitis por contacto',m:'Poco común. Aparece solo donde la piel toca algo (panza, axilas, patas), por ejemplo pasto, limpiadores de piso, alfombras o platos de plástico.',
 d:['Cambia una cosa a la vez: limpiador de piso, cama, plato de acero inoxidable.','Enjuaga su panza después de echarse en pasto o en pisos recién limpiados.']}
};
const AK=Object.keys(A);
const AG=[
{id:'zona',t:'¿Dónde se rasca o se lame?',o:[
['Patas, entre los dedos',{atopia:2,alimento:2}],
['Orejas: se rasca, sacude la cabeza o huelen mal',{atopia:2,alimento:2}],
['Cara y hocico: se frota contra el piso',{atopia:2,alimento:1}],
['Axilas, ingles o panza',{atopia:2,alimento:1,contacto:1}],
['Lomo bajo y base de la cola',{pulgas:4}],
['Se arrastra sentada o se lame el ano',{alimento:2}],
['Solo donde toca el pasto o el piso',{contacto:3}]]},
{id:'piel',t:'¿Cómo se ve la piel?',o:[
['Enrojecida',{pulgas:1,atopia:1,alimento:1,contacto:1}],
['Hot spot: zona húmeda, sin pelo, que supura',{pulgas:1,atopia:1}],
['Pelo rojizo o café en las patas por tanto lamerse',{atopia:1,alimento:1}],
['Pérdida de pelo, piel gruesa u oscura',{atopia:1,alimento:1}],
['Granitos o costritas',{pulgas:2}],
['Se ven pulgas o «tierrita» negra en el pelo',{pulgas:6}]]},
{id:'cuando',t:'¿Cuándo y desde cuándo?',o:[
['Empeora en ciertas temporadas (primavera, verano, lluvias)',{atopia:3}],
['Igual todo el año',{alimento:2,atopia:1}],
['Empezó antes del año de edad o después de los 6 años',{alimento:2}],
['Empezó entre 1 y 3 años de edad',{atopia:2}],
['Empeoró tras cambiar de alimento o premios',{alimento:3}],
['Mejora poco con medicamentos para la comezón',{alimento:1}],
['Empeoró tras un nuevo limpiador, cama o lugar',{contacto:3}]]},
{id:'otros',t:'Otros síntomas',o:[
['Heces blandas, gases o más de 3 evacuaciones al día',{alimento:3}],
['Vómito ocasional',{alimento:1}],
['Ojos llorosos o estornudos',{atopia:2}],
['Infecciones de oído que regresan',{atopia:1,alimento:2}],
['Cara o labios hinchados, ronchas en todo el cuerpo',{_urg:1}],
['Le cuesta respirar, vomita o se debilita de repente',{_urg:1}]]}];
$('#algForm').innerHTML=chips('alg',AG);

function renderAlg(){
 const sel=picked('#algForm',AG);const sc=Object.fromEntries(AK.map(k=>[k,0]));let urg=false;
 sel.forEach(o=>{for(const k in o[1]){if(k==='_urg')urg=true;else sc[k]+=o[1][k]}});
 const ord=AK.slice().sort((a,b)=>sc[b]-sc[a]);const tot=AK.reduce((a,k)=>a+sc[k],0);
 let h='';
 if(urg)h+='<div class="warn"><b>URGENTE:</b> hinchazón de cara, ronchas generalizadas, dificultad para respirar o debilidad repentina pueden ser una reacción alérgica grave (anafilaxia). Llévala al veterinario de inmediato.</div>';
 if(!tot&&!urg)h+=`<div class="empty"><div class="bubble"><small>Su piel dice…</small>Marca dónde se rasca y cuándo para analizarlo.</div></div>`;
 else if(tot){
  const top=A[ord[0]],sec=sc[ord[1]]>=sc[ord[0]]*.7&&sc[ord[1]]>0?A[ord[1]]:null;
  h+=`<div class="bubble"><small>Lo más probable</small>${esc(top.n)}${sec?`<br><span style="font-size:.65em">o también: ${esc(sec.n.toLowerCase())}</span>`:''}</div>
  <div class="bars">${ord.filter(k=>sc[k]>0).map(k=>`<div class="bar"><span>${esc(A[k].n.split(' (')[0])}</span><i><b style="width:${Math.round(sc[k]/sc[ord[0]]*100)}%"></b></i><span>${Math.round(sc[k]/tot*100)}%</span></div>`).join('')}</div>
  <p style="margin:0 0 6px">${esc(top.m)}</p><h3 style="margin-top:12px">Qué hacer</h3><ul>${top.d.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  ${sec?`<h3 style="margin-top:12px">Si es ${esc(sec.n.toLowerCase())}</h3><ul>${sec.d.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <div class="ok">Las alergias casi siempre se complican con infecciones de bacterias o levaduras (Malassezia) que aumentan la comezón. Si hay mal olor, piel grasosa o supura, necesita revisión veterinaria.</div>
  <p class="note">Varios tipos de alergia pueden darse a la vez. El orden correcto para descartarlas suele ser: pulgas, luego alimento (dieta de eliminación) y al final ambiente.</p>`;
 }
 h+=`<div class="sub"><h3>En los berners</h3><p class="note" style="margin:0">Su doble manto atrapa humedad y calor: los hot spots aparecen rápido cuando se lamen o rascan una zona. Sécala bien después de mojarse, cepíllala varias veces por semana para retirar el pelo muerto y revisa la piel en la base de las orejas y la cola.</p></div>`;
 $('#algRes').innerHTML=h;
}
$('#algForm').addEventListener('change',renderAlg);renderAlg();

/* Diario de comezón */
const PROT=['Pollo','Res','Cordero','Pescado o salmón','Cerdo','Pavo','Huevo','Lácteos','Proteína novedosa (venado, conejo, canguro…)','Hidrolizada (dieta veterinaria)','Varias mezcladas','Otra'];
$('#aProt').innerHTML=PROT.map(p=>`<option>${esc(p)}</option>`).join('');
const today=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
$('#aDate').value=today();
if(DATA.alg.length)$('#aProt').value=DATA.alg[0].prot;
$('#aSave').onclick=()=>{
 const f=$('#aDate').value||today();
 const r={f,t:f===today()?Date.now():(Date.parse(f+'T12:00')||Date.now()),prot:$('#aProt').value,itch:+$('#aItch').value,poop:$('#aPoop').value,nota:$('#aNota').value.trim().slice(0,200)};
 ST.add('alergias',r).then(()=>{$('#aMsg').textContent='Guardado.';$('#aNota').value='';setTimeout(()=>{$('#aMsg').textContent=''},5000)}).catch(()=>{$('#aMsg').textContent='No se pudo guardar. Intenta de nuevo.'});
};
$('#aList').addEventListener('click',e=>{const id=e.target.dataset&&e.target.dataset.del;if(!id)return;if(confirm('¿Borrar este registro? También se borra para tu familia.'))ST.del('alergias',id)});
function renderDiary(){
 const R=DATA.alg,n=R.length;
 const avg=a=>a.length?a.reduce((s,r)=>s+r.itch,0)/a.length:null;
 const rec=avg(R.slice(0,5)),prev=avg(R.slice(5,15));
 const dia=R.filter(r=>r.poop!=='ok').length;
 $('#aStats').innerHTML=`<div class="kpi"><b>${n}</b><span>Registros</span></div>
 <div class="kpi"><b>${rec==null?'—':rec.toFixed(1)}</b><span>Comezón reciente (últimos 5)</span></div>
 <div class="kpi"><b>${rec==null||prev==null?'—':(rec<prev-.5?'Mejora':rec>prev+.5?'Empeora':'Igual')}</b><span>Tendencia</span></div>
 <div class="kpi"><b>${n?Math.round(dia/n*100)+'%':'—'}</b><span>Registros con heces blandas</span></div>`;
 const by={};R.forEach(r=>{(by[r.prot]=by[r.prot]||[]).push(r)});
 const ps=Object.keys(by).filter(p=>by[p].length>=2).map(p=>({p,a:avg(by[p]),n:by[p].length})).sort((a,b)=>b.a-a.a);
 $('#aProtBars').innerHTML=ps.length?`<h3 style="margin:6px 0 4px">Comezón promedio por proteína</h3>`+ps.map(x=>`<div class="bar"><span>${esc(x.p.split(' (')[0])}</span><i><b style="width:${x.a*10}%"></b></i><span>${x.a.toFixed(1)}</span></div>`).join('')+(ps.length>1&&ps[0].a-ps[ps.length-1].a>=2?`<p class="note">Con <b>${esc(ps[0].p.split(' (')[0].toLowerCase())}</b> tuvo más comezón (${ps[0].a.toFixed(1)} contra ${ps[ps.length-1].a.toFixed(1)}). Es una pista, no un diagnóstico: la temporada o las pulgas también influyen. Coméntalo con su veterinario.</p>`:'<p class="note">Aún no hay diferencias claras entre proteínas.</p>'):'<p class="note">Con al menos 2 registros por proteína verás aquí la comparación.</p>';
 $('#aList').innerHTML=R.slice(0,15).map(r=>`<div class="card" style="margin-bottom:8px"><span class="tag">${esc(new Date(r.f+'T12:00').toLocaleDateString('es-MX',{dateStyle:'medium'}))}</span><h3>Comezón ${r.itch}/10 · ${esc(r.prot.split(' (')[0])}</h3>${r.quien?`<span class="who">anotó ${esc(r.quien)}</span>`:''}<p>Heces: ${esc({ok:'normales',blanda:'blandas',diarrea:'diarrea'}[r.poop])}${r.nota?' · <i>'+esc(r.nota)+'</i>':''}</p><button class="btn" data-del="${esc(r.id)}" style="margin-top:6px;min-height:36px;font-size:14px">Borrar</button></div>`).join('');
 drawChart();
}
function drawChart(){
 const c=$('#aChart');if(!c||!c.clientWidth)return;const R=DATA.alg.slice(0,60).reverse();
 const W=c.clientWidth,H=c.clientHeight,dpr=devicePixelRatio||1;c.width=W*dpr;c.height=H*dpr;const g=c.getContext('2d');g.scale(dpr,dpr);g.clearRect(0,0,W,H);
 const cssCol=(v,fb)=>{const s=document.createElement('span');s.style.color='var('+v+')';document.body.appendChild(s);const c=getComputedStyle(s).color;s.remove();return c||fb}; const acc=cssCol('--acc','#2457e6'),line=cssCol('--line','#ddd'),mut=cssCol('--mut','#888');
 g.font='12px "Nunito Sans",sans-serif';g.fillStyle=mut;g.strokeStyle=line;g.lineWidth=1;
 [0,5,10].forEach(v=>{const y=H-14-(v/10)*(H-24);g.beginPath();g.moveTo(22,y);g.lineTo(W,y);g.stroke();g.fillText(v,4,y+4)});
 if(R.length<2){g.fillText('La gráfica aparece con 2 registros o más.',30,H/2);return}
 const x=i=>26+i*(W-34)/(R.length-1),y=v=>H-14-(v/10)*(H-24);
 g.strokeStyle=acc;g.lineWidth=2.5;g.beginPath();R.forEach((r,i)=>i?g.lineTo(x(i),y(r.itch)):g.moveTo(x(i),y(r.itch)));g.stroke();
 g.fillStyle=acc;R.forEach((r,i)=>{g.beginPath();g.arc(x(i),y(r.itch),3.5,0,7);g.fill()});
}
ST.on('alergias',a=>{DATA.alg=a;renderDiary()});
addEventListener('serena-tab',drawChart);addEventListener('resize',drawChart);

/* Respaldo */
$('#bkExp').onclick=()=>{
 const b={app:'serena',v:2,fecha:new Date().toISOString(),conducta:ST.list('conducta'),alergias:ST.list('alergias'),ajustes:ST.ajustes};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(b,null,1)],{type:'application/json'}));a.download='serena-respaldo-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 $('#bkMsg').textContent='Respaldo descargado.';
};
$('#bkImp').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const b=JSON.parse(await f.text());if(b.app!=='serena')throw 0;
  const con=b.conducta||[],alg=b.alergias||(b.salud&&b.salud.alg)||[],rac=(b.ajustes&&b.ajustes.racion)||b.racion;
  if(!confirm(`Se agregarán ${con.length+alg.length} registros del respaldo${ST.familia?' al diario de tu familia':''}. Los que ya existan no se duplican. ¿Continuar?`))return;
  for(const r of con)await ST.add('conducta',r);
  for(const r of alg)await ST.add('alergias',Object.assign({t:Date.parse((r.f||'')+'T12:00')||Date.now()},r));
  if(rac)await ST.setAjuste('racion',rac);
  $('#bkMsg').textContent='Respaldo restaurado.'}
 catch(_){$('#bkMsg').textContent='Ese archivo no es un respaldo válido.'}
};
})();
