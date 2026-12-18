'use strict';
// Developer check, optional Node dependency playwright-core with installed Chrome.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{join}=require('node:path');
const game=pathToFileURL(join(__dirname,'index.html')).href;
const screens=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const languages=['zh-CN','en','fr','de','pt-BR','es','ja','ko'];
const err=[],start=Date.now();
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
 p.setDefaultTimeout(7000);
 p.on('pageerror',e=>err.push(e.message));
 const shot=async s=>{if(process.argv.includes('--shots'))await p.screenshot({path:join(__dirname,'check-'+s+'.png')});};
 console.log(os.release(),b.version());
 await p.goto(game+'?lang=zh-CN');await shot('start');
 const tap=async(...items)=>{for(const i of items)await p.tap(i)};
 const click=async(...items)=>{for(const i of items)await p.click(i)};
 await tap('#play','#play','#reset','#step');
 assert.ok((await p.innerText('#status')).includes('1 /'));
 await tap('#speed','#speed','#play');
 await p.waitForFunction(()=>document.querySelector('#status').innerText.includes('虚线没'));
 await tap('[data-c=F]','#play');await p.waitForSelector('[data-act=next]');await shot('win');
 await tap('[data-act=save]','[data-act=next]');
 await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');
 await p.reload();assert.equal(await p.locator('#tape button').count(),3);
 await click('#play','[data-act=next]','#levels','[data-level="80"]','#tip','[data-act=more]','#close');
 const failures=[];
 for(const lang of languages){
   await p.evaluate(k=>BooplandI18n.setLanguage(k),lang);
   assert.match(await p.locator('#home').getAttribute('href'),new RegExp('lang='+lang));
   for(const [width,height] of screens){
    await p.setViewportSize({width,height});
    const bad=await p.evaluate(()=>{
       const dlg=document.querySelector('dialog'),doc=document.documentElement;
       const bounds=[...document.querySelectorAll('main,main button,main a,#board')].filter(e=>{
        const r=e.getBoundingClientRect();return r.x<-.1||r.right>innerWidth+.2||r.y<-.1||r.bottom>innerHeight+.1;
       }).map(e=>e.id||e.dataset.c);
       const res=[doc.scrollHeight-innerHeight,doc.scrollWidth-innerWidth,...bounds];
       for(let k of ['help','levels']){
         document.getElementById(k).click();
         res.push(dlg.scrollWidth-dlg.clientWidth,document.body.innerText.includes('clockwork-painter.'));
         document.querySelector('#close').click();
       }
       return res.filter(Boolean);
    });
    if(bad.length)failures.push([lang,width,height,...bad]);
    if(width===568&&lang==='de'||width===1280&&lang==='zh-CN')await shot(lang+width);
   }
   await p.evaluate(()=>{document.getElementById('clear').click();document.querySelector('[data-c=L]').click();document.querySelector('[data-c=F]').click();});
   assert.ok((await p.innerText('#status')).startsWith('×'));
   await p.evaluate(()=>document.getElementById('clear').click());
 }
 console.log('Layout deviations',failures.length,JSON.stringify(failures.slice(0,5)));
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
 await click('#levels','[data-act=free]','[data-c=F]','[data-c=R]','[data-c=F]','#tip','[data-act=gallery]','[data-card="0"]','[data-act=restore]');
 assert.equal(await p.locator('#tape button').count(),4);
 await click('#gallery','[data-card="0"]','[data-act=confirm]','[data-act=delete]');
 assert.equal(await p.locator('[data-card]').count(),1);await p.click('#close');
 async function solve(k,manual=false) {
   await p.evaluate(k=>{
     const hit=s=>{const e=document.querySelector(s);if(!e)throw Error('No button '+s);e.click();};
     hit('#levels');
     const date=new Date();
     hit(k?'[data-level="'+k+'"]':'[data-act=daily]');
     const ref=k?Painter.levels[k-1]:Painter.daily([date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-'));
     hit('#clear');let i=0;
     for(const c of ref.src){
       if(Number(c)){hit('[data-c=repeat]');hit('[data-times="'+c+'"]');}
       else if(c===']')hit('[data-pos="'+(i+1)+'"]');
       else hit('[data-c="'+c+'"]');
       i++;
     }
     if(!document.getElementById('play').classList.contains('cue'))throw Error('No match '+k+' '+document.getElementById('status').innerText);
     hit('#play');
   },k);
   if(manual)await p.evaluate(()=>{
     for(let i=0;i<=Painter.BUDGET&&!document.querySelector('dialog').open;i++)document.querySelector('#step').click();
   });
   await p.waitForSelector('[data-act=close]');
   if([41,54,80].includes(k))await shot('win'+k);
   await p.evaluate(()=>document.getElementById('close').click());
 }
 for(const k of [11,31,41,54,80,0])await solve(k);
 console.log('Representative flow',Math.round((Date.now()-start)/1000),'seconds',err);
 if(process.argv.includes('--all')){
   for(let i=1;i<=80;i++)await solve(i,!process.argv.includes('--animate'));
   await p.reload(); await p.click('#levels');
   assert.ok((await p.innerText('#head')).includes('80/80'));
   console.log('All',await p.innerText('#head'),Math.round((Date.now()-start)/1000),'seconds',err);
 }
 assert.deepEqual(err,[]);assert.equal(failures.length,0);
 }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
