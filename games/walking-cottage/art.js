/* Hand-drawn pieces use a 100-unit cell, shared by the board,
   the help illustrations and the end-of-level vignette. */
(() => {
 'use strict';
 const ink='#69493b', wood='#97613f';
 const attr=f=>f[0]==='@'?'url(#'+f.slice(1)+')':f;
 const pen=(f,s,w)=>' fill="'+attr(f)+'" stroke="'+s+'" stroke-width="'+w+'"';
 const p=(d,f='none',s=ink,w=2)=>'<path d="'+d+'"'+pen(f,s,w)+'/>';
 const r=(x,y,a,b,r,f,s='none',w=1.5)=>'<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" rx="'+r+'"'+pen(f,s,w)+'/>';
 const e=(x,y,a,b,f,s='none',w=1.8)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+pen(f,s,w)+'/>';
 const g=(x,y,art,k=1,more='')=>'<g transform="translate('+x+' '+y+') scale('+k+')" '+more+'>'+art+'</g>';
 const rot=(a,art,x=50,y=50)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+art+'</g>';
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const svg=(art,box='0 0 100 100',extra='')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '+extra+'>'+art+'</svg>';
 const wash=(id,colors,rad=false)=>{
   const tag=rad?'radialGradient':'linearGradient';
   return '<'+tag+' id="'+id+'" '+(rad?'cx="43%" cy="36%" r="64%"':'x1="30%" y1="0%" x2="45%" y2="100%"')+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>';
 };
 const defs='<defs>'+
   wash('fur','fcf1dd ead2b9 c69f87',true)+wash('ear','ffd3bd f09685',true)+wash('sun','ffe694 f9b951 e48c3d')+
   wash('red','ff9671 e76546 c24b39')+wash('scarf','fa8666 db4939')+wash('home','fff6cf ffe5aa e9ac67')+
   wash('frame','f6cd96 ecb177 ca8050')+wash('oak','eebd83 d9965f ac663f')+wash('drawer','d79658 e7ac72 f0c088')+
   wash('room','fff1ce f7dca9')+wash('rock','ece6d2 b7b9ae 8a9b91')+
   wash('grass','f0f2d6 e3edc8 d3dfb3',true)+wash('blue','effbfa bfe2ef 99cddd')+
   wash('mint','b9e1cf 82b9a7 559282')+wash('teal','71ab98 417b6c')+'</defs>';
 const shade=(y=87,w=37)=>e(50,y,w+4,6,'#77563212')+e(50,y-1,w,4.6,'#70402d26');
 const star=p('M49 8Q52 6 55 13L66 33 89 37Q96 39 89 47L73 63 76 86Q76 94 69 90L49 79 27 89Q20 92 22 83L26 61 10 44Q5 37 14 36L36 33Z','@sun','#a66b2d',5)+p('M39 41L49 21M22 44L31 43','none','#fff4bc',5);
 const spark=p('M49 3Q55 43 94 49Q55 55 49 96Q40 55 4 49Q42 43 49 3','#ffcd69','#b56d2c',3);
 const paw=e(50,63,25,18,'currentColor')+e(31,36,8.6,11,'currentColor')+e(53,29,8,11,'currentColor')+e(74,38,8,10,'currentColor');
 const arrow=p('M21 50Q21 42 30 42L56 42 48 33Q41 26 48 21Q53 16 60 22L83 45Q88 50 82 56L58 79Q51 85 46 78Q42 73 47 68L56 58 30 58Q20 58 21 50','currentColor','currentColor',3);
 function mouse(push=false,cheer=false){
   const tail='M30 76C10 85 0 69 12 65C21 62 18 78 6 73';
   return shade(90,32)+p(tail,'none','#975952',4.8)+p(tail,'none','#f9afa0',2.5)+
    p('M46 79Q61 76 67 83Q73 91 64 91L49 90Z','#fff4df')+
    p('M29 49Q11 61 23 79L19 84Q15 91 26 91L39 90Q45 89 42 84Q66 91 66 68L55 50Z','@fur')+
    p('M46 62Q36 82 55 84Q69 82 63 62Z','#fff8e7','none')+
    p('M26 88l2 -3m2 3l3 -3M23 66l3 -6m1 5l1 -3','none','#b28a70',1.3)+
    p('M32 55Q17 48 8 56Q16 66 32 59Q21 66 22 72Q34 73 37 60','@scarf','#8f472f',1.7)+
    p('M27 53Q20 58 29 63Q47 73 64 62L62 52Z','@scarf','#923d2b',1.9)+
    p('M13 56l7 1M33 62q9 4 20 2','none','#ffa87b',1.6)+
    g(push?4:0,push?2:0,
      p('M44 25C44 7 70 1 77 17Q82 26 72 35','@fur')+
      p('M54 23Q64 8 71 18Q76 24 68 30','@ear','#be8871',1.4)+
      p('M24 42Q25 28 40 23Q44 18 53 16L50 20Q55 17 60 17L58 20C71 22 75 35 86 39Q96 44 82 54C68 65 40 66 28 55Q22 50 24 42Z','@fur')+
      p('M44 60Q54 52 66 51Q76 48 84 42Q96 47 77 56Q61 64 44 60','#fff7e3','none')+
      p('M42 34C46 18 27 2 13 14C0 26 9 47 28 46','@fur')+
      p('M34 35C39 23 24 13 17 21C8 31 20 43 29 39','@ear','#b97868',1.4)+
      p('M18 26q1 -5 7 -4M13 18l4 -3M47 28l4 -3','none','#fff7dd',1.6)+
      p('M25 43l7 -2m-2 5l5 -3M55 25l4 2m-7 1l2 1','none','#b08466',1.2)+
      e(54,49,9,5,'#f39c88a0')+p('M49 50l2 -3m2 4l2 -4m2 3l2 -3','none','#d77864',1.25)+
      (push?p('M59 33l10 5 -10 4','none','#4d342e',3):cheer?p('M59 39q4 -9 10 -3','none',ink,3):
         '<g class="eye">'+e(65,37,3.7,4.8,'#46312a')+e(66,35,1.28,1.45,'#fffbea')+'</g>')+
      p('M58 30q2 -3 6 -2','none','#8f604b',1.55)+
      p('M82 45q1 6 -5 6q-4 5 -8 0')+e(86,42.5,4.2,3.5,'#6a4038','#56322e',1.4)+e(87,41.5,1.5,.85,'#ffcbac')+
      p('M77 47l15 1M76 50l13 4M67 47l-2 0','none','#835544',1.1))+
    (push?p('M54 70Q69 72 79 61Q84 52 90 54Q96 56 93 65C87 81 62 86 53 77','@fur')+
         p('M86 56l5 3m-7 0l5 3','none','#ab8268',1.3):
     p('M45 69Q48 83 59 77Q66 73 58 68Q54 65 51 66','@fur')+
     p('M56 69l2 2m-5 0l2 2','none','#aa7965',1.3));
 }
 function house(){
   return shade(90,42)+r(65,10,13,26,2,'@oak',ink,2.3)+r(63,8,17,7,2,'#db8960',ink,2)+
    p('M13 43L50 13 86 44 86 85Q86 89 81 89L16 89Q12 89 13 84Z','@home',ink,2.4)+
    p('M14 59L50 29 85 56V43L50 16 14 44Z','#9b44282f','none')+
    p('M18 79h5m-5 4h8m49 -23h7M66 44l3 3','none','#cc8d50',2)+
    p('M6 44Q15 29 45 9Q49 5 56 9Q81 25 95 44L90 51Q87 55 82 51L50 26 16 52Q12 55 8 51Z','@red','#783d2f',2.5)+
    p('M9 44Q17 47 24 36Q30 38 37 26Q43 28 50 16Q57 25 64 26Q69 36 76 36Q83 46 92 44','none','#a9432f',1.7)+
    p('M17 34L32 21M41 16l5 -3M57 15q14 8 24 20','none','#ffb789',2.3)+
    e(50,41,6,6,'#916342',wood,2)+p('M46 40h8m-4 -4v8','none','#ffdb93',1.6)+
    r(21,54,23,21,3,'#fff9e6',wood,2)+r(24,57,17,15,1,'#93c8c5')+
    p('M32 56v18m-10 -10h21','none','#fff7d6',2.8)+r(19,74,27,4,1,'#d69058',wood,1.4)+
    p('M53 88V65C53 49 76 48 76 65V88Z','@teal',ink,2.4)+p('M59 62v19m10 -21v15','none','#477968',1.45)+
    p('M56 64q1 -8 11 -8','none','#b0d7b2',1.75)+e(70,73,2.3,2.3,'#ffe489',ink,1.3)+r(48,85,33,6,2,'#d29a69',ink,1.8);
 }
 function wardrobe(){
   return shade(91,41)+r(17,72,10,19,2,'#aa6442',ink)+r(72,72,10,19,2,'#aa6442',ink)+
    r(12,19,76,64,3,'@oak',ink,2.2)+r(17,23,31,53,3,'@drawer',wood,1.6)+r(52,23,31,53,3,'@drawer',wood,1.6)+
    p('M22 69V29H43V66M57 69V29H78V66','none','#f6c189',1.8)+
    p('M26 40q-3 11 0 18m3 -10l0 15M37 32v9m25 -6v6m9 -7q3 13 1 25m-4 -11v12M20 72h24m12 0h24','none','#bd7649',1.25)+
    e(40,51,3.2,3.8,'@sun',ink)+e(60,51,3.2,3.8,'@sun',ink)+
    r(9,13,82,10,2.5,'@oak',ink,2)+r(10,79,80,6,2,'#c18353',ink,1.9)+p('M13 16h63M24 81h21','none','#ffdb9b',1.6);
 }
 function cart(){
    return shade(91,39)+[26,75].map(x=>e(x,84,8,8,'#79776c',ink,2.3)+e(x,84,3,3,'#ffdfab',ink,1.5)).join('')+
     r(13,32,74,48,4,'@teal','#405d50',2.4)+r(18,42,64,31,2,'@mint','#396354',1.6)+
     r(10,24,80,15,4,'@mint','#405d50',2.3)+p('M17 28l55 0M21 46h49','none','#daedc8',2)+
     r(34,51,32,9,4,'#edc586',ink,2)+p('M38 56l23 0', 'none','#a87642',1.5)+p('M25 67h9M72 55v5','none','#539683',1.4);
 }
 function rock(i=0){
    return shade(81,38)+p('M12 67L22 39Q24 33 31 29L50 21Q55 19 61 22L81 38Q85 40 85 49L89 69Q89 76 78 79L56 84 22 81Q7 77 12 67Z','@rock','#697569',2.2)+
    p('M13 72L37 51 68 55 82 39 87 71 75 78 56 82 27 80Z','#9fa99f','none')+
    p('M13 72L37 51 68 55 82 39M37 51L26 35M68 55L58 82','none','#748478',1.55)+
    p('M33 33l17 -7M25 43l-6 16M42 55l15 2','none','#faf3d8',2.5)+
    p('M68 75l7 -7m-1 7l8 -8m-45 -1l3 -1M44 43l7 0','none','#828e80',1.6)+
    (i%2?e(17,80,8,5,'#b9c0a9','#718170',1.5)+e(30,84,4,2.8,'#bec1a7','#718170',1.2):'');
 }
 const flag=shade(84,29)+p('M20 81Q28 88 47 87Q69 87 78 80','none','#8caa70',2)+
   p('M39 81L36 17','none',ink,6)+p('M39 81L36 17','none','#e8b773',2.8)+
   p('M38 20C58 10 67 37 86 25Q82 37 71 40L82 52C59 62 56 40 39 49Z','@red','#873a2b',2.2)+
   p('M43 24Q51 21 59 28M43 45Q57 42 68 50','none','#ffb685',2)+
   e(36,15,5,5,'@sun',ink,1.9);
 const key=shade(81,28)+rot(-38,p('M38 48H85V70H74V60H65V67H55V59H38','@sun','#995c27',2.6)+
    e(30,53,19,19,'@sun','#985d26',2.6)+e(30,53,9,9,'#fff2c7','#b6742e',2.1)+
    p('M16 51Q19 37 30 38M53 52h26','none','#fff1b7',3))+g(65,5,spark,.22);
 const cheese=shade(81,32)+p('M16 49L57 20Q77 26 85 45L84 75 16 79Z','@sun','#aa632a',2.5)+
   p('M16 49L57 20Q77 26 85 45Z','#ffde77','#aa632a',2)+
   p('M22 53L79 49','none','#fff4a9',2)+
   [[36,67,6],[55,37,4],[71,58,5],[56,74,3]].map(([x,y,a])=>e(x,y,a,a*.8,'#d88532','#c2762f',1.3)).join('');
 const mat=r(9,10,82,81,14,'#98cbb5','#467766',2)+'<g stroke-dasharray="4 6">'+r(14,15,72,71,10,'none','#fff5dd',2.4)+'</g>'+g(18,18,star,.64);
 const gate=shade(82,39)+r(8,40,84,13,3,'@oak',ink,2)+r(8,63,84,13,3,'@oak',ink,2)+
   [16,43,70].map(x=>g(x,14,p('M0 66V15L8 2 16 15V66Z','@mint','#44665d',2.2)+e(8,53,2,2,ink))).join('')+g(27,25,star,.47);
 const at=(grid,n,art,extra='')=>g(n%grid.w*100,Math.floor(n/grid.w)*100,art,1,extra);
 const center=(a,k)=>g(50*(1-k),50*(1-k),a,k);
 function beam(w){
   return r(-12,-16,w+24,18,5,'@frame',wood,2)+p('M-4 -13L'+(w+3)+' -13','none','#ffe3ae',2.2)+
     many(w/100,i=>g(100*i,0,p(i%2?'M14 -8q15 -3 29 0t37 0M6 -6l10 0':'M28 -7q23 3 43 -1M33 -10l20 0','none','#bb7649',1.1)));
 }
 function floor(a){
   const w=a.w*100,h=a.h*100;
   let art=r(-15,-10,w+30,h+34,10,'#74503127')+r(-15,-14,w+30,h+34,8,'#b47148','#8e5439',2)+r(0,0,w,h,4,'@room');
   for(let n=0;n<a.cells.length;n++){
     const x=n%a.w,y=Math.floor(n/a.w),v=(n*7+y)%5;
     const grain=p('M6 49Q47 '+(48+v)+' 94 50M9 52l45 0M12 20q25 -5 47 0t31 2M22 28q12 -4 20 -2M28 77q16 3 40 0t23 1M56 82l14 -1','none','#c1884b41',1.3);
     art+=at(a,n,r(1,1,98,98,2,(x+y)%2?'#ffe7be':'#fff1d4','none')+
       r(1,2,97,48,1,v%2?'#f5c6851c':'#ffffff12')+rot(v%2?180:0,grain)+
       (v===1?e(67,26,6,2.2,'none','#c8945c47',1):''));
   }
   art+=many(a.w-1,i=>p('M'+(i*100+100)+' 0v'+h,'none','#ce9c65',1.7))+many(a.h-1,i=>p('M0 '+(i*100+100)+'h'+w,'none','#ce9c65',1.7));
   art+=p('M4 '+(h-3)+'V5H'+(w-4),'none','#9d5b3320',10)+beam(w)+g(0,h,rot(180,beam(w),w/2,0))+
      g(w,0,rot(90,beam(h),0,0))+g(0,h,rot(-90,beam(h),0,0));
   for(let u of [0,w])for(let v of [0,h]){
     art+=g(u,v,r(-15,-15,27,27,5,'@frame',wood,2)+r(-11,-11,18,17,4,'none','#ffdb9b',1.5)+e(-2,-2,3,3,'#946047')+e(-2,-3,1.2,.9,'#ffd69b'));
   }
   return art;
 }
 const grass=p('M10 82q4 0 7 6q-1 -9 5 -12m0 10l5 -5','none','#97ab6e99',1.9);
 const pond=r(1,1,98,98,10,'@blue','#8cb6bd',1.5)+
    p('M12 42l24 -27M16 53l30 -32M51 82l29 -31M64 83l8 -8','none','#fffef7ad',4)+
    p('M13 91h64M90 51v25','none','#70acbb75',2);
 function garden(z){
   const w=z.w*100,h=z.h*100;
   let a=r(-4,0,w+8,h+10,18,'#8596662e')+r(-4,-4,w+8,h+8,18,'#c6d5a3','#8c9e6f',2.2);
   for(let i=0;i<z.cells.length;i++){
     const v=(i+Math.floor(i/z.w))%2;
     a+=at(z,i,z.cells[i]==='~'?pond:r(1,1,98,98,10,v?'#e6ebc9':'#eef3d4','#9cae794d',1.3)+
       (i%4===0?grass:i%4===2?g(57,-5,grass,.85):'')+(i%3===0?p('M59 13l3 1m7 4h2','none','#9bae754f',2.6):''));
   }
   return a;
 }
 function base(L){
   const a=L.inside,z=L.outside;
   let room=floor(a), yard=garden(z);
   [...a.cells].forEach((c,i)=>{
     if(L.skid&&c!=='#')room+=at(a,i,pond,'opacity=".69"');
      if(c==='#')room+=at(a,i,wardrobe(),'data-in="'+i+'"');
     if(c==='o')room+=at(a,i,mat,'id="mat"');
   });
   [...z.cells].forEach((c,i)=>{
     if(c==='#')yard+=at(z,i,rock(i),'data-out="'+i+'"');
     if(c==='F')yard+=at(z,i,e(50,50,44,44,'#fff1cb','#dfae62',1.5)+flag,'data-out="'+i+'"');
     if(c==='G')yard+=at(z,i,gate,'data-out="'+i+'" class="gate"');
   });
   for(let door of L.doors){
     const marker='<g stroke-dasharray="8 7">'+r(7,7,86,86,17,'none','#c68a45',2.8)+'</g>';
     yard+=at(z,door.h,marker);
   }
   return [room,yard];
 }
 const turn=(d,art)=>rot((d-1)*90,art);
 function door(d,ready){
   const f=ready?'#488869':'#cb6249';
   return turn(d,
    r(74,17,41,66,6,ready?'#9cc693':'#f1b288','#9d6349',1.7)+
    r(93,14,25,72,4,'#fff9db',wood,2)+
    p('M84 23v52m5 -52v52M115 18v60','none','#fff2c5',2)+
    r(88,10,31,11,3,'@frame',wood,2)+r(88,79,31,11,3,'@frame',wood,2)+
    g(89,31,arrow,.38,'color="'+f+'"')+
    (ready?g(103,18,spark,.2)+g(105,67,spark,.16):''));
 }
 function heading(d,match){
   return turn(d,g(85,36,p('M6 10L91 50 6 90Z',match?'#4f926a':'#d86243','#fff5d7',9),.28));
 }
 const cursor=(d,wall)=>turn(d,g(wall?84:107,32,e(50,50,50,50,'#fff6cc','#bd7428',5)+arrow,.36,'color="#a75923" class="cue"'));
 const puff=p('M6 36L12 46M15 45l6 -8M19 51l8 -2','none','#b97240',3);
 // Follow one meaningful action of the shortest route, not a full solution.
 // Dots link the approach to the wall with the resulting outdoor motion.
 function preview(L,s,sequence){
   if(!sequence?.length)return ['',''];
   const dot=(grid,cell,d,x,large=false)=>at(grid,cell,turn(d,
     e(x,50,large?7.5:4.5,large?7.5:4.5,large?'#da7433':'#bd7029','#fff2cd',1.7)));
   let room='',yard='',u=s;
   for(let i=0;i<sequence.length;i++){
     const d=sequence[i],v=L.move(u,d);
     if(v.h!==u.h){
       if(L.skid&&v.m!==u.m){
         const back=(d+2)%4;
         for(let m=u.m;m!==v.m;){
           m=L.inside.near[m][back];
           room+=dot(L.inside,m,back,22);
         }
         room+=at(L.inside,v.m,g(18,18,mouse(),.64,'opacity=".5" data-landing=""'));
       }
       const dir=d===0?-L.outside.w:d===2?L.outside.w:d===1?1:-1;
       for(let h=u.h;h!==v.h;h+=dir){
         if(h!==u.h)yard+=dot(L.outside,h,d,49)+dot(L.outside,h,d,76);
         yard+=dot(L.outside,h+dir,d,21);
       }
       yard+=at(L.outside,v.h,r(4,4,92,92,15,'#fff4c86e','#ab6322',3.2)+
         (L.items.some(it=>it.p===v.h&&!(it.bit&s.k))?'':g(21,21,house(),.58,'opacity=".65"')));
     }else if(!v.won&&v.b===u.b){
       if(i>0)room+=dot(L.inside,u.m,d,80);
       room+=dot(L.inside,v.m,d,50,i===sequence.length-2);
     }
     if(i>0&&i===sequence.length-1)room+=at(L.inside,u.m,turn(d,g(68,33,arrow,.34,'color="#b46126"')));
     u=v;
   }
   return [room,yard];
 }
 function pieces(L,s,face=1,push=false,cue=-1,plan=[]){
   const ready=L.ready(s);
   let room='',yard='';
   if(s.b!==-1)room+=at(L.inside,s.b,'<g id="cart">'+cart()+'</g>');
   for(const v of L.doors){
     room+=at(L.inside,v.m,door(v.d,ready&&s.h===v.h));
     if(v.h!==s.h)yard+=at(L.outside,v.h,turn(v.d,g(69,33,arrow,.34,'color="#b67034"')));
   }
   for(const i of L.missing(s))yard+=at(L.outside,i.p,i.c==='K'?key:cheese);
   const avatar='<g id="mouse">'+(face===3?'<g transform="translate(100 0) scale(-1 1)">':'<g>')+
     rot(face===0?-13:face===2?10:0,mouse(push,s.won))+'</g></g>';
   const [guide,target]=preview(L,s,plan);
   room+=guide;yard+=target;
   if(!s.won)room+=at(L.inside,s.m,avatar+(cue<0?'':cursor(cue,L.inside.near[s.m][cue]<0)));
   if(s.k&L.latch)room+=at(L.inside,L.plate,g(70,0,star,.3));
   yard+=at(L.outside,s.h,'<g id="house">'+(ready?e(50,50,47,47,'#ffef9988','#6d9859',3):'')+house()+
      L.doors.map(v=>heading(v.d,ready&&s.h===v.h)).join('')+'</g>');
   if(s.won)yard+=at(L.outside,L.flag,g(6,18,avatar,.8)+g(7,18,spark,.2)+g(74,45,spark,.24));
   if(push)room+=at(L.inside,s.m,turn(face,g(85,-17,puff)),'class="pop"');
   return [room,yard];
 }
 const icons={arrow,star,key,cheese,house:house(),mouse:mouse(),flag,paw,mat,gate,cart:cart(),rock:rock(),pond,
   hint:p('M34 66C33 56 19 51 20 33C22 0 78 -1 80 34Q81 47 67 61L65 67Z','#ffe3a0','currentColor',5)+p('M38 78h24M44 89h12M46 65l-6 -28 11 9 9 -10 -6 29','none','currentColor',5),
   undo:p('M12 44L36 19V35C87 29 97 60 81 84Q80 53 36 56V71Z','#8cb197','currentColor',5),
   restart:p('M24 32A34 34 0 1 1 18 62M25 13L21 37 44 38','none','currentColor',8),
   grid:many(4,i=>r(10+(i%2)*45,10+Math.floor(i/2)*45,33,33,7,'none','currentColor',6)),
   help:p('M29 32C25 3 78 0 71 30Q71 38 54 49Q48 54 48 63','none','currentColor',10)+e(48,82,6.5,6.5,'currentColor'),
   check:p('M11 51l25 25L88 23','none','currentColor',12),close:p('M22 22l56 56m0 -56l-56 56','none','currentColor',8),
   back:p('M85 50H15L45 20M15 50L45 80','none','currentColor',7)};
 const finish=picnic=>svg(g(0,0,mouse(false,true))+g(78,10,picnic?cheese:flag,.95)+g(80,4,spark,.2)+g(147,14,spark,.23)+g(2,0,spark,.17),'0 -3 171 105');
 window.CottageArt={defs,base,pieces,icons,finish,svg,mouse,house,turn,arrow,flag,center,g,p,r,e,rot,shade,spark};
})();