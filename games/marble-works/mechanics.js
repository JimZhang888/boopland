/* Each letter in a route advances one socket. A spring spends two beats
   airborne. The trace used by the hint system never controls a live ball. */
const Marble = (() => {
  'use strict';
  const dx=[1,0,-1,0], dz=[0,1,0,-1], opp=d=>(d+2)%4;
  const turns=k=>'XFO'.includes(k) ? 1 : 'LHRU'.includes(k)?4:2;
  const tile=(k,d=0,h=0,f=false)=>({k,d:d%turns(k),h,f});
  function step(b,i,d){
    const x=i%b.w+dx[d], z=Math.floor(i/b.w)+dz[d];
    return x<0||x>=b.w||z<0||z>=b.n ? -1:z*b.w+x;
  }
  function port(p,d){
    if(!p||p.k==='O')return -1;
    if('FX'.includes(p.k))return p.h;
    if('RU'.includes(p.k))return p.d===d?p.h:-1;
    if(p.k==='L')return p.d===d||(p.d+1)%4===d?p.h:-1;
    if((p.d+d)%2)return -1;
    return p.k==='H'?Number(d===p.d):p.h;
  }
  function outlet(p,into){
    if(p.k==='L')return p.d===into?(p.d+1)%4:p.d;
    return opp(into);
  }
  function fit(b,a,i,k,h){
    let best=-1e3,dir=0;
    for(let d=0;d<turns(k);d++){
      let val=0,p=tile(k,d,h);
      for(let r=0;r<4;r++){
        const j=step(b,i,r), q=a[j], u=port(p,r), v=port(q,opp(r));
        if(u>=0){
          if(j<0)val-=2;
          else if(q)val+=v===u?('RU'.includes(q.k)?10:q.k==='F'?3:6):-4;
          else if(!b.free && b.high[j]===u)val+=1;
        } else if(v>=0 && !'FX'.includes(q.k))val-=2;
      }
      if(val>best){best=val;dir=d}
    }
    return tile(k,dir,h);
  }
  const levels=[];
  function plan(w,n,tip,lines,spares='',delay=0,blocks=[],wrong={}){
    const a=Array(w*n).fill(null),high=a.map(()=>0),guide=[],stock={};
    function fixed(i,p){a[i]={...p,f:true}}
    for(const i of blocks)fixed(i,tile('O'));
    lines.forEach(([x,z,h,path,special={},locks=[]],id)=>{
      let i=z*w+x;
      for(let t=0;t<=path.length;t++){
        const d='eswn'.indexOf(path[t]), prev=opp('eswn'.indexOf(path[t-1]));
        let k=!t?(id?'U':'R'):t===path.length?'F':special[t]||(d===opp(prev)?'I':'L');
        if(k!=='-'){
          let r=k==='L'?(d===(prev+1)%4?prev:d):k==='H'&&h?prev:d;
          const p=tile(k,r,k==='H'?0:h);
          high[i]=p.h;
          if(a[i]?.k!=='X'){
            if(t===0||t===path.length||locks.includes(t))fixed(i,p);
            else{
              stock[k]=(stock[k]||0)+1;
              guide.push([i,p]);
              if(wrong[i]!=null)a[i]=tile(k,wrong[i],p.h);
            }
          }
          if(k==='H')h=1-h;
        }
        if(t<path.length)i=step({w,n},i,d);
      }
    });
    for(const k of spares)stock[k]=(stock[k]||0)+1;
    levels.push({a,w,n,guide,high,stock,delay,tip});
  }
  plan(5,3,'first',[[0,0,1,'eessee',{1:'H',3:'B'},[1,3,4,5]]]);
  plan(5,4,'twist',[[0,1,0,'eesseen',{5:'B'},[1,3,5,6]]],'',0,[],{7:0,17:2});
  plan(5,4,'join',[[0,2,0,'eenneesss',{5:'B'},[3,5,7]]]);
  plan(5,4,'slope',[[0,1,0,'eessee',{3:'B',1:'H'},[2,3]]],'I');
  plan(6,4,'slope',[[0,0,1,'eeessees',{1:'H',4:'H',6:'B'},[3,6]]],'I',0,[8,14]);
  plan(6,3,'jump',[[0,1,0,'eeeees',{1:'J',2:'-',4:'B'},[4,5]]],'I',0,[8]);
  plan(6,5,'jump',[[0,0,1,'eeessssee',{1:'H',4:'J',5:'-',8:'B'},[1,8]]],'I',0,[15,16,10,8]);
  plan(6,4,'gate',[[0,1,0,'eeesseen',{1:'B',4:'G'},[1,4,6]]],'I',0,[14]);
  plan(6,4,'gate',[[0,3,0,'enneeees',{4:'B',5:'G'},[5,7]]],'IL',0,[15,16]);
  plan(7,4,'gate',[[0,1,1,'eeeeeess',{1:'H',2:'B',3:'J',4:'-',5:'G',7:'B'},[1,5,7]]],'I',0,[11,17]);
  plan(5,5,'cross',[[0,2,0,'eeee',{2:'X'},[2]],[2,0,0,'ssss',{2:'X'}]],'',1,[6,8,16,18]);
  plan(6,5,'cross',[[0,2,0,'eeeese',{2:'X',3:'B'},[3]],[2,0,0,'ssssw',{2:'X'}]],'IL',2,[7,9,19]);
  plan(6,4,'clock',[[0,0,0,'eeeees',{4:'B'},[4]],[0,3,0,'eeeeen',{2:'G'},[2]]],'I',3,[8,9,14,15]);
  plan(6,5,'clock',[[0,1,0,'eeesees',{1:'J',2:'-',5:'B'},[5]],[0,4,0,'eeeee',{2:'G'},[2]]],'L',4,[8,14,19]);
  plan(6,5,'clock',[[0,2,1,'eeeee',{1:'H',3:'X',4:'B'},[4]],[3,0,0,'ssss',{2:'X',3:'G'},[3]]],'I',2,[8,10,20]);
  plan(7,5,'relay',[[0,0,0,'eeeeee',{1:'B',4:'G',5:'H'},[4]],[0,4,1,'eeeeee',{1:'H',2:'B',3:'J',4:'-',5:'G'},[2,5]]],'L',1,[10,16,18,24,32]);
  plan(7,5,'relay',[[0,2,1,'eeeeee',{1:'H',2:'B',3:'J',4:'-',5:'G'},[5]],[4,0,0,'ssssww',{3:'G',5:'B'},[3,5]]],'IX',1,[10,12,24]);
  plan(7,5,'relay',[[0,0,1,'eeesseee',{1:'H',2:'B',4:'G',6:'X'},[2,4]],[4,0,0,'ssssww',{1:'B',2:'X',3:'G'},[1,3]]],'IL',1,[8,9,23,26]);
  plan(7,5,'relay',[[0,1,0,'eeeessee',{1:'H',3:'B',5:'G'},[3,5]],[0,3,1,'eeennnee',{2:'G',4:'J',5:'-',7:'B'},[2,7]]],'IL',2,[14,16]);
  plan(7,5,'relay',[[0,0,1,'eeessseee',{1:'H',2:'B',4:'J',5:'-',7:'X',8:'G'},[2,8]],[0,4,0,'eeeennnn',{1:'G',2:'B',5:'X',7:'B'},[1,7]]],'IL',3,[17,15,16,19]);
  const free={w:6,n:5,a:Array(30).fill(null),high:Array(30).fill(0),stock:{I:30,L:30,H:30,J:30,X:30,B:30,G:30,R:1,U:1,F:2},guide:[],tip:'build',free:true};
  free.a[0]=tile('R',0,1);free.a[1]=tile('H',2);free.a[29]=tile('F');
  levels.push(free);

  function run(b,a,delay){
    const events=[],balls=[],bells=new Set();
    let opened=-Infinity;
    const result=(t,why,i)=>({events,balls,t,why,i});
    for(const k of ['R','U']){
      const i=a.findIndex(p=>p?.k===k);
      if(i!==-1)balls.push({k,at:i,start:k==='R'?0:delay,nodes:[],out:a[i].d});
    }
    if(!balls.length||balls.length!==a.filter(p=>p?.k==='F').length)return result(0,'pair',-1);
    if(!b.free && b.stock.B && a.filter(p=>p?.k==='B'&&!p.f).length<b.stock.B){
      return result(0,'missed',b.guide.find(([i,p])=>p.k==='B'&&!a[i])?.[0]??-1);
    }
    for(let t=0;t<=90;t++){
      for(const o of balls){
        if(o.done||o.start>t)continue;
        const i=o.at,p=a[i],prev=o.nodes.at(-1);
        if(o.air){
          o.nodes.push({i,skip:true,d:o.out,h:prev.h});
          o.air=false;
          continue;
        }
        const from=opp(o.out), isStart=!prev;
        if(!isStart){
          if(!p||p.k==='O')return result(t-.53,'gap',i<0?prev.i:i);
          if('RU'.includes(p.k)||port(p,from)<0)return result(t-.54,'turn',i);
          if(port(p,from)!==prev.h)return result(t-.53,'height',i);
          if(balls.some(q=>q!==o&&q.done&&q.at===i))return result(t-.48,'taken',i);
        }
        const d=isStart?p.d:outlet(p,from);
        o.out=d;
        o.nodes.push({i,from,d,h:port(p,d),k:p.k});
        if(p.k==='J')o.air=true;
        if(p.k==='F')o.done=true;
      }
      const active=balls.filter(o=>t>=o.start && o.nodes[t-o.start] && !o.nodes[t-o.start].skip);
      if(active.length===2&&active[0].at===active[1].at)return result(t-.18,'clash',active[0].at);
      for(const o of active){
        const i=o.at,k=a[i].k;
        if(k==='G'&&(opened===t||t-opened>3))return result(t-.23,'closed',i);
        if(['B','J','F','G'].includes(k))events.push({k,t,i,ball:o.k});
      }
      for(const o of active)if(a[o.at].k==='B'){bells.add(o.at);opened=t}
      if(balls.every(o=>o.done)){
        const i=a.findIndex((p,i)=>p?.k==='B'&&!bells.has(i));
        return i<0?result(t+.52,null,-1):result(t+.52,'missed',i);
      }
      for(const o of balls){
        if(o.start>t||o.done)continue;
        const next=step(b,o.at,o.out);
        if(next<0)return result(t+.49,'gap',o.at);
        if(balls.some(q=>q!==o&&!q.done&&q.start<=t&&q.nodes.at(-1)?.i===next&&step(b,next,q.out)===o.at&&!q.air&&!o.air&&!q.nodes.at(-1).skip&&!o.nodes.at(-1).skip))return result(t+.31,'clash',o.at);
        o.at=next;
      }
    }
    return result(90,'loop',balls[0].at);
  }
  function position(b,a,o,time){
    const t=Math.max(0,time-o.start), r=Math.min(Math.floor(t+.5),o.nodes.length-1);
    if(r<0)return {i:o.at,x:o.at%b.w,z:Math.floor(o.at/b.w),h:a[o.at].h,lift:0};
    const node=o.nodes[r], {i,d,k}=node;
    const u=Math.min(t-r,k==='F'?0:1.5);
    let x=i%b.w,z=Math.floor(i/b.w),h=node.h,lift=0;
    if(k==='L'&&u<=.5){
      const theta=(u+.5)*Math.PI/2, f=node.from;
      x+=.5*(dx[f]*(1-Math.sin(theta))+dx[d]*(1-Math.cos(theta)));
      z+=.5*(dz[f]*(1-Math.sin(theta))+dz[d]*(1-Math.cos(theta)));
    }else{
      x+=dx[d]*u; z+=dz[d]*u;
      if(k==='H')h=Math.min(1,Math.max(0,.5+(node.h?u:-u)));
    }
    const jumpTime=node.skip?1+u:k==='J'?u:o.nodes[r-1]?.skip?2+u:-1;
    if(jumpTime>=0&&jumpTime<=1.5)lift=1.18*jumpTime*(1.5-jumpTime);
    if(k==='F'&&t>r)lift=-.105*Math.min(1,4*(t-r))+.08*Math.abs(Math.sin((t-r)*10))*Math.max(0,1-(t-r)*2);
    return {i,x,z,h,lift};
  }
  return {levels,dx,dz,step,tile,turns,fit,port,run,position};
})();
