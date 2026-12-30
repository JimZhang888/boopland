// A turn-based woodland puzzle. Wind and dryness are discrete game rules.
(function(root,build){
  const api=build();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Forest=api;
})(globalThis,function(){
  'use strict';
  const W=8,H=8, directions=[[1,0],[0,1],[-1,0],[0,-1]];
  const xy=(x,y)=>x>=0&&x<W&&y>=0&&y<H?y*W+x:-1;
  const step=(p,dir,d=1)=>xy(p%W+directions[dir][0]*d,Math.floor(p/W)+directions[dir][1]*d);
  function start(index,seed=index*137+7927+(index===18?9:0)){
    let z=seed>>>0;
    const random=n=>{z=(Math.imul(1664525,z)+1013904223)>>>0;return Math.floor(z/4294967296*n);};
    const chapter=Math.min(3,Math.floor(index/6)),wind=index%4;
    // Lay out the field upwind to downwind, then turn the entire scenario.
    function pos(x,y) {
      for(let i=0;i<wind;i++)[x,y]=[7-y,x];
      return xy(x,y);
    }
    const map=Array(64).fill('tree');
    const set=(x,y,k)=>map[pos(x,y)]=k;
    const turns=6+chapter;
    const weather=Array.from({length:turns},(_,i)=>{
      const dir=(wind+(i===0||chapter===0&&i<3||random(3)===0?0:random(2)?3:1))%4;
      return {dir, strong:chapter>0&&(i+index)%3===0,rain:chapter>1&&i===turns-3};
    });
    for(let i=0;i<8;i++)set(random(8),random(8),'grass');
    for(let i=0;i<5+random(4);i++)set(2+random(5),random(8),index%2?'rock':'water');
    const hot=Array(64).fill(0);
    const fire=(x,y)=>{set(x,y,'tree');hot[pos(x,y)]=2;};
    fire(1,2+random(3));
    fire(0,6);
    if(index>=2)fire(2+random(2),1);
    if(index>=9)fire(2+random(2),6);
    if(chapter>=3)fire(4,3+random(2));
    set(6,1+random(2),'home');set(7,5+random(2),'home');
    set(4+random(2),2,'deer');set(5,5+random(2),'deer');
    if(chapter>=2)set(6,4,'home');
    const initial=map.filter(k=>k==='tree').length;
    return {index,seed,map,hot,wet:Array(64).fill(0),weather,turn:0,water:index===1?1:2+chapter+(index===21?1:0),
      planes:index<3?0:1,initial,used:0,saved:0,lost:0,over:null};
  }
  function affected(s,tool,p){
    if(s.over||!Number.isInteger(p)||p<0||p>=64||s.used>=2)return [];
    const dry=i=>i!==-1&&!['water','rock','ash','gap'].includes(s.map[i]);
    if(tool==='line')return ['tree','grass'].includes(s.map[p])&&!s.hot[p]?[p]:[];
    if(tool==='truck')return s.water>0&&dry(p)&&(s.hot[p]||s.wet[p]<2)?[p]:[];
    if(tool==='plane'&&s.planes&&s.used===0){
      const spots=[p,...directions.map((_,d)=>step(p,d))].filter(dry);
      return spots.some(i=>s.hot[i]||s.wet[i]<2)?spots:[];
    }
    if(tool==='mist'&&!s.used&&s.water>0&&dry(p)&&!s.hot[p]){
      // The spray fans out across the wind. It cannot put out a burning tile.
      const d=(s.weather[s.turn].dir+1)%4;
      return [-2,-1,0,1,2].map(n=>step(p,d,n)).filter(i=>dry(i)&&!s.hot[i]&&s.wet[i]<2);
    }
    if(tool==='rescue')return s.map[p]==='deer'?[p]:[];
    return [];
  }
  function act(s,tool,p){
    const spots=affected(s,tool,p);
    if(!spots.length)return null;
    const n={...s,map:s.map.slice(),hot:s.hot.slice(),wet:s.wet.slice(),used:s.used+1};
    if(tool==='rescue'){n.saved++;n.map[p]='grass';}
    else if(tool==='line'){n.map[p]='gap';n.wet[p]=0;}
    else {
      if(tool==='truck'||tool==='mist')n.water--;else n.planes--;
      if(tool!=='truck')n.used=2;
      for(const i of spots){n.hot[i]=0;n.wet[i]=2;}
    }
    settle(n);
    return n;
  }
  // All cells use the same snapshot. Newly lit tiles never spread in the same turn.
  function forecast(s){
    if(s.over)return [];
    const {dir,strong,rain}=s.weather[s.turn],targets=new Set();
    function add(i){
      if(i!==-1&&!s.wet[i]&&!s.hot[i]&&!['gap','rock','water','ash'].includes(s.map[i]))targets.add(i);
    }
    s.hot.forEach((h,i)=>{
      if(!h||rain)return;
      const to=step(i,dir);
      add(to);
      if(strong&&to!==-1&&!['water','gap','rock'].includes(s.map[to])&&!s.wet[to])add(step(i,dir,2));
      if(h===1 || s.map[i]==='grass'){add(step(i,(dir+1)%4));add(step(i,(dir+3)%4));}
    });
    return [...targets];
  }
  function next(s){
    if(s.over)return s;
    const incoming=forecast(s),weather=s.weather[s.turn];
    const n={...s,map:s.map.slice(),hot:s.hot.slice(),wet:s.wet.map(t=>Math.max(0,t-1)),turn:s.turn+1,used:0};
    s.hot.forEach((h,i)=>{
      if(!h)return;
      n.hot[i]=Math.max(0,h-(weather.rain?2:1));
      if(!n.hot[i])n.map[i]='ash';
    });
    for(const i of incoming){
      if(s.map[i]==='home')n.over='loss';
      if(s.map[i]==='deer'){n.lost++;n.map[i]='grass';}
      n.hot[i]=n.map[i]==='grass'?1:2;
    }
    if(n.lost>=2)n.over='loss';
    settle(n);
    return n;
  }
  function settle(s){
    if(result(s).ratio<.60)s.over='loss';
    if(!s.over&&(s.turn>=s.weather.length||!s.hot.some(Boolean)))s.over='win';
  }
  function result(s){
    const remaining=s.map.filter((k,i)=>k==='tree'&&!s.hot[i]).length;
    const rescued=s.saved+s.map.filter(k=>k==='deer').length;
    const ratio=remaining/s.initial;
    const stars=s.over==='win'?1+(rescued===2?1:0)+(rescued===2&&ratio>=.78?1:0):0;
    return {remaining,rescued,ratio,stars,score:remaining*10+rescued*150+s.planes*40+s.water*12};
  }
  // Rotate or reflect wind, terrain and landmarks together in field exercises.
  function place(p,v){
    let x=p%8,y=p>>3;
    if(v>=4)x=7-x;
    for(let i=0;i<(v&3);i++) [x,y]=[7-y,x];
    return xy(x,y);
  }
  function mission(index,v=0){
    const s=start(index);
    if(!v)return s;
    for(const k of ['map','hot']){
      const old=s[k].slice();
      old.forEach((value,p)=>s[k][place(p,v)]=value);
    }
    for(const w of s.weather)w.dir=((v>=4?6-w.dir:w.dir)+v)%4;
    return s;
  }
  // Self-contained offline guide. Test against the archived solutions in routes.json.
  const orders=["T25T48","T01L21EL12L14E","T15T38EL61L45E","P42ET62T54","T10T48EP33","T01T22EP12","T30T53EP14","T50T62ET33","T11T48ET17","T25T30EP20EL10ET16E","T12T52ET46L22EP15","T38T41EP52ET61L46E","T33L52EP49ET10T19ET04","T01T25EP21ET38T31","T13T15ET52T30E","T38T41EP54ET50L42ET52","T48T51EP18","T12T30EP17ET00T02","T12T46EP51ET13L06ET26T23E","T41T52ET27T62EP46","T48T50ET36L01EP17EE","T35T25ET46T09EP37ET00L07EET14E","T27T52EP13ET45T23ET39E","T33T50ET27T38EP55"];
  function guide(index,v=0){
    return orders[index].match(/E|[TPL]\d\d/g).map(token=>token==='E'?['end',0]:
      [{T:'truck',P:'plane',L:'line'}[token[0]],place(+token.slice(1),v)]);
  }
  return {W,H,directions,start,act,affected,forecast,next,result,mission,guide};
});
