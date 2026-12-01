const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const snapshot = JSON.parse(fs.readFileSync(path.join(__dirname,'baseline-snapshot.json'),'utf8'));
const resultsFile = path.join(__dirname,'baseline-results.json');
const out = {javascriptFilesChecked:0,inlineScriptsChecked:0,localReferencesChecked:0,syntaxErrors:[],missingResources:[],externalResources:[],missingSharedLanguageScript:[],missingAnalyticsScript:[]};
function walk(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => {const p=path.join(dir,e.name);return e.isDirectory()?walk(p):[p];}); }
const rel = p => path.relative(root,p).replaceAll('\\','/');
for (const game of snapshot.games) {
  const entry=path.join(root,game.path), dir=path.dirname(entry);
  for (const file of walk(dir)) {
    if (/\.(?:js|cjs)$/.test(file) && !/\.test\.(?:js|cjs)$/.test(file)) {
      out.javascriptFilesChecked++;
      try { new vm.Script(fs.readFileSync(file,'utf8'),{filename:rel(file)}); }
      catch(e) { out.syntaxErrors.push({file:rel(file),error:e.message}); }
    }
  }
  const html=fs.readFileSync(entry,'utf8');
  if(!/<script\b[^>]*src=["']\.\.\/\.\.\/i18n\.js(?:[?#][^"']*)?["']/i.test(html)) out.missingSharedLanguageScript.push(game.path);
  if(!/<script\b[^>]*src=["']\.\.\/\.\.\/analytics\.js(?:[?#][^"']*)?["']/i.test(html)) out.missingAnalyticsScript.push(game.path);
  let inline=0;
  for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if(/\bsrc=/.test(m[1]) || /type=["'](?:application\/ld\+json|application\/json)["']/.test(m[1]) || !m[2].trim()) continue;
    inline++;out.inlineScriptsChecked++;
    try{new vm.Script(m[2],{filename:rel(entry)+':inline-'+inline});}catch(e){out.syntaxErrors.push({file:rel(entry)+':inline-'+inline,error:e.message});}
  }
  for(const m of html.matchAll(/<(?:script|link|img|audio|video|source)\b[^>]*\b(?:src|href)=["']([^"']+)["']/gi)) {
    const ref=m[1];
    if(/^(?:https?:)?\/\//.test(ref)){out.externalResources.push({file:rel(entry),reference:ref});continue;}
    if(/^(?:data:|blob:|#)/.test(ref)) continue;
    const clean=decodeURIComponent(ref.split(/[?#]/)[0]);
    if(!clean)continue;
    out.localReferencesChecked++;
    if(!fs.existsSync(path.resolve(dir,clean)))out.missingResources.push({file:rel(entry),reference:ref});
  }
}
const results=JSON.parse(fs.readFileSync(resultsFile,'utf8'));
results.staticChecks=out;
results.nodeTestSubtests=results.tapSummary.tests-results.assertScriptFiles;
results.limitations.push('Static resource checks cover literal HTML resource attributes and syntax; they do not simulate generated URLs or browser behavior.');
fs.writeFileSync(resultsFile,JSON.stringify(results,null,2));
console.log(JSON.stringify(out,null,2));
