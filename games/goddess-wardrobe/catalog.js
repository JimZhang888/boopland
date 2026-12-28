'use strict';
// Product shelf only. Illustrations use independent 100×100 product coordinates.
Studio.card=function(k,i){
  const {p,e,line,at,repeat,pair,star,bead,rose,gold,bow,daisy,white,defs}=Studio.paint;
  const img=src=>'<img draggable="false" alt="" src="'+src+'">';
  const tile=art=>'<div class="tile">'+art+'</div>';
  if(i<0)return tile('<svg viewBox="0 0 100 100">'+e(50,50,28,28,'none','#9d8174',2)+line('M30 70L70 30','#9d8174',2)+'</svg>');
  if(k==='face'||k==='hair')return tile(img(Studio.beautyCards[k][i]));
  if(k==='dress')return img(Studio.dressCards[i]);
  if(k==='top'||k==='skirt')return img(Studio.separates[i+(k==='top'?0:8)]);
  const index=['pants','coat','shoe','bag'].indexOf(k);
  if(index>=0)return img(Studio.tailoring[index*4+i]);
  if(k==='scene')return tile('<img draggable="false" alt="" data-scene="'+i+'">');
  if(k==='look'){
    const s=Studio.looks[i];
    return tile('<div class="outfit">'+(s.dress>=0?img(Studio.dressCards[s.dress]):img(Studio.separates[s.top]))+
      (s.dress>=0?img(Studio.tailoring[8+s.shoe]):s.skirt>=0?img(Studio.separates[s.skirt+8]):img(Studio.tailoring[s.pants]))+'</div>');
  }
  if(Studio.palettes[k]&&k!=='lips')return tile('<i class="swatch" style="background:'+Studio.palettes[k][i]+'"></i>');
  const c=['#f6d6af','#d46c76','#daa53c','#84aacc','#553846','#62a581'][i%6],ink='#633c36',pink='#f6bca6';
  const item={
    lips:()=>p('M-41 0Q-12 -17 -6 -11L0 -8L6 -11Q12 -17 41 0Q0 41 -41 0',Studio.palettes.lips[i],ink)+line('M-40 0Q0 7 40 0',ink,1.5)+line('M-17 9L-4 11',white,3),
    brow:()=>at(p('M-43 6Q-35 -12 31 -7L40 -1Q-22 -6 -43 6',ink),0,0,1,[0,-14,11,6,-5][i]),
    eyes:()=>at(i===5?line('M-30 0Q0 23 34 -4',ink,4):
      p('M-34 3Q-9 -22 32 -6Q11 28 -34 3',white,ink,1.6)+e(1,0,12,12,ink)+e(-4,-6,4,4,white)+
      line('M-34 3Q-12 -21 28 -8L38 -15',ink,3),0,0,[1,.87,1.12,.8,.99,1][i],[0,-12,6,-4,10,0][i]),
    makeup:()=>e(0,0,35,35,'#eec993',ink)+e(0,0,28,28,['#eb7d79','#d24f7e','#dc9850','#ab758e','#e7804a','#c9485e'][i],white,3)+star(-11,-8,12),
    detail:()=>[e(0,0,6,6,ink),repeat(14,j=>e(j*5-30,Math.sin(8*j)*8,2,2,ink)),p('M0 24Q-48 -30 0 -12Q48 -30 0 24','#bb475d'),star(0,0,28,gold)][i],
    fringe:()=>p(['M-37 18Q-39 -27 0 -24Q-11 10 -37 18M0 -24Q35 -27 37 18Q11 10 0 -24','M-37 22Q-37 -24 5 -24Q35 -22 39 11L-8 -1Z','M-38 16Q0 -67 38 16H4L1 0L-2 16Z','M-38 16Q0 -67 38 16L20 2L19 16L0 0L-12 17L-21 0Z','M-39 12Q0 -54 39 12L0 -6Z'][i],ink),
    hat:()=>[rose(0,0,25,white)+daisy(17,-17,14),repeat(7,j=>rose(j*11-33,Math.pow(j-3,2)*2,11,j%2?pink:white)),p('M-36 18L-42 -17L-20 0L0 -30L20 0L42 -17L36 18Z',gold,ink),bow(0,-6,1.63,'#bd344e'),e(0,-4,29,21,'#f3cc82',ink)+e(0,10,46,8,'#f6d28d',ink)+line('M-28 2Q0 -3 28 2','#94b4db',6)+daisy(19,0,8)+daisy(26,-6,6),at(e(0,0,41,22,'#963950',ink)+line('M-30 15H30',ink,6)+star(17,-5,7,gold),0,0,1,-15),line('M-34 24C-43 -49 43 -49 34 24',ink,8)+bow(-18,-19,.82,ink),star(0,0,27,gold)+star(21,-13,14,gold)][i],
    ear:()=>pair(bead(20,-21,5)+line('M20 -16V7',gold,3)+[bead(20,12,10),rose(20,12,12,c),star(20,12,17,gold),e(20,12,9,14,c,gold,2),e(20,8,13,20,'none',gold,3),e(20,7,11,11,c,gold,3)][i]),
    neck:()=>i===0?pair(repeat(10,j=>bead(34*Math.sin(j*.17),-17+44*Math.cos(j*.17),4.4))):line('M-40 -24Q0 '+(i===4?-6:60)+' 40 -24',i===4?ink:gold,i===4?10:3)+(i===2?star(0,22,15,gold):e(0,i===4?-6:23,9,11,c,gold,2)),
    glasses:()=>pair((i%2? p('M4 -9H43L40 13H10Z',i===1?white:ink,ink,3):e(23,0,18,16,i===0?white:ink,ink,3)))+line('M-5 -5H5',ink,3),
    wrist:()=>i===0?repeat(18,j=>bead(31*Math.cos(j*.349),21*Math.sin(j*.349),6)):e(0,0,32,23,'none',i===1?gold:ink,7)+(i===2?bead(0,22,13):i===3?bow(0,19,1,'#d84d6d'):''),
    pin:()=>[rose(0,0,29,'#c84c61'),bow(0,-5,1.6,ink),star(0,0,36,gold),daisy(0,0,28)][i],
    sock:()=>pair(p('M6 '+(-12-Math.floor(i/2)*10)+'H26V15L43 27Q43 42 6 35Z',['#fffdf4','#2b2135','#fffdf4','#231e2e','#fffaf5','#3a2532','#f5b896','#ad6c77'][i],ink,1.3)),
    flowers:()=>line('M-20 -13L6 42M20 -13L0 42','#728348',4)+repeat(7,j=>at(i===1?daisy(0,0,15):rose(0,0,15,[white,white,'#d44353','#eea9bd'][i]),Math.sin(j*2.4)*Math.sqrt(j)*10,-13+Math.cos(j*2.4)*Math.sqrt(j)*10))+bow(0,19,.8,pink),
    effect:()=>repeat(10,j=>at(i===1?star(0,0,14,gold):e(0,0,i===3?12:7,i===0?4:7,i===0?'#f6a9ac':white,'#d7bb9a',.9,.73),Math.sin(j*2.4)*Math.sqrt(j)*11,Math.cos(j*2.4)*Math.sqrt(j)*11,1,j*45)),
    light:()=>e(0,0,32,32,['#ffcc75','#7c79c6','#ff8495','#aa6e33'][i])+star(-8,-6,21),
    frame:()=>p('M-32 -42H32V42H-32Z','#f4dfd0',['#fff','#c29d57','#71374b','#dd9baa'][i],5)
  };
  return tile(img('data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+item[k]()+'</svg>')));
};
