const {start}=require('./browser.cjs');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await start(), report={viewports:[],languages:[],checks:[],errors:b.errors};
  const check=(name,condition)=>{assert.ok(condition,name);report.checks.push(name);};
  const click=id=>b.evaluate(`document.getElementById(${JSON.stringify(id)}).click()`);
  const snapshot=()=>b.evaluate(`JSON.parse(localStorage.getItem('boopland-hex-meadow-v1')).game`);
  try{
    await b.size(1440,900);await b.navigate(b.url);
    await b.evaluate(`localStorage.removeItem('boopland-hex-meadow-v1')`);await b.navigate(b.url);await delay(100);
    await b.screenshot('desktop-start.png');
    const riverVisible = () => b.evaluate(`getComputedStyle(document.querySelector('#tiles .river-detail')).display !== 'none'`);
    for (let i=0;i<6;i++) await click('zoom-out');
    check('small tiles hide river decorations but keep water visible', !(await riverVisible()) &&
      await b.evaluate(`document.querySelector('#tiles .river-water').getBoundingClientRect().width > 0`));
    await click('fit');
    check('normal zoom restores river decorations', await riverVisible());
    const initial=await snapshot();
    await click('hint');check('hint previews without consuming a turn',JSON.stringify(await snapshot())===JSON.stringify(initial));
    check('hint enables confirmation',await b.evaluate(`!document.getElementById('place').disabled`));
    await b.screenshot('desktop-preview.png');
    await click('place');check('confirmed placement records an action',(await snapshot()).actions.length===1);
    await click('undo');check('undo restores original save',JSON.stringify(await snapshot())===JSON.stringify(initial));
    await click('swap');check('swap consumes exactly one action',(await snapshot()).actions[0].kind==='swap');await click('undo');
    for(let i=0;i<22;i++){await click('hint');await click('place');}
    await delay(100);await click('fit');
    check('chapter advances through actual play',await b.evaluate(`document.getElementById('chapter-title').textContent==='阡陌相连'`));
    const grown=await snapshot();check('22 confirmed moves persisted',grown.actions.length===22);
    const score=await b.evaluate(`document.getElementById('score').textContent`);
    await b.navigate(b.url);check('refresh restores score',score===await b.evaluate(`document.getElementById('score').textContent`));
    check('refresh restores board',await b.evaluate(`document.querySelectorAll('#tiles > g').length===29`));
    await b.screenshot('desktop-grown.png');
    // Real pointer selection through SVG hit testing, then keyboard rotation and placement.
    const target=await b.evaluate(`(()=>{const board=document.getElementById('board');for(const g of document.querySelectorAll('#slots > g:not(.slot-blocked)')){const p=board.createSVGPoint();const xy=p.matrixTransform(g.getScreenCTM());const hit=document.elementFromPoint(xy.x,xy.y);if(hit?.closest('[data-cell]')===g)return{x:xy.x,y:xy.y};}return null;})()`);
    check('visible legal slot exists',target);
    await b.call('Input.dispatchMouseEvent',{type:'mousePressed',...target,button:'left',clickCount:1});await b.call('Input.dispatchMouseEvent',{type:'mouseReleased',...target,button:'left',clickCount:1});
    check('mouse selection enables place',await b.evaluate(`!document.getElementById('place').disabled`));
    await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'e',code:'KeyE'});await b.call('Input.dispatchKeyEvent',{type:'keyUp',key:'e',code:'KeyE'});
    check('keyboard rotates tile',await b.evaluate(`document.getElementById('rotation-label').textContent.includes('2')`));
    await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'h',code:'KeyH'});await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter'});
    check('keyboard hint and Enter place',(await snapshot()).actions.length===23);
    await click('help');check('help opens and contains new guidance',await b.evaluate(`document.querySelector('#dialog').open && document.querySelectorAll('#dialog-content li').length===5`));await click('close-dialog');
    const beforeDialog=await snapshot();await click('restart');check('new-game dialog preserves current save',JSON.stringify(await snapshot())===JSON.stringify(beforeDialog));await click('close-dialog');
    const measurements=()=>b.evaluate(`(()=>{const ids=['place','hint','rotate-left','rotate-right','undo','swap','restart','help','postcard','board'];const rects=ids.map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return{id,x:r.x,y:r.y,w:r.width,h:r.height,visible:r.width>0&&r.height>0&&r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1};});return{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,rects};})()`);
    for(const [w,h] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
      await b.size(w,h,w<721);await delay(90);const m=await measurements();report.viewports.push(m);
      if(w===390)await b.screenshot('phone-grown.png');if(w===320)await b.screenshot('small-phone.png');if(w===568)await b.screenshot('short-landscape.png');
    }
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
      await b.size(320,568,true);await b.navigate(b.url.replace('zh-CN',lang));await delay(70);report.languages.push({lang,...await measurements()});
      if(lang==='de'){await b.screenshot('small-phone-de.png');await b.size(568,320,true);await delay(70);report.languages.push({lang:'de-landscape',...await measurements()});await b.screenshot('short-landscape-de.png');}
    }
    await b.size(390,844,true);await b.navigate(b.url);await click('fit');await b.call('Emulation.setTouchEmulationEnabled',{enabled:true});
    const touch=await b.evaluate(`(()=>{const g=document.querySelector('#slots > g:not(.slot-blocked)');const p=document.getElementById('board').createSVGPoint().matrixTransform(g.getScreenCTM());return{x:p.x,y:p.y};})()`);
    await b.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...touch,id:1}]});await b.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    check('touch selection shows preview',await b.evaluate(`!document.getElementById('preview-card').hidden`));
    await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    check('reduced motion stops stream animation',await b.evaluate(`getComputedStyle(document.querySelector('.water-glint')).animationName==='none'`));
    await b.call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:path.join(__dirname,'downloads')});
    await click('postcard');await delay(250);
    check('landscape postcard downloads',fs.readdirSync(path.join(__dirname,'downloads')).some(f=>f.endsWith('.svg')));
    const downloaded=fs.readdirSync(path.join(__dirname,'downloads')).find(f=>f.endsWith('.svg'));
    check('download is valid standalone SVG',await b.evaluate(`!new DOMParser().parseFromString(${JSON.stringify(fs.readFileSync(path.join(__dirname,'downloads',downloaded),'utf8'))},'image/svg+xml').querySelector('parsererror')`));
    const savedBeforeDrag=await snapshot(),transformBeforeDrag=await b.evaluate(`document.getElementById('world').getAttribute('transform')`);
    await b.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:190,y:350,id:1}]});await b.call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:235,y:380,id:1}]});await b.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    check('touch drag moves map without placing',transformBeforeDrag!==await b.evaluate(`document.getElementById('world').getAttribute('transform')`)&&JSON.stringify(savedBeforeDrag)===JSON.stringify(await snapshot()));
    const beforePinch=await b.evaluate(`document.getElementById('world').getAttribute('transform')`);
    await b.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:350,id:1},{x:230,y:350,id:2}]});await b.call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:110,y:350,id:1},{x:270,y:350,id:2}]});await b.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    check('two-finger pinch zooms without placing',beforePinch!==await b.evaluate(`document.getElementById('world').getAttribute('transform')`)&&JSON.stringify(savedBeforeDrag)===JSON.stringify(await snapshot()));
    const endFixture=await b.evaluate(`(()=>{const E=HexMeadow,s=E.create(909);for(let turn=0;turn<90;turn++){let move=null;for(const c of E.frontier(s)){for(let rotation=0;rotation<6;rotation++){const p=E.preview(s,c.q,c.r,rotation);if(p.valid&&!p.finished.length&&!p.perfect){move={kind:'place',...c,rotation};break;}}if(move)break;}if(!move)throw Error('Missing fixture move');if(s.remaining===1)return{game:E.serialize(s),move};E.apply(s,move);}throw Error('Fixture did not reach end');})()`);
    const endSetup=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('boopland-hex-meadow-v1',${JSON.stringify(JSON.stringify({game:endFixture.game,rotation:endFixture.move.rotation}))})`});
    await b.size(1280,720);await b.navigate(b.url);await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:endSetup.identifier});await click('fit');
    const endPoint=await b.evaluate(`(()=>{const g=document.querySelector('#slots [data-cell="${endFixture.move.q},${endFixture.move.r}"]');const p=document.getElementById('board').createSVGPoint().matrixTransform(g.getScreenCTM());return{x:p.x,y:p.y};})()`);
    await b.call('Input.dispatchMouseEvent',{type:'mousePressed',...endPoint,button:'left',clickCount:1});await b.call('Input.dispatchMouseEvent',{type:'mouseReleased',...endPoint,button:'left',clickCount:1});await click('place');await delay(650);
    check('last tile opens end dialog',await b.evaluate(`document.getElementById('dialog').open&&document.getElementById('remaining').textContent==='0'`));
    await b.screenshot('desktop-end.png');
    await b.evaluate(`document.querySelectorAll('.dialog-actions button')[1].click()`);check('undo from end reopens play',await b.evaluate(`!document.getElementById('dialog').open&&document.getElementById('remaining').textContent==='1'`));
    await b.size(390,844,true);
    await click('restart');await b.evaluate(`document.querySelectorAll('.dialog-actions button')[1].click()`);
    check('free mode starts with unlimited supply',await b.evaluate(`document.getElementById('remaining').textContent==='∞'`));
    for(let i=0;i<8;i++){await click('hint');await click('place');}
    check('free mode retains unlimited supply after rewards',await b.evaluate(`document.getElementById('remaining').textContent==='∞'`));
    await click('fit');await b.screenshot('phone-free.png');
    const corrupt=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('boopland-hex-meadow-v1','not-json')`});
    await b.navigate(b.url);await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:corrupt.identifier});
    check('corrupt save recovers to a playable new garden',await b.evaluate(`document.querySelectorAll('#tiles > g').length===7`));await click('hint');await click('place');
    const storageFailure=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`Storage.prototype.setItem=function(){throw new DOMException('Blocked','SecurityError')}`});
    await b.navigate(b.url);await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:storageFailure.identifier});
    await click('hint');await click('place');check('storage unavailable remains playable and reports failure',await b.evaluate(`document.getElementById('save-status').textContent.includes('未能')||document.getElementById('save-status').textContent.includes('未保存')`));
    await b.navigate(b.url);
    await b.size(800,500);
    check('lobby cover decodes at full size',await b.evaluate(`(async()=>{
      const img=new Image();
      img.src='./cover-lobby.webp';
      await img.decode();
      img.style='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;z-index:999';
      document.body.append(img);
      return img.naturalWidth>0 && img.naturalHeight===img.naturalWidth;
    })()`));
    await delay(100);await b.screenshot('cover-preview.png');await b.navigate(b.url);
    check('return link retains selected language',await b.evaluate(`document.querySelector('.back').href.includes('games.html?lang=zh-CN')`));
    const localURL='file:///'+path.join(__dirname,'../index.html').replace(/\\/g,'/');
    await b.navigate(localURL+'?lang=zh-CN');await click('hint');await click('place');check('file protocol supports direct play',await b.evaluate(`document.querySelectorAll('#tiles > g').length>=8`));
    check('no script exceptions',!b.errors.length);
    for(const m of [...report.viewports,...report.languages]){
      check(`no page scrolling ${m.lang||'zh-CN'} ${m.width}x${m.height}`,m.scrollWidth<=m.width+1&&m.scrollHeight<=m.height+1);
      check(`controls visible ${m.lang||'zh-CN'} ${m.width}x${m.height}`,m.rects.every(r=>r.visible));
    }
    console.log(JSON.stringify({checks:report.checks.length,viewports:report.viewports.length,languages:report.languages.length,errors:b.errors},null,2));
  } finally {fs.writeFileSync(path.join(__dirname,'browser-results.json'),JSON.stringify(report,null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
