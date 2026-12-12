// Ink drawings share a centre at the paper shade, so the same motif
// can be stamped on the score and the hanging lantern.
const Ink = (() => {
  const outline = '#624c3c';
  const path = (d, fill='none', stroke=outline, width=1.6, extra='') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const oval = (x,y,rx,ry,c,s='none',w=1.5) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const group = (attr, art) => `<g transform="${attr}">${art}</g>`;
  const svg = (view, art, cls='') => `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="${view}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg>`;
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const star = 'M0 -12 Q1 -2 8 0 Q1 1 0 12 Q-1 2 -8 0 Q-1 -1 0 -12Z';
  const symbols = [
    'M-6 -7C-11 -17 -3 -23 0 -19Q8 -24 7 -6C17 -16 22 -7 19 -4Q23 3 9 4C22 13 14 19 10 17Q4 22 0 8C-5 22 -11 20 -12 17Q-22 16 -9 4C-25 4 -22 -5 -19 -6Q-19 -14 -6 -7Z',
    'M9 -20C-18 -20 -20 15 7 14Q15 13 20 8C15 26 -12 24 -18 7C-24 -10 -8 -27 9 -20Z',
    'M-13 13Q-23 -16 17 -20C13 -9 26 16 -8 17Q5 0 7 -7Q-4 5 -13 13Z',
    'M-3 -19Q0 -26 3 -19L8 -8L20 -6Q25 -5 21 -1L12 7L14 18Q15 23 10 20L0 15L-11 21Q-15 22 -14 18L-12 7L-22 -2Q-25 -6 -20 -6L-8 -8Z',
    'M0 19Q-27 0 -18 -12Q-10 -21 0 -10Q11 -21 19 -11Q26 1 0 19Z',
    'M-1 -22Q4 -15 14 -3C30 24 -19 31 -17 7Q-17 -2 -1 -22Z'
  ];
  const colors = [
    ['#ed9370','#f9c1a0','#c9503d'],['#f5c269','#ffe3a2','#c88029'],
    ['#82baaa','#c6dfc1','#458578'],['#8fabc8','#d1dfee','#586d9f'],
    ['#e89ca8','#ffdad2','#b75479'],['#b29aba','#e5cfe0','#805585']
  ];
  const shapes = [
    'M-22 -45C-80 -37 -77 34 -23 44Q0 49 23 44C78 33 78 -35 22 -45Z',
    'M-20 -49Q-50 -45 -47 -6L-46 23Q-44 47 -19 49L20 49Q45 46 46 23L47 -11Q48 -47 20 -49Z',
    'M-19 -45C-38 -33 -64 -17 -59 4Q-54 28 -19 45L19 45Q64 17 59 -6C56 -21 35 -35 19 -45Z',
    'M-20 -44L-55 -24L-55 23L-20 44H20L54 24L55 -24L20 -44Z',
    'M-20 -46C-63 -39 -61 -8 -54 15Q-48 37 -20 46H20C59 33 74 -35 20 -46Z',
    'M-19 -47C-21 -30 -69 3 -47 30Q-37 43 -20 46H20Q68 34 40 -12Q22 -36 19 -47Z'
  ];
  const heights=[44,49,45,44,46,46];
  function badge(i, stamp=false){
    return path(symbols[i],stamp?colors[i][0]:'#fff7d8',stamp?outline:colors[i][2],stamp?2.3:1.4)
      + [oval(0,0,4,4,'#f0ad4d','#bc6740',1),group('translate(8 -5) scale(.46)',path(star,'#fffbee','#b67830',2)),
        path('M-18 20L-6 7','none','#fff6ce',3),'','','<path d="M-10 6Q-10 12 -4 13" fill="none" stroke="#b29aba" stroke-width="3"/>'][i];
  }
  function lamp(i) {
    const [base,light,deep]=colors[i], h=heights[i], id='shade'+i;
    const body=shapes[i], w=[66,47,58,55,55,48][i];
    const clip=`<clipPath id="${id}"><path d="${body}"/></clipPath>`;
    const gradient=`<radialGradient id="wash${i}" cx=".42" cy=".38" r=".64">
      <stop stop-color="${light}"/><stop offset=".7" stop-color="${base}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
      <radialGradient id="lit${i}"><stop stop-color="#fffedf"/><stop offset=".61" stop-color="#ffed86"/><stop offset="1" stop-color="#ffbb3c"/></radialGradient>`;
    const ribs=repeat(11,k=>{
      const y=(k-5)*8, bow= y*.32+2;
      return path(`M-70 ${y} Q0 ${y+bow} 70 ${y-.7}`,'none',deep,1.05)+
      path(`M-70 ${y-1.3} Q0 ${y+bow-1.5} 70 ${y-1.8}`,'none','#fffae3',.9);
    });
    const cap = group('translate(0 '+h+')',
      path('M-21 -2Q0 1 21 -2L20 4Q1 8 -20 4Z','#916349')+path('M-18 1 Q-5 3 12 1','#0000','#f5c389',1.4));
    return svg('-78 -78 156 173',clip+gradient+
      path(`M-17 ${6-h}Q-13 ${-h-18} 0 ${-h-15}Q12 ${-h-18} 17 ${-h}`,'none',outline,2)+
      oval(0,-h-15,3.2,3.2,'#d49c59',outline)+
      group('translate(0 '+h+')',path('M0 5V21')+
        path('M-3 19Q-6 28 -7 38Q0 41 7 39L3 19Z',deep)+
        path('M-1 22L-3 38M2 25L3 39','none',light,1.3)+
        oval(0,14,5,5,'#f4bc59',outline)+path('M-4 20H4','none',outline,2.7))+
      path(body,'url(#wash'+i+')')+
      `<g clip-path="url(#${id})">
        <g opacity=".43">${ribs}</g>
        <g opacity=".5">${[-1,1].map(sign=>group('scale('+sign+' 1)',path(`M14 -50 Q${1.33*w} 0 14 50`,'none',deep,1.35)+path(`M16 -50 Q${1.35*w} 0 16 50`,'none',light,1))).join('')}</g>
        ${path('M-60 -22 Q-42 -48 2 -47 Q-30 -40 -41 -17Z','#fff8cd','none',0,'opacity=".4"')}
        <path class="fire" d="${body}" fill="url(#lit${i})" />
      </g>`+path(body,'none',outline,2.1)+
      path(body,'none',outline,.8,'opacity=".5" transform="translate(1 -1.6)"')+
      cap+group('scale(1 -1)',cap)+
      oval(0,0,27,27,'#fff8d44a',deep,1.1)+oval(0,-.3,24.8,24.4,'none','#fffdde',.85)+
      badge(i)+
      `<g class="rays">${repeat(10,k=>group('rotate('+(k*36+18)+')',path('M0 -61L0 -72','none','#e99f32',3)))}</g>`,'shade');
  }
  const bug = svg('-50 -45 100 90',
    path('M10 -9Q8 -29 4 -28 M19 -9Q28 -28 34 -23','none',outline,2)+
    oval(3,-28,2.4,2.4,outline)+oval(34,-23,2.4,2.4,outline)+
    path('M2 -6C-25 -47 -42 -20 -5 -4C-50 -22 -44 7 -8 3Z','#fffeeb',outline,2)+
    path('M-28 -22Q-19 -14 -10 -11M-32 -5L-14 -2','none','#b8aba1',1.3)+
    oval(-16,12,17,15,'#ffe575',outline,2)+oval(-20,14,10,10,'#fffec1')+
    path('M-21 0Q-2 2 -5 22Q10 20 13 6L-2 -7Q-17 -8 -21 0Z','#655440',outline,2)+
    path('M-14 -3Q1 2 -1 17','none','#fed875',4)+
    oval(15,1,17,15,'#77624d',outline,2)+
    oval(19,3,13.4,11.8,'#ffe1a1',outline)+oval(14,1,2.1,3,outline)+oval(26,1,2,3,outline)+
    oval(10,6,3,2,'#f29972')+oval(29,6,2.5,2,'#f29972')+path('M18 6Q20 10 23 6')+
    path('M7 14l3 7M-1 18l4 6','none',outline,2.5)+group('translate(-37 23) scale(.68)',path(star,'#fffbd0','#df9d41',2)));
  const hand=svg('-29 -29 66 75',path('M-3 32 Q-18 18 -18 9Q-17 3 -12 7L-5 14L-5 -13C-5 -20 4 -20 4 -13L4 0Q10 -4 13 2Q19 0 21 5Q30 3 28 16L25 31Q11 37 -3 32Z','#fff9e9',outline,2.6)+
    path('M4 0V7M13 2V9M21 5V11M-15 1L-20 -6M-10 -19L-14 -25M7 -19L14 -24','none',outline,2.3)+path('M-4 29Q8 25 27 29L26 39L-4 40Z','#8db2a0',outline,2));

  function kitten() {
    const white='#fff5d9', fur='#e69652', gray='#70635b', cheek='#ef9a7c';
    const head='M-48 -4Q-51 -25 -46 -51Q-42 -61 -18 -39Q-3 -44 15 -39Q38 -61 42 -53Q48 -40 47 -12C64 34 16 39 -8 37Q-61 34 -48 -4Z';
    const eye=oval(0,0,4.6,6.6,'#473629')+oval(-1,-2.3,1.65,2,'#fffaf2');
    const cat=path('M-28 49Q-53 57 -62 32C-72 3 -91 20 -82 43Q-69 77 -28 67Z',fur,outline,2)+
      path('M-81 39L-64 31 M-73 52L-60 43','none','#b7663b',5)+
      path('M-29 23Q-44 46 -30 70H34Q43 48 26 24Z',white,outline,2)+
      path('M-20 39Q-48 35 -54 47Q-43 45 -49 53Q-31 56 -20 39Z','#c64735')+
      path('M-38 30Q-2 42 37 27Q38 43 21 42L10 52L-6 43Q-41 44 -38 30Z','#df6145')+
      oval(9,49,5,5,'#ffc656',outline)+path('M6 50l6 -1M9 50l1 4')+
      `<g class="head">${path(head,white,outline,2)}
       <clipPath id="ear"><path d="${head}"/></clipPath>
       <g clip-path="url(#ear)">${path('M-54 -60L-7 -53 Q3 -23 -17 -15Q-43 -4 -51 11Z',fur,'none')+
        path('M24 -52Q13 -4 55 -6L58 -57Z',gray,'none')+
        path('M-30 -42L-24 -32M-19 -43L-17 -37','none','#c0723c',3)}</g>
       ${path(head,'none',outline,1.9)+path('M-42 -24L-41 -46Q-37 -46 -27 -34M25 -34L37 -46Q41 -37 40 -24','#f7ab8b')+
        oval(-30,9,8,4.5,cheek)+oval(30,9,8,4.4,cheek)+
        path('M-32 7L-34 10M-28 8L-30 11M29 7L27 10M33 7L31 11','none','#c47861',1)+
        path('M-61 2L-42 6M-58 17L-40 12M42 6L60 2M41 12L58 16','none',outline,1.6)}
       <g class="eyes">${group('translate(-20 -1)',eye)+group('translate(19 -1)',eye)}</g>
       <g class="merry">${path('M-28 0Q-21 -12 -14 -1 M13 0Q20 -12 27 -1','none',outline,3.3)+path('M-7 12Q0 29 7 12Z',cheek,outline,1.8)}</g>
       ${path('M-3 6Q0 5 3 6L0 9Z','#92594a')+path('M0 9Q-5 17 -10 10M0 9Q5 16 10 10','none',outline,2)}
       <g class="oops">${path('M-31 -4L-15 -1L-30 3 M30 -5L15 -1L30 3','none',outline,3)+path('M48 -37Q68 -17 50 -18Q39 -20 48 -37Z','#abcdcb')}</g>
      </g>`;
    const boat=oval(0,91,108,5,'#57898745')+path('M-139 95Q-56 103 76 98M83 98L107 96M-81 106Q-33 110 27 106M40 106L62 105M-158 89L-120 90M92 89Q135 92 162 87','none','#78a6a1',1.4)+
      path('M-104 48Q-10 66 104 46Q81 86 60 91Q1 95 -65 90Q-94 76 -104 48Z','#cf8756',outline,2.2)+
      path('M-86 72Q-33 85 81 72M-60 82L-33 84M38 69L75 65M57 82L72 79M-79 66Q-49 74 -10 71','none','#915437',1.4)+
      path('M-106 45Q-2 66 106 43L103 53Q-1 73 -103 54Z','#efb978',outline,2.1)+
      path('M-91 49Q-20 63 45 54','none','#ffe1a8',2)+
      repeat(3,k=>oval(-62+62*k,68+(k===1?3:0),2.1,2.1,'#785038'))+
      path('M-30 55C-31 44 -12 43 -12 56C-12 69 -29 67 -30 55Z',white,outline,1.9)+
      path('M-25 62V58M-19 63V58')+
      `<g class="paw">${path('M24 63Q14 39 29 38Q41 39 39 57Q35 64 24 63Z',white,outline,1.9)+oval(30,52,4.5,3.6,cheek)+repeat(3,k=>oval(24+5*k,46-(k%2)*2,1.6,1.8,cheek))}</g>`;
    return svg('-168 -92 336 208',cat+boat+
      `<g class="merry">${[-1,1].map(n=>group('scale('+n+' 1) translate(68 -31)',path(star,'#ffcf57')+group('translate(18 -14) scale(.6)',path(star,'#f6a84d')))).join('')}</g>`);
  }
  // Botanical margins, the waterline and the sag of the cord follow the viewport.
  function spray(n,sag) {
    return repeat(n,j=>{
      const x=j*30+12, y=sag(x), length=38+36*(1+Math.sin(9*j));
      return group('translate('+x+' '+y+') rotate('+(12-j%3*9)+')',
        path('M0 0 Q-8 5 5 '+length,'none','#888b62',1.3)+
        repeat(4,k=>group('translate(0 '+(k+.4)*length*.20+') scale('+(k%2?1:-1)+' 1) rotate('+(k*7)+')',
          path('M0 0Q-22 12 -23 39Q-4 25 0 0Z', ['#bec796','#a2b790','#d5cc87'][(j+k)%3],'#7d8965',1.05)+path('M-2 4L-15 26','none','#828963',.85))));
    });
  }
  function lotus(c) {
    return path('M-6 32Q4 15 0 -1','none','#628169',2)+
      path('M0 4Q-14 -4 -3 -27Q13 -15 0 4Z',c,'#ae7262')+
      [-1,1].map(n=>group('scale('+n+' 1)',path('M1 5Q-15 7 -17 -19Q0 -15 1 5Z',c,'#ac7166')+
        path('M0 5Q-15 13 -26 -6Q-9 -7 0 5Z','#ffe5c9','#ad715e')+path('M-13 -13L-5 -2','none','#d7806a',1))).join('');
  }
  function pond(w,h,y,chapter){
    const s=Math.min(1.6,w/680,h/385), bank=['#abc5a5','#cbcd98','#8bb9b3','#d5aa8f','#9baac1'][chapter];
    const hill= (color,offset)=>path(`M-5 ${y+1}V${y-70*s} Q${w*.1} ${y-120*s} ${w*.3} ${y-47*s}T${w*.61} ${y-45*s} T${w+10} ${y-113*s}V${y+2}Z`,color,'#8c967e',1,'transform="translate(0 '+offset+')"');
    const side=group('scale('+s+')',repeat(5,i=>group('translate('+(i*46)+' '+[85,36,66,91,46][i]+') scale('+(1-i*.095)+')',
      (i===1||i===4?group('translate(0 -34)',lotus(i===1?'#f8ae94':'#f5c7a5')):'')+
      path('M-52 0Q-51 -15 -4 -14L2 -5L11 -14Q58 -12 52 1C47 14 -45 19 -52 0Z',i%2?'#90b39a':'#aec291','#748c69')+
      path('M-34 3L-4 -1L22 8M-4 -1L40 -4M-53 17Q-13 22 21 17','none','#76977d',1.2))));
    return svg(`0 0 ${w} ${h}`,`<defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#aed4c7" stop-opacity=".55"/><stop offset="1" stop-color="#d7e3c9" stop-opacity=".13"/></linearGradient></defs>
      <g opacity=".34">${hill(bank,0)}</g><g opacity=".38">${hill('#91aea1',s*37)}</g>
      <rect y="${y}" width="${w}" height="${h-y}" fill="url(#water)"/>`+
      repeat(Math.ceil(w/26),i=>group('translate('+(w*(i*.618%1))+' '+(y+((i*1.37)%1)*(h-y))+')',path('M-12 0q21 2 51 -1','none',i%3?'#fffbed':'#8fb7ae',1.4,'opacity=".75"')))+
      `<g opacity=".86">${group('translate(0 '+(y+12*s)+')',side)+group('translate('+w+' '+(y+20*s)+') scale(-1.15 1.15)',side)}</g>`);
  }
  return {svg, lamp, badge, bug, hand, kitten, pond, spray, path, group, star, heights, colors};
})();
