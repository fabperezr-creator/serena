/* Análisis de video de la conducta de Serena.
   Detecta a la perra cuadro por cuadro (COCO-SSD en el navegador), mide movimiento, postura,
   acercamiento y alejamiento, analiza el sonido y sugiere señales en el formulario de Conducta.
   El video nunca sale del teléfono; solo se descarga el modelo del detector la primera vez. */
(()=>{
const C=window.SerenaCore;if(!C)return;
const $=s=>document.querySelector(s),esc=C.esc;
const MAXS=60;
let model=null,modelP=null,busy=false,lastUrl=null;

const loadScript=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,ko)=>setTimeout(()=>ko(new Error('timeout')),ms))]);
async function getModel(){
 if(model)return model;
 if(!modelP)modelP=(async()=>{
  if(!window.tf)await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');
  if(!window.cocoSsd)await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js');
  return cocoSsd.load({base:'lite_mobilenet_v2'});
 })();
 try{model=await modelP;return model}catch(e){modelP=null;throw e}
}
const once=(el,ev,ms=8000)=>new Promise(r=>{let done=false;const f=()=>{if(done)return;done=true;el.removeEventListener(ev,f);r()};el.addEventListener(ev,f);setTimeout(f,ms)});
const seek=(v,t)=>{const p=once(v,'seeked',4000);v.currentTime=t;return p};
const fmt=t=>{const s=Math.max(0,t);return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor((s%1)*10)};
const ANIMAL=['dog','bear','sheep','cow','cat','horse','teddy bear'];

function suggest(list){
 // Quita sugerencias anteriores del video (sin tocar lo que marcó la persona) y aplica las nuevas.
 document.querySelectorAll('#form label.chip.sug').forEach(l=>{l.classList.remove('sug');const i=l.querySelector('input');if(i)i.checked=false});
 let n=0;
 list.forEach(([g,txt])=>{const gi=C.G.find(x=>x.id===g);if(!gi)return;const idx=gi.o.findIndex(o=>o[0]===txt);if(idx<0)return;
  const inp=document.querySelector(`#form input[data-g="${g}"][data-i="${idx}"]`);if(!inp)return;
  if(!inp.checked){inp.checked=true;inp.closest('label').classList.add('sug');const d=inp.closest('details');if(d)d.open=true;n++}});
 C.render();return n;
}

async function analyzeAudio(file){
 const out=$('#vout');if(lastUrl)URL.revokeObjectURL(lastUrl);const url=lastUrl=URL.createObjectURL(file);
 out.innerHTML=`<div class="vgrid"><div><audio src="${url}" controls style="width:100%;margin-top:8px"></audio></div><div id="vres" aria-live="polite"><p style="margin:0;font-weight:700">Escuchando…</p></div></div>`;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const buf=await ac.decodeAudioData(await file.arrayBuffer());try{ac.close()}catch(_){}
  const a=C.analyze(buf),it=C.interpret(a),s=it.k?C.S[it.k]:null;
  const n=it.c?suggest([['sonido',it.c]]):0;
  $('#vres').innerHTML=`<div class="bubble" style="font-size:22px"><small>Por su sonido, probablemente dice…</small>${s?'«'+esc(s.p)+'»':'No pude traducirlo'}</div>
  <p style="margin:0 0 8px">${esc(it.t)}</p>
  <div class="kpis"><div class="kpi"><b>${a.f0?Math.round(a.f0)+' Hz':'—'}</b><span>Tono (${a.f0>650?'agudo':a.f0<420&&a.f0?'grave':'medio'})</span></div><div class="kpi"><b>${a.n}</b><span>Vocalizaciones</span></div></div>
  <div class="ok">${n?'Marqué el sonido abajo con la etiqueta «video». ':''}Agrega lo que viste (qué estaba pasando, cola, cuerpo) para una lectura más completa.</div>`;
 }catch(_){$('#vres').innerHTML='<div class="warn">No pude abrir esa grabación. Prueba con un audio .m4a, .mp3 o .wav.</div>'}
}

async function analyzeVideo(file){
 if(file.type.startsWith('audio/'))return analyzeAudio(file);
 if(busy)return;busy=true;
 const out=$('#vout');if(lastUrl)URL.revokeObjectURL(lastUrl);const url=lastUrl=URL.createObjectURL(file);
 out.innerHTML=`<div class="vgrid"><div><video id="vv" src="${url}" controls playsinline preload="metadata"></video>
 <div class="speeds"><button class="btn" data-r="0.25">0.25×</button><button class="btn" data-r="0.5">0.5×</button><button class="btn" data-r="1">1×</button><button class="btn" data-s="-1">◀ cuadro</button><button class="btn" data-s="1">cuadro ▶</button></div>
 <p class="note">Usa la cámara lenta para ver la cola, las orejas y la boca.</p></div>
 <div id="vres" aria-live="polite"><p id="vstat" style="margin:0;font-weight:700">Preparando el video…</p><div class="prog"><b id="vbar"></b></div></div></div>`;
 const vv=$('#vv');
 out.querySelector('.speeds').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r){vv.playbackRate=+b.dataset.r;vv.play()}else{vv.pause();vv.currentTime=Math.max(0,vv.currentTime+ +b.dataset.s/15)}};
 const stat=t=>{const s=$('#vstat');if(s)s.textContent=t},bar=p=>{const b=$('#vbar');if(b)b.style.width=Math.round(p*100)+'%'};
 try{
  // Video oculto para muestrear cuadros sin mover el reproductor
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
  await once(v,'loadeddata',15000);
  if(!v.videoWidth){busy=false;return analyzeAudio(file)}
  const full=isFinite(v.duration)?v.duration:0,dur=Math.min(full,MAXS);if(dur<1)throw new Error('short');

  const audioP=(async()=>{try{const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const buf=await ac.decodeAudioData(await file.arrayBuffer());const a=C.analyze(buf);try{ac.close()}catch(_){}return{a,it:C.interpret(a)}}catch(_){return null}})();

  stat('Cargando el detector de perros (solo la primera vez, unos 6 MB)…');
  let det=null;try{det=await timeout(getModel(),45000)}catch(_){det=null}

  const W=320,H=Math.max(1,Math.round(W*v.videoHeight/v.videoWidth));
  const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d',{willReadFrequently:true});
  const gw=80,gh=Math.max(1,Math.round(gw*H/W));const g=document.createElement('canvas');g.width=gw;g.height=gh;const gx=g.getContext('2d',{willReadFrequently:true});
  const N=Math.min(240,Math.max(20,Math.round(dur*4))),dt=dur/N;
  const smp=[];let prev=null;
  stat(det?'Buscando a Serena cuadro por cuadro…':'Sin conexión al detector: mido solo el movimiento general…');
  for(let i=0;i<N;i++){
   const t=Math.min(dur-.05,i*dt+dt/2);await seek(v,t);ctx.drawImage(v,0,0,W,H);
   let box=null,nd=0,np=0;
   if(det){const p=await det.detect(c,10,.3);let dogs=p.filter(x=>x.class==='dog');if(!dogs.length)dogs=p.filter(x=>ANIMAL.includes(x.class)&&x.score>.45);
    nd=dogs.length;np=p.filter(x=>x.class==='person').length;const d=dogs.sort((a,b)=>b.bbox[2]*b.bbox[3]*b.score-a.bbox[2]*a.bbox[3]*a.score)[0];if(d)box=d.bbox}
   gx.drawImage(c,0,0,gw,gh);const px=gx.getImageData(0,0,gw,gh).data,gray=new Float32Array(gw*gh);for(let k=0;k<gray.length;k++)gray[k]=(px[k*4]+px[k*4+1]+px[k*4+2])/3;
   let diff=0;if(prev){let x0=0,y0=0,x1=gw,y1=gh;if(box){x0=Math.max(0,Math.floor(box[0]/W*gw));y0=Math.max(0,Math.floor(box[1]/H*gh));x1=Math.min(gw,Math.ceil((box[0]+box[2])/W*gw));y1=Math.min(gh,Math.ceil((box[1]+box[3])/H*gh))}
    let s=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){s+=Math.abs(gray[y*gw+x]-prev[y*gw+x]);n++}diff=n?s/n/255:0}
   prev=gray;smp.push({t,box,nd,np,diff});bar((i+1)/N*.9);
  }

  // Actividad por muestra
  const act=smp.map((s,i)=>{const p=smp[i-1];let dc=0;if(s.box&&p&&p.box){const cx=s.box[0]+s.box[2]/2,cy=s.box[1]+s.box[3]/2,px=p.box[0]+p.box[2]/2,py=p.box[1]+p.box[3]/2;dc=Math.hypot(cx-px,cy-py)/Math.sqrt(s.box[2]*s.box[3])/dt}
   // dc = velocidad en "largos de cuerpo" por segundo: caminar ≈ 1, trotar ≈ 3, correr 4+
   return det?Math.min(1,s.diff/.25)*.2+Math.min(1,dc/4)*.8:Math.min(1,s.diff/.06)});
  const A=act.map((_,i)=>{const w=act.slice(Math.max(0,i-1),i+2);return w.reduce((a,b)=>a+b,0)/w.length});
  const has=smp.map(s=>!!s.box),pres=det?has.filter(Boolean).length/N:1;
  const found=!det||pres>=.2;
  const k1=Math.max(1,Math.round(1/dt));
  const idxP=A.map((_,i)=>i).filter(i=>!det||has[i]);
  const m=idxP.length?idxP.reduce((a,i)=>a+A[i],0)/idxP.length:0;
  const ev=[];
  if(found){
   // Ráfaga de actividad
   for(let i=0,run=0;i<N;i++){run=A[i]>.5&&(!det||has[i])?run+1:0;if(run===2*k1){ev.push({i:i-run+1,k:'burst',n:'Ráfaga de mucha actividad'});}}
   const lows=[];
   if(det){
    // Postura: la caja se vuelve más plana (alto/ancho) que lo habitual en este video
    const R=smp.map(s=>s.box?s.box[3]/s.box[2]:null),rv=R.filter(x=>x).sort((a,b)=>a-b),med=rv[Math.floor(rv.length/2)]||0;
    for(let i=0,run=0;i<N;i++){run=R[i]&&R[i]<.7*med?run+1:0;if(run===k1){const j=i-run+1;lows.push(j);ev.push({i:j,k:'low',n:'Bajó la postura (se echó o se agachó)'});}}
    // Acercarse/alejarse: cambia la escala completa (ancho y alto), no solo la forma
    const j2=2*k1;
    for(let i=0;i+j2<N;i++){const a=smp[i].box,b=smp[i+j2].box;if(!a||!b)continue;const qw=b[2]/a[2],qh=b[3]/a[3];
     if(qw>=1.3&&qh>=1.3&&qw*qh>=1.8&&b[2]*b[3]>.12*W*H&&!ev.some(e=>e.k==='near'&&Math.abs(e.i-i)<4*k1)){ev.push({i:i+j2,k:'near',n:'Se acercó a la cámara'})}
     if(qw<=.75&&qh<=.75&&qw*qh<=.5&&!ev.some(e=>e.k==='away'&&Math.abs(e.i-i)<4*k1)){ev.push({i:i+j2,k:'away',n:'Se alejó'})}}
   }
   // Se congela tras moverse (si en ese momento se echó, no cuenta como congelarse)
   for(let i=k1;i+k1<=N;i++){const before=A.slice(i-k1,i).reduce((a,b)=>a+b,0)/k1;const after=A.slice(i,i+k1);
    if(before>.35&&after.every(x=>x<.1)&&(!det||has.slice(i,i+k1).every(Boolean))&&!lows.some(j=>Math.abs(j-i)<=2*k1)){ev.push({i,k:'freeze',n:'Se quedó congelada de golpe'});i+=2*k1}}
   // Ida y vuelta sostenida (caminar de un lado a otro), solo si no fueron ráfagas de juego
   if(det&&!ev.some(e=>e.k==='burst')){
    let rev=0,last=0;for(let i=1;i<N;i++){const a=smp[i].box,b=smp[i-1].box;if(!a||!b)continue;const vx=((a[0]+a[2]/2)-(b[0]+b[2]/2))/a[2]/dt;if(Math.abs(vx)<.3)continue;const sg=Math.sign(vx);if(last&&sg!==last)rev++;last=sg}
    if(rev>=3&&m>.15&&m<.5)ev.push({i:0,k:'pace',n:`Fue y vino ${rev} veces`,all:1});
   }
  }
  ev.sort((a,b)=>a.i-b.i);
  const otherDog=det&&smp.filter(s=>s.nd>=2).length/N>=.2,person=det&&smp.filter(s=>s.np>=1).length/N>=.2;
  const au=await audioP;

  // Señales sugeridas
  const sug=[];const has_=k=>ev.some(e=>e.k===k);
  if(found){
   if(has_('pace'))sug.push(['mov','Camina de un lado a otro sin parar']);
   else if(has_('burst')||m>.45)sug.push(['mov','Muy activa, en ráfagas o brincando']);
   else if(m<.12)sug.push(['mov','Quieta o echada tranquila']);
   else sug.push(['mov','Se mueve tranquila']);
   if(has_('freeze'))sug.push(['cuerpo','Rígido o congelado']);
   if(has_('near'))sug.push(['mov','Se acerca a ti o a la persona']);
   if(has_('away')&&!has_('near'))sug.push(['mov','Se aleja o se esconde']);
   if(otherDog)sug.push(['contexto','Otro perro cerca']);
  }
  if(au&&au.it&&au.it.c)sug.push(['sonido',au.it.c]);
  const nsug=suggest(sug);

  // Momentos clave con miniatura
  stat('Preparando los momentos clave…');
  const keys=ev.filter(e=>!e.all).slice(0,6);
  if(found&&det){let best=-1,bi=-1;A.forEach((x,i)=>{if(has[i]&&x>best){best=x;bi=i}});if(bi>=0&&!keys.some(e=>Math.abs(e.i-bi)<k1))keys.push({i:bi,k:'peak',n:'Momento de más movimiento'})}
  if(!keys.length)keys.push({i:Math.floor(N/2),k:'mid',n:'A la mitad del video'});
  keys.sort((a,b)=>a.i-b.i);
  const tc=document.createElement('canvas'),TW=240,TH=Math.round(TW*H/W);tc.width=TW;tc.height=TH;const tx=tc.getContext('2d');
  for(const e of keys){await seek(v,smp[e.i].t);tx.drawImage(v,0,0,TW,TH);const b=smp[e.i].box;if(b){tx.strokeStyle='#f6b93b';tx.lineWidth=3;tx.strokeRect(b[0]*TW/W,b[1]*TH/H,b[2]*TW/W,b[3]*TH/H)}e.img=tc.toDataURL('image/jpeg',.75)}
  // Cuadro representativo para la memoria visual de Serena
  let sim=null;if(window.SerenaVision&&found){stat('Comparando con sus fotos y videos anteriores…');const pk=keys.find(e=>e.k==='peak')||keys[0];await seek(v,smp[pk.i].t);const fc=document.createElement('canvas');const b=smp[pk.i].box;if(b){const p=.15,x0=Math.max(0,b[0]-b[2]*p),y0=Math.max(0,b[1]-b[3]*p),x1=Math.min(W,b[0]+b[2]*(1+p)),y1=Math.min(H,b[1]+b[3]*(1+p)),sx=v.videoWidth/W,sy=v.videoHeight/H;fc.width=Math.round((x1-x0)*sx);fc.height=Math.round((y1-y0)*sy);fc.getContext('2d').drawImage(v,x0*sx,y0*sy,(x1-x0)*sx,(y1-y0)*sy,0,0,fc.width,fc.height)}else{fc.width=W;fc.height=H;fc.getContext('2d').drawImage(v,0,0,W,H)}try{sim=await SerenaVision.attach(fc,'video')}catch(_){}}
  bar(1);v.removeAttribute('src');v.load();

  const lvl=m<.12?'Baja':m<.45?'Media':'Alta';
  const findings=[];
  if(!found)findings.push('No encontré a Serena con claridad en el video. Graba más cerca, con buena luz y con el teléfono quieto.');
  if(!det)findings.push('No pude cargar el detector (¿sin internet?). Solo medí el movimiento general de la imagen; si la cámara se mueve, la lectura no es confiable.');
  ev.forEach(e=>findings.push(`${e.all?'':fmt(smp[e.i].t)+' · '}${e.n}`));
  if(otherDog)findings.push('Aparece otro perro en buena parte del video.');
  if(person)findings.push('Hay una persona en escena: fíjate si Serena la busca o se aleja de ella.');
  if(au&&au.a.n)findings.push(`Sonido: ${au.it.t}`);
  else if(au)findings.push('No se escuchan vocalizaciones claras.');
  else findings.push('El video no tiene audio que pueda analizar.');

  $('#vres').innerHTML=`<div class="kpis" style="margin-top:0">
   <div class="kpi"><b>${det?Math.round(pres*100)+'%':'—'}</b><span>Del video donde aparece</span></div>
   <div class="kpi"><b>${lvl}</b><span>Actividad</span></div>
   <div class="kpi"><b>${au&&au.a.f0?Math.round(au.a.f0)+' Hz':'—'}</b><span>Tono de voz</span></div>
   <div class="kpi"><b>${dur.toFixed(1)} s</b><span>Analizados${full>MAXS?' (primer minuto)':''}</span></div></div>
   <h3>Actividad en el tiempo</h3><div class="fig" style="min-height:110px"><canvas id="vline" aria-label="Actividad de Serena en el video"></canvas></div>
   <p class="note" style="margin-top:4px">Toca la gráfica para ir a ese momento. Las zonas grises son donde no la vi.</p>
   <h3 style="margin-top:12px">Lo que detecté</h3><ul style="margin:4px 0 0;padding-left:20px">${findings.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
   ${sim?'<h3 style="margin-top:14px">Memoria de Serena</h3>'+SerenaVision.simHTML(sim):''}
   <h3 style="margin-top:14px">Momentos clave</h3><div class="moments">${keys.map(e=>`<button class="moment" data-t="${smp[e.i].t}"><img src="${e.img}" alt=""><span>${fmt(smp[e.i].t)} · ${esc(e.n)}</span></button>`).join('')}</div>
   <div class="ok">${nsug?`Marqué <b>${nsug}</b> ${nsug>1?'señales':'señal'} abajo con la etiqueta «video». Revisa los momentos clave en cámara lenta y agrega lo que la app no puede ver bien: <b>cola, orejas, ojos y boca</b>.`:'No encontré señales claras para marcar. Revisa el video en cámara lenta y marca abajo lo que veas.'}</div>
   <p class="note">El detector ve dónde está y cómo se mueve, no su expresión. Las señales sugeridas son un punto de partida: quita las que no correspondan.</p>
   <div class="act"><button class="btn pri" id="vgo">Ir a las señales</button></div>`;
  $('#vres').querySelectorAll('.moment').forEach(b=>b.onclick=()=>{vv.pause();vv.currentTime=+b.dataset.t;vv.scrollIntoView({behavior:'smooth',block:'center'})});
  $('#vgo').onclick=()=>$('#form').scrollIntoView({behavior:'smooth'});
  const draw=()=>drawLine($('#vline'),A,has,det,ev,dur);draw();addEventListener('resize',draw);
  $('#vline').onclick=e=>{const r=e.target.getBoundingClientRect();vv.pause();vv.currentTime=Math.max(0,Math.min(dur,(e.clientX-r.left)/r.width*dur))};
 }catch(err){
  const r=$('#vres')||out;r.innerHTML=`<div class="warn">${err&&err.message==='short'?'El video es muy corto: graba al menos 2 segundos.':'No pude analizar este video. Prueba con un .mp4 grabado con la cámara del teléfono.'}</div>`;
 }finally{busy=false}
}

function drawLine(cv,A,has,det,ev,dur){
 if(!cv||!cv.clientWidth)return;const W=cv.clientWidth,H=cv.clientHeight,dpr=devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
 const cssCol=(v,fb)=>{const s=document.createElement('span');s.style.color='var('+v+')';document.body.appendChild(s);const c=getComputedStyle(s).color;s.remove();return c||fb}; const acc=cssCol('--acc','#2457e6'),line=cssCol('--line','#ddd'),warn=cssCol('--warn','#b3261e');
 const n=A.length,x=i=>i/(n-1||1)*W,y=v=>H-6-v*(H-12);
 g.fillStyle=line;g.globalAlpha=.5;if(det)has.forEach((h,i)=>{if(!h)g.fillRect(x(i)-W/n/2,0,W/n+1,H)});g.globalAlpha=1;
 g.strokeStyle=line;g.lineWidth=1;[.12,.45].forEach(v=>{g.beginPath();g.setLineDash([4,4]);g.moveTo(0,y(v));g.lineTo(W,y(v));g.stroke()});g.setLineDash([]);
 g.strokeStyle=acc;g.lineWidth=2.5;g.beginPath();A.forEach((v,i)=>i?g.lineTo(x(i),y(v)):g.moveTo(x(i),y(v)));g.stroke();
 g.fillStyle=warn;ev.filter(e=>!e.all).forEach(e=>{g.beginPath();g.arc(x(e.i),y(A[e.i]),5,0,7);g.fill()});
}

C.getDetector=getModel;C.suggest=suggest;
const inp=$('#vfile');if(inp)inp.addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(window.SerenaVision)SerenaVision.clear();if(f.type.startsWith('image/')){if(window.SerenaVision)SerenaVision.analyzePhoto(f)}else analyzeVideo(f)});
})();
