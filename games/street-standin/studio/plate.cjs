/* Optional print master. The game only loads the vector art in art.js.
   Run node studio/plate.cjs with playwright-core on NODE_PATH and Chrome. */
'use strict';
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const plate = String.raw`
  // Plate for the lobby. The two props, satchel and puppet are taken from
  // the stage. Only the pose, hat peg and pencil texture are scaled for print.
  function cover() {
    const c=document.createElement('canvas');
    const W=640,H=520,res=3;c.width=W*res;c.height=H*res;bind(c);
    g.scale(res,res);g.fillStyle='#fcf2df'; g.fillRect(0,0,W,H);
    blush(397,391,248,33,'#d39b5630');
    blush(247,396,134,16,'#a16b3b4c'); shadow(269,396,105);
    blush(491,395,123,15,'#a16b3b53'); shadow(493,394,77);
    place(493,265,1);
    path('M-9 -50Q-2 -57 8 -50L10 112H-10Z',grad(-50,170,['#ba7749','#eebb79','#9e5d38']),edge,2.6);
    pen('M-4 -35L-4 98 M0 98L0 35','#fbd499',2.2);
    path('M-67 126Q-67 110 -38 109L-16 105H14L32 109Q67 110 66 126Q3 135 -67 126Z',grad(106,28,['#efbf7e','#ce884b','#9d5c38']),edge,2.6);
    pen('M-60 120Q-54 114 -23 114 M-19 114H13','#ffdc95',2.5);
    rect(-18,94,36,16,7,grad(94,16,['#eab37a','#bd7644']),edge,2.5);
    place(0,0,1,.022);
    rect(-66,-15,132,20,9,grad(-15,20,['#efbe77','#b56e3a']),edge,2.6);
    pen('M-59 -10H60','#fbd599',2.5);
    end();
    hat(2,4,-4,2,.095);
    end();
    place(113,259,1,-.47);
    hat(0,0,0,1.55,0); end();
    pen('M88 281Q104 299 137 291 M98 299L114 303','#ad7545',2.3);
    pen('M133 319Q149 314 164 315 M101 342Q132 335 170 335 M119 363L154 355','#aa7245',2.55);
    actor(1,268,383,1.83,{step:1.06,mood:'panic',tilt:-.16,lift:8,over:1});
    spark(393,200,13,'#ffc55d',.18);
    spark(421,173,9,'#ffe087',-.1);
    const source=g.getImageData(0,0,c.width,c.height).data;
    c.width=W;c.height=H;bind(c);
    const art=g.createImageData(W,H), data=art.data;
    let seed=103;
    const r=()=>(seed=seed*16807%2147483647)/2147483647-.5;
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
      const base=(y*W+x)*4;
      const dx=.36*sin(x*.33+y*.29)+.62*r(),dy=.3*sin(y*.45+x*.22)+.67*r();
      let rr=0,gg=0,bb=0;
      for(let l=0;l<8;l++){
        let xp=floor((x+.52+dx+.95*r())*res);
        let yp=floor((y+.52+dy+.95*r())*res);
        let j=4*(min(W*res-1,max(0,xp))+min(H*res-1,max(0,yp))*W*res);
        rr+=source[j];gg+=source[j+1];bb+=source[j+2];
      }
      const amt=clamp((755-(rr+gg+bb)/8)/340);
      const stroke=sin(2.5*x+2.3*y+.3*cos(.1*x));
      const pencil=(r()+r()+r()+stroke*.48)*(1.4+12*amt);
      data[base]=rr/8+pencil;data[base+1]=gg/8+pencil;data[base+2]=bb/8+pencil;data[base+3]=255;
    }
    g.putImageData(art,0,0);
    return c;
  }
`;

(async () => {
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const tab=await browser.newPage();
    const ink=fs.readFileSync(path.join(root,'art.js'),'utf8')
      .replace("edge = '#73513b'","edge = '#926345'")
      .replace('g.lineWidth=w; g.stroke(d);','g.lineWidth=w*.88; g.stroke(d);')
      .replace('return {stage,icon};',plate+' return {cover};');
    await tab.addScriptTag({content:ink});
    const data=await tab.evaluate(()=>StreetArt.cover().toDataURL('image/webp',.93).split(',')[1]);
    fs.writeFileSync(path.join(root,'cover.webp'),Buffer.from(data,'base64'));
  } finally { await browser.close(); }
})();
