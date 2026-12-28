/* Pencil layers are painted at high resolution once and reused on the board.
   All character poses, cloth, woodwork and blades are original to this game. */
window.GatherArt = (() => {
  'use strict';
  const ink='#504032', dark='#3f3330', red='#bd4936', straw='#efbc65';
  let c, seed = 3650, cover=false;
  const sprites = new Map();
  const rng = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function wash(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function paint(r,fill,line=ink,w=2.2) {
    if (fill) { c.fillStyle=fill; c.fill(r); }
    if (!line || !w) return;
    c.strokeStyle=line; c.lineWidth=w*(cover?.68:1); c.stroke(r);
    // A second, dry contour, offset by a fraction of a millimetre.
    if (w>1.5) {
      c.save(); c.translate((rng()-.5)*2,(rng()-.5)*2);
      c.globalAlpha*=.34; c.lineWidth=w*.55; c.stroke(r); c.restore();
    }
  }
  const shape = (d,...a)=>paint(new Path2D(d),...a);
  const pen = (d,line=ink,w=1.4)=>shape(d,null,line,w);
  function oval(x,y,rx,ry,...a) {
    const r=new Path2D();r.ellipse(x,y,rx,ry,0,0,7);paint(r,...a);
  }
  function under(x,y,angle,fn) {
    c.save();c.translate(x,y);c.rotate(angle);fn();c.restore();
  }
  function glint(x,y,s,color='#fff8e1') {
    under(x,y,0,()=>{
      c.scale(s,s);shape('M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8',color,null);
    });
  }
  function hand(x,y,angle) {
    under(x,y,angle,()=>{
      shape('M-10 -5 Q-7 -13 1 -10 Q10 -11 12 -4 Q15 0 10 5 C8 12 -5 13 -10 6 L-13 2Z',wash(0,-9,2,9,'#fff0c9','#ecae83'));
      pen('M-8 -6 Q-3 -10 2 -4 Q5 0 0 1 L-4 0 M9 2 L6 0 M8 6 L4 4','#ab6a4f',1.55);
    });
  }
  function boot(x,y,a) {
    under(x,y,a,()=>{
      shape('M-9 -9 L7 -10 L7 1 Q18 2 17 10 Q15 15 -8 12 Q-13 10 -10 4Z',wash(-4,-9,5,12,'#625552','#393436'));
      shape('M-10 7 Q2 10 17 6 L17 10 Q12 14 -9 12Z','#ecd6ac',ink,1.6);
      shape('M-11 -10 L8 -11 L9 -3 Q-2 -1 -11 -3Z','#b79261',ink,1.6);
      pen('M-8 -8 L6 -9 M8 4 L12 4','#f7dc9d');
    });
  }
  function hero(pose) {
    const stride=pose==='stride', flying=pose==='run'||stride, reach=pose==='cast', hurt=pose==='hurt';
    const cloth=wash(-30,0,33,61,'#9ac8b0','#5a9489','#346165');
    const hair=wash(-40,-69,15,8,'#685549','#4c4240','#342e2d');
    const ribbon=wash(-98,13,-40,44,'#ef9350','#db5f3e','#a6372a');
    // The loose tails mark the direction of travel.
    shape(flying||reach
      ? 'M-14 8 C-46 -13 -64 18 -94 -6 Q-90 7 -79 11 L-92 13 C-69 33 -51 1 -21 23Z'
      : 'M-14 9 C-60 7 -50 39 -91 29 Q-87 35 -77 40 L-90 44 C-56 62 -43 22 -18 25Z', ribbon,'#834131',2.2);
    shape(flying||reach
      ? 'M-22 15 C-49 -2 -63 34 -105 17 Q-101 27 -90 31 L-101 36 C-62 48 -59 20 -23 24Z'
      : 'M-15 15 C-41 19 -68 2 -85 21 L-73 20 L-79 28 C-55 20 -40 35 -15 26Z',
      wash(-84,0,-20,21,'#e47946','#cf4831','#a43425'),'#8c3928',2.3);
    pen(flying||reach?'M-96 24 Q-73 32 -57 20 M-85 3 Q-77 10 -63 7':'M-77 40 Q-63 46 -50 33 M-76 19 Q-65 15 -56 18','#ffc480',1.65);
    // Dark split trousers under a flared robe, bent feet.
    shape('M-19 35 L11 35 Q31 47 26 63 L6 67 L-1 53 Q-8 69 -25 66 L-36 50Z', '#49494b');
    boot(stride?-15:flying?-39:-27,flying?(stride?65:54):66,stride?-.13:flying?-1.05:-.32);
    boot(stride?32:reach?29:20,flying?(stride?54:62):67,stride?.52:reach?.25:.12);
    // Back arm, thumb and gold cuff.
    hand(-48,34,-2.6);
    shape('M-12 11 Q-39 8 -47 26 L-37 44 Q-22 41 -16 31Z',cloth);
    shape('M-44 21 L-36 20 L-28 39 L-36 44Z', straw);
    pen('M-32 20 Q-28 31 -24 33 M-29 18 L-21 24','#43726e',2);
    shape('M-21 6 Q-10 2 11 8 L14 30 L30 52 Q20 60 5 60 L-4 50 L-7 61 Q-31 60 -46 47 Q-30 38 -23 27Z',cloth,ink,2.7);
    shape('M-24 13 Q-6 37 11 37 L18 42 L-7 52 L-5 44 L-28 52 L-10 40Z','#31585e66',null);
    shape('M-19 10 L-11 8 L12 28 L9 35Z','#ffedc2',ink,1.9);
    shape('M9 13 L16 17 L-12 42 L-19 35Z','#f1dbab',ink,1.9);
    pen('M-39 46 Q-31 54 -11 56 M4 52 L22 51 M-29 41 L-17 38','#aaceac',1.9);
    shape('M-26 30 Q-2 36 13 28 L17 36 Q-4 44 -28 38Z','#8c4835');
    shape('M-5 31 L7 30 L9 38 L-4 40Z', straw,ink,1.7);
    oval(1,35,1.6,1.6,'#996539',null);
    pen('M-20 35 Q-25 44 -18 49 L-24 54 M-18 46 L-18 56','#c55237',2.7);
    oval(-20,45,5,5,'#96b591',ink,1.6);
    oval(-20,45,1.5,1.5,'#feebbd',null);
    if (reach) {
      shape('M10 13 Q31 11 44 2 L51 23 Q22 35 12 27Z',cloth);
      shape('M39 3 L47 0 L54 22 L46 24Z',straw);
      under(55,9,-.22,()=>{
        shape('M-9 -6 Q-13 -13 -8 -16 Q-4 -18 -1 -8 L1 -8 L13 -19 Q17 -21 18 -16 L11 -6 L20 -10 Q26 -9 23 -4 L10 5 Q16 12 6 13 Q-3 14 -9 9Z',wash(0,-17,0,9,'#ffecc2','#ecae83'),ink,2);
        pen('M5 4 L12 2 M4 8 L9 7 M-5 -5 Q2 -5 2 1','#a76c4e');
      });
    } else {
      shape('M13 13 Q23 15 30 27 L37 35 L27 47 Q10 40 6 25Z',cloth);
      shape('M19 38 L28 25 L35 27 L27 44Z',straw);
      hand(stride?36:34,stride?30:36,stride?-.12:.28);
    }
    shape('M-30 6 Q-6 14 24 6 L20 19 Q12 25 -5 22 Q-24 23 -32 16Z',ribbon);
    pen('M-26 13 Q-14 19 -2 18 M14 15 Q6 20 2 19','#f69c6d',1.9);
    // Hair tied high with a brass pin.
    under(0,hurt?5:0,hurt?-.18:flying?.07:0,()=>{
      oval(-24,-68,20,18,hair,ink,2.5);
      shape('M-40 -70 Q-41 -86 -21 -86 Q-6 -87 -6 -72 Q-18 -80 -21 -74 L-24 -76Z','#605248',null);
      pen('M-40 -65 Q-43 -81 -27 -83 M-35 -67 Q-32 -79 -23 -81 M-22 -82 Q-12 -81 -11 -73','#9b8270',1.8);
      shape('M-41 -57 L-9 -66 L-6 -57 L-34 -48Z',ribbon,ink,2.1);
      pen('M-48 -58 L-8 -72',ink,5.2);
      pen('M-48 -58 L-8 -72',straw,2.7);
      oval(-48,-58,5.4,5.4,'#e4ad4c');
      oval(-49,-60,2,1.55,'#ffedb3',null);
      shape('M-42 -12 C-53 -39 -38 -63 -14 -65 C11 -73 42 -57 44 -31 L42 -5 Q40 9 20 12 L-22 13 Q-39 12 -44 0 L-37 2 L-48 -10Z',hair,ink,2.8);
      shape('M-31 -24 Q-20 -47 10 -45 Q37 -52 40 -24 L42 -14 C50 -4 37 13 14 14 Q-13 16 -24 5 Q-35 -7 -31 -24Z',
        wash(-1,-44,12,14,'#d49a69','#ffdcaa','#fff0cf','#ffd6a0'),ink,2.3);
      oval(-25,-9,10,11,'#fac591');
      pen('M-30 -11 Q-26 -16 -22 -8 L-26 -6','#bc7a5e',1.8);
      shape('M-42 -21 Q-30 -46 -8 -51 Q18 -59 37 -43 Q45 -36 44 -24 Q34 -27 26 -35 L28 -26 Q18 -29 13 -37 L6 -26 L6 -33 Q-4 -22 -12 -20 L-11 -14 L-18 -18 Q-17 -9 -16 -3 Q-25 -8 -24 -19Z',hair,ink,2);
      shape('M-42 -31 Q-39 -58 -14 -60 L-21 -52 Q-4 -61 12 -57 L6 -54 Q19 -54 30 -46 L-5 -47 L-31 -32Z','#746357',null);
      pen('M-38 -31 Q-28 -50 -16 -54 M-37 -41 Q-28 -55 -22 -55 M-11 -53 L-4 -56 M6 -55 Q16 -54 22 -51 M-15 -25 Q-6 -27 -2 -34 M-36 -14 Q-34 -6 -29 -2','#a38b70',1.65);
      shape('M-43 -32 Q-13 -50 37 -44 L42 -33 Q4 -41 -41 -22Z',wash(-43,-30,34,-41,'#bc4831','#f0764b','#c4482c'),ink,2.1);
      pen('M-38 -29 Q-14 -43 30 -41','#ffac75',1.8);
      oval(21,-39,6,6,'#efb84e',ink,1.75);
      oval(21,-39,2.1,2.1,'#a87033',null);
      shape('M-39 -28 Q-60 -46 -67 -30 L-59 -30 L-62 -23 Q-46 -29 -39 -18 L-51 -12 L-45 -7 L-35 -21Z',ribbon,ink,1.9);
      oval(-41,-26,5.5,5.5,'#d35438');
      pen('M-56 -31 L-47 -30','#ffb185',1.8);
      oval(-6,0,8,4,'#ef987c80',null);
      oval(36,-2,5,3,'#ec987177',null);
      pen('M-11 0 l1 -3 M-7 1 l1 -3 M-3 1 l1 -3 M34 0 l1 -3 M37 -1 l1 -3','#df9875',1.05);
      if (hurt) {
        pen('M-4 -18 L5 -12 L-5 -9 M36 -20 L28 -14 L36 -10 M11 6 Q15 -3 24 3',dark,3);
      } else {
        pen('M-6 -20 Q0 -20 7 -16 M27 -17 L36 -22',dark,3.2);
        oval(3,-10,3.6,5.4,dark,null);
        oval(32,-12,3.2,4.9,dark,null);
        oval(4,-12,1.2,1.45,'#fffbee',null);
        oval(33,-14,1.2,1.45,'#fffbee',null);
        if (reach) shape('M11 1 Q16 -2 24 -1 Q21 6 16 7Z','#b95844',ink,1.7);
        else pen('M12 2 Q17 4 23 0',dark,2.35);
        pen('M20 -8 L22 -6 L19 -6','#ce9165',1.4);
      }
    });
  }
  function wood(armor,runner,hit) {
    const log=wash(-34,-10,30,15,'#b06d41','#f2c784','#e6ad67','#af643c');
    const cloth=runner?'#4a8183':red;
    const edge='#764b31';
    if (runner) {
      shape('M-27 24 Q0 19 26 25 L26 38 Q6 43 -28 38Z','#99704c');
      for (const x of [-14,15]) {
        oval(x,39,11,11,'#82583d');
        oval(x,39,7,7,'#eabc76',edge,1.6);
        oval(x,39,2,2,edge,null);
      }
    } else {
      shape('M-24 29 L-17 22 L18 22 L26 30 L27 41 Q17 47 -24 43Z',log);
      shape('M-26 31 Q1 36 27 30 L26 40 Q1 46 -25 42Z','#8e6649');
      pen('M-19 34 L-17 39 M18 35 L19 38 M-10 35 Q-5 38 -4 40','#c38f56',1.5);
    }
    shape('M-11 -4 L12 -4 L13 30 Q4 34 -12 31Z',log);
    shape('M-42 -2 L-40 10 L43 11 L43 -3Z',log);
    oval(42,4,4.3,7.2,'#e9bd7e',edge,1.8);
    pen('M-39 2 L-10 3 M24 5 L38 6 M-6 26 L-6 30 M5 27 L5 31',edge,1.25);
    shape('M-19 -6 L18 -6 L17 21 Q4 27 -17 24Z',armor?'#6b8275':log);
    for (const x of [-31,23]) {
      under(x,0,0,()=>{
        shape('M-3 -5 L8 -5 L8 12 L-3 12Z','#8b583a',edge,1.6);
        pen('M-1 -4 L0 9 M4 -4 L5 10','#efc476',2.7);
      });
    }
    shape('M-16 11 Q1 16 17 11 L17 20 Q-3 24 -17 20Z',armor?'#e8aa47':cloth);
    oval(0,17,4,4,armor?'#406871':straw,ink,1.45);
    shape('M-29 -30 Q-28 -42 -13 -43 Q7 -46 21 -42 Q30 -41 30 -31 L30 -1 Q29 8 18 9 Q0 13 -22 8 Q-31 7 -30 -4Z',
      wash(-29,-9,27,-15,'#b87444','#e8ab6a','#ffdc9b','#eeba7a','#cc8853'),ink,2.9);
    oval(0,-38,27,7,'#f5cf8d',edge,1.9);
    oval(0,-39,16,3.4,null,'#bf824b',1.5);
    pen('M7 -39 Q-1 -41 -5 -39 L2 -38 M-21 -36 L-15 -33 M15 -41 L24 -38 M-26 -31 L-25 -9 Q-26 -1 -22 3 M-17 -10 L-17 -2 M25 -17 L24 0 M2 -5 L1 7 M18 1 L18 6','#ac7142',1.3);
    pen('M-23 0 L-20 6 M-5 -7 L-4 2 M16 -10 L16 -2 M25 -33 L27 -28','#ffe4a5',1.8);
    if (armor) {
      shape('M-32 -21 Q-31 -46 -13 -48 Q2 -54 16 -46 Q28 -43 32 -21 L36 -14 L25 -9 L21 -20 L-19 -20 L-26 -7 L-37 -13Z',wash(-25,-45,7,-9,'#c1cbb0','#708e88','#455f63'));
      shape('M-31 -25 Q0 -30 31 -25 L32 -18 Q8 -23 -31 -17Z','#e6af5b');
      shape('M-7 -43 L0 -50 L7 -43 L7 -24 L0 -18 L-7 -24Z','#fac864',edge);
      pen('M-23 -29 Q-23 -37 -14 -41 M-20 -31 L-17 -35 M17 -38 L21 -32','#d0d9bd',2.1);
      oval(0,-29,3,3,'#896135',null);
    } else {
      shape('M28 -25 Q42 -42 49 -34 L45 -29 L52 -28 Q40 -20 31 -21 Q45 -14 43 -7 Q36 -7 29 -20Z',cloth);
      shape('M-32 -27 Q-18 -30 4 -27 L30 -30 L32 -20 Q9 -16 -32 -18Z',cloth);
      pen('M-28 -25 Q2 -22 25 -26 M34 -25 L42 -31',runner?'#9acebd':'#ff9762',1.95);
      oval(0,-23,5.3,5.3,straw,edge,1.55);
      oval(30,-24,5,5,cloth,ink,1.9);
    }
    if (hit) {
      pen('M-19 -14 l9 8 m-9 0 l9 -8 M9 -14 l9 8 m-9 0 l9 -8 M-6 3 Q0 -3 7 3',dark,3.15);
    } else {
      pen('M-19 -14 l10 5 M18 -14 l-10 5',dark,3.9);
      oval(-12,-7,2.3,3,dark,null);oval(12,-7,2.3,3,dark,null);
      pen('M-5 1 Q0 -1 5 1',dark,2.1);
    }
    pen('M-23 6 L-19 2 M10 3 L12 0 M-15 -32 L-14 -29','#93613d',1.45);
  }
  function lantern(state) {
    const hot=state==='on', cold=state==='off';
    pen('M-13 -28 Q-7 -48 1 -48 Q11 -46 15 -28',ink,2.7);
    shape('M-3 23 L3 23 L2 39 L7 50 Q2 53 -7 50 L-3 39Z',hot?'#c24e2c':'#99947d');
    oval(0,39,3.5,3.5,straw,ink,1.3);
    shape('M-19 -27 C-39 -18 -41 15 -19 25 Q-2 32 18 25 C39 14 37 -19 19 -27 Q-1 -35 -19 -27Z',
      hot?wash(-32,-8,33,4,'#cc6339','#f49b40','#ffe783','#ffb44c','#ca6339'):wash(-31,0,31,0,'#8f8a81','#e0dbca','#a89982'),ink,2.8);
    pen('M-17 -25 Q-35 1 -17 24 M17 -25 Q35 1 17 24 M-7 -29 Q-14 0 -7 26 M7 -27 Q14 1 7 26',hot?'#ffed9e':'#f9ebcb',2.2);
    pen('M-28 -16 Q1 -10 29 -16 M-30 14 Q0 10 30 14 M-30 1 L30 1',hot?'#ca743873':'#90776a55',1.2);
    shape('M-18 -31 Q-2 -35 18 -31 L17 -24 Q3 -21 -18 -23Z M-17 23 Q0 26 17 23 L16 30 Q0 35 -17 30Z',hot?'#a4452f':'#756352');
    pen('M-12 -29 L10 -29 M-12 27 L12 27',straw,2);
    if (hot) {
      oval(0,-1,12,12,'#f59c3d',null);
      glint(0,-1,1.55,'#fff9c3');
    } else if (cold) {
      shape('M-4 -11 A13 13 0 1 0 11 6 Q-6 7 -4 -11Z','#6a7a7d',null);
    } else pen('M-11 -11 L11 11 M-11 11 L11 -11','#854335',5);
  }
  function sword() {
    shape('M-17 -8 L30 -6 L50 0 L30 6 L-17 8Z',
      wash(-2,-8,0,7,'#d4f4e8','#fffdf0','#a7d5cd','#588e94'),'#375d61',2.3);
    shape('M-12 1 L39 0 L-11 6Z','#76aaa7',null);
    pen('M-13 0 L36 0 M-2 -3 L-5 0 L-2 3','#41797c',1.6);
    pen('M6 -4 L17 -4 M22 -3 L27 -3','#fff',1.8);
    pen('M-49 0 L-14 0',ink,11);
    pen('M-49 0 L-14 0','#48787a',7);
    pen('M-44 -3 L-40 3 L-36 -3 L-32 3 L-28 -3 L-24 3','#93c0ae',1.5);
    shape('M-23 -8 Q-22 -13 -13 -16 L-10 -13 L-13 -6 L-9 0 L-13 6 L-10 13 L-14 16 Q-22 13 -23 8Z',wash(-21,-6,-11,10,'#ffe999','#d89842'),'#78502f',2);
    oval(-17,0,4.4,4.6,'#509184',ink,1.6);
    oval(-50,0,6.2,6.2,straw,ink,2.1);
    shape('M-55 -1 Q-63 -5 -68 2 Q-75 13 -83 8 Q-82 15 -75 15 L-78 19 Q-64 21 -61 5 L-54 4Z','#d45335','#8c3929',1.9);
    pen('M-76 12 Q-70 14 -66 7','#ffb271',1.8);
    oval(-58,2,3,3,'#f3b050',ink,1.4);
  }
  function bake(name) {
    const sheet=document.createElement('canvas');
    const side=220, scale=3;
    sheet.width=sheet.height=side*scale;
    c=sheet.getContext('2d',{willReadFrequently:true});
    c.scale(scale,scale); c.translate(side/2,side/2);
    c.lineJoin=c.lineCap='round';
    seed=448913;
    cover=name.endsWith('.print');
    const [type,pose,flag] = name.split('.');
    if (type==='hero') hero(pose);
    if (type==='post') wood(pose==='armor',pose==='run',flag==='hit');
    if (type==='lamp') lantern(pose);
    if (type==='sword') sword();
    // Mottling follows the painted area, never the board or transparent edges.
    const n=sheet.width, img=c.getImageData(0,0,n,n), pix=img.data;
    for (let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const i=(y*n+x)*4;
      if (pix[i+3] < 60) continue;
      const v = (rng()+rng()-1)*18 + Math.sin(x*.09+y*.2)*2 + Math.sin(x*.032-y*.04)*3;
      pix[i]+=v;pix[i+1]+=v;pix[i+2]+=v;
    }
    c.putImageData(img,0,0);
    sprites.set(name,sheet);return sheet;
  }
  function draw(ctx,name,x,y,scale=1,r=0,face=1,opacity=1) {
    const pic=sprites.get(name)||bake(name);
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(scale*face,scale);
    ctx.globalAlpha*=opacity;ctx.drawImage(pic,-110,-110,220,220);ctx.restore();
  }
  return {draw};
})();
