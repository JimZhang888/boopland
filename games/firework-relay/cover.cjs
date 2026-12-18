// Repaint the lobby miniature using the in-game brushes.
const {chromium}=require(process.env.PW_PATH||'playwright');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage();
 for(let path of ['relay.js','brush.js'])await p.addScriptTag({path:__dirname+'/'+path});
 const url=await p.evaluate(()=>{
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  canvas.width=640;canvas.height=428;
  const A=Brush;
  let seed=98;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  c.fillStyle='#fcf2df';c.fillRect(0,0,640,428);
  const pool=new Path2D('M72 236 Q57 177 118 151 Q110 81 182 87 Q221 13 314 65 Q371 26 423 80 Q503 60 510 139 Q593 154 559 218 Q608 279 523 291 Q530 364 448 353 Q389 404 337 370 Q280 397 226 367 Q137 393 123 322 Q36 317 72 236Z');
  for(let i=0;i<27;i++){
    c.save();c.translate(rand()*14-7,rand()*12-6);c.strokeStyle='#3147601a';c.lineWidth=rand()*12;c.stroke(pool);c.restore();
  }
  const g=c.createLinearGradient(0,40,0,380);g.addColorStop(0,'#26394f');g.addColorStop(1,'#43596e');c.fillStyle=g;c.fill(pool);
  c.save();c.clip(pool);
  for(let i=0;i<180;i++)A.dot(c,70+rand()*484,42+rand()*335,rand()*1.55,'#ffedbc80');
  c.restore();
  for(let [x,y,r] of [[119,189,12],[246,81,9],[427,115,13],[163,317,8],[321,294,15],[518,225,10],[214,342,7],[367,77,6],[467,254,7]])A.twinkle(c,x,y,r,'#ffdf94');
  for(let [x,y,r] of [[72,126,16],[104,107,8],[121,367,10],[515,91,10],[546,116,19],[575,316,12],[559,339,8]])A.twinkle(c,x,y,r,'#e9ac5e');
  function bloom(kind,x,y,size,age){
    c.save();c.translate(x,y);c.scale(size,size);A.bloom(c,{kind,x:0,y:0},age);c.restore();
  }
  bloom('ring',234,197,1.74,.49);
  bloom('delay',368,153,1.12,.39);
  c.lineCap='round';
  c.strokeStyle='#ffdf93';c.lineWidth=4;c.setLineDash([1,11]);c.beginPath();c.moveTo(235,213);c.bezierCurveTo(240,316,387,184,457,174);c.stroke();c.setLineDash([]);
  A.token(c,'ring',253,287,0,3.14);
  A.token(c,'seek',460,178,0,2.5);
  A.token(c,'fan',393,290,-.91,2.75);
  const m=c.getImageData(0,0,640,428);
  for(let i=0;i<m.data.length;i+=4){
    const n=(rand()-.5)*17;
    for(let j=0;j<3;j++)m.data[i+j]+=n;
  }
  c.putImageData(m,0,0);
  return canvas.toDataURL('image/webp',.94);
 });
 fs.writeFileSync(__dirname+'/cover-play.webp',Buffer.from(url.split(',')[1],'base64'));
 }finally{await b.close();}
})()
