// Genera los PNG de la app a partir de icons/icon.svg: node tools/icons.js
const sharp=require('sharp'),path=require('path'),fs=require('fs');
const dir=path.join(__dirname,'..','icons'),svg=fs.readFileSync(path.join(dir,'icon.svg'));
(async()=>{
 for(const s of [192,512])await sharp(svg,{density:300}).resize(s,s).png().toFile(path.join(dir,`icon-${s}.png`));
 // Versión "maskable": el dibujo al 80% sobre fondo azafrán para que Android pueda recortarlo en círculo.
 const inner=await sharp(svg,{density:300}).resize(410,410).png().toBuffer();
 await sharp({create:{width:512,height:512,channels:4,background:'#f6b93b'}}).composite([{input:inner,gravity:'center'}]).png().toFile(path.join(dir,'maskable-512.png'));
 console.log('Iconos listos');
})();
