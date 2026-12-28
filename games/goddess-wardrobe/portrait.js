'use strict';
// Eye/brow/iris/lip anchors in six independently painted 512px portrait plates.
Studio.beauty=(()=>{
  const metrics=[
    [256,241,193,182,330,392,62,489],[257,242,194,182,328,387,58,485],
    [259,247,204,182,335,394,52,489],[254,239,207,180,329,394,56,493],
    [257,234,184,182,328,392,52,496],[259,268,210,178,335,394,53,495]
  ];
  const clamp=v=>Math.max(0,Math.min(v,1));
  const channels=c=>c.slice(1).match(/../g).map(n=>parseInt(n,16));
  const tintSkin=[[1,.997,1.02],[1.055,1.06,1.085],[.98,.896,.84],[.885,.724,.65],[.67,.463,.415],[.483,.338,.328]];
  function dye(data,id){
    const color=channels(Studio.palettes.dye[id]);
    for(let j=0;j<data.length;j+=4){
      if(!data[j+3])continue;
      const value=(data[j]*.3+data[j+1]*.56+data[j+2]*.14)/255;
      for(let k=0;k<3;k++)data[j+k]=value<.45?color[k]*(.24+value*1.69):color[k]+(255-color[k])*(value-.45)*1.48;
    }
  }
  function skin(bytes,id,shoe=-1,w=0){
    const rates=tintSkin[id];
    for(let i=0;i<bytes.length;i+=4){
      if(!bytes[i+3])continue;
      const r=bytes[i],g=bytes[i+1],b=bytes[i+2];
      if(shoe>=0){
        const y=i/bytes.length,x=Math.abs((i/4%w)/w-.5);
        // Fall off at the vamp, following the curved pearl trim.
        const end=[.796,.708,.60,.445][shoe];
        const edge=end-.062*Math.pow((x-.205)/.17,2);
        if(y>edge+.03||r-b<16||g-b<5||r<132)continue;
        const weight=clamp((edge+.03-y)/.043)*clamp((r-b-16)/9);
        for(let k=0;k<3;k++)bytes[i+k]+=((bytes[i+k]*[.92,.94,.94][k]+[21,20,27][k])*rates[k]-bytes[i+k])*weight;
        continue;
      }
      bytes[i]=(r*.92+21)*rates[0];
      bytes[i+1]=(g*.94+20)*rates[1];
      bytes[i+2]=(b*.94+27)*rates[2];
    }
  }
  const sources=s=>[s.face,[0,2,1,3,4,5][s.eyes],[0,2,1,3,4][s.brow]];
  function face(s,all){
    const [cx,ey,by,,,ly,lipW,chin]=metrics[s.face],origin=all[s.face],pixels=new Uint8ClampedArray(origin);
    const [,eyeSource,browSource]=sources(s);
    const iris=channels(Studio.palettes.iris[s.iris]),lip=channels(Studio.palettes.lips[s.lips]);
    const blush=['#f87179','#e04377','#d98346','#9b5f9e','#fa6455','#c4163e'][s.makeup];
    const cheeks=blush?channels(blush):null;
    const tones=tintSkin[s.skin];
    const result=document.createElement('canvas');result.width=result.height=512;
    const ctx=result.getContext('2d');
    for(let y=1;y<510;y++)for(let x=1;x<510;x++){
      const j=(y*512+x)*4;
      if(!pixels[j+3])continue;
      const dx=x-cx,ax=Math.abs(dx),dy=y-ey;
      // Independent soft-edged patches, centered on each painted eye and brow line.
      function insert(id,sy,opacity){
        const u=metrics[id][0]+dx,v=Math.round(sy);
        const off=(v*512+u)*4;
        if(!all[id][off+3])return;
        for(let k=0;k<3;k++)pixels[j+k]+=(all[id][off+k]-pixels[j+k])*opacity;
      }
      if(ax>=22&&ax<=151){
        // A shared seam above the lashes avoids a second brow when switching from a
        // high-arched to a low-arched portrait. Sample each feature at its native scale.
        const blend=clamp((ax-22)/9)*clamp((151-ax)/10);
        const brow=metrics[browSource],m=metrics[eyeSource];
        // Blend into unpainted forehead skin between brow and eyelid. The sloping
        // lower boundary follows the arched or angled brow instead of sampling lashes.
        const native=eyeSource===s.face&&browSource===s.face;
        if(!native&&dy<8&&dy>=-95){
          const skin=(Math.round(ey-86+dy*.11)*512+Math.round(cx+dx*.68))*4;
          const f=blend*clamp((dy+95)/18);
          for(let k=0;k<3;k++)pixels[j+k]+=(origin[skin+k]-pixels[j+k])*f;
        }
        const arc=[0,1,0,1,0][s.brow]?(83-ax)*.18:Math.max(0,76-ax)*.11;
        const dyBrow=dy+50;
        if(!native&&dyBrow<29&&dyBrow>-38){
          insert(browSource,brow[2]+dyBrow,blend*clamp((dyBrow+34)/14)*clamp((15+arc-dyBrow)/7));
        }
        if(dy>-34&&dy<50){
          const de=dy/1.04,upper=[32,24,34,22,33,37][s.eyes];
          if(!native)insert(eyeSource,m[1]+de,blend*clamp((dy+upper)/11)*clamp((49-dy)/14));
          if(s.eyes!==5&&s.iris!==0){
            const ix=dx+m[0]-(dx>0?m[4]:m[3]),rad=Math.hypot(ix,de);
            const a=clamp((20-rad)/3)*clamp((de+14)/5)*clamp(([16,13,18,12,14][s.eyes]-de)/4)*clamp((pixels[j]-45)/44)*clamp((219-pixels[j])/44);
            const l=(pixels[j]+pixels[j+1])/246;
            for(let k=0;k<3;k++)pixels[j+k]+=(iris[k]*l-pixels[j+k])*a*.68;
          }
        }
      }
      if((s.face!==0||s.lips!==0)&&Math.abs(y-ly)<32&&ax<lipW+5){
        const f=clamp((pixels[j]-pixels[j+1]-39)/47)*clamp((29-Math.abs(y-ly))/8)*clamp((lipW+4-ax)/9);
        const l=(pixels[j+1]-117)*.88;
        for(let k=0;k<3;k++)pixels[j+k]+=(lip[k]+l-pixels[j+k])*f*.91;
      }
      if(cheeks){
        const opacity=Math.max(0,1-Math.hypot((ax-97)/69,(dy-63)/44))*.22;
        for(let k=0;k<3;k++)pixels[j+k]+=(cheeks[k]-pixels[j+k])*opacity;
      }
      const keep=1-.36*clamp((lipW-ax)/12)*clamp((23-Math.abs(y-ly))/10)*clamp((pixels[j]-pixels[j+1]-30)/40);
      for(let k=0;k<3;k++)pixels[j+k]*=1+(tones[k]-1)*keep;
    }
    ctx.putImageData(new ImageData(pixels,512,512),0,0);
    ctx.globalCompositeOperation='destination-in';
    if(s.face===0)ctx.fill(new Path2D('M100 207Q250 -77 412 207L470 209V329Q454 351 411 345V505H101V345Q58 351 42 329V209Z'));
    else ctx.fill(new Path2D('M'+(cx-153)+' 229Q'+cx+' -93 '+(cx+153)+' 229Q'+(cx+212)+' 198 '+(cx+176)+' 297L'+(cx+164)+' 327V506H'+(cx-164)+'V327L'+(cx-176)+' 297Q'+(cx-212)+' 198 '+(cx-153)+' 229Z'));
    const sx=[.252,.253,.252,.25,.245,.246][s.face],sy=[.226,.213,.226,.216,.236,.22][s.face];
    return {img:result,x:-cx*sx,y:175-chin*sy,w:512*sx,h:512*sy};
  }
  return {skin,dye,face,sources};
})();
