/* Small ink and wash illustrations. All coordinates are local to the object.
   Keep the grain fixed while moving the brushwork. */
'use strict';
function Ink(c) {
  const line='#71503a', fur='#fff6df', light='#fffcf0', rust='#b75738';
  function seed(s) {return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
  function group(x,y,fn,a=0,sx=1,sy=sx){
    c.save(); c.translate(x,y); c.rotate(a);c.scale(sx,sy); fn(); c.restore();
  }
  function tint(alpha,fn){c.save();c.globalAlpha*=alpha;fn();c.restore();}
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function path(d,fill,stroke,w=1.5) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
    return p;
  }
  function stroke(d,col=line,w=1.5){path(d,null,col,w);}
  function oval(x,y,w,h,f,b,l,a=0){
    const p=new Path2D();p.ellipse(x,y,Math.max(.1,w),Math.max(.1,h),a,0,Math.PI*2);return path(p,f,b,l);
  }
  function box(x,y,w,h,r,f,b,l){
    const p=new Path2D();p.roundRect(x,y,w,h,r);return path(p,f,b,l);
  }
  function label(v,x,y,size=26,color=line){
    c.fillStyle=color;c.font='bold '+size+'px Georgia, Cambria, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(v),x,y+size*.04);
  }
  function shade(x,y,w,h,alpha=.26){
    group(x,y,()=>{
      const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(85,53,32,'+alpha+')');g.addColorStop(1,'rgba(107,74,46,0)');oval(0,0,1,1,g);
    },0,w,h);
  }
  function nail(x,y,r=3){
    oval(x,y+1,r+.4,r,'#f9e0a5');oval(x,y,r,r,'#987353','#76533c',.9);oval(x-.4*r,y-.45*r,.45*r,.26*r,'#ffdfac');
    stroke('M'+(x-r*.5)+' '+(y+r*.5)+'l'+r+' -'+r,'#583f2e',.85);
  }
  function carrot(x,y,z=1,angle=0){
    group(x,y,()=>{
      path('M3 -6 Q-4 -19 1 -20 Q5 -21 6 -12 Q11 -25 15 -20 Q17 -18 11 -10 Q21 -16 21 -11 Q20 -7 5 -4Z','#91a658','#566640',1.5);
      stroke('M6 -6l6 -10M7 -6l10 -4','#657744',1.3);
      path('M-15 18 Q-21 17 -8 -6 C-4 -16 7 -11 11 -5 Q17 1 5 8 Q-6 16 -15 18Z',grad(-9,27,'#ffbd55','#e57534'),'#9b562d',1.6);
      stroke('M-9 -4l6 4M4 8l-4 -3M-11 9l3 2','#b45e2e',1.5);
      stroke('M-4 -7q4 -3 8 0','#ffdc85',2.5);
    },angle,z);
  }
  function rabbit(x,y,s=1,t=0,pose={}){
    const {fear=false,jump=0,happy=false,blink=false,look=0}=pose;
    const breath=1.4*Math.sin(t*2.8),scarf=3*Math.sin(4*t)+jump*9;
    group(x,y,()=>{
      // Tufted cotton tail and rear foot
      group(-32,-22+breath,()=>{
        path('M6 -6 C0 -16 -10 -11 -10 -7 Q-18 -6 -15 1 Q-17 8 -11 8 Q-6 14 0 10 L6 7Z',fur,line,1.65);
        stroke('M-13 4q1 4 5 2 M-6 9l4 -1','#d8b893',1.25);
      });
      group(4,-6,()=>{
        path('M-11 -8 Q6 -9 16 -8 Q31 -8 29 2 C26 7 15 6 3 6 L-11 4Z',fur,line,1.8);
        stroke('M20 -3 q4 2 3 7 M15 -2q4 3 3 6','#b58b66',1);
      },-.42*jump);
      group(0,breath*.5,()=>{
        path('M-20 -54 Q-36 -42 -35 -23 C-36 -10 -20 -4 -8 -6 Q5 -4 14 -10 Q31 -26 15 -51Z',grad(-47,42,light,'#f8e3c1'),line,1.85);
        // Sage overalls, turned hem and hand-stitched pocket
        path('M-23 -48 Q-36 -39 -34 -27 Q-22 -15 9 -21 L13 -43 L18 -43 Q28 -25 17 -15 C10 -4 -20 -4 -30 -12 Q-41 -23 -34 -38 Z',grad(-48,37,'#9bab86','#658978'),'#495f51',1.7);
        stroke('M-29 -17q19 10 42 1','#cccf9a',1);
        path('M-27 -22l13 3 -2 9q-12 0 -12 -7Z','#77927a','#4e6b5a',1.15);
        nail(14,-30,2.25);
        group(-13,-7,()=>{
          path('M-12 -5 Q-5 -11 1 -8 C9 -10 18 -5 16 1 Q16 9 -11 6 Q-18 5 -12 -5Z',grad(-9,15,light,'#f3dbb8'),line,1.75);
          stroke('M8 -3q4 4 2 8M3 -2q3 4 2 7','#b39371',1.1);
        },jump*.7);
        // Knotted scarf
        group(-18,-53,()=>{
          path('M0 2 Q-15 -5 -36 7 L-29 11 L-31 17 Q-23 16 -16 12 L-2 13 Z','#d85637','#953e2b',1.55);
          path('M-1 -1 C-12 -11 -32 -3 -44 -9 L-40 -1 L-46 5 Q-38 11 -27 7 Q-9 5 -3 10Z',grad(-9,20,'#ef7b4e','#c84a34'),'#913b27',1.55);
          stroke('M-36 -5l1 12 M-32 -4l1 10 M-25 11l1 3','#ffe2a6',1.7);
          stroke('M-22 1q12 -2 17 4','#ae3e30',1.2);
        },scarf*.022);
        path('M-27 -59 Q1 -54 18 -57 L19 -44 Q7 -36 -23 -45 Q-30 -48 -27 -59Z',grad(-56,15,'#ab3931','#ef6f45'),'#8f3d2b',1.6);
        stroke('M-19 -48q16 7 33 2','#ffc57c',1.8);
        oval(-24,-50,7,6,'#d85337','#903f2f',1.5);
        // Forepaw
        group(1,-36,()=>{
          path('M-10 1 C-9 11 1 13 11 9 Q30 5 21 -4 C16 -9 10 -5 6 -4 L2 -5',grad(-5,17,light,'#f4dfbf'),line,1.7);
          stroke('M15 -5q5 1 5 6 M12 -2q4 0 5 6','#bd956e',1.15);
        },fear?-.88:happy?-.99:-jump*.35);
      });
      group(2,-78+breath,()=>{
        // Ears swivel from separate roots.
        function ear(b,a,h,w){
          group(b,-16,()=>{
            path('M-9 9 C-15 -2 -17 -25 -11 -40 C-5 -56 9 -53 12 -37 Q18 -13 7 10Z',grad(-48,59,'#fff9e9','#f6e1be'),line,1.7);
            path('M-5 1 C-12 -17 -8 -41 -2 -41 Q6 -44 7 -24 Q9 -9 3 2Z',grad(-41,43,'#f6b799','#e68f79'),'#cb936e',1);
            stroke('M-9 -32q-3 10 -1 19 M3 -37q3 8 2 14','#fff2cf',1.6);
          },a,w,h);
        }
        ear(2,-.24+Math.sin(t*2)*.04-jump*.45,1.07,.94);
        ear(-14,-.78+Math.sin(t*2.2)*.05-jump*.28,.99,1.04);
        const head=path('M-28 -11 Q-23 -24 -11 -25 L-13 -29 Q-5 -28 -3 -26 L2 -30 L5 -26 Q25 -25 30 -7 Q39 1 32 14 C28 24 14 31 -2 29 Q-22 28 -29 17 L-33 18 L-32 12 L-36 10 L-32 5 Q-35 -4 -28 -11Z',grad(-27,56,light,'#fff5de','#f2d6ad'),line,1.8);
        c.save(); c.clip(head);
        path('M-31 8 Q-23 17 -10 19 Q5 24 26 15 Q32 12 36 6 L37 30 L-33 34Z','#ebc99d70');
        oval(22,10,13,10,'#fff4df');
        for(let i=0;i<3;i++)oval(2,9,11-i*2,7-i,'#f597693c');
        c.restore();
        stroke('M-23 -10l4 -4M-17 -13l3 -3 M-26 10l4 3M-23 15l4 2M-9 23l4 1M-3 24l3 0','#cfa57b',1);
        stroke('M-3 9l2 -3 M1 10l2 -4 M5 9l1 -2','#d77b58',1.05);
        if(blink||happy)stroke('M7 0q4 -8 9 -1','#593f2b',2.5);
        else{
          oval(12,-1,fear?5.2:4.25,fear?6.8:5.65,'#483223');
          oval(13,-3.5,1.55,1.7,light);oval(10,1.8,1,.78,'#cf9561');
        }
        stroke(fear?'M7 -13q0 -4 6 -5':'M7 -11q3 -3 6 -2','#845837',1.75);
        path('M28 1q4 -4 8 -1 Q36 4 32 5 Q28 4 28 1Z','#ae634d','#67432f',1.25);
        if(fear)oval(25,12,2.3,3,'#73432e');
        else stroke('M32 5q-3 7 -9 4','#774830',1.35);
        stroke('M20 12l-9 2 M21 15l-7 4 M34 9l6 2','#b18458',.95);
      },fear?-.18:happy?-.14:.075+look+.025*Math.sin(t*2.8));
    },jump*.09,s);
  }

  function cart(x,y,roll=0){
    group(x,y,()=>{
      box(-38,-24,76,9,3,'#b07947',line,1.8);
      path('M-31 -25l-1 -42 8 -5 55 1 2 45 -8 5Z','#95c3bf','#515f5a',1.5);
      box(-32,-67,58,43,3,grad(-67,43,'#a4ceca','#669b9c'),'#405d60',1.7);
      stroke('M-31 -53h57M-31 -38h57M26 -53l6 -4m-6 19l6 -4','#54777a',1.5);
      stroke('M-28 -51h51M-28 -36h51M-30 -65h54','#d7e8ce',1);
      path('M-30 -33L18 -65L24 -60L-24 -26Z','#d7cca4','#4a6665',1.5);
      for(const q of [-32,19]){
        box(q,-68,7,44,1,'#85b1ad','#4b6b68',1.25);
        nail(q+3,-64,1.7); nail(q+3,-28,1.7);
      }
      for(const p of [-22,22]){
        oval(p,-9,10,10,'#665044',line,1);
        group(p,-9,()=>{
          oval(0,0,7,7,'#b58757','#3d3932',1.5);
          stroke('M-5 0h10 M0 -5v10',line,1.4);oval(0,0,2.8,2.8,'#f1cd86',line,1.2);
        },roll);
      }
    });
  }
  function bell(x,y,tilt=0,s=1) {
    group(x,y,()=>{
      oval(0,-12,4,5,null,'#97703b',2.4);
      oval(0,9,3,4,'#926234',line,1.5);
      path('M-11 5 C-5 1 -12 -10 -1 -11 C10 -12 6 0 11 5 L12 8 Q0 11 -12 8Z',grad(-12,24,'#ffde7a','#eea735','#db7c2c'),'#85542d',1.7);
      stroke('M-10 5Q0 8 10 5 M-5 1q0 -6 2 -7','#fff0a8',2.1);
    },tilt,s);
  }

  function post(x,y,w,h,num,id,rated=false,lit=false){
    const rnd=seed(807+id*19031),d=7+num*1.7;
    group(x,y,()=>{
      path('M3 0L'+d+' -7H'+(w+d-4)+'Q'+(w+d)+' -7 '+(w+d)+' -2V'+(h-8)+'L'+(w-3)+' '+h+'Z',grad(-4,h,'#aa673c','#c78a4d','#ac6636'),'#805134',1.7);
      for(let k=0;k<3;k++)stroke('M'+(w+2+k*2.8)+' 4l-1 14 1 '+(h-30),'#82432289',1);
      const cols=[['#e5a95a','#ffdb90','#edb56e'],['#d38c48','#fac479','#dda159'],['#cb7b45','#f2b56d','#dc8e52'],['#b96740','#e89b64','#cd7e49']][num-1];
      const face=box(0,0,w,h,6,grad(0,h,...cols),'#774328',2);
      c.save();c.clip(face);
      const px=(.18+rnd()*.65)*w,py=(.25+rnd()*.6)*h;
      for(let i=0;i<8;i++){
        const rw=(.09+.102*i)*w, rh=(.06+.11*i)*h;
        const ring=new Path2D();
        for(let k=0;k<=42;k++){
          const a=k/42*Math.PI*2,o=.97+.05*rnd()+.07*Math.sin(3*a+i*.4);
          ring.lineTo(px+Math.cos(a)*rw*o,py+Math.sin(a)*rh*o);
        }
        path(ring,null,'#88421e34',1.4);
        group(0,1.8,()=>path(ring,null,'#ffefbb73',1.3));
      }
      const edge=id%2?w:0,sign=id%2?-1:1,fy=Math.floor(.55*h+rnd()*h*.32);
      stroke('M'+edge+' '+fy+'l'+sign*9+' -4 -'+(sign===1?'3':'0')+' -3 '+sign*8+' -6','#86452699',1.35);
      for(let j=0;j<18;j++)oval(rnd()*w,rnd()*h,1.3,.72,'#824c1d30');
      box(2.3,2.1,w-5,h-5,5,null,'#ffebaf',1.9);
      path('M0 0H'+w+'v6Q'+w/2+' 4 0 9Z','#9e592433');
      if(lit)box(0,0,w,h,5,'#fff0aea0');
      if(rated){
        box(-1,h-13,w+2,12,3,grad(h-13,12,'#b4cbc4','#80a39d'),'#596b59',1.55);
        nail(7,h-7,2.4);nail(w-7,h-7,2.4);
      }
      c.restore();
      if(num && id>=0){
        const cy=(h-(rated?11:0))/2+1,size=Math.min(38,h*.56,w*.62);
        label(num,w/2+1,cy+1.8,size,'#ffe2a5');
        label(num,w/2,cy,size,'#683e24');
      }
    });
  }
  function timber(x,y,w,h,id=0,plank=false){
    const r=seed(512+id*9581);
    group(x,y,()=>{
      const d=plank?Math.min(w*.24,9):10,depth=plank?17:8;
      path('M0 3L'+d+' '+(-depth)+'H'+(w+d-2)+'L'+(w+d)+' '+(h-depth)+'L'+(w-1)+' '+h+'Z',grad(-depth,h,'#ffe3a1','#c88744','#915830'),'#795135',1.75);
      if(plank) {
        for(let j=0;j<4;j++){
          const dx=(5-j)*d/6,Y=-depth+j*4;
          stroke('M'+(dx+1)+' '+Y+'q'+(w*.36)+' 1 '+(w-5)+' 0','#ac603443',1);
        }
        if(w>32){nail(d+3,-8,2.35);nail(w-5,-8,2.35);}
      }
      const p=box(0,0,w,h,Math.min(4,w*.18),grad(0,h,'#efba76','#dfa561','#c88444'),'#81512f',1.9);
      c.save();c.clip(p);
      for(let i=0;i<Math.ceil(w/16);i++){
        const sx=r()*w-15,sy=r()*h;
        stroke('M'+sx+' '+sy+'q22 -4 39 -1t34 -1',i%2?'#a76b3966':'#ffdda175',1.15);
      }
      if(w>50) {
        const kx=w*.2+r()*w*.6;
        oval(kx,h*.62,8,2.6,null,'#98502f7e',1.05,-.12);
        oval(kx+1,h*.62,4,1.2,'#9f583282');
      }
      stroke('M2 2H'+(w-2),'#ffdf9b',2);c.restore();
      if(!plank){nail(8,h*.5);nail(w-8,h*.5);}
    });
  }
  // Inlaid support range and a lacquered plumb bob.
  function gauge(y,h,lo,hi,x,alarm=false){
    group(0,y,()=>{
      const from=3*lo,to=3*hi,cx=3*x,mid=h*.54;
      stroke('M0 '+mid+'H300','#986033a8',3);
      if(to>from){
        stroke('M'+from+' '+mid+'H'+to,'#fff3cf',10);
        stroke('M'+from+' '+mid+'H'+to,'#426756',6);
        for(const p of [from,to])stroke('M'+p+' '+(mid-6)+'v12','#315844',3);
      }
      group(cx,mid,()=>{
        c.setLineDash([4,4]); stroke('M0 -23V23',alarm?'#b93224':'#71432f',2.2);c.setLineDash([]);
        const bob='M-8 -6Q-1 -15 8 -6L9 0L0 11L-9 0Z';
        path(bob,null,'#fff8d9',5);path(bob,alarm?'#c63726':'#e36139','#873627',1.8);
        stroke('M-5 -4l4 -2','#ffd297',2.45);
      });
      if(alarm && (x<lo||x>hi)){
        const lr=x<lo?-1:1;
        group(cx,mid,()=>stroke('M14 0h24m-10 -8l11 8 -11 8','#b22c23',4),0,lr,1);
      }
    });
  }
  function flag(x,y,t=0,s=1){
    group(x,y,()=>{
      shade(0,0,27,6,.46);
      path('M-3 0L-2 -123L3 -123L4 0Z','#bf8b52','#785237',1.7);
      stroke('M0 -121V-4','#fbe2a6',1.5);
      const wave=4*Math.sin(t*2.9);
      const cloth='M3 -113C25 -123 44 '+(-100+wave)+' 78 '+(-109+wave)+'L60 '+(-86+wave)+'L77 '+(-69+wave)+'C43 '+(-57+wave)+' 28 -81 3 -68Z';
      path(cloth,grad(-119,56,'#ff9862','#db5237','#be442d'),'#913f2b',1.9);
      stroke('M7 -109C24 -117 43 '+(-97+wave)+' 71 '+(-105+wave)+' M7 -73C28 -83 40 '+(-65+wave)+' 65 '+(-72+wave),'#ffbc76',1.6);
      group(30,-91+wave*.27,()=>{
        oval(0,5,8,6,'#fff0c9');oval(-8,-3,3,4,'#fff0c9',null,0,-.35);
        oval(1,-6,3,4,'#fff0c9');oval(9,-3,3,4,'#fff0c9',null,0,.4);
      },.16);
      for(const a of [-112,-72])box(-5,a,11,5,1.8,'#ffd88e','#916038',1.25);
      oval(0,-124,6.7,7.2,'#edb85b',line,1.75);oval(-1.8,-126,2.5,2,'#fff2bf');
      stroke('M-11 0l-4 -7m6 6l1 -4M10 1l4 -5','#859149',2.5);
    },0,s);
  }
  function bank(x,y,w,h,id){
    group(x,y,()=>{
      const rand=seed(1257+id*509),gray='#9c8262';
      // River stones are arranged in staggered courses and fade into paper.
      const cut=new Path2D('M6 7 Q4 35 28 '+(h-4)+'Q'+w*.4+' '+(h+10)+' '+(w-24)+' '+h+'Q'+(w-8)+' 66 '+(w-7)+' 4Z');
      c.save(); c.clip(cut);path(cut,'#c2a67c');
      for(let j=0;j<4;j++){
        let p=j%2?-27:-6;
        while(p<w){
          const q=35+rand()*40,sy=10+j*31+rand()*4;
          group(p,sy,()=>{
            path('M0 17 Q2 -2 12 -1 L'+(q-7)+' 1 Q'+(q+6)+' 3 '+(q+2)+' 19 Q'+q+' 37 '+(q*.74)+' 34 L10 34Q-4 31 0 17Z',
              grad(1,35,...(rand()>.5?['#ecdbb8','#d8bd94']:['#f5e7c9','#e0c7a3'])),gray,1.2);
            stroke('M9 12 Q13 3 24 6','#fff1cf',1.8);
            for(let u=0;u<7;u++){
              const dx=q*(.25+.6*rand()),dy=13+rand()*16;
              oval(dx,dy,rand()*2+.5,.96,'#a6855b60');
            }
          });
          p+=q;
        }
      }
      path(cut,grad(20,h-17,'#72502934','#fcf2df12','#faf2dfeb'),gray,1.4);c.restore();
      let turf='M1 10Q-3 -5 13 -13 L'+(w-16)+' -14 Q'+(w+7)+' -9 '+w+' 9';
      for(let i=w;i>0;){
        const z=Math.min(i,17+rand()*19);
        turf+='Q'+(i-3)+' '+(28+rand()*9)+' '+(i-z)+' '+(13+rand()*6);
        i-=z;
      }
      path(turf+'Z',grad(-14,38,'#e1dc92','#c3ce7d','#a5af61'),'#858147',1.65);
      stroke('M8 4Q12 -6 25 -7H'+(w-19),'#f3e8a0',2);
      for(let j=0;j<w*.23;j++)oval(rand()*(w-20)+10,rand()*17-3,rand()*3+.5,1.2,j%2?'#81853863':'#fffab673');
      for(const a of [15,w-24]) stroke('M'+a+' 7l-5 -5m7 5l-1 -9m4 8l4 -5','#92934d',1.9);
    });
  }
  function water(x,y,w,h,slant,t){
    group(x,y,()=>{
      c.transform(1,slant,0,1,0,0);
      const rnd=seed(112);
      for(let i=0;i<4;i++){
        let d='M0 '+(i*4);
        for(let j=0;j<w;j+=25)d+='q12 '+(rnd()*14-3)+' 25 '+(rnd()*4-2);
        d+='l-30 '+(h-5)+'h-'+(w-41)+'Z';
        path(d,grad(0,h,'#80b7ac65','#add7cb38','#b1dfd200'));
      }
      for(let j=0;j<w/20;j++){
        const u=rnd()*(w-38)+5,v=rnd()*(h-14)+4;
        stroke('M'+(u+4*Math.sin(u+t*2))+' '+v+'q8 3 18 0t12 0',j%3===0?'#628f876b':'#fff8e8a6',1.5+rnd());
      }
    });
  }
  function star(x,y,size,col='#df982a'){
    group(x,y,()=>path('M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11',col,'#c2762f',.8),0,size);
  }
  return {group,tint,path,stroke,grad,oval,box,label,shade,nail,carrot,rabbit,cart,bell,post,timber,gauge,flag,bank,water,star};
}
