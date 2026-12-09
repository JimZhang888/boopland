'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {Browser, sleep} = require('./browser.cjs');
const root = path.resolve(__dirname, '../..');
const entries = JSON.parse(fs.readFileSync(path.join(__dirname, 'entries.json'), 'utf8'));
const types = {'.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.png':'image/png'};
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(root + path.sep)) {res.writeHead(403).end(); return;}
  fs.readFile(file, (error, data) => {if(error){res.writeHead(404).end(); return;} res.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream'}).end(data);});
});
const report = {date:'2026-12-10', scope:'Catalogue integration only; not a new full-game quality assessment', navigation:[], languages:[], errors:[]};
const b = new Browser();
function save(){fs.writeFileSync(path.join(__dirname, 'browser-results.json'), JSON.stringify(report, null, 2) + '\n');}
async function search(title){
  await b.val(title => {const input=document.querySelector('#search'); input.value=title; input.dispatchEvent(new Event('input', {bubbles:true}));}, title);
  await b.waitFor(() => document.querySelectorAll('.game-card').length === 1);
  await b.val(async () => {await document.fonts.ready; for(const img of document.querySelectorAll('.game-card img')) await img.decode();});
}
async function card(entry, lang){
  const data = await b.val(() => {const c=document.querySelector('.game-card'), img=c.querySelector('img'); return {href:c.href,title:c.querySelector('.card-title').textContent,cover:!!img&&img.complete&&img.naturalWidth>0,language:BooplandI18n.language,total:GAME_LIST.length,overflow:document.documentElement.scrollWidth>innerWidth+1};});
  assert.equal(data.title, lang==='zh-CN'?entry.title:entry.locales[lang].title);
  assert(data.href.includes(entry.path.slice(1)));
  assert.equal(new URL(data.href).searchParams.get('lang'), lang);
  assert.equal(data.language, lang); assert.equal(data.total,171); assert(data.cover); assert(!data.overflow);
  return data;
}
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  report.browser = await b.init();
  const origins = {file:pathToFileURL(path.join(root, 'games.html')).href, http:'http://127.0.0.1:'+server.address().port+'/games.html'};
  const sizes = [[320,568],[568,320],[768,1024],[1280,720]];
  try {
    for(const [protocol, base] of Object.entries(origins)) {
      const lang=protocol==='file'?'zh-CN':'de';
      for(let i=0;i<entries.length;i++) {
        const entry=entries[i], start=b.events.length, row={protocol,title:entry.title,language:lang,viewport:sizes[i%4]};
        try {
          await b.size(...row.viewport);
          await b.nav(base+'?lang='+lang+'&q=&category=&page=1');
          // Actual text input for the entry/return smoke paths.
          await b.click('#search');
          await b.call('Input.insertText',{text:entry.title});
          await b.waitFor(() => document.querySelectorAll('.game-card').length===1);
          await b.val(async () => {await document.fonts.ready; await document.querySelector('.game-card img').decode();});
          await card(entry,lang);
          if(i===14) await b.shot('lobby-'+protocol);
          await b.click('.game-card');
          await b.waitFor(() => !document.querySelector('#game-grid') && document.readyState==='complete');
          // These games intentionally introduce the rules in a closable first-run dialog.
          const close = {'草药炼金铺':'dialog[open] #close','旧物焕新所':'dialog[open] #close-dialog','荒原复绿':'dialog[open] #close'}[entry.title];
          if(close && await b.val(s=>!!document.querySelector(s),close)) {await b.click(close);row.introductionClosed=true;}
          const back=await b.val(() => {
            const links=[...document.querySelectorAll('a[href*="games.html"]')];
            const a=links.find(e=>{const r=e.getBoundingClientRect(), hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&hit&&(e===hit||e.contains(hit));});
            if(!a)return {links:links.map(e=>({text:e.textContent,href:e.href})),available:false};
            a.dataset.integrationBack='';return {available:true,href:a.href,language:window.BooplandI18n?.language,path:location.pathname};
          });
          assert(back.available, 'No visible, clickable lobby return: '+JSON.stringify(back));
          assert(back.path.endsWith(entry.path.slice(1)));
          assert.equal(back.language,lang); assert.equal(new URL(back.href).searchParams.get('lang'),lang);
          await b.click('[data-integration-back]');
          await b.waitFor(() => !!document.querySelector('#game-grid') && document.querySelectorAll('.game-card').length>0);
          assert.equal(await b.val('BooplandI18n.language'),lang);
          const errors=b.events.slice(start).filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled||e.method==='Network.responseReceived'&&e.params.response.status>=400&&!e.params.response.url.endsWith('/favicon.ico'));
          assert.equal(errors.length,0,JSON.stringify(errors.map(e=>e.params)));
          row.passed=true;
        } catch(error) {row.passed=false;row.error=error.message;report.errors.push(row);await b.shot('failed-'+protocol+'-'+i);}
        report.navigation.push(row); save();
      }
      console.log(JSON.stringify({protocol,passed:report.navigation.filter(r=>r.protocol===protocol&&r.passed).length,total:entries.length}));
    }
    await b.size(320,568);
    await b.nav(origins.http+'?lang=zh-CN&q=&category=&page=1');
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']) {
      await b.val(lang=>BooplandI18n.setLanguage(lang,false),lang);
      for(const entry of entries) {
        const row={language:lang,title:entry.title};
        try {await search(lang==='zh-CN'?entry.title:entry.locales[lang].title);await card(entry,lang);row.passed=true;}
        catch(error){row.passed=false;row.error=error.message;report.errors.push(row);}
        report.languages.push(row);
      }
      save();
    }
    // Inspect the real font selected for a newly registered Chinese title.
    await b.val(()=>BooplandI18n.setLanguage('zh-CN',false));
    await search(entries[14].title);
    await b.call('DOM.enable');await b.call('CSS.enable');
    const doc=await b.call('DOM.getDocument');
    const node=await b.call('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'.card-title'});
    report.titleFonts=(await b.call('CSS.getPlatformFontsForNode',{nodeId:node.nodeId})).fonts;
    assert(report.titleFonts.some(f=>f.isCustomFont&&f.glyphCount>0),'Chinese title custom font did not render');
    await b.shot('lobby-mobile-zh');
    report.passed=report.errors.length===0;
    save();
    console.log(JSON.stringify({navigation:report.navigation.length,languages:report.languages.length,errors:report.errors,titleFonts:report.titleFonts,passed:report.passed}));
    if(!report.passed)process.exitCode=1;
  } finally {await b.close(); await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{report.fatal=error.stack;save();console.error(error);process.exitCode=1;server.close();b.child.kill();});
