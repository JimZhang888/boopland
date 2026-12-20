'use strict';
// Small ink drawings. Coordinates are local to the foot of each object.
const Grove=(()=>{
  let c,seed;
  const ink='#644331',leafInk='#506644',tau=2*Math.PI;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function brush(ctx){c=ctx;c.lineJoin=c.lineCap='round'}
  function paint(p,f,s=ink,w=1.5){
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  function path(d,...args){paint(new Path2D(d),...args)}
  function oval(x,y,a,b,f,s=null,w,r=0){const p=new Path2D;p.ellipse(x,y,a,b,r,0,tau);paint(p,f,s,w)}
  function group(x,y,k,fn,a=0,h=k){c.save();c.translate(x,y);c.rotate(a);c.scale(k,h);fn();c.restore()}
  function grad(x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g}
  function leaf(x,y,a,l,f='#a3b766',s=leafInk){
    group(x,y,l/20,()=>{
      path('M0 0Q-13 -8 0 -21 Q12 -10 0 0Z',f,s,1.15);
      path('M0 2 Q-2 -4 0 -14 M-1 -6 L3 -10',null,s,.85);
    },a)
  }
  function sparkle(x,y,k,f='#fffcec'){
    group(x,y,k,()=>path('M-5 0 Q-1 -1 0 -8 Q1 -1 5 0 Q1 1 0 8 Q-1 1 -5 0',f,null))
  }
  function star(k=1){
    group(0,0,k,()=>{
      path('M-5 -7Q0 -21 5 -7L14 -6Q18 -5 9 3L10 12Q10 16 0 10Q-12 17 -10 11L-9 3Q-21 -7 -12 -6Z','#ffc252','#9b5c24',1.65);
      path('M-10 -3 L-3 -4 L0 -11',null,'#fffbc6',2.6);
      path('M-5 2Q-4 0 -3 2M3 2Q4 0 5 2',null,ink,1.6)
    })
  }
  function nut(expression=0){
    const rim='#643e2b';
    path('M-18 -41 C-23 -26 -19 -11 -7 -6 Q-2 -4 0 -1 Q3 -4 8 -5 Q24 -14 18 -42Z',grad(-18,-22,18,-15,'#e9994d','#f4bc72','#db8443','#c7723d'),rim,2);
    path('M-17 -29Q-15 -38 0 -36Q17 -36 17 -22Q16 -8 0 -5Q-17 -9 -17 -29','#ffe4ab',null);
    path('M-16 -15 Q-15 -10 -21 -7 L-19 -2 Q-10 -4 -8 -11','#bd5141',rim,1.4);
    path('M-17 -16 Q-2 -8 17 -16 L16 -10 Q3 -1 -16 -11Z','#d85943',rim,1.35);
    path('M-11 -12L-7 -10M7 -11L10 -12',null,'#ffb471',1.6);
    oval(-12,-20,4,2.3,'#ef9771');oval(12,-20,4,2.3,'#ef9771');
    for(const x of [-8,8]){
      if(expression===1)path('M'+(x-2.4)+' -23 q2 -5 5 0',null,'#493228',2.1);
      else if(expression===2)path('M'+(x-2)+' -22 l4 -4 m-4 0 l4 4',null,rim,1.9);
      else {oval(x,-24,2,3,'#472f22');oval(x-.6,-25,.65,.9,'#fff') }
    }
    if(expression===2)oval(0,-18,2.8,3,rim);
    else path('M-3 -20 Q0 -16 3 -20',null,rim,1.6);
    path('M-3 -49 Q0 -57 -5 -63 Q-5 -67 0 -66 Q5 -60 3 -49','#946034',rim,1.8);
    leaf(1,-56,1.17,16,'#a1b455');
    path('M-23 -36 Q-23 -54 -3 -55 Q17 -57 22 -41 Q28 -31 19 -32 Q1 -35 -17 -31 Q-24 -30 -23 -36Z',grad(-7,-54,4,-31,'#ba7946','#9e6037','#764029'),rim,2.15);
    path('M-21 -40Q-17 -31 -12 -41Q-6 -34 0 -42Q6 -35 11 -42Q16 -35 21 -40 M-17 -46 Q-13 -40 -8 -47 Q-3 -41 4 -48 Q10 -41 15 -47',null,'#65412d',1.25);
    path('M-19 -42L-17 -40 M-12 -47L-9 -45 M-8 -42L-6 -40 M-2 -48L1 -47 M3 -43L6 -41 M-9 -51L-6 -52',null,'#ebac67',1.85);
  }
  function ball(turn=0){
    const g=c.createRadialGradient(-13,-16,1,2,3,34);
    ['#a1e1cf','#56b5a9','#318e8a','#2d6a72'].forEach((f,i)=>g.addColorStop(i/3,f));
    oval(0,0,33,33,g,'#344e4a',2);
    c.save();c.beginPath();c.arc(0,0,32,0,tau);c.clip();
    group(0,0,1,()=>{
      path('M-36 3C-26 25 -11 25 6 10Q27 -9 39 9Q29 -1 10 18Q-20 43 -36 3','#93d7b7',null);
      path('M-32 -14Q-31 2 -16 8 M-21 29 Q-9 34 10 22 Q26 10 32 16 M-18 -29Q-5 -34 9 -24',null,'#c5ebc4',1.4);
      for(let [x,y,r] of [[-7,-12,4],[6,-15,4.1],[5,-3,5]]){
        oval(x,y+1,r+.5,r,'#b0e6c6');oval(x,y,r,r,'#204e51','#23555c',.9)
      }
    },turn);
    c.restore();
    oval(-20,-14,4,8,'#fffde4ba',null,1,.63);oval(-23,-3,1.9,2,'#fffae4');
    path('M15 26 Q23 22 26 17',null,'#85c3b7',1.7)
  }
  function block(r){
    group(0,0,Math.abs(r)/30,()=>{
      if(r>0){
        path('M-13 -21Q-26 6 1 4Q24 6 14 -22Z','#ffe6bf',ink,1.8);
        path('M-29 -13 C-38 -26 -12 -49 3 -48 Q25 -46 31 -22Q35 -9 18 -12 Q6 -16 -10 -12 Q-21 -9 -29 -13Z',grad(3,-46,5,-10,'#ffab76','#db644d','#b74631'),ink,2);
        for(let [x,y,a] of [[-19,-24,5],[-7,-39,4],[6,-28,7],[21,-25,3]])oval(x,y,a,a*.8,'#fff6da');
        path('M-6 -7Q-5 -10 -3 -7 M4 -7 Q5 -10 7 -7',null,ink,2)
      }else{
        path('M-27 -29L-31 -2Q-22 10 0 8 Q21 10 32 0L26 -30Z','#a8714c',ink,2);
        path('M-24 -5L-22 -22 M-14 4L-12 -5M-4 -13L-4 3M8 -4L7 -14 M15 4L19 -16M25 -15L28 -2',null,'#71412c',2);
        oval(0,-29,28,13,'#e7b77b',ink,2);oval(1,-29,21,9,null,'#ac7347');oval(-1,-29,10,5,null,'#ac7347');
        leaf(16,-37,.52,15);leaf(17,-36,1.2,11);
      }
    })
  }
  function squirrel(happy){
    const fur='#d98c54',cream='#ffe5b9',rim='#704936';
    path('M-6 0C-46 11 -83 -14 -78 -54C-75 -82 -41 -91 -36 -63C-34 -51 -45 -45 -53 -46 Q-40 -41 -35 -49Q-44 -18 -6 -21Z',fur,rim,1.8);
    path('M-70 -47 C-76 -65 -53 -80 -45 -64 M-68 -40Q-67 -20 -49 -13 M-54 -43Q-50 -31 -42 -29',null,'#f6bf82',3.6);
    path('M-59 -54 Q-53 -61 -50 -54 M-64 -24L-58 -19M-34 -11L-27 -8',null,rim,1.2);
    oval(-6,-18,23,26,fur,rim,1.8);oval(0,-17,16,22,cream);
    for(let x of [-16,14]){
      oval(x,-66,8,15,fur,rim,1.75,x*.018);oval(x,-67,4,8,'#a45636');
    }
    path('M-25 -49Q-26 -71 0 -70Q24 -70 25 -51 Q36 -31 8 -27 Q-26 -23 -29 -43Z',fur,rim,1.85);
    path('M-25 -43 Q-17 -49 -6 -42 Q4 -51 13 -43Q23 -50 26 -42 Q28 -29 4 -28 Q-19 -27 -25 -43',cream,null);
    for(let x of [-10,16]){
      if(happy)path('M'+(x-4)+' -48 q4 -8 8 0',null,rim,2.5);
      else {oval(x,-49,2.7,3.8,'#452e21');oval(x-1,-50,1,1,'white')}
      oval(x,-42,4.4,2.5,'#ee9876')
    }
    oval(4,-44,3.1,2,'#55392b');
    path('M-1 -40 Q2 -37 4 -40 Q7 -37 10 -40 M-18 -57L-14 -60 M-12 -58L-9 -61',null,rim,1.3);
    path('M-18 -30 Q3 -24 18 -31 L15 -24L1 -14Z','#62978c',rim,1.5);
    oval(-16,-20,6,10,fur,rim,1.6,.6);
    oval(21,happy?-32:-22,6,10,fur,rim,1.6,.6);
    path('M27 -18L33 -59',null,rim,2.2);
    path('M32 -57Q47 -59 54 -45L30 -40Z','#e47850',rim,1.4);
    group(39,-49,.31,star)
  }
  function flower(x,y,r,f='#fff9dc'){
    path('M'+x+' '+y+' q-3 5 1 '+r*2,null,'#839457',1.4);
    for(let a=0;a<6;a++)oval(x+Math.cos(a*1.047)*r*.67,y+Math.sin(a*1.047)*r*.67,r*.62,r*.39,f,'#977e4f70',.6,a*1.047);
    oval(x,y,r*.43,r*.43,'#eaa84e','#a17946',.65)
  }
  function windBand({start,end,force},point,clock){
    const a=point(-179,start),b=point(179,end);
    const strip=new Path2D();
    strip.moveTo(a.x,a.y);strip.lineTo(point(179,start).x,a.y);
    strip.lineTo(b.x,b.y);strip.lineTo(point(-179,end).x,b.y);strip.closePath();
    paint(strip,grad(0,a.y,0,b.y,'#9cb58012','#92bda081','#9cb58012'),null);
    // Keep the middle clear for the aiming dots. Read direction and strength
    // from the chevrons even when reduced motion freezes the leaves.
    for(const side of [-1,1]){
      const p=point(side*110,(start+end)/2);
      group(p.x,p.y,p.k,()=>{
        c.scale(Math.sign(force),1);
        path('M-54 1 Q-21 -4 6 0 M-37 9 Q-20 6 -8 8',null,'#fff9d3',3);
        path('M-54 1 Q-21 -4 6 0 M-37 9 Q-20 6 -8 8',null,'#627d5e',1.5);
        const phase=clock*2.4+side;
        leaf(-21+7*Math.sin(phase),-4+3*Math.cos(phase),1.25+.25*Math.sin(phase),23,'#8faa59');
        for(let i=0;i<Math.abs(force);i++){
          group(11+i*14,0,1,()=>{
            path('M0 -10 Q7 -5 11 0 L0 10',null,'#fff7d5',7);
            path('M0 -10 Q7 -5 11 0 L0 10',null,'#466c55',4)
          })
        }
      })
    }
  }
  function landscape(ctx,{w,h,s,point,top}){
    brush(ctx);seed=813;
    const u=Math.min(Math.max(w/600,.8),h/620,1.8),horizon=top+52*s;
    c.fillStyle=grad(0,0,0,h,'#fcf2df','#fff4cf','#dfe2aa','#aabb77');c.fillRect(0,0,w,h);
    // Distant wooded ridge, softened with warm paper.
    for(let row=0;row<2;row++){
      for(let x=-40;x<w+80;x+=18*u){
        let y=horizon+u*(38*row-25+Math.sin(x/58/u)*15+15*rnd());
        oval(x,y,46*u,40*u,row?'#bcc997':'#dae0bd');
        oval(x,y+55*u,47*u,85*u,row?'#cbd59d':'#dae0bd');
        if(rnd()>.5)group(x,y,(.48+rnd()*.6)*u,()=>{
          path('M0 -92L-19 -48L-11 -51L-25 -25L-16 -26L-33 0Q-6 -5 30 0L15 -29L24 -25L12 -52L20 -48Z',row?'#94b198':'#c6d5b6',null)
        })
      }
    }
    c.fillStyle=grad(0,horizon,0,h,'#d5db9e','#e6de9f','#b8c77e');c.fillRect(0,horizon,w,h);
    for(let i=0;i<w*h/2950;i++){
      let x=rnd()*w,y=horizon+rnd()*(h-horizon);
      oval(x,y,(10+42*rnd())*u,6*u,rnd()>.5?'#fff4bb50':'#94ad703a')
    }
    for(let side of [1,-1]){
      for(let i=0;i<4;i++){
        const offset=(w/2-195*s)*(.9-i*.32);
        if(offset<8&&i)break;
        group(side===1?offset:w-offset,horizon+u*(i*63+28),side*u*(.75+.28*i),()=>{
          path('M-40 -400Q-32 -206 -24 -160Q-61 -205 -102 -222L-109 -207Q-15 -149 -23 -88 Q-22 -5 -57 14 Q-36 19 -8 3 L-12 24Q4 22 12 8L48 18 Q9 -5 23 -118 Q25 -158 92 -201 L87 -216 Q29 -174 19 -175L20 -400Z','#c09c73','#887250',1.8);
          path('M-16 -385Q-17 -125 2 -102L10 -194L-1 -380 M-18 -110Q-7 -13 -38 7L-19 3Q-4 -23 -18 -110','#ab855e',null);
          path('M-12 -211 Q-14 -137 -9 -126M-4 -87 Q8 -37 -3 9 M12 -13Q9 -25 14 -68M19 -140L53 -184M-15 -96L-12 -65',null,'#856a4b',1.3);
          oval(7,-102,5,13,'#97724f','#866649',1,-.14);oval(8,-102,1.5,6,'#735940');
          for(let j=0;j<20;j++){
            let x=rnd()*128-64,y=rnd()*35-7;
            oval(x,y,12+15*rnd(),11+rnd()*12,['#8ea76b','#b2be6d','#819a64','#bdc776'][j%4])
          }
          for(let j=0;j<8;j++)leaf(rnd()*108-54,rnd()*28+7,2*rnd()-1,rnd()*12+10,'#abb863','#738651');
        },0,u*(.75+.28*i))
      }
      for(let i=0;i<42;i++){
        const dx=(w/2-98*s)*rnd(),y=rnd()*horizon*.32;
        oval(side===1?dx:w-dx,y,(25+rnd()*40)*u,(28+40*rnd())*u,['#a0b876','#cad28b','#e0dc91','#b3c075'][i%4])
      }
      for(let i=0;i<64;i++){
        const x=rnd()*w*.45,y=rnd()*horizon*.63-x*.36;
        oval(side===1?x:w-x,y,(29+45*rnd())*u,(30+45*rnd())*u,['#bdc77a','#d4d98d','#9caf6a','#b7c87d'][i%4])
      }
      for(let i=0;i<52;i++){
        const x=rnd()*w*.37,y=rnd()*horizon*.95-x*.32;
        leaf(side===1?x:w-x,y,2.3*rnd()-1.15,u*(8+rnd()*18),['#efcf6c','#86a166','#b8c676'][i%3],'#75854f80')
      }
    }
    for(let j=0;j<w*h/1520;j++){
      const x=rnd()*w,y=horizon+rnd()*(h-horizon);
      group(x,y,u*(.25+(y-horizon)/h),()=>{
        if(j%7===1)flower(0,0,4+rnd()*6,j%3?'#fff6d9':'#ffb970');
        else path('M-5 -6L0 0L3 -9M4 0L8 -4',null,['#8aa167','#84975a','#f8ecad'][j%3],1.6)
      })
    }
    // Pennants above the pin deck.
    const span=Math.max(214*s,w*.36),line=x=>top-6*s-92*u*x*x/span/span;
    path('M'+(w/2-span)+' '+line(span)+' q'+span+' '+184*u+' '+span*2+' 0',null,'#896345',1.4*u);
    for(let i=-16;i<=16;i++){
      const x=i*36*u;
      if(Math.abs(x)>span||Math.abs(x)<117*s)continue;
      group(w/2+x,line(x),u,()=>path('M-13 0 L12 0 L1 25Z',['#e88662','#f2c359','#80ada1'][Math.abs(i)%3],'#896345',1),Math.atan(-184*u*x/span/span))
    }
    // Lane, gutters, rails and staggered strips of maple.
    function poly(x,z,X,Z,f,line,lw=1){
      let p=new Path2D();
      for(let [i,j] of [[x,z],[X,z],[X,Z],[x,Z]]){
        let a=point(i,j);p.lineTo(a.x,a.y)
      }
      p.closePath();paint(p,f,line,lw*s)
    }
    poly(-218,-260,218,600,'#755b41','#67452e',2);
    for(const d of [-1,1]){
      poly(d*199,-260,d*219,600,'#d49861','#77523b',2);
      poly(d*202,-260,d*206,600,'#ffce8f',null);
      poly(d*181,-260,d*190,600,'#a87952',null);
      for(let z=-50;z<600;z+=123)poly(200*d,z,218*d,z+3,'#8c5c3b',null)
    }
    poly(-180,-260,180,600,'#f8d6a4','#896143',2);
    for(let i=0;i<11;i++){
      const x=-180+i*360/11,X=x+360/11;
      for(let z=-265+rnd()*105;z<600;){
        let Z=Math.min(z+161+105*rnd(),600);
        poly(x,z,X,Z,['#f9daa8','#f5ce99','#f6d29e','#f9d7a2'][Math.floor(rnd()*4)],'#b37c493f',.95);
        for(let j=0;j<8;j++){
          let xx=x+3+rnd()*26,zz=z+rnd()*(Z-z),a=point(xx,zz),b=point(xx,Math.min(Z,zz+20+75*rnd()));
          path('M'+a.x+' '+a.y+' Q'+(a.x+(b.x-a.x)*.5+rnd()*4-2)+' '+(a.y+b.y)/2+' '+b.x+' '+b.y,null,j%2?'#b4783c29':'#fff9dc66',s*(.5+1.4*rnd()))
        }
        z=Z
      }
    }
    for(let i=-3;i<=3;i++){
      let {x,y,k}=point(i*41,118-Math.abs(i)*12);
      group(x,y,k,()=>path('M-5 5 L0 -6L5 5L0 2Z','#ad6d446f',null))
    }
    for(let d of [-1,1]){
      for(let z=-65;z<590;z+=60){
        let a=point(d*(222+rnd()*32),z);
        group(a.x,a.y,a.k,()=>{
          for(let i=0;i<5;i++)leaf(rnd()*34-17,rnd()*10,i*.5-1,11+25*rnd(),['#a8b461','#7c9f65','#b7c56b'][i%3],'#6e8149');
          if(rnd()<.8)flower(1,-11,6+6*rnd())
        })
      }
    }
  }
  return {brush,landscape,windBand,group,oval,path,star,sparkle,ball,nut,block,squirrel,leaf,flower};
})();
