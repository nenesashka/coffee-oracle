const {readFile,writeFile,mkdir} = require('node:fs/promises');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
(async()=>{
 for(const route of ['lyceum','lyceum-winter']){
  const root=resolve(__dirname,'../public',route),home='https://nenesashka.github.io/coffee-oracle/'+route+'/';
  const {signs}=await import(pathToFileURL(resolve(root,'assets/signs-v1.js')));
  const raw=await readFile(resolve(root,'index.html'),'utf8');
  const template=raw.replace(/<meta (?:property="og:|name="twitter:)[^>]*>\s*|<link rel="canonical"[^>]*>\s*/g,'');
  function page(url,title,description,image,base='',index){
   let s=template.replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+base+`<link rel="canonical" href="${url}">\n<meta property="og:type" content="website"><meta property="og:site_name" content="Предсказания к кофе · Лицей"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1080"><meta property="og:image:height" content="1350"><meta name="twitter:card" content="summary_large_image">\n`);
   s=s.replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(title)}</title>`).replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${esc(description)}">`);
   return s;
  }
  await writeFile(resolve(root,'index.html'),page(home,route==='lyceum'?'Предсказания к кофе · Лицей':'Новогодние предсказания к кофе · Лицей','Переверни кружку и узнай свой знак',home+'s/v1-01/card.jpg'+(route==='lyceum'?'?v=5':'')));
  for(const [[title,text],i] of signs.map((s,i)=>[s,i])){
   const slug='v1-'+String(i+1).padStart(2,'0'),dir=resolve(root,'s',slug),url=home+'s/'+slug+'/';
   await mkdir(dir,{recursive:true});
   await writeFile(resolve(dir,'index.html'),page(url,'Мой знак от Лицея — а твой?',title+' — '+text,url+'card.jpg'+(route==='lyceum'?'?v=5':''),'<base href="../../">\n',i));
  }
  console.log(route+': '+signs.length+' share pages');
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
