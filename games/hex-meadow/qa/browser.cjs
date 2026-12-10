/* Local, dependency-free Chromium verification. No runtime game dependencies. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '../../..');
async function start() {
  const server = http.createServer((req,res) => {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) {res.writeHead(403).end();return;}
    fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end();return;}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');res.end(data);});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const profile = path.join(root,'.artifacts','hex-meadow-chrome');
  fs.mkdirSync(profile,{recursive:true});
  const chrome = spawn(process.env.HEX_MEADOW_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  let stderr='';
  const endpoint=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{server.close();chrome.kill();reject(new Error('Chrome startup timeout: '+stderr));},20000);chrome.stderr.on('data',data=>{stderr+=data;const m=stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(timeout);resolve(m[1]);}});chrome.on('error',error=>{clearTimeout(timeout);server.close();reject(error);});});
  const base=endpoint.replace(/^ws:/,'http:').replace(/\/devtools\/browser\/.+$/,'');
  const targets=await (await fetch(base+'/json/list')).json();
  const ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
  let sequence=0;const pending=new Map(),errors=[];
  ws.addEventListener('message',e=>{const msg=JSON.parse(e.data);if(msg.id){const entry=pending.get(msg.id);if(entry){pending.delete(msg.id);msg.error?entry.reject(msg.error):entry.resolve(msg.result);}}if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails);});
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  await call('Page.enable');await call('Runtime.enable');
  const evaluate=async(expression)=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  const navigate=async(url)=>{await call('Page.navigate',{url});for(let i=0;i<100;i++){if(await evaluate('document.readyState === "complete" && !!document.querySelector("#tiles g")'))break;await new Promise(r=>setTimeout(r,30));}};
  const size=(width,height,mobile=false)=>call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
  const screenshot=async(name)=>{const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,name),Buffer.from(shot.data,'base64'));};
  const close=async()=>{await call('Browser.close').catch(()=>{});ws.close();server.close();};
  return {call,evaluate,navigate,size,screenshot,close,errors,url:`http://127.0.0.1:${server.address().port}/games/hex-meadow/index.html?lang=zh-CN`};
}
module.exports={start};
if(require.main===module)(async()=>{const b=await start();try{await b.size(1440,900);await b.navigate(b.url);await b.screenshot('before-desktop.png');console.log(JSON.stringify(await b.evaluate('({title:document.title,tiles:document.querySelectorAll("#tiles > g").length})')));}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
