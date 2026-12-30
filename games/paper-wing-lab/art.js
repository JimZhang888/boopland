// The wings share the nose, spine and tail hinges. Local units are for drawing only.
const WingArt=(()=>{
  'use strict';
  const teal='#48776d',ink='#635943',gold='#c37344';
  function context(canvas){
    const {width:w,height:h}=canvas.getBoundingClientRect(),k=Math.min(3,devicePixelRatio||1);
    const W=Math.round(w*k),H=Math.round(h*k);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    const c=canvas.getContext('2d');
    c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h);
    c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.font='12px Segoe UI, sans-serif';
    return {c,w,h};
  }
  function path(c,p,fill,stroke=ink,l=1.5,dash=[]){
    const shape=new Path2D(p);
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.setLineDash(dash);c.stroke(shape);c.setLineDash([])}
  }
  function plane(c,d,x,y,w,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w/320,w/320);
    const f=d.fold,span=48+12*d.wing,tip=170-f*9,y1=-span+10,y2=span+3,tab=11*d.tail;
    const [light,dark,deep]=[['#fffdf5','#efd9d6','#c69380'],['#e1f1d9','#88bbad','#52857d'],['#ffe8b6','#deab70','#b27b4b']][d.paper];
    function gradient(a,b){
      const g=c.createLinearGradient(-15,a,5,b);g.addColorStop(0,light);g.addColorStop(1,dark);return g;
    }
    const back='M-155 '+y1+' L'+tip+' 0 -116 7Z';
    path(c,back,gradient(y1,0),ink,2);
    path(c,'M-155 '+y1+'l18 4L-97 3 -116 7Z','#e5915a');
    path(c,'M-128 '+(y1+7)+' L-90 1',null,'#fff9de',5);
    path(c,'M-98 '+(y1*.8)+' L-70 0',null,deep,1,[4,4]);
    path(c,'M-155 '+y1+'l-21 '+(-tab+3)+'L-136 '+(10-tab)+' -116 7Z',dark);
    path(c,'M-116 7L'+tip+' 0 -78 64Z',deep,ink,2);
    path(c,'M-106 9L'+tip+' 0 -81 51Z','#efc58c');
    path(c,'M-87 12L'+tip+' 0 -72 65Z',deep);
    path(c,'M-87 12L'+tip+' 0 -33 '+y2+'Z',gradient(7,y2),ink,2.2);
    path(c,'M-87 12L-66 11 -16 '+(y2*.92)+' -33 '+y2+'Z','#ea9864');
    path(c,'M-58 11 L-8 '+(y2*.88),null,'#fff5dc',5);
    path(c,'M-51 11 L-1 '+(y2*.84),null,deep);
    path(c,'M-87 12L-108 '+(17-tab)+' -54 '+(y2+7-tab)+' -33 '+y2+'Z',dark,ink,1.7);
    path(c,'M-116 7 L'+tip+' 0 -87 12 -73 65 -80 65Z','#ffebbf');
    path(c,'M-82 14 L'+(tip-13)+' 1M-148 '+(y1+3)+'L'+(tip-28)+' -4',null,'#fffcde',2);
    if(f)path(c,'M'+(tip-49)+' -9 L'+(tip-25)+' 10M'+(tip-43)+' -8L'+(tip-21)+' 8',null,deep,1.3);
    if(f===2)path(c,'M'+(tip-68)+' -12L'+(tip-38)+' 15',null,deep,1.2,[3,3]);
    for(let i=0;i<6;i++)path(c,'M'+(-78+i*4)+' 17l8 11M'+(-117+i*4)+' 1l-6 -10',null,'#76573860',1);
    path(c,'M-9 20l7 5 10 -5 -2 8 5 6 -10 1 -7 8 -1 -8 -9 -1 8 -7Z','#f9da86','#966d37',1.2);
    for(let k=0;k<d.clip;k++){
      c.save();c.translate(104-41*k,5);c.rotate(-.22);
      const clip='M-7 2H6 C14 2 14 -6 6 -6 H-11 C-22 -6 -22 9 -11 9 H12 C26 9 26 -11 12 -11 H-9';
      path(c,clip,null,'#554d43',5);path(c,clip,null,'#fff3ca',2.4);c.restore();
    }
    c.restore()
  }
  function sample(canvas,d){
    const {c,w,h}=context(canvas);
    if(w>1)plane(c,d,w*.52,h*.5,Math.min(w*.83,h*1.45),-.24)
  }
  function ring(c,x,y,r,hit){
    c.save();c.translate(x,y);c.scale(Math.max(.35,Math.min(.67,10/r)),1);
    c.beginPath();c.ellipse(0,0,r,r,0,0,7);
    c.strokeStyle=hit?teal:'#b75e37';c.lineWidth=5;c.stroke();
    c.setLineDash([r*.3,r*.5]);c.lineWidth=3;c.strokeStyle='#ffefc7';c.stroke();c.restore();
    if(hit){c.fillStyle=teal;c.font='bold 15px sans-serif';c.fillText('✓',x,y-r-4)}
  }
  function chart(canvas,{m,run,mark,ref,d,v,a,elapsed,phase,drag}){
    const {c,w,h}=context(canvas);
    if(w<5||h<5)return;
    // The terminal sample can be a partial step. Its index is not always floor(t*40).
    const ready=phase==='ready',done=phase==='done',p=done?run.trace[run.trace.length-1]:run.trace[Math.min(run.trace.length-1,Math.floor(elapsed*40))];
    const x0=Math.min(43,w*.105),floor=h-25;
    const X=Math.max(10,(m.mode==='distance'?m.goal*1.24:m.mode==='land'?m.goal+m.tolerance:0),...m.gates.map(g=>g.x+1),ref?.x||0,!ready?Math.max(run.x,run.baseline?.x||0):0);
    const Y=Math.max(3.4,...m.gates.map(g=>g.y+g.r),ref?.apex||0,!ready?Math.max(run.apex,run.baseline?.apex||0):0);
    const sx=(w-x0*2)/X,sy=(floor-Math.min(33,h*.16))/Y;
    const x=n=>x0+n*sx,y=n=>floor-n*sy;
    let dx=[1,2,5,10,20].find(n=>n*sx>38)||20;
    for(let i=0;i<=X;i+=dx){
      const u=x(i);
      path(c,'M'+u+' 1V'+floor,null,'#967f541e',1,[4,5]);
      path(c,'M'+u+' '+floor+'v6',null,'#8c8d72',1.2);
      c.fillStyle='#727762';c.fillText(i+(i?'':' m'),u,h-6)
    }
    for(let i=1;i<=Y;i+=Math.ceil(27/sy)){
      path(c,'M'+x0+' '+y(i)+'H'+(w-x0),null,'#967f541c',1,[4,5]);
      c.fillStyle='#83866d';c.fillText(i+'m',x0*.45,y(i)+4)
    }
    path(c,'M9 '+floor+'q'+(w*.42)+' -1 '+(w-18)+' 0',null,'#8e8b71',1.5);
    const gust=m.env.thermal;
    if(gust&&gust[0]<X){
      const u=x(gust[0]),dir=gust[2]>0?-1:1;
      const g=c.createLinearGradient(u-sx*gust[1],0,u+sx*gust[1],0);
      g.addColorStop(0,'#fff0');g.addColorStop(.5,'#bdddd070');g.addColorStop(1,'#fff0');
      c.fillStyle=g;c.fillRect(0,0,w,floor);
      for(let i=0;i<3;i++){
        c.save();c.translate(u+(i-1)*13,floor*(.6-(i%2)*.17));c.scale(1,dir);
        path(c,'M0 -13Q-5 0 0 13 M-6 8L0 13 4 6',null,'#5c988480',2);c.restore()
      }
    }
    if(['distance','land'].includes(m.mode)){
      const u=x(m.goal),isLand=m.mode==='land';
      c.save();c.translate(u,floor);
      if(isLand)for(const [k,color] of [[1,'#eed6b4'],[.6,'#e8ae75'],[.25,'#ad5b3d']]){
        c.fillStyle=color;c.fillRect(-m.tolerance*sx*k,-8,m.tolerance*sx*k*2,12)
      }
      path(c,'M0 0 L-.7 -42',null,ink,2);
      path(c,'M0 -41 Q10 -44 24 -34L0 -26Z','#e88b57','#ac623f',1.5);
      path(c,'M6 -40L7 -30',null,'#fff3c9',4);c.restore();
      if(!isLand){
        c.fillStyle=gold;c.font='16px sans-serif';c.fillText('★',x(m.goal*1.23),floor-5)
      }
    }
    const trace=(r,limit,color,style)=>{
      c.beginPath();for(const pt of r.trace){if(pt.t>limit+.0001)break;c.lineTo(x(pt.x),y(pt.y))}
      c.strokeStyle=color;c.lineWidth=2.2;c.setLineDash(style);c.stroke();c.setLineDash([])
    }
    if(ref)trace(ref,Infinity,'#b78768',[5,6]);
    if(!ready){
      if(run.baseline&&!ref)trace(run.baseline,Infinity,'#b78768',[5,6]);
      trace(run,elapsed,teal,[]);
      if(run.baseline){
        const start=run.trace[Math.floor(run.brake*40)];
        c.save();c.translate(x(start.x),y(start.y));
        path(c,'M-6 -14L0 -3 6 -14Z','#d96330','#fff9ed',1.5);c.restore()
      }
    }
    m.gates.forEach((g,i)=>ring(c,x(g.x),y(g.y),g.r*sy,mark.hits[i]&&p.x>=g.x));
    if(ready){
      const beforeRing=m.gates.length?Math.max(44,m.gates[0].x*sx-14):Infinity;
      const size=Math.min(w*(m.mode==='rings'?.29:.42),floor*(a>28?.8:1.03),330,beforeRing),u=x0+size*.47,b=Math.min(floor-size*.4,Math.max(size*.41,y(1.55)));
      if(drag){
        const theta=a*Math.PI/180,len=Math.min(w*.49,200)*(v/10);
        c.save();c.translate(drag.x,drag.y);c.rotate(-theta);
        path(c,'M0 0H'+len+'m-11 -7l11 7 -11 7',null,teal,3);c.restore()
      }else{
        c.save();c.translate(u,b);c.rotate(-a*Math.PI/180);
        const len=Math.min(size*1.19,(b-5)/Math.max(.01,Math.sin(a*Math.PI/180)));
        if(len>size*.54){
          path(c,'M'+(size*.47)+' 0 H'+len,null,teal,2,[5,5]);
          path(c,'M'+(len-8)+' -5l8 5 -8 5',null,teal,2)
        }
        c.restore();
      }
      plane(c,d,u,b,size,-a*Math.PI/180)
    }else{
      const size=Math.min(72,w*.13,h*.34),u=x(p.x),b=y(p.y);
      c.fillStyle='#79604c29';c.beginPath();c.ellipse(u,floor,size*.38/(1+p.y*.4),3,0,0,7);c.fill();
      plane(c,d,u,done?floor-size*.22:b,size,done?.12:-p.pitch);
      if(done)path(c,'M'+u+' '+(floor-3)+'v6',null,teal,4)
    }
    return p;
  }
  return {sample,chart};
})();
