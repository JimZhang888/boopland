'use strict';
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),started=Date.now(),results=[];
for(const args of [['--test','engine.test.cjs'],['browser.test.cjs'],['keyboard.test.cjs'],['integration.test.cjs'],['final-screens.cjs']]){const at=Date.now(),r=spawnSync(process.execPath,args,{cwd:__dirname,encoding:'utf8',maxBuffer:4e6});process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');results.push({command:'node '+args.join(' '),ms:Date.now()-at,exitCode:r.status});if(r.status!==0){process.exitCode=1;break;}}
fs.writeFileSync(path.join(__dirname,'qa/final-checks.json'),JSON.stringify({date:'2026-12-04',ms:Date.now()-started,results},null,2));
