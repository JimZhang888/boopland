// Developer QA only. Run with Playwright and local Chrome.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..'),slug='games/goddess-wardrobe/index.html';
const shots=process.env.GODDESS_SHOTS;
const mime={js:'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname==='/favicon.ico')return res.writeHead(204).end();
  const file=path.resolve(root,pathname.slice(6));
  if(!pathname.startsWith('/site/')||!file.startsWith(root+path.sep))return res.writeHead(404).end();
  fs.readFile(file,(err,data)=>{
    if(err)return res.writeHead(404).end();
    res.setHeader('Content-Type',mime[path.extname(file).slice(1)]||'application/octet-stream');res.end(data);
  });
});
async function check(browser){
  const errors=[];
  const ctx=await browser.newContext({locale:'zh-CN',hasTouch:true,reducedMotion:'reduce'});
  ctx.on('page',p=>{
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,165))});
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  });
  const p=await ctx.newPage(),home='http://127.0.0.1:'+server.address().port+'/site/';
  p.setDefaultTimeout(7000);
  const snap=async name=>{if(shots){await p.waitForTimeout(200);await p.screenshot({path:path.join(shots,name+'.png')});}};
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-goddess-wardrobe-v1')).state);
  const ready=()=>p.waitForFunction(()=>document.querySelector('#model')?.width>300);
  await p.goto(pathToFileURL(path.join(root,slug)).href);
  await ready();
  await p.tap('[data-item="2"]');assert.equal((await state()).dress,2);
  await p.click('[data-action=photo]');await p.waitForSelector('a[download]');
  await p.keyboard.press('Escape');
  await p.click('header a');await p.waitForURL(/games.html/);
  await p.goto(home+slug);await ready();
  for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
    await p.setViewportSize({width,height});
    const ok=await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1&&
      Array.from(document.querySelectorAll('header button, header a, #model, #rack, #zoom,.tools button')).every(el=>{
        const r=el.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&r.width>25&&r.height>25;
      }));
    assert(ok,width+'×'+height);
    await snap('view'+width);
    await p.tap('[data-group=salon]');await p.tap('[data-item="1"]');await p.tap('[data-action=undo]');await p.tap('[data-group=fashion]');
  }
  await p.setViewportSize({width:1366,height:840});
  const total=await p.evaluate(async()=>{
    let n=0;
    for(const [g,slots] of Object.entries(Studio.groups)){
      document.querySelector('[data-group='+g+']').click();
      for(const k of slots){
        document.querySelector('[data-slot='+k+']').click();
        await Promise.all([...document.querySelectorAll('#items img')].map(async im=>{
          // Scene cards are populated asynchronously, including on file://.
          if(im.hasAttribute('data-scene')){
            const src=await Studio.sceneSource(Number(im.dataset.scene));
            if(im.src!==src)throw Error('Missing scene preview '+im.dataset.scene);
          }
          await im.decode();
        }));
        for(const btn of document.querySelectorAll('[data-item]')){
          btn.click();
          if(btn.getAttribute('aria-pressed')!=='true'&& !Studio.optional.includes(k))throw Error(k+btn.dataset.item);
          if(btn.dataset.item!=='-1')n++;
        }
      }
    }
    return n;
  });
  assert.equal(total,196);
  console.log(total+' cards decoded and tried on');
  await p.waitForTimeout(600);
  const report=await p.evaluate(async()=>{
    const D=Studio,holes=[];
    // Take away all shelf resources and render the actual model in the browser.
    const saved=Object.fromEntries(['dressCards','tailoring','separates','beautyCards','card'].map(k=>[k,D[k]]));
    for(const k of Object.keys(saved))Object.defineProperty(D,k,{configurable:true,get(){throw Error('product art access: '+k)}});
    for(let i=0;i<60;i++){
      const s={...D.base,face:i%6,hair:Math.floor(i/6),dye:i%12,eyes:i%6};
      const canvas=await D.figure(s),ctx=canvas.getContext('2d');
      for(const y of [95,115,145,172,183,195])if(ctx.getImageData(640,y*2,1,1).data[3]<245)holes.push([i,y]);
    }
    // Keep the brim out of the eyes. Check the full composite rather than
    // individual atlas rectangles so an incorrect front/back order fails.
    for(let hair=0;hair<D.counts.hair;hair++){
      const eyes=ctx=>ctx.getImageData(588,226,104,22).data;
      const s={...D.looks[2],hair,fringe:hair%5};
      const ref=eyes((await D.figure({...s,hat:-1})).getContext('2d'));
      for(const hat of [4,5]){
        const ctx=(await D.figure({...s,hat})).getContext('2d');
        const margin=ctx.getImageData(360,0,560,9).data;
        if(margin.some((v,i)=>i%4===3&&v>96))holes.push(['hat cropped',hat,hair]);
        if(eyes(ctx).some((v,i)=>Math.abs(v-ref[i])>8))holes.push(['eye occlusion',hat,hair]);
      }
    }
    // Scan the actual garment intersection without body pixels or long hair masking any holes.
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=1000;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.translate(320,0);
    for(let top=-1;top<8;top++)for(let j=0;j<12;j++)for(let coat=-1;coat<4;coat++){
      const choice=top===-1?D.select(D.base,'dress',j):D.select(D.select(D.base,'top',top),j<8?'skirt':'pants',j%8);
      const s=D.select(choice,'coat',coat);ctx.clearRect(-320,0,640,1000);
      for(const k of D.couture(s).keys)D.person.draw(ctx,await D.person.piece(k,s));
      const pixels=ctx.getImageData(290,319,60,30).data;
      let count=0;
      for(let a=3;a<pixels.length;a+=4)if(pixels[a]<180)count++;
      if(count>3)holes.push([top,j,coat,count]);
    }
    for(const [k,value] of Object.entries(saved))Object.defineProperty(D,k,{configurable:true,writable:true,value});
    return holes;
  });
  assert.deepEqual(report,[]);console.log('60 face × hair, 20 hat × hair and 540 garment waist scans OK');
  await p.click('[data-action=reset]');await p.click('[data-group=fashion]');
  await p.click('[data-slot=top]');await p.click('[data-item="4"]');
  await p.click('[data-slot=pants]');await p.click('[data-item="0"]');
  await p.click('[data-slot=coat]');await p.click('[data-item="3"]');
  await snap('layers');assert.equal((await state()).pants,0);
  await p.click('[data-action=save]');await p.click('[data-action=shuffle]');await p.click('[data-action=album]');
  await p.waitForSelector('.gallery img[src]');await snap('album');await p.click('[data-wear="0"]');
  assert.equal((await state()).coat,3);
  await p.reload();await ready();assert.equal((await state()).top,4);
  await p.click('[data-action=reset]');await p.click('nav [data-action=task]');await snap('task');await p.click('[data-task="0"]');
  await p.click('[data-group=extras]');await p.click('[data-slot=flowers]');await p.click('[data-item="2"]');
  assert.match(await p.innerText('#mission'),/3\/3/);
  await p.click('[data-action=photo]');await p.waitForSelector('a[download]');
  await snap('photo');
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')]);
  const png=fs.readFileSync(await download.path());assert.equal(png.readUInt32BE(16),1600);assert.equal(png.readUInt32BE(20),2000);
  if(shots)fs.writeFileSync(path.join(shots,'photo-export.png'),png);
  await p.keyboard.press('Escape');
  const other=await ctx.newPage();await other.goto(home+slug);
  await other.evaluate(()=>BooplandI18n.setLanguage('ja'));
  await p.waitForFunction(()=>document.documentElement.lang==='ja');
  assert.equal((await state()).flowers,2);await other.close();
  const card='a.game-card[href*="goddess-wardrobe"]';
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
    await p.goto(home+'games.html?lang='+lang);
    const name=await p.evaluate(l=>{const game=GAME_LIST.find(g=>g.path.includes('goddess-wardrobe'));return(game.locales[l]||game).title},lang);
    await p.fill('#search',name);await p.waitForSelector(card);
    await p.click(card);
    const frame=p.frameLocator('.game-player iframe:not([aria-hidden])');
    await frame.locator('#model').waitFor();
    assert(await frame.locator('#model').evaluate(c=>c.width>300));
    assert.equal(await frame.locator('title').textContent(),name);
    await p.setViewportSize({width:320,height:568});
    await frame.locator('[data-group=beauty]').click();await frame.locator('[data-slot=detail]').click();
    assert(await frame.locator('html').evaluate(el=>el.scrollHeight<=innerHeight+1&&el.scrollWidth<=innerWidth+1),lang);
    await frame.locator('header a').click();await p.waitForURL('**/games.html?**');assert.equal(new URL(p.url()).searchParams.get('lang'),lang);
  }
  for(const width of [1366,390]){
    await p.setViewportSize({width,height:890});await p.goto(home+'games.html?lang=zh-CN&q='+encodeURIComponent('女神的衣橱'));
    await p.waitForSelector(card);await p.locator(card).scrollIntoViewIfNeeded();await snap('lobby'+width);
  }
  assert.deepEqual(errors,[]);console.log('file + HTTP, 9 viewports, touch, album, challenge, photo, languages + lobby OK');
}
server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{browser=await chromium.launch({channel:'chrome'});await check(browser)}
  finally{await browser?.close();server.close()}
});
