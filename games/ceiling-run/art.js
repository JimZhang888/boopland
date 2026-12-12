/* Drawing masters shared by the street, receipt and cover. */
const Ink = (() => {
  'use strict';
  const brown='#624938', ivory='#fff7df', red='#d95639';
  const cache=new Map();
  let g;
  function use(ctx){g=ctx; g.lineCap='round'; g.lineJoin='round';}
  function path(d,fill,stroke=brown,w=1.75){
    let p=cache.get(d);
    if(!p){p=new Path2D(d);cache.set(d,p);}
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w*.89;g.stroke(p);}
  }
  function line(d,color=brown,width=1.3){path(d,null,color,width);}
  function blob(x,y,a,b,color,stroke,width=1.5){
    g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);
    g.fillStyle=color;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
  }
  function local(x,y,s=1,r=0){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);}
  function end(){g.restore();}
  function mail(x,y,s,angle){
    local(x,y,s,angle);
    path('M-17 -10 Q-1 -12 17 -10 L17 10 Q5 11 -17 10Z',ivory);
    line('M-16 9L-5 0 M16 9L5 0 M-17 -9L-2 2 Q0 4 2 2L17 -9');
    blob(0,2,3,3,red);
    end();
  }
  function wing(){
    path('M0 3 Q-6 -10 -27 -9 Q-29 -4 -22 0 Q-25 4 -17 7 Q-17 13 -6 12 L0 10', '#fffdf3');
    line('M-22 0L-13 2 M-17 7L-10 8','#a08258',1.1);
  }
  function parcel(x,y,s,flap=0){
    local(x,y,s,-.065);
    for(let sign of [-1,1]){
      local(0,0);g.scale(sign,1);local(-19,-2,.8,flap);wing();end();end();
    }
    path('M-24 -15 L8 -17 L24 -10 L23 19 L-7 24 L-24 16Z','#f0ac39',brown,2.4);
    path('M-24 -15 L-6 -8 L-7 24 L-24 16Z','#cb7938');
    path('M-24 -15 L8 -20 L24 -11 L-6 -6Z','#ffda6d');
    path('M-19 -17 L-2 -10 L-2 -6 L-12 -10 L-13 21 L-19 18 L-19 -12 L-24 -14 L-24 -16 L-5 -19 L0 -18Z','#e65731',null);
    path('M-6 -6L24 -11L24 -4L-6 1L-25 -7L-25 -15Z','#ffce57');
    path('M-14 -17L5 -8L5 22L12 21L12 -9L-6 -18Z','#e55b33','#99462e',1.15);
    line('M-3 -3L2 -4 M15 -6L21 -7','#fff2ab',2.3);
    path('M5 -17 C-4 -36 -18 -22 -9 -18 Q-3 -15 5 -16 C7 -34 24 -28 16 -20 L7 -16Z','#f06a43');
    line('M-6 -21 Q-4 -22 2 -17 M9 -19L14 -23','#943d29',1.8);
    blob(5,-17,4.5,3.5,red,brown);
    line('M16 16l4 -1 M16 12l4 -1','#986135',1);
    end();
  }
  function glint(x,y,s){
    local(x,y,s);
    path('M0 -11Q2 -2 8 0Q1 2 0 11Q-2 2 -8 0Q-2 -1 0 -11','#ffda65','#ba7a38',1);
    end();
  }
  function foot(x,y,turn,knee,back){
    local(x,y,1,turn);
    path('M-7 -2Q-8 7 -5 14L5 15Q9 2 7 -3Z',back?'#36494c':'#4c6064');
    local(0,12,1,knee);
    path('M-5 0L-4 12L5 12L5 0',ivory);
    line('M-4 5L5 5','#c36541',2);
    path('M-5 9L5 8 Q5 11 11 12Q16 13 15 18Q9 20 -6 18Z',back?'#744939':'#ad5939');
    path('M-6 16Q5 17 15 15L15 19Q5 20 -6 19Z','#edc281',brown,1.35);
    line('M5 11L3 13 M9 12L7 14',ivory,1.5);
    end();end();
  }
  // Feet on y=0. Arms and shins articulate separately for the folded airborne pose.
  function courier(x,y,s,phase=0,tuck=0,breeze=0,blink=false){
    const stride=Math.sin(phase),lift=Math.abs(stride);
    local(x,y,s);
    local(0,-31-lift*2+3*tuck);
    foot(2,0,-stride*.89-.89*tuck,(1-stride)*.48+.9*tuck,true);
    foot(-3,0,stride*.89-.45*tuck,(1+stride)*.5+1.12*tuck,false);
    local(1,0,1,.13+.11*tuck);
    local(8,-21,1,stride*.89-.13*tuck);
    path('M-4 0L-4 16Q1 21 17 16L18 6L5 6L5 -1Z','#447164');
    blob(21,11,6.3,5.4,'#f7c894',brown);
    path('M13 5L17 5L18 17L13 17Z','#f8d394');
    end();
    // Coat and shoulder strap
    path('M-10 -33 Q4 -39 12 -30 Q17 -21 16 -9 L20 -2 Q4 5 -19 0Q-16 -7 -16 -21Z','#518a76',brown,2.15);
    path('M-15 -19Q-8 -16 -6 -4L-7 1L-18 0Z','#37655c',null);
    line('M10 -28 Q13 -13 11 0 M-16 -3 Q3 0 18 -5','#314e42',1.25);
    blob(8,-8,1.7,1.7,'#ffdf8b');blob(8,-18,1.7,1.7,'#ffdf8b');
    path('M3 -32 L-17 -10L-20 -16L-3 -35Z','#bf723f');
    // Waxed canvas pack
    local(-24,-17,1,-.17+.04*breeze);
    path('M-13 -15Q-12 -19 -9 -19L10 -18Q14 -16 14 -11L14 12Q13 18 7 18L-11 17Q-15 15 -15 10Z','#c48143',brown,2.2);
    path('M-15 -10L6 -11L6 16L-12 16Q-16 15 -15 9Z','#e9a74e');
    path('M-15 -13Q-14 -19 -9 -19L9 -18Q3 -18 5 -7Q1 -1 -15 -4Z','#ffcc70');
    path('M-9 -8L-4 -8L-4 9L-9 9Z','#955239',brown,1.2);
    path('M-10 -3L-3 -3L-3 2L-10 2Z','#ffd780',brown,1.15);
    line('M-12 12 L1 13 M10 -15 L10 11','#9e6230',1);
    line('M-12 0L-12 2 M-12 5L-12 7 M-12 10L-11 10 M-8 10L-6 10 M-3 10L0 10 M2 1L2 3 M2 6L2 8','#fff2b2',.74);
    end();
    local(-5,-23,1,-stride*.91-.72*tuck-.28);
    path('M-6 -1Q-7 9 -5 16Q-3 21 3 21L13 17L11 7L6 8Q6 -3 2 -4','#669e84',brown,1.9);
    path('M10 8Q13 2 17 4Q24 6 21 12Q20 17 13 16Z','#ffd39f');
    path('M8 7L12 6L16 17L11 19Z','#ffe2a3');
    path('M-4 5Q-4 19 10 14L10 17Q-6 27 -4 5Z','#4f836d',null);
    line('M-4 -1 Q-1 -4 3 0','#a9bea0');
    line('M-2 16L-1 13 M1 17L2 14 M4 17L5 14','#447b62',.73);
    end();
    local(-9,-31,1,breeze*.10);
    path('M0 2C-23 7 -26 -11 -50 -3 L-45 -12 L-56 -16 C-25 -24 -25 -5 -2 -9Z',red,brown,1.85);
    line('M-43 -15L-38 -6 M-40 -15L-35 -6','#ffd28c',2.1);
    path('M-1 2Q-15 12 -36 6L-30 0L-36 -4Q-20 0 -7 -6Z','#b44233');
    end();
    path('M-14 -39Q-6 -34 13 -35L15 -27Q6 -22 -14 -29Q-19 -31 -14 -39Z','#ec6744',brown,2);
    line('M-9 -31Q-1 -28 9 -29','#ffa16d',1.5);
    // Hair, face and cap
    local(2,-52,1,-.125+.035*stride+.28*tuck);
    path('M-23 5 Q-28 -23 -3 -23Q22 -25 25 -8L25 1Q34 5 25 8 Q23 22 2 20 Q-18 20 -23 5Z','#ffdaa9',brown,1.9);
    path('M-11 10Q7 22 23 13Q17 22 -1 19L-9 16Z','#f4b284',null);
    path('M-26 -10 Q-26 -26 -1 -27 Q19 -27 24 -15 L26 -9Q19 -8 14 -14 Q13 -8 6 -7L7 -13Q2 -5 -6 -4L-6 5L-12 5Q-14 12 -9 17Q-19 20 -23 12L-27 13L-25 7Q-33 6 -32 0L-28 0 Q-35 -6 -26 -10Z','#835038',brown,2.1);
    line('M-26 -8Q-25 1 -19 1 M-21 -8L-18 -4 M-4 -10Q-2 -10 1 -14','#b87947',2.2);
    blob(-11,6,6,6.6,'#ffcb98',brown,1.45);
    line('M-13 6Q-12 2 -9 6','#bb7146',1.4);
    blob(6,9,5.6,2.9,'#f39a79');
    line('M2 9l1 -1 M5 10l2 -2 M8 10l1 -1','#d8765a',.7);
    if(blink)line('M10 3Q14 5 17 2',brown,2.2);
    else {blob(14,2,2.55,4.4,'#45372e');blob(14.6,.3,.84,1,'white');}
    line('M10 -5Q13 -7 16 -6 M16 11Q20 12 21 9',brown,1.6);
    local(-2,-13,1,-.11);
    blob(-5,-23,4,3.6,'#efb744',brown);
    path('M-26 1Q-34 -7 -24 -16 Q-10 -28 10 -21 Q21 -19 25 -6 L24 -2Q5 -5 -26 1Z','#69a085',brown,2.1);
    path('M-26 0 Q-35 -16 -10 -22 Q-21 -13 -16 -2Z','#467563',null);
    line('M-6 -21Q-14 -16 -12 -6 M-25 -10L-22 -14','#386451',1.3);
    line('M-2 -19Q6 -21 12 -18','#a2bfa0',1.5);
    line('M-23 -9L-22 -7 M-20 -12L-19 -9 M-17 -13L-16 -10 M-9 -10L-6 -15 M-6 -10L-3 -15 M-3 -10L0 -14','#407564',.75);
    path('M-27 -2Q-4 -9 24 -6L26 0Q-1 -2 -25 4Z','#385b53');
    path('M4 0Q16 -5 35 -1Q42 1 32 5Q15 6 4 0Z','#5a8771',brown,2);
    line('M14 2Q23 4 32 3','#e1b25d',1.65);
    mail(9,-10,.43,.035);
    blob(-19,-.5,2,2,'#efc461',brown,1);
    end();end();end();end();end();
  }
  // Facing the viewer for a few frames at the apex of the roll.
  function roll(){
    path('M-17 8Q-31 20 -37 43L-29 38L-26 46Q-18 24 6 10Z',red);
    path('M-25 0Q-34 8 -28 28L26 30Q33 15 24 0Z','#d59148');
    path('M-17 7Q-23 21 -19 39L19 40Q24 22 17 7Z','#589477');
    line('M-12 15L-14 31M12 15L14 31','#a56837',4);
    path('M-18 6Q0 11 18 6L17 14Q0 21 -17 14Z',red);
    for(const a of [-1,1]){
      local(0,0);g.scale(a,1);
      blob(24,20,7,9,'#497963',brown);
      blob(25,13,6.6,7,'#ffd79e',brown);
      blob(11,31,9,11,'#3c5856',brown);
      blob(11,38,8,8,'#a75334',brown);
      blob(11,40,7,6,'#eab16b',brown);
      blob(24,-7,6,6,'#ffc78e',brown);
      end();
    }
    blob(0,-10,24,23,'#ffdcaa',brown,1.9);
    path('M-22 -4Q-36 -18 -21 -31L20 -31Q34 -19 22 -4L17 -16L6 -11L7 -16Q-1 -10 -14 -9L-12 -14L-20 -10Z','#814f38');
    line('M-14 -4Q-11 -10 -7 -5M7 -5Q11 -10 14 -4 M-4 3Q0 7 4 3',brown,2);
    for(const a of [-1,1])blob(15*a,0,5,2.5,'#f39977');
    blob(0,-44,4,3,'#f2b556',brown);
    path('M-28 -19C-36 -46 31 -52 28 -19Q3 -13 -28 -19Z','#69a085',brown,2);
    path('M-23 -20Q0 -26 23 -20Q22 -10 0 -14Q-20 -10 -23 -20Z','#457664');
    mail(0,-31,.52,0);
  }
  function fence(x,y,s,wide,t,gate=false,inverted=false){
    local(x,y,s);
    const count=wide?2:1;
    for(let i=0;i<count;i++){
      local((i-(count-1)/2)*72,0);
      blob(0,-1,40,4,'#8552382c');
      for(let a of [-23,23]){
        local(a,0);
        path('M-5 -3L-4 -54L4 -54L5 -3Z','#996448');
        path('M-11 0L-9 -8L8 -8L11 0Z','#6e6254');
        end();
      }
      for(let j of [0,1]){
        local(0,-21-j*24,1,j?.02:-.018);
        path('M-34 -10L34 -11L35 10L-35 10Z','#fff2d6',brown,2.25);
        path('M-34 6L-24 -9L-10 -9L-22 9L-34 9Z M-10 9L2 -9L15 -9L3 9Z M15 9L27 -9L33 -9L33 1L28 9Z',red,null);
        line('M-33 8L32 8','#8b3d2c40',3.5);
        for(const a of [-28,28])blob(a,0,1.65,1.65,brown);
        end();
      }
      if(!gate){
        local(0,-59);if(inverted)g.scale(1,-1);
        path('M-3 -15Q0 -18 3 -15L17 0L2 16Q0 18 -3 15L-17 0Z','#ffca55',brown,2.1);
        line('M0 -8L0 2',brown,3.6);blob(0,8,2,2,brown);
        end();
        if(t>.05){
          g.globalAlpha*=t;
          line('M-17 -73L-23 -81M0 -82L0 -90M18 -73L24 -81',red,3);
        }
      }
      end();
    }
    end();
  }

  const palettes=[
    ['#c3e0db','#ffedcc','#8eac88','#e89c74','#72a593','#c79875'],
    ['#bcdbe7','#fff3d5','#87aa9f','#7695b4','#d89079','#abb2a6'],
    ['#eed0bf','#ffeaca','#c89857','#c77b67','#cc9e52','#bc9979'],
    ['#b4bcd8','#fce4d1','#76898b','#8a83a2','#b66e60','#a38e93']
  ];
  function cloud(x,y,s){
    local(x,y,s);
    path('M-78 8Q-78 -3 -61 -2 Q-53 -20 -34 -14C-31 -45 15 -50 24 -19 Q45 -24 53 -4Q70 -5 78 5Q9 10 -78 8Z','#fffcf0bd','#fef7e3',1);
    line('M-68 13L-29 13 M47 11L86 10','#fff8ea',2);
    end();
  }
  const outline='#80634c';
  function rect(x,y,w,h,col,stroke,sw=1.1){
    g.fillStyle=col;g.fillRect(x,y,w,h);
    if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.strokeRect(x,y,w,h);}
  }
  function harbor(p){
    rect(0,-86,1200,100,'#8ec2c6');
    for(let j=0;j<10;j++){
      local(65+j*116,-72+(j%3)*21);
      line('M-20 0L40 0 M0 8L60 8',ivory,2);
      if(j%4===1){
        path('M-38 0L-27 13H24L34 0Z','#cf8d64',outline);
        path('M-4 -80L-4 -6L-34 -6Z M1 -67L30 -6L1 -6Z',ivory,outline);
      }
      end();
    }
    local(350,-79);
    path('M-44 0L-23 -135L23 -135L44 0Z',ivory,outline,2);
    path('M-38 -35L-33 -66L33 -66L38 -35Z M-28 -96L-24 -124L24 -124L28 -96Z','#bf7256',outline);
    rect(-36,-147,72,11,'#916354',outline);
    rect(-23,-187,46,40,'#f4dc94',outline);
    path('M-33 -187L0 -215L33 -187Z',p[3],outline);
    line('M-14 -147V-187 M14 -147V-187 M0 -214V-231',outline,3);
    end();
  }
  function distant(p){
    if(p===palettes[1]){harbor(p);return;}
    const edge='#9e9079';
    for(let i=0;i<12;i++){
      local(i*100,0);
      const h=[88,127,92,74,125,91,98,146,121,87,101,66][i];
      local(0,-h);
      rect(0,0,100,h,'#fce5c8',edge);
      rect(64,-44,13,34,'#e0bc9b',edge);
      rect(61,-47,19,6,'#f5d8bb',edge);
      path('M-5 0L15 -26L81 -27L105 0Z',p[i%2+3],edge);
      for(let a=0;a<3;a++){
        rect(12+a*30,15,13,23,'#9ba79b',edge);
        rect(9+a*30,38,20,4,ivory,edge);
      }
      if(i===3||i===9){
        local(55,-15,i===3?1:.73);
        path('M-35 10L-32 -117L31 -118L34 10','#f1ceaa',edge);
        path('M-41 -114Q-22 -126 -1 -212 Q11 -150 41 -114Z','#849b99',edge);
        path('M0 -205L0 -238L24 -232L1 -226',p[3],edge);
        blob(0,-77,24,24,ivory,edge,2);
        line('M-12 -87L0 -77L9 -94 M-19 -77L-17 -77 M0 -98L0 -95 M19 -77L16 -77 M0 -57L0 -59',edge,3);
        for(let a of [-16,0,16])rect(a-3,-36,6,25,'#aa957c');
        end();
      }
      end();end();
    }
  }
  function leaves(x,y,s,p){
    local(x,y,s);
    path('M-17 0C-51 4 -55 -34 -33 -37Q-39 -57 -20 -57Q-13 -76 6 -68 Q21 -79 30 -58Q54 -59 47 -28Q65 2 25 1Q12 17 -2 5Z',p[2],outline,1.1);
    path('M-36 -5Q-25 -1 -16 -13Q-3 -19 1 -12Q14 -10 16 -22Q35 -13 45 -36Q57 -5 26 0Q15 13 0 4Z','#51786b4d',null);
    line('M-32 -32q4 7 9 1 m18 -25q3 5 10 0 M13 -37q3 7 10 0 M-16 -19l4 -3','#e8e1ae',2.2);
    end();
  }
  function shop(x,y,s,p,n){
    local(x,y,s);
    const accent=p[3+n%2],glass=n%2?'#a7b8af':'#94b2af';
    rect(-120,-191,240,210,p===palettes[3]?'#dcb99e':n%2?'#fbe3c9':'#f6d9b9',outline);
    rect(-122,-194,244,9,'#f8e8ce',outline);
    rect(-115,-185,230,13,'#b079502b');
    for(let a of [-53,53]){
      rect(a-44,-145,88,131,'#f9e9cd',outline,2);
      rect(a-38,-139,76,119,p===palettes[3]?'#f3c783':glass,outline);
      local(a,-80);
      path('M-37 8L10 -58L29 -58L-37 34Z M-37 46L38 -57L38 -48L-37 55Z','#fffbe456',null);
      line('M0 -59V58 M-38 -26H38',ivory,4);
      line('M-19 -58V-23',outline,1);
      path('M-34 -13Q-30 -25 -19 -25Q-9 -25 -5 -13Z','#e0a55d',outline,1);
      blob(-19,-10,6,4,'#fff3b5');
      end();
      rect(a-48,-18,96,8,'#f2dab7',outline);
    }
    for(let i=0;i<12;i++){
      local(-110+i*20,-158);
      path('M-10 0L-10 35Q0 48 10 35L10 0Z',i%2?accent:'#fff0ce',outline,1);
      line('M-9 27L9 27','#8e68484d',1);
      end();
    }
    if(!n){
      local(-60,-19);
      path('M-18 0Q-31 -11 -14 -21L-15 -37L-3 -30Q5 -34 10 -31L20 -37L19 -19Q28 -16 19 0Z','#bf8955',outline);
      line('M-9 -17q4 4 7 0M7 -18q4 4 7 0M-45 -25Q-62 2 -16 -4','#705038',3);
      end();
    }
    local(63,-30);
    for(let j=0;j<5;j++){
      blob(j*13-27,-6-Math.sin(j*7)*6,10,13,p[2],outline,1);
      blob(j*13-27,-12-Math.sin(j*7)*6,5,5,j%2?'#ec926c':ivory);
      blob(j*13-27,-12-Math.sin(j*7)*6,2,2,'#da9d4a');
    }
    path('M-39 -5L38 -5L35 11L-35 11Z','#cc8465',outline,1.1);
    end();end();
  }
  function streetscape(p){
    for(let i=0;i<4;i++){
      local(i*360,0);
      if(i===0||i===3||i===1&&p!==palettes[1])shop(128,-5,[.96,1.1,.8,1][i],p,i);
      else {
        for(let a=0;a<4;a++){
          local(a*70,0);
          rect(0,-51,70,51,'#c09d7b',outline);
          rect(0,-47,70,12,ivory,outline);
          leaves(36,-50,.68,p);end();
        }
      }
      path('M292 0L298 -125 L307 -117L309 0Z','#c39469',outline);
      leaves(285,-91,1.11,p);leaves(320,-72,.77,p);leaves(307,-140,.84,p);
      leaves(340,0,.67,p);leaves(280,0,.49,p);
      end();
    }
  }
  function garland(p){
    for(let j=0;j<3;j++){
      local(400*j,0);
      line('M0 -5Q210 135 400 -5','#736752',1.6);
      for(let i=1;i<=9;i++){
        const u=i/10;
        local(i*40,280*u*(1-u)-5,1,.6-1.2*u);
        if(p===palettes[3]){
          line('M0 0V9',outline,2);
          blob(0,15,11,11,'#fff6bd',outline);
          blob(0,15,17,17,'#fff6bd55');
        }else path('M-11 0L10 0L-1 27Z',[p[3],p[4],'#edb963',ivory][(i+j)%4],outline,1.15);
        end();
      }
      end();
    }
  }
  function paving(p,top){
    const edge='#82664f';
    rect(0,0,720,150,'#e5c6a1');
    for(let j=0;j<4;j++){
      for(let i=-1;i<7;i++){
        local(120*i+(j%2)*60,19+31*j);
        path('M0 0L119 0L120 31L0 32Z',[(top?'#dec2a4':'#e7be9a'),'#eccdac','#f3dbb8','#edd3af'][(i+j*3+4)%4],'#c096737d',1.1);
        line('M8 6l15 0 M83 25l25 0','#fff3c666',1.8);
        end();
      }
    }
    for(let i=0;i<8;i++){
      local(i*90,0);
      path('M0 1Q38 -1 90 1L90 17Q51 18 0 17Z','#f1d5ad',edge,1.25);
      line('M5 5L87 4','#fff4ce',3);
      line('M4 16L87 16 M77 10l-3 3 M83 10l-3 3','#b98861',1);
      line('M0 20L90 20','#ac76533f',4);
      end();
    }
    line('M0 0L720 0',edge,2.2);
    if(top){
      local(0,0);g.scale(1,-1);
      for(let j=0;j<3;j++){
        local(78+j*240,1,.64+j*.08);
        line('M-55 5Q-20 25 0 3Q7 33 28 44M0 3Q38 19 64 5','#717348',1.5);
        for(let i=0;i<9;i++){
          const a=i*15-52;
          local(a,Math.abs(a)<20?10:5,1,i%2?.5:-.4);
          path('M0 0Q-13 7 0 23Q14 12 0 0Z',i%2?p[2]:'#a4b071','#65714b',1);
          end();
        }
        for(let i=0;i<3;i++)blob(6+i*7,25+i*7,5,9,p[2],'#65714b',1);
        end();
      }
      end();
    }
  }
  // Rasterise the slower layers once per size and district.
  function scenery(ctx,W,H,upper,lower,s,theme,dpr){
    const p=palettes[theme], gap=lower-upper;
    const sky=ctx.createLinearGradient(0,upper,0,lower);
    sky.addColorStop(0,p[0]); sky.addColorStop(.74,p[1]); sky.addColorStop(1,'#ffebcf');
    const layers=[];
    function tile(width,height,origin,scale,y,speed,alpha,paint){
      const b=document.createElement('canvas');
      const ratio=Math.min(2.35,Math.max(1.25,scale*dpr*1.38));
      b.width=Math.ceil(width*ratio); b.height=Math.ceil(height*ratio);
      const c=b.getContext('2d');
      c.scale(b.width/width,b.height/height);
      c.translate(0,origin);use(c);
      paint();
      layers.push({b,y:y-origin*scale,w:width*scale,h:height*scale,speed,alpha});
    }
    const mid=Math.min(s*1.21,gap/340);
    tile(1200,160,80,mid,upper+gap*.28,.055,.91,()=>{
      if(theme===3){
        local(280,23);
        path('M-15 -46Q-58 6 20 22C-38 59 -75 -20 -15 -46Z','#fff7d9',null);
        glint(40,-23,.9);glint(127,45,.7);glint(-119,32,.75);
        end();
      }else cloud(160,12,1.2);cloud(429,-13,.69);cloud(704,22,1.45);cloud(1044,-11,.96);
      line('M270 -15q9 -4 14 6q4 -10 13 -9 M304 -29q7 -3 10 4q4 -8 9 -7 M786 -13q8 -4 12 5q6 -11 13 -9','#747464',1.7);
    });
    tile(1200,345,340,mid,lower,.16,theme===1?.63:.36,()=>distant(p));
    tile(1440,250,229,mid*.82,lower,.47,.93,()=>{streetscape(p);g.globalCompositeOperation='source-atop';rect(0,-250,1440,280,'#fff6df55');});
    tile(1200,100,0,mid*.89,upper,.31,theme===3?.87:.51,()=>garland(p));
    const rail=Math.max(s*.93,(H-lower)/130);
    tile(720,215,155,rail,upper,1,1,()=>{g.scale(1,-1);paving(p,true);});
    tile(720,155,3,rail,lower,1,1,()=>paving(p,false));
    use(ctx);
    return (x,time)=>{
      ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
      for(const l of layers){
        ctx.globalAlpha=l.alpha;
        const a=x*l.speed+(l.speed<.1?time*4:0);
        for(let i=-(a%l.w);i<W;i+=l.w)ctx.drawImage(l.b,i,l.y,l.w+.4,l.h);
      }
      ctx.globalAlpha=1;
    };
  }
  return {use,courier,roll,parcel,glint,mail,wing,fence,scenery,blob,line,path,local,end};
})();
