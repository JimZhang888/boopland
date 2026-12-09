(function(root){'use strict';
const TOOLS=[{radius:48,rates:[550,65,65]},{radius:35,rates:[120,510,65]},{radius:42,rates:[85,70,520]}];
const LIMITS=[100,105,115,110,115,100,115,105,120];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function initial(id,points){return {id,mode:'free',elapsed:0,started:false,done:false,failed:false,cells:points.map((p,i)=>{const n=((i*73+id*139)%101)/100;return {x:p.x,y:p.y,v:[65+Math.round(n*35),Math.sin(p.x*.027+id)+Math.cos(p.y*.031-id)>.05?65+Math.round(n*35):0,Math.sin(p.x*.019-p.y*.025+id)>.2?55+Math.round(n*35):0]};})};}
function total(s){return s.cells.reduce((sum,c)=>sum+c.v.reduce((a,b)=>a+b,0),0);}
function remaining(s){const a=[0,0,0];s.cells.forEach(c=>c.v.forEach((v,i)=>a[i]+=v));return a;}
function progress(s,base){return s.done?100:clamp(Math.floor((1-total(s)/base)*100),0,99);}
function stroke(s,x,y,tool,dt){if(s.done||s.failed||!TOOLS[tool]||!Number.isFinite(x+y+dt)||dt<=0)return 0;const t=TOOLS[tool];let removed=0;for(const c of s.cells){const d=Math.hypot(c.x-x,c.y-y);if(d>t.radius)continue;const f=.45+.55*(1-d/t.radius);for(let k=0;k<3;k++){const before=c.v[k];let rate=t.rates[k];if(k===1&&c.v[0]>20)rate*=.45;if(k===2&&(c.v[0]>20||c.v[1]>20))rate*=.35;c.v[k]=Math.max(0,before-rate*f*Math.min(dt,.08));if(c.v[k]<4)c.v[k]=0;removed+=before-c.v[k];}}if(removed)s.started=true;return removed;}
function advance(s,dt,base){if(s.done||s.failed)return;if(s.started)s.elapsed+=clamp(dt,0,.1);if(total(s)<=base*.018){s.cells.forEach(c=>c.v=[0,0,0]);s.done=true;return;}if(s.mode==='commission'&&s.elapsed>=LIMITS[s.id]){s.elapsed=LIMITS[s.id];s.failed=true;}}
function restore(raw,fresh){if(!raw||raw.id!==fresh.id||!Array.isArray(raw.values)||raw.values.length!==fresh.cells.length)return fresh;if(!raw.values.every(v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&n>=0&&n<=100)))return fresh;if(!Number.isFinite(raw.elapsed)||raw.elapsed<0||raw.elapsed>864000)return fresh;if(!['free','commission'].includes(raw.mode))return fresh;fresh.cells.forEach((c,i)=>{c.v=raw.values[i].map((v,k)=>Math.min(v,c.v[k]));});fresh.mode=raw.mode;fresh.elapsed=raw.elapsed;fresh.started=raw.started===true;fresh.done=raw.done===true&&total(fresh)===0;fresh.failed=raw.failed===true&&fresh.mode==='commission'&&!fresh.done;if(fresh.mode==='commission'&&!fresh.done&&fresh.elapsed>=LIMITS[fresh.id])fresh.failed=true;return fresh;}
function pack(s){return {id:s.id,mode:s.mode,elapsed:s.elapsed,started:s.started,done:s.done,failed:s.failed,values:s.cells.map(c=>c.v.map(v=>Math.round(v*100)/100))};}
const api={TOOLS,LIMITS,initial,total,remaining,progress,stroke,advance,restore,pack};if(typeof module!=='undefined')module.exports=api;else root.RenewalEngine=api;
})(typeof window==='undefined'?globalThis:window);
