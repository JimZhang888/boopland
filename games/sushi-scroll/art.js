/* Static paper textures and food are painted once at display resolution.
   The moving mat and the slice reuse that artwork during the reveal. */
window.SushiArt=(()=>{
  'use strict';
  const K=window.SushiKitchen, tau=Math.PI*2;
  const food=new Image(), chef=new Image();
  food.src='sticks.webp'; chef.src='chef.webp';
  const ready=Promise.all([food.decode(),chef.decode()]);
  const ink='#795334', paper='#fffaee';
  function random(seed) {
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  function surface(el,w,h,density) {
    const scale=Math.min(3,Math.max(1,density || el.clientWidth*devicePixelRatio/w || 1));
    const a=Math.round(w*scale),b=Math.round(h*scale);
    if(el.width!==a || el.height!==b){el.width=a;el.height=b}
    const c=el.getContext('2d');
    c.setTransform(a/w,0,0,b/h,0,0);
    c.lineCap=c.lineJoin='round';
    c.clearRect(0,0,w,h);
    return c;
  }
  function pigment(c,top,bottom,colors,x=0) {
    const g=c.createLinearGradient(0,top,x,bottom);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function finish(c,f,s,n) {
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=n||1;c.stroke()}
  }
  function oval(c,x,y,w,h,f,s,n,a=0) {
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);finish(c,f,s,n);
  }
  function box(c,x,y,w,h,r,f,s,n=1) {
    c.beginPath();c.roundRect(x,y,w,h,r);finish(c,f,s,n);
  }
  function line(c,x,y,xx,yy,s,n=1) {
    c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);finish(c,null,s,n);
  }
  function note(c,x,y,v,size,col) {
    c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px "Segoe UI", sans-serif';
    c.fillStyle=col;c.fillText(v,x,y);
  }
  // Gently irregular contours with a common angular coordinate.
  function round(c,x,y,rx,ry,r,f,s,n=1) {
    c.beginPath();
    for(let i=0;i<60;i++){
      let a=i*tau/60,m=1+.029*(r()-.5)+.01*Math.cos(a*5);
      c.lineTo(x+Math.cos(a)*rx*m,y+Math.sin(a)*ry*m);
    }
    c.closePath();finish(c,f,s,n);
  }
  function grain(c,x,y,r,amount) {
    c.save();c.clip();
    for(let i=0;i<amount;i++){
      let a=r()*tau, d=Math.sqrt(r());
      oval(c,x+Math.cos(a)*d*185,y+Math.sin(a)*d*185,r()*2+.5,.75,
        r()<.5?'#fffee627':'#58411d17',null,0,r()*tau);
    }
    c.restore();
  }
  const tones=[null,['#ffc588','#f78959','#d86443','#9b4a34'],
    ['#e4ed98','#aac965','#518651','#486d38'],['#ffed90','#ffcf52','#e49b33','#a6712c'],
    ['#f6b3cc','#da78a3','#a34878','#8a4160'],['#74796b','#404e49','#223932','#1d2e2d']];
  function petal(c,v,x,y,a,wx,hy,r) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(wx/20,hy/18);
    const t=tones[v];
    round(c,0,2,21,18,r,'#87542542');
    round(c,0,0,20,17.8,r,pigment(c,-16,17,t.slice(0,3),6),t[3],1.65);
    c.save();c.clip();
    if(v===1){
      for(let i=-2;i<=1;i++){
        c.beginPath();c.moveTo(-22,i*12+7);c.bezierCurveTo(-6,i*12+8,-6,i*12-4,22,i*12-5);finish(c,null,'#fff1cbcc',3);
      }
    }else if(v===2){
      oval(c,0,-1,16.4,14,'#d0e580','#588b46',1.5);
      for(let i=0;i<3;i++){
        c.rotate(tau/3);oval(c,0,-7,2,4,'#f8f5bf','#94b15c',.6,.16);
      }
    }else if(v===3 || v===5){
      c.beginPath();
      for(let i=0;i<110;i++) c.lineTo(Math.cos(i*.16)*i*.19,Math.sin(i*.16)*i*.16);
      finish(c,null,v===3?'#bd773485':'#abb59695',1.5);
    }else{
      for(let i=0;i<12;i++){c.rotate(tau/12);line(c,0,-14,r()*5,-4-r()*3,'#ffe0dfa8',1.5)}
    }
    for(let i=0;i<70;i++) oval(c,r()*40-20,r()*36-18,r()*1,.6,r()<.5?'#80422226':'#fffecc3d');
    c.restore();
    oval(c,-8,-10,5,1.9,'#ffffdd9a',null,0,-.43);
    c.restore();
  }
  function rice(c,r,n,w,h,cx,cy) {
    c.save();c.clip();
    for(let i=0;i<n;i++) {
      const x=cx+(r()-.5)*w,y=cy+(r()-.5)*h;
      oval(c,x,y,r()*2+3.6,2.9,r()>.55?'#fffdf3db':'#f4e6cdb5','#bc986d46',.74,r()*tau);
    }
    c.restore();
  }
  function sushi(c,board,rows,{numbers=false,wrong=[],guide=false}={}) {
    const r=random(17);
    c.save();c.translate(120,119);
    oval(c,0,10,94,91,'#744e2d19');
    round(c,0,6,93,91,r,pigment(c,-70,92,['#343933','#644f3e','#243935']),'#473c30',1.5);
    round(c,0,0,93,92,r,'#52604b','#443d30',2);
    round(c,0,0,87,86,r,pigment(c,-90,90,['#f9edce','#fffef5','#fffae8','#e8ceaa']),'#273c39',2);
    rice(c,r,590,184,181,0,0);
    for(let i=0;i<rows*6;i++){
      const a=i*tau/6;
      const d=rows===1?45:i<6?34:68;
      const x=Math.sin(a)*d,y=-Math.cos(a)*d;
      const w=rows===1?21:i<6?15:22,h=rows===1?29:i<6?16:15;
      if(+board[i]) petal(c,+board[i],x,y,a,w,h,r);
      else if(numbers || guide) {
        c.setLineDash([2,4]);
        oval(c,x,y,w-2,h-2,'#fffcf3b3','#b9a384',1.3,a);
        c.setLineDash([]);
      }
      if(wrong.includes(i)) {
        oval(c,x,y,w+1,h+1,null,paper,6,a);
        oval(c,x,y,w+1,h+1,null,'#b34331',3,a);
        oval(c,x+10,y-10,8,8,'#aa4135',paper,1);
        note(c,x+10,y-9,'!',14,paper);
      }
      if(numbers && i<6) note(c,110*Math.sin(a),-109*Math.cos(a)+1,i+1,20,'#714729');
    }
    c.restore();
  }
  function target(canvas,board,rows,opts) {
    sushi(surface(canvas,240,240),board,rows,opts);
  }
  function bamboo(c,r) {
    box(c,16,13,391,247,8,'#8151242d');
    for(let i=0;i<26;i++){
      const x=15+i*15, y=8+r()*3, h=248-r()*3;

      const g=c.createLinearGradient(x,0,x+15,0);
      ['#c28a51','#f9d794','#ffe8af','#edc284','#d19a5b'].forEach((v,k)=>g.addColorStop(k*.25,v));
      box(c,x,y,15,h,4,g,'#945e37',1);
      for(let j=0;j<14;j++){
        const xx=x+2+r()*10,yy=y+3+r()*(h-18);
        line(c,xx,yy,xx+.35,yy+r()*12,'#9e663a38',.75);
      }
      oval(c,x+7.6,y+h-3,6,2,'#b47a46','#966337',.8);
      for(const yy of [28,56,209,237]){
        line(c,x,yy,x+15,yy+1,'#94643c',4);
        line(c,x,yy-.5,x+15,yy+.5,'#fff5d6',2.6);
        line(c,x+1,yy+2,x+2,yy-2,'#805a3c',1.5);
        line(c,x+2,yy+2,x+3,yy-2,'#fff6d4',1.6);
      }
    }
  }
  function sheet(c,r) {
    box(c,35,37,354,206,8,'#44291147');
    box(c,33,33,354,205,7,pigment(c,30,241,['#405145','#253b38','#566149','#263634']),'#383728',2);
    grain(c,210,130,r,4400);
    for(let j=0;j<370;j++){
      const x=38+r()*337,y=37+r()*190;
      line(c,x,y,x+6,y+4*r(),'#d7d9902c',r()*2);
    }
  }
  function spread(c,r){
    box(c,42,43,336,185,10,'#ecdbb9');
    box(c,43,41,334,182,10,pigment(c,40,223,['#f0dbb6','#fffcf2','#fff9e8','#f1dfc5']));
    rice(c,r,1500,340,190,210,131);
    for(let i=0;i<150;i++) {
      let x=r()*322+49,y=(i%2?44:222)+r()*4-2;
      oval(c,x,y,5,3,'#fff9e9','#c4977644',1,r()*tau);
    }
  }
  function stick(c,id,x,y,scale,size) {
    c.save();c.translate(x,y);c.scale(scale,size);c.rotate(-Math.PI/4);
    const n=id-1;
    c.drawImage(food,(n%3)*180,Math.floor(n/3)*180,180,180,-90,-90,180,180);
    c.restore();
  }
  const cy=(row,rows)=>rows===1?133:row?177:89;
  function slots(c,s) {
    const rows=s.level.rows;
    for(let i=0;i<rows*6;i++){
      const col=i%6,row=i>=6,x=75+54*col,y=cy(row,rows),h=rows===1?155:80;
      if(!row) {
        const index=s.reverse?6-col:col+1;
        box(c,x-14,10,28,28,8,index===1?'#b9573e':'#fff2cc','#885435',1.2);
        note(c,x,25,index,19,index===1?paper:'#714729');
      }
      const highlight=s.guide?.includes(i),wrong=s.errors?.includes(i),anchor=s.guide?.[0]===i;
      if(!highlight&&!wrong)c.setLineDash([4,5]);
      box(c,x-23,y-h/2,46,h,13,highlight?'#ffdf7ec4':'#fffcf0a9',
        highlight?'#467044':wrong?'#bd4731':'#b89262',highlight||wrong?3:1.4);
      c.setLineDash([]);
      if(+s.board[i]) {
        oval(c,x+2,y+5,19,h*.43,'#75462527');
        stick(c,+s.board[i],x,y,.56,rows===1?.67:.34);
      }
      if(highlight) {
        if(anchor){
          oval(c,x,y,12,12,'#53794b',paper,1.5);
          line(c,x-6,y,x+6,y,paper,2.5);line(c,x,y-6,x,y+6,paper,2.5);
        }else oval(c,x,y,5,5,'#53794b',paper,1.4);
      }
    }
    if(rows===2) for(let j=0;j<2;j++){
      const y=cy(j,rows);
      oval(c,25,y,17,17,paper,'#845a40',1.3);
      oval(c,25,y,11,11,null,j?'#507652':'#cdb488',5);
      oval(c,25,y,6,6,j?'#dfcda8':'#507652');
    }
  }
  function base(canvas,s){
    const c=surface(canvas,420,270),r=random(923);
    bamboo(c,r);
    if(s.phase>0) sheet(c,r);
    if(s.phase>1) {spread(c,r);slots(c,s)}
  }
  function roll(c,x,y,r,h,mat) {
    c.save();c.translate(x,y);
    oval(c,6,h*.5,r+8,h*.52,'#6537162d');
    const g=c.createLinearGradient(-r,0,r,0);
    const colors=mat?['#a66d3b','#eac082','#fff0b6','#eab878','#96603b']:
      ['#1c302e','#394a40','#6d7861','#435445','#26302c','#15201e'];
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    box(c,-r,0,r*2,h,10,g,'#463d32',1.6);
    if(mat){
      for(let i=-1.5;i<1.6;i+=.26) {
        let a=r*Math.sin(i);
        line(c,a,4,a,h-3,'#855933',1.2);
      }
      for(let m of [24,h-24]){
        line(c,-r,m,r,m,'#855933',5);line(c,-r,m-1,r,m-1,paper,3);
      }
    }else{
      const rand=random(86);
      for(let i=0;i<730;i++){
        let x=(rand()-.5)*(2*r-10),y=rand()*(h-8);
        line(c,x,y,x+rand()*6-3,y+rand()*8,rand()<.55?'#fff4a124':'#0d1d2163',rand()*2);
      }
    }
    oval(c,0,h,r,10,mat?'#cf9358':'#394734','#433927',1.7);
    if(mat) for(let a=1;a<r;a+=10)oval(c,0,h,a,10*a/r,null,'#926036',1.5);
    else {
      oval(c,0,h,r-5,7,'#eedabd');
      rice(c,random(54),65,r*2,16,0,h);
    }
    c.restore();
  }
  function animate(canvas,flat,mode,t,s) {
    const c=surface(canvas,420,270);
    if(mode==='roll'){
      if(s.reverse){c.translate(420,0);c.scale(-1,1)}
      const x=15+t*338;
      c.save();c.beginPath();c.rect(x,0,420-x,270);c.clip();
      if(s.reverse){c.translate(420,0);c.scale(-1,1)}
      c.drawImage(flat,0,0,420,270);c.restore();
      roll(c,x,9,16+38*t,240,true);
      return;
    }
    if(mode==='cut'){
      roll(c,210,20,70,222,false);
      c.setLineDash([6,6]);line(c,127,140,291,140,paper,2.5);c.setLineDash([]);
      c.translate(-37+64*t,96+44*t);
      c.beginPath();c.moveTo(312,0);c.lineTo(310,38);c.quadraticCurveTo(85,51,62,9);c.lineTo(311,0);
      finish(c,pigment(c,0,44,['#a6b9b4','#f5f6eb','#bac7bf','#fffdef']),'#675341',1.6);
      line(c,121,34,303,34,'#fff',1.6);
      box(c,306,0,87,26,9,'#ac6845','#67472f',2);
      box(c,300,0,17,27,4,'#dfbe88','#6e4a37',1.4);
      for(const x of [336,375]) oval(c,x,12,3,3,paper,ink);
      return;
    }
    c.save();c.translate(210,135);
    const scale=.5+.5*t+.12*Math.sin(t*Math.PI);
    c.scale(scale,scale);
    oval(c,0,7,132,126,'#815e3021');
    oval(c,0,0,132,126,'#c0d6ce','#516b64',1.8);
    oval(c,0,-3,129,121,'#fffdf4','#fbffea',2);
    oval(c,0,-3,123,116,'#eef4e9','#67948e',1.5);
    oval(c,0,0,105,103,'#fffcf2','#b2c8be',2);
    for(let i=0;i<24;i++){
      c.save();c.rotate(i*tau/24);
      oval(c,0,-111,2,4,'#66918b',null,0,.7);c.restore();
    }
    c.rotate((1-t)*-.45);
    c.translate(-120,-120);
    sushi(c,s.view,s.level.rows,{wrong:s.wrong});
    c.restore();
    if(!s.wrong.length){
      const rnd=random(428);
      for(let i=0;i<20;i++){
        c.save();
        c.translate(210+(i%2?1:-1)*(90+t*(43+55*rnd())),132+(rnd()-.5)*225*t);
        c.rotate(t*3+rnd());const k=3+rnd()*6;
        c.beginPath();c.moveTo(-k,0);c.quadraticCurveTo(0,0,0,-k*1.5);c.quadraticCurveTo(0,0,k,0);c.quadraticCurveTo(0,0,0,k*1.5);c.quadraticCurveTo(0,0,-k,0);
        finish(c,i%3?'#ffcc5d':'#f09b72','#ad7644');c.restore();
      }
    }
  }
  function prep(canvas,stage) {
    const c=surface(canvas,420,270,1);
    const r=random(173);
    if(!stage){
      c.save();c.translate(-19,18);c.rotate(-.06);sheet(c,r);c.restore();
      c.save();c.translate(9,-12);c.rotate(.04);sheet(c,r);c.restore();
    }else spread(c,r);
  }
  return {base,animate,target,ready,prep};
})();
