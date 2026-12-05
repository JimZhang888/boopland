'use strict';
// Optional browser QA. Node >=22 + an installed Chrome/Edge; no npm dependency.
// Only launches and closes its own hidden browser and writes inside this folder.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const E=require('./engine.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const typography=process.argv.includes('--typography');
const output=path.join(__dirname,'verification',typography?'typography':'paper-style');
const chromePath=process.env.CLOCKWORK_BROWSER||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p=>fs.existsSync(p));
if(!chromePath)throw new Error('Set CLOCKWORK_BROWSER to a Chromium browser executable.');
class CDP {
  constructor(child){
    this.child=child;this.id=0;this.pending=new Map();this.events=[];this.session=null;let buffer='';
    child.stdio[4].on('data',chunk=>{
      buffer+=chunk;let split;
      while((split=buffer.indexOf('\0'))>=0){
        const line=buffer.slice(0,split);buffer=buffer.slice(split+1);if(!line)continue;
        const item=JSON.parse(line);
        if(item.id){const task=this.pending.get(item.id);if(task){clearTimeout(task.timer);this.pending.delete(item.id);item.error?task.reject(new Error(item.error.message)):task.resolve(item.result);}}
        else this.events.push(item);
      }
    });
  }
  call(method,params={}){
    const id=++this.id,message={id,method,params};
    if(this.session&&!/^(Target|Browser)\./.test(method))message.sessionId=this.session;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);
      this.pending.set(id,{resolve,reject,timer});this.child.stdio[3].write(JSON.stringify(message)+'\0');
    });
  }
  async val(fn,...args){
    const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(a=>JSON.stringify(a)).join(',')+')';
    const result=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result.value;
  }
  async nav(url){
    const marker=this.events.length;const result=await this.call('Page.navigate',{url});assert.ok(!result.errorText,result.errorText);
    for(let i=0;i<200;i++){if(this.events.slice(marker).some(e=>e.method==='Page.loadEventFired'))break;await sleep(20);}
    await this.val('document.fonts.ready.then(()=>true)');await sleep(60);
  }
  async size(width,height){
    await this.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000||height<500});
    await this.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await sleep(65);
  }
  async point(selector){return this.val(s=>{const e=document.querySelector(s);if(!e)throw new Error('Missing element: '+s);e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},selector);}
  async click(selector,button='left'){
    const [x,y]=await this.point(selector);
    await this.call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button,clickCount:1});
    await this.call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button,clickCount:1});await sleep(12);
  }
  async tap(selector){const [x,y]=await this.point(selector);await this.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await this.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(25);}
  async key(key,code,modifiers=0){const virtual={Enter:13,Escape:27,Tab:9}[key]||0;await this.call('Input.dispatchKeyEvent',{type:'keyDown',key,code,modifiers,windowsVirtualKeyCode:virtual,nativeVirtualKeyCode:virtual,...(key==='Enter'?{text:'\r',unmodifiedText:'\r'}:{})});await this.call('Input.dispatchKeyEvent',{type:'keyUp',key,code,modifiers,windowsVirtualKeyCode:virtual,nativeVirtualKeyCode:virtual});await sleep(30);}
  errors(){return this.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled).map(e=>e.params.exceptionDetails?.exception?.description||e.params.exceptionDetails?.text||e.params.errorText||JSON.stringify(e.params));}
}
async function paperMain(){
  fs.mkdirSync(output,{recursive:true});
  const profile=fs.mkdtempSync(path.join(__dirname,'.paper-profile-'));
  const child=spawn(chromePath,['--headless=new','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
  const c=new CDP(child),result={scenes:[],layouts:[],errors:[]};
  const url=pathToFileURL(path.join(__dirname,'index.html')).href,storage='boopland-clockwork-town-v1';
  try{
    const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
    for(const name of ['Page','Runtime','Network',...(typography?['DOM','CSS']:[])])await c.call(name+'.enable');
    await c.size(1440,900);await c.nav(url+'?lang=zh-CN');
    const finished=JSON.parse(fs.readFileSync(path.join(__dirname,'verification/checkpoints.json'),'utf8')).finishedSave;
    const s=E.fresh(),first={yard:E.serialize(s)};
    for(const action of JSON.parse(finished).actions){E.apply(s,action);first[s.room] ||= E.serialize(s);}
    const shot=async(name)=>{await sleep(140);const data=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(data.data,'base64'));};
    const layout=async(label)=>{
      const data=await c.val(()=>({pageOverflow:document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1,
        w:innerWidth,h:innerHeight,pieces:document.querySelectorAll('#scene .paper-cut').length,
        overflow:[...document.querySelectorAll('#hotspots button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight;}).map(e=>e.dataset.object),
        loaded:[...document.images].every(i=>i.complete),paperImage:document.querySelector('#scene pattern image')?.getAttribute('href')
      }));
      result.layouts.push({label,...data});assert.equal(data.pageOverflow,false,label);assert.deepEqual(data.overflow,[],label);assert.ok(data.pieces>15,label);
    };
    const frames=[];
    // Compare the rendered master in its neutral pose. Room light must not recolor it.
    result.robotMasters=await c.val(()=>ClockworkTown.rooms.map(room=>{
      const state={...ClockworkTown.fresh(),room},svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.innerHTML=ClockworkArt.scene(state,395);
      const hero=svg.querySelector('.scene-robot');
      return {room,markup:hero.innerHTML.replaceAll('yard-','shared-').replaceAll('chapter-','shared-')};
    }));
    assert.ok(result.robotMasters.every(r=>r.markup===result.robotMasters[0].markup),'all six rooms must use the identical robot, including materials and scale');
    result.robotMasters=result.robotMasters.map(({room,markup})=>({room,identical:true,body:'#c6ac68',scarf:'#679b9c',face:'#fff3d6',scale:1.12}));
    const fonts=async(selector)=>{
      const root=(await c.call('DOM.getDocument')).root.nodeId;
      const {nodeId}=await c.call('DOM.querySelector',{nodeId:root,selector});
      const details=(await c.call('CSS.getPlatformFontsForNode',{nodeId})).fonts;
      const computed=await c.val(s=>{const e=document.querySelector(s),c=getComputedStyle(e);return {text:e.textContent,size:c.fontSize,family:c.fontFamily};},selector);
      return {selector,...computed,fonts:details};
    };
    for(const room of E.rooms.slice(0,6)){
      await c.val((key,value)=>localStorage.setItem(key,value),storage,first[room]);await c.nav(url+'?lang=zh-CN');await layout(room+'-first');await shot(room+'-desktop');
      if(typography){
        const title=await fonts('#room-title');
        assert.ok(title.fonts.length&&title.fonts.every(f=>f.isCustomFont),room+' heading must render entirely in Huiwen');
        (result.headingFonts ||= []).push(title);
      }
      if(room==='yard'){
        for(const [w,h,label] of [[320,568,'small-phone'],[390,844,'phone'],[568,320,'landscape'],[768,1024,'tablet'],[1440,900,'laptop'],[1920,1080,'large-desktop']]){
          await c.size(w,h);await layout('yard-first-'+label);await shot('yard-first-'+label);
        }
        if(typography){
          result.textFonts=[];
          for(const selector of ['.topbar h1>span','.note-title','#objective','#status','#posture-label'])result.textFonts.push(await fonts(selector));
          assert.ok(result.textFonts.slice(0,2).every(t=>t.fonts.length&&t.fonts.every(f=>f.isCustomFont)),'display headings use Huiwen');
          assert.ok(result.textFonts.slice(2).every(t=>t.fonts.length&&t.fonts.every(f=>!f.isCustomFont)),'body and controls use system fonts');
          await c.tap('#notebook');await shot('notebook-desktop');await c.tap('#close-dialog');
          await c.size(390,844);await c.tap('#help');await shot('help-phone');await c.tap('#close-dialog');
        }
        // The opening scene must remain readable AND completable with real touch input.
        await c.size(320,568);
        for(const id of ['magnet','cord'])await c.tap('[data-object="'+id+'"]');
        for(const id of ['magnet','cord'])await c.tap('[data-item="'+id+'"]');
        await c.tap('[data-object="drain"]');await c.tap('[data-dialog-action="fitGear"]');
        assert.equal(await c.val(()=>document.querySelector('#dialog').dataset.mode),'lock');
        await shot('yard-lock-phone');
        for(const [i,count] of [2,4,1].entries())for(let n=0;n<count;n++)await c.tap('[data-puzzle="dial"][data-index="'+i+'"]');
        assert.equal(E.restore(await c.val(key=>localStorage.getItem(key),storage)).flags.gate,true);
        await c.nav(url+'?lang=zh-CN');await c.size(390,844);await layout('yard-unlocked-phone');await shot('yard-unlocked-phone');
        await c.tap('[data-object="gate"]');
        assert.equal(E.restore(await c.val(key=>localStorage.getItem(key),storage)).room,'workshop');
        result.firstChapterTouch='320x568: collect and combine both tools, fish the gear, fit it, unlock 2/4/1; reload keeps gate open; touch enters workshop';
        await c.size(1440,900);
      }
      const end=E.restore(finished);E.apply(end,{type:'go',room});await c.val((key,value)=>localStorage.setItem(key,value),storage,E.serialize(end));await c.nav(url+'?lang=zh-CN');await shot(room+'-restored');
      frames.push({room,first:first[room]});
      await c.size(390,844);await layout(room+'-phone');await shot(room+'-phone');
      await c.size(568,320);await layout(room+'-landscape');await shot(room+'-landscape');
      await c.size(1440,900);result.scenes.push(room);
    }
    if(typography){result.errors=c.errors();assert.deepEqual(result.errors,[]);console.log(JSON.stringify(result,null,2));return;}
    // Render exports in a script-free document so the game's ResizeObserver
    // never receives a synthetic removal of its live stage.
    const art=await c.val(frames=>({
      cover:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620" style="display:block;width:100%;height:100%">'+ClockworkArt.scene(ClockworkTown.fresh(),395)+'</svg>',
      gallery:frames.map(({room,first},i)=>'<figure><svg viewBox="40 78 920 505">'+ClockworkArt.scene(ClockworkTown.restore(first))+'</svg><figcaption>0'+(i+1)+' · '+BooplandI18n.t('clockwork.'+room)+'</figcaption></figure>').join('')
    }),frames);
    const preview=path.join(profile,'preview.html');
    const exportPage=async(body,css)=>{
      fs.writeFileSync(preview,'<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+url+'"><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%}'+css+'</style></head><body>'+body+'</body></html>');
      await c.nav(pathToFileURL(preview).href);
    };
    await c.size(1000,620);await exportPage(art.cover,'');
    await sleep(180);const capture=await c.call('Page.captureScreenshot',{format:'png'}),buffer=Buffer.from(capture.data,'base64');
    fs.writeFileSync(path.join(__dirname,'assets/cover-paper.png'),buffer);
    fs.writeFileSync(path.join(__dirname,'cover.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620"><title>Clockwork Town — embossed paper diorama</title><image width="1000" height="620" href="data:image/png;base64,'+capture.data+'"/></svg>\n');
    await exportPage('<img src="./cover.svg" alt="Clockwork Town" style="display:block;width:100%;height:100%">','');
    result.coverImageLoaded=await c.val(()=>document.images[0].complete&&document.images[0].naturalWidth>0);
    assert.equal(result.coverImageLoaded,true,'self-contained cover loads through an image element');
    // A code-rendered contact sheet of all six scenes, for visual review.
    await c.size(1600,1320);await exportPage('<main class="paper-gallery"><h1>发条小镇<span>层叠压纹纸雕 · 六章旅程</span></h1><div class="paper-gallery-grid">'+art.gallery+'</div></main>',
      '@font-face{font-family:GalleryHuiwen;src:url(./assets/huiwen-clockwork-titles.woff2)}body{background:#f3e8d0 url(./assets/pressed-leaf-paper.png);background-size:400px;background-blend-mode:soft-light}.paper-gallery{padding:30px 40px}.paper-gallery h1{display:flex;align-items:center;justify-content:space-between;font:28px/1.4 GalleryHuiwen,serif;margin:0 0 22px;color:#40543a}.paper-gallery h1 span{font:16px/1.5 system-ui,sans-serif;letter-spacing:2px}.paper-gallery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 28px}.paper-gallery figure{margin:0}.paper-gallery svg{display:block;width:100%;height:340px}.paper-gallery figcaption{text-align:center;font:20px/1.5 GalleryHuiwen,serif;margin-top:8px;color:#536649}');
    assert.equal(await c.val(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false,'contact sheet fits its export canvas');await shot('six-chapters');
    result.coverBytes=buffer.length;result.errors=c.errors();assert.deepEqual(result.errors,[]);
    console.log(JSON.stringify(result,null,2));
  }finally{
    fs.writeFileSync(path.join(output,'visual-results.json'),JSON.stringify(result,null,2));
    try{await c.call('Browser.close');}catch{}if(child.exitCode===null)await Promise.race([new Promise(resolve=>child.once('exit',resolve)),sleep(3000)]);if(child.exitCode===null)child.kill();
    if(path.dirname(path.resolve(profile))===path.resolve(__dirname)&&path.basename(profile).startsWith('.paper-profile-'))fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:200});
  }
}
paperMain().catch(error=>{console.error(error);process.exitCode=1;});
