/* Drawn as a row of paper models. The apartments can be stacked independently. */
const StreetArt=(()=>{
  'use strict';
  const {P,E,C,G,R,T,ink,at,many,wash,svg,tick,shine}=Ink;
  const milk='#fff7de',dark='#504437',wood='#946441',jade='#60895f',umber='#865d41',sky='#73b4bf';
  const defs=()=>`<defs>${Ink.defs()}${wash('glass','#fff2bc','#ffda86','#f9af5d')}${wash('slate','#95b5b7','#7596a7','#4d7586')}${wash('green','#b6cd76','#88ac62','#587847')}${wash('fur','#ffe3a8','#ecac67','#d2874e')}${wash('shade','#899bac','#95a2b4','#6e87a2')}${wash('awning','#9dd6c9','#6bafaa','#47867f')}</defs>`;
  function sun(face=false,late=0){
    return (face?C(0,0,83,'url(#glint)'):'')+
      many(12,i=>G(`rotate(${i*30})`,P(i%2?'M0-33l-1-7':'M0-33l1-12','none',late?'#cf683f':'#d89434',i%2?3:4)))+
      P('M-26-1Q-26-25-2-26C14-28 28-14 26 1Q25 25 1 26Q-24 28-26-1Z',late?'#ffa466':'url(#gold)',late?'#c05a38':'#b87b37',2.6)+
      P('M-20-2Q-19-17-6-20M-1-21l4 1','none','#fff0ac',3.8)+
      (face?E(-15,7,5,3,'#ef8568')+E(15,7,5,3,'#ef8568')+
        P('M-12-1q3-6 6-1M6-2q3-5 6 1M-5 6q5 6 10 0','none','#845028',2.6):'');
  }
  function parasol(){
    return G('rotate(16)',P('M0-29V19q0 10-11 6l-3-4','none',umber,4)+
      P('M-33 0Q-30-25-3-26Q26-28 33 0Q23-8 15 0Q7-9 0 0Q-7-9-16 0Q-22-7-33 0Z','url(#slate)','#455a66',2.5)+
      P('M-16 0Q-14-20 0-26Q10-24 15 0Q7-8 0 0Q-7-8-16 0Z','#c0e1e7','#456373',2)+P('M0-26V-1','none','#456373',2));
  }
  function cone(){
    return P('M-9-4L1 14 8-4Z','#efb362',wood,1.8)+P('M-5-2l8 8M-2 4l6-6','none','#bb7840',1.3)+
      C(0,-7,9,'#fff3d9','#8f583f',1.8)+P('M-8-10Q-5-19 4-15L9-8Q4-11 2-5Q-2-10-8-10','#ef9077','#8f583f',1.3)+C(1,-16,3.6,'#d84f37','#944932',1.4);
  }
  function cart(happy){
    return P('M-26-32L-26-66M24-32V-66','none',wood,5)+
      P('M-33-38Q-31-23-29-8L27-7 32-38Z','url(#awning)',dark,2.3)+
      P('M-25-30V-18m42-12v15m5-14v11M-19-32l1 17','none','#477c74',1.45)+
      R(-37,-39,74,6,2,'#e7b56c',dark,1.9)+[-21,19].map(i=>G(at(i,-8),C(0,0,9,'#816448',dark,2)+C(0,0,4,milk,dark,1.3))).join('')+
      E(-2,-23,13,12,'#ffedc5','#426f65',1.5)+G(at(-2,-22,.64),cone())+
      G(at(-6,-50,.8,-8),cone())+R(9,-50,9,11,2,'#f5edc8',wood,1.2)+
      P('M-39-65Q-33-84-4-85Q24-88 38-66L39-56Q35-48 26-55Q20-48 13-55Q7-48 0-55Q-7-48-13-55Q-19-48-26-55Q-32-48-39-55Z','url(#red)',dark,2.35)+
      P('M-26-55L-26-65Q-18-79-5-84L-1-84Q-13-74-13-65V-55Q-20-48-26-55M0-55L0-84Q8-80 13-65V-55Q7-48 0-55M26-55L26-65Q20-76 9-83Q28-80 38-66V-56Q34-49 26-55',milk,'#9a5944',1.35)+
      P('M-38-65Q0-63 38-66','none',dark,1.5)+P('M-23-44l1 4m-4-4 1 4','none',wood,1.3)+
      (happy?shine(-35,-85,.8)+shine(37,-31,.7):'');
  }
  function flower(happy){
    const petals=many(11,i=>G(`rotate(${i*32.72})`,P('M-4-8Q-13-28 0-30Q12-27 5-7','url(#gold)','#ad7436',1.45)));
    return P('M0-16Q3-38-4-57','none','#557747',4.6)+
      P('M-1-33Q-19-56-34-42Q-31-24-2-28M1-43Q13-66 33-56Q34-39 1-38','url(#green)','#4b6841',2.2)+P('M-25-40l24 10M2-40l23-12','none','#617e4d',1.7)+
      P('M-22-22L-16-2Q-3 2 16-2L22-22Z','url(#red)',dark,2.2)+E(0,-25,25,5,'#825633',dark,1.85)+
      P('M-26-25Q-2-21 25-25L23-18Q0-14-24-18Z','#eeaa6c',dark,2.2)+P('M-14-13l3 7m4-7 1 7','none','#f9c48e',2.4)+
      G(at(-4,happy?-71:-65,happy?1:.85,happy?-6:16),petals+C(0,0,14,'#a9703f','#6f4a30',2)+
       many(8,i=>G(`rotate(${i*45})`,C(0,-10,1.45,'#dfae66')))+C(-5,-2,1.4,dark)+C(5,-2,1.4,dark)+
       (happy?P('M-4 3q4 5 8 0','none','#4e3929',1.6):''));
  }
  function quilt(happy){
    return P('M-35-79L-34-2M35-82L34-2','none',dark,6)+P('M-35-79L-34-2M35-82L34-2','none','#c48b55',3.2)+
      P('M-40-75Q-4-63 40-77','none',dark,2.25)+
      G(at(0,-68,1,happy?-6:2),P('M-27-3Q1 2 26-4Q24 21 29 49Q8 56-26 50Q-30 24-27-3Z','url(#red)',dark,2.25)+
        P('M-24 6Q-9 9 23 5M-23 45Q0 50 25 43','none',milk,2.6)+
        P('M-14-1l1 52M13-1l1 52M-26 17l52-1M-26 34l52-1','none','#ae593f',1.35)+
        [-17,0,17].map((x,i)=>G(at(x,26,i===1?1.3:.8),P('M-6 0l6-7 6 7-6 7Z',milk,'#b76a47',1.3)+C(0,0,2,'#89a67c'))).join('')+
        P('M-20-8v12m39-12v11','none',umber,4.5)+P('M-19-8v9m39-9v9','none','#eab770',2.4))+
      P('M-40-1h13M29-1h12','none',umber,3);
  }
  function pup(happy){
    return G(at(1,-1),
      P('M5-11C31-8 40-19 35-31C31-42 18-36 24-28Q32-22 15-21Z','url(#fur)',dark,2.1)+
      P('M-20-6C-36-16-20-44 4-39Q31-38 29-14Q27 0-20-6Z','url(#fur)',dark,2.3)+
      P('M11-35Q19-31 18-19Q15-15 9-12M22-25l3 5','none','#ad6642',1.6)+P('M3-7C-2-18 17-16 18-6Q15-1 3-7Z','url(#milk)',dark,1.8)+
      P('M-24-9Q-12-32 6-26L9-19Q0-9-24-9','url(#red)',dark,2)+C(3,-13,4,'url(#gold)',umber,1.3)+
      G(at(-12,happy?-31:-27,1,happy?-3:-17),
        P('M-18-7Q-20-23-9-24Q-6-23-1-17L15-18Q24 1 17 12C11 21-13 22-23 7Q-27 2-18-7','url(#fur)',dark,2.25)+
        P('M12-18C25-20 32 7 22 9C12 14 9-11 12-18Z','#a2623d',dark,2)+
        P('M-23 3Q-14 2-7 6Q5 1 8 9C10 17-16 25-23 9Z',milk,'none')+
        E(-17,5,4,2.6,dark)+P('M-17 7q3 9 10 4M-13-2q4 4 8-1','none',dark,2.2)+
        E(2,5,4.8,2.7,'#efa383')+P('M18-10l3 7','none','#d79556',1.7))+
      P('M-27-6Q-33 2-12-1Q-3 1-1-5C-6-12-20-10-27-6Z',milk,dark,1.8)+P('M-20-5l2 3M-10-5l1 3','none','#bd895a',1.3)+
      (happy?P('M-33-55Q-37-66-27-61Q-23-70-17-63Q-15-57-26-51Z','#de7957',umber,1.5):''));
  }
  function books(happy){
    return R(-31,-45,62,43,3,'#ba8049',dark,2.2)+R(-26,-38,52,30,1,'#704f39',dark,1.4)+
      ['#99bdae','#fbca70','#db8166','#8aa392','#e69765','#97b3c6'].map((c,i)=>R(-24+i*8,-30-i%3*3,8,21+i%3*3,1,c,dark,1.3)+P(`M${-23+i*8}-17h5`,'none',milk,1.6)).join('')+
      P('M-20-57L-22-79-8-72Q0-74 8-71L23-80 21-58C25-41-21-38-20-57Z','url(#milk)',dark,2.2)+
      P('M-18-65V-74L-12-70M12-69L19-75V-65','#ea9d84','none')+
      P('M-13-60q4 5 7 0m12 0q4 5 7 0M0-57q-3 6-5 2m5-2q2 6 5 2','none',dark,1.6)+E(0,-58,2.4,1.5,'#cd775b')+
      G(at(0,-44,1,happy?4:-3),P('M0 5L-24-1-25-17Q-7-16 0-11Q9-17 25-16L24 0Z',milk,wood,1.8)+P('M0-11V4M-19-11l12 3m-13 2 13 3m13-4 12-3m-11 8 11-3','none','#af8c65',1.2));
  }
  const roofs=['#d36f50','#729b88','#dba545','#7d95a7'],walls=['#f8d0a0','#f6e4b6','#f9ce96','#f2d9b8'];
  function floor(i,k){
    const wall=walls[i],shutter=roofs[i];
    let art=P('M-40 0L-39-76 39-76 40 0Z',wall,dark,2.3)+
       P('M-39-74L-25-75-25 0-39-1M31-76L39-76 39 0 31 0Z','#b0764238','none')+
       P('M-37-74h74v8h-74Z','#835a313a','none')+P('M-32-57h6m-4 6h3m52 36h9m-17-8h8','none','#b98454',1.5);
    if(k===0){
      art+=P('M-16-2L-16-39C-16-62 15-62 16-40L17-2Z',shutter,dark,2.1)+P('M-10-31V-40Q0-55 10-40V-31Z','url(#glass)',dark,1.7)+
      P('M-11-25h22M-10-20v12M0-49v17m10 22H-8','none',umber,1.55)+C(9,-20,3,'#ffda71',dark,1.4)+
      G(at(-26,-28),R(-5,-8,10,16,2,'url(#glass)',umber,1.6)+P('M-7-8H7L3-13H-2Z',shutter,dark,1.6))+P('M22-44l10 1','none',wood,2);
    }else{
      for(let n of [-17,17])art+=G(at(n,-39),
        R(-13,-18,26,37,k%2===1?11:2,'url(#glass)',dark,1.9)+P('M0-17v34M-12-3H12','none',umber,1.8)+
        P('M-8-9l3-3M4 6l5-5','none',milk,2.2)+R(-15,16,30,5,2,shutter,dark,1.55));
      if((i+k)%2===0)art+=P('M-31-12Q0-4 31-12M-29-12l2 10m10-7 1 7m16-6v6m17-7-1 7m13-10-2 10','none','#805331',1.9);
    }
    return art+R(-42,-5,84,6,1.6,'#d89f65',dark,1.8);
  }
  function roof(i){
    const color=roofs[i];
    return P('M17-18V-46H29V-13Z','#dab37c',dark,2.1)+R(14,-49,18,7,1,'#bd754b',dark,1.9)+
      P('M-43-3L-35-29Q0-31 36-29L44-3Z',color,dark,2.45)+
      P('M-39-13L40-14M-37-22L37-23M-28-28l-3 25M-16-28l-1 25M20-28l2 24M29-28l3 24','none','#62432b98',1.7)+
      P('M-39-5H39M-30-26l9 0m49 0h5','none','#ffdfa391',2.1)+
      R(-45,-5,90,8,2,color,dark,2.25)+
      P('M-16-7V-27L0-39 17-27V-7Z',milk,dark,1.8)+P('M-20-23L0-42 21-23','none',dark,5)+P('M-20-24L0-42 21-24','none',color,2.8)+C(0,-21,7,'url(#glass)',dark,1.65)+P('M-6-21h12M0-27v12','none',wood,1.6);
  }
  return {defs,sun,parasol,cart,flower,quilt,pup,books,roof,floor,roofs};
})();
