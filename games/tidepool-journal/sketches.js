/* Tiny field plates, painted in a 120 × 100 sketchbook. Each local SVG has
   its own wash, hatch marks and highlights so the small portraits scale too. */
const Sketches = (() => {
  const cache = new Map();
  const ink='#704b37', cream='#fff2ce', wash='url(#wash)', fin='url(#fin)';
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,f=wash,s=ink,w=1.65)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const line=(d,s=ink,w=1.1)=>path(d,'none',s,w);
  const dot=(x,y,r,f=cream,h=r,s='none',w=1.4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const group=(a,b)=>'<g transform="'+a+'">'+b+'</g>';
  const turn=(a,b,x=60,y=50)=>group('rotate('+a+' '+x+' '+y+')',b);
  const pair=b=>b+group('translate(120) scale(-1 1)',b);
  const eye=(x,y,r=3.8)=>dot(x,y,r+.65,cream)+dot(x,y,r,'#553829')+dot(x-1,y-1,r*.33,'#fffefa');
  const face=(x=60,y=55,spread=10)=>eye(x-spread,y,3)+eye(x+spread,y,3)+
    line('M'+(x-4)+' '+(y+4)+'q4 5 8 0','#5a3825',1.75)+
    [x-spread-2,x+spread+2].map(cx=>dot(cx,y+6,4,'#e2795c88',2)).join('');
  const glint=(x,y)=>line('M'+x+' '+y+'q4 -4 12 -5','#fff9dcaa',2.6);
  const pigments={
    dollar:'e3b86f',fiddler:'ef8a4e',goby:'99b383',scallop:'ec916a',pipe:'8eaa72',horse:'e6a937',
    urchin:'8b7197',octo:'e67d62',moon:'b59a83',sandcrab:'cf9261',ray:'739daf',
    jelly:'c695ad',puffer:'d7ad48',butterfly:'f7be38',squid:'e79384',moray:'829b67',
    parrot:'62b4ad',cowrie:'bc815b',nautilus:'df8652',olive:'ae906b',sole:'c79354',
    worm:'cc7560',blenny:'88a386',mantis:'66afa3',oyster:'9da8a2',lion:'de7b4d',
    lobster:'d75f42',cone:'c27d49',slug:'958bcb',frog:'e4a044',surf:'deb18d',whelk:'c49569',
    ice:'9acace',skate:'8395ad',mussel:'647d98',needle:'6ca599',prawn:'eb8757',box:'e9bb51',
    angler:'708ea0',brittle:'d99161',anemone:'e18892',snow:'e57551',dragon:'70aac1'
  };
  function fish(id) {
    const squat=['butterfly','box','puffer','angler','frog'].includes(id);
    const body={
      puffer:'M16 51C13 8 77 2 87 36Q95 50 84 69C67 99 18 90 16 51Z',
      box:'M13 53Q8 49 19 43L26 24Q31 20 40 22L83 32Q90 46 85 64L36 78Q19 75 13 53Z',
      goby:'M11 55C5 43 16 27 34 30Q64 34 89 48L91 60Q40 78 15 63Z',
      butterfly:'M16 46Q29 12 78 16L89 52Q76 88 42 80Q27 76 16 58L6 53Z',
      parrot:'M8 55C8 17 54 13 90 45L89 59C50 92 15 76 8 55Z',
      angler:'M9 53Q13 28 38 30Q67 24 87 47L88 59C53 99 22 87 9 53Z',
      frog:'M13 54Q10 42 30 33Q49 2 68 32L90 49L84 65Q62 83 24 74Q13 71 13 54Z',
      ice:'M7 51Q25 32 54 42L91 49L89 55Q21 67 7 51Z',
      blenny:'M12 50Q15 26 35 33Q59 44 89 47L88 59Q31 76 12 60Z'
    }[id]||'M12 52Q19 18 53 30Q78 35 90 47L88 61Q29 93 12 52Z';
    const tail=id==='parrot'||id==='ice'?'M79 51L111 33Q96 52 113 72L82 58Z':
      'M79 52Q107 26 110 40Q116 55 108 69Q103 75 79 57Z';
    const spines=id==='lion'?many(9,i=>turn(i*13-46,path('M55 45L56 4L62 39',fin),55,54)):'';
    let ornament='';
    if(id==='puffer') ornament=many(15,i=>turn(i*19-56,path('M50 19L54 10L58 19',fin,ink,1),52,50));
    if(id==='angler'||id==='frog') ornament=line('M52 33Q38 -2 17 17',ink,2.5)+dot(17,18,6,'#ffdf76',6,ink);
    if(id==='goby'||id==='blenny') ornament=pairFin(id);
    if(id==='box') ornament=path('M29 27L18 13L20 39 M27 70L27 83L39 72',fin);
    const dorsal=squat||id==='lion'?'':path('M37 39Q44 15 76 30L81 47Z',fin)+
      many(6,i=>line('M'+(43+i*5)+' '+(30+i%2*2)+'l2 9','#93604b99'));
    let markings='';
    if (id==='butterfly') markings=path('M31 28Q34 52 49 80L36 78Q20 53 23 37Z','#584539','none')+
      dot(69,35,10,cream)+dot(69,35,8,'#59423b')+line('M55 26Q52 53 71 70',cream,4);
    else if (id==='lion'||id==='blenny') markings=many(5,i=>line('M'+(31+i*10)+' '+(id==='lion'?34:42)+'q-4 12 9 '+(id==='lion'?30:18),i%2?cream:'#784234',4));
    else if(id==='parrot') markings=many(15,i=>line('M'+(40+(i%5)*8)+' '+(37+Math.floor(i/5)*10)+'q5 8 9 0',i%2?'#34857f':'#f6c6a4',2))+path('M10 46L4 54L11 56Z',cream);
    else if(id==='ice') markings=line('M33 51Q55 53 86 52','#f6fdff',3)+many(7,i=>line('M'+(32+i*7)+' 48l3 7','#659399'));
    else markings=many(13,i=>dot(38+(i*13%41),squat?34+(i*19%28):44+(i*11%16),i%3+1,i%2?'#69483588':'#fff3c4cc'));
    const wing=id==='frog'?path('M40 63Q25 78 39 86L57 64',fin)+path('M66 62Q90 90 76 69',fin):
      id==='lion'?path('M42 50Q72 46 85 79L74 73L75 86L63 76L59 88Q42 76 42 50Z',fin)+many(5,i=>line('M45 54l'+(14+i*5)+' '+(30-4*i),'#ab573a')):
      path('M39 53Q69 49 57 65Q45 67 39 53Z',fin)+line('M43 55l11 6','#a6704f');
    const y=id==='goby'||id==='blenny'?36:id==='ice'?49:45;
    return spines+ornament+dorsal+path(tail,fin)+line('M91 51l15 -8M92 54l15 1M91 56l13 8','#92644588')+
      path(body)+markings+(id==='ice'?'':wing)+glint(32,squat?28:40)+eye(24,y,4.1)+
      line('M14 '+(y+9)+'q6 5 10 0',ink,1.5)+dot(29,y+7,4,'#ef9974aa',2);
  }
  function pairFin(id) {
    return id==='blenny'?line('M22 35q-10 -19 -3 -11l6 4 4 -9 2 15',ink,2):
      dot(26,32,7,fin,7,ink)+dot(36,32,6,fin,6,ink);
  }
  function shell(id) {
    if (id==='dollar') return turn(-15,dot(60,52,44,wash,36,ink)+dot(60,50,41,'none',31,'#fff2cc')+
      many(5,i=>turn(i*72,path('M60 51Q44 31 60 23Q74 32 60 51Z',cream,'#b48b5f')+line('M60 48V29','#c59b65')))+
      many(25,i=>dot(60+36*Math.cos(i/4),51+27*Math.sin(i/4),1.1,'#996842')));
    if(['scallop','surf','oyster','mussel'].includes(id)) {
      const d={
        scallop:'M49 77Q-3 48 21 39Q17 25 34 25Q39 11 49 18Q60 6 71 18Q86 14 89 27Q105 26 101 41Q119 50 70 78L77 87L42 87Z',
        surf:'M19 61C25 19 54 6 79 25Q108 45 98 65Q64 99 22 74Z',
        oyster:'M36 83Q7 73 25 57Q14 39 33 39Q29 14 47 19Q58 4 70 22Q95 10 92 34Q111 39 97 55Q104 74 79 70Q75 90 53 80Z',
        mussel:'M22 72C8 53 63 6 89 17C116 29 97 63 73 68Q27 87 22 72Z'
      }[id];
      const ribs=id==='scallop'?many(9,i=>line('M'+(52+2*i)+' 77L'+(24+i*9)+' '+(18+1.5*(4-i)**2),i%2?cream:'#b65e44',3)):
        id==='mussel'?many(5,i=>line('M25 69Q'+(63+12*i)+' '+(3+11*i)+' 92 '+(24+i*6),i===1?cream:'#4b5466',1.5)):
        many(5,i=>line('M'+(26+i*6)+' '+(61-i*7)+'q'+(32-i*6)+' '+(30-i*4)+' '+(65-i*12)+' 0',i%2?cream:'#94684f',2));
      return turn(id==='scallop'?-12:9,path(d)+ribs+(id==='oyster'?dot(61,51,23,cream,18,ink)+dot(63,54,10,'#ffcdbf',10,'#bc8c74')+glint(56,53):face(59,50)));
    }
    if(id==='cowrie'||id==='olive') return turn(id==='olive'?44:25,
      dot(60,50,id==='olive'?20:32,wash,42,ink)+
      many(14,i=>dot(60+(i%2?-1:1)*(id==='olive'?13:20),22+4*i,2+i%3,i%2?cream:'#8a5439'))+
      line('M55 12Q70 35 59 52Q51 71 64 88',cream,12)+
      line('M55 12Q70 35 59 52Q51 71 64 88',ink,3)+
      many(12,i=>line('M'+(54+Math.sin(i*.5)*4)+' '+(19+i*5)+'l10 2','#825238',1)));
    if(id==='cone') return turn(25,path('M32 24L59 9L86 23L68 89L54 90Z')+line('M33 24Q64 32 86 23')+
      many(6,i=>line('M'+(38+i*3)+' '+(32+i*10)+'q14 6 '+(43-6*i)+' 0',i%2?cream:'#905238',5))+
      many(12,i=>dot(42+i%4*8+Math.floor(i/4)*4,33+Math.floor(i/4)*18,2,ink)));
    const wh=id==='whelk', naut=id==='nautilus';
    return (naut?many(5,i=>line('M41 62q-22 '+(25-i*6)+' -35 '+(12-i*8),'#b36946',3)):'')+
      (wh?path('M22 77L34 44L97 8L89 33L93 40L77 61L50 80L13 92Z')+
        line('M54 34L79 58M73 24L91 38M82 17L91 27',cream,4):'')+
      dot(59,50,wh?29:39,wash,wh?28:38,ink)+
      (naut?many(13,i=>turn(i*27,path('M59 14l9 1 -10 24Z',cream,'none'))):'')+
      line('M34 64C8 30 65 -2 85 36C104 73 50 92 41 59C36 33 71 28 71 48Q70 66 55 54Q51 45 60 46',cream,wh?3:6)+
      line('M34 64C8 30 65 -2 85 36C104 73 50 92 41 59C36 33 71 28 71 48Q70 66 55 54Q51 45 60 46',ink,1.2)+
      (naut?dot(34,64,20,fin,15,ink)+face(31,60):'');
  }
  function crab(id) {
    const leg=(length)=>many(4,i=>line('M45 '+(54+i*4)+'Q'+(18+i*3)+' '+(45+i*4)+' '+(length+i*7)+' '+(69+i*7),ink,6)+
      line('M45 '+(54+i*4)+'Q'+(18+i*3)+' '+(45+i*4)+' '+(length+i*7)+' '+(69+i*7),'#e49d6c',3));
    const claw=path('M40 58L25 48Q-3 51 8 18L19 32L27 16Q46 34 29 42L44 50Z',fin)+glint(13,27);
    const small=group('translate(20 28) scale(.52)',claw);
    return pair(leg(id==='snow'?4:11))+
      (id==='snow'?pair(claw):id==='fiddler'?group('translate(-4 -15) scale(1.36)',claw)+group('translate(120) scale(-1 1)',small):pair(small))+
      (id==='snow'?path('M35 46L48 35L59 29L74 36L85 48L78 71L60 80L41 70Z'):dot(60,55,29,wash,21,ink))+
      pair(line('M46 45L44 32',ink,4)+eye(44,31,4.8)+dot(44,52,4,'#fdad87',2))+
      glint(48,43)+line('M53 51Q60 59 67 51',ink,2)+many(5,i=>dot(46+7*i,65+i%2*4,1.6,cream));
  }
  function longBody(id) {
    if(id==='pipe'||id==='needle') return turn(-17,path(id==='pipe'?'M4 47L23 47Q40 31 61 46L107 46L116 38L112 56L96 50L57 56L28 53L4 52Z':
      'M3 46L43 42Q55 35 98 48L115 38L109 59L98 53Q69 63 45 51Z')+
      line('M22 50Q68 49 95 51',cream,2)+eye(id==='pipe'?32:49,44,2.8)+many(6,i=>line('M'+(59+i*5)+' 46l-1 6','#725638')));
    if (id==='horse'||id==='dragon') return (id==='dragon'?many(8,i=>turn(i*35,path('M67 55Q103 43 97 23Q69 28 67 55Z',fin))):'')+
      path('M26 37L42 21L47 9L53 17L66 8L67 21L81 25L76 36L85 49L80 55L88 64L79 70Q83 89 59 92Q32 92 42 73Q52 64 59 77Q43 76 55 84Q71 85 63 72Q39 61 55 43Q45 45 40 37L25 46Z')+
      path('M72 43Q103 27 81 60Z',fin)+eye(50,28)+glint(54,25)+many(6,i=>line('M56 '+(46+i*4)+'l10 4',cream,2));
    return (id==='worm'?many(18,i=>line('M'+(25+i*4)+' '+(21+35*(.5-.5*Math.cos((i+1)*.19)))+'l-2 24','#ac7255',1.7)):
      path('M14 36Q60 12 85 50L115 43Q111 76 75 66Z',fin))+
      line('M20 41C47 1 53 96 102 54',ink,id==='worm'?16:23)+
      line('M20 41C47 1 53 96 102 54',id==='worm'?'#d48666':'#839a62',id==='worm'?13:20)+
      many(14,i=>dot(22+6*i,32+35*(.5-.5*Math.cos(i*.30)),2,i%2?cream:ink))+
      dot(22,41,16,wash,12,ink)+eye(18,39)+line('M9 46q7 4 11 0');
  }
  function soft(id) {
    if (id==='urchin'||id==='brittle') return (id==='urchin'?
      many(45,i=>turn(i*8,path('M55 34L60 '+(4+i%6*2)+'L63 31Z',i%2?fin:wash,ink,1))):
      many(5,i=>turn(72*i,line('M60 48Q35 37 61 25Q77 19 59 6',ink,9)+line('M60 48Q35 37 61 25Q77 19 59 6','#ed9f73',6)+line('M55 34l-4 5M59 23l3 5M64 13l5 -2',cream,2))))+
      dot(60,50,id==='urchin'?30:18,wash,id==='urchin'?30:17,ink)+face(60,50)+many(9,i=>dot(47+i*3,40-i%3*4,1.4));
    if (id==='ray'||id==='skate') return turn(-15,line('M60 64Q64 83 99 93',ink,3)+
      path(id==='ray'?'M6 24Q31 42 52 22Q60 9 70 24Q90 41 114 24Q89 86 56 73Q27 72 6 24Z':
        'M5 51L60 11L115 51L60 75Z')+pair(line('M18 42Q31 53 45 55',cream,2)+many(8,i=>dot(24+(i*7%22),38+i*3,i%2+1)))+face(60,41));
    if (id==='slug') return path('M15 73Q26 50 59 43Q85 12 99 50Q128 80 78 77Q36 89 15 73Z')+
      pair(line('M43 52l-9 -25',ink,5)+dot(34,24,6,fin,11,ink))+
      many(9,i=>dot(21+9*i,67-24*Math.sin(i*.35),4+(i%3),cream,7,'#a37797'))+face(63,58);
    if(id==='anemone') return dot(59,73,32,wash,15,ink)+many(12,i=>turn(i*13-75,
      line('M60 65Q45 46 60 '+(14+i%4*6),ink,8)+line('M60 65Q45 46 60 '+(14+i%4*6),'#e9938c',5)+dot(60,14+i%4*6,5,fin,5,ink),60,65))+face(60,67);
    const cap={jelly:'M17 52C13 2 104 -6 103 52Q92 69 81 53Q71 70 60 54Q45 70 35 52Q27 65 17 52Z',
      squid:'M35 62L30 37L17 40L60 6L103 40L90 37L85 62Q60 79 35 62Z',
      octo:'M28 62C5 -6 115 -5 92 62Q64 79 28 62Z'}[id];
    return many(8,i=>{
      const d='M'+(36+i*7)+' 49q'+(i*5-17)+' 9 '+(i*3-9)+' 22t'+(i*3-12)+' '+(i%3*6+3);
      return line(d,ink,id==='jelly'?4:9)+line(d,id==='jelly'?'#f6b8bb':'#e78870',id==='jelly'?2:6);
    })+path(cap)+glint(37,32)+face(60,44,14)+many(5,i=>dot(62+4*i,24+i*2,i%2+1));
  }
  function swimmer(id) {
    const lobster=id==='lobster';
    return pair(line('M52 43Q20 8 5 22',ink,1.4)+many(4,i=>line('M47 '+(49+i*6)+'l-16 3 -4 10',ink,3)))+
      path('M51 66L33 86L59 94L87 85L69 65Z',fin)+
      many(6,i=>dot(60,75-8*i,13+i*1.5,i%2?wash:fin,10,ink))+
      pair(path(lobster?'M40 55L22 42Q0 31 16 7L24 24L32 9Q48 29 31 41L45 48Z':
        'M44 50Q18 76 25 31L33 15L37 36L30 39Z',fin))+
      dot(60,35,19,wash,18,ink)+pair(line('M50 31L46 17',ink,3)+eye(46,17,5))+line('M55 38q5 6 10 0',ink,2);
  }
  function draw(id) {
    if ('dollar scallop moon cowrie nautilus olive oyster cone surf whelk mussel'.split(' ').includes(id)) return shell(id);
    if (['fiddler','snow','sandcrab'].includes(id)) return crab(id);
    if (['pipe','horse','moray','worm','needle','dragon'].includes(id)) return longBody(id);
    if (['urchin','octo','ray','jelly','squid','slug','skate','brittle','anemone'].includes(id)) return soft(id);
    if (['mantis','lobster'].includes(id)) return swimmer(id);
    if(id==='prawn') return turn(-18,line('M20 50Q91 8 108 28 M22 52Q64 13 74 10')+
      many(7,i=>line('M'+(32+6*i)+' 55l-9 14 -12 3',ink,1.6))+
      path('M83 58Q103 51 115 69L102 68L108 77L88 70Z',fin)+
      many(6,i=>dot(88-8*i,60-2*i,9,i%2?fin:wash,9+i*1.2,ink))+
      path('M4 38L24 43Q43 24 53 47L48 64Q22 60 18 50Z')+eye(23,45)+glint(30,42));
    if(id==='sole') return turn(-23,path('M13 55Q39 8 90 46L110 38L108 66L90 60Q42 91 13 55Z',fin)+
      dot(51,51,37,wash,17,ink)+many(13,i=>dot(39+i*3,41+i*5%19,1+i%3,i%2?ink:cream))+eye(23,47)+eye(32,42)+line('M16 55q4 4 9 0'));
    return fish(id);
  }
  function src(id) {
    if(!pigments[id]) return 'art/'+id+'.webp';
    if(!cache.has(id)) {
      const pigment='#'+pigments[id];
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" stroke-linejoin="round" stroke-linecap="round">'+
        '<defs><radialGradient id="wash" cx=".35" cy=".3" r=".86"><stop stop-color="#fff2cf"/><stop offset=".55" stop-color="'+pigment+'"/><stop offset="1" stop-color="#99604d"/></radialGradient>'+
        '<linearGradient id="fin" x2=".3" y2="1"><stop stop-color="'+pigment+'"/><stop offset="1" stop-color="#ffe9bd"/></linearGradient><filter id="grain" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/><feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer><feBlend in2="SourceGraphic" mode="overlay"/></filter></defs>'+
        '<g filter="url(#grain)">'+draw(id)+'</g></svg>';
      cache.set(id,'data:image/svg+xml,'+encodeURIComponent(svg));
    }
    return cache.get(id);
  }
  return {src};
})();
