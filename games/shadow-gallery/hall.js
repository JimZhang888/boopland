'use strict';
const Hall=(()=>{
  const {min,max,PI,sin,cos}=Math;
  const TAU=2*PI;
  const lead='#745944',pale='#fffaeb',teal='#427568';
  const paper=document.createElement('canvas');
  paper.width=paper.height=156;
  const grain=paper.getContext('2d'),texture=grain.createImageData(156,156);
  let seed=17;
  function random() {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  for(let i=0;i<texture.data.length;i+=4){
    const g=40+180*random();
    texture.data.set([g,g*.94,g*.83,Math.round(50*random())],i);
  }
  grain.putImageData(texture,0,0);
  for(let k=0;k<300;k++){
    const x=random()*156,y=random()*156;
    grain.strokeStyle='rgba(119,85,45,.11)';
    grain.beginPath();grain.moveTo(x,y);grain.lineTo(x+random()*5,y-random()*2);grain.stroke();
  }
  document.documentElement.style.setProperty('--grain','url('+paper.toDataURL()+')');

  function scene(ctx,{width:w,height:h,plate:p,pose,targets,current,scores,win,guide,cover=false,moving=false}){
    const C=ctx;
    const moon=p.moon,dual=p.lights.length===2;
    function linear(x,y,u,v,...colors){
      const g=C.createLinearGradient(x,y,u,v);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    }
    function bloom(x,y,a,b,...stops){
      C.save();C.translate(x,y);C.scale(a,b);
      const g=C.createRadialGradient(0,0,0,0,0,1);
      stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));
      C.fillStyle=g;C.fillRect(-1,-1,2,2);C.restore();
    }
    function path(source,fill,stroke=lead,weight=1){
      const path=typeof source==='string'?new Path2D(source):source;
      if(fill){C.fillStyle=fill;C.fill(path,'evenodd');}
      if(stroke){C.lineWidth=weight;C.strokeStyle=stroke;C.stroke(path);}
    }
    function oval(x,y,a,b,fill,stroke=lead,weight=1){
      const q=new Path2D();q.ellipse(x,y,a,b,0,0,TAU);path(q,fill,stroke,weight);
    }
    function at(x,y,scale,fn){
      C.save();C.translate(x,y);C.scale(scale,scale);fn();C.restore();
    }
    function diamond(x,y,s,c){
      at(x,y,s,()=>path('M0 -1 Q.13 -.12 .77 0 Q.1 .09 0 1 Q-.1 .08 -.77 0 Q-.1 -.13 0 -1',c,null));
    }
    function shine(x,y,s){
      diamond(x,y,s,'#d9963f');diamond(x+s*1.1,y-s*.91,s*.47,'#e4b662');
    }
    function lamp(x,y,size,angle,reverse){
      at(x,y,size/120,()=>{
        if(reverse) C.scale(-1,1);
        bloom(1,68,71,13,'#70432947','#87501525','#96552600');
        const brass=linear(-8,0,8,0,'#b98451','#ffe3a1','#c8995c');
        const enamel=linear(0,47,0,68,'#9bc2a9','#628f7f','#407367');
        path('M-41 56 Q-40 46 -18 46 Q-8 46 -8 34 L7 34 Q7 46 21 46 Q42 46 42 56 L42 61 Q38 73 0 73 Q-42 71 -41 61Z',enamel,lead,1.9);
        path('M-39 56 Q-10 69 41 56 L41 62 Q2 79 -40 62Z','#e5bd79',lead,1.35);
        path('M-28 53 Q-24 50 -16 50',null,'#dfebcb',2.7);
        path('M-7 40 L-7 13 L7 12 L7 40 Q0 44 -7 40Z',brass,lead,1.7);
        C.save();C.rotate(angle);
        path('M-33 -13 L-48 -13 Q-58 -1 -48 13 L-33 13Z',brass,lead,1.9);
        path('M-38 -19 Q-42 2 -37 19 L-18 22 Q18 26 37 37 L39 -37 Q9 -24 -38 -19Z',linear(0,-30,0,30,'#b8d2ae','#75a38f','#407f74','#395f59'),lead,2.05);
        path('M-28 -13 Q0 -15 24 -24',null,'#d9e7bd',3.1);
        for(let i=-25;i<-8;i+=6)path('M'+i+' -6 l0 12',null,'#355d54',2.6);
        oval(37,0,16,37,'#dfaf69',lead,1.8);
        oval(39,-.5,12,32,'#f7cf74',lead,1.2);
        oval(42,-1,10,28,moon?'#e5faf7':'#fff4b0','#ffd982',1.6);
        oval(39,-1,7,16,'#fffce1',null);
        bloom(49,0,33,48,'#fffacf84','#fff1a500');
        oval(0,12,10,10,brass,lead,1.75);
        path('M-3 14 l6 -4',null,lead,1.8);
        C.restore();
      });
    }
    function plinth(x,y,size){
      at(x,y,size/320,()=>{
        bloom(-9,57,174,29,'#70432953','#754d2e26','#8d582000');
        function band(y,w,d,r,fill,line=lead){
          C.save();C.translate(0,y);
          path('M-'+w+' 0 L-'+w+' '+d+' A'+w+' '+r+' 0 0 0 '+w+' '+d+'L'+w+' 0Z',fill,line,1.48);
          oval(0,0,w,r,fill,line,1.2);C.restore();
        }
        const trim=linear(-137,0,137,0,'#bd8351','#f5cc8d','#eab276','#bd804f');
        const oak=linear(-136,0,136,0,'#9f6948','#d19360','#edb476','#ba7950','#8c603f');
        band(28,136,7,29,oak);
        band(6,130,23,29,trim);
        for(let i=0;i<10;i++){
          const dx=(i*71)%225-118;
          const b=12+(i*33)%15+29*Math.sqrt(1-(dx/130)**2);
          if(Math.abs(dx)>34)path('M'+dx+' '+b+' q 6 2 17 '+(-dx/21),null,'#97592755',.88);
        }
        band(0,136,9,29,oak);
        oval(0,-1,136,29,linear(0,-30,0,27,'#c69768','#ffdb97','#f0bf78'),lead,1.6);
        oval(0,-1,124,24,moon?'#628391':'#6d9983',lead,1.44);
        oval(0,-1,116,20,null,'#aac1a4',1);
        C.setLineDash([4,5]);oval(0,-1,112,18,null,'#e8e4b6',1);C.setLineDash([]);
        bloom(0,1,90,16,'#383e2cc4','#404b3440','#353c2600');
        if(!cover){
          path('M-34 36 Q-34 33 -30 33 Q0 35 30 33 Q34 33 34 36 L34 57 Q34 60 30 60 Q0 62 -30 60 Q-34 60 -34 57Z',linear(0,32,0,62,'#ffe0a0','#f4cc82','#d5a564'),lead,1.3);
          for(const a of [-25,25]) oval(a,47,2,2,'#95713f',lead,.85);
          C.font='bold 18px Georgia, serif';C.fillStyle='#5c432e';C.textAlign='center';C.textBaseline='middle';
          C.fillText(String(p.index+1).padStart(2,'0'),0,48);
        }
        if(!win){
          // The turn arrow hugs the elliptical base rather than the rotating mesh.
          const paint=guide===0||guide===1?'#bf5e2e':'#648473';
          path('M-123 58 C-75 109 81 107 125 56',null,paint,3.6);
          if(guide!==0) path('M125 56 l-6 18 M125 56 l-18 5',null,paint,3.6);
          if(guide!==1) path('M-123 58 l6 18 M-123 58 l18 5',null,paint,3.6);
        }
      });
    }
    function panel(x,y,size,i){
      at(x,y,size/320,()=>{
        const good=scores[i]>=p.need;
        if(!cover) {
          bloom(0,164,189,18,'#927a564a','#af855222','#85522200');
          const arch='M-154 150 L-154 -25 C-154 -190 154 -190 154 -25 L154 150 Q154 156 148 156 L-148 156 Q-154 156 -154 150 Z';
          path(arch,linear(-159,0,156,0,'#e8cc99','#fee4ac','#e0bd83'),'#a78960',1.3);
          C.save();C.scale(.974,.978);
          path(arch,moon?'#dbe6e7':'#f6e9c9','#bda177',1.1);C.clip(new Path2D(arch));
          bloom(0,-9,164,162,moon?'#faf9ec':'#fffef0',moon?'#eef8f5':'#fff9d9',moon?'#dbe9ec55':'#ffe89144');
          C.restore();
          path('M-156 151 Q-159 149 -160 155 L-160 159 Q-160 164 -154 164 L154 164 Q160 164 160 159 L160 154 Q160 151 156 151Z',linear(0,151,0,164,'#ffe2ab','#d5a268'),'#9e7959',1.32);
          path('M-153 154 L154 154',null,'#fff3d3',1.2);
        } else {
          bloom(0,0,205,205,'#fffefa','#fff9d9','#ffe89100');
        }
        const extent=cover?282:231;
        at(-extent/2,-extent/2-(cover?0:11),extent/Studio.N,()=>{
          const target=targets[i].path,actual=current[i].path;
          const color=good?'#538367':moon?'#9475ab':'#c36a32';
          if(!win)path(target,moon?'#aa91bb55':'#f6ab4350',null);
          C.save();
          C.shadowBlur=cover?7:4;C.shadowOffsetX=1;C.shadowOffsetY=2;C.shadowColor='#574d3966';
          const ink=moon?linear(30,5,120,177,'#476483','#5e637d'):linear(35,12,136,170,'#4b5e61','#756354');
          C.globalAlpha=win?.97:.91;path(actual,ink,null);C.restore();
          if(!win){
            C.save();C.clip(target,'evenodd');
            path(actual,good?'#3d6759b0':'#263d4035',null);C.restore();
            C.setLineDash([4.3,4.9]);
            path(target,null,'#ffffe9dc',cover?4:3.7);
            path(target,null,color,cover?2.55:2.18);
            C.setLineDash([]);
          }
        });
        if(!cover){
          const pct=Math.floor(scores[i]*100);
          const color=good?'#386a50':'#574836';
          C.font='bold '+Math.min(34,Math.max(21,4650/size))+'px Georgia, serif';
          C.textAlign='center';C.textBaseline='middle';C.fillStyle=color;
          C.fillText(pct+'%',0,122);
          if(good){
            path('M-65 123 l5 5 11 -13',null,color,3.8);shine(55,122,9);
          }else{
            if(!p.tilt)path('M-97 121 L-51 121 M51 121 L97 121',null,'#bda57a',1.4);
            diamond(-49,121,4.5,'#ae8459');diamond(49,121,4.5,'#ae8459');
          }
          if(p.tilt&&!win){
            C.font='bold 24px Georgia, serif';
            C.fillStyle='#754f86';C.fillText(Math.round(pose[3])+'°',105,121);
            path('M-138 118H-76M-127 109L-138 118L-127 127M-87 109L-76 118L-87 127',null,'#754f86',3);
          }
          if(win){shine(-94,-65,13);shine(89,41,11);}
        }
      });
    }
    C.save();C.lineJoin='round';C.lineCap='round';
    // Beams cross behind the turntable. The left-hand projector lights the right wall.
    const angleFor=i=>Studio.elevation(p.lights[dual?1-i:i],pose[2]);
    const stacked=w/h<(dual?1.36:1.03);
    let a,b,u,screen,panels=[],lamps=[];
    if(cover) {
      a=w*.421;b=h*.682;u=h*.576;screen=h*.638;
      panels.push([w*.722,h*.457]);lamps.push([w*.188,h*.561,h*.232]);
    } else if(stacked){
      u=min(w*(dual?.568:.653),h*(dual?.474:.432));screen=dual?min(w*.478,h*.441):min(w*.796,h*.488);
      const top=(h-screen-u*1.18)/2;
      a=w*(dual?.5:.555);b=top+screen+u*.861;
      panels=dual?[[w*.5-screen*.523,top+screen*.461],[w*.5+screen*.523,top+screen*.461]]:[[w*.515,top+screen*.461]];
      const lampSize=min(w*.21,u*.375);
      lamps.push([a-.624*u,b-u*.152,lampSize]);
      if(dual)lamps.push([a+.624*u,b-u*.152,lampSize]);
    } else if(dual){
      screen=min(w*.316,h*.765);u=min(w*.303,h*.689);
      a=w/2;b=h*.5+u*.316;
      const offset=screen*.529+u*.49;
      panels=[[a-offset,h*.448],[a+offset,h*.448]];
      lamps=[[a-.61*u,h*.844,u*.255],[a+.61*u,h*.844,u*.255]];
    } else {
      u=min(w*.367,h*.706);screen=min(w*.409,h*.882);
      a=w*.5-screen*.502+u*.086;b=h*.5+u*.316;
      panels=[[a+u*.52+screen*.496,h*.464]];
      lamps=[[a-.675*u,b-.197*u,u*.431]];
    }
    for(const [i,[x,y,s]] of lamps.entries()){
      const [tx,ty]=panels[dual?1-i:i];
      const front=moon?'#c1e9e9a1':'#ffdc708c',back=moon?'#b7e4e400':'#ffdc7900';
      const beam=linear(x,y,tx,ty,front,moon?'#addade4c':'#ffdb634c',back);
      const q=new Path2D();
      if(stacked&&!cover){
        // The foreground spot illuminates the model, then opens across the rear screen.
        const dy=b-u*(.39+angleFor(i)*.0025);
        const side=i===0?1:-1;
        const middle=a+side*u*.09;
        q.moveTo(x,y-s*.16);q.lineTo(middle,dy-u*.24);q.lineTo(middle,dy+u*.17);q.lineTo(x,y+s*.16);q.closePath();
        path(q,linear(x,y,middle,dy,front,moon?'#addade3d':'#ffdc7038'),null);
        const cone=new Path2D();
        cone.moveTo(a-u*.18,dy);cone.lineTo(tx-screen*.36,ty);
        cone.lineTo(tx+screen*.37,ty);cone.lineTo(a+u*.18,dy);cone.closePath();
        path(cone,linear(a,dy,tx,ty,back,moon?'#addade50':'#ffdc704d',back),null);
      } else {
        q.moveTo(x,y-s*.17);q.lineTo(tx,ty-screen*.41);q.lineTo(tx,ty+screen*.38);q.lineTo(x,y+s*.17);q.closePath();
        path(q,beam,null);
      }
      bloom(x,y,s,s*.85,front,back);
    }
    panels.forEach(([x,y],i)=>panel(x,y,screen,i));
    for(const [i,[x,y,s]] of lamps.entries()){
      const angle=Math.atan2(b-u*.43-y,Math.abs(x-a))-angleFor(i)*.007;
      lamp(x,y,s,angle,i===1);
    }
    plinth(a,b,u);
    const model=Studio.render(p.mesh,pose,cover?900:moving?336:u>295?660:468);
    const figure=u*(stacked&&!cover?.872:1);
    const offset=b-figure*(model.base+.494);
    C.drawImage(model.canvas,a-figure*.5,offset,figure,figure);
    if(win){
      shine(a-u*.36,b-u*.61,u*.041);
      shine(a+u*.389,b-u*.276,u*.035);
    }
    if(cover){
      C.globalAlpha=.102;C.fillStyle=C.createPattern(paper,'repeat');
      C.fillRect(0,0,w,h);
    }
    C.restore();
    return {panels,screen};
  }
  return {scene};
})();
