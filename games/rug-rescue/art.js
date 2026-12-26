/* Each design is drawn in a 600-unit loom. The extra margin holds the fringe. */
const Loom = (() => {
  'use strict';
  const tau = Math.PI * 2, milk = '#fff3d6', cocoa = '#734637', amber = '#f5be59', leaf = '#467867', pink = '#ed9677';
  const palettes = [
    ['#8ebfab','#356f63','#f2b263'], ['#f4c7af','#b75553','#688b61'],
    ['#adcad0','#4d8294','#f0b547'], ['#88c8cc','#30647b','#f1a16b'],
    ['#edc487','#a55237','#748353'], ['#9599bc','#55537f','#f5c469']
  ];
  const secrets = [[385,133],[413,388],[415,226],[189,417],[173,392],[417,179]];
  function rng(s) {
    return () => ((s = Math.imul(s,1664525) + 1013904223 >>> 0) / 4294967296);
  }
  function surface(w=660,h=700,d=1.5) {
    const canvas=document.createElement('canvas');
    canvas.width=w*d; canvas.height=h*d;
    const g=canvas.getContext('2d');
    g.scale(d,d); g.lineJoin=g.lineCap='round';
    return g;
  }
  function paint(c) {
    const at=(x,y,r,z,f) => { c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);f();c.restore(); };
    function draw(path,fill,line,w=3) {
      if(fill){ c.fillStyle=fill;c.fill(path); }
      if(line){ c.strokeStyle=line;c.lineWidth=w;c.stroke(path); }
    }
    const p=(str,...args)=>draw(new Path2D(str),...args);
    const l=(str,col=cocoa,w=3)=>p(str,null,col,w);
    function o(x,y,rx,ry,col,edge,w,angle=0) {
      const a=new Path2D(); a.ellipse(x,y,rx,ry,angle,0,tau); draw(a,col,edge,w);
    }
    const d=(x,y,r,...rest)=>o(x,y,r,r,...rest);
    function rect(x,y,w,h,r,...args) {
      const a=new Path2D();a.roundRect(x,y,w,h,r);draw(a,...args);
    }
    const star=(x,y,z,col=milk)=>at(x,y,0,z,()=>p('M0 -17Q2 -2 13 0Q3 3 0 17Q-2 3 -13 0Q-3 -2 0 -17',col));
    function bloom(x,y,z,tone=milk,center=amber,n=6) {
      at(x,y,.17,z,()=>{
        for(let i=0;i<n;i++) at(0,0,i*tau/n,1,()=>o(0,-13,7.5,12,tone));
        d(0,0,8,center);d(-2,-2,2,'#ffebac');
      });
    }
    const blade=(x,y,r,z,col=leaf)=>at(x,y,r,z,()=>{
      p('M0 0Q-31 -23 -5 -54Q23 -21 0 0',col);
      l('M0 -1Q-7 -18 -5 -37','#f7ebbc95',2);
    });
    function face(x,y,w,r=0) {
      at(x,y,r,w,()=>{
        for (const side of [-1,1]) {
          o(side*43,0,6,8,cocoa); d(side*43-1.5,-3,2,milk);
          o(side*60,18,14,8,'#ed8a70');
        }
        l('M-11 11Q0 27 11 11',cocoa,4);
      });
    }
    function bee(x,y,z=1) {
      at(x,y,-.3,z,()=>{
        o(-9,-18,9,16,'#fffade',cocoa,2,-.6);o(8,-18,8,15,'#fffade',cocoa,2,.54);
        o(0,0,26,18,amber,cocoa);l('M-1 -15Q6 -2 -1 15M12 -12Q18 0 11 13',cocoa,6);
        d(-15,-1,3,cocoa);d(-17,6,3,'#e88746');
      });
    }
    function bear() {
      for(const side of [-1,1]) at(300,276,0,1,()=>{
        c.scale(side,1);
        d(101,-80,47,'#d99757',cocoa,5);
        d(101,-78,29,'#b87141'); d(100,-76,24,'#efa676');
      });
      p('M170 294C163 141 363 98 422 232C482 363 392 388 297 388C221 388 146 368 170 294','#c98647',cocoa,5);
      p('M172 288C181 137 394 125 426 274C441 363 352 365 280 364C200 362 159 337 172 288','#eab467');
      p('M191 238Q233 151 336 177Q243 173 191 238','#ffcd83');
      l('M259 188l-7 13M279 183l-6 13M297 182l-7 13','#c48449',5);
      for(const s of [-1,1]){
        o(301+s*56,274,9,12,cocoa);d(298+s*56,270,3,milk);
        o(300+s*81,301,23,12,'#e88861');
        l('M'+(295+s*60)+' 244q5 -3 12 0',cocoa,4);
      }
      o(301,310,47,38,'#fff0c9');
      p('M282 290Q299 281 318 290Q319 303 301 308Q282 301 282 290',cocoa);
      l('M301 305v9q-9 16 -21 5M301 314q10 15 21 4',cocoa,4);
      p('M198 361Q160 393 182 440Q295 500 415 440Q439 397 401 360L363 373L238 374Z','#e7af61',cocoa,5);
      p('M231 372Q216 335 260 349Q272 364 315 352Q357 336 373 370L361 399L241 400Z','#e6a02b',cocoa,4);
      p('M232 374C182 503 420 511 368 374','#bc6445',cocoa,5);
      p('M227 391Q211 458 301 465Q377 465 370 395','#d97946');
      rect(220,363,158,26,12,'#914930',cocoa,4);
      p('M223 365Q247 351 264 357Q302 364 315 354T373 366Q379 383 364 384Q344 378 341 407C341 427 317 430 317 405Q317 380 293 384Q254 392 243 379T223 365','#f7bb3b',cocoa,3);
      l('M254 365q28 7 56 -2M333 398q6 -19 19 -21','#ffe485',5);
      p('M280 419C249 394 243 438 281 448C324 422 296 398 280 419',milk);
      for(const s of [-1,1])at(300+s*99,401,-s*.66,1,()=>{
        o(0,0,36,43,'#e8b463',cocoa,4);
        l('M-16 -28l-1 9M-5 -31v9M6 -31v9','#a2613f',3);
      });
      c.setLineDash([4,8]);l('M414 137C439 136 429 108 449 111Q464 112 449 124Q428 126 415 96','#477669',2.6);c.setLineDash([]);
      bee(...secrets[0]);
    }
    function berry() {
      for(const s of [-1,1]) {
        at(300,390,0,1,()=>{
          c.scale(s,1);
          l('M12 34Q143 56 155 -89',leaf,6);
          blade(107,9,.49,1.35);blade(139,-26,1.14,.93);blade(86,23,1.55,1.12);
          bloom(157,-91,1.35);
        });
      }
      at(295,306,-.2,1,()=>{
        p('M-11 143Q-28 138 -76 69C-147 -21 -123 -112 -7 -101C105 -119 143 -39 79 67Q16 155 -11 143','#ba4442',cocoa,5);
        p('M-18 128C-153 -17 -108 -113 0 -96Q166 -96 49 85Q17 128 -18 128','#ed6958');
        l('M-89 -19Q-85 -53 -64 -61','#ff9e86',11);
        for(let j=0;j<5;j++)for(let i=0;i<6-j;i++) {
          const x=(i-(5-j)/2)*33,y=j*33-29;
          if(j===1||j===2)continue;
          o(x,y,4,8,'#ffe5a4',null,0,x*.005);
        }
        p('M-6 -92Q-6 -158 26 -153L18 -132Q6 -107 15 -95Q54 -136 97 -99Q73 -97 49 -80Q90 -74 81 -36Q50 -58 21 -59Q19 -37 -11 -24Q-27 -40 -24 -62Q-49 -47 -81 -59Q-73 -83 -53 -86Q-103 -93 -100 -120Q-36 -120 -6 -92','#61935f','#486242',4);
        l('M-1 -82L-8 -45M22 -85L61 -66M-27 -86L-60 -71','#a3bb6c',4);
        face(0,8,.94);
      });
      bloom(394,177,1.2);
      at(...secrets[1],-.28,1,()=>{
        p('M-35 10Q-13 19 11 7Q15 -25 26 -20Q39 -21 31 -3Q29 22 1 22H-32Z','#f7d796',cocoa,3);
        d(-6,-2,24,'#d4804e',cocoa);l('M-10 15C-42 0 -6 -34 6 -6Q9 10 -8 5Q-15 -1 -6 -5',milk,4);
        d(24,-12,3,cocoa);l('M22 -19l-2 -11M30 -19l6 -10');
      });
    }
    function daisy() {
      l('M281 450Q307 401 299 342',leaf,11);blade(289,444,1.04,1.89);blade(291,439,-.91,1.53);
      for(let i=0;i<11;i++)at(299,269,i*tau/11,.96+.04*Math.cos(i*8),()=>{
        o(0,-101,37,62,'#fff3d0','#b07943',3);
        l('M-14 -94Q-17 -118 -8 -134M-4 -84Q4 -109 5 -125','#efce99',4);
      });
      d(300,269,87,'#d98c31',cocoa,4);d(299,262,81,'#f6bf4e');face(300,266,1.06);
      for(let i=0;i<12;i++) d(300+70*Math.cos(.525*i),268+70*Math.sin(.525*i),4,'#fff1a7');
      at(...secrets[2],.62,1,()=>{
        d(0,-18,15,cocoa);o(0,3,21,23,'#e3634e',cocoa,3);l('M0 -18V25');
        for(const s of [-1,1]){d(10*s,8,4,cocoa);d(8*s,-5,4,cocoa);d(6*s,-23,2,milk);}
      });
    }
    function whale() {
      for(let j=0;j<3;j++){
        at(123,365+j*39,0,.98,()=>{
          for(let x=0;x<315;x+=72)at(x,0,0,1,()=>l('M0 0Q36 20 36 -9Q41 12 72 0',j===1?'#4a90a4':milk,7));
        });
      }
      p('M387 313Q419 310 421 272Q374 270 380 212Q415 211 436 245Q457 185 504 211Q506 262 458 274C452 390 277 438 176 362C87 287 174 170 279 194Q360 203 387 313','#477da2','#395772',5);
      p('M146 310Q144 204 252 199Q335 193 371 292Q377 314 341 324Q197 387 146 310','#5f99b6');
      l('M176 246Q203 216 243 215M398 228q10 5 20 21','#a4ced6',6);
      p('M147 318Q234 376 346 335Q406 340 444 306C408 408 189 429 147 318',milk,'#395772',3);
      for(let i=0;i<6;i++) l('M'+(205+i*25)+' 350q6 16 20 24','#cbb791',3);
      d(220,282,9,'#383e51');d(217,279,3,milk);o(229,306,21,11,pink);
      l('M162 296q6 9 19 6','#314259',4);
      p('M291 316Q305 384 369 342Q352 307 324 305','#45789a','#395772',4);
      for(const [x,y,r] of [[186,184,18],[222,141,25],[281,165,14],[373,148,27],[450,147,14]]) {
        d(x,y,r,'#fcf3db55',milk,4);d(x-r*.4,y-r*.38,r*.17,milk);
      }
      at(...secrets[3],-.29,1,()=>{
        p('M-18 0L-41 -18V17ZM-20 0Q5 -32 34 0Q8 30 -20 0','#f6a64f',cocoa,3);
        d(17,-3,3,cocoa);l('M-3 -10l-1 20',milk,5);
      });
    }
    function fox() {
      p('M225 392Q200 489 384 461Q554 408 464 225Q414 260 408 359Q241 316 225 392','#d9743b',cocoa,5);
      p('M407 361Q412 268 462 231Q501 279 477 359L454 334L440 366L431 348',milk);
      p('M300 466Q231 428 273 337L361 306Q448 390 351 462','#da7743',cocoa,4);
      p('M216 295L267 255L347 345Q312 425 366 452Q254 474 248 367',milk);
      p('M150 313Q193 271 173 221Q162 172 187 126Q238 146 263 194Q293 185 323 197Q357 136 403 125Q429 168 409 251Q409 284 441 310Q424 329 406 325L416 336Q300 429 167 333L179 326Z','#e17a40',cocoa,5);
      p('M197 247Q176 211 193 162Q222 173 243 214ZM348 219Q367 176 395 161Q410 210 385 243Z','#814535');
      p('M201 239Q192 213 200 189L231 216ZM361 217L393 185Q397 216 385 231Z','#f1ad80');
      p('M159 312Q197 262 253 296Q284 312 295 339Q327 268 399 289L432 310L395 321L402 336Q284 420 179 334L188 321Z',milk);
      l('M218 278q18 -22 37 -3M336 274q18 -21 36 2',cocoa,6);
      o(231,307,19,11,pink);o(365,307,19,11,pink);
      p('M277 330Q295 319 312 329Q297 354 277 330',cocoa);
      l('M294 337q2 11 -13 10M294 337q7 14 17 8M274 214l3 13M296 209v12M317 214l-3 12',cocoa,4);
      for(let i=0;i<2;i++)o(270+i*48,451,23,16,milk,cocoa,3);
      at(...secrets[4],-.54,1,()=>{
        p('M-22 -4Q-24 25 0 34Q28 26 22 -4Z','#c0793f',cocoa,4);l('M0 -20q5 -14 16 -14',cocoa,5);
        rect(-27,-20,54,22,12,'#8a5637',cocoa,3);l('M-13 -12l-4 6M-3 -12l-4 6M9 -12l-4 6','#c98552',3);
      });
    }
    function bunny() {
      p('M363 123C51 208 336 542 478 314C467 506 161 523 135 328C108 180 256 85 363 123','#efbc56','#805742',5);
      p('M340 125C117 191 198 444 383 413C178 509 26 171 340 125','#fcd476');
      at(311,311,.32,1,()=>{
        o(35,26,96,68,'#e5c8a8',cocoa,4);
        d(122,11,29,milk,cocoa,4);
        for(let i=0;i<2;i++)at(-67+i*59,-81,-.45+i*.75,1,()=>{
          o(0,-17,26,77,milk,cocoa,4);o(0,-24,13,51,'#efa296');
        });
        o(-37,-17,88,78,milk,cocoa,4);
        l('M-91 -12q13 15 26 -1M-13 -14q13 15 27 0',cocoa,5);
        o(-94,7,16,8,pink);o(14,7,16,8,pink);
        p('M-49 -1L-31 -1L-40 7Z',cocoa);l('M-47 12l7 -6 7 6',cocoa,3);
        o(-65,55,29,18,milk,cocoa,4);o(9,54,32,20,milk,cocoa,4);
      });
      at(...secrets[5],.26,1,()=>{
        p('M0 -35L12 -13L38 -10L18 9L22 36L0 22L-25 33L-19 8L-36 -14L-12 -13Z',amber,cocoa,3);
        face(0,0,.24);
      });
    }

    // An embroidered border holds each illustration and its little companion.
    function pattern(id) {
      const [base,rim,accent]=palettes[id];
      rect(0,0,600,600,22,rim,'#674933',3);
      rect(14,14,572,572,16,base,milk,6);
      rect(27,27,546,546,12,rim);
      rect(61,61,478,478,70,base,milk,4);
      c.save(); c.setLineDash([8,9]);
      rect(73,73,454,454,58,null,milk,2);
      rect(6,6,588,588,16,null,'#fdf0bb9d',3);c.restore();
      for(let j=0;j<4;j++)at(300,300,j*Math.PI/2,1,()=>{
        for(let i=-4;i<=4;i++)at(i*49,-256,0,i%2===0?.91:.68,()=>{
          if(i%2===0){
            if(id%3===0)p('M-19 0L0 -11L19 0L0 11Z',accent,milk,3);
            if(id%3===1)p('M0 10C-31 -6 -6 -21 0 -7C8 -22 30 -9 0 10',milk);
            if(id%3===2)bloom(0,0,.6,milk,accent);
          }else {d(0,0,6,accent);d(-14,0,3,milk);d(14,0,3,milk);}
        });
        bloom(-236,-236,1.13,milk,accent,7);
        if(id===0||id===1||id===4) {
          blade(-191,-134,-.32,.79,rim);blade(-137,-190,1.98,.75,rim);
          bloom(-165,-164,1.19,id===4?rim:milk,accent);
        } else {
          star(-159,-161,1.75,accent);star(-187,-138,.78);d(-133,-185,6,milk);
        }
        star(0,-199,.88);d(31,-198,3.8,rim);d(-31,-198,3.8,rim);
      });
      [bear,berry,daisy,whale,fox,bunny][id]();
    }
    function tassels(id) {
      const random=rng(id+73);
      for (let j=0;j<2;j++) at(300,300,j*Math.PI,1,()=>{
        for(let i=-27;i<=27;i++) at(i*10.6+random()*2,-296,.22*(random()-.5),.88+random()*.17,()=>{
          for(let k=-1;k<=1;k++){
            const path='M0 0Q'+(k*2)+' -13 '+(k*4+random()*3-1)+' '+(-28-random()*12);
            l(path,'#ad8765',4.2); l(path,i%5?'#f5dfb2':'#e7b572',2.9);
          }
          rect(-4,-14,8,7,2,i%5?'#efce93':palettes[id][1],'#ab7e4c',1);
        });
      });
    }
    function bubble(x,y,z,shade='#83b9c1') {
      at(x,y,0,z,()=>{
        d(0,0,16,'#fbffff80',shade,1.25);
        l('M-11 -4Q-9 -11 -2 -12','#ffffff',3.6);
        l('M4 12Q9 10 11 6','#d4f6f4',2.3);
        d(5,-9,1.9,'#ffffff');
      });
    }
    function muck(seed) {
      const random=rng(seed);
      c.fillStyle='#956b4969'; c.fillRect(0,0,600,600);
      for(let i=0;i<56;i++) {
        const x=random()*600,y=random()*600,r=40+random()*151;
        const wash=c.createRadialGradient(x,y,0,x,y,r);
        wash.addColorStop(0,['#65453669','#c6a06e7d','#985f3a85'][i%3]);wash.addColorStop(1,'#84593d00');
        d(x,y,r,wash);
      }
      for(let i=0;i<19;i++)at(random()*600,random()*600,random()*tau,random()*.9+.5,()=>{
        const color=['#653b2862','#73472d60','#bea07372'][i%3];
        for(let j=0;j<16;j++) d(random()*89-45,random()*35-18,random()*25+5,color);
        for(let j=0;j<36;j++) d(random()*186-93,random()*146-73,random()**2*7+.8,color);
      });
      for(let i=0;i<510;i++) d(random()*600,random()*600,random()*2+.9,i%2?'#603828a3':'#efc18977');
      for(let j=0;j<2;j++) {
        const x=90+random()*385, y=88+random()*400;
        for(let i=0;i<5;i++) d(x+random()*7,y+random()*6,62+random()*6,null,'#62362147',random()*5);
      }
      const flip=random()<.5;
      for(let i=0;i<4;i++) {
        const x=95+i*130+(i%2?35:-2),y=135+i*112+(i%2?-44:41);
        at(flip?600-x:x,y,flip?-.65:.64,1+random()*.35,()=>{
          const mud='#563423b3';
          p('M-25 8C-27 -4 -8 -25 6 -19C16 -14 33 6 25 17C17 28 5 14 -4 18Q-24 24 -25 8',mud);
          for(let j=0;j<4;j++)o((j-1.5)*19,[ -17,-34,-34,-17][j],8,13,mud,null,0,(j-1.5)*.34);
          for(let j=0;j<14;j++)d(random()*54-27,random()*72-47,random()*2,'#c49a755c');
        });
      }
    }
    function foam(seed,fresh) {
      const random=rng(seed), shade=fresh?'#9ac6ca':'#b59971';
      c.fillStyle=fresh?'#c9e5e6':'#d5c19f';c.fillRect(0,0,600,600);
      for(let i=0;i<190;i++) {
        const x=random()*600,y=random()*600,r=20+random()*75;
        const wash=c.createRadialGradient(x,y,0,x,y,r);
        wash.addColorStop(0,i%3?'#ffffffae':fresh?'#8ebdc689':'#956445b7');wash.addColorStop(1,'#ffffff00');
        d(x,y,r,wash);
      }
      for(let i=0;i<350;i++) {
        const x=random()*600,y=random()*600,r=random();
        d(x,y,6+r*16,fresh?'#f8ffff71':'#fff8dd59');
        if(i%3===1)bubble(x,y,.23+r,shade);
        if(i%5===1)bubble(x+25,y+12,.44,shade);
        if(!fresh) d(x-19,y+13,r*4.2,'#90684a67');
      }
    }
    return {at,p,l,o,d,rect,star,bloom,blade,bubble,pattern,tassels,muck,foam};
  }
  let weave;
  function wool(c) {
    if(!weave) {
      const g=surface(180,180,2),random=rng(31);
      for(let y=0;y<180;y+=4) for(let x=0;x<180;x+=3.6){
        const x0=x+random()*2,y0=y+random()*2;
        const dx=random()*3-1,dy=3+random()*2;
        for(const offset of [-180,0])for(const h of [-180,0]){
          g.strokeStyle='#371d1440';g.lineWidth=2.45;
          g.beginPath();g.moveTo(x0+offset,y0+h+1);g.lineTo(x0+offset+dx,y0+h+dy);g.stroke();
          g.strokeStyle=random()>.5?'#fff7d93d':'#fffbed65';g.lineWidth=1.65;
          g.beginPath();g.moveTo(x0+offset+1,y0+h);g.lineTo(x0+offset+1+dx,y0+h+dy-1);g.stroke();
        }
      }
      weave=g.canvas;
    }
    const thread=c.createPattern(weave,'repeat');
    thread.setTransform(new DOMMatrix().scale(.5));
    c.save();c.globalAlpha*=.59;
    c.fillStyle=thread;c.fillRect(-3,-3,606,606);c.restore();
  }
  function layer(id,seed,step,scale=1.5) {
    const g=surface(660,700,scale), pen=paint(g);
    g.translate(30,50);
    if(step===3){
      pen.tassels(id);
      pen.rect(-1,3,602,602,23,'#ab7751');
      pen.pattern(id);
    }
    g.beginPath();g.roundRect(0,0,600,600,22);g.clip();
    if(step===0) {
      pen.pattern(id);pen.muck(seed);wool(g);
    }
    if(step===1||step===2)pen.foam(seed,step===2);
    if(step===3) wool(g);
    return g.canvas;
  }
  // Bottles, brush and rubber blade are shared between the tool strip and the live pointer.
  function tool(c,step,x,y,angle=0,scale=1) {
    const {at,l,p,d,o,rect,bloom}=paint(c);
    const ink='#664633',sage='#619c90',teal='#367469',wood='#e39a56',bone='#fff1cc';
    at(x,y,angle,scale,()=>{
      if(step===0) {
        p('M-18 -29Q-13 -55 1 -51L2 -73Q38 -76 30 -33Q34 -27 43 -21C66 -9 70 53 62 71Q58 88 7 87Q-31 86 -35 73Q-42 26 -15 -7Z',sage,ink,4);
        p('M-18 -27L18 -26Q0 -15 33 -16Q54 1 49 61Q24 81 -28 66Q-28 20 -10 -7Z','#97c9b6');
        l('M-11 8Q-24 32 -18 55','#e5f3d6',6);
        rect(-22,-43,48,19,4,wood,ink,3);
        for(let i=-13;i<=20;i+=8)l('M'+i+' -39v9','#a36038',2);
        p('M-25 -76Q-26 -52 -47 -37Q-40 -24 -16 -41Q-7 -47 -3 -72','#c97538',ink,3);
        p('M-48 -99Q18 -109 46 -76L49 -60Q27 -71 18 -58L14 -43H-10L-15 -70L-48 -74Z','#f5bd70',ink,4);
        l('M-32 -94Q8 -95 28 -81','#ffe2a3',5);
        rect(-60,-101,18,30,4,teal,ink,3);
        l('M-54 -94v16','#9cd1be',3);
        o(19,33,26,30,bone,ink,2);bloom(19,33,.75,'#eaa054',milk);
        l('M-23 76Q20 87 55 73','#f1c783',3);
      } else if(step===1){
        rect(-87,-41,174,84,39,'#cb7640',ink,4);
        for(let i=-78;i<=78;i+=6) {
          const y=35-Math.max(0,Math.abs(i)-51)**2*.022;
          const h=18+Math.sin(i)*3;
          const path='M'+i+' '+y+'l'+(i/11)+' '+h;
          l(path,ink,7.4);l(path,i%12?'#d3a564':'#ffe099',5);
        }
        rect(-89,-53,178,90,38,wood,ink,4);
        rect(-86,-56,172,77,36,'#f5bc72',ink,3);
        l('M-74 -24Q-68 -46 -48 -46H47Q61 -44 67 -38','#ffe5a7',4);
        l('M-66 4Q-57 11 -36 10H48','#d28444',2);
        for(let i=0;i<4;i++){
          const x=-28+i*18;
          l('M'+x+' -46q-11 24 0 51','#dc9457',4);
        }
        rect(-58,-41,116,40,18,teal,ink,3);rect(-55,-49,110,40,18,'#83b7a2',ink,3);
        l('M-43 -36q3 -5 15 -6h44','#d6edc8',4);
      } else {
        rect(-15,-99,27,198,6,'#3d5f58',ink,3.7);
        rect(-1,-102,24,204,7,'#77b3a5',ink,3.7);
        l('M6 -96v186','#c6e8d3',4);
        p('M13 -46L42 -15L42 16L13 47Z',teal,ink,3);
        rect(25,-13,97,26,10,wood,ink,3.4);
        rect(43,-18,86,36,16,'#edaa5a',ink,3.7);
        l('M51 -8q5 -5 13 -4h49','#ffe49d',4);
        for(let i=0;i<4;i++)l('M'+(65+i*9)+' -6v20','#c77944',2.4);
        d(113,0,5,bone,ink,2);
        for(let y of [-80,0,80])d(11,y,4,bone,ink,2);
      }
    });
  }
  return {paint, surface, wool, layer, tool, palettes, secrets};
})();
