'use strict';
Studio.person=(()=>{
  const cache=new Map();
  function memo(key,make){
    if(!cache.has(key)){
      if(cache.size>=85)cache.delete(cache.keys().next().value);
      const task=make();
      cache.set(key,task);
      task.catch(()=>{if(cache.get(key)===task)cache.delete(key)});
    }
    return cache.get(key);
  }
  const bitmap=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const read=src=>Studio.loadImage(src).then(img=>{
    const canvas=bitmap(img.width,img.height),ctx=canvas.getContext('2d');
    ctx.drawImage(img,0,0);
    return canvas;
  });
  const transform=(key,src,convert)=>memo(key,async()=>{
    const canvas=await read(src),ctx=canvas.getContext('2d');
    const image=ctx.getImageData(0,0,canvas.width,canvas.height);
    convert(image.data,canvas.width);ctx.putImageData(image,0,0);
    return canvas;
  });
  function pixels(id){
    return memo('head'+id,async()=>{
      const {heads,files}=Studio.portraits;
      if(!heads[id])await loadWardrobeLayer(files['head'+id]);
      return (await read(heads[id])).getContext('2d').getImageData(0,0,512,512).data;
    });
  }
  async function head(s){
    const key=['face','skin','brow','iris','eyes','makeup','lips'].map(k=>s[k]).join('/');
    return memo('face'+key,async()=>{
      const faces=[];
      await Promise.all([...new Set(Studio.beauty.sources(s))].map(async id=>{faces[id]=await pixels(id)}));
      return Studio.beauty.face(s,faces);
    });
  }
  async function piece(key,s){
    const hair=key==='hair',a=hair?Studio.portraits.locks[s.hair]:Studio.wearArt[key];
    if(!a.src){
      await loadWardrobeLayer(hair?Studio.portraits.files['wig'+s.hair]:Studio.wearFiles[key]);
      if(!a.src)throw Error('Missing layer '+key);
    }
    const shoe=key.startsWith('shoe')?s.shoe:-1;
    let img;
    if(key.startsWith('fringe'))img=await transform(key+'/'+s.dye,a.src,bytes=>Studio.beauty.dye(bytes,s.dye));
    else if(hair)img=await transform('wig'+s.hair+'/'+s.dye,a.src,bytes=>Studio.beauty.dye(bytes,s.dye));
    else if(['arm','bust','legs'].includes(key)||shoe>=0)img=await transform(key+'/'+s.skin,a.src,(bytes,w)=>Studio.beauty.skin(bytes,s.skin,shoe,w));
    else img=await memo(key,()=>Studio.loadImage(a.src));
    return {...a,img};
  }
  async function art(key,svg){
    const src='<svg xmlns="http://www.w3.org/2000/svg" width="832" height="1404" viewBox="-208 0 416 702" stroke-linejoin="round" stroke-linecap="round"><defs>'+Studio.paint.defs+'</defs>'+svg+'</svg>';
    return {x:-208,y:0,w:416,h:702,img:await memo(key,()=>Studio.loadImage(src))};
  }
  function legLayer(s,legs,shoes){
    const canvas=bitmap(400,1060),c=canvas.getContext('2d');c.scale(2,2);c.translate(100,-430);
    draw(c,legs);draw(c,shoes);
    if(s.sock>=0){
      const y=[808,808,685,685,564,564,438,438][s.sock];
      c.globalCompositeOperation='source-atop';
      c.fillStyle=['#fff9f0d9','#1d1529dc','#fff9f0e0','#21172be0','#fff9efa0','#2213249a','#e4a78261','#ae4a6477'][s.sock];
      // End at the shoe opening, keeping the upper and the toe box visible.
      const opening=s.shoe===3?'L45 888Q22 874 0 888Q-22 874 -45 888':
        'L44 902Q40 936 0 918Q-40 936 -44 902';
      c.fill(new Path2D('M-92 '+y+'H92V870L46 870'+opening+'L-46 870H-92Z'));
      if(s.sock<6){
        c.fillRect(-100,y,200,8);
        c.fillStyle='#b57c6a59';c.fillRect(-100,y+8,200,1.3);
      }
      c.globalCompositeOperation='source-atop';
      c.fillStyle='#77506618';
      for(let x=-65;x<65;x+=4)c.fillRect(x,y,1,858-y);
    }
    return {img:canvas,x:-100,y:430,w:200,h:530};
  }
  function draw(c,a){c.drawImage(a.img,a.x,a.y,a.w,a.h)}
  function masked(ctx,a,path){
    ctx.save();ctx.clip(new Path2D(path));draw(ctx,a);ctx.restore();
  }
  return {memo,head,piece,art,legLayer,draw,masked};
})();
