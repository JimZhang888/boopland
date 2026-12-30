/* Original artwork. World coordinates are centred on the seal. */
const WaxArt = (() => {
  'use strict';
  const TAU = 2*Math.PI, {sin,cos,min,max,hypot}=Math;
  const wax=['#c6424a','#efa347','#f6dfbe','#399484','#426eab','#925d9f'];
  const paper=['#f9dfaa','#bdd4b7','#bfd5df','#efc1b8','#d5c6de','#f7ebd1'];
  const foil=[
    ['#ac5f1b','#ffcd62','#fff4b2','#ebb143','#fff7c2','#d79725'],
    ['#566579','#d5e6ed','#fffcf6','#96afc3','#fffffc','#aebbc7'],
    ['#943e33','#ea9073','#ffe4cf','#db826a','#fff3de','#da8265'],
    ['#305d5a','#6bbdae','#e1ffe1','#55a591','#d1f6cc','#4e9d8c'],
    ['#ac889f','#fff0eb','#fffcde','#d8c8ef','#fffaf8','#f8dfda']
  ];
  function surface(w,h=w){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;
    return el;
  }
  function rng(n){
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  }
  function tint(col,k){
    const v=parseInt(col.slice(1),16);
    const mix=n=>Math.round(n*(1-Math.abs(k))+(k>0?255:0)*Math.abs(k));
    return 'rgb('+[v>>16,(v>>8)&255,v&255].map(mix).join(',')+')';
  }
  function gradient(g,cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;}
  function linear(c,x,y,x1,y1,cols){return gradient(c.createLinearGradient(x,y,x1,y1),cols);}
  function at(c,x,y,angle,scale,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.lineJoin=c.lineCap='round';fn();c.restore();
  }
  function paint(c,path,fill,stroke,width=1.25){
    if(typeof path==='string')path=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(path);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
    return path;
  }
  function line(c,path,s,w){return paint(c,path,null,s,w);}
  function circle(c,x,y,r,f,s,w,ry=r){
    const p=new Path2D();p.ellipse(x,y,r,ry,0,0,TAU);return paint(c,p,f,s,w);
  }
  function diamond(c,x,y,r,f){
    at(c,x,y,0,r/10,()=>paint(c,'M0-12Q1-2 9 0Q1 1 0 12Q-2 2-9 0Q-2-1 0-12Z',f));
  }
  const grain=surface(200);
  {
    const c=grain.getContext('2d'),rand=rng(28);
    for(let i=0;i<24000;i++){
      c.fillStyle=rand()>.47?'rgba(102,61,24,'+rand()*.12+')':'rgba(255,255,245,'+rand()*.22+')';
      c.fillRect(rand()*200,rand()*200,rand()*1.3+.4,rand()*.7+.4);
    }
    for(let i=0;i<86;i++){
      const x=rand()*200,y=rand()*200;
      line(c,'M'+x+' '+y+'l'+(rand()*7-3)+' '+(rand()*4-2),'#7750311a',.47);
    }
  }
  function texture(c,amount=1){
    c.save();c.globalAlpha*=amount;
    c.fillStyle=c.createPattern(grain,'repeat');
    c.fillRect(-380,-270,760,540);c.restore();
  }
  function shadows(c,d=4){
    c.shadowColor='#5f341e4f';c.shadowOffsetX=-1;
    c.shadowOffsetY=d;c.shadowBlur=d*1.8;
  }
  function clearShadow(c){c.shadowColor='transparent';}
  function envelope(c,index){
    const base=paper[index],ink=tint(base,-.34);
    at(c,0,0,-.055,1,()=>{
      const outline=new Path2D('M-274-156 Q-279-155-279-149L-278 149Q-278 155-272 155L274 156Q279 155 279 149L280-150Q280-157 274-157Z');
      shadows(c,6);
      paint(c,outline,linear(c,0,-140,0,145,[tint(base,-.12),base]),ink,1.6);clearShadow(c);
      c.clip(outline);
      line(c,'M-273-150L-272 150 273 150 274-150','#fff9e891',2);
      paint(c,'M-279 156L-28-36Q-3-54 27-36L279 156Z',linear(c,0,-15,0,158,[tint(base,-.07),tint(base,.28)]),ink,1.3);
      line(c,'M-273 155L-26-32M274 155L24-32','#fff5dbbd',2);
      c.save();c.setLineDash([7,5]);line(c,'M-269-135L-268 145 268 146 269-135','#855a3754',1.1);c.restore();
      shadows(c,4);
      paint(c,'M-284-161L-18 43Q-1 55 18 43L284-161Z',linear(c,-15,-164,15,54,[tint(base,.42),tint(base,.08)]),ink,1.6);
      clearShadow(c);
      line(c,'M-275-158L-15 39Q0 50 15 39L275-158','#fff9eaaf',2);
      line(c,'M-251-148L-12 30Q0 38 12 30L251-148Z','#a36a356b',1.8);
      line(c,'M-231-142L-10 23Q0 30 10 23L231-142Z','#99683952',.83);
      // Small printed sunbursts and leaves on the folded corners.
      c.save();c.globalAlpha*=.67;
      for(let side of [-1,1]){
        c.save();c.scale(side,1);
        at(c,238,114,-.72,1,()=>{
          diamond(c,0,0,9,ink);
          line(c,'M0 19Q0 0 22-26M0 19Q0 0-22-26',ink,1.4);
          for(let s of [-1,1]){
            c.save();c.scale(s,1);
            paint(c,'M9-7Q7-19 12-25Q18-19 9-7M14-14Q21-17 29-15Q23-9 14-14M6-1Q14-5 21-1Q16 4 6-1',ink);
            circle(c,23,-29,2.8,ink);circle(c,29,-44,1.4,ink);
            c.restore();
          }
        });
        c.restore();
      }
      c.restore();
      texture(c,.96);
    });
  }

  // Each engraving uses the same positive mask for the brass die, wax relief and dust.
  function engraving(c,index,color){
    const stroke=(d,w=4.2)=>line(c,d,color,w);
    const fill=d=>paint(c,d,color);
    const gem=(x,y,r)=>diamond(c,x,y,r,color);
    const dot=(x,y,r=2.4)=>circle(c,x,y,r,color);
    c.save();c.lineJoin=c.lineCap='round';
    circle(c,0,0,87,null,color,3.6);
    for(let i=0;i<48;i++){
      const a=i*TAU/48;
      if(i%6===0)gem(79*cos(a),79*sin(a),4.1);
      else dot(79*cos(a),79*sin(a),1.45);
    }
    if(index===0){
      // A hare sitting on the bright edge of a crescent.
      fill('M-3-66 C-76-61-95 30-26 59 C11 76 51 55 60 20 C39 47-6 48-31 21 C-56-8-38-48-3-66Z');
      stroke('M-6 37C-24 31-25 10-15-3C-12-7-8-9-5-12 C-17-21-16-30-9-34 C-34-63-23-77-1-39 C-2-70 16-75 11-38 C19-36 24-31 26-26 Q37-22 28-16 Q22-12 11-13 Q9-5 15 0 C23 0 23 11 17 13 L20 27 Q34 30 25 36Z',4.7);
      stroke('M-10 11Q10 5 7 28 Q15 28 16 34 M-11-11Q-2-6 9-10',3.3);
      fill('M-21 9C-34 4-38 21-24 22L-19 19Z');
      dot(16,-27,2.45);gem(42,-36,10);gem(53,-5,6);gem(34,9,5);dot(28,-49);
    }else if(index===1){
      stroke('M-6 21Q12 46 33 55 M-4 36Q-25 26-47 44Q-26 52-4 36 M15 43Q14 19 42 14Q42 39 15 43 M16 41L32 25',3.4);
      at(c,-6,-12,0,.93,()=>{
        stroke('M-12 7C-26-4-6-18 5-8 C10-4 6 4-1 4M4-8C24-12 27 10 8 15C-2 18-9 15-13 12 M-5 16C-41 7-31-28-8-25Q11-32 21-16 M-23-21C-41-22-47 5-34 21Q-21 39 9 29 C26 24 45 4 34-12 Q31-20 17-22 M-37-14Q-34-42-14-43 Q1-58 21-39Q44-35 42-10 M-34 21Q-28 48 2 43 Q34 45 39 16',4.7);
        stroke('M-37-18C-71-25-64 17-34 21M-38 19Q-46 39-26 37 M38-17Q61-23 60 4Q59 31 33 28',4.6);
      });
      gem(-54,-41,5);gem(47,-43,6);gem(58,24,4);gem(-4,54,6);
    }else if(index===2){
      for(let side of [-1,1]){
        c.save();c.scale(side,1);
        stroke('M4-2Q20-38 53-42Q64-42 60-25Q57-3 37 4 C58 17 40 44 28 46Q10 47 4 7Z',5);
        stroke('M6 0Q39-25 50-30M9 2Q24-1 37 4 M23-9L31-26M8 7Q24 13 29 28M4-19Q7-39 17-43',3);
        dot(17,-43,3.5);dot(45,-13,4);dot(31,15,3);dot(17,27,3);
        fill('M32 44Q31 56 25 55Q19 53 25 43Z');
        c.restore();
      }
      circle(c,0,5,5,color,null,0,28);dot(0,-16,5);gem(0,-54,9);gem(0,49,6);
    }else if(index===3){
      stroke('M-54 4L-57-24Q-58-34-51-30L-33-20Q-22-23-11-19L6-32Q13-36 10-24L8-9 C22 10 5 26-22 26 Q-58 26-54 4Z',5);
      stroke('M-44 3Q-39 9-33 3 M-12 3Q-6 9-2 2 M-27 12Q-22 17-19 11Q-16 15-13 11',3);
      fill('M-25 6L-15 6L-20 11Z M-53-25L-43-17L-50-14Z M6-26L-4-18L4-14Z');
      stroke('M11-15Q36-33 54-10 C71 13 49 43 12 44 L-15 44 C-32 42-25 29-15 30 Q22 33 29 15 Q32 6 24 4',5);
      stroke('M-30-18L-27-10M-19-19L-18-12 M39-16L35-8 M48-13L43-5 M31 31L41 36 M39 24L50 27',3.6);
      gem(-19,-47,10);gem(19,-41,6);gem(-45,33,6);
    }else if(index===4){
      at(c,0,1,-.43,1,()=>{
        circle(c,0,0,42,null,color,5.6);
        stroke('M-40-11 C-86-7-82 10-33 13 Q6 16 40 12 C89 6 72-9 41-11',5.2);
        stroke('M-36-20Q-24-26 3-25 M-41-10Q-18-15 24-13M-11 28Q14 26 35 20',3.5);
      });
      gem(-38,-40,10);gem(28,-52,6);gem(48,28,9);gem(33,47,5);dot(-55,-21);dot(-3,54,3);
    }else{
      stroke('M-38 48Q-5 19 34-49M-25 35Q-9 47 21 40M-25 35Q-40 7-37-18 M2 2Q23 1 43-12M-7 13Q-21-8-14-39',4);
      fill('M-37-7Q-54-23-36-42Q-21-19-37-7 M-15-15Q-29-46-10-58Q3-33-15-15 M22-34Q22-56 44-52Q44-34 22-34 M12 2Q46-29 56-12Q48 6 12 2 M-5 41Q28 21 37 41Q17 60-5 41 M-28 30Q-54 29-57 8Q-40 5-28 30 M5-1Q-1-13 4-29Q16-19 5-1 M-8 20Q16 2 36 17Q16 32-8 20');
      gem(-51,-9,6);gem(51,14,6);gem(-14,55,6);dot(46,-31,4.7);
    }
    c.restore();
  }

  function bead(c,idx,x,y,rot,scale=1,soft=0){
    const base=wax[idx];
    at(c,x,y,rot,scale,()=>{
      const prism=new Path2D('M-10-23Q-6-25 0-24L13-22Q18-21 21-14L25-4Q26 0 23 5L17 17Q12 23 7 23L-9 23Q-15 22-19 16L-24 5Q-26 0-24-6L-18-17Q-16-21-10-23Z');
      shadows(c,3);
      if(soft>.02){
        circle(c,0,0,25,linear(c,-16,-25,12,21,[tint(base,.35),base,tint(base,-.2)]),tint(base,-.32),1.1,23);
        clearShadow(c);line(c,'M-18-7Q-13-16-5-17','#fff6e6ab',2);
        return;
      }
      paint(c,prism,tint(base,-.3),tint(base,-.44),1.4);clearShadow(c);
      c.translate(.8,-4);
      const shape=paint(c,prism,linear(c,0,-24,-15,24,[tint(base,.28),base,tint(base,-.09)]),tint(base,-.31),1.1);
      c.save();c.clip(shape);texture(c,.6);c.restore();
      line(c,'M-20-5Q-15-20-9-20L6-19','#fff6deaa',2.6);
      line(c,'M-14-9L-9-15M11 18L16 14','#fff4ea68',1.7);
      circle(c,13,-13,2.1,'#fff9dd8a');
    });
  }

  function stamp(c,x,y,rot,scale,front=false,index=0){
    const edge='#754528';
    at(c,x,y,rot,scale,()=>{
      shadows(c,7);
      const brass=linear(c,-86,0,85,0,['#976034','#d69045','#ffe294','#dea045','#ffc667','#aa692b']);
      paint(c,'M-86 0L-86-20Q-86-42 0-45Q86-43 86-20V2Q85 30 0 33Q-83 33-86 0Z',brass,edge,2.5);
      clearShadow(c);
      line(c,'M-84-7C-75 29 79 30 85-8','#95572f',1.8);
      line(c,'M-85-3C-75 31 78 33 85-4','#ffde82',2);
      circle(c,0,-20,86,linear(c,0,-50,0,-5,['#f3c579','#f4d182','#c78235']),edge,2.4,28);
      circle(c,0,-19,74,null,'#fce5a4',2,21);
      circle(c,0,-23,47,'#9e602f',edge,1.7,16);
      paint(c,'M-42-25Q-30-38-32-54L32-54Q30-36 42-25Q0-11-42-25Z',brass,edge,2);
      const wood=linear(c,-48,0,47,0,['#692c21','#a34d2e','#e49b63','#ba633e','#853826','#5d2a24']);
      const body=paint(c,'M-33-48C-49-50-44-66-30-68C-19-83-23-109-44-134C-78-176-49-214 0-215C49-215 79-175 44-134C24-108 17-92 30-68C43-66 49-51 33-48Q3-39-33-48Z',wood,'#6a3627',2.8);
      c.save();c.clip(body);texture(c,.72);
      for(let i=-5;i<=5;i++){
        const v=i*9;
        line(c,'M'+v+' -212q'+v*.64+' 24 1 70Q'+v*.37+' -97 '+v*.68+' -65','#6d2b203d',1.5);
      }
      c.restore();
      line(c,'M-35-142Q-57-181-28-195M-18-107Q-14-96-18-82','#ffd9a66b',5);
      line(c,'M-30-69Q0-61 30-69','#602719',3);
      line(c,'M-33-65Q-1-57 33-65','#f5b375',2);
      paint(c,'M-35-51Q0-42 35-51L39-42Q0-30-39-42Z',brass,edge,2);
      if(front){
        c.translate(0,11);c.scale(1,.57);
        circle(c,0,0,85,linear(c,0,-82,24,85,['#efbe66','#ffe7a0','#c88a41']),edge,3);
        c.scale(.85,.85);engraving(c,index,'#98602c');
      }
    });
  }
  function brush(c,x,y,idx=0,scale=1){
    const tip=foil[idx]?.[3]||'#d8cabc';
    at(c,x,y,.87,scale,()=>{
      const wood=linear(c,-11,0,11,0,['#63352b','#cc714e','#ad4e3e','#77402b']);
      shadows(c,3);
      paint(c,'M-12-92Q-10-213-5-232Q0-242 5-232Q11-213 12-92Z',wood,'#653b28',1.8);
      clearShadow(c);line(c,'M-5-117L-3-215','#ffd7a279',2.2);
      paint(c,'M-14-101L14-101L18-49L-18-49Z',linear(c,-19,0,19,0,foil[0]),'#835028',1.6);
      line(c,'M-14-96H14M-15-90H15M-17-56H17','#875829',1.5);
      paint(c,'M-18-49Q-30-23-23-2Q-1 7 23-2Q30-22 18-49Z',linear(c,0,-49,0,2,['#714630','#d49861','#ffe8bb',tip]),'#8d512d',1.7);
      for(let i=-4;i<=4;i++)line(c,'M'+i*3+' -46Q'+i*6+' -26 '+i*5+' -4',i%2?'#77391c47':'#fff7d788',1.3);
    });
  }
  // Follow the needle backwards through the wax. Sample the displacement
  // on a coarse grid and interpolate so brushwork also works at print size.
  function pullField(pulls){
    if(!pulls?.length)return null;
    const n=65,field=new Float32Array(n*n*2);
    const moves=[];
    for(const path of pulls)for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
      const d=Math.hypot(dx,dy),steps=Math.ceil(d/10);
      for(let k=1;k<=steps;k++) moves.push([x+dx*k/steps,y+dy*k/steps,dx/steps,dy/steps]);
    }
    moves.reverse();
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const a=(i-32)*5,b=(j-32)*5,id=(j*n+i)*2;
      let x=a,y=b;
      for(let k=0;k<moves.length;k++){
        const m=moves[k],d=(x-m[0])**2+(y-m[1])**2;
        if(d>3600)continue;
        const weight=.89*(1-d/3600)**6;
        x-=weight*m[2];y-=weight*m[3];
      }
      field[id]=x-a;field[id+1]=y-b;
    }
    return (x,y,k)=>{
      const q=x/5+32,r=y/5+32,i=Math.floor(q),j=Math.floor(r);
      const base=(j*n+i)*2+k,a=q-i,b=r-j;
      return (1-b)*(field[base]*(1-a)+field[base+2]*a)+b*(field[base+2*n]*(1-a)+field[base+2*n+2]*a);
    }
  }
  function coloredWax(s){
    const canvas=surface(520),ctx=canvas.getContext('2d');
    const warp=pullField(s.pulls);
    const data=ctx.createImageData(520,520),pixels=data.data;
    const colors=s.beads.map(([x,y,idx])=>{
      const n=parseInt(wax[idx].slice(1),16);
      return [x*1.43,y*1.43,n>>16,(n>>8)&255,n&255];
    });
    const seed=s.seed*.001,rand=rng(s.seed);
    // Backward flow through the heated wax. The two closest beads supply each vein.
    for(let j=0;j<520;j++){
      const sy=(j-260)*.59;
      for(let i=0;i<520;i++){
        const sx=(i-260)*.59;
        if(sx*sx+sy*sy>151*151)continue;
        const x=warp?sx+warp(sx,sy,0):sx,y=warp?sy+warp(sx,sy,1):sy;
        const rad=Math.sqrt(x*x+y*y);
        const a=.13+sin(seed)*.42+(2.4+.52*sin(seed))*(1-rad/148)+.15*sin(x*.08+seed+y*.05)+.08*cos(rad*.19+seed);
        const u=x*cos(a)-y*sin(a)+8*cos(y*.09+x*.047),v=y*cos(a)+x*sin(a)+8*sin(x*.053-y*.08);
        let d1=Infinity,d2=Infinity,p,q;
        for(const b of colors){
          const d=(b[0]-u)**2+(b[1]-v)**2;
          if(d<d1){d2=d1;q=p;d1=d;p=b;}
          else if(d<d2){d2=d;q=b;}
        }
        const k=(j*520+i)*4;
        let weight=0;
        if(q){
          const d=(Math.sqrt(d2)-Math.sqrt(d1));
          weight=.46*Math.exp(-d*.079)+.21*Math.exp(-((d-21)**2)*.065);
        }else q=p;
        const ripple=5*sin(rad*.19+.02*d1**.54+seed)+2.4*cos(u*.37+v*.21);
        const grain=(rand()-.5)*10+ripple;
        for(let n=0;n<3;n++) pixels[k+n]=p[n+2]*(1-weight)+q[n+2]*weight+grain;
        pixels[k+3]=255;
      }
    }
    ctx.putImageData(data,0,0);
    return canvas;
  }
  function waxShape(s){
    const p=new Path2D(),seed=s.seed*.05;
    for(let i=0;i<360;i++){
      const a=TAU*i/360;
      let radius=120+4*cos(3*a+seed)+6*sin(5*a-seed)+3.3*cos(8*a+seed*2)+2*sin(13*a-seed)+.7*sin(19*a+seed);
      for(const b of s.beads){
        const d=hypot(b[0]-100*cos(a),b[1]-100*sin(a));
        radius+=min(4,32/s.beads.length)*Math.exp(-d*d/2400);
      }
      radius=max(radius,108);
      p.lineTo(cos(a)*radius,sin(a)*radius);
    }
    p.closePath();return p;
  }
  const cache=new WeakMap();
  function layers(s,impressed){
    let l=cache.get(s);
    const key=JSON.stringify([s.beads,s.pulls]);
    if(!l||l.key!==key){
      const pool=surface(620),c=pool.getContext('2d'),path=waxShape(s);
      c.translate(310,310);c.scale(2,2);
      const marble=coloredWax(s);
      shadows(c,10);
      c.translate(0,6);paint(c,path,'#7d372d','#713224',2);c.translate(0,-6);clearShadow(c);
      c.save();c.clip(path);
      c.drawImage(marble,-153.4,-153.4,306.8,306.8);
      c.fillStyle=linear(c,-40,-116,42,125,['#fff9df65','#fff2d800','#57211e4f']);c.fillRect(-150,-150,300,300);
      // The bevel follows the same irregular perimeter as the colored layer.
      c.save();c.translate(0,-5);line(c,path,'#48132045',11);c.restore();
      c.save();c.translate(1,6);line(c,path,'#fff1ce73',6);c.restore();
      c.save();c.translate(2,7);c.setLineDash([21,60,39,99,7,50]);line(c,path,'#fffbeb99',3);c.restore();
      line(c,path,'#4c171d5c',4);
      texture(c,.6);c.restore();
      line(c,path,'#6c352eb8',1.6);
      l={pool,key};cache.set(s,l);
    }
    if(impressed&&l.index!==s.stamp){
      const base=surface(620),c=base.getContext('2d');
      c.drawImage(l.pool,0,0);c.translate(310,310);c.scale(2,2);
      circle(c,0,2,100,'#2c060d30','#602a29aa',2.4);
      circle(c,0,0,97,null,linear(c,0,-97,0,97,['#5718219a','#6c2c3420','#fff6c88c']),4.5);
      circle(c,0,0,101,null,linear(c,0,-97,0,97,['#fff3ccc9','#f8cf8414','#681e237f']),2);
      const mask=surface(420),m=mask.getContext('2d');
      m.translate(210,210);m.scale(2,2);engraving(m,s.stamp,'#fff');
      c.save();c.translate(1.2,3);engraving(c,s.stamp,'#450c17ac');c.restore();
      c.save();c.translate(-.5,-1);engraving(c,s.stamp,'#fff1cc88');c.restore();
      engraving(c,s.stamp,'#f2b58a50');
      l.base=base;l.mask=mask;l.index=s.stamp;l.paint=surface(420);l.sheen=surface(420);l.strokes=null;
    }
    return l;
  }
  function dust(l,s){
    if(l.strokes===s.strokes&&l.count===s.strokes.length&&l.len===s.strokes.at(-1)?.length)return;
    const c=l.paint.getContext('2d');c.save();c.clearRect(0,0,420,420);
    c.translate(210,210);c.scale(2,2);c.lineJoin=c.lineCap='round';
    for(const stroke of s.strokes){
      const [idx,x,y]=stroke;
      c.globalCompositeOperation=idx===5?'destination-out':'source-over';
      const color=idx===5?'black':linear(c,-67,-86,36,115,foil[idx]);
      if(x===undefined)c.fillStyle=color,c.fillRect(-105,-105,210,210);
      else{
        const p=new Path2D();p.moveTo(x,y);p.lineTo(x+.01,y);
        for(let i=3;i<stroke.length;i+=2)p.lineTo(stroke[i],stroke[i+1]);
        line(c,p,color,idx===5?39:49);
      }
    }
    c.restore();c.save();c.globalCompositeOperation='destination-in';c.drawImage(l.mask,0,0);c.restore();
    l.strokes=s.strokes;l.count=s.strokes.length;l.len=s.strokes.at(-1)?.length;
  }
  function seal(c,s,impressed,light=0){
    const l=layers(s,impressed);
    c.drawImage(impressed?l.base:l.pool,-155,-155,310,310);
    if(!impressed)return;
    if(light){
      const x=max(-135,min(light,135));
      circle(c,0,0,98,linear(c,x-50,-20,x+50,12,['#fff2c500','#fff1c72e','#fff2c500']));
    }
    if(!s.strokes.length)return;
    dust(l,s);
    const m=l.sheen.getContext('2d');
    m.clearRect(0,0,420,420);m.drawImage(l.paint,0,0);
    m.save();m.globalCompositeOperation='source-atop';
    m.fillStyle=linear(m,125+light*2,125,210+light*2,170,['#fffcec00','#fffee6d4','#fffbea00']);
    m.fillRect(0,0,420,420);m.restore();
    c.drawImage(l.sheen,-105,-105,210,210);
  }
  function scene(c,s,fx={}){
    const {melt=0,press=0,lift=0,tip=null,light=0,fall=null}=fx;
    const poured=s.step>0||melt>0;
    c.save();
    if(fx.tall)c.scale(.726,1.27);
    envelope(c,s.paper);c.restore();
    function restingStamp(){
      if(fx.tall)stamp(c,140,-101,-.28,.69,true,s.stamp);
      else stamp(c,183,28,.41,.9,true,s.stamp);
    }
    if(!poured||melt<1&&s.step===0){
      c.save();c.globalAlpha*=1-melt;
      c.setLineDash([4,7]);circle(c,0,0,104,'#fff9de4d','#9555378f',1.6);c.restore();
      if(!s.beads.length)line(c,'M-10 0H10M0-10V10','#995b41a8',3);
      s.beads.forEach(([x,y,color,rotation],i)=>{
        const f=fall&&i===s.beads.length-1?fall:0;
        bead(c,color,x*(1-melt*.72),y*(1-melt*.72)-f*54,rotation*(1-melt)+f,.98+melt*1.27-f*.23,melt);
      });
      if(melt<.5){
        c.save();c.globalAlpha*=1-melt*2;
        restingStamp();
        c.restore();
      }
    }
    if(poured){
      c.save();if(s.step===0)c.globalAlpha*=min(1,melt*2);
      at(c,0,0,0,s.step===0?.4+melt*.53:s.step===1?.93+press*.07:1,()=>seal(c,s,s.step>=2,light));
      c.restore();
    }
    if(s.step===1||lift){
      c.save();
      if(lift)c.globalAlpha*=lift;
      if(press||lift){
        const y=lift?(-105*(1-lift)):(-24*(1-press));
        c.save();c.globalAlpha*=.36;
        circle(c,0,10,93,'#48261c',null,0,75);c.restore();
        c.save();c.scale(1,fx.tall?.95:.73);
        stamp(c,lift?(1-lift)*128:0,y,.08,1.05);c.restore();
      }else restingStamp();
      c.restore();
    }
    if(s.step===2&&!lift){
      if(tip)brush(c,tip.x,tip.y,s.foil);
      else if(fx.tall)at(c,116,-58,-.64,.53,()=>brush(c,0,0,s.foil));
      else at(c,144,59,-.78,.79,()=>brush(c,0,0,s.foil));
    }
  }

  function option(c,step,i){
    c.save();c.translate(c.canvas.width/2,c.canvas.height/2);c.scale(c.canvas.width/100,c.canvas.height/100);
    c.lineJoin=c.lineCap='round';
    if(step===0)bead(c,i,0,3,[.26,-.18,.3,-.36,.22,-.15][i],1.35);
    if(step===1){
      circle(c,0,3,43,'#ad6b32','#74482b',2);
      circle(c,0,0,42,linear(c,-22,-40,22,40,['#ffc975','#fff0b7','#d79a44']),'#926133',2);
      c.scale(.44,.44);engraving(c,i,'#724122');
    }
    if(step===2){
      if(i===5){
        at(c,0,0,.67,1,()=>{
          paint(c,'M-20-30Q-20-36-14-36H14Q20-36 20-30V30Q20 36 14 36H-14Q-20 36-20 30Z','#e79885','#864b38',2);
          paint(c,'M-20-10H20V22H-20Z','#f6dfb8','#864b38',2);
          line(c,'M-20-3H20M-20 15H20','#b38150',1.6);
        });
      }else{
        circle(c,0,4,41,'#ba8450','#966030',1.7);
        circle(c,0,0,41,'#fee0a5','#8e602f',1.8);
        circle(c,0,0,35,linear(c,-18,-34,20,27,foil[i]),'#a16b41',2);
        const rand=rng(15);
        for(let j=0;j<125;j++){
          const a=rand()*TAU,d=rand()*32;
          circle(c,d*cos(a),d*sin(a),rand()*1.7,rand()<.5?'#fff8dbb0':'#73421950');
        }
        diamond(c,11,-11,13,'#fffefa');diamond(c,-13,2,7,'#fffefa');
      }
    }
    if(step===3){
      const base=paper[i];
      at(c,0,0,-.09,1,()=>{
        paint(c,'M-38-25H38V26H-38Z',base,tint(base,-.44),2.2);
        line(c,'M-37 25L0-3L37 25',tint(base,-.35),2);
        paint(c,'M-38-25L0 7L38-25Z',tint(base,.3),tint(base,-.41),2.1);
        circle(c,0,3,6,'#ae4a3e','#874137',1.2);
      });
    }
    c.restore();
  }
  return {surface,grain,texture,scene,option,stamp,brush,bead,diamond,seal};
})();
