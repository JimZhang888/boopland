/* The pitch runs in fixed 1/60s steps, including slow motion and instant replay. */
(function(root) {
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const point=(x,y)=>({x,y}), lerp=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
  function toward(a,b,n){return lerp(a,b,Math.min(1,n/(dist(a,b)||1)))}
  const field=p=>point(clamp(p.x,28,372),clamp(p.y,112,446));
  const home=54, post=76, range=284;
  // Special star, par in passes, goalkeeper position, line of attackers, defenders
  const boards=[
    ['corner',0,175, [200,264,88,178,318,209], [121,259]],
    ['assist',1,221, [166,395,78,235,299,230], [135,303,184,230]],
    ['curve',1,200, [202,294,62,207,341,237], [200,184,95,247,313,275]],
    ['loft',1,200, [217,397,100,211,302,190], [160,309,263,292,200,161]],
    ['lead',1,183, [176,398,92,313,332,326], [213,257,275,202]],
    ['wall',2,185, [197,357,80,246,338,219], [269,307,148,173]],
    ['corner',1,233, [347,345,241,181,79,234], [291,241,192,237,127,150]],
    ['curve',2,157, [51,410,153,236,332,312], [107,322,191,158,231,289]],
    ['lead',2,185, [87,397,284,368,304,249], [145,316,196,262,264,184]],
    ['loft',2,222, [328,387,97,313,168,188], [249,296,212,358,118,239,259,149]],
    ['wall',3,209, [224,336,71,303,327,295], [132,286,260,218,175,156]],
    ['corner',2,149, [183,425,102,276,312,188], [119,346,259,295,183,222,245,150]],
    ['assist',1,191, [54,348,187,374,352,290], [110,245,167,331,237,200,309,354]],
    ['curve',2,178, [351,389,66,164,200,299], [289,323,120,251,203,184,117,142]],
    ['lead',2,220, [60,407,144,330,342,283], [188,230,124,285,252,354,294,198]],
    ['wall',3,237, [191,392,68,346,350,306], [117,356,229,290,161,219,308,182]],
    ['loft',2,206, [294,395,102,177,356,283], [212,294,238,170,127,246,287,307]],
    ['corner',2,160, [136,400,221,343,326,321], [97,312,232,237,295,275,182,156]],
    ['curve',2,204, [356,415,95,315,174,237], [259,281,218,162,291,341,150,315,115,198]],
    ['lead',2,192, [203,396,64,333,298,316], [247,319,159,333,128,242,206,166,299,220]],
    ['loft',2,222, [154,407,63,281,316,261], [187,227,257,277,109,333,192,345,279,164]],
    ['wall',3,164, [207,359,70,300,335,320], [274,305,186,290,111,238,207,146,281,210]],
    ['corner',2,198, [95,425,313,351,202,314], [132,354,248,390,93,239,185,206,296,264]],
    ['wall',3,206, [201,412,86,324,332,334], [134,375,248,339,118,241,276,226,194,172]]
  ];
  function level(index,rank=0,mirror=false) {
    const [task,par,gk,blue,orange]=boards[index];
    const flip=x=>mirror?400-x:x;
    const team=a=>a.flatMap((x,i)=>i%2?[]:[point(flip(x),a[i+1])]);
    const us=team(blue);
    return {index,rank,mirror,us,them:team(orange),g:flip(gk),owner:0,
      passes:0,task,par,flags:{},last:-1,ball:{...us[0],z:0},result:'plan'};
  }
  // A route is limited by actual distance along the polyline, not its endpoint.
  function route(a,raw=[],cap=132) {
    const path=[a]; let len=0;
    for(const p of raw){
      const last=path.at(-1),q=toward(last,field(p),cap-len);
      if(dist(last,q)>0.2){len+=dist(last,q);path.push(q)}
      if(len>=cap-.2 ||path.length>110)break;
    }
    return {path,len};
  }
  function along(r,n){
    for(let i=1;i<r.path.length;i++){
      const a=r.path[i-1],b=r.path[i],d=dist(a,b);
      if(n<d)return lerp(a,b,n/d);
      n-=d;
    }
    return r.path.at(-1);
  }
  const reach=s=>132+s.rank*5;
  const runs=(s,m)=>s.us.map((a,i)=>route(a,i===s.owner?[]:m.paths?.[i],reach(s)));
  function trajectory(a,b,curve,t){
    const p=lerp(a,b,t);p.x+=curve*4*t*(1-t);return p;
  }
  // Side spin acts across the pass, including square passes and cutbacks.
  function passPoint(a,b,curl,t){
    const p=lerp(a,b,t),k=curl*4*t*(1-t)/(dist(a,b)||1);
    return point(p.x-(b.y-a.y)*k,p.y+(b.x-a.x)*k)
  }
  function curvePass(a,b,points){
    const len=dist(a,b);
    if(len<40)return 0;
    const dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
    let offset=0;
    for(const p of points){
      const t=((p.x-a.x)*dx+(p.y-a.y)*dy)/len;
      const side=(p.y-a.y)*dx-(p.x-a.x)*dy;
      if(t>.18&&t<.82&&Math.abs(side)>Math.abs(offset))offset=side
    }
    const cap=Math.min(88,len*.56);
    return Math.abs(offset)<12?0:clamp(offset,-cap,cap)
  }
  function shootable(s){return s.us[s.owner].y-home<=range}
  function simulate(s,m) {
    const kick=m.to===-1, from=s.owner, a=s.us[from], paths=runs(s,m), lob=!kick&&m.lob;
    if(s.result!=='plan'||(kick?!shootable(s):(!paths[m.to]||m.to===from||s.passes>=4||(lob&&s.flags.loft))))return null;
    const b=kick?point(m.x,home):paths[m.to].path.at(-1), bend=kick?clamp(m.bend||0,-110,110):0;
    const curl=kick||lob?0:m.curl??0;
    if(!Number.isFinite(curl)||Math.abs(curl)>Math.min(88,dist(a,b)*.56)+1e-6)return null;
    const travel=dist(a,b)+Math.abs(curl)*.72, speed=(kick?509:lob?311:439)+s.rank*12;
    const flight=Math.max(17,Math.ceil((travel+Math.abs(bend)*.5)*60/speed)), frames=[s];
    const runSpeed=2.58+s.rank*.08, long=Math.max(...paths.map(r=>r.len));
    // Move decoys before the kick. A through ball meets the receiver at the end.
    const pre=Math.max(6,Math.ceil(long/runSpeed-flight*.65));
    let state=s, out=0, defSpeed=.72+s.index*.025;
    for(let k=1;k<=pre+flight;k++){
      const t=clamp((k-pre)/flight,0,1);
      const us=paths.map((r,i)=>along(r,Math.min(k*runSpeed,r.len*k/(pre+flight))));
      const ball={...(curl?passPoint(a,b,curl,t):trajectory(a,b,bend,t)),z:lob?Math.sin(t*Math.PI)*62:0};
      const them=state.them.map((d,j)=>{
        // Each marker tracks a visible run, then reacts only to the current ball.
        const tracked=us.map((p,i)=>({p,i,weight:dist(p,d)+(i===from?65:0)-(paths[i].len>8?44:0)}))
          .sort((x,y)=>x.weight-y.weight)[0];
        const mark=lerp(tracked.p,point(200,home),.18);
        const press=k>pre+6&&dist(d,ball)<102;
        const target=press?ball:dist(d,tracked.p)<155?mark:s.them[j];
        return toward(d,target,defSpeed*(press?1.42:1));
      });
      const chase=kick&&k>pre+8;
      const gx=chase?ball.x:clamp(200+(ball.x-200)*.32,151,249);
      const step=chase?1.43+s.index*.036:.62;
      const g=clamp(state.g+clamp(gx-state.g,-step,step),139,261);
      let result='plan';
      if(k>pre){
        if(ball.x<10||ball.x>390||(curl&&(ball.y<90||ball.y>465)))result='wide';
        else if(ball.z<21&&(them.some(d=>dist(d,ball)<19)))result='block';
        else if(k===pre+flight&&kick){
          if(Math.abs(b.x-200)>post-6)result='wide';
          else if(Math.abs(g-b.x)<26+s.index*.23)result='save';
          else result='goal';
        }
      }
      state={...s,us,them,g,ball,result};
      frames.push(state);
      if(result!=='plan'){out=k;break}
    }
    const flags={...s.flags};
    if(kick){
      if(Math.abs(bend)>=25)flags.curve=true;
      if(Math.abs(b.x-200)>=52)flags.corner=true;
    }else if(!out){
      if(lob)flags.loft=true;
      if(paths[m.to].len>=40&&b.y<s.us[m.to].y-25)flags.lead=true;
      if(m.to===s.last)flags.wall=true;
      flags.assist=true; state.last=from; state.owner=m.to; state.passes++;
      if(state.passes===4&&!shootable(state))state.result='limit';
    }
    state.flags=flags;
    return {frames,state,pre,bend,flight,stars:state.result==='goal'?1+Number(s.passes<=s.par)+Number(!!flags[s.task]):0};
  }
  const api={level,boards,route,reach,runs,dist,point,clamp,field,simulate,passPoint,curvePass,trajectory,shootable,home,post,range};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LastPass=api;
})(globalThis);
