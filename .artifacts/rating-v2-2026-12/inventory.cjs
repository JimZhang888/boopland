'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto'), cp=require('node:child_process');
const root=path.resolve(__dirname,'../..'), ctx={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),ctx);
const skip=new Set(['qa','verification','test-results','test-artifacts','browser-artifacts','node_modules','.browser-tmp','fixtures']);
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.name.startsWith('.')||skip.has(e.name)?[]:e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
function rel(file){return path.relative(root,file).replaceAll('\\','/');}
const manifest={date:'2026-12-05',ruleVersion:'v2.0',mode:'strict',commit:cp.execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),games:[]};
for(const [i,g] of ctx.window.GAME_LIST.entries()){
 const slug=g.path.split('/')[2],files=walk(path.join(root,'games',slug));
 const sources=files.filter(f=>/\.(?:html|css|js|svg|json)$/.test(f)&&!/(?:test|browser|verify|verification|delivery|catalog|simulat|solver|integrat|asset-builder|font-update)/i.test(path.basename(f)));
 const hashes=sources.map(f=>({path:rel(f),sha256:crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}));
 const testFiles=files.filter(f=>/\.test\.(?:cjs|js)$/.test(f)&&!fs.readFileSync(f,'utf8').match(/playwright|puppeteer|remote-debugging|chrome\.exe|msedge\.exe|WebSocket|chromium\.launch/));
 const browserFiles=files.filter(f=>/browser|keyboard\.test|integration\.test/.test(path.basename(f))&&/\.(?:cjs|js)$/.test(f));
 const audioSources=sources.filter(f=>/\.(?:js|html)$/.test(f)&&/AudioContext|new Audio\(|<audio\b|createOscillator|\.(mp3|wav|ogg)\b/.test(fs.readFileSync(f,'utf8'))).map(rel);
 manifest.games.push({id:i+1,slug,title:g.title,category:g.category,description:g.description,entry:g.path,sourceHash:crypto.createHash('sha256').update(JSON.stringify(hashes)).digest('hex'),sources:hashes,tests:testFiles.map(rel),browserScripts:browserFiles.map(rel),audioSources,hasREADME:fs.existsSync(path.join(root,'games',slug,'README.md'))});
}
fs.writeFileSync(path.join(__dirname,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({games:manifest.games.length,tests:manifest.games.reduce((n,g)=>n+g.tests.length,0),audioGames:manifest.games.filter(g=>g.audioSources.length).length,commit:manifest.commit}));
