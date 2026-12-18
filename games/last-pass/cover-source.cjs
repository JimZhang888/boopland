// Run against a local Playwright page with the game loaded. Reuses the actual player artwork.
module.exports=async page=>{
  const data=await page.evaluate(()=>{
    const drawing=document.createElement('canvas');
    drawing.width=1280; drawing.height=832;
    const ctx=drawing.getContext('2d');ctx.scale(2,2);
    const {paper,line,shape,player,net,ball,oval,wash}=PitchInk(ctx);
    ctx.fillStyle=wash(0,415,'#fff5df','#fcf2df');ctx.fillRect(0,0,640,416);
    ctx.save();ctx.translate(0,26);
    shape('M85 285Q159 265 260 263L358 165L547 157L461 269Q392 316 215 314Q111 313 85 285Z',wash(147,312,'#a9bf8e70','#e3d9a646'),null);
    shape('M219 272L340 151L533 151M310 267L420 267L459 218',null,'#fffce7',5);
    for(let j=0;j<13;j++){
      let x=99+j*31,y=280+Math.sin(j*.93)*21;
      line(x,y,x+2,y-4,'#8c925c72',1.3);line(x+3,y,x+7,y-3,'#8c925c9f',1.3)
    }
    oval(439,157,102,8,'#87683229');
    ctx.save();ctx.translate(340,152);ctx.transform(1,0,-.16,1,0,0);
    net(0,0,185,96);ctx.restore();
    oval(463,166,35,6,'#8058343b');
    player(465,169,2,0,-1,.6,0,1.9,.23);
    oval(189,308,96,11,'#915b3428');oval(189,303,48,6,'#73432730');
    ctx.save();ctx.translate(204,313);ctx.rotate(-.08);player(0,0,0,0,1,.59,1.34,5.3,-.07);ctx.restore();
    shape('M275 254 Q326 235 356 199',null,'#ca743b',3.3);
    shape('M269 246 Q312 228 341 199',null,'#dc985a',1.6);
    shape('M289 262 Q324 247 349 219',null,'#c98852',1.7);
    ctx.setLineDash([9,10]);shape('M399 161Q410 142 406 120',null,'#99834c',3.8);ctx.setLineDash([]);
    oval(366,278,31,5,'#79533027');ball(375,183,32,-.4);
    shape('M93 172L119 176M78 189L113 191M95 205L115 205',null,'#99744e',1.7);
    shape('M115 90L101 69M132 78L126 58M150 69L152 56',null,'#d18b35',4);
    ctx.restore();
    paper(640,416,12500);
    const output=document.createElement('canvas');
    output.width=640;output.height=416;
    output.getContext('2d').drawImage(drawing,0,0,640,416);
    return output.toDataURL('image/webp',.94);
  });
  require('node:fs').writeFileSync('cover-play.webp',Buffer.from(data.split(',')[1],'base64'));
};
