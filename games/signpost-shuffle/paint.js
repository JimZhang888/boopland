(function() {
  'use strict';
  const {dx,dy,face} = SignRoutes;
  const colors=['#ba5239','#306e97','#50793e'];
  const art = new Image();
  art.src='./travelers.webp';
  const mini = new Image();
  mini.src='./mini.webp';
  const ready=Promise.all([art.decode(),mini.decode()]);
  const pad=13;
  const cells=[
    [31,23,332,366],[424,35,377,355],[861,54,364,337],
    [47,444,305,356],[439,487,376,268],[878,434,345,374],
    [11,887,384,291],[428,905,389,274],[866,879,373,333]
  ];
  const PI=Math.PI;
  function image(c,id,x,y,s,mirror=false){
    if(!art.naturalWidth)return;
    const [sx,sy,w,h]=cells[id], scale=s/Math.max(w,h);
    c.save(); c.translate(x,y); if(mirror)c.scale(-1,1);
    c.drawImage(art,sx,sy,w,h,-w*scale/2,-h*scale/2,w*scale,h*scale);
    c.restore();
  }
  function disc(c,x,y,r,color,edge,width=1.5,ratio=1) {
    c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,PI*2);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function line(c,pts,color,width=2,dash=[]) {
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  function frame(c,x,y,w,h,r,fill,edge,thick=1.2,dash=[]){
    c.beginPath();c.moveTo(x+r,y);c.quadraticCurveTo(x+w*.54,y-.8,x+w-r,y+.4);
    c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w-.3,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    c.quadraticCurveTo(x+w*.62,y+h+.45,x+r,y+h-.3);c.quadraticCurveTo(x,y+h,x,y+h-r);
    c.lineTo(x+.35,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=thick;c.strokeStyle=edge;c.setLineDash(dash);c.stroke();c.setLineDash([])}
  }
  function label(c,x,y,n,color,size){
    c.fillStyle=color;c.font='bold '+size+'px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x,y+.5);
  }
  function arrow(c,x,y,d,r,col,thick=4) {
    c.save();c.translate(x,y);c.rotate((d-1)*PI/2);
    line(c,[[-r,0],[r,0]],col,thick);
    line(c,[[r*.28,-.68*r],[r,0],[r*.28,.68*r]],col,thick);c.restore();
  }
  function plaque(c,x,y,type,reversed=false,s=1) {
    const d=face(type,reversed),dual=type>4;
    c.save();c.translate(x,y);c.scale(s,s);
    disc(c,0,31,31,'#6540171e',null,0,.19);
    c.save();c.rotate((d-1)*PI/2);
    image(c,8,0,dual?-6:0,dual?78:82);
    c.restore();
    if(dual){
      const h=d===2?-29:27;
      frame(c,-25,h-13,51,26,9,'#32796f','#fff5d4',2.6);
      arrow(c,0,h,(d+1)%4+1,10,'#fffdea',4);
    }
    c.restore();
  }
  function previewSign(){
    const mini=document.createElement('canvas');mini.width=mini.height=112;
    const c=mini.getContext('2d');c.lineJoin=c.lineCap='round';plaque(c,56,56,5,false,1.18);
    return mini;
  }
  function create(canvas) {
    const stage=canvas.parentElement, c=canvas.getContext('2d'),paper=document.createElement('canvas');
    let map,width,height,unit,scale;
    function point(cell){
      return [pad+50+cell%map.w*100,pad+50+Math.floor(cell/map.w)*100];
    }
    function tile(x,y){
      const rect=canvas.getBoundingClientRect();
      const col=Math.floor(((x-rect.left)*width/rect.width-pad)/100);
      const row=Math.floor(((y-rect.top)*height/rect.height-pad)/100);
      return col<0||row<0||col>=map.w||row>=map.h?-1:col+row*map.w;
    }
    function resize(l) {
      map=l;width=l.w*100+pad*2;height=l.h*100+pad*2;
      unit=Math.min(stage.clientWidth/width,stage.clientHeight/height);
      canvas.style.width=width*unit+'px';canvas.style.height=height*unit+'px';
      scale=Math.max(1,Math.min(3,(devicePixelRatio||1)*unit));
      paper.width=canvas.width=Math.round(width*scale);paper.height=canvas.height=Math.round(height*scale);
      const a=paper.getContext('2d');a.scale(scale,scale);
      a.lineCap=a.lineJoin='round';
      frame(a,2,5,width-4,height-6,26,'#d6c3a0');
      frame(a,2,1,width-4,height-6,26,'#f1e5ca','#c7ad82',1.8);
      frame(a,6,5,width-12,height-15,23,null,'#fffbeb',1.2);
      for(let p=0;p<l.w*l.h;p++){
        const [x,y]=point(p),stone=l.stones.includes(p);
        frame(a,x-47,y-45,94,93,14,'#d4c2a3');
        frame(a,x-47,y-47,94,93,14,stone?'#e8ddca':['#fffaf0','#fffaf1','#fffbef'][p%3],stone?'#cdbb9e':'#dac7a8',1.35);
        if(!stone){
          disc(a,x,y,3.2,'#e2d4ba');
          line(a,[[x-37,y+30],[x-34,y+35]],'#e2cfac85',1);
          line(a,[[x-32,y+33],[x-29,y+37]],'#e2cfac85',1);
        }
      }
      let seed=123;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
      a.fillStyle='#7b492b0d';
      for(let i=0;i<width*height*.18;i++)a.fillRect(6+rand()*(width-12),6+rand()*(height-14),rand()*1.6,rand()*1.3);
      
    }
    function mark(x,y,result) {
      const col='#a7462b';
      disc(c,x,y,13,'#fff5df',col,2.5);
      if(result==='loop'){
        c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(x,y,7,-.8,PI*1.4);c.stroke();
        line(c,[[x+1,y-3],[x+6,y-6],[x+5,y-11]],col,2.5);
      }else if(result==='early'||result==='closed'){
        line(c,[[x,y-8],[x,y],[x+5,y+3]],col,3.5);
      }else{
        line(c,[[x-5,y-5],[x+5,y+5]],col,3.5);
        line(c,[[x+5,y-5],[x-5,y+5]],col,3.5);
      }
    }
    // Failed steps stop on the edge of the obstruction. Timings and the
    // preview are projections of the same path, including off-board steps.
    function at(p,t){
      const end=t===p.steps,prev=p.cells[t-1],d=p.dirs[t-1];
      if(end&&['edge','closed','rock'].includes(p.result)){
        const [x,y]=point(prev),ds=p.result==='edge'?47:61;
        return [x+dx[d]*ds,y+dy[d]*ds];
      }
      return point(p.cells[t]);
    }
    function along(p,t) {
      t=Math.max(0,Math.min(t,p.steps));
      const a=at(p,Math.floor(t)),b=at(p,Math.ceil(t)),f=t%1;
      return a.map((v,i)=>v+(b[i]-v)*f);
    }
    function route(p,i,focus,now,playing){
      const col=colors[i],offset=focus==null?(i-(map.starts.length-1)/2)*7:0;
      c.save();
      c.translate(offset,offset);
      const coords=p.cells.map((_,j)=>at(p,j));
      line(c,coords,'#fffdf4',9.5);
      c.globalAlpha*=playing ? .47 : 1;
      line(c,coords,col,5.7,[10,9]);
      if(playing){
        c.globalAlpha=1;
        line(c,[...coords.slice(0,Math.floor(now)+1),along(p,now)],col,5);
      }
      for(let j=1;j<coords.length;j++){
        const d=p.dirs[j-1],q=coords[j-1];
        if(j===coords.length-1&&['edge','rock','closed'].includes(p.result))continue;
        c.save();c.translate(q[0]+dx[d]*53,q[1]+dy[d]*53);c.rotate((d-1)*PI/2);
        line(c,[[-6,-7],[2,0],[-6,7]],'#fffaf0',7);
        line(c,[[-6,-7],[2,0],[-6,7]],col,4);c.restore();
      }
      c.restore();
    }
    function animal(i,x,y,dir,progress,moving,landed,dim){
      c.save();if(dim)c.globalAlpha=.44;
      const cycle=progress*PI*2;
      const bob=moving?Math.abs(Math.sin(cycle))*6:0;
      disc(c,x,y+32,29,'#67492226',null,0,.24);
      c.translate(x,y-bob);
      if(moving)c.rotate(.075*Math.sin(cycle));
      image(c,i,moving?0:-4,landed?-4:1,landed?63:i===0?81:85,dir===3);
      if(!moving&&!landed){
        const ox=dir===3?-32:32;
        disc(c,ox,-30,16,colors[i],'#fffdf1',2.5);
        arrow(c,ox,-30,dir,9,'#fffff5',3.8);
      }
      c.restore();
    }
    function paint(s) {

      const {l,board,run,drag,selected,focus,hint,time,keyboard,drop}=s;
      const playing=time!=null,now=playing?time:0;
      const signAt=run.flips[0]?.cell;
      const rev=run.flips.filter(f=>f.tick<=now).length%2===1;
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(paper,0,0);
      c.scale(scale,scale);c.lineJoin=c.lineCap='round';
      c.imageSmoothingQuality='high';
      board.forEach((tile,q)=>{
        const [x,y]=point(q);
        if(tile===-3){
          const i=l.goals.indexOf(q);
          frame(c,x-44,y-44,88,86,17,colors[i]+'13',colors[i],3);
          frame(c,x-38,y-38,76,74,13,null,colors[i]+'88',1.6,[4,5]);
        }
        if(selected!=null&&tile===0)frame(c,x-43,y-43,86,85,12,'#e6f0d9','#94af75',1.65,[7,6]);
        if(q===selected||q===drag?.over)frame(c,x-45,y-46,90,90,12,'#ffe5a4','#bc6c24',3.5);
        if(q===keyboard)frame(c,x-46,y-46,92,92,12,null,'#3e6659',3.5);
      });
      const order=run.paths.map((p,i)=>i).sort((a,b)=>+(a===focus)-+(b===focus));
      for(const i of order){
        c.globalAlpha=focus==null||focus===i?1:.14;
        route(run.paths[i],i,focus,now,playing);
      }
      c.globalAlpha=1;
      for(const q of l.stones){
        const [x,y]=point(q);disc(c,x,y+26,37,'#60462322',null,0,.19);image(c,6,x,y,82);
      }
      if(l.gate){
        const [q,delay]=l.gate,[x,y]=point(q);
        const remain=delay-Math.floor(now);
        if(remain>0){
          image(c,7,x,y+4,85);
          disc(c,x,y-19,19,'#fff7e3','#8a533d',2.6);
          label(c,x,y-19,remain,'#813b29',26);
        }else{
          image(c,7,x,y+34,35);line(c,[[x-27,y+25],[x-24,y+30],[x-15,y+19]],'#517d50',4);
        }
      }
      board.forEach((t,q)=>{
        if(t<=0)return;
        const [x,y]=point(q);
        const fly=drop&&q===drop.to&&drop.progress<1;
        const source=fly?point(drop.from):[x,y],z=fly?1-drop.progress:0;
        c.save();
        if(drag?.active&&q===drag.source)c.globalAlpha=.38;
        plaque(c,x+(source[0]-x)*z,y+(source[1]-y)*z-Math.sin(PI*z)*17,t,q===signAt&&rev,q===selected?1.09:1);
        c.restore();
      });
      l.goals.forEach((q,i)=>{
        const [x,y]=point(q),p=run.paths[i];
        c.save();
        if(focus!=null&&focus!==i)c.globalAlpha=.45;
        if(playing&&p.result==='home'&&now>=p.steps){
          disc(c,x,y,40,'#ebf4d7');
        }else{
          disc(c,x,y+23,25,'#70452622',null,0,.19);
          image(c,i+3,x,y,65);
        }
        if(l.order){
          disc(c,x-31,y-31,15,'#fff7da','#986520',2.5);label(c,x-31,y-31,i+1,'#694218',20);
        }
        c.restore();
      });
      run.paths.forEach((p,i)=>{
        const [x,y]=along(p,now),d=p.dirs[Math.min(p.steps,Math.floor(now))];
        const arrived=playing&&now>=p.steps,home=arrived&&p.result==='home';
        let split=0;
        if(playing&&!home)run.paths.forEach((r,j)=>{
          if(i===j)return;
          const [x2,y2]=along(r,now);
          split+=Math.sign(i-j)*Math.max(0,1-Math.hypot(x2-x,y2-y)/65)*18;
        });
        const back=arrived&&!home&&['edge','closed','rock'].includes(p.result)?31:0;
        animal(i,x+split-dx[d]*back,y+split*.6-dy[d]*back,d,now,playing&&!home,home,focus!=null&&focus!==i);
      });
      if(playing){
        const k=Math.floor(now);
        run.paths.forEach((p,i)=>{
          const tile=board[p.cells[k]];
          if(!k||!(tile>0)||k>=p.steps||now-k>.78)return;
          const [x,y]=point(p.cells[k]);
          const d=p.dirs[k],ax=x+(d===3?-30:30);
          disc(c,ax,y-30,16,colors[i],'#fffdf1',2.5);
          arrow(c,ax,y-30,d,9,'#fffff5',3.8);
          if(tile>4){
            const other=x+(d===3?30:-30);
            frame(c,other-18,y+15,36,29,8,'#277269','#fff5d4',2.4);
            arrow(c,other,y+29,face(tile,rev),9.5,'#fffdea',3.8);
          }
        });
      }
      run.paths.forEach((p,i)=>{
        if((playing&&now<p.steps)||(focus!=null&&i!==focus))return;
        const [xe,ye]=at(p,p.steps);
        if(p.result==='home'){
          disc(c,xe+33,ye+28,14,'#46724c','#fff8e8',2);
          line(c,[[xe+26,ye+28],[xe+31,ye+34],[xe+41,ye+22]],'#fffbe9',4);
        }else{
          const badge=['wrong','loop','early'].includes(p.result);
          mark(Math.max(14,Math.min(width-14,xe+(badge?29:0))),Math.max(14,Math.min(height-14,ye+(badge?27:0))),p.result);
        }
      });
      if(run.stamp){
        const {cell,who,tick}=run.stamp,[x,y]=point(cell);
        const on=run.hit&&(!playing||now>=tick);
        frame(c,x-46,y-46,92,92,16,null,colors[who],4,on?[]:[10,5]);
        disc(c,x-27,y-25,22,on?colors[who]:'#ffefb5','#fff9e2',3);
        label(c,x-27,y-25,tick,on?'#fff':colors[who],27);
        if(on)line(c,[[x+15,y-27],[x+22,y-20],[x+37,y-37]],colors[who],6);
      }
      if(hint){
        const [x,y]=point(hint[0]),[u,v]=point(hint[1]);
        frame(c,x-45,y-46,90,90,14,null,'#d6902d',4);
        frame(c,u-45,v-46,90,90,14,'#fff8cc75','#44734a',4,[8,6]);
        c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
        const len=Math.hypot(v-y,u-x);
        const arr=[[len-33,-10],[len-19,0],[len-33,10]];
        line(c,[[34,0],[len-20,0]],'#fff9e7',11);line(c,arr,'#fff9e7',11);
        line(c,[[34,0],[len-20,0]],'#477149',5,[7,8]);line(c,arr,'#477149',5);c.restore();
      }
      if(drag?.active&&drag.over==null){
        plaque(c,drag.x,drag.y,board[drag.source],false,1.06);
      }
    }
    return {resize,tile,paint,local(x,y){
      const rect=canvas.getBoundingClientRect();
      return {x:(x-rect.left)*width/rect.width,y:(y-rect.top)*height/rect.height};
    }};
  }
  window.SignPaint={create,ready,colors,previewSign};
})();
