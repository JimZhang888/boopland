const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const base=__dirname,root=path.resolve(base,'../..'),targets=require('./targets.json');
const audit={games:targets.length,syntax:[],diff:[],browser:[],features:[],compat:[]};
for(const game of targets){
 const dir=path.join(root,'games',game.slug);
 for(const name of fs.readdirSync(dir).filter(n=>/\.(c?js)$/.test(n))){
  const f=path.join(dir,name),r=spawnSync(process.execPath,['--check',f],{encoding:'utf8'});
  audit.syntax.push({file:path.relative(root,f),pass:r.status===0,...(r.status?{error:r.stderr}:{})});
 }
}
const diff=spawnSync('git',['-c','core.autocrlf=false','diff','--check','--',...targets.map(g=>'games/'+g.slug)],{cwd:root,encoding:'utf8'});
audit.diff={pass:diff.status===0,output:diff.stdout+diff.stderr};
function merged(prefix){const m=new Map();for(const suffix of ['','-final','-selected']){const f=path.join(base,prefix+suffix+'.json');if(fs.existsSync(f))for(const row of JSON.parse(fs.readFileSync(f)))m.set(row.slug,row);}const rows=[...m.values()];fs.writeFileSync(path.join(base,prefix+'-final.json'),JSON.stringify(rows,null,2));return rows;}
audit.browser=merged('browser').map(r=>({slug:r.slug,pass:!r.failure&&!r.errors.length&&!r.resources.length&&r.checks.every(c=>!c.clipped.length&&!c.missing.length&&c.overflow.every(n=>n<=1)&&(!c.expected||c.lang===c.expected))}));
audit.features=merged('features-browser');
audit.compat=require('./compat-browser.json').map(r=>({slug:r.slug,pass:!r.errors.length&&!r.warnings.length&&r.locales===16&&r.storageBlocked}));
audit.tests=require('./final-tests.json');
fs.writeFileSync(path.join(base,'final-audit.json'),JSON.stringify(audit,null,2));
console.log(JSON.stringify({syntax:audit.syntax.length,syntaxFailed:audit.syntax.filter(r=>!r.pass),diff:audit.diff,browser:audit.browser.length,browserFailed:audit.browser.filter(r=>!r.pass),features:audit.features.length,featuresFailed:audit.features.filter(r=>!r.pass),compat:audit.compat.length,compatFailed:audit.compat.filter(r=>!r.pass),testFiles:audit.tests.length,testFailures:audit.tests.filter(r=>r.status!==0)},null,2));
process.exitCode=(!audit.diff.pass||[...audit.syntax,...audit.browser,...audit.features,...audit.compat].some(r=>!r.pass)||audit.tests.some(r=>r.status!==0))?1:0;
