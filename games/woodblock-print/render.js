/* The same self-contained masks drive the desk, album and offline PNG. */
const Paper=(()=>{
  const {inks}=WoodArt;
  let serial=0;
  const surface=()=>'<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1680" viewBox="0 0 240 280" stroke-linecap="round" stroke-linejoin="round">';
  const frames='<path d="M13 43V15h23M204 15h23v28M13 239v26h23m168 0h23v-26" fill="none" stroke="#88856f" stroke-opacity=".52" stroke-width=".75"/>';
  const stops=(p)=>{
    const a=inks[p.ink],z=inks[p.to];
    if(a===z)return [[0,a,.79],[.31,a,.95],[.55,a,1],[1,a,.87]];
    const m=p.mid/100;
    return [[0,a,.87],[m-.2,a,.97],[m+.2,z,1],[1,z,.88]];
  };
  const css=p=>'linear-gradient('+(p.axis==='r'?90:180)+'deg,'+stops(p).map(([x,c])=>c+' '+x*100+'%').join(',')+')';
  const transform=p=>'translate('+p.x+' '+p.y+') rotate('+p.angle+' 120 140) translate(120 140) scale('+(p.flip?-1:1)*p.scale/100+' '+p.scale/100+') translate(-120 -140)';
  function cutPath(c){
    const segments=[];
    for(let plane=0;plane<4;plane++){
      if((plane & (c.reflect||0))!==plane)continue;
      const points=c.points.map(([x,y])=>[plane&1?240-x:x,plane&2?280-y:y]);
      segments.push('M'+points.join('L')+'l.05 .05');
    }
    return segments.join('');
  }
  const stroke=c=>'<path fill="none" stroke="'+(c.tool==='pen'?'white':'black')+'" stroke-width="'+c.width+'" d="'+cutPath(c)+'"/>';
  function mask(p){return Press.blocks[p.src][p.id].replaceAll('#fff2d4','#211e1a').replaceAll('#ffdfad','#655143')+p.cuts.map(stroke).join('');}
  function layer(p,preview=false){
    const id='wood'+(++serial);
    const grad='<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="22" y1="32" x2="'+(p.axis==='r'?218:22)+'" y2="'+(p.axis==='r'?32:248)+'">'+
      stops(p).map(([x,c,a])=>'<stop offset="'+x+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</linearGradient>';
    const rect='<rect width="240" height="280"';
    return '<g class="printed-ink" transform="'+transform(p)+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+grad+
      '<mask id="'+id+'-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="280" fill="white" color="white" stroke="none">'+mask(p)+'</mask></defs>'+
      rect+' mask="url(#'+id+'-mask)" fill="'+(preview?'#925726':'url(#'+id+')')+'" opacity="'+(preview?1:p.thin?.52:.97)+'"/></g>';
  }
  const print=b=>b.layers.map(p=>layer(p)).join('');
  const proof=b=>WoodArt.works[b.index].blocks.map((_,i)=>layer(Press.target(b,i))).join('');
  // Stable cotton flecks and short dry streaks, independent of frame rate.
  function grain(ctx,w,h,k){
    let seed=1297;
    const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<w*h*.33;i++){
      ctx.fillStyle=rng()<.6?'#fff6d8':'#704f35';
      ctx.globalAlpha=.017+rng()**5*.165;
      ctx.fillRect(rng()*w,rng()*h,(.28+rng()**7*1.6)*k,(.24+rng()*.47)*k);
    }
    ctx.globalAlpha=1;
  }
  const tile=document.createElement('canvas');
  tile.width=tile.height=280;
  grain(tile.getContext('2d'),280,280,1.8);
  document.documentElement.style.setProperty('--fibres','url('+tile.toDataURL()+')');
  async function download(b){
    const source=surface()+'<rect width="240" height="280" fill="#fff4dc"/>'+print(b)+'</svg>';
    const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml;charset=utf-8'}));
    try{
      const img=new Image();img.src=url;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=1680;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0);
      const pattern=ctx.createPattern(tile,'repeat');
      ctx.scale(2,2);ctx.fillStyle=pattern;ctx.fillRect(0,0,720,840);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw Error('PNG');
      const a=document.createElement('a');
      a.download='Woodblock-'+(WoodArt.works[b.index]?.name||'studio')+'-'+Date.now()+'.png';
      a.href=URL.createObjectURL(blob);a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    }finally{URL.revokeObjectURL(url);}
  }
  return {frames,layer,proof,print,transform,css,stroke,cutPath,download};
})();
