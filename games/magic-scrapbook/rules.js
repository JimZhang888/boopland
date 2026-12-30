const Scrap = (() => {
  'use strict';
  if(typeof Paper==='undefined')return;
  const W=420,H=460,lo=.45,hi=1.65;
  const levels=[
    {boat:true,items:[['banana',123,106],['leaf',322,108,-13]]},
    {rain:[210],items:[['leaf',112,88,-9],['banana',303,88,-8]]},
    {banks:[110,354,310,354],items:[['fence',132,102,-10],['pencil',316,116,62]]},
    {sun:211,items:[['cloud',211,139]]},
    {banks:[119,390,293,292],items:[['chimney',96,119],['pencil',265,111,9]]},
    {lights:[216],items:[['moon',104,98],['star',304,94,13]]},
    {chest:true,lights:[210],items:[['moon',104,96],['star',310,91,-9],['door',210,326]]},
    {rain:[126,294],wind:.36,items:[['leaf',95,96,-12],['pencil',287,91,8]]},
    {banks:[66,391,354,391],pier:[210,331],limit:1.22,items:[['banana',205,86,-5],['chimney',53,133],['pencil',358,134,83]]},
    {lights:[92,328],wall:true,items:[['moon',114,104,-6],['star',310,90,12]]},
    {rain:[117],sun:300,items:[['leaf',104,85,10],['cloud',300,128]]},
    {banks:[67,388,353,291],limit:1.24,items:[['chimney',53,128],['fence',209,83,-8],['pencil',366,109,83]]},
    {free:true,items:[]}
  ];
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),rad=a=>a*Math.PI/180;
  const isLight=id=>id==='moon'||id==='star';
  const make=(id,x,y,a=0)=>({id,x,y,a,s:1,z:0});
  const fresh=l=>l.items.map(t=>make(...t));
  // Rasterize the actual painted silhouettes once, including the open crescent.
  const masks={};
  for (const [id,shape] of Object.entries(Paper.shapes)) {
    const b=document.createElement('canvas'); b.width=b.height=240;
    const g=b.getContext('2d');g.translate(120,120);g.fill(shape.d);
    masks[id]=g.getImageData(0,0,240,240).data;
  }
  function transform(p) {
    const {x,y,a,s,id}=p,mask=masks[id],cos=Math.cos(rad(a))/s,sin=Math.sin(rad(a))/s;
    return (u,v)=>{
      const dx=u-x,dy=v-y;
      const a=dx*cos+dy*sin,b=dy*cos-dx*sin;
      if(p.cut&&a*p.cut[0]+b*p.cut[1]>p.cut[2])return false;
      const i=Math.floor(120+a), j=Math.floor(120+b);
      return i>=0&&i<240&&j>=0&&j<240&&mask[(j*240+i)*4+3]>95;
    };
  }
  // Keep the half-plane containing the paper's pivot. Store it in sticker space.
  function trim(p,from,to) {
    const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy);
    if(len<24)return;
    const c=Math.cos(rad(p.a)),s=Math.sin(rad(p.a));
    const dist=((from.x-p.x)*dy-(from.y-p.y)*dx)/len/p.s;
    const side=(dist<0?-1:1)/len;
    const a=(dy*c-dx*s)*side,b=(-dy*s-dx*c)*side,d=Math.abs(dist);
    const mask=masks[p.id];
    let out=0,inside=0;
    for(let x=-120;x<120;x+=4)for(let y=-120;y<120;y+=4){
      if(mask[((y+120)*240+x+120)*4+3]<=95)continue;
      if(x*a+y*b>d)out++;
      else inside++;
    }
    if(out>=4&&inside>=18)return [a,b,d];
  }
  function normalize(p,l){
    p.s=clamp(p.s,lo,l.limit||hi);
    p.a=((p.a%360)+360)%360;
    p.x=clamp(p.x,29,W-29);p.y=clamp(p.y,29,H-29);
  }
  const zOrder=ps=>ps.map((_,i)=>i).sort((i,j)=>ps[i].z-ps[j].z);
  const inWall=(x,y)=>x>=191&&x<=229&&y>=214&&y<=422;
  function onWater(solids) {
    for(const p of solids) {
      if(!p.z||p.x<137||p.x>283)continue;
      // A raft must displace enough water and offer a seat above the waterline.
      let width=0,depth=0,seat=[];
      for(let x=100;x<=320;x+=3){
        if(p.hit(x,390))width+=3;
        if(p.hit(x,395))depth+=3;
        if(Math.abs(x-p.x)<19){
          for(let y=260;y<=385;y+=2)if(p.hit(x,y)){seat.push(y);break}
        }
      }
      if(width>=75&&depth>=54&&seat.length>=10&&Math.max(...seat)-Math.min(...seat)<=27&&Math.min(...seat)>283)
        return {boat:p.i,feet:Math.min(...seat),used:[p.i]};
    }
    return {};
  }
  function terrain(l,x){
    const [a,y,b,v]=l.banks;
    if(x<=a)return y;
    if(x>=b)return v;
    if(l.pier&&Math.abs(l.pier[0]-x)<=18)return l.pier[1];
    return H+10;
  }
  function traverse(l,solids) {
    // Trace walkable surface runs from bank to bank. The hamster can take
    // a small step or hop a narrow seam but cannot climb a vertical edge.
    const [left,start,right,end]=l.banks,span=solids.filter(p=>p.z);
    const route=[],samples=[],step=3;
    let last=start,gap=0;
    for(let x=left-15;x<right+16;x+=step){
      let height=terrain(l,x),support=-1;
      for(let y=145;y<Math.min(height,403);y+=2){
        const top=span.find(p=>p.hit(x,y));
        if(top){height=y;support=top.i;break}
      }
      samples.push({x,height,support});
    }
    // Smooth over tiny paper notches with the width of one paw.
    for(const point of samples){
      const {x,height,support}=point;
      if(height>402){gap+=step;if(gap<=9)continue;break}
      if(Math.abs(height-last)>29)break;
      route.push([x,height,support]);last=height;gap=0;
    }
    // A cutout hovering high over the dock is not anchored. Allow a paper
    // edge (including the white rim) to touch the top or side of a bank.
    function touches(x,y){
      for(let u=x-10;u<=x+10;u+=2)
        for(let v=y-7;v<=y+28;v+=3)
          if(span.some(p=>p.hit(u,v)))return true;
      return false;
    }
    const ok=route.length&&route[route.length-1][0]>=right+12&&Math.abs(last-end)<=29
      &&touches(left,start)&&touches(right,end)
      &&(!l.pier||touches(l.pier[0]-18,l.pier[1])&&touches(l.pier[0]+18,l.pier[1]));
    return {route,used:ok?[...new Set(route.map(t=>t[2]).filter(i=>i>=0))]:[]};
  }
  function evaluate(l,ps) {
    const solids=zOrder(ps).reverse().map(i=>({...ps[i],i,hit:transform(ps[i])}));
    const used=new Set();
    if(l.free)return {ok:false};
    if(l.boat||l.banks) {
      const r=l.boat?onWater(solids):traverse(l,solids);
      return {...r,ok:!!r.used?.length};
    }
    let ok=true, exposed=true,light=[],drops=[],rays=[];
    if(l.rain){
      for(const cx of l.rain){
        // A roof must leave the hamster room to stand underneath.
        for(let x=cx-26;x<=cx+26;x+=5)for(let y=345;y<=401;y+=7)
          if(solids.some(p=>p.hit(x,y)))ok=false;
        for(let x=cx-39;x<=cx+39;x+=3){
          let y=202,roof;
          for(;y<=335;y+=2){
            const u=x+(y-335)*(l.wind||0);
            roof=solids.find(p=>p.hit(u,y));
            if(roof)break;
          }
          if(roof)used.add(roof.i);else ok=false;
          drops.push({x,y:roof?y:410,cx,roof:!!roof});
        }
      }
    }
    if(l.sun){
      for(let x=l.sun-25;x<=l.sun+25;x+=5){
        let y=92;
        while(y<386&&!solids.some(p=>p.hit(x,y)))y+=2;
        rays.push({x,y});
        if(y<386)ok=false;
      }
      if(ps[ps.length-1].z)used.add(ps.length-1);
    }
    if(l.chest) {
      for(let x=180;x<=240;x+=4) for(let y=304;y<=350;y+=4)
        if(solids.some(p=>p.hit(x,y)))exposed=false;
      if(!ps[2].z||!exposed)ok=false;
      if(ps[2].z)used.add(2);
    }
    if(l.lights)for(const x of l.lights){
      const y=l.chest?328:366;
      const lamp=solids.find(p=>{
        if(!isLight(p.id)||!p.z||p.y>=y-56*p.s||Math.hypot(p.x-x,p.y-y)>141*Math.sqrt(p.s))return false;
        for(let t=0;t<=1;t+=.015) {
          const u=p.x+(x-p.x)*t,v=p.y+(y-p.y)*t;
          if(l.wall&&inWall(u,v)||solids.some(q=>q.i!==p.i&&q.hit(u,v)))return false;
        }
        return true;
      });
      if(lamp)used.add(lamp.i);else ok=false;
      light.push(lamp?.i??-1);
    }
    return {ok,used:[...used],light,exposed,drops,rays};
  }
  return {W,H,levels,lo,hi,make,fresh,zOrder,clamp,rad,transform,trim,normalize,evaluate,isLight,inWall};
})();
