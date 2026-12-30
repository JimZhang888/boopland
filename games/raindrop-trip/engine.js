/* A tilt advances every awake drop at the same time. All amounts are integers. */
const Rain = (() => {
  'use strict';
  const W=7,H=8,dirs='URDL',delta=[-W,1,W,-1];
  const gates='^>v<';
  const sum=a=>a.reduce((s,v)=>s+v,0);
  function parse(rows,par,tip) {
    const tiles=rows.split('/').join(''), pots=[], need=[], dew=[], drops=[];
    if(tiles.length!==W*H)throw Error(rows);
    [...tiles].forEach((c,p)=>{
      if(c==='o')dew.push(p);
      if(/[A-F]/.test(c)){pots.push(p);need.push(c.charCodeAt(0)-64)}
      if(/[1-9]/.test(c))drops.push({p,v:+c});
    });
    return {tiles,par,tip,pots,quota:sum(need),total:sum(drops.map(d=>d.v))+dew.length,
      start:{dew,drops,need,waste:0,lost:0}};
  }
  function key(s) {return s.drops.map(d=>d.p+'.'+d.v).join(',')+';'+s.dew+';'+s.need}
  function status(l,s) {
    if(!sum(s.need))return 'won';
    if(l.total-s.waste-s.lost<l.quota || !s.drops.length)return s.lost?'dry':s.waste?'excess':'empty';
    return '';
  }
  function tilt(l,s,dir,animate=false) {
    const i=dirs.indexOf(dir);
    if(i<0||dir.length!==1||status(l,s))return null;
    let drops=s.drops.map(d=>({...d,move:true})),need=s.need.slice(),dew=s.dew.slice(),
      lost=s.lost,waste=s.waste,steps=[],changed=false;
    const snapshot=()=>({drops:drops.map(({p,v})=>({p,v})),need:need.slice(),dew:dew.slice(),lost,waste});
    for(let tick=0;tick<H;tick++){
      const groups=new Map(), events=[], paths=[];
      let advancing=false;
      for(const d of drops){
        let q=d.p+delta[i];
        const gate=gates.indexOf(l.tiles[q]);
        if(!d.move||(gate>=0&&gate!==i)||q<0||q>=W*H||Math.abs(q%W-d.p%W)>1||l.tiles[q]==='#'||need[l.pots.indexOf(q)]===0)q=d.p;
        if(q!==d.p)advancing=true;
        if(animate)paths.push({...d,to:q});
        const at=groups.get(q);
        if(at){at.v+=d.v;at.move=false;events.push({p:q,type:'join'})}
        else groups.set(q,{p:q,v:d.v,move:q!==d.p});
      }
      if(!advancing)break;
      changed=true;
      const next=new Map();
      function place(d) {
        const at=next.get(d.p);
        if(at){at.v+=d.v;at.move=false;events.push({p:d.p,type:'join'})}
        else next.set(d.p,d);
      }
      for(const d of groups.values()){
        const {p}=d,c=l.tiles[p],j=dew.indexOf(p),k=l.pots.indexOf(p);
        if(j!==-1){dew.splice(j,1);d.v++;events.push({p,type:'join'})}
        if(c==='*'){lost+=d.v;events.push({p,type:'lost',v:d.v});continue}
        if(k!==-1){
          waste+=Math.max(0,d.v-need[k]);need[k]=Math.max(0,need[k]-d.v);
          events.push({p,type:need[k]?'water':'bloom',v:d.v});continue;
        }
        if(c==='+'){if(d.move)events.push({p,type:'stick'});d.move=false}
        if((c==='-'||c==='|')&&d.v>=2){
          const a=c==='-'?1:W,half=Math.floor(d.v/2);
          // Both exits are plain glass by construction. The extra unit goes left or up.
          place({p:p-a,v:d.v-half,move:false});place({p:p+a,v:half,move:false});
          events.push({p,type:'split',a,v:d.v});continue;
        }
        place(d);
      }
      drops=[...next.values()].sort((a,b)=>a.p-b.p);
      if(animate)steps.push({paths,events,end:snapshot()});
    }
    if(!changed)return null;
    const end=snapshot();
    if(key(end)===key(s))return null;
    return {end,steps,result:status(l,end)};
  }
  function solve(l,s,limit=40000) {
    const seen=new Set([key(s)]),q=[{s,path:''}];
    for(let n=0;n<q.length;n++){
      if(n>=limit)return null;
      const t=q[n];
      for(const dir of dirs){
        const r=tilt(l,t.s,dir);
        if(!r)continue;
        if(r.result==='won')return t.path+dir;
        if(r.result)continue;
        const code=key(r.end);
        if(!seen.has(code)){seen.add(code);q.push({s:r.end,path:t.path+dir})}
      }
    }
    return '';
  }
  const stars=(l,n)=>n<=l.par?3:n<=l.par+2?2:1;
  return {W,H,dirs,gates,parse,key,status,tilt,solve,stars,sum};
})();
if(typeof module!=='undefined')module.exports=Rain;
