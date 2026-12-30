// Oblique paper model. All dimensions are in tiles, including hit testing.
// The long dimension is rotated about a real support edge, never interpolated.
window.StoneArt = function (canvas, redraw) {
  'use strict';
  const E = RollingBlock, TAU = 2*Math.PI;
  const vectors={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
  const cache=document.createElement('canvas'), images={};
  let ctx, board, level, state, size, ox, oy, cacheKey='';
  for(const name of ['moss','sandstone']){
    const img=images[name]=new Image();
    img.onload=()=>{cacheKey='';redraw();};
    img.src=name+'.webp';
  }
  const project=(x,y,z=0)=>[ox+size*(x-.15*y),oy+size*(.81*y-.5*z)];
  function cell(x,y){
    const v=(y-oy)/(.81*size);
    return [Math.floor((x-ox)/size+.15*v),Math.floor(v)];
  }
  function onStone(p,x,y){
    const [a,b]=project(p.x,p.y);
    const h=p.o==='Y'?2:1,w=p.o==='X'?2:1;
    const v=(y-b)/(.81*size),u=(x-a)/size+.15*Math.max(0,v);
    return v<0&&v>-(p.o==='U'?1.08:.43)&&u>.06&&u<w-.1;
  }
  function path(points,fill,stroke='#865f39',w=1,close=true) {
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));
    if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function line(points,color,width){path(points,null,color,width,false);}
  function oval(x,y,w,h,fill,stroke,width=1){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function label(text,x,y,h,color,font='Georgia'){
    ctx.font='bold '+h+'px '+font;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y);
  }
  function texture(name,alpha,w,h){
    if(!images[name].naturalWidth)return;
    ctx.save();ctx.clip();ctx.globalAlpha*=alpha;
    ctx.drawImage(images[name],0,0,w,h);ctx.restore();
  }
  function floorTile(x,y,t){
    const s=size, [a,b]=project(x,y), p=(dx,dy,z)=>project(x+dx,y+dy,z);
    const bridge='ab'.includes(t), tide='12'.includes(t), mark=t.toUpperCase();
    const support=(u,v)=>{
      // Tide squares show the *next* landing, except directly under the block.
      const occupied=level.tide&&E.footprint(state).some(([i,j])=>i===u&&j===v);
      return E.supported(level,{x:u,y:v,o:'U'},level.tide&&!occupied?state.mask^4:state.mask);
    };
    const open=support(x,y);
    const ink=tide?'#405f7e':bridge?'#48654e':'#99643d';
    const w=Math.max(.85,s*.019);
    if(open){
      const bottom= !support(x,y+1);
      const right= !support(x+1,y);
      if(bottom||right){
        path([p(0,.15,-.42),p(1,.15,-.42),p(1,1,-.52),p(-.05,1,-.52)],'#80532918',null);
      }
      if(right)path([p(1,0),p(1,1),p(1,1,-.37),p(1,0,-.37)],bridge?'#77926a':tide?'#7294ae':'#cc8e4e',ink,w);
      if(bottom){
        path([p(0,1),p(1,1),p(1,1,-.37),p(.02,1,-.38)],bridge?'#9fb58d':tide?'#8faec4':'#efb977',ink,w);
        for(let i=0;i<4;i++){
          const u=.1+(x%3)*.23+i*.055;
          line([p(u,1,-.31),p(u+.082,1,-.13-i%2*.05)],'#87501e61',.9);
        }
        line([p(.06,1,-.04),p(.91,1,-.04)],'#ffffed8c',w);
      }
    }
    ctx.save();ctx.translate(a,b);ctx.transform(1,0,-.15,.81,0,0);
    const m=(u,v)=>[u*s,v*s], c=s*.5;
    if(!open){
      ctx.setLineDash([s*.1,s*.075]);
      path([m(.03,.04),m(.97,.04),m(.97,.96),m(.03,.96)],tide?'#bad6ec3a':'#c0d4b63d',ink,w);
      ctx.setLineDash([]);
    }else{
      const tint=bridge?'#b8cf97':tide?'#afd5ea':t==='~'?'#e29663':['#ffe4ae','#ffebc6','#ffe9b7'][(x+y*7)%3];
      const bevel=.055+(x*3+y*5)%4*.009;
      path([m(.06,0),m(.94,0),m(1,bevel),m(1,.94),m(.95,.99),m(.065,1),m(0,.945),m(0,.07)],tint,ink,w);
      texture('sandstone',bridge||tide?.1:.31,s,s);
      line([m(.05,.84),m(.055,.08),m(.87,.052)],'#fffbe9ad',w*1.5);
      line([m(.12,.91),m(.8,.925)],'#a965283d',w);
      if((x+3*y)%4===0){
        line([m(.15,.25),m(.29,.15)],'#956a3640',1.1);
        line([m(.24,.26),m(.3,.22)],'#956a3650',1.1);
      }
    }
    if(t==='~'){
      for(let k=0;k<2;k++){
        const v=.11*k;
        line([m(.16+v,.16),m(.44+v,.46),m(.42+v,.51),m(.79+v,.86)],'#804531',w);
        line([m(.18,.8-v),m(.81,.19-v)],'#804531',w);
      }
    }
    if(bridge||tide){
      if(tide){
        for(let k of [.2,.8])line([m(.16,k),m(.31,k-.047),m(.5,k+.03),m(.69,k-.045),m(.84,k)],ink,w);
      }else if(open){
        for(let k of [.18,.82])line([m(.1,k),m(.9,k)],ink,w);
      }
      label(mark,c,.53*s,s*.42,ink);
    }
    if(level.start[0]===x && level.start[1]===y){
      oval(c,c,s*.12,s*.12,null,'#967449',w);oval(c,c,s*.046,s*.046,'#967449');
    }
    if(level.portals?.some(([u,v])=>x===u&&y===v)){
      oval(c,c,s*.403,s*.403,'#d8c4e4','#78557c',w*1.5);
      oval(c,c,s*.295,s*.295,'#846292','#fff1ca',w*1.5);
      oval(c,c,s*.17,s*.17,'#664f76','#eedbf6',w*1.7);
      for(let k of [-1,1])oval(c+k*.345*s,c,.05*s,.05*s,'#ffedb3','#916232',w);
    }
    if(level.goal[0]===x&&level.goal[1]===y){
      oval(c,c,s*.44,s*.44,'#df9f48','#8b562f',w);
      oval(c,c,s*.38,s*.38,'#303e38','#fff4cf',w*1.5);
      oval(c,c+s*.06,s*.305,s*.264,'#415b4b');
      if(E.gems(level,state.mask).length){
        oval(c,s*.46,s*.1,s*.14,null,'#fff2c8',w*1.7);
        path([m(.34,.46),m(.66,.46),m(.66,.71),m(.34,.71)],'#fff1b3',null);
        oval(c,s*.58,s*.035,s*.05,'#624b39');
      }else if(state.status!=='won'){
        line([m(.32,.45),m(.5,.61),m(.685,.45)],'#fff7d9',s*.07);
      }
    }
    for(const sw of level.switches){
      if(sw.x!==x||sw.y!==y)continue;
      const light=sw.mask===1?'#c5ddad':sw.mask===2?'#badce4':'#f8d480';
      for(let k=1;k>=0;k--){
        const d=k*.065,fill=k?'#8b855e':light;
        if(sw.hard)path([m(.16,.13+d),m(.84,.13+d),m(.84,.81+d),m(.16,.81+d)],fill,'#475335',w*1.4);
        else oval(c,s*(.47+d),s*.359,s*.359,fill,'#475335',w*1.4);
      }
      label(['','A','B','AB'][sw.mask],c,s*.5,s*(sw.mask===3?.34:.44),'#314533');
    }
    for(const [gx,gy] of E.gems(level,state.mask))if(gx===x&&gy===y){
      oval(c,s*.79,s*.22,s*.085,'#98534750');
      path([m(.5,.07),m(.8,.43),m(.5,.81),m(.2,.43)],'#e97555','#8b392e',w*1.4);
      path([m(.5,.11),m(.57,.42),m(.23,.43)],'#ffe0a9',null);
      path([m(.57,.42),m(.75,.43),m(.5,.76)],'#b94439',null);
      line([m(.25,.43),m(.75,.43)],'#ffeed9',w);
    }
    ctx.restore();
  }

  function block(p,dir,progress,ghost,scale=1){
    const s=size, w=p.o==='X'?2:1, h=p.o==='Y'?2:1, height=p.o==='U'?2:1;
    const [dx,dy]=vectors[dir]||[0,0], angle=progress*Math.PI/2;
    const cos=Math.cos(angle),sin=Math.sin(angle),ax=p.x+(dx>0?w:0),ay=p.y+(dy>0?h:0);
    function vertex(u,v,z){
      const x=p.x+w/2+(u-w/2)*scale,y=p.y+h/2+(v-h/2)*scale;
      const offset=(x-ax)*dx+(y-ay)*dy;
      const shift=(cos-1)*offset+sin*z*scale;
      return project(x+dx*shift,y+dy*shift,z*scale*cos-sin*offset);
    }
    const g=.052,pts=[];
    for(const z of [0,height-.07])for(const y of [g,h-g])for(const x of [g,w-g])pts.push(vertex(x,y,z));
    if(!ghost){
      const [cx,cy]=project(p.x+w/2+dx*progress*(height+w)*.5,p.y+h/2+dy*progress*(height+h)*.5);
      oval(cx-.07*s,cy+.065*s,w*.56*s,h*.435*s,'#5d432838');
    }
    // Winding culls hidden faces. Use each face's local coordinates for the graphite wash.
    const faces=[[4,5,7,6],[2,3,1,0],[6,7,3,2],[5,4,0,1],[7,5,1,3],[4,6,2,0]];
    for(let i=0;i<faces.length;i++){
      const [a,b,c,d]=faces[i].map(j=>pts[j]),u=b[0]-a[0],v=b[1]-a[1],r=d[0]-a[0],t=d[1]-a[1];
      if(u*t-v*r<.12)continue;
      const ink='#4d562c',fill=i===0?'#c1d47d':i<4?'#98b357':'#758d3f';
      path([a,b,c,d],fill,ink,Math.max(1,s*.028));
      ctx.save();ctx.transform(u/s,v/s,r/s,t/s,a[0],a[1]);
      texture('moss',i===0?.66:.42,s,s);
      line([[.04*s,.95*s],[.035*s,.044*s],[.955*s,.035*s]],'#fffcc494',s*.034);
      line([[.085*s,.94*s],[.97*s,.95*s]],'#525d3159',s*.022);
      for(let k=0;k<4;k++){
        const x=s*(.1+k*.045);
        line([[x,.88*s],[x+.1*s,(.67+.03*k)*s]],'#42512480',s*.016);
      }
      ctx.restore();
    }
    if(!ghost&&progress===0&&scale===1){
      const [x,y]=vertex(w/2,p.o==='U'?h-g:h/2,p.o==='U'?1.15:height-.07);
      for(const sign of [-1,1]){
        oval(x+sign*s*.136,y,s*.034,s*.055,'#38412a');
        oval(x+sign*s*.21,y+s*.076,s*.065,s*.036,'#db8369b0');
      }
      ctx.beginPath();ctx.arc(x,y+s*.032,s*.061,.23,Math.PI-.23);ctx.strokeStyle='#39432a';ctx.lineWidth=Math.max(1,s*.026);ctx.stroke();
    }
  }

  function previewMove(dir,full,hint){
    const landing=E.roll(state,dir),next=E.step(level,state,dir),bad=next.status==='failed';
    const cells=E.footprint(landing),s=size, [dx,dy]=vectors[dir];
    const visible=cells.filter(([x,y])=>![' ','.'].includes(E.tile(level,x,y)));
    if(!visible.length)return;
    const color=bad?'#a33e30':hint?'#965015':'#416334';
    if(full){
      ctx.save();
      if(!bad){
        ctx.globalAlpha=.39;block(next,null,0,true);
        if(next.x!==landing.x||next.y!==landing.y){
          ctx.globalAlpha=.8;ctx.setLineDash([s*.09,s*.1]);
          line([project(landing.x+.5,landing.y+.5),project(next.x+.5,next.y+.5)],'#6a467f',s*.052);
        }
        ctx.globalAlpha=1;
      }
      if(bad)ctx.setLineDash([s*.12,s*.07]);
      for(const [x,y] of visible){
        path([project(x+.06,y+.06),project(x+.94,y+.06),project(x+.94,y+.94),project(x+.06,y+.94)],bad?'#d55d3f29':null,color,Math.max(1.6,s*.055));
      }
      ctx.restore();
    }
    if(bad&&!full)return;
    const [a,b]=visible[dx+dy<0?0:visible.length-1];
    if(!full&&(E.tile(level,a,b)!=='#'||level.switches.some(sw=>a===sw.x&&b===sw.y)||
      [...(level.portals||[]),...(level.gems||[]),level.goal].some(([x,y])=>a===x&&b===y)))return;
    const [x,y]=project(a+.5+dx*.235,b+.5+dy*.235);
    const radius=Math.max(5,s*(full?.19:.134));
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
    oval(0,0,radius,radius,hint?'#f9ce71':bad?'#fae8da':'#fcfbdd',color,Math.max(1,s*.02));
    const r=radius*.45;
    if(bad){
      line([[-r,-r],[r,r]],color,r*.52);line([[r,-r],[-r,r]],color,r*.52);
    }else{
      line([[-r*.46,-r],[r*.54,0],[-r*.46,r]],color,r*.52);
    }
    ctx.restore();
  }
  function draw(l,p,preview,hint,anim,corner){
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    const cols=l.rows[0].length,rows=l.rows.length;
    size=Math.min((width-10)/(cols+.15*rows+.27),(height-12)/(.81*rows+1.55),118);
    ox=(width-size*(cols-.15*rows))/2;oy=(height-size*(.81*rows-.82))/2;
    board=canvas;level=l;state=p;
    const key=[width,height,dpr,l.id,p.mask,p.status,l.tide?E.key(p):''].join('/');
    if(key!==cacheKey){
      cache.width=canvas.width=Math.round(width*dpr);cache.height=canvas.height=Math.round(height*dpr);
      ctx=cache.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.lineJoin=ctx.lineCap='round';
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const t=E.tile(l,x,y);
        if(t!=='.'&&t!==' ')floorTile(x,y,t);
      }
      cacheKey=key;
    }
    ctx=board.getContext('2d');ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(cache,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin=ctx.lineCap='round';
    const active=preview&&preview!=='block'?preview:hint;
    const u=anim?.u??1;
    if(u<.76){
      const k=u/.76,t=k*k*(2.45-1.45*k);
      block(anim.from,anim.dir,(anim.reverse?1-t:t),false);
    }else{
      if(p.status==='failed'){
        ctx.save();ctx.globalAlpha=.54;
        const fallen={...p,x:Math.max(-.25,Math.min(p.x,cols-(p.o==='X'?2:1)+.25)),y:Math.max(-.25,Math.min(p.y,rows-(p.o==='Y'?2:1)+.25))};
        block(fallen,null,0,false,.76);ctx.restore();
        const x=Math.min(cols-.5,Math.max(.5,p.x+.5)),y=Math.min(rows-.5,Math.max(.5,p.y+.5));
        const [a,b]=project(x,y);
        oval(a,b,size*.28,size*.28,'#bc593e','#fff1d4',2);
        label('×',a,b,size*.46,'#fff8de','Arial');
      }else if(p.status==='won'){
        if(u<1)block(p,null,0,true,(1-u)*3.8);
        const [a,b]=project(p.x+.5,p.y+.5);
        for(let i=0;i<8;i++){
          const t=TAU*i/8+.18,r=size*(.49+.4*(1-u));
          line([[a+Math.cos(t)*r,b+Math.sin(t)*r*.86],[a+Math.cos(t)*r*1.34,b+Math.sin(t)*r*1.14]],'#c28431',size*.047);
        }
        label('★',a,b,size*.48,'#ffde86','Arial');
      }else{
        block(p,null,0,false);
        if(corner){
          previewMove(corner.first,true,true);
          if(corner.via.status==='playing'){
            state=corner.via;
            previewMove(corner.second,true,false);
            state=p;
          }
          [corner.via,corner.to].forEach((at,i)=>{
            if(at.status==='failed')return;
            const [a,b]=project(at.x+(at.o==='X'?1:.5),at.y+(at.o==='Y'?1:.5));
            oval(a,b,size*.21,size*.21,i?'#335c42':'#93501d','#fff2cf',1.5);
            label(i+1,a,b,size*.29,'#fffdf2','Arial');
          });
        }else{
          for(const d of E.DIRECTIONS)if(d!==active)previewMove(d,preview==='block',false);
          if(active)previewMove(active,true,active===hint);
        }
      }
      if(anim&&u<1){
        const [a,b]=project(p.x+(p.o==='X'?1:.5),p.y+(p.o==='Y'?2:1));
        const landing=E.roll(anim.from,anim.dir);
        if(!anim.reverse&&(landing.x!==p.x||landing.y!==p.y)){
          const [x,y]=project(landing.x+.5,landing.y+.5);
          const radius=size*(.47+(u-.76));
          oval(x,y,radius,radius*.76,null,'#895999',size*.052);
          oval(a,b-.5*size,radius,radius*.76,null,'#895999',size*.052);
        }
        for(let i=-2;i<=2;i++){
          const r=size*(u-.76)*1.8;
          oval(a+i*(r+.16*size),b+.02*size-Math.abs(i)*r*.13,size*(1-u)*.25,size*(1-u)*.17,'#c38c4e');
        }
      }
    }
  }
  function demo(){
    const saved={level,state,size,ox,oy};
    const c=document.getElementById('demo');
    ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);size=52;oy=76;
    ctx.lineJoin=ctx.lineCap='round';
    level={rows:['####'],start:[-1,-1],goal:[3,0],switches:[]};state={mask:0};
    for(let k=0;k<3;k++){
      ox=18+270*k;
      for(let x=0;x<4;x++)floorTile(x,0,'#');
      if(k===2){
        const [x,y]=project(3.5,.5);
        oval(x,y,size*.35,size*.28,'#415b4b');label('★',x,y,size*.48,'#fff1b3','Arial');
      }else block({x:k,y:0,o:k?'X':'U'},null,0,false);
    }
    for(const x of [252,522]){
      line([[x-27,55],[x+23,55]],'#657c47',5);
      line([[x+7,40],[x+23,55],[x+7,70]],'#657c47',5);
    }
    ({level,state,size,ox,oy}=saved);
  }
  return {draw,cell,onStone,demo};
};
