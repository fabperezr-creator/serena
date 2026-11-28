/* Fotos de Serena y memoria visual.
   - Analiza una foto: detecta a Serena (COCO-SSD), otros perros y personas, y su postura aproximada.
   - Memoria visual: cada foto o video confirmado con «¿Acertamos?» guarda una miniatura y una
     «huella» (embedding de MobileNet, 1280 valores en 8 bits). Al subir algo nuevo se buscan las
     huellas más parecidas de toda la familia y su significado confirmado ajusta la traducción.
   Todo se calcula en el celular; solo la miniatura y la huella se guardan con el registro. */
(()=>{
const C=window.SerenaCore;if(!C)return;
const $=s=>document.querySelector(s),esc=C.esc;
const loadScript=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
let mP=null;
function net(){
 if(!mP)mP=(async()=>{
  if(!window.tf)await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');
  if(!window.mobilenet)await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js');
  return mobilenet.load({version:2,alpha:.5});
 })().catch(e=>{mP=null;throw e});
 return mP;
}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s)};
const unb64=s=>{const b=atob(s),a=new Int8Array(b.length);for(let i=0;i<b.length;i++)a[i]=(b.charCodeAt(i)<<24)>>24;return a};
async function embed(canvas){
 const m=await net();const t=m.infer(canvas,true);const a=await t.data();t.dispose();
 let n=0;for(const v of a)n+=v*v;n=Math.sqrt(n)||1;
 const q=new Int8Array(a.length);for(let i=0;i<a.length;i++)q[i]=Math.max(-127,Math.min(127,Math.round(a[i]/n*381)));
 return b64(new Uint8Array(q.buffer));
}
function cos(a,b){let d=0,x=0,y=0;for(let i=0;i<a.length&&i<b.length;i++){d+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return d/Math.sqrt(x*y||1)}
// Busca los registros confirmados más parecidos (de toda la familia)
function similar(emb){
 const recs=(window.SerenaStore?SerenaStore.list('conducta'):[]).filter(r=>r.emb&&C.S[r.res]);
 if(!recs.length)return{n:0,votes:{},top:[]};
 const q=unb64(emb);
 const sc=recs.map(r=>({r,s:cos(q,unb64(r.emb))})).sort((a,b)=>b.s-a.s).slice(0,5);
 const votes={};let tw=0;sc.forEach(x=>{const w=Math.pow(Math.max(0,x.s),4);votes[x.r.res]=(votes[x.r.res]||0)+w;tw+=w});
 const N=recs.length,strength=5*N/(N+3);
 for(const k in votes)votes[k]=votes[k]/(tw||1)*strength;
 return{n:N,votes,top:sc};
}
function thumb(src,max=320){
 const w=src.width||src.videoWidth,h=src.height||src.videoHeight,k=Math.min(1,max/Math.max(w,h));
 const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);
 return c.toDataURL('image/jpeg',.6);
}
// Adjunto actual (foto o cuadro del video) que se guarda con la siguiente traducción
function setAdjunto(a){window.SerenaAdjunto=a;C.render()}
function clear(){window.SerenaAdjunto=null}
async function attach(canvas,src){
 const foto=thumb(canvas);let emb=null,sim={n:0,votes:{},top:[]};
 try{emb=await Promise.race([embed(canvas),new Promise((_,ko)=>setTimeout(()=>ko(0),45000))]);sim=similar(emb)}catch(_){}
 setAdjunto({foto,emb,src,votes:sim.votes,n:sim.n});return sim;
}
function simHTML(sim){
 if(!sim||!sim.n)return '<p class="note">Todavía no hay fotos o videos confirmados para comparar. Cuando respondan «¿Acertamos?» con una foto, la app empezará a reconocer sus momentos.</p>';
 const tally={};sim.top.forEach(x=>{tally[x.r.res]=(tally[x.r.res]||0)+1});
 const best=Object.keys(sim.votes).sort((a,b)=>sim.votes[b]-sim.votes[a])[0]||Object.keys(tally)[0];
 return `<p style="margin:0 0 6px">Se parece más a ${sim.top.length>1?'momentos':'un momento'} en que Serena estaba en <b>${esc(C.S[best].n.toLowerCase())}</b>${sim.top.length>1?` (${tally[best]} de ${sim.top.length})`:''}.</p>
 <div class="moments">${sim.top.slice(0,4).map(x=>`<div class="moment" style="cursor:default">${x.r.foto&&/^data:image\/jpeg;base64,/.test(x.r.foto)?`<img src="${x.r.foto}" alt="">`:''}<span>${esc(C.S[x.r.res].n)}${x.r.quien?' · '+esc(x.r.quien):''}</span></div>`).join('')}</div>
 <p class="note">Compara con ${sim.n} ${sim.n>1?'fotos y videos':'foto o video'} que ya confirmaron. Ya ajusté la traducción con esto.</p>`;
}

async function analyzePhoto(file){
 const out=$('#vout');
 const url=URL.createObjectURL(file);
 out.innerHTML=`<div class="vgrid"><div><canvas id="pcv" style="width:100%;border-radius:14px;background:#000"></canvas></div><div id="vres" aria-live="polite"><p style="margin:0;font-weight:700" id="pst">Mirando la foto…</p></div></div>`;
 try{
  const img=new Image();img.src=url;await img.decode();
  const k=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)),W=Math.round(img.naturalWidth*k),H=Math.round(img.naturalHeight*k);
  const cv=$('#pcv');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(img,0,0,W,H);URL.revokeObjectURL(url);
  const base=document.createElement('canvas');base.width=W;base.height=H;base.getContext('2d').drawImage(img,0,0,W,H);
  let dogs=[],people=0,det=null;
  try{$('#pst').textContent='Buscando a Serena…';det=C.getDetector?await Promise.race([C.getDetector(),new Promise((_,ko)=>setTimeout(()=>ko(0),45000))]):null}catch(_){det=null}
  if(det){const p=await det.detect(base,10,.3);dogs=p.filter(x=>x.class==='dog');if(!dogs.length)dogs=p.filter(x=>['bear','sheep','cow','cat','teddy bear'].includes(x.class)&&x.score>.45);people=p.filter(x=>x.class==='person').length;dogs.sort((a,b)=>b.bbox[2]*b.bbox[3]-a.bbox[2]*a.bbox[3])}
  const d=dogs[0];
  if(d){g.strokeStyle='#f6b93b';g.lineWidth=4;g.strokeRect(...d.bbox)}
  // Recorte alrededor de Serena para la huella (así pesa más ella que el fondo)
  let crop=base;
  if(d){const [x,y,w,h]=d.bbox,p=.15,x0=Math.max(0,x-w*p),y0=Math.max(0,y-h*p),x1=Math.min(W,x+w*(1+p)),y1=Math.min(H,y+h*(1+p));crop=document.createElement('canvas');crop.width=Math.round(x1-x0);crop.height=Math.round(y1-y0);crop.getContext('2d').drawImage(base,x0,y0,x1-x0,y1-y0,0,0,crop.width,crop.height)}
  $('#pst').textContent='Comparando con sus fotos anteriores…';
  const sim=await attach(crop,'foto');
  const f=[];
  if(!det)f.push('No pude cargar el detector (¿sin internet?).');
  else if(!d)f.push('No encontré a Serena con claridad. Prueba una foto donde se vea de cuerpo completo.');
  else{const r=d.bbox[2]/d.bbox[3];f.push(r>1.7?'Parece estar echada o de costado.':r<.85?'Parece estar sentada o de frente.':'Parece estar de pie.')}
  if(dogs.length>1)f.push('Hay otro perro en la foto.');
  if(people)f.push(people>1?`Hay ${people} personas.`:'Hay una persona.');
  const sug=[];if(dogs.length>1)sug.push(['contexto','Otro perro cerca']);
  if(sug.length&&C.suggest)C.suggest(sug);
  $('#vres').innerHTML=`<h3>Lo que veo</h3><ul style="margin:4px 0 0;padding-left:20px">${f.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <h3 style="margin-top:14px">Memoria de Serena</h3>${simHTML(sim)}
  <div class="ok">Mira la foto y marca abajo lo que veas: <b>cola, orejas, ojos, boca y qué estaba pasando</b>. Al responder «¿Acertamos?», la foto se guarda en su diario y la app la recordará.</div>`;
 }catch(e){console.error(e);$('#vres').innerHTML='<div class="warn">No pude abrir esa foto. Prueba con una .jpg o .png.</div>'}
}

window.SerenaVision={analyzePhoto,attach,similar,clear,simHTML,thumb};
})();
