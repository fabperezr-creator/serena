/* Datos compartidos de Serena.
   Sin familia: todo se guarda en este celular (localStorage).
   Con familia: Firestore (Firebase) con caché local, así funciona sin internet y se sincroniza
   entre todos los celulares que se unieron con la liga de invitación.
   La "familia" es un código aleatorio largo; quien lo tiene puede leer y escribir. */
(()=>{
const FIREBASE=window.SERENA_FIREBASE||null; // se llena en firebase-config.js
const V='10.12.2',CDN='https://www.gstatic.com/firebasejs/'+V+'/';
const COLS=['conducta','alergias','comidas','pesos','salud'];
const LKEY={conducta:'serena-diario',alergias:'serena-salud'}; // claves locales previas
const K_FAM='serena-familia',K_QUIEN='serena-quien',K_MIG='serena-migrado-';

const data={},ajustes={},subs={ajustes:[],status:[]};COLS.forEach(c=>{data[c]=[];subs[c]=[]});
let fs=null,fdb=null,fam=localStorage.getItem(K_FAM)||null,status='local',unsub=[];

const sortT=a=>a.sort((x,y)=>(y.t||0)-(x.t||0));
const emit=k=>subs[k].forEach(f=>{try{f(k==='ajustes'?ajustes:k==='status'?status:data[k])}catch(e){console.error(e)}});
const setStatus=s=>{status=s;emit('status')};
const rid=(n=22)=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',b=new Uint8Array(n);crypto.getRandomValues(b);return[...b].map(x=>c[x%c.length]).join('')};

/* ---------- Local ---------- */
function localLoad(){
 try{data.conducta=sortT(JSON.parse(localStorage.getItem(LKEY.conducta)||'[]'))}catch(_){data.conducta=[]}
 try{const s=JSON.parse(localStorage.getItem(LKEY.alergias)||'{}');data.alergias=sortT((s.alg||[]).map(r=>Object.assign({t:r.t||Date.parse(r.f+'T12:00')||Date.now()},r)))}catch(_){data.alergias=[]}
 for(const c of COLS.slice(2)){try{data[c]=sortT(JSON.parse(localStorage.getItem('serena-col-'+c)||'[]'))}catch(_){data[c]=[]}}
 try{Object.assign(ajustes,JSON.parse(localStorage.getItem('serena-ajustes')||'{}'))}catch(_){}
 try{const r=JSON.parse(localStorage.getItem('serena-ali-form')||'null');if(r&&!ajustes.racion)ajustes.racion=r}catch(_){}
}
function localSave(col){
 try{if(col==='conducta')localStorage.setItem(LKEY.conducta,JSON.stringify(data.conducta));
  else if(col==='alergias'){const s=JSON.parse(localStorage.getItem(LKEY.alergias)||'{}');s.alg=data.alergias;localStorage.setItem(LKEY.alergias,JSON.stringify(s))}
  else if(COLS.includes(col))localStorage.setItem('serena-col-'+col,JSON.stringify(data[col]));
  else localStorage.setItem('serena-ajustes',JSON.stringify(ajustes))}catch(_){}
}

/* ---------- Nube ---------- */
async function loadFirebase(){
 if(fs)return fs;
 const [a,f]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-firestore.js')]);
 const app=a.initializeApp(FIREBASE);
 let db;try{db=f.initializeFirestore(app,{localCache:f.persistentLocalCache({tabManager:f.persistentMultipleTabManager()})})}catch(_){db=f.getFirestore(app)}
 fs=f;fdb=db;return f;
}
async function connect(){
 unsub.forEach(u=>u());unsub=[];
 if(!fam||!FIREBASE){setStatus(FIREBASE?'local':'sin-config');return}
 setStatus('conectando');
 try{
  const f=await loadFirebase();
  await f.setDoc(f.doc(fdb,'familias',fam),{v:1,actualizado:f.serverTimestamp()},{merge:true}).catch(()=>{});
  for(const col of COLS){
   await migrate(col);
   unsub.push(f.onSnapshot(f.query(f.collection(fdb,'familias',fam,col),f.orderBy('t','desc'),f.limit(2000)),{includeMetadataChanges:true},s=>{
    data[col]=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));localSave(col);emit(col);
    setStatus(s.metadata.fromCache?'sin-conexion':'nube');
   },e=>{console.error(e);setStatus('error')}));
  }
  unsub.push(f.onSnapshot(f.doc(fdb,'familias',fam,'ajustes','general'),s=>{if(s.exists()){Object.assign(ajustes,s.data());localSave('ajustes');emit('ajustes')}}));
 }catch(e){console.error(e);setStatus('error')}
}
// Sube lo que había solo en este celular la primera vez que se une a una familia
async function migrate(col){
 const k=K_MIG+col+'-'+fam;if(localStorage.getItem(k))return;
 const f=fs,local=data[col].slice();
 for(const r of local){const id=String(r.id||rid());const d=Object.assign({},r);delete d.id;if(!d.quien)d.quien=quien()||'';try{await f.setDoc(f.doc(fdb,'familias',fam,col,id),clean(d))}catch(e){console.error(e)}}
 const aj={};if(ajustes.racion)aj.racion=ajustes.racion;if(ajustes.alimentos)aj.alimentos=ajustes.alimentos;
 if(Object.keys(aj).length)try{await f.setDoc(f.doc(fdb,'familias',fam,'ajustes','general'),clean(aj),{merge:true})}catch(_){}
 localStorage.setItem(k,'1');
}
const clean=o=>JSON.parse(JSON.stringify(o));

/* ---------- API ---------- */
function quien(){return localStorage.getItem(K_QUIEN)||''}
const Store={
 get status(){return status},
 get familia(){return fam},
 get nubeDisponible(){return !!FIREBASE},
 quien,
 setQuien(n){localStorage.setItem(K_QUIEN,String(n||'').trim().slice(0,30));emit('status')},
 on(k,cb){subs[k].push(cb);cb(k==='ajustes'?ajustes:k==='status'?status:data[k]);return()=>{subs[k]=subs[k].filter(x=>x!==cb)}},
 list(col){return data[col]},
 async add(col,rec){
  const id=rec.id||rid(16);const d=clean(Object.assign({t:Date.now(),quien:quien()},rec));delete d.id;
  // En la nube no se espera al servidor: Firestore lo muestra al instante y lo sube cuando hay internet
  if(fam&&FIREBASE){await loadFirebase();fs.setDoc(fs.doc(fdb,'familias',fam,col,id),d).catch(e=>console.error(e));return id}
  data[col]=sortT([Object.assign({id},d),...data[col].filter(r=>r.id!==id)]);localSave(col);emit(col);return id;
 },
 async del(col,id){
  if(fam&&FIREBASE){await loadFirebase();fs.deleteDoc(fs.doc(fdb,'familias',fam,col,id)).catch(e=>console.error(e));return}
  data[col]=data[col].filter(r=>r.id!==id);localSave(col);emit(col);
 },
 get ajustes(){return ajustes},
 async setAjuste(k,v){
  ajustes[k]=v;localSave('ajustes');emit('ajustes');
  if(fam&&FIREBASE){await loadFirebase();fs.setDoc(fs.doc(fdb,'familias',fam,'ajustes','general'),clean({[k]:v}),{merge:true}).catch(e=>console.error(e))}
 },
 crearFamilia(){fam=rid(24);localStorage.setItem(K_FAM,fam);connect();return fam},
 unirse(id){id=String(id||'').trim();if(!/^[A-Za-z0-9]{20,40}$/.test(id))return false;fam=id;localStorage.setItem(K_FAM,fam);connect();return true},
 salir(){unsub.forEach(u=>u());unsub=[];fam=null;localStorage.removeItem(K_FAM);localLoad();COLS.forEach(emit);setStatus('local')},
 ligaInvitacion(){if(!fam)return null;const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('familia',fam);return u.toString()},
};
window.SerenaStore=Store;
localLoad();
// ¿Llegó con una liga de invitación?
const inv=new URLSearchParams(location.search).get('familia');
if(inv&&inv!==fam)window.SERENA_INVITACION=inv;
connect();
})();
