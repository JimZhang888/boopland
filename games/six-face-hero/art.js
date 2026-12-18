// Watercolour shapes in shared local coordinates, from dice to the battle figures.
const Sketch=(()=>{
  const path=(d,fill='none',stroke='',w=1.6)=>'<path d="'+d+'" fill="'+fill+'" '+(stroke?'stroke="'+stroke+'"':'')+' stroke-width="'+w+'"/>';
  const oval=(x,y,rx,ry,c,edge='none',w=1.6)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const g=(transform,inner,attrs='')=>'<g transform="'+transform+'" '+attrs+'>'+inner+'</g>';
  const gold='#f2bc59', cream='#fff5db', ink='#754e3b',green='#86a78c',red='#df7855',steel='#adc6c4',pink='#ee9d76';
  const wash=c=>'url(#sh'+c+')';
  const gradients=[
    ['#fff5d9','#f3cfa1','#c89068'],['#b5d0a6','#80a893','#5b827c'],['#ffc181','#e98855','#c86144'],
    ['#fff9ed','#ffedcc','#e4be88'],['#ecf6e9','#afc9c8','#82a4af'],['#fbe6a6','#efb557','#cb8744'],
    ['#e6ccdc','#b591b1','#806781'],['#e2e5a4','#b6bf76','#8c984f'],['#fffdf5','#fff6dc','#f2d6ae']
  ].map(([a,b,c],i)=>'<radialGradient id="sh'+i+'" cx=".70" cy=".2" r=".90"><stop stop-color="'+a+'"/><stop offset=".68" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>').join('');
  const defs='<defs>'+gradients+
    '<filter id="pencil" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G"/></filter>'+
    '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter></defs>';
  const group='<g stroke="#80573d" stroke-linejoin="round" stroke-linecap="round">';
  const spark=(x,y,s)=>g('translate('+x+' '+y+') scale('+s+')',path('M0-10Q1-1 7 0Q1 2 0 10Q-1 2-8 0Q-1-1 0-10Z','#ffd675','#d08c39',.8));
  const eye=(x,y)=>oval(x,y,3.15,4.45,'#614337')+oval(x+.8,y-1.75,1.2,1.4,'#fff7d3');
  const feet=path('M52 154Q41 170 37 163Q26 158 28 145L44 134Z',wash(0))+path('M82 145L86 166Q103 174 113 164Q116 154 100 151L98 138Z',wash(0));
  const hero=
    path('M66 115Q38 100 14 112L26 118Q15 133 8 135Q28 146 57 129Z',wash(2))+
    path('M47 121Q28 136 16 134M43 114Q31 111 24 113','none','#ffc08b',1.1)+
    oval(69,166,53,5,'#98634026')+feet+
    path('M48 162L36 155Q30 144 45 130L61 142Z M81 144L79 157Q90 160 101 155L100 138Z',wash(1))+
    path('M51 109Q45 121 37 135L27 140Q46 154 77 150Q98 148 107 143L92 109Z',wash(1))+
    path('M34 140Q54 151 102 141','none','#edd398',2.6)+
    path('M74 118L79 146M57 129L48 139M53 132L42 136M82 122L90 135','none','#4c7169',1.1)+
    path('M42 126Q69 137 96 123L98 131Q73 145 39 132Z','#b27a4f')+
    path('M66 130L79 130L80 139L67 140Z',gold)+path('M71 134L75 134')+
    path('M86 112L117 119L115 129Q89 131 86 112Z',wash(1))+
    path('M35 90C14 65 8 53 15 32Q37 40 63 46Q103 40 113 73Q120 123 72 119Q44 120 35 90Z',wash(1))+
    path('M72 53C45 9 29 1 21 12Q10 27 56 64Z',wash(3))+
    path('M55 57Q18 26 26 20Q30 14 63 53Z','#f6bf94','none')+
    path('M84 58Q55 10 76 6Q92 4 99 54Z',wash(3))+
    path('M88 51Q69 16 78 14Q85 11 94 50Z','#f6bf94','none')+
    path('M47 62C62 39 99 42 111 58Q112 62 108 65Q85 47 49 72Z',wash(1))+
    path('M44 56Q59 43 70 48M85 44Q102 48 107 52M31 78L37 68M37 81L43 71','none','#d4e3bb',1.4)+
    path('M51 78Q64 54 92 58Q111 59 116 81C131 98 110 112 91 113Q42 115 51 78Z',wash(3))+
    path('M52 86Q39 89 46 98Q52 105 61 101',wash(3))+
    oval(70,94,8,4,'#f3aa83')+oval(111,91,5,4,'#f6ad85')+
    path('M78 92L75 96M71 93L68 96M65 93L63 96','none','#d98068',.8)+
    eye(82,84)+eye(108,80)+path('M75 75L84 77M104 74L110 70','none',ink,1.5)+
    path('M98 90L94 87Q98 84 102 86Z','#9d6653')+path('M93 94Q96 95 98 90Q101 94 104 92','none',ink,1.2)+
    path('M31 71Q10 53 10 62Q9 75 29 77M34 72Q45 44 25 48Q15 46 34 72Z',wash(5))+
    path('M13 66L30 74L28 53','none','#ab7440',1.1)+
    oval(34,75,7,7,wash(2),ink)+oval(36,73,2,2,cream)+
    path('M44 103Q61 111 103 110L100 118Q60 131 42 110Z',wash(2))+
    path('M55 111Q70 118 92 115','none','#ffba87',2)+
    path('M47 106Q35 108 37 115L44 120L54 115Z',wash(2))+
    // small buckler and blade
    path('M25 112Q42 110 48 105L66 117Q61 139 44 145Q24 137 25 112Z',wash(5))+
    path('M30 115L48 110L61 119Q56 133 44 139Q33 132 30 115Z',wash(1))+
    spark(45,124,.86)+
    g('translate(119 121) rotate(43)',path('M-8-15L-8-55L0-74L8-54L8-15Z',wash(4))+
      path('M0-71L1-16L-6-17L-6-54Z','#fffce7','none')+path('M0-66V-17','none','#7e9693',1.1)+
      path('M-3-12L-3 14L3 14L4-14Z','#b27549')+oval(0,14,5,4,wash(5),ink)+
      path('M-17-11Q0-19 17-11L16-5Q0-11-16-5Z',wash(5))+oval(0,-11,5,5,green,ink))+
    path('M106 122Q109 110 119 114Q130 117 124 127Q116 135 106 122Z',wash(3))+path('M116 124L122 127M114 128L119 130','none','#ab7353',1.1);
  const horn=path('M56 79C18 64 40 31 61 42C83 54 66 74 54 62Q47 54 58 51',wash(5))+path('M38 51L49 54M42 69L50 62M49 43L52 50M61 43L60 50','none','#ac7443',1.2);
  const wing=path('M58 109C37 82 24 72 5 76Q14 90 4 110Q24 107 24 132Q39 118 55 137Z',wash(6))+path('M9 82Q31 90 45 115M10 102Q20 90 38 108','none','#f1d5cf',1.2);
  const crown=path('M68 47L58 17L79 26L93 6L104 28L128 18L118 48Z',wash(5))+path('M69 40Q88 36 119 41','none','#fff0b5',2)+oval(92,29,5,6,red,ink)+spark(52,17,.6)+spark(133,15,.8);
  function monster(id) {
    const boss=id>=6, k=[0,1,2,3,4,5,0,2,4][id];
    const bg=wash([3,3,6,5,4,3][k]);
    const wings=k===2||k===5;
    let cap=[
      path('M24 88C30 35 78 21 112 32Q154 44 163 89C157 106 119 82 90 90Q22 107 24 88Z',wash(boss?6:2))+
      oval(67,57,16,11,'#fff4cb')+oval(113,47,10,8,'#ffeac2')+oval(139,69,9,7,'#ffdab1')+oval(47,79,5,4,'#ffe5be')+
      path('M34 75Q37 67 40 65M42 75L45 69M75 83L81 79M94 81L101 76M103 80L108 77','none','#a75f47',1)+
      path('M34 86Q53 95 80 84M120 80L146 88','none','#ffb994',2),
      path('M46 88C30 82 34 60 50 60C42 46 63 31 76 40C91 21 113 34 114 43Q146 32 143 61Q162 69 139 89Q118 99 108 82Q86 97 66 84Q50 98 46 88Z',wash(3))+horn+g('translate(185) scale(-1 1)',horn),
      path('M42 91Q29 49 37 30L72 66M109 69L146 38Q149 91 133 95',bg)+path('M47 74L42 45L62 66M120 71L139 51L130 80',pink,'none'),
      path('M36 99L19 81L41 75L32 48L62 56L72 26L89 47L119 29L122 54L150 46L145 72L168 79L146 110Q123 79 98 86Q53 77 36 99Z',wash(7))+path('M72 40L74 52M38 84L45 87M108 48L100 59M121 64L137 57','none','#788449'),
      path('M43 91Q35 60 60 47Q94 17 135 52L153 98Q135 86 125 84Q114 71 106 74Q83 91 69 77Q54 86 43 91Z',wash(4))+path('M61 58Q75 41 91 43M54 69L58 64','none','#fbfbed',4),
      path('M68 72Q67 41 53 35M94 71Q101 40 125 33')+oval(53,35,6,6,gold,ink)+oval(125,33,6,6,gold,ink)+path('M43 100Q31 66 72 59Q114 42 144 75L149 106Q123 82 104 90Q82 72 43 100Z',wash(1))
    ][k];
    return oval(90,161,57,6,'#87563829')+(wings?wing+g('translate(180) scale(-1 1)',wing):'')+
      oval(64,153,16,9,wash(0),ink)+oval(113,152,15,10,wash(0),ink)+
      path('M42 123Q17 130 22 114Q26 104 48 107M140 114Q163 124 151 136Q142 143 131 130',bg)+
      path('M41 95C48 39 131 36 140 85Q156 142 125 150C82 166 24 150 41 95Z',bg)+cap+
      oval(51,123,7,4,pink)+oval(105,123,9,4,pink)+eye(58,111)+eye(94,111)+
      path('M53 103L61 106M90 105L100 101','none',ink,2.2)+
      path('M69 120Q75 125 83 119Q79 136 69 120Z','#935746')+
      path('M70 121L73 126L75 122Z',cream,ink,.8)+
      path('M115 135L122 130M117 139L128 131M128 137L133 132M44 131L49 136','none','#99654c',.9)+
      (boss?crown:'');
  }
  const icons=[
    path('M13 33L35 7L48 4L46 18L20 40Z',wash(4))+path('M15 34L43 9L34 11Z','#fffdef','none')+
      path('M18 34L6 45L10 49L21 37Z','#95603f')+path('M7 29Q8 25 12 27L27 42Q28 48 22 47Z',wash(5))+oval(8,46,4,4,red,ink),
    path('M7 12L26 5L47 11Q48 39 28 49Q6 40 7 12Z',wash(5))+path('M12 15L26 10L42 15Q41 34 28 43Q13 35 12 15Z',wash(1))+spark(27,25,1),
    path('M26 4C25 15 8 24 10 35C14 56 45 51 44 32Q41 22 26 4Z',wash(2))+path('M21 22Q10 36 22 41','none','#ffdfb1',3)+path('M30 26L26 36L34 32Z',cream),
    path('M4 12L13 13L43 43L38 48L9 21Z',wash(4))+path('M27 40L37 30L42 34L32 44Z',gold)+path('M9 41L38 9L49 6L46 18L13 46Z',wash(6))+path('M10 29L26 44L20 48L6 34Z',gold)+oval(10,44,4,4,red,ink),
    path('M14 44Q5 14 46 7Q48 45 14 44Z',wash(7))+path('M8 49L38 16M21 35L20 25M22 34L34 32','none','#647347',2.1),
    path('M6 21H30Q47 20 43 11Q37 4 32 14M11 29H40Q52 30 44 42Q37 48 32 39M6 37H19','none','#507d8e',5)+path('M6 20L32 20M11 28L41 28','none','#a7d1c9',1.4)
  ];
  const stone=path('M4 16Q3 8 13 7L38 3Q45 3 48 9L53 16L51 40Q51 45 45 48L17 52Q11 51 7 45Z',wash(0))+
   path('M4 14Q4 8 12 7L37 3Q45 2 45 10L45 35Q45 42 39 43L14 46Q7 47 6 40Z',wash(8))+
   path('M10 13L37 8M10 19L11 31','none','#ffffef',2.2)+path('M45 40L49 44M45 14L50 18M44 29L49 32M27 46L29 48','none','#ae7e4d',1);
  const block=id=>stone+g('translate(7 7) rotate(-6 25 25) scale(.68)',icons[id]);
  const svg=(view,body,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 '+view+'" xmlns="http://www.w3.org/2000/svg">'+group+body+'</g></svg>';
  function figure(id){
    return svg('180 180','<g filter="url(#pencil)">'+(id<0?hero:monster(id))+'</g>','figure');
  }
  function icon(k,die=false){return svg('56 56',die?block(k):icons[k],die?'cube':'sigil')}
  const cover=()=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 390" width="640" height="390">'+defs+
    '<path fill="#fcf2df" d="M0 0H640V390H0Z"/>'+group+'<g filter="url(#pencil)">'+
    g('translate(64 79) scale(1.36)',hero)+g('translate(367 92) scale(1.27)',monster(0))+
    g('translate(287 52) rotate(-15 45 45) scale(1.6)',block(0))+
    g('translate(329 189) rotate(20 34 34) scale(1.21)',block(1))+
    g('translate(255 241) rotate(-8 34 34) scale(1.22)',block(3))+
    path('M234 144Q241 118 276 105M230 125Q240 110 251 106M375 113Q391 116 396 130M383 109L398 116','none','#ba8152',2.2)+
    spark(303,170,1.5)+spark(383,162,1)+spark(405,89,1.5)+spark(217,258,1.2)+
    '</g></g><path d="M0 0H640V390H0Z" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply"/><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#fcf2df" stop-opacity="0"/><stop offset=".68" stop-color="#fcf2df"/></linearGradient><path d="M0 348H640V390H0Z" fill="url(#fade)"/></svg>';
  return {defs,figure,icon,cover};
})();
if(typeof module==='object')module.exports=Sketch;
