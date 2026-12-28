'use strict';
// Preview, saved outfits and PNG portraits all use this single wearing pass.
Studio.sceneSource=async function(id){
  if(!Studio.scenes[id])await loadWardrobeLayer(Studio.sceneFiles[id]);
  if(!Studio.scenes[id])throw Error('Missing scene '+id);
  return Studio.scenes[id];
};
Studio.figure=async function(state,target=null){
  const s=Studio.restore(state),plan=Studio.couture(s);
  const {head,piece,art,legLayer,draw,masked}=Studio.person;
  const {e,line,star,at,p,pair,repeat,tint}=Studio.paint;
  const parts=Studio.accessories(s),hc=Studio.palettes.dye[s.dye];
  const detail=[e(28,133,1,1,'#633e3a'),pair(repeat(10,j=>e(9+j*2.5,133+Math.sin(j*8)*3,.68,.68,'#954d39','none',0,.67))),at(p('M0 4Q-8 -4 0 -2Q8 -4 0 4','#b22e48'),-30,134),pair(star(32,134,4,'#fff9a7')+star(26,137,2))][s.detail]||'';
  const features=detail+at(parts.pin,0,-12)+
    at(parts.ear,0,16,.82)+at(parts.glasses,0,1,.899);
  const extras=at(parts.neck,0,-11,.997)+at(parts.wrist,0,s.coat>=0||plan.long?83:66,.82);
  const faceKey=['detail','neck','pin','ear','glasses'].map(k=>s[k]).join('/');
  const sun=s.hat===4,beret=s.hat===5;
  const layers=['bust','arm','legs','shoe'+s.shoe,'hair',...plan.keys];
  if(sun)layers.push('underbrim');
  for(const k of ['fringe','bag','flowers','hat'])if(s[k]>=0&&(k!=='fringe'||s[k]))layers.push(k+s[k]);
  const [face,jewels,bracelet,...loaded]=await Promise.all([head(s),art('j'+faceKey,features),art('b'+s.neck+'/'+s.wrist+':'+(s.coat>=0||plan.long),extras),...layers.map(key=>piece(key,s))]);
  const a=Object.fromEntries(layers.map((k,i)=>[k,loaded[i]]));
  const canvas=target?.canvas||document.createElement('canvas');
  if(!target){canvas.width=1280;canvas.height=2000;}
  const c=canvas.getContext('2d');
  c.save();
  c.translate(canvas.width/2,target?.top||0);
  c.scale(target?.scale||2,target?.scale||2);
  c.imageSmoothingQuality='high';
  c.save();c.translate(0,943);c.scale(plan.dress&&plan.legStart>850?200:110,18);
  const shade=c.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,'#613a3890');shade.addColorStop(1,'#55343700');c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
  function pose(){
    c.save();
    const angle=[.048,-.041,-.038,.041,.043,-.038,-.045,.049,-.022,.038][s.hair];
    c.translate(0,170);c.rotate(angle);c.scale(1.035,1.035);c.translate(0,-170);
  }
  const hat=a['hat'+s.hat];
  pose();
  if(sun)draw(c,a.underbrim);
  c.fillStyle=tint(hc,-.41);c.beginPath();c.ellipse(0,110,46,53,0,0,Math.PI*2);c.fill();
  // The nape is behind the model. Face-framing strands are a separate pass.
  const nape=[
    'M-52 112H50L42 220H-43Z',
    'M-49 111H51L46 224H-44Z',
    'M-52 110H49L43 221H-46Z',
    'M-44 102H44Q44 165 0 168Q-44 165 -44 102',
    'M-46 103H46Q41 159 0 163Q-41 159 -46 103',
    'M-46 110H46Q41 159 0 166Q-41 159 -46 110',
    'M-50 109H52L47 216H-50Z',
    'M-43 110H44Q39 158 0 161Q-39 158 -43 110',
    'M-44 100H44Q44 161 0 168Q-44 161 -44 100',
    'M-49 108H48Q34 166 0 164Q-34 166 -49 108'
  ];
  c.fill(new Path2D(nape[s.hair]));
  if([1,4,7,8,9].includes(s.hair))masked(c,a.hair,'M-200 120H200V410H-200Z');
  c.restore();
  const legs=legLayer(s,a.legs,a['shoe'+s.shoe]);
  masked(c,legs,'M-110 '+plan.legStart+'H110V980H-110Z');
  const covered=s.coat>=0||plan.long;
  if(covered){
    masked(c,a.bust,'M-40 142H40V193L60 205V278H-60V205L-40 193Z');
    masked(c,a.arm,'M-145 439H145V540H-145Z');
  }else{
    draw(c,a.bust);draw(c,a.arm);
  }
  function garment(item){
    if(s.coat<0)draw(c,item);
    else masked(c,item,'M-30 158H30L51 202V296L43 315V334L107 355L310 372V970H-310V372L-107 355L-43 334V315L-51 296V202Z');
  }
  if(!plan.dress){garment(a['top'+s.top]);}
  garment(a[plan.bottom]);
  if(!covered)masked(c,a.arm,'M-157 303H157V540H-157Z');
  if(s.coat>=0)draw(c,a['coat'+s.coat]);
  if(s.bag>=0){const bag=a['bag'+s.bag];draw(c,{...bag,y:bag.y+36});}
  if(s.flowers>=0){
    c.save();c.translate(-103,485);c.rotate(-.57);c.translate(118,-485);draw(c,a['flowers'+s.flowers]);c.restore();
  }
  const cuff=covered?458:444;
  masked(c,a.arm,'M-160 '+cuff+'H160V538H-160Z');
  draw(c,bracelet);
  pose();
  // Tuck high buns and ponytail roots inside the crown. Locks below the
  // temples keep their own silhouette, including the separate fringe layer.
  c.save();
  if(sun||beret)c.clip(new Path2D('M-200 110H-85Q-62 88 -48 56Q0 28 48 56Q62 88 85 110H200V415H-200Z'));
  draw(c,face);
  // Carry the face-framing layer below the jaw before switching to the
  // back layer. A temple-height cut leaves a hard step on wide faces.
  if(s.hair===1)masked(c,a.hair,'M-180 0H180V185H0V390H-180Z');
  else if([4,7,8,9].includes(s.hair))masked(c,a.hair,'M-180 0H180V184H-180Z');
  else draw(c,a.hair);
  if(s.fringe>0)draw(c,a['fringe'+s.fringe]);
  c.restore();
  draw(c,jewels);
  if(sun||beret){
    c.save();
    const d=c.getTransform().a;
    c.shadowColor=sun?'rgba(82,42,18,.32)':'rgba(61,18,23,.34)';
    c.shadowBlur=5*d;c.shadowOffsetY=3*d;
    draw(c,hat);
    c.restore();
  }else if(hat){
    const up=[3,4,8].includes(s.hair)&&[1,2,6].includes(s.hat)?7:0;
    draw(c,{...hat,y:hat.y-up});
  }
  c.restore();
  c.restore();
  return canvas;
};
Studio.loadImage=async function(src){
  const im=new Image();
  im.src=src.startsWith('<svg')?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src):src;
  await im.decode();
  return im;
};
Studio.picture=(()=>{
  const scenes=new Map();
  return async function(canvas,state,zoom=0){
    const s=Studio.restore(state);
    if(!scenes.has(s.scene)){
      const task=Studio.sceneSource(s.scene).then(Studio.loadImage);
      scenes.set(s.scene,task);
      task.catch(()=>scenes.delete(s.scene));
    }
    const bg=await scenes.get(s.scene);
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,side=Math.max(w,h);
    ctx.drawImage(bg,(w-side)/2,(h-side)/2,side,side);
    ctx.fillStyle='rgba(255,248,238,.12)';ctx.fillRect(0,0,w,h);
    const scale=zoom===2?Math.max(h/960,Math.min(w/275,h/310)):zoom?Math.max(h/960,Math.min(w/440,h/600)):Math.min(w/636,h/1000);
    // Render portrait crops at the destination scale, retaining the original face resolution.
    await Studio.figure(s,{canvas,scale,top:zoom?0:(h-1000*scale)/2});
    ctx.save();
    if(s.light>=0){
      ctx.fillStyle=['#ffcc752b','#7c79c633','#ff849528','#aa6e3322'][s.light];ctx.fillRect(0,0,w,h);
      const glow=ctx.createRadialGradient(0,0,0,0,0,side*.82);
      glow.addColorStop(0,'#ffffdf68');glow.addColorStop(1,'#ffffdf00');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    }
    if(s.effect>=0)for(let i=1;i<68;i++){
      const x=w*(i*71%137)/137,y=h*(i*113%167)/167;
      if(Math.abs(x-w/2)<w*.145&&y<h*.7)continue;
      ctx.save();ctx.translate(x,y);ctx.rotate(i*1.31);
      ctx.fillStyle=['#ffb8c1','#fff2b2','#fffff9','#fffbf6'][s.effect];ctx.globalAlpha=.5+i%5*.1;
      const r=side*(.002+i%7*.0014);ctx.beginPath();
      if(s.effect===1){
        for(let j=0;j<8;j++){const a=j*Math.PI/4;ctx.lineTo(Math.sin(a)*r*(j%2?.27:1.65),Math.cos(a)*r*(j%2?.27:1.65));}
      }else if(s.effect===3){ctx.globalAlpha=.25;ctx.arc(0,0,r*3,0,Math.PI*2);}
      else ctx.ellipse(0,0,r,r*(s.effect===0?.42:1),0,0,Math.PI*2);
      ctx.fill();ctx.restore();
    }
    if(s.frame>=0){
      const f=s.frame,pad=Math.min(w,h)*.026;
      ctx.strokeStyle=['#fffbef','#c29d57','#71374b','#ffebeb'][f];ctx.lineWidth=f===0?pad*2:pad*.16;
      ctx.strokeRect(pad,pad,w-2*pad,h-2*pad);
      if(f>0){ctx.lineWidth=pad*.06;ctx.strokeRect(pad*1.48,pad*1.48,w-2.96*pad,h-2.96*pad);}
    }
    ctx.restore();
    return canvas;
  };
})();
