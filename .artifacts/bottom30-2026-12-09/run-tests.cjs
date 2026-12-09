const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=path.resolve(__dirname,'../..'),targets=require('./targets.json'),phase=process.argv[2]||'final';
const results=[];
for(const g of targets){
 const dir=path.join(root,'games',g.slug);
 const tests=fs.readdirSync(dir).filter(f=>/\.test\.(c?js)$/.test(f)&&!/(browser|runtime)/.test(f)).map(f=>path.join(dir,f));
 const gap=path.join(root,'.artifacts/expansion-2026-12/gap-tests',g.slug+'.test.cjs');
 if(fs.existsSync(gap))tests.push(gap);
 for(const file of tests){const r=spawnSync(process.execPath,['--test',file],{cwd:root,encoding:'utf8',timeout:60000}); const name=path.relative(root,file);fs.writeFileSync(path.join(__dirname,phase+'-'+g.slug+'-'+path.basename(file)+'.log'),r.stdout+r.stderr);results.push({file:name,status:r.status,error:r.error?.message});console.log(name,r.status);}
}
fs.writeFileSync(path.join(__dirname,phase+'-tests.json'),JSON.stringify(results,null,2));
process.exitCode=results.some(x=>x.status!==0)?1:0;
