// Development only. One Chrome, one page and a loopback port assigned by the OS.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('D:/boopland/.qa/p4art/node_modules/playwright-core');
const dir='D:/boopland/.qa/upgrade88/raccoon-mischief';
fs.mkdirSync(dir,{recursive:true});process.chdir(dir);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function launch(){
 const base=path.resolve(__dirname,'../..');
 const server=http.createServer((req,res)=>{
  const f=path.resolve(base,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');
  fs.createReadStream(f).pipe(res)
 });
 const browser=await chromium.launch({headless:true,ignoreDefaultArgs:['--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'],executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu','--mute-audio']});
 const page=await browser.newPage();
 const cdp=await page.context().newCDPSession(page);
 const events=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 for(const e of ['Runtime.exceptionThrown','Runtime.consoleAPICalled'])cdp.on(e,params=>events.push({method:e,params}));
 const call=(method,params={})=>cdp.send(method,params);
 await call('Page.enable');await call('Runtime.enable');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const val=expr=>page.evaluate(expr);
 const root='http://127.0.0.1:'+server.address().port;
 return {page,errors,call,val,events,root,wait,
 async nav(url){events.length=0;await page.goto(url);await page.evaluate(()=>document.fonts.ready.then(()=>true));await wait(140)},
 async size(w,h,touch=false){
  await page.setViewportSize({width:w,height:h});
  await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:touch});
  await call('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:5});await wait(90)
 },
 async click(x,y){await page.mouse.click(x,y);await wait(65)},
 async tap(x,y){
  await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(70)
 },
 async clickEl(sel){await page.locator(sel).first().click({timeout:5000});await wait(65)},
 async shot(name){return page.screenshot({path:path.join(dir,name+'.png')})},
 async worldClick(x,y){
  const pos=await val(`(()=>{const r=document.querySelector('canvas').getBoundingClientRect(),c=raccoonScreen();return {x:r.x+(${x}-c.x)*c.scale,y:r.y+(${y}-c.y)*c.scale}})()`);
  await this.click(pos.x,pos.y)
 },
 async key(key,type='keyDown'){await call('Input.dispatchKeyEvent',{type,key,code:key===' '?'Space':key.length===1?'Key'+key.toUpperCase():key})},
 async close(){await browser.close();server.closeAllConnections();server.close()}
 };
}
module.exports={launch,wait,dir};
