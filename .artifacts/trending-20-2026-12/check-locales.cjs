const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'],results=[];
for(const g of plan.games){
 const dir=path.join(root,'games',g.slug),captures=[];
 let delivery;try{delivery=JSON.parse(fs.readFileSync(path.join(dir,'delivery.json'),'utf8'));}catch{}
 if(delivery?.status!=='complete'){results.push({slug:g.slug,status:'pending',errors:[],dictionaries:[]});continue;}
 let files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/^(?:locales?|translations?|i18n|strings|texts?|messages)(?:-[\w-]+)?\.js$/.test(f)):[];
 const html=fs.existsSync(path.join(dir,'index.html'))?fs.readFileSync(path.join(dir,'index.html'),'utf8'):'';
 const order=[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(m=>m[1].replace(/^\.\//,''));
 files.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
 const result={slug:g.slug,files,dictionaries:[],errors:[]};results.push(result);
 const api={register(scope,words){captures.push({scope,words});},t:key=>key,apply(){},language:'zh-CN',languages};
 const sandbox={BooplandI18n:api,console,document:{title:'',documentElement:{lang:'zh-CN'},querySelectorAll:()=>[],addEventListener(){}},addEventListener(){}};
 sandbox.window=sandbox;
 const isolated=vm.createContext(sandbox);
 const firstDictionary=order.findIndex(file=>files.includes(file));
 for(const file of order.slice(0,firstDictionary<0?0:firstDictionary).filter(file=>!file.startsWith('../')&&/(?:engine|core|data|cards|levels|items)\.js$/.test(file))){
  try{vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),isolated,{filename:file,timeout:2000});}catch(e){result.errors.push(`dictionary dependency ${file}: ${e.message}`);}
 }
 for(const file of files){
  try{vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),isolated,{filename:file,timeout:2000});}catch(e){result.errors.push(`dictionary script: ${e.message}`);}
 }
 if(!captures.length)for(const [name,value] of Object.entries(sandbox)){
  if(value&&typeof value==='object'&&value['zh-CN']&&value.en&&Object.values(value.en).every(word=>typeof word==='string'))captures.push({scope:name,words:value});
 }
 if(!captures.length){result.status='not-captured';continue;}
 for(const {scope,words} of captures){
  const flatten=(value,prefix='',out={})=>{for(const [key,item] of Object.entries(value||{})){const name=prefix?`${prefix}.${key}`:key;if(item&&typeof item==='object')flatten(item,name,out);else out[name]=item;}return out;};
  const flat=Object.fromEntries(Object.entries(words).map(([lang,value])=>[lang,flatten(value)]));
  const keys=[...new Set(Object.values(flat).flatMap(w=>Object.keys(w)))];
  for(const lang of languages){
   if(!words[lang]){result.errors.push(`${scope}: missing ${lang}`);continue;}
   for(const key of keys){
    if(typeof flat[lang][key]!=='string'||!flat[lang][key].trim())result.errors.push(`${scope}.${key}: missing ${lang}`);
    const placeholders=s=>[...String(s||'').matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort().join(',');
    if(placeholders(flat[lang][key])!==placeholders(flat['zh-CN']?.[key]))result.errors.push(`${scope}.${key}: placeholder mismatch ${lang}`);
   }
  }
  result.dictionaries.push({scope,keys:keys.length,languages:Object.keys(words)});
 }
 result.status=result.errors.length?'failed':'passed';
}
const report={checkedAt:new Date().toISOString(),results,errors:results.flatMap(r=>r.errors.map(e=>`${r.slug}: ${e}`)),unverified:results.filter(r=>r.status==='not-captured').map(r=>r.slug)};
fs.writeFileSync(path.join(__dirname,'locale-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({captured:results.filter(r=>r.dictionaries?.length).length,pending:results.filter(r=>r.status==='pending').length,errors:report.errors,unverified:report.unverified}));if(report.errors.length)process.exitCode=1;
