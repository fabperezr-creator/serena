// Crea el proyecto Firebase de Serena, Firestore, la app web y publica las reglas.
// Uso: node tools/firebase-setup.js
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
const FB=path.join(__dirname,'node_modules','firebase-tools','lib','bin','firebase.js');
const ROOT=path.join(__dirname,'..'),PROJ='serena-67e52';
function fb(args,json){
 const r=spawnSync(process.execPath,[FB,...args,...(json?['--json']:[])],{cwd:ROOT,encoding:'utf8',stdio:json?['inherit','pipe','inherit']:'inherit'});
 if(json){try{return JSON.parse(r.stdout)}catch(_){console.log(r.stdout);return null}}
 return r.status;
}
const step=t=>console.log('\n== '+t+' ==');

step('1/4 Proyecto '+PROJ);
const list=fb(['projects:list'],true);
if(!(list&&list.result||[]).some(p=>p.projectId===PROJ)){if(fb(['projects:create',PROJ,'--display-name','Serena'])!==0){console.log('No se pudo crear el proyecto.');process.exit(1)}}
else console.log('El proyecto ya existe.');

step('2/4 Base de datos Firestore');
fb(['firestore:databases:create','(default)','--location','nam5','--project',PROJ]);

step('3/4 App web y configuración');
let apps=fb(['apps:list','WEB','--project',PROJ],true);
let appId=apps&&apps.result&&apps.result[0]&&apps.result[0].appId;
if(!appId){fb(['apps:create','WEB','Serena web','--project',PROJ]);apps=fb(['apps:list','WEB','--project',PROJ],true);appId=apps&&apps.result&&apps.result[0]&&apps.result[0].appId}
const cfg=fb(['apps:sdkconfig','WEB',appId,'--project',PROJ],true);
const c=cfg&&cfg.result&&(cfg.result.sdkConfig||cfg.result);
if(!c||!c.apiKey){console.log('No pude leer la configuración de la app web.');process.exit(1)}
const keep=['apiKey','authDomain','projectId','storageBucket','messagingSenderId','appId'];
fs.writeFileSync(path.join(ROOT,'firebase-config.js'),'// Configuración pública del proyecto Firebase (no es secreta: la seguridad está en firestore.rules).\nwindow.SERENA_FIREBASE='+JSON.stringify(Object.fromEntries(keep.map(k=>[k,c[k]])))+';\n');
console.log('firebase-config.js listo para',c.projectId);

step('4/4 Reglas de seguridad');
fb(['deploy','--only','firestore:rules','--project',PROJ]);
console.log('\nLISTO-SERENA-FIREBASE');
