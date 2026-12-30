/* Ink, wash and a handful of brass rivets. All figures are built in local
   coordinates so the paw, scarf, glove and shield can move separately. */
const Ink = (() => {
  const ink='#624835',dark='#493428',milk='#fff5d9',hair='#9c6e43',pale='#ffe6bd',red='#bc5237',gold='#e6ae55',pine='#387368';
  const g=(body,tr='',cls='')=>'<g transform="'+tr+'" class="'+cls+'">'+body+'</g>';
  const paint=c=>c[0]==='@'?'url(#shi-'+c.slice(1)+')':c;
  const p=(d,c='none',s=ink,w=2)=>'<path d="'+d+'" fill="'+paint(c)+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const l=(d,s=hair,w=1.25)=>p(d,'none',s,w);
  const flat=(d,c)=>p(d,c,'none',0);
  const o=(x,y,a,b,c,s=ink,w=1.8)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+paint(c)+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const dot=(x,y,a,c=ink)=>o(x,y,a,a,c,'none');
  const bolt=(x,y,r=4)=>dot(x+1,y+1,r+.7,'#74452566')+o(x,y,r,r,'@gold',ink,1.3)+l('M'+(x-r*.42)+' '+(y+r*.45)+'l'+r*.8+' -'+r*.9,ink,1.2);
  const svg=(body,v='0 0 64 64',cls='')=>'<svg class="'+cls+'" viewBox="'+v+'" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  function defs(){
    let gradients={fur:['#ffda88','#efa554','#d47a39'],wood:['#ffdf9f','#ebbc7d','#c88655'],coat:['#a5cbb0','#70a899','#487e75'],iron:['#c4d9d7','#90afbb','#627d8e'],cream:['#fff9e5','#ffedce','#e9be91'],red:['#ffad76','#ea7650','#ba4c38'],gold:['#ffeda6','#f4bd57','#c88536'],black:['#a58160','#765844','#584035'],violet:['#cdbfd3','#a898b4','#726585']};
    return '<svg id="paints" width="0" height="0" aria-hidden="true"><defs>'+Object.entries(gradients).map(([k,c])=>'<linearGradient id="shi-'+k+'" x2="0.28" y2="1"><stop stop-color="'+c[0]+'"/><stop offset=".56" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient>').join('')+
      '<radialGradient id="shi-shadow"><stop stop-color="#7f512d" stop-opacity=".25"/><stop offset="1" stop-color="#986e43" stop-opacity="0"/></radialGradient></defs></svg>';
  }
  function shield(){
    return p('M32 4Q21 13 7 13C8 39 14 50 32 60C51 50 56 34 57 13Q42 13 32 4Z','@iron',ink,2.8)+
      p('M32 10Q22 17 13 18C15 38 20 46 32 53C46 44 50 33 51 18Q41 17 32 10Z','@coat',pine,1.6)+
      flat('M32 12Q24 18 15 19Q16 39 32 51Z','#e1f1cf62')+
      p('M32 20L36 28L44 31L36 34L32 43L28 34L20 31L28 28Z','@gold',ink,1.6)+dot(11,16,1.5,milk)+dot(53,16,1.5,milk);
  }
  function needle(){
    return p('M22 36Q13 36 14 47L9 54L19 52L27 43Z','@red',ink,2.2)+
      p('M20 39L44 17L60 6L49 23L26 45Z','@iron',ink,2.3)+l('M25 40L52 14',milk,2.3)+
      p('M19 39L24 35L31 42L27 46Z','@gold',ink,2.1)+l('M18 47Q7 40 5 46Q2 53 9 58',red,2.6);
  }
  function hammer(){
    return p('M34 24L43 31L22 57Q18 62 14 59L10 55Q8 52 12 48Z','@wood',ink,2.6)+
      l('M16 52L34 31',hair,1.6)+p('M10 49L15 45L23 53L19 59Q11 58 10 49Z','@red',ink,1.8)+
      g(p('M10 18Q10 14 14 14H53Q57 14 57 18V35H11Z','@iron',ink,2.6)+
      p('M8 13H17L18 37H8Q4 27 8 13ZM50 13H58Q61 28 58 37H50Z','@gold',ink,2.3)+
      l('M20 18H47',milk,2.2)+bolt(33,25,5),'rotate(38 33 24)');
  }
  function star(x=32,y=32,r=24,c='@gold'){
    return g(p('M0 -27Q4 -6 20 -5L25 -3Q6 2 1 25Q-3 5 -24 1Q-3 -3 0 -27Z',c,ink,2.4),'translate('+x+' '+y+') scale('+r/24+')');
  }
  function cat(){
    const tail=p('M85 162C63 187 21 178 21 147C21 119 53 119 48 139Q45 147 51 151Q60 158 77 143Z','@fur')+
      flat('M27 132C35 122 52 125 48 139Q46 145 49 148Q39 136 23 141Z','#fff1ce')+
      flat('M22 151Q32 144 45 147Q34 152 29 164M42 173Q41 159 53 154L59 155Q51 164 55 176M70 152L76 168L70 172Z','#c86d34')+
      l('M25 146l8 -2m-6 14 3 -3m8 13 4 2m17 2 4 -2','#ac693e',1);
    const scarf=p('M105 114C70 62 55 103 12 79Q14 89 24 96L13 101C46 119 66 91 91 126Z','@red')+
      p('M93 110C63 87 52 118 32 112L42 120L37 128C62 131 68 107 93 126Z','#d65d3d')+
      l('M25 89Q44 98 65 93M28 97l6 2m4 1 5 0m4 -1 6 -1m-8 25 6 -1m6 -3 3 -2','#ffd495',1.4);
    const feet=p('M94 152Q84 166 67 183Q62 191 74 196L87 192L110 177L139 180L151 196L170 193L163 165L132 151Z','@black')+
      p('M67 179Q57 189 58 197Q62 203 80 202Q92 201 91 195L87 192L81 186Z M149 190L169 184Q184 185 185 196Q183 200 172 200L152 199Z','@cream')+
      p('M65 177L76 171L92 184L86 191Z M145 181L167 174L171 185L150 191Z','@iron')+
      l('M73 176l12 10m-4 -10 -6 5m75 2 16 -5m-6 2 -6 6',milk,1.6)+l('M79 200q0 -5 4 -5m89 4q-1 -6 3 -7m3 6q0 -4 2 -5');
    const robe=p('M107 106Q90 114 87 135L68 164Q79 179 114 177L125 166L124 177Q148 179 161 166L149 137Q161 122 138 112Z','@coat')+
      p('M106 115L136 145L144 116L151 119L141 150L131 153L98 119Z','@cream',ink,1.45)+
      p('M87 141Q120 149 151 141L154 151Q119 162 82 151Z','@black')+
      l('M84 147Q111 154 147 147','#efb55b',2.6)+bolt(131,150,5)+
      l('M75 162Q95 173 112 171L117 162M133 170Q143 170 153 164','#daeed0',2)+
      l('M79 162l4 1m5 2 5 1m4 0 4 1M134 163l13 -4M110 158l-4 6',pine,1.2);
    const head=p('M83 65Q70 34 84 18Q93 12 119 33Q134 29 149 34Q179 10 183 25Q187 46 178 58Q189 70 186 83L192 88L186 90Q186 111 153 117Q119 123 96 108L82 107L86 101L73 98L79 92Q71 76 83 65Z','@fur')+
      p('M88 54Q79 43 85 25Q93 23 108 37Z M158 37Q172 25 177 26Q179 34 174 50Z','#f6ac85','#a76842',1.4)+
      l('M88 46l2 -6 7 -1 -1 -7M167 38l6 -4 -1 7',pale,2)+
      flat('M83 95Q90 80 111 87Q121 92 138 89Q152 81 163 83Q177 77 185 86L187 88L183 92Q181 111 151 116Q115 120 90 102L84 103L90 98Z','@cream')+
      flat('M117 35Q128 37 131 53Q122 49 117 35M133 33Q143 34 144 50L139 46Z M150 36L158 35Q162 42 158 50Z M80 70L101 72L78 77M78 81L99 80L81 87','#ca703a')+
      l('M107 49q5 -6 12 -8m-16 13 6 -6m-13 13 5 -4m65 -13 5 6M86 88l5 -2','#fbe3a7',1.7)+
      o(112,90,10,5,'#e99670b0','none')+o(178,85,6,4,'#eb996da1','none')+
      l('M109 89l-2 3m6 -3 -2 3m-8 -2 -2 2m75 -7 -1 2','#c57351',1)+
      p('M115 67Q123 67 133 74M166 68L176 61','none',dark,3.6)+
      o(129,79,4.2,6.4,dark,'none')+o(172,73,3.4,5.4,dark,'none')+dot(130,77,1.4,milk)+dot(173,71,1.2,milk)+
      p('M150 84Q154 81 160 83L156 87Q153 87 150 84Z',dark,dark,1)+l('M156 87Q155 96 145 92M155 90Q161 95 164 89',dark,1.65)+
      l('M111 94Q98 91 72 98M109 98Q94 99 81 108M180 91l17 -2m-18 5 16 4','#896143',1.4);
    const arm=p('M141 121Q163 119 178 110L190 133Q179 147 154 149Z','@coat')+
      p('M171 112L183 105L197 128L185 138Z','@cream')+
      p('M182 111Q178 101 192 103Q209 95 211 110Q214 125 192 125Z','@cream')+l('M208 106q-6 -1 -8 2m10 4 -7 2');
    const buckler=g(o(99,140,32,32,'@wood')+o(99,140,27,27,'@coat')+
      l('M78 127q15 -21 37 -7M76 134l-1 8M121 143q-2 13 -14 17',milk,1.55)+
      l('M80 139l11 -14m-13 21 7 -8m24 12 8 -10M102 161l5 -5',pine,1)+
      star(99,140,18)+dot(99,140,4,pale)+[0,90,180,270].map(a=>g(bolt(99,111,2.7),'rotate('+a+' 99 140)')).join(''),'','buckler');
    return g(tail,'','tail')+feet+g(scarf,'','scarf')+robe+
      p('M92 110Q92 98 110 104L153 107Q167 115 150 123Q119 132 96 121Z','@red')+
      l('M98 115Q112 126 138 120','#ffce93',1.7)+g(arm,'','arm')+g(head,'','cathead')+buckler;
  }

  function glove(){
    return p('M20 30H40L44 47H20Z','@cream')+
      p('M13 32C2 17 11 5 26 5C43 3 48 14 45 23Q57 19 55 32C54 41 42 44 36 42L18 41Z','@red',ink,2.3)+
      p('M15 39L39 40L40 52Q24 55 13 51Z','@cream',ink,2.2)+
      l('M16 17Q19 10 31 11M34 12l2 1','#ffe4b6',2.8)+l('M45 23Q34 23 35 32M19 45h14',hair,1.7);
  }
  function puppet(kind){
    const iron=kind==='ox',bird=kind==='owl',tiger=kind==='tiger',royal=kind==='king',fox=kind==='fox';
    const hue=iron?'@iron':bird?'@violet':royal?'@red':fox?'@coat':tiger?'@gold':'@red';
    const ear=kind==='hare'?p('M108 64Q94 41 101 17Q105 5 117 11Q132 19 130 58ZM137 58Q147 6 174 13Q192 21 159 68Z','@wood')+
      p('M113 53Q104 21 112 20Q120 22 121 51Z M146 56Q162 21 169 23Q175 26 154 58Z','#dc8057',hair,1.4)+
      l('M107 31l1 7m55 7 9 -14','#ffe5a7',1.5):
      royal?p('M77 65C53 46 77 23 94 36C89 13 129 6 139 26C154 6 194 21 184 46Q218 41 214 68L202 76Q229 96 204 111Q207 132 173 128L133 116L94 129Q62 124 72 100C48 95 54 67 77 65Z','@red')+
      p('M84 60Q69 46 80 40Q94 35 103 51ZM154 47Q177 19 188 45Q191 61 176 65Z','@wood')+
      l('M68 81l10 -6M70 92l6 -4M100 29l7 4M196 60l-7 6m17 24 -8 4m-10 20 -3 5','#ffcf8f',2.1):
      iron?p('M105 70Q57 55 74 18Q84 46 116 44ZM163 53Q192 53 207 16Q218 72 171 75Z','@cream')+
      l('M84 57L95 40M94 62l10 -18m80 28 -9 -19m19 14 -9 -21',hair,1.4):
      tiger?o(96,54,21,20,'@wood')+o(98,56,13,13,'@black')+o(169,54,23,22,'@wood')+o(169,52,14,14,'@black'):
      p('M89 73L80 22Q96 23 122 49L143 51Q165 23 187 22L174 78Z','@wood')+
      p('M90 35L110 50L94 58ZM153 51L177 33L168 62Z','@red',hair,1.4);
    const trim=royal?p('M97 51L86 21L110 32L125 7L145 32L170 20L161 53Q128 48 97 51Z','@gold')+
      p('M96 49Q131 44 161 49L162 60Q125 55 97 61Z','@red')+
      star(126,43,14,'@cream')+bolt(105,54)+bolt(151,53):
      iron?p('M82 80Q74 43 125 35Q179 27 188 82L159 71L125 76L92 73Z',hue)+
      p('M114 37Q125 31 135 34L142 72L124 76Z','@gold')+
      p('M79 77Q119 68 184 70L187 81Q131 77 80 86Z',hue)+
      [88,104,144,163,180].map(x=>bolt(x,x<116?79:75,3)).join('')+
      l('M93 58Q100 46 112 45',milk,2):
      bird?o(103,89,18,20,'@cream')+o(144,88,22,21,'@cream')+
      p('M114 100L125 112L132 99L123 94Z','@gold'):
      tiger?p('M113 49L112 62L121 73L128 49M92 58L104 63L99 53M142 48L134 68L155 51M169 83L156 91L176 89M167 97L155 95L168 103','#88513a',ink,1):
      fox?p('M83 72L123 96L170 60Q150 71 140 65L121 80L100 67Z','@red',ink,1.2):
      p('M86 75Q123 53 184 74L186 83Q126 70 83 86Z',hue)+
      p('M183 75L202 63L197 78L211 88L180 84Z','@red')+l('M94 76Q124 64 163 73','#ffda96',1.7);
    const eyes=o(104,93,4.2,6,dark,'none')+o(137,92,4.7,6.5,dark,'none')+
      dot(103,91,1.3,milk)+dot(136,90,1.3,milk)+l('M95 84l13 4m23 -1 15 -6',dark,3.4);
    const muzzle=bird?'':iron?o(119,110,24,14,'@cream')+o(110,109,3,4,ink,'none')+o(126,110,3,4,ink,'none'):
      p('M98 108Q101 99 117 101Q140 96 144 111Q139 122 117 123Q100 122 98 108Z','@cream',hair,1.4)+
      p('M111 103Q117 100 123 103L117 109Z','@black',ink,1.2)+l('M117 109Q117 116 110 113M117 109Q121 116 126 112',ink,1.8);
    const head=ear+p('M87 66Q97 45 125 43Q172 40 184 68Q196 101 173 116Q157 131 106 123Q66 116 87 66Z','@wood')+
      l('M93 66Q106 46 140 51M147 53l7 1M165 99l-4 5m11 -8 -6 10M150 111l4 -3M84 89l1 -3','#ffe8b9',1.7)+
      l('M94 69Q107 56 118 56M135 60q17 -2 28 4m-10 3 9 2m0 43 5 -4m-71 -1 3 5m-9 -17 2 -4','#b37f4b',1)+
      trim+eyes+muzzle+bolt(172,91,6)+l('M155 99l-3 5m8 -4 -3 5m-65 -4 -2 4','#be5b43',2);
    const stand=p('M112 159L113 190L169 194L165 158Z','@black')+
      p('M116 161Q98 160 97 169L91 187L114 192L129 169M158 162L181 162L190 188L164 192L153 178Z','@wood')+
      p('M99 181Q75 178 73 194L75 200L114 201L118 183ZM156 184Q179 177 196 189L198 198L156 201Z',hue)+
      l('M77 194l34 1m51 -1h30','#ffdf9a',2.3)+bolt(107,174)+bolt(171,174);
    const body=p('M104 120Q127 110 163 117L182 166Q146 185 95 162Z',hue)+
      p('M93 152Q136 166 179 156L181 168Q125 182 94 164Z','@black')+
      p('M103 124L148 129L151 157L104 154Z','@wood')+
      o(127,142,16,15,'@cream')+o(127,142,10,10,'@red')+dot(127,142,5,milk)+bolt(146,165)+bolt(109,161);
    const rear=g(p('M111 124L73 110L62 131L104 144Z','@wood')+g(glove(),'translate(14 127) rotate(-66) scale(1.04)'),'','rear');
    const arm=g(o(178,134,18,18,'@wood')+p('M180 127L147 118L137 145L177 146Z','@wood')+bolt(177,135,7)+l('M161 127l9 3M165 143h9')+
      g(glove(),'translate(104 157) rotate(-66) scale(1.12)'),'','glove');
    const key=g(p('M169 143L195 132L198 141L174 152Z','@gold')+p('M201 138C170 113 211 100 207 126C229 104 240 146 206 145Z','@gold')+
      o(198,122,5,6,milk,ink,1.5)+o(217,132,6,5,milk,ink,1.5),'','key');
    return stand+key+rear+body+g(head,'','head')+arm;
  }
  const mark=(c)=>g(o(31,31,24,24,'@cream',ink,2.3)+o(31,31,16,16,c,ink,2)+dot(31,31,7,milk),'');
  const emblems={
    pin:needle(),maul:hammer(),mend:shield(),block:shield()+g(star(),'translate(26 0) scale(.61)'),
    hit:mark('@red')+g(needle(),'translate(1 15) scale(.77)'),
    gain:shield()+p('M38 36H46V28H53V36H61V43H53V52H46V43H38Z',milk,ink,2.4),
    bare:shield()+l('M33 9L26 28H38L29 48',ink,5)+l('M33 9L26 28H38L29 48',milk,2),
    deflect:g(glove(),'translate(-4 1) scale(.86)')+l('M50 10Q71 42 26 52L37 39M26 52L42 59',ink,4),
    any:mark('@red'),focus:star()+star(51,48,10)+star(11,13,8),
    twins:g(shield(),'translate(16 1) scale(.8)')+g(shield(),'translate(0 12) scale(.8)'),
    first:p('M13 55L15 7L51 15L45 26L54 36L15 30Z','@red',ink,2.7)+star(31,21,9)+l('M13 4V57',ink,4),
    last:p('M13 55L15 7L51 15L45 26L54 36L15 30Z','@coat',ink,2.7)+p('M21 16L29 24L40 15','none',milk,4)+l('M13 4V57',ink,4),
    odd:g(glove(),'rotate(-20 32 30)')+star(49,13,11),
    even:g(glove(),'translate(0 11) scale(.82)')+g(glove(),'translate(22 0) scale(.8)'),
    fan:p('M31 56L6 20Q26 -3 59 19L35 56Z','@red',ink,2.5)+l('M32 53L20 14M33 53L32 11M34 53L47 15M16 34Q33 23 48 34',milk,2.1)+bolt(33,53,4),
    kick:p('M8 12L29 6L34 29Q55 19 59 36Q56 48 21 57L15 46L18 40Z','@iron',ink,2.6)+
      p('M9 16L29 10L33 25L15 31Z','@red')+l('M20 48Q44 42 55 33M14 19L28 21M18 26L27 15',milk,2.6),
    shell:shield()+star(50,16,11),forge:hammer()+star(14,13,10),
    heart:p('M32 55C5 37 1 24 9 14Q20 3 32 18Q43 2 55 14C66 29 47 46 32 55Z','@red',ink,2.8)+l('M13 23Q14 14 22 15',milk,3),
    punch:glove(),goal:mark('@red'),star:star(),book:p('M5 13Q21 9 32 18Q45 8 59 13V51Q43 47 32 55Q18 47 5 51Z','@cream',ink,2.6)+l('M32 18V55M12 22l14 3M12 29l14 3M40 25l11 -3M40 32l10 -2',hair,2.3),
    medal:p('M15 35L11 59L21 54L29 61L32 40L44 61L47 52L56 54L46 33Z','@red')+o(31,26,22,22,'@gold',ink,2.7)+star(31,26,15,'@cream')
  };
  const lines={undo:'M11 30L28 13M11 30L28 46M12 30H36Q54 30 53 51',back:'M52 31H11M30 12L10 31L30 50',next:'M10 32H53M35 14L54 32L35 50',close:'M14 14L50 50M50 14L14 50',up:'M13 41L32 21L51 41',down:'M13 22L32 42L51 22',check:'M10 33L25 48L54 16',restart:'M13 28A21 21 0 1 1 16 47M12 10L12 29L31 29',plus:'M11 32H53M32 12V52',play:'M19 12L50 32L19 51Z',pause:'M21 14V50M43 14V50',step:'M12 13L39 32L12 51ZM50 13V51',hint:'M25 44C24 35 14 36 14 22A18 18 0 0 1 50 22C50 35 40 35 39 44ZM25 51H39M29 58H35M32 42V28',list:'M10 15h44M10 32h44M10 49h44'};
  const icon=(c,cls='')=>svg(emblems[c]||l(lines[c],'currentColor',5),'0 0 64 64','icon '+cls);
  const figure=(kind)=>svg(o(126,200,100,15,'@shadow','none')+g(kind==='cat'?cat():puppet(kind),'','actor'),'0 0 240 220','figure');
  return {defs,figure,icon};
})();
