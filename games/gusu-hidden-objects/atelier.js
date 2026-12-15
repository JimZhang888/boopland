/* Supplementary keepsakes drawn in the same 48-unit local frame as the
   painted sprites. No fonts or external SVG documents required. */
const Atelier = (() => {
  'use strict';
  const {sprite,at,shadow}=GusuDrawing;
  const line=(d,c='#79523c',w=1,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const gold='url(#brass)', red='url(#cinnabar)', jade='url(#celadon)';
  const flower=(x,y)=>at(x,y,repeat(5,i=>at(0,0,dot(0,-3.5,2.5,'#fff1c3'),72*i))+dot(0,0,2,'#d79441'));
  const tassel=(x,y)=>at(x,y,line('M0 0q-7 8-1 10 8 1 3-8M1 10l-2 11 6-1-3-10','#a84432',1.4,'#cf5736')+dot(1,10,2.2,'#eeb257')+line('M1 13v6','#f68c53'));
  const butterfly=repeat(2,i=>`<g transform="scale(${1-2*i} 1)">`+
    line('M0 1Q3-15 21-16Q23-2 10 2Q19 5 11 14Q4 14 0 4Z','#70432a',1.3,gold)+
    line('M3 1Q9-11 17-11L9-2ZM3 4L10 6L9 10Z','#b96844',1,'#fff8ba')+line('M0-3Q4-10 6-8')+'</g>')+line('M0-4V7','#6a4831',3);
  const art={
    key:at(0,0,line('M0 5V-9M0-4H6M1 3H6','#764b31',6)+line('M0 6V-10M0-4H6M1 3H6','#ffc266',3.6)+
      line('M0-7A7 7 0 1 1 .1-7','#86542c',5.5)+line('M0-7A7 7 0 1 1 .1-7','#ffcd70',3.2)+line('M-5-14q0-5 5-5','#fff4bd',1.4)+tassel(0,5),-42),
    brush:at(0,0,line('M0-21V10','#54352a',7)+line('M0-21V10','#d19a51',5)+line('M-1-18V6','#f7d496',1.4)+line('M0 6V12M0-21V-17','#45423a',6)+line('M0 11C-7 15-2 22-6 24Q7 20 3 11Z','#473125',1,'#fbecd2')+line('M-4 18L-5 23L1 19','#423c36',1,'#48463d'),42),
    kite:line('M0-21L18-5L0 14L-18-5Z','#844f32',1.4,red)+line('M0-18L14-5L0 10-14-5ZM0-19V13M-16-5H16','#ffde8d',1.35)+
      flower(0,-5)+line('M0 14Q-1 21 10 19T19 23','#ab563c',1.6)+line('M6 16l6 6m0-6-6 6','#528479',3),
    pouch:line('M-10-15Q0-22 10-15L6-9Q23 12 0 15Q-24 13-6-9Z','#43564c',1.4,jade)+line('M-12-13C-20-21-23-3-6-9H7C24-20 21-4 11-8M-7-6H7','#ca7134',2)+line('M-10 6Q-6 17 10 6','#ffe7a8',1.5)+flower(0,2)+at(0,13,'<g transform="scale(.5)">'+tassel(0,0)+'</g>'),
    comb:at(0,0,repeat(12,i=>line('M'+(-17+i*3)+' -2v12','#a86438',2.25))+
      line('M-20-3Q0-24 20-3V1H-20Z','#8d512c',1.3,gold)+line('M-15-4Q0-17 15-4','#ffdfaf',1.4)+flower(0,-5),-26),
    cake:line('M-20-4Q-3-21 20-5V5Q0 22-20 5Z','#846137',1.3,gold)+
      line('M-20-4Q0-21 20-5Q4 11-20-4','#bd7841',1.2,'#ffedb4')+repeat(8,i=>line('M'+(-15+4*i)+' '+(1+Math.sin(i*.44)*4)+'v5','#cf8843',1.2))+repeat(8,i=>at(0,-5,dot(i%2?4:7,0,1.9,'#e9a429'),i*45)),
    mask:line('M-18-19Q0-12 18-19L16 4Q12 19 0 21Q-16 17-17-1Z','#75422f',1.5,'#fff4d9')+
      repeat(2,i=>`<g transform="scale(${1-2*i} 1)">`+line('M0-13L15-17Q11-9 4-4L3 6 0 9Z','#aa4630',1,red)+line('M4-1Q11 4 14-4Q6-8 4-1Z','#504137',1,'#373736')+line('M7 7Q14 5 15 1L11 11Z','#b74529',1,red)+'</g>')+line('M-4 12Q0 14 4 12','#9b332c',2),
    seal:at(0,0,line('M-13-11L10-14 15-10V14L-8 18 -13 12Z','#813728',1.5,red)+line('M-8-6V17M-13-11L-8-6 15-10M-8 13L15 9','#ffe0a0',1.5)+line('M-6-11Q-11-23 2-20Q13-17 9-13Z','#47614c',1.2,jade)+line('M-3 2L9 0M2-3V7M-3 6L9 4','#fee2a3',1.4),13)
  };
  function gradient(id,a,b,c){
    return `<linearGradient id="${id}" x2=".9" y2=".4"><stop stop-color="${a}"/><stop offset=".44" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  }
  function defs(){
    return '<defs>'+gradient('brass','#b67738','#ffdb80','#e39e41')+gradient('cinnabar','#a73d28','#f37251','#b43926')+gradient('celadon','#356d66','#84b596','#347267')+
      '<radialGradient id="lamp"><stop stop-color="#fff3b9"/><stop offset=".22" stop-color="#ffbf5c" stop-opacity=".8"/><stop offset="1" stop-color="#f69e4e" stop-opacity="0"/></radialGradient>'+
      Object.entries(art).map(([name,s])=>`<symbol id="art-${name}" viewBox="-24 -24 48 48" stroke-linejoin="round" stroke-linecap="round">${s}</symbol>`).join('')+'</defs>';
  }
  function dusk(scene,night){
    if(!night)return '';
    return '<rect width="2012" height="781" fill="#122b55" opacity=".46"/>'+
      scene.lights.map(([x,y])=>dot(x,y,74,'url(#lamp)')+dot(x,y,9,'#ffe3a2')+
        at(x,y,line('M-4-8q-5 7 0 16M4-8q5 7 0 16','#f39840',1.5))).join('')+
      repeat(30,i=>at((1463*i*i+419*i+19)%2012,290+(197*i+53*i*i)%390,'<g class="spark" style="animation-delay:-'+(i%9)*.48+'s">'+dot(0,0,7,'url(#lamp)')+dot(0,0,1.45,'#fffbb4')+'</g>'));
  }
  function prop(entry,action){
    const {id,x,y,cover}=entry;
    let face='';
    if(action==='t')face='<g class="wings">'+dot(0,0,34,'url(#lamp)')+butterfly+'</g>';
    else if(action==='b')face=sprite('basket',0,3,53,44)+sprite('lid',0,-9,50,27);
    else if(action==='u')face=sprite('parasol',0,0,65,46,-13);
    else if(action==='x')face=line('M-25 17V-12Q-2-25 25-12V17Z','#704126',1.7,red)+line('M-24-2H24M-17-14V16M17-14V16','#ffc86d',2.6)+line('M-6-7H6V6H-6Z','#734927',1,gold)+dot(0,-2,2.5,'#553229')+line('M0-2V3','#553229',2.2);
    else face=(cover==='b'?sprite('basket',0,6,49,37):'')+sprite(id,0,-2,entry.extra?40:44,entry.extra?40:44,entry.slot%2?8:-7);
    return at(x,y,shadow(0,16,18,4)+'<g class="painted">'+face+'</g>');
  }
  return {defs,dusk,prop};
})();
