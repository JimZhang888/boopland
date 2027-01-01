/* Original pen-and-wash drawings. The field guide, live birds and contact prints use the same plates. */
(function (root) {
  'use strict';
  const F = typeof module === 'object' && module.exports ? require('./field.js') : root.WoodlandField;
  const ink = '#454c41';
  const f = n => Number(n.toFixed(2));
  const path = (d, fill='none', stroke='none', width=1) => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>';
  const ellipse = (x,y,rx,ry,fill,stroke='none',w=1) => '<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const group = (s,tf) => '<g transform="'+tf+'">'+s+'</g>';
  const trans = (x,y) => 'translate('+f(x)+' '+f(y)+')';
  const place = (s,x,y,k=1,rot=0) => group(s,trans(x,y)+' rotate('+f(rot)+') scale('+f(k)+')');
  function rng(seed) { return () => ((seed = (Math.imul(seed,1664525) + 1013904223)>>>0) / 4294967296); }
  const picture=(name,x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="./${name}.webp?art=c209542c030f" pointer-events="none"/>`;
  // Breast coordinates are shared with the scoring mask. Both postures are
  // pinned separately to keep feet, crests and wing tips in the same frame.
  const rest=[
    [-31,-30,55,49],[-35,-28,70,44],[-40,-26,73,43],[-53,-28,82,45],[-39,-23,69,39],[-34,-26,59,40],
    [-34,-26,66,39],[-35,-26,67,39],[-34,-23,66,36],[-26,-34,61,65],[-29,-31,66,61],[-36,-43,70,58],
    [-33,-27,56,46],[-31,-34,52,54],[-33,-29,57,48],[-38,-31,58,52],[-35,-36,64,57],[-32,-32,54,53]
  ];
  const action={
    0:[-32,-34,54,53],1:[-36,-44,74,58],5:[-32,-40,54,58],
    6:[-29,-47,66,66],7:[-31,-31,56,52],8:[-31,-43,66,64],9:[-23,-23,64,50],
    10:[-22,-17,64,48],11:[-32,-46,64,62],12:[-36,-41,58,64],13:[-27,-39,49,60],
    14:[-37,-23,62,45],15:[-38,-28,60,49],16:[-30,-43,61,64],17:[-25,-33,46,54]
  };
  const assets=i=>[F.birds[i].id,...(action[i]?[i===1?'dive':F.birds[i].id+'-act']:[])];
  function bird(index,p={}) {
    const active=p.wave>.19 && !!action[index];
    const image=picture(assets(index)[+active],...(active?action[index]:rest[index]));
    if(index!==3 || !p.tail)return image;
    const crop=(x,w)=>`<svg x="${x}" y="-28" width="${w}" height="45" viewBox="${x} -28 ${w} 45" overflow="hidden">${image}</svg>`;
    return group(crop(-53,31),'rotate('+f(p.tail*50)+' -23 -1)')+crop(-24,53);
  }
  function rings(x,y,r){
    return ellipse(x,y,r,2.7,'none','#769da2',.8)+ellipse(x+2,y+1,r+7,4,'none','#fffdf1',1.1);
  }
  function liveBird(p) {
    if(!p)return '';
    let s=bird(p.index,p);
    if(p.beak>.3)s+=path('M25 -22l5 -6m-3 9 9 -2m-8 6 6 3','none','#9e5827',1.45);
    if(p.index===2&&p.moment) s+=path('M32 -19l6 -4m-4 8 5 1','none','#96612d',1.5);
    let effects=p.swim?rings(p.x,p.y+13,33):'';
    if(p.moment && [1,6,8,9,10,11].includes(p.index)){
      for(let i=0;i<5;i++){
        const x=p.x+(i%2?1:-1)*(22+i*4)*p.wave;
        effects+=ellipse(x,p.y+15-(i%3+1)*8*p.wave,1.1,1.6,'#8fb8be','#547b85',.48);
      }
    }
    return effects+group(s,trans(p.x,p.y)+' scale('+p.face+' 1) rotate('+f(p.angle*180/Math.PI)+')');
  }
  function sprig(x,y,size,angle,col) {
    let s = path('M0 2 Q1 -11 2 -29','none',col,1.1);
    for(let j=0;j<5;j++) {
      const h=-j*4.9, l=8.3-j*.75;
      s+=path('M1 '+f(h)+' q-'+f(l)+' -1 -'+f(l+1)+' -8 q7 1 '+f(l+1)+' 8Z',col)
        +path('M1 '+f(h-2)+' q2 -7 '+f(l+2)+' -10 q0 6 -'+f(l+2)+' 10Z',col);
    }
    return place(s,x,y,size,angle);
  }
  // Only the active perch and its clues appear on the paper.
  function scene(index,view){
    const {w,h,route=0}=view,a=F.anchor(index,view),d=F.birds[index].face;
    const r=rng(218+index), site=Math.floor(route/3);
    let paper=path('M0 0H'+w+'V'+h+'H0Z',['#fbf3dd','#eef1de','#f5e0ce'][route%3]);
    let s='';
    const shore=[1,3,6,7,8,9,10,11].includes(index);
    if(shore){
      const y=index===1?67:index===3?47:index===9||index===10?31:13;
      const color=['#bad7d3','#abd2cb','#b6c5cc'][route%3];
      for(let i=0;i<10;i++)s+=ellipse((r()-.5)*62,y-9+i*4,56+r()*72,7+r()*6,color+'44');
      for(let i=0;i<43;i++){
        const x=r()*230-115;
        s+=path('M'+f(x)+' '+f(y-12+42*r())+'q8 -1 '+f(r()*20+3)+' .2','none',i%3?'#fff7de':'#799e99',r()*.8+.36);
      }
      if(index!==1)s+=picture('reed',-112,y-79,80,88);
      if(index===3)s+=picture('rock',-42,14,87,42);
      if(index===9||index===10)s+=rings(1,y,16);
    }
    if(index===2||index===4){
      const trunk=picture('birch',-83,-20,166,40);
      s+=place(trunk,index===2?32:-31,0,1,-89);
    } else if(!shore||index===1) {
      const foot=rest[index][1]+rest[index][3];
      if(site===2)s+=picture('rowan',-86,foot-45,187,92);
      else s+=picture('oak',-103,foot-51,187,86);
    }
    return paper+group(s,trans(a.x,a.y)+' scale('+d+' 1)');
  }
  function foreground(index,view) {
    const cluster=F.leaves(index,view), d=F.birds[index].face, a=F.anchor(index,view);
    let s=path('M-81 28 Q-78 4 -64 0 M-78 14L-79 -7','none','#826d4a',1.2);
    for(const l of cluster){
      const leaf=picture(view.route%3===2?'autumn':'hazel',-21,-12,41,24);
      s+=group(leaf,trans((l.x-a.x)*d,l.y-a.y)+' rotate('+f(l.angle*d*57.3)+') scale('+f(l.rx/19)+' '+f(l.ry/10)+')');
    }
    return group(s,trans(a.x,a.y)+' scale('+d+' 1)');
  }
  function sign(index,view,time) {
    const a=F.anchor(index,view), t=time*3.5, cue=F.birds[index].cue;
    let s='';
    if(cue==='ripple')s=rings(0,9,10+(t*6)%20);
    else if(cue==='fruit')s=ellipse(Math.sin(t)*8,((time*25)%34)-25,4,4,'#c86839','#955229');
    else if(cue==='chips'){
      for(let i=0;i<4;i++)s+=place(path('M-2 0l7 -3 -5 6Z','#b48444','#85512b',.6),Math.sin(t+i)*12,((time*26+i*10)%39)-22,1,t*35);
    } else if(cue==='rustle') {
      s=sprig(-9,9,.74,Math.sin(t*2)*12+25,'#6b8160')+path('M-22 -12 q-4 4 -3 9 m-2 -12 q-5 7 -4 13 M10 -14 q4 3 5 8','none','#716647',1.9);
    } else if(cue==='leaves') {
      for(let i=0;i<3;i++) s+=place(path('M-5 0 Q-1 -7 6 -4 Q5 2 -5 0Z','#bd9269','#876f52',.85),Math.sin(t+i*2)*8+i*6,((time*17+i*10)%33)-23,1,Math.sin(t+i)*24);
    } else {
      for(let i=0;i<3;i++) s+=place(path('M0 4 v-7 m0 4 -4 -3 m4 3 4 -3','none',i>time*1.9?'#8f967c':'#535f4d',1.7),i*9-16,6-i*3,1,26);
    }
    return group(s,trans(a.x,a.y));
  }
  const api={assets,bird,liveBird,scene,foreground,sign};
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.WoodlandArt=api;
})(globalThis);
