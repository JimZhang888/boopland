/* Sandcastle Bay · deterministic shallow-water grid, one unit of sand per wall. */
(function (root) {
  'use strict';
  const W=11,H=9,N=W*H,T=180, tools=['wall','dig','tower','shell','stone','wet'];
  const arr=()=>Array(N).fill(0);
  const near=arr().map((_,i)=>[i-W,i+1,i+W,i-1].filter(j=>
    j>=0 && j<N && Math.abs(i%W-j%W)<=1));
  const edges=near.flatMap((list,i)=>list.filter(j=>j>i).map(j=>[i,j]));
  // flag column, successive fronts, amplitude, reefs, pre-cut channels, supplies
  const levels=[
    [5,'CC',.65,'24 84','', '841211'],
    [4,'BC',.82,'12 34 74','53 54 55','641211'],
    [6,'DC',.9,'83 43 24','72 73 74','531211'],
    [5,'FC',1,'52 53 44 64','', '641211'],
    [3,'ABC',.86,'04 43 74','22 23 24','321110'],
    [7,'EDC',.9,'94 65 35','82 83 84 85','521211'],
    [5,'GFC',.84,'13 33 73 93','52 53 54','631111'],
    [5,'BDG',.93,'51 52 25 85','42 62 43 63','331101'],
    [4,'HCB',1,'22 24 64','15 25 35','631121'],
    [6,'IDC',1.05,'83 85 42','84 74 64','331101'],
    [5,'HIF',1.12,'52 34 74','16 26 86 96','330112'],
    [5,'JKB',1.03,'23 83 55','24 34 74 84','321110'],
    [3,'ABHG',.98,'13 32 65 86','15 25 35 45','331011'],
    [7,'EIDK',1,'93 62 54 25','86 76 66','330112'],
    [5,'FMCG',.97,'33 53 73','14 24 34 74 84 94','321110'],
    [4,'JDKJ',1.05,'14 54 75','32 33 34 35','321110'],
    [6,'KGBI',1.1,'84 44 25','72 73 74 75','321110'],
    [5,'LCFM',1.05,'22 23 82 83','53 54 55','321110'],
    [3,'BHJAG',1.1,'03 44 74 85','21 22 23 24 25','321110'],
    [7,'DIEKG',1.1,'93 63 33 25','81 82 83 84 85','321110'],
    [5,'GMJCK',1.06,'24 84','15 25 35 75 85 95','321110'],
    [4,'JLMFK',1.13,'31 32 65','14 24 34 44','321110'],
    [6,'KILJG',1.13,'72 73 45','94 84 74 64','321110'],
    [5,'LJMKLG',1.17,'52 34 74','15 25 35 45 65 75 85 95','321110'],
    [5,'C',1,'','','999999']
  ];
  const patterns={
    A:[1], B:[3], C:[5], D:[7], E:[9], F:[2,8], G:[1,5,9],
    H:[44], I:[54], J:[44,4], K:[54,6], L:[3,5,7], M:[44,54]
  };
  function source(s) {
    return patterns[s.id===24?s.front:levels[s.id][1][s.turn]];
  }
  function create(id) {
    const [x,seq,,reefs,ditch,stock]=levels[id];
    const s={id,turn:0,hp:100,front:'C',force:1,x,total:seq.length,stock:[...stock].map(Number),
      bed:arr(),height:arr(),kind:arr(),armor:arr(),mark:arr(),trace:arr(),delta:arr(),spent:0};
    const set=(str,v)=>{for(let code of str.split(' '))if(code)s.bed[+code[0]+W*code[1]]=v};
    set(ditch,-.63);set(reefs,5);
    for(let i=0;i<N;i++){
      const col=i%W,row=Math.floor(i/W);
      if(row===7 && Math.abs(col-x)<=1)s.mark[i]=2;
      else if(s.bed[i]===5)s.mark[i]=3;
      else if(!row || (row>=3 && row<=5 && (col===0||col===10)))s.mark[i]=1;
    }
    // Saturated strips allow drainage only, forcing a change of footprint.
    const soft=['','','','','','','','','4','6','46','5','24','68','35','45','56','46','23','78','456','34','67','456'][id]||'';
    for(let col of soft)s.mark[66+Number(col)]=4;
    return s;
  }
  function build(s,i,k) {
    if(!Number.isInteger(i)||i<0||i>=N||!Number.isInteger(k)||k<0||k>5)return 'blocked';
    if(s.mark[i]===4&&k!==1&&!(k===3&&s.bed[i]<-.25))return 'soft';
    if(s.mark[i]&&s.mark[i]!==4)return 'blocked';
    const free=s.id===24;
    if(!free&&!s.stock[k])return 'empty';
    const h=s.height[i],a=s.armor[i];
    if(!h&&a===3&&(k===0||k===2))s.armor[i]=0;
    if(k===0){
      if(h>1.2||s.kind[i]===2)return 'full';
      s.height[i]+=1;s.kind[i]=1;
    }else if(k===1){
      if(h>0){s.height[i]=s.kind[i]=s.armor[i]=0}
      else {
        if(s.bed[i]<-.95)return 'full';
        s.bed[i]-=1;
        if(!free)s.stock[0]++;
      }
    }else if(k===2){
      if(h)return 'clear';
      s.height[i]=2.6;s.kind[i]=2;
    }else{
      if(!h&&!(k===3&&s.bed[i]<-.25))return 'need';
      if(a)return 'full';
      s.armor[i]=k;
      if(k===4)s.height[i]+=.4;
      if(k===5)s.height[i]+=.8;
    }
    s.delta[i]=0;
    if(!free)s.stock[k]--;
    s.spent++;
    return '';
  }
  // Each shell drains up to three connected lengths of open trench.
  function drains(s){
    const power=arr(),q=[];
    const open=i=>s.bed[i]<-.25&&!s.height[i];
    for(let i=0;i<N;i++)if(open(i)&&s.armor[i]===3){
      q.push(i);power[i]=4;
    }
    for(const i of q)if(power[i]>1){
      for(const n of near[i])if(open(n)&&!power[n]){
        q.push(n);power[n]=power[i]-1;
      }
    }
    return power;
  }
  function begin(s) {
    const shield=arr();
    for(let i=0;i<N;i++)if(s.kind[i]===2)
      for(let j=0;j<N;j++)if(Math.max(Math.abs(i%W-j%W),Math.abs((i/W|0)-(j/W|0)))<=2)shield[j]=1;
    const inlets=source(s);
    const strength=(s.id===24?s.force:levels[s.id][2]+.04*s.turn);
    s.trace=arr();s.delta=arr();
    return {s,t:0,inlets,strength,shield,drainage:drains(s),water:arr(),load:arr(),vx:arr(),vy:arr(),flow:Array(edges.length).fill(0),
      budget:{in:0,out:0,washed:0,settled:0,lost:0},startHp:s.hp,
      z:arr(),out:arr(),dw:arr(),ds:arr(),stress:arr(),bank:arr()};
  }
  function step(f) {
    if(f.t>=T)return;
    const {s,t,inlets,strength,water:w,load,flow,shield,vx,vy,z,out,dw,ds,stress,bank,budget:b}=f;
    out.fill(0);dw.fill(0);ds.fill(0);vx.fill(0);vy.fill(0);stress.fill(0);
    // Incoming pulse has a trailing secondary crest. Side inlets point inland.
    const pulse=(t<64?Math.sin(Math.PI*t/64)**2:0)+(t>48&&t<93?.54*Math.sin(Math.PI*(t-48)/45)**2:0);
    for(const c of inlets)for(let j=-1;j<=1;j++){
      const i=c+j*(c<W?1:W);
      if(s.mark[i]===3)continue;
      const v=strength*pulse*(j===0?.65:.33)/Math.sqrt(inlets.length);
      w[i]+=v;b.in+=v;
    }
    for(let i=0;i<N;i++)z[i]=s.bed[i]+s.height[i]-(i/W|0)*.068;
    // Inertial pipe per common face. Stop at dry crests and limit total donor outflow.
    for(let e=0;e<edges.length;e++){
      const [i,j]=edges[e],diff=z[i]+w[i]-z[j]-w[j];
      let q=(flow[e]*.78+diff*.109);
      const a=q>0?i:j,d=q>0?j:i;
      const head=Math.max(0,w[a]+Math.min(0,z[a]-z[d]));
      q=Math.sign(q)*Math.min(Math.abs(q),head*.48);
      flow[e]=q;out[a]+=Math.abs(q);
      if(s.height[d]&&w[a]>stress[d]){stress[d]=w[a];bank[d]=a}
      if(s.height[a]&&w[d]>stress[a]){stress[a]=w[d];bank[a]=d}
    }
    for(let e=0;e<edges.length;e++){
      const q=flow[e];if(!q)continue;
      const [i,j]=edges[e],a=q>0?i:j,d=q>0?j:i;
      const v=Math.abs(q)*Math.min(1,w[a]*.94/out[a]);
      const sand=load[a]*v/w[a];
      dw[a]-=v;dw[d]+=v;ds[a]-=sand;ds[d]+=sand;
      const axis=j===i+1?vx:vy;
      axis[i]+=flow[e]=Math.sign(q)*v;axis[j]+=flow[e];
    }
    for(let i=0;i<N;i++){
      w[i]=Math.max(0,w[i]+dw[i]);load[i]=Math.max(0,load[i]+ds[i]);
      // Turbulence at the upstream face undercuts walls. Material enters the contacting water.
      if(s.height[i]){
        let wear=(Math.max(0,stress[i]-.075)*.026+w[i]*.05);
        wear*=(shield[i]?.64:1)*(s.kind[i]===2?.63:1)*([1,1,1,.45,.19,.79][s.armor[i]]);
        wear=Math.min(wear,s.height[i]);
        if(s.height[i]-wear<.04)wear=s.height[i];
        s.height[i]-=wear;s.delta[i]-=wear;b.washed+=wear;
        load[stress[i]?bank[i]:i]+=wear;
        if(!s.height[i])s.armor[i]=s.kind[i]=0;
      }
    }
    for(let i=0;i<N;i++){
      s.trace[i]=Math.max(s.trace[i],w[i]);
      if(s.mark[i]===2 && s.id!==24)
        s.hp=Math.max(0,s.hp-Math.max(0,w[i]-.052)*(s.total===2?10:s.total===3?5.45:s.total===4?2.7:2.1));
      // Open edges, infiltration and final ebb. Exported sediment counted separately.
      const drain=t===T-1?1:Math.min(.9,(i>=N-W?.42:i%W===0||i%W===10?.105:s.bed[i]<-.8?.017:.002)+(t>100?(t-100)*.003:0)+f.drainage[i]*.021);
      const settle=Math.min(1,.014+.13/(1+out[i]*24)+(t>110?.15:0));
      if((!s.mark[i]||s.mark[i]===4)&&load[i]>0){
        const v=Math.min(Math.max(0,.8-s.bed[i]),load[i]*settle);
        s.bed[i]+=v;s.delta[i]+=v;load[i]-=v;b.settled+=v;
      }
      b.out+=w[i]*drain;w[i]*=1-drain;
      b.lost+=load[i]*drain;load[i]*=1-drain;
    }
    if(++f.t===T){
      s.turn++;
      if(s.id!==24&&s.hp>0&&s.turn<s.total){
        [1,1,0,s.turn%2,0,1-s.turn%2].forEach((v,k)=>s.stock[k]+=v);
      }
    }
  }
  function result(s){return s.id===24?'':s.hp<=0?'lost':s.turn===s.total?'won':''}
  function score(s){return Math.round(s.hp*10)+s.turn*100+Math.max(0,240-8*s.spent)}
  const api={W,H,N,T,tools,levels,patterns,near,source,create,build,drains,begin,step,result,score};
  if(typeof module==='object')module.exports=api;
  else root.Bay=api;
})(globalThis);
