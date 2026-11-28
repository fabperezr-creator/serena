// Genera el proyecto Android (Trusted Web Activity) en ./android sin preguntas.
// La APK abre la app publicada, así que cada cambio publicado llega solo al celular.
const path=require('path');
const core=require(path.join(process.env.APPDATA,'npm','node_modules','@bubblewrap','cli','node_modules','@bubblewrap','core'));
const {TwaManifest,TwaGenerator,ConsoleLog}=core;
const URL='https://fabperezr-creator.github.io/serena/manifest.webmanifest';
const out=path.join(__dirname,'..','android');
(async()=>{
 const m=await TwaManifest.fromWebManifest(URL);
 m.packageId='io.github.fabperezr_creator.serena';
 m.name='El traductor de Serena';m.launcherName='Serena';
 m.appVersionCode=1;m.appVersionName='1';
 m.signingKey={path:path.join(out,'serena.keystore'),alias:'serena'};
 m.generatorApp='bubblewrap-cli';
 m.fallbackType='customtabs';
 m.minSdkVersion=24; // androidbrowserhelper 2.8 lo exige
 await m.saveToFile(path.join(out,'twa-manifest.json'));
 await new TwaGenerator().createTwaProject(out,m,new ConsoleLog('twa'));
 console.log('Proyecto Android listo en',out);
})().catch(e=>{console.error(e);process.exit(1)});

// Nota: androidbrowserhelper 2.8 requiere minSdkVersion 24 (ya ajustado en android/).
