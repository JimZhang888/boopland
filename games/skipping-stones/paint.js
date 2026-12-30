const Lake = (() => {
  'use strict';
  const canvas=document.querySelector('#lake'), c=canvas.getContext('2d'), bg=document.createElement('canvas');
  const art={}, motifs=['lotus','leaf','boat'];
  const ready=Promise.all(['hold','throw','clap','tide','jade','sun',...motifs].map(id=>{
    const im=art[id]=new Image();
    im.src='assets/'+id+'.webp';
    return im.decode();
  }));
  const palettes=[
    ['#e1efdc','#b6e2d7','#81c8bf','#336f6b','#fdfaed'],
    ['#fbedd2','#e4ddbd','#a3cbc4','#596f61','#fff9e7'],
    ['#f8d5b5','#eed4c5','#bdbdd1','#785970','#fff7e2']
  ];
  let w,h,dpr,side,unit,span,base,cross,size,ink,light,theme,field,still;
  const TAU=Math.PI*2;
  const view={};
  function resize(level){
    field=level;
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;
    side=w>h*1.08;
    dpr=Math.min(2,devicePixelRatio||1);
    canvas.width=bg.width=Math.round(w*dpr);canvas.height=bg.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    c.lineCap=c.lineJoin='round';
    still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    span=side?w:h;
    unit=span*(side?.755:.71)/40;
    base=span*(side?.185:.81);
    cross=Math.min((side?h:w)*.028,unit*1.34);
    size=Math.max(52,Math.min(184,span*(side?.154:.21),(side?h:w)*.38));
    theme=palettes[level.site];ink=theme[3];light=theme[4];
    Object.assign(view,{side,w,h,swipe:Math.min(span*.38,235),origin:at(0,0),still});
    paper();
  }
  // Compress lateral distance only near the shore to keep extreme curves visible.
  function at(x,y){
    const bend=Math.abs(x)<=7?x:Math.sign(x)*(7+7*(1-Math.exp(-(Math.abs(x)-7)/7)));
    return side?[base+y*unit,.54*h+bend*cross]:[.5*w+bend*cross,base-y*unit];
  }
  function paper(){
    const g=bg.getContext('2d');
    g.setTransform(dpr,0,0,dpr,0,0);
    let seed=578;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
    const wash=g.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,theme[0]);wash.addColorStop(.59,theme[1]);wash.addColorStop(1,theme[2]);
    g.fillStyle=wash;g.fillRect(0,0,w,h);g.lineCap='round';
    for(let i=0;i<370;i++){
      const x=rand()*w,y=rand()*h,a=rand()*w*.22,b=rand()*Math.min(w,h)*.044;
      g.beginPath();g.moveTo(x-a,y);g.quadraticCurveTo(x-a*.15,y-b,x+a,y);
      g.quadraticCurveTo(x+.3*a,y+b*.35,x-a,y);
      g.fillStyle=rand()<.5?'#fffdf31d':theme[2]+'17';g.fill();
    }
    // Water measure. Marks remain on the water as the trajectory changes.
    g.textAlign='center';g.textBaseline='middle';g.font='italic 600 '+Math.max(12,Math.min(17,w/48))+'px Georgia';
    g.strokeStyle=ink+'96';g.fillStyle=ink;
    for(let i=0;i<=40;i++){
      const [x,y]=at(0,i), t=i%5?4:9;
      g.beginPath();
      if(side){g.moveTo(x,h-5);g.lineTo(x,h-5-t)}
      else{g.moveTo(5,y);g.lineTo(5+t,y)}
      g.stroke();
      if(i>0&&i%10===0)g.fillText(i+' m',side?x:33,side?h-25:y);
    }
    if(Math.abs(field.flow)>1.2){
      let [x,y]=at(0,13);
      g.setLineDash([10,7,2,7]);g.beginPath();
      g.moveTo(side?x:0,side?0:y);g.lineTo(side?x:w,side?h:y);g.stroke();
    }
  }
  function ellipse(x,y,a,b,color,weight=1,fill=null,rot=0){
    c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=weight;c.strokeStyle=color;c.stroke()}
  }
  function line(pts,color,width=1,dash=[]){
    c.beginPath();c.setLineDash(dash);
    for(const p of pts)c.lineTo(...p);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([]);
  }
  function sprite(id,x,y,width,angle=0){
    const im=art[id];if(!im.naturalWidth)return;
    const height=width*im.naturalHeight/im.naturalWidth;
    c.save();c.translate(x,y);c.rotate(angle);c.drawImage(im,-width/2,-height/2,width,height);c.restore();
  }
  function glints(time){
    const n=Math.min(65,Math.ceil(w*h/6700));
    for(let i=0;i<n;i++){
      const x=(i*137.508%100)/100*w,y=(i*73.14%99)/100*h;
      let dx=Math.cos(.92*time+i*31)*4, len=6+(i*19)%28;
      c.globalAlpha=.46+.32*Math.sin(i+time*1.25);
      line([[x+dx,y],[x+len*.55+dx,y+1],[x+len+dx,y-1]],i%4?light:ink+'55',1.6);
      if(!(i%3))line([[x+dx+5,y+5],[x+dx+len*.65,y+4]],light,1);
    }
    c.globalAlpha=1;
    if(!field.flow)return;
    for(let i=0;i<5;i++){
      const depth=[5,12,17,25,33][i], sign=Math.sign(field.flow)*(depth>13&&Math.abs(field.flow)>1.2?-1:1);
      const [x,y]=at(0,depth);
      const offset=sign*7*Math.sin(time*1.5+i);
      c.save();c.translate(side?x:w*(i%2?.235:.80)+offset,side?h*(i%2?.20:.76)+offset:y);
      c.rotate((side?Math.PI*.5:0)+(sign<0?Math.PI:0));
      line([[-15,0],[10,0]],ink+'a8',1.6);
      line([[4,-5],[11,0],[4,5]],ink+'a8',1.6);
      line([[-22,4],[-7,4]],ink+'82');c.restore();
    }
  }
  function crossMark(x,y,r,color){
    for(const i of [-1,1])line([[x-r,y-i*r],[x+r,y+i*r]],color,2.5);
  }
  function target(g,hit,time){
    const [x,y]=at(g.x,g.y), r=g.r;
    const color=hit?'#246b45':'#b6482a';
    for(let f of (g.end?[1,.8,.5]:[1,.5])){
      let pts=Array.from({length:65},(_,j)=>at(g.x+r*f*Math.cos(TAU*j/64),g.y+r*f*Math.sin(TAU*j/64)));
      c.beginPath();for(let p of pts)c.lineTo(...p);
      c.fillStyle=hit?'#d6f09775':'#fff5c166';c.fill();
      if(f===1)line(pts,light,5);
      line(pts,color,f===1?2.35:1.35,f===.5?[2,3]:[]);
    }
    const m=Math.min(53,Math.max(25,unit*3.4)), k=(side?cross:unit)*r;
    sprite(motifs[field.site],x,y-k-m*.28+1.2*Math.sin(time*2),m);
    if(hit){
      const a=x+(side?unit:cross)*r+8;
      ellipse(a,y,8,8,color,1.3,light);
      line([[a-4,y],[a-1,y+3],[a+4,y-3]],color,2.1);
    }
    else if(g.end)crossMark(x,y,3,color);
  }
  function landmark(time,state){
    if(field.targets.length)return;
    const depth=field.m|| (field.free?30:field.n*1.66+14);
    const [x,y]=at(0,depth), m=Math.min(94,size*.67);
    if(field.m){
      line([[side?x:45,side?15:y],[side?x:w-14,side?h-37:y]],'#a05132',1.8,[6,7]);
    }
    const a=side?x:w*.78,b=side?h*.27:y;
    ellipse(a,b+m*.22,m*.64,m*.14,ink+'7e',1.4,'#ffffff44');
    ellipse(a,b+m*.22,m*.80,m*.19,light,1.4);
    sprite(motifs[field.site],a,b+Math.sin(time*2)*1.5,m);
    if(field.n){
      const n=state.count||0, sep=Math.min(19,(w*.48)/field.n);
      for(let i=0;i<field.n;i++){
        const xx=w-18-(field.n-1-i)*sep;
        ellipse(xx,18,6.5,6.5,ink,1.35,i<n?'#ffcf63':light);
        if(i<n)line([[xx-3,18],[xx,21],[xx+4,15]],ink,1.45);
      }
    }
  }
  function ripple(x,y,age,p,hit){
    const duration=1.26;
    if(age<0||age>duration)return;
    const f=age/duration, big=Skim.clamp(size/107,.68,1.3)*(p.sink?1.22:1);
    c.save();c.translate(x,y);c.scale(big,big);
    for(let j=0;j<3;j++){
      const t=f-j*.13;if(t<0)continue;
      c.globalAlpha=(1-t)*(1-f*.6);
      const r=5+(1-(1-t)**2)*54;
      ellipse(0,0,r,r*.35,hit?'#cf7929':ink,1.7,j?'#ffffff1e':'#c1f5ef44',.015*j);
      ellipse(1,-1,r*.96,r*.35,light,2.1);
    }
    if(age<.56&&!still){
      const a=age/.56;
      c.globalAlpha=1-a*a;
      const crest=Math.sin(Math.pow(a,.56)*Math.PI)*(p.sink?34:28);
      c.beginPath();c.moveTo(-15,1);
      for(let j=0;j<5;j++){
        const u=-15+j*6;
        c.quadraticCurveTo(u+4+j-2, -crest*(j%2?.72:1.66),u+6,-2);
      }
      c.quadraticCurveTo(1,6,-15,1);c.fillStyle='#87d6d3';c.fill();c.strokeStyle='#fffff0';c.lineWidth=2;c.stroke();
      for(let j=0;j<10;j++){
        const speed=57+Math.sin(j*23+p.y)*21, u=a*Math.cos(j*2.51)*speed, v=-a*(1-a)*(95+65*Math.cos(j*3+p.y));
        ellipse(u,v,2.2+j%2,4.8,light,1.1,hit?'#ffc66b':'#59afbe',u*.02);
        ellipse(u+.6,v-1.3,.86,1.5,null,0,light,u*.02);
      }
    }
    c.restore();
  }
  function arrow(start,end){
    const [x,y]=end,a=Math.atan2(y-start[1],x-start[0]);
    c.save();c.translate(x,y);c.rotate(a);
    line([[-11,-7],[0,0],[-11,7]],'#ab5029',3);c.restore();
  }
  function scene(state,time){
    if(!field)return;
    if(still)time=0;
    c.drawImage(bg,0,0,w,h);glints(time);landmark(time,state);
    const {mode,pts,score,t,stone,drag,ghost}=state;
    const moving=mode==='flight', done=mode==='done', aiming=mode==='aim', idle=mode==='idle';
    const [x0,y0]=at(0,0), ox=x0-size*(side?.65:.76), oy=y0+size*(side?.08:.30);
    ellipse(ox,oy+size*.375,size*.43,size*.074,ink+'55',1.1,'#67776528');
    ellipse(ox,oy+size*.375,size*.54,size*.096,light,1.35);
    const pose=done&&score.win?'clap':moving||done?'throw':'hold';
    sprite(pose,ox,oy,size);
    if(pose==='hold'&&stone)sprite(Skim.stones[stone].id,ox-size*.193,oy-size*.012,size*.29);
    field.targets.forEach((g,i)=>{
      const m=score?.marks[i];
      target(g,m?.hit&&(aiming||done||pts[m.index].time<=t),time);
    });
    if(idle||aiming){
      const r=Math.min(31,size*.215)+2*Math.sin(time*3);
      ellipse(x0,y0,r+5,r+5,light,1.6,'#fffee854');
      ellipse(x0,y0,r,r,ink,1.6,'#fff8e9df');
      sprite(Skim.stones[stone].id,x0,y0,r*1.83);
    }
    if(ghost&&idle)for(const p of ghost){
      const [x,y]=at(p.x,p.y);ellipse(x,y,3,2,ink+'70',1.4);
    }
    if(idle){
      let from=at(0,Math.max(2.25,(Math.min(31,size*.215)+11)/unit)), end=at(0,Math.min(10,(field.targets[0]?.y||15)-3.7)+Math.sin(time*2)*.48);
      line([from,end],'#fffbdf',5);line([from,end],'#ab5029',2.5,[5,5]);arrow(from,end);
    }
    if(aiming){
      line(drag.raw,light,5);line(drag.raw,'#be6238',2.25);
      const last=drag.raw.at(-1);
      ellipse(...last,9,9,'#985234',1.6,'#fff3c0b0');
    }
    if(!pts)return;
    const q=Skim.sample(pts,t);
    const path=[at(0,0)];
    pts.forEach((p,i)=>{
      if(moving&&p.time>t)return;
      const [x,y]=at(p.x,p.y), hit=score.marks.some(m=>m.index===i&&m.hit);
      path.push([x,y]);
      if(!aiming)ripple(x,y,t-p.time,p,hit);
      if(hit&&!aiming&&t-p.time<.8&&!still){
        const u=(t-p.time)/.8;
        for(let j=0;j<7;j++){
          const a=j*TAU/7,b=(.55+u)*Math.min(48,size*.36);
          const dx=x+b*Math.cos(a),dy=y+b*Math.sin(a),s=(1-u)*5;
          line([[dx-s,dy],[dx+s,dy]],'#c87117',1.9);
          line([[dx,dy-s*1.5],[dx,dy+s*1.5]],'#fffcec',2.1);
        }
      }
    });
    if(moving)path.push(at(q.x,q.y));
    line(path,ink+'ba',1.6,[3,5]);
    for(let i=0;i<pts.length;i++){
      const p=pts[i];if(moving&&p.time>t)break;
      const [x,y]=at(p.x,p.y);
      if(p.flip){
        ellipse(x,y,11,11,light,3,'#c5552b');
        c.save();c.font='bold 15px Georgia';c.fillStyle='#fff9ea';c.textAlign='center';
        c.fillText('S',x,y+5);c.restore();continue;
      }
      if(p.sink){crossMark(x,y,5.5,light);crossMark(x,y,4.5,'#96422a')}
      else ellipse(x,y,4.2,4.2,ink,1.5,light);
    }
    if(!moving)return;
    if(q.index<pts.length){
      const [x,y]=at(q.x,q.y);
      const scale=Skim.clamp(size*.28,20,46)*(1-q.y*.009);
      const rise=q.z*Math.min(81,size*.55);
      ellipse(x,y,scale*.46,scale*.13,null,0,'#22485142');
      if(!still){
        const tail=[];
        for(let i=6;i>=0;i--){
          const b=Skim.sample(pts,Math.max(0,t-i*.02)), [xx,yy]=at(b.x,b.y);
          tail.push([xx,yy-b.z*Math.min(81,size*.55)]);
        }
        line(tail,'#fffef2b3',3);
      }
      sprite(Skim.stones[stone].id,x,y-rise,scale,.21+.26*Math.sin(t*(14+Math.abs(state.g.spin)*27)));
    }
    if(q.index>0){
      const p=pts[q.index-1], age=t-p.time;
      if(!p.sink&&age<.39){
        const [x,y]=at(p.x,p.y);
        c.save();c.textAlign='center';c.font='bold '+Math.min(30,size*.29)+'px Georgia';
        c.lineWidth=4;c.strokeStyle=light;c.fillStyle=ink;
        const nx=x+(side?-19:23),ny=Math.max(29,y-21-age*46);
        c.strokeText(q.index,nx,ny);c.fillText(q.index,nx,ny);
        c.restore();
      }
    }
  }
  return {view,resize,ready,scene};
})();