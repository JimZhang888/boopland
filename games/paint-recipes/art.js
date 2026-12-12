// The sketchbook. All dimensions are in paper coordinates, 500 x 380.
const Studio = (() => {
  const graphite='#594b40', cream='#fff9e9', dark='#473932', pink='#f19686', gold='#f4bb4d', moss='#79996a';
  let c, colors, focus, seed, regions;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const path=d=>typeof d==='string'?new Path2D(d):d;
  function at(x,y,s,r,draw) {
    c.save(); c.translate(x,y); c.rotate(r); c.scale(s,s); draw(); c.restore();
  }
  function line(d,w=1.6,col=graphite) {
    c.lineWidth=w; c.strokeStyle=col; c.stroke(path(d));
  }
  function flat(d,col) { c.fillStyle=col; c.fill(path(d)); }
  function shape(d,col,w=2,edge=graphite) {
    d=path(d);
    const zone=Number.isInteger(col);
    if(zone && regions) {
      let p=new Path2D(); p.addPath(d,c.getTransform());
      regions.push({id:col,p});
    }
    let active=zone && focus===col;
    const base=zone ? colors[col] : col;
    flat(d,base||'#faf5e9');
    if(active&&base)flat(d,'#fff9ed45');
    if(w) {
      c.save(); c.clip(d);
      c.translate(0,-4); line(d,10,'#6241241a'); c.translate(0,6); line(d,6,'#fffce661');
      c.restore();
      line(d,w,zone && !base?'#ad9b83':edge);
      c.save(); c.translate(.8,-.65); line(d,.85,'#62421c48'); c.restore();
      if(active) {
        c.save(); c.setLineDash([5,5]); line(d,2.6,'#514638'); c.restore();
      }
    }
  }
  function oval(x,y,a,b,col,w=0,r=0) {
    const d=new Path2D(); d.ellipse(x,y,a,b,r,0,Math.PI*2); shape(d,col,w);
  }
  function shine(x,y,s=1) {
    oval(x,y,5*s,2.2*s,'#fffef4cc',0,-.46); oval(x+8*s,y-3*s,1.6*s,1.6*s,cream);
  }
  function sprig(x,y,s,r,col) {
    at(x,y,s,r,()=>{
      shape('M0 0Q-49 -51 5 -97Q49 -50 0 0Z',col,1.9);
      line('M0 3Q-5 -41 4 -84M-1 -29L13 -46M-1 -42L-13 -56M1 -57L10 -68',1.5,'#4a503bb0');
      flat('M-3 -10Q-34 -47 2 -91Q-9 -45 -3 -10','#fffced36');
      line('M9 -22L16 -35M14 -37L19 -46',1.4,'#61462c66');
    });
  }
  function flower(x,y,s,col,angle=0) {
    at(x,y,s,angle,()=>{
      for(let i=0;i<6;i++) at(0,0,1,i*Math.PI/3,()=>{
        shape('M-6 -5C-41 -40 15 -60 11 -24Q10 -12 6 -6Z',col,1.65);
        line('M-3 -10L-5 -22M2 -14L4 -19',1.2,'#85443277');
      });
      oval(0,0,13,12,gold,1.6); shine(-5,-4,.75);
      line('M1 6l2 -3M6 3l1 -2M-4 6l1 -3',1.4);
    });
  }
  function star(x,y,s,col=gold) {
    at(x,y,s,.15,()=>shape('M0 -17Q2 -2 12 0Q1 3 0 16Q-2 3 -11 0Q-2 -3 0 -17Z',col,1.5));
  }
  function heart(x,y,s,col=pink) {
    at(x,y,s,-.12,()=>shape('M0 14C-34 -7 -8 -21 0 -9C10 -21 31 -8 0 14Z',col,1.45));
  }
  function face(x,y,s=1,smile=true) {
    at(x,y,s,0,()=>{
      for(let sign of [-1,1]) {
        oval(38*sign,11,12,6,'#ef817595',0,.14*sign);
        line('M'+(38*sign-4)+' 14l2 -5m4 4l2 -4',1,'#bf514eaa');
        oval(27*sign,-3,5,7,dark); oval(27*sign-1.5,-6,1.75,2,cream);
      }
      if(smile) {
        flat('M-6 2Q-5 -1 6 1Q6 5 0 8Q-5 6 -6 2',dark);
        line('M0 7C0 15 -9 17 -12 11M0 7C0 15 10 17 12 10',1.9);
      } else line('M-7 5Q0 15 8 4',2.2);
    });
  }
  function soil() {
    oval(253,328,162,13,'#88592414');
    oval(247,325,131,8,'#77442216');
    line('M48 324l60 -2M399 322l55 1M137 338l42 1M332 340l37 -2M77 334l24 -1',1.4,'#b9a889');
  }
  function cloud(x,y,s) {
    at(x,y,s,0,()=>{
      shape('M-48 11C-74 1 -55 -24 -36 -17C-17 -60 25 -40 29 -17C59 -24 70 9 41 12Q-7 16 -48 11',cream,1.6,'#958d7a');
      line('M-34 4L-6 6M2 5L11 5',2,'#cbcdc3');
    });
  }
  function butterfly(x,y,s) {
    at(x,y,s,.38,()=>{
      shape('M0 0C-42 -48 -40 8 -16 4C-31 25 -5 24 0 6C16 27 29 10 16 3C44 -12 16 -34 0 0',gold);
      line('M0 10Q3 -13 -9 -14M0 0Q0 -14 7 -15',2);
      oval(-18,-6,4,3,cream);oval(17,-8,3,4,cream);
    });
  }
  function cat() {
    soil();
    line('M87 61C38 71 50 133 76 98Q87 79 48 102',1.5,'#af9579');
    butterfly(110,56,1.04); star(377,68,1); star(51,136,.76);
    line('M148 240Q92 160 106 127M335 237Q385 171 402 128M365 229L437 179',3,moss);
    sprig(149,251,1.25,-.92,0); sprig(154,232,1.2,-.38,0);
    sprig(355,235,1.18,.35,0); sprig(353,255,1.34,1.14,0);
    flower(106,141,1.04,2,-.28); flower(406,125,1.18,2,.46);
    flower(441,190,.6,cream);
    // striped kitten tucked into a ceramic pot
    shape('M166 131Q151 45 164 40Q173 33 219 73Q245 64 278 72Q331 25 335 47L334 133C364 177 333 225 255 226C169 229 137 185 166 131Z',1,2.6);
    flat('M174 183Q157 129 202 130C227 130 231 91 244 97C265 100 252 137 299 131Q341 131 331 183Q320 216 246 216Q183 213 174 183',cream);
    shape('M173 107L170 56Q180 58 204 81Q183 91 173 107M291 80L325 55L324 105Q312 85 291 80',pink,1.5);
    flat('M226 73q4 30 10 29l3 -32M249 69q1 29 6 27l6 -25M273 72l-6 27q6 1 15 -23M159 142l22 9l-25 2M341 143l-22 11l24 -2','#8e4f3066');
    line('M180 108l7 -9m0 6l8 -8M295 92l9 7M216 123l6 -3M275 119l6 3',2,'#916140');
    line('M174 134l5 -7m-2 11l7 -8M311 119l6 7m-4 -1l5 6M227 89l2 7M267 89l-2 7',1.3,'#82523d88');
    line('M186 78l-9 -12M314 75l6 -10M197 112l6 -4',2,'#fff2ccaa');
    face(248,153,1.46);
    line('M193 162l-41 -9M190 172l-46 3M197 179l-34 14M304 162l44 -13M305 172l48 1M301 179l35 12',1.85);
    shape('M134 218L368 217L350 311Q347 334 254 332Q154 334 151 311Z',3,2.4);
    flat('M140 237Q250 252 363 234L361 245Q251 264 141 246','#68502526');
    shape('M129 209Q246 199 374 207Q385 206 376 234Q253 247 127 235Q118 211 129 209',3,2.4);
    line('M154 297Q249 317 349 296M155 304Q243 325 347 304M159 257L165 286',3,'#fffbe7c9');
    for(let x of [191,306]) at(x,206,1,0,()=>{
      shape('M-21 7C-26 -27 21 -22 21 5C21 29 -20 28 -21 7',cream,2.2);
      line('M-8 21l1 -10M5 21l0 -9',1.6);
    });
    line('M322 286l8 -10m-1 13l12 -15m-4 13l5 -5M185 317l9 1M202 319l24 2',1.4,'#57493d6b');
    oval(164,293,1.6,2.5,cream);heart(250,273,1.65,cream); star(80,265,1.18);
    sprig(397,322,.48,.97,moss); sprig(393,323,.53,-.38,0); flower(383,314,.55,2);
    line('M97 320q-3 -17 -14 -19M103 320q1 -23 13 -32M109 320l12 -10',2.5,moss);
    flower(130,316,.36,cream);
  }
  function balloon() {
    cloud(92,114,.98);cloud(394,220,1.2);star(410,95,.86);star(104,232,1.28);
    line('M133 109L214 288M364 113L289 291M207 190L227 299M292 189L278 300',2.3);
    shape('M220 213C142 180 76 62 206 31Q324 8 360 84Q385 144 281 213Z',0,2.6);
    shape('M222 211Q108 77 231 27L269 26Q382 67 278 212Z',3);
    shape('M244 26Q188 79 239 212L262 211Q313 66 257 25Z',2);
    line('M138 131Q167 160 191 136Q214 159 228 139Q252 161 273 138Q296 157 314 134Q342 153 361 128',2);
    for(let x of [190,228,273,314]) oval(x,139,5,9,gold,1.6);
    line('M155 91Q157 73 175 61M181 56L187 53',5,'#fffde699');
    shape('M214 203Q253 198 286 203L282 218L217 219Z','#9b6656');
    oval(221,244,14,14,1,2); oval(277,244,14,14,1,2);
    oval(249,267,42,36,1,2.4); oval(249,277,21,15,cream); face(249,264,.76);
    shape('M197 288L300 288L290 337Q253 346 208 339Z',1);
    for(let i=0;i<4;i++) line('M206 '+(302+i*9)+'q40 5 88 1',1.5,'#904a3888');
    shape('M193 285L304 284L301 298Q252 302 195 297Z','#bd7849');
    oval(215,289,10,8,1,2);oval(279,289,10,8,1,2);heart(249,317,.98,cream);
    cloud(122,307,1.3);cloud(369,331,.72);
    for(let [x,y] of [[105,171],[394,157],[330,258]])line('M'+x+' '+y+'q10 0 14 9q4 -11 14 -10',2);
  }
  function berry(x,y,s,r) {
    at(x,y,s,r,()=>{
      shape('M0 40C-12 38 -60 -25 -7 -32Q51 -40 25 11Q10 38 0 40Z',2,2.2);
      for(let i=0;i<10;i++)oval((i%3-1)*(i===9?0:13),Math.floor(i/3)*12-13,1.7,3,cream);
      shape('M-30 -27L-11 -34L-17 -47L0 -39L18 -50L15 -36L31 -28L10 -26L6 -15L-5 -25L-20 -18L-16 -28Z',1);
      shine(-19,-11,.83);
    });
  }
  function cake() {
    soil();star(100,112,1.4);heart(381,83,1.2);star(431,199,.9);
    oval(252,293,199,43,3,2.2);oval(252,289,174,29,3,1.4);
    line('M127 141L326 143M213 127L209 60M290 136L296 56',9,'#6094ac');
    for(let x of [209,296]) {
      oval(x,47,8,16,gold,1.6,.2);
      line('M'+(x-5)+' 79l9 -6m-9 17l9 -6',3,cream);
    }
    shape('M121 165L377 164L373 268Q370 307 250 307Q128 303 125 269Z','#efbd7e',2.4);
    shape('M124 221Q232 278 374 220V248Q256 302 124 246Z',0);
    for(let i=0;i<49;i++) {
      let x=random()*219+139;oval(x,275-Math.pow(x-250,2)*.0016+random()*12,2,1.5,'#994e2c6b');
    }
    shape('M116 165C113 108 380 98 383 163L380 213Q365 238 353 210Q347 194 332 211C328 255 301 246 300 224Q288 202 274 226C265 260 241 244 238 223Q228 208 216 228C205 259 177 241 180 219Q173 198 158 211C143 231 114 217 116 193Z',0,2.4);
    oval(250,158,133,41,0,2);
    sprig(258,139,.86,.73,1); sprig(217,145,.85,-.67,1);
    berry(208,134,.89,-.39);berry(284,119,1,.43);berry(247,152,1.02,.08);
    flower(332,148,.61,cream);flower(157,157,.53,cream);
    berry(380,284,.93,.88);berry(99,294,.63,-.49);
  }
  function cottage() {
    soil();oval(354,93,54,55,2,1.7);
    cloud(111,83,.9);
    shape('M43 268Q69 209 129 133Q140 122 185 188Q217 104 255 57Q269 44 303 111L363 204Q390 132 403 156Q427 198 459 269Z',1);
    shape('M205 131Q256 23 274 63L311 125L283 111L270 128L254 106L235 132L230 117Z',cream,1.6);
    shape('M54 279Q156 196 268 257Q395 207 450 261L451 308Q265 340 58 313Z','#a9bb77',1.75);
    for(let [x,y,s] of [[96,267,.8],[392,281,.95],[423,301,.62],[131,307,.98]]) at(x,y,s,0,()=>{
      line('M0 0L0 -66',7,'#946c4e');
      shape('M-34 -26L-17 -60L-27 -59L0 -117L24 -61L15 -62L36 -25Z','#689270');
      line('M-13 -44L0 -56L11 -45M-8 -71L0 -78L8 -70',1.8);
    });
    shape('M180 214L243 142L344 205L342 312L180 308Z',3,2.5);
    shape('M286 159L285 108L313 108L315 173Z',0);
    shape('M149 226L232 127L303 134L367 217L282 222L230 160L172 229Z',0,2.4);
    line('M247 132L312 220M270 135L334 217M257 163L318 162M275 188L339 189',1.7,'#fff3c283');
    shape('M207 310V260C208 228 250 230 251 259L250 311Z',0);
    oval(242,279,3,4,gold,1);oval(231,204,15,15,2,2);
    shape('M281 244L325 243L324 282L281 283Z',2);
    line('M302 244V282M281 264H324M216 204H246M231 189V219',2.5);
    shape('M206 309Q205 327 178 340L265 343L251 310Z','#ebd6b7',1);
    for(let x of [113,153,315,367])flower(x,311,.48,x===153?pink:cream);
  }
  function frog() {
    oval(255,319,202,24,'#accfda',1.3);
    oval(251,315,159,30,3,2);line('M252 315L134 336M252 315L100 320M252 315L378 328',1.4);
    for(let i=0;i<26;i++) {
      let x=45+random()*408,y=60+random()*232;
      line('M'+x+' '+y+'l-6 15',2.6,'#80afbb');
    }
    line('M333 31L251 262Q242 288 228 265',8,graphite);
    line('M333 31L251 262Q242 288 228 265',4,'#edbc75');
    at(295,133,1,.27,()=>{
      shape('M-155 18C-132 -135 116 -133 153 16Q106 -7 80 17Q40 -5 0 21Q-45 -8 -84 17Q-114 -2 -155 18Z',1,2.6);
      shape('M-84 17Q-77 -67 1 -96Q76 -74 80 17Q40 -5 0 21Q-45 -8 -84 17Z',2);
      line('M0 -95Q-10 -28 0 20',2);
      for(let i=-2;i<=2;i++)oval(i*55,-21,6,6,cream);
    });
    oval(226,274,67,51,0,2);oval(226,274,48,45,'#faefbb',1.7);
    oval(162,300,38,22,0,2,-.5);oval(294,301,37,22,0,2,.5);
    shape('M140 188C129 128 202 113 212 158L243 158C260 113 326 134 314 189C350 257 135 272 135 206Z',0,2.5);
    for(let x of [177,280]) {
      oval(x,169,25,25,cream,1.75);oval(x+4,168,11,14,dark);oval(x+7,163,4,5,cream);
      oval(x,207,17,8,pink);
      oval(x,310,24,12,0,1.75);
    }
    line('M200 202Q226 228 255 201',2.8);
    shape('M164 235Q234 257 295 233Q312 241 298 256L356 272L338 293L284 259Q226 280 161 255Z',2);
    line('M298 235L278 282Q267 303 255 284',7,graphite);
    line('M298 235L278 282Q267 303 255 284',3.5,'#edbc75');
    oval(283,264,16,13,0,2);line('M271 258L279 261M269 265L278 268',1.4);
    line('M166 152Q176 143 186 151M263 149Q275 141 284 150',2.5,'#fff2cc88');
    oval(214,191,2,2,dark);oval(232,191,2,2,dark);
    flower(109,301,.82,pink);flower(385,317,.48,cream);
  }
  function whale() {
    oval(245,182,167,155,0,2);
    shape('M176 70C112 162 198 196 244 141C222 222 91 170 138 95Q152 75 176 70Z',1,2);
    for(let i=0;i<37;i++)oval(143+random()*209,70+random()*156,1.5,1.7,cream);
    for(let [x,y] of [[235,80],[345,119],[93,173],[393,76],[146,230],[285,141]])star(x,y,.91);
    line('M58 308Q258 280 437 311M99 337Q262 329 406 337',2,'#84a4ac');
    shape('M72 261C76 160 239 157 307 205Q401 258 395 163Q349 158 361 108Q395 108 410 143Q430 102 465 117Q458 160 421 168C441 315 311 347 164 319Q84 306 72 261Z',2,2.6);
    shape('M73 260Q173 319 324 274Q377 260 403 229Q361 345 175 321Q88 310 73 260',cream);
    for(let x=138;x<=315;x+=31) line('M'+x+' '+(285-Math.pow(x-215,2)*.0009)+'q0 16 14 33',1.3,'#93694a99');
    shape('M249 243C267 264 304 263 320 255Q300 310 246 266',2,2.1);
    oval(169,245,8,10,dark);oval(167,242,3,3,cream);oval(189,262,17,8,pink);
    line('M84 267Q119 271 127 255',2.4);
    for(let i=0;i<7;i++)oval(223+random()*92,210+random()*20,4,3,'#fff6d98c');
    shape('M246 186C208 154 217 125 251 151C257 99 311 103 279 147Q262 164 261 186Z',3);
    oval(301,128,9,13,3,1.6,.56);oval(202,131,7,11,3,1.6,-.61);
    cloud(91,201,.78);
  }
  function tea() {
    soil();star(373,85,1.2);heart(97,122,1.06);
    oval(254,315,163,28,1,2);oval(254,310,133,19,cream,1.4);
    shape('M350 236C416 164 481 269 352 289L352 269C438 256 401 200 350 257Z',2);
    oval(241,215,138,32,2,2);oval(241,215,123,22,3,1.5);
    at(237,152,1,-.09,()=>{
      oval(-41,-61,26,76,0,2,-.3);oval(42,-57,25,77,0,2,.38);
      oval(-41,-61,13,54,pink,1.3,-.3);oval(42,-57,12,50,pink,1.3,.38);
      oval(0,14,84,69,0,2.5);oval(1,33,44,29,cream);
      face(0,21,1.3);flower(66,-29,.68,1);
    });
    shape('M105 215Q121 234 241 236Q352 237 377 213Q357 325 240 321Q122 321 105 215',2,2.6);
    line('M111 234Q249 264 369 234',3,cream);
    for(let x of [164,311])oval(x,226,20,15,0,2);
    for(let x of [181,232,282])heart(x,276-(x===232?0:8),1.02,cream);
    line('M334 218L368 264',2);
    shape('M360 258L379 256L394 277L367 290L353 269Z',1);
    for(let x of [91,134]) {
      oval(x,310,29,23,3,2,.16);
      for(let j=0;j<7;j++)oval(x-16+random()*33,297+random()*23,3,3,graphite);
    }
  }
  function forest() {
    soil();star(103,100,.83);star(250,56,1.06);
    for(let x of [358,396,113,79])sprig(x,315,.95,(x>300?.47:-.51),2);
    function mushroom(x,y,s) {
      at(x,y,s,0,()=>{
        shape('M-24 -111Q-64 5 0 0Q58 -1 23 -111Z',cream);
        shape('M-97 -111C-102 -146 -32 -232 3 -227Q61 -219 99 -127C114 -86 -103 -79 -97 -111Z',1,2.6);
        for(let [a,b,r] of [[-50,-146,14],[0,-195,17],[41,-165,10],[13,-127,13],[67,-134,6]])oval(a,b,r,r,cream,1.4);
        line('M-12 -80L-19 -38M-6 -80L-9 -60',2,'#a38b66');
      });
    }
    mushroom(355,316,1.21); mushroom(94,320,.57);
    shape('M118 290L99 267L114 258L94 227L116 223L104 193L131 197L132 162L154 171L169 139L190 151L212 127L227 152L264 134L265 158L301 159L294 183L329 193L311 222L332 244L317 265Q309 336 175 319Z',0,2.6);
    for(let i=0;i<24;i++)line('M'+(139+random()*139)+' '+(178+random()*87)+'l-6 -9',2.4,'#ffddad8c');
    oval(197,313,33,13,'#dfa780',2);oval(285,315,26,12,'#dfa780',2);
    shape('M148 277Q202 259 215 222C227 193 258 202 268 221Q303 200 320 241L361 263Q351 311 251 313Q167 309 148 277Z',cream,2.3);
    oval(357,264,11,10,dark); shine(353,260,.65);oval(284,249,6,8,dark);oval(282,246,2,2,cream);
    oval(268,264,14,8,pink);line('M310 272q9 13 19 3',2);
    flower(204,197,.84,3);flower(155,218,.54,3);
    flower(386,310,.8,3);flower(132,315,.59,cream);
  }
  function windmill() {
    cloud(377,90,.84);oval(115,118,50,48,gold,1.6);cloud(117,151,1.1);
    shape('M52 272Q103 151 226 240Q313 106 448 241L447 296L50 296Z',3);
    shape('M51 276Q135 206 259 258Q394 201 452 273L421 315Q261 361 75 318Z',1);
    shape('M192 139L309 143L334 299Q240 310 171 295Z',cream);
    shape('M161 152Q196 78 253 56Q299 69 339 152L161 152Z',0);
    line('M172 166L313 166M188 247L321 247',2.5);
    shape('M227 300L227 270Q249 241 274 270L273 303Z',2);
    shape('M225 302L274 302Q264 319 311 338L227 345Q196 326 225 302Z','#efdbae',1.3);
    for(let x of [208,289]) {
      oval(x,211,16,21,'#9dc0cc',2);line('M'+x+' 191v39m-16 -19h32',2);
    }
    for(let i=0;i<4;i++) at(249,138,1,i*Math.PI/2-.8,()=>{
      shape('M0 -26L-34 -41L-32 -138L1 -138Z',2);
      for(let y=-51;y>=-134;y-=17)line('M-32 '+y+'h31',2,'#ffebbe');
      line('M0 0V-145',4);
    });
    oval(249,138,15,15,0,2);oval(249,138,5,5,gold,1.3);
    for(let x of [97,129,162,349,381,416]) {
      const y=318+random()*8;
      sprig(x,y,.5,x%2?.67:-.71,1);
      line('M'+x+' '+y+'v-43',3,'#56784f');
      at(x,y-46,.72,.13,()=>shape('M-17 -29L-5 -16L1 -32L9 -14L19 -28C24 27 -22 24 -17 -29Z',x%2?0:gold));
    }
    butterfly(383,163,.8);
  }
  // Broken translucent brush marks stay inside the painted silhouette.
  let patina;
  function glaze(){
    if(!patina){
      seed=921;
      patina=document.createElement('canvas');
      patina.width=1000;patina.height=760;
      const old=c;c=patina.getContext('2d');c.scale(2,2);
      for(let i=0;i<1800;i++){
        let x=random()*570-70,y=random()*400;
        let span=5+random()*69,dy=span*(random()*.22-.34);
        const tone=random()>.4?'#fff4c8':'#754a39';
        c.globalAlpha=.015+random()*.044;
        flat('M'+x+' '+y+'q'+span*.34+' '+(dy*.44-random()*7)+' '+span+' '+dy+'q-'+span*.56+' '+(-dy*.6+random()*4)+' -'+span+' '+(-dy),tone);
      }
      c=old;
    }
    c.save();c.globalCompositeOperation='source-atop';c.drawImage(patina,0,0,500,380);c.restore();
  }
  const scenes=[cat,balloon,cake,cottage,frog,whale,tea,forest,windmill];
  function render(ctx,index,palette,active=-1,hit=null) {
    c=ctx; seed=124+index; colors=palette; focus=active; regions=hit;
    c.save(); c.lineJoin=c.lineCap='round';
    if(scenes[index]){scenes[index]();glaze();} c.restore(); regions=null;
  }
  // Offset dry bristle marks and a gloss ridge on fresh paint.
  function swatch(ctx,col,wet) {
    c=ctx; seed=193;
    c.save(); c.lineCap=c.lineJoin='round';
    if(wet) {
      let d='M23 89C-1 48 78 38 96 24C97 43 156 33 163 72Q171 108 104 108C83 108 45 119 23 89Z';
      c.save(); c.translate(0,4);flat(d,'#74452424');c.restore();
      shape(d,col||'#eee8d9',1.45,'#82745e');
      if(col) {
        flat('M25 85Q55 109 96 95C151 80 151 44 103 42Q171 48 156 81Q144 110 58 105Q36 101 25 85','#39191a22');
        flat('M35 72Q43 52 99 41Q69 52 62 62Q86 52 125 57Q75 58 52 86Q39 88 35 72','#fffdf632');
        line('M36 76Q40 61 64 55M71 52L78 49M114 47Q139 48 143 60',4,'#fffaf1bb');
        line('M70 85Q113 62 127 71M138 85Q129 94 109 96',2,'#fffedd93');
        shine(54,90,1.2); oval(152,101,6,4,col,1.1);oval(164,94,2,2,col);
      } else line('M76 71H105M91 56V86',3,'#ae9e85');
    } else {
      c.translate(0,10);
      for(let i=0;i<58;i++){
        c.globalAlpha=.57+random()*.4;
        let y=26+i*1.17;
        line('M'+(12+random()*20)+' '+y+'Q80 '+(y-12)+' '+(145+random()*22)+' '+(y-17),1+random()*6,col);
      }
      for(let i=0;i<12;i++)line('M'+(15+random()*24)+' '+(28+random()*59)+'l'+(21+random()*97)+' -10',.3+random(),'#fffde233');
      oval(159,93,4,3,col);oval(166,86,2,2,col);
    }
    c.restore();
  }
  function brush(ctx,col) {
    c=ctx;
    shape('M0 0C-1 -22 11 -39 36 -41L52 -28C41 -1 21 -11 0 0',col||'#93502c',1.7);
    line('M4 -5Q28 -11 37 -31M12 -16L25 -30',1.3,'#fff2b088');
    shape('M35 -42L63 -72L80 -56L51 -24Z','#b0c4be',1.5);
    line('M42 -44L63 -65',4,cream);line('M54 -34L72 -54',3,'#687579');
    line('M40 -47L56 -32M58 -66L74 -51',1.6);
    shape('M63 -72C84 -99 175 -183 179 -175C187 -169 101 -73 80 -56Z','#d48c49');
    line('M71 -73L141 -143',3,'#ffdf96');line('M79 -66L102 -90',2,'#9b582f');
  }
  function tube(ctx,id) {
    c=ctx;let col=Paint.color(String(id));
    c.lineJoin=c.lineCap='round';
    at(47,66,1,[.12,.05,-.08,.07,-.1][id],()=>{
      shape('M-26 -27Q-25 -32 -10 -36L10 -36L25 -28L33 53L-33 53Z','#f8f2e2',1.9);
      shape('M-11 -34L-11 -49H10V-34Z','#dfdace',1.6);
      shape('M-12 -46Q-17 -52 -5 -55Q4 -56 5 -61Q16 -55 11 -47Z',col,1.6);
      line('M-10 -43H10M-9 -39H10M-20 -28L-15 -31M12 -28L18 -26',1.25);
      shape('M-26 -22L25 -22L31 34L-31 34Z',col,1.5);
      flat('M13 -31L24 -27L32 50H20L17 -17Z','#4f42311b');
      line('M-20 -14L-23 26M-25 40L-17 41',4,'#fffdf478');
      line('M-27 16L-20 20M28 24L21 28M26 -12L19 -8',1.45,'#6b4c454f');
      oval(0,6,17,17,cream,1.3);
      const signs=['M0 -5L10 14H-10Z','M0 -5L10 6L0 17L-10 6Z','M-10 1Q-5 -4 0 1T10 1M-10 8Q-5 3 0 8T10 8M-10 15Q-5 10 0 15T10 15','M-8 -2L8 14M-8 14L8 -2M0 -5V17M-11 6H11','M-8 -2H8V14H-8Z'];
      if(id===0||id===1||id===4) flat(signs[id],col);
      line(signs[id],id===2?3:2);
      shape('M-34 45L34 44L35 53L-34 54Z','#ded8c8',1.5);
      for(let j=-29;j<32;j+=4)line('M'+j+' 47v5',1,'#76695f');
    });
  }
  return {render,swatch,brush,tube};
})();
