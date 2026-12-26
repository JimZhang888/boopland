// Painted puppet parts for both the boat and the passenger list.
(() => {
  'use strict';
  const palette = {
    e:['#acc8d4','#708ea5','#536479','#e28468'],
    b:['#d59761','#975532','#754631','#83a787'],
    p:['#fff8e5','#d4c7ae','#654d45','#ecac3e'],
    r:['#fff7df','#e4bca0','#98644f','#e58a86'],
    f:['#f5a14e','#c55c30','#8f482c','#70a7a0'],
    c:['#bec8cb','#818893','#525868','#df9b47'],
    d:['#ffe07a','#f7a03c','#ad6a35','#7eaa84'],
    g:['#b9cf82','#74a672','#5e7745','#ef9659']
  };
  const sizes = {e:1.12,b:1.04,p:1.03,f:.96,r:.92,c:.93,d:.80,g:.83};
  const black='#493531', milk='#fff4d8', pink='#f39a86', dark='#514850';
  let c, fur, shade, ink, scarf;
  const saved = f => {c.save();f();c.restore();};
  function both(f) { for (const s of [-1,1]) saved(() => { c.scale(s,1); f(s); }); }
  function paint(p,fill,stroke,width) {
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (stroke) { c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p); }
  }
  function path(d,fill,stroke=ink,w=1.15) {paint(new Path2D(d),fill,stroke,w);}
  function line(d,color=ink,w=1.05) {path(d,null,color,w);}
  function oval(x,y,rx,ry,fill,stroke=null,w=1,a=0) {
    const p = new Path2D();p.ellipse(x,y,rx,ry,a,0,Math.PI*2);paint(p,fill,stroke,w);
  }
  function light(x,y,r,base,edge) {
    const g=c.createRadialGradient(x-r*.27,y-r*.36,r*.04,x,y,r);
    g.addColorStop(0,base);g.addColorStop(.45,base);g.addColorStop(1,edge);return g;
  }
  function puff(x,y,rx,ry,base=fur,s=shade,t=ink,a=0) {
    saved(()=>{ c.translate(x,y); c.rotate(a); c.scale(1,ry/rx);
      oval(0,0,rx,rx,light(0,0,rx,base,s),t,1.15);
    });
  }
  function body(id) {
    const panda=id==='p', chick=id==='d';
    if (id==='f'||id==='c') saved(()=>{
      c.translate(-4,2);
      path('M-8 41 C-48 51 -47 21 -36 13 Q-34 25 -18 25 Z',light(-29,22,24,fur,shade));
      if(id==='f')path('M-40 33 Q-45 21 -36 13 Q-35 21 -28 23 L-33 24 L-31 29 L-37 28 Z',milk,null);
      else line('M-40 25 L-34 23 M-39 32 L-29 28',ink,3);
    });
    puff(0,27,23,21);
    puff(0,32,15,15,milk,'#e7c397',null);
    if (id!=='d') {
      path('M-21 17 Q-24 28 -34 31 L-28 33 L-28 37 Q-16 33 -12 22',scarf);
      path('M-22 16 C-24 31 24 31 22 16 L18 12 L-20 12 Z',scarf);
      line('M-18 19 Q-4 27 19 19 M-28 30 L-24 33','#ffefcb',1.8);
      puff(4,25,3.3,3.5,'#ffdc73','#d98837','#945b36');
      line('M4 25 v2','#7c573c');
    }
    both(s=>{
      const paw = panda?dark:chick?'#f48f35':id==='f'?milk:fur;
      const rim = panda?black:chick?'#d97136':id==='f'?'#d99c6a':shade;
      puff(20,28,7.2,10.5,panda?dark:fur,panda?black:shade,ink,s===1?.55:-.18);
      puff(13,42,9.6,chick?4.5:8.6,paw,rim,ink,.22);
      if (!chick) {
        oval(13,43,4.7,3.3,panda?'#897374':id==='e'?'#bacbd3':'#f3ae95',null,1,.25);
        for (let j=0;j<3;j++)oval(10+3.5*j,38.8+(j===1?-1:0),1.15,1.4,'#ffffffad');
      }
      line('M20 33 l2 -2 M22 34 l2 -2','#5d352d60',.75);
    });
  }
  function ears(id) {
    both(s=>{
      if(id==='e') {
        puff(30,-4,16,22,fur,shade,ink,.17);
        puff(32,-3,10,15,'#efb5a8','#ce8f8c',null,.25);
        line('M38 -10 Q42 -5 38 2','#f8d4bb',1.5);
      } else if (id==='r'){
        puff(15,-30,9,20,fur,shade,ink,s>0?.42:.14);
        oval(15,-30,4.5,14,pink,null,1,s>0?.42:.14);
        line('M14 -40 l-1 4','#ffe3d2',1.7);
      } else if (id==='c'||id==='f'){
        path('M10 -21 Q19 -34 29 -35 Q34 -29 30 -6',light(20,-20,15,fur,shade));
        path('M16 -20 Q22 -28 27 -30 Q30 -26 28 -14','#ed967d',ink,.85);
        if(id==='f')path('M21 -32 Q27 -36 29 -35 Q32 -31 31 -23 L28 -28 L27 -25 Q27 -31 21 -32','#854432',null);
      } else if(id==='b'||id==='p') {
        const p=id==='p';
        puff(23,-18,11,11,p?dark:fur,p?black:shade);
        oval(23,-18,6.6,6.4,p?'#746062':'#f6bf87',ink,.9);
      }
    });
  }
  function cap() {
    saved(()=>{
      c.translate(-5,-24);c.rotate(-.19);
      path('M-11 2 Q-23 -10 -2 -10 Q21 -11 12 2',light(0,-6,15,'#fff7dc','#d9d9c6'));
      path('M-12 -1 Q0 -4 13 -1 L12 4 Q0 0 -12 4 Z','#58728a');
      oval(0,1,3.3,3.4,'#f1b958',ink,.9);
      line('M0 -1 v4 M-2 1 Q0 4 2 1',milk,.9);
      line('M-10 -6 L-8 -3 M10 -6 L8 -3','#aaa387',.8);
    });
  }
  function head(id,blink,mood) {
    ears(id);
    const fox=id==='f',cat=id==='c',frog=id==='g',bird=id==='d',panda=id==='p';
    const eyeY=frog?-13:bird?0:2;
    const eyeX=frog?17:id==='e'?16:13;
    if (fox||cat) {
      path('M-28 -12 Q-23 -25 -2 -25 Q22 -26 28 -12 L31 -3 L35 1 L32 2 L36 7 L31 7 C24 27 -24 27 -31 7 L-36 7 L-32 2 L-35 1 L-31 -3 Z',light(0,0,31,fur,shade));
      path('M-30 7 Q-18 2 -5 10 Q0 8 5 10 Q16 2 31 7 C23 26 -22 26 -30 7',light(0,8,27,milk,'#f7dcb8'),null);
      if(cat) {
        both(()=>{path('M5 -24 Q7 -7 13 -23 M30 -5 L21 -2 L31 0 M31 2 L23 4 L32 6',shade,null);});
        path('M-4 -24 Q1 -3 4 -24',shade,null);
        both(()=>{line('M21 9 l15 -1 M21 12 l12 3',ink,.92);});
      }
    } else {
      puff(0,0,31,frog?22:25.5);
      if(id==='e') {
        line('M-5 -15 Q0 -13 5 -15 M-3 -11 Q0 -10 3 -11','#647c9080',.98);
        both(()=>{path('M7 11 Q10 22 14 12 Q11 13 10 9',milk,ink,.82);});
      }
      if (id==='b') puff(0,9,13,10,milk,'#f3c792',null);
      if (id==='r'||panda) oval(0,9,10,8,'#fffaea');
      if(bird)path('M-6 -23 Q-16 -37 0 -28 Q4 -39 7 -31 Q14 -33 11 -27 L7 -23',fur);
      if(frog) {
        oval(0,11,21,10,'#dde699');
        both(()=>{puff(17,-13,12,13);oval(17,-13,8.2,8.8,milk);});
      }
    }
    both(()=>{
      if (panda) puff(14,1,8.8,11,'#66595a','#483942',null,-.45);
      if (!frog&&!panda)line('M11 -6 q2 -2 5 -1',ink,1.3);
      const x=eyeX, y=eyeY;
      if (blink||mood===1) {
        line('M'+(x-3.6)+' '+(y+1)+' q3 -5 7 0',black,2.1);
      } else if (mood===2) {
        line('M'+(x+3)+' '+(y-3)+' l-6 3 l6 3',black,2.1);
      } else {
        oval(x,y,frog?4:3.05,4.05,'#3e3030');
        oval(x-.9,y-1.65,1.19,1.22,'#fffbed');
        oval(x+.95,y+1.85,.67,.64,'#dcb99e');
      }
      oval(21,8,5,3.2,'#ef887581');
      line('M19 9 l1 -2 M22 9 l1 -2','#ffdecc',.9);
      if (!frog)line('M22 -13 l2 2 M24 -14 l2 3','#fffae29c',1);
      line('M22 15 l2 -2 M24 15 l2 -2','#82504357',.84);
    });
    if(bird) {
      path('M-7 7 Q0 -2 7 7 Q0 16 -7 7','#f49438');
      line('M-6 7 Q0 8 6 7');
    } else if(id==='e') {
      path('M-6 4 Q-5 -1 3 2 Q6 3 6 8 C5 18 9 21 15 18 Q21 17 18 23 C9 34 -9 27 -6 4',light(0,11,15,fur,shade));
      line('M-3 7 l5 0 M-3 11 l4 0 M-2 15 l4 -1 M15 20 q3 1 1 3','#61788b',.95);
    } else if (frog) {
      line('M-13 5 Q0 16 13 5',ink,1.7);
      both(()=>oval(3,0,1,1.3,ink));
    } else {
      path('M-4 6 Q-4 3 0 3 Q7 3 3 7 Q0 11 -4 6',id==='r'?'#c6796d':black,null);
      line('M0 7 v3 q2 4 5 1 M0 10 q-2 4 -5 1',black,1.35);
    }
    if(id==='b'||id==='e') cap();
    if(id==='g'||id==='r')saved(()=>{
      c.translate(id==='g'?-6:21,id==='g'?-22:-19);
      for(let j=0;j<5;j++){c.rotate(1.257);oval(4,0,4,2.9,'#fff5cc','#ad674e',.75);}
      oval(0,0,3,3,'#f4a348',ink,.75);
    });
  }
  const cache=new Map();
  function part(id,idx) {
    const key=id+idx;
    if(!cache.has(key)) {
      const sheet=document.createElement('canvas');sheet.width=sheet.height=336;
      c=sheet.getContext('2d'); c.scale(3,3);c.translate(56,56);
      c.lineCap=c.lineJoin='round';
      [fur,shade,ink,scarf]=palette[id];
      if (!idx) body(id); else head(id,idx===2,idx-3);
      cache.set(key,sheet);
    }
    return cache.get(key);
  }
  function draw(ctx,id,x,y,size,{roll=0,nod=0,bob=0,blink=false,mood=0,portrait=false}={}) {
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.rotate(roll);
    if(!portrait) {
      ctx.translate(0,-47);
      ctx.drawImage(part(id,0),-56,-56,112,112);
    }
    ctx.translate(Math.sin(nod)*6,bob);ctx.rotate(nod);
    ctx.drawImage(part(id,mood?3+mood:blink?2:1),-56,-56,112,112);
    ctx.restore();
  }
  function icon(el,id) {
    const ctx=el.getContext('2d');
    el.width=el.height=128;
    draw(ctx,id,64,id==='r'?83:74,id==='e'?133:id==='r'?158:174,{portrait:true});
  }
  window.Puppets={draw,sizes,icon};
})();
