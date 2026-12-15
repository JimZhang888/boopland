/* Eight illustrated specimens, in the same 3:2 cells as lake-fish.webp. */
(() => {
  const designs=[
    // body, tail, dorsal, pectoral, pigment, light, fins, pattern
    ['M43 78Q81 59 122 58Q196 54 227 82Q208 105 153 99Q93 94 43 91Z','M50 78Q20 48 9 67Q1 92 16 105Q31 112 52 91','M91 65Q113 34 146 60','M162 83Q125 113 145 87','#84654c','#efcd87','#be8656',
      '<path d="M48 84Q140 72 210 82M205 91q17 18 28 10m-25-12q18 11 27 4" fill="none"/><path d="M60 72l8 7m16-12 7 8m21-11 7 8m16-10 8 10m12-11 7 10m10-7 6 8" stroke-width="6" opacity=".6"/>'],
    ['M49 77Q136 19 222 74Q198 118 98 98L49 88Z','M58 75L9 45Q25 78 10 114Q27 112 57 89','M92 58Q119 24 133 27L153 49','M161 80Q122 123 133 87','#375d5e','#f2b377','#bb694c',
      '<path d="M73 81Q113 71 172 77" stroke="#e09970" stroke-width="5" opacity=".72"/>'],
    ['M51 86Q117 24 190 67L228 81Q191 118 96 99L51 95Z','M61 83Q33 65 22 29Q16 70 39 89Q17 104 8 133Q21 123 61 95','M71 74Q81 36 99 15L112 26L128 17L142 29L157 23L166 37L184 41L181 64','M162 82Q104 140 128 89','#407791','#fce4a7','#6694b6',
      '<path d="M79 76L93 89M96 68L110 83M118 64L129 79M142 64L153 78" stroke="#40647c" stroke-width="6"/>'],
    ['M28 95Q70 56 139 47Q195 40 220 76Q197 100 137 102L28 102Z','M70 89Q33 98 9 72Q6 95 50 103','M74 78Q91 13 126 11Q157 15 185 65','M182 79Q178 140 123 144Q88 119 69 90','#57617c','#acbed2','#8382ae',
      '<path d="M72 87Q125 61 183 67M75 94Q122 107 153 99" fill="none" stroke="#fff2af" stroke-dasharray="3 9" stroke-width="4"/>'],
    ['M53 77Q135-4 213 71L224 87Q157 151 53 92Z','M57 74L9 48L22 84L13 118L60 92','M72 65L86 34L94 41L104 25L114 32L122 19L139 29L159 28L172 56','M166 76Q108 120 122 85','#965852','#ffc6ac','#dc846e',
      '<path d="M86 69l9 21m12-32 10 21m12-26 9 19m18-18 4 12" stroke="#bb6655" stroke-width="5"/>'],
    ['M60 74Q64 17 146 18Q214 15 217 76L227 82L217 89Q193 150 136 143Q78 142 60 94Z','M67 72Q8 35 12 68L15 104Q25 124 66 93','M70 55Q43 26 78 20L97 42','M149 85Q99 124 111 74Z','#717b45','#ffda71','#d5a844',
      '<path d="M86 49l2-5m20-6 5-5m17 4 3-5m22 7 4-5m10 23 4-4M96 61l6 1m17-8 3 2m17 5 3-1" stroke-width="6"/>'],
    ['M42 111Q97 46 163 51Q222 52 230 77Q210 93 178 88Q98 75 48 116Z','M60 101Q44 135 12 113Q46 119 29 93Q7 42 38 26Q18 55 49 80Z','M59 93Q104 27 165 31L201 58Q103 52 74 94','M157 72Q134 114 95 127Q131 92 121 77','#936694','#edd2cf','#d18c99',
      '<path d="M36 36Q32 16 80 12Q52 15 46 35M119 89Q86 138 39 137M128 87Q96 132 70 145" stroke="#c77887" stroke-width="3" fill="none"/>'],
    ['M49 74Q92 39 149 42Q202 40 218 87L202 102Q137 147 49 92Z','M60 68Q21 39 8 45L17 80L9 120Q37 110 61 92','M73 66L81 31L118 40L135 25L153 52','M158 85Q136 144 94 90Z','#374970','#9385b7','#e39a66',
      '<path d="M153 46Q182-9 216 31" fill="none" stroke-width="3"/><circle cx="216" cy="34" r="11" fill="#ffe38d"/><circle cx="214" cy="30" r="4" fill="#fffbd2" stroke="none"/><path d="M74 91Q115 120 174 103" stroke="#ffeabd" stroke-dasharray="2 10" stroke-width="5" fill="none"/>']
  ];
  function paint([body,tail,fin,wing,dark,light,accent,mark],i) {
    const eye=[[204,77],[194,70],[191,75],[197,67],[191,69],[189,64],[204,70],[183,72]][i];
    const scales=Array.from({length:105},(_,n)=>{
      const x=45+n%15*10+(Math.floor(n/15)%2)*5,y=49+Math.floor(n/15)*10;
      return i===1||i===3?'<circle cx="'+x+'" cy="'+y+'" r="'+(1+n%3*.65)+'" fill="'+(n%2?light:'#ffedbc')+'"/>':
        '<path d="M'+x+' '+y+'q-6 4 0 9" stroke="'+(n%3?dark:'#fff2c9')+'" fill="none"/>';
    }).join('');
    const rays=Array.from({length:14},(_,k)=>'<path d="M61 83L6 '+(38+k*6)+'M146 73L'+(55+k*11)+' 9M159 76L'+(58+k*7)+' 144"/>').join('');
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 240 160">
      <defs>
        <linearGradient id="wash" x2=".09" y2="1"><stop stop-color="${dark}"/><stop offset=".49" stop-color="${light}"/><stop offset=".85" stop-color="#ffefce"/><stop offset="1" stop-color="${accent}"/></linearGradient>
        <linearGradient id="fin" x2=".94" y2=".5"><stop stop-color="${accent}"/><stop offset=".5" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
        <clipPath id="sc"><path d="${body}"/></clipPath>
        <clipPath id="fan"><path d="${fin}"/><path d="${tail}"/></clipPath>
        <clipPath id="wing"><path d="${wing}"/></clipPath>
      </defs>
      <g stroke="#694d40" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="url(#fin)">
        <path d="${tail}"/><path d="${fin}"/>
        <g clip-path="url(#fan)" stroke-width="1.3" opacity=".45">${rays}</g>
        <path d="${body}" fill="url(#wash)"/>
        <g clip-path="url(#sc)">
          <g opacity=".47" stroke-width=".8">${scales}</g>
          <path d="M55 83Q119 40 174 68" stroke="#fff4d2" stroke-width="4" opacity=".32" fill="none"/>
          <path d="M185 51Q151 77 183 109M178 52Q148 78 176 108" stroke-width="1.7" fill="none" opacity=".69"/>
          <path d="${body}" transform="translate(2 -3)" stroke-width=".9" fill="none" opacity=".67"/>
        </g>
        <path d="${wing}"/><g clip-path="url(#wing)" stroke-width="1" opacity=".56">${rays}</g>${mark}
        <g transform="translate(${eye.join(' ')})">
          <circle r="9" fill="#ffdc94"/><circle cx="1" r="6" fill="#422e24"/><circle cx="3" cy="-3" r="2.5" fill="#fff" stroke="none"/>
          <path d="M-9 -10q5-5 13-3" fill="none" stroke-width="1.2"/>
        </g>
      </g></svg>`);
  }
  const images=designs.map((d,i)=>{const img=new Image();img.src=paint(d,i);return img;});
  window.Specimens={
    images,
    thumb(i){
      if(i>=8)return '<img alt="" class="specimen" src="'+images[i-8].src+'">';
      return '<svg class="specimen" viewBox="0 0 240 160" aria-hidden="true"><svg viewBox="'+(i%4)*240+' '+Math.floor(i/4)*160+' 240 160" aria-hidden="true"><image href="./lake-fish.webp" width="960" height="320"/></svg></svg>';
    }
  };
})();
