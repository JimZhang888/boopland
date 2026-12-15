(() => {
  'use strict';
  const turns={right:0,down:90,left:180,up:270};
  const paints={
    red:['#d7644d','M54 26C87 26 89 77 54 78C19 78 19 26 54 26Z','●'],
    blue:['#537eaf','M31 28L78 29 77 76 29 75Z','■'],
    yellow:['#e4b442','M54 22L84 76 23 76Z','▲'],
    green:['#508960','M54 20L84 52 53 83 23 51Z','◆']
  };
  const mark=id=>paints[id]?.[2]||['→','↓','←','↑'][turns[id]/90];
  const tile=(id,answer=false)=>`<svg class="tile" viewBox="0 0 108 108" aria-hidden="true">${paints[id]?`
    <path d="M10 21Q14 12 25 12L91 15Q100 16 99 30L96 87Q95 99 78 98L20 96Q7 94 8 77Z" fill="#cf9356" stroke="#845631" stroke-width="2"/>
    <path d="M11 19Q14 8 27 9L90 12Q99 13 99 27L96 82Q95 92 80 91L19 89Q8 88 9 76Z" fill="${paints[id][0]}" stroke="#835637" stroke-width="2"/>
    <path d="M17 43L57 16 19 56 76 18 18 72 93 24 29 80 91 43 47 82 90 55 64 84 88 72" fill="none" stroke="#fff1bd" stroke-width="6" opacity=".21"/>
    <path d="M14 39L15 23Q15 15 26 15L58 16M66 16L78 17M87 61L88 76Q88 85 80 85H73" stroke="#fff1bd" stroke-width="2" fill="none"/>
    <path d="${paints[id][1]}" fill="#fff7dd" stroke="#644931" stroke-width="3"/>
    <path d="M15 79l6-8m-2 12 7-9m53-44 7-9m-3 12 7-9M28 93l26 1m14 0h11" stroke="#613e28" opacity=".54"/>
    <path d="M14 20L94 23L92 85L14 83Z" fill="url(#paperFiber)" stroke="none"/>
    `:`<image href="./${answer?'coral':'sage'}.webp" x="3" y="20" width="102" height="68" transform="rotate(${turns[id]} 54 54)"/>`}</svg>`;

  // The little referee is drawn in layers so the eyes, paws and signs react separately.
  const defs=`<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <pattern id="paperFiber" width="112" height="112" patternUnits="userSpaceOnUse"><image href="../../assets/game-grain.svg" height="112" width="112" opacity=".95"/></pattern>
    <radialGradient id="fur" cx=".42" cy=".22" r=".87"><stop stop-color="#ffe5ac"/><stop offset=".5" stop-color="#eab177"/><stop offset="1" stop-color="#c67d4e"/></radialGradient>
    <linearGradient id="scarf" x2=".35" y2="1"><stop stop-color="#a8b895"/><stop offset="1" stop-color="#64836d"/></linearGradient>
    <radialGradient id="cheek"><stop stop-color="#ec8d74"/><stop offset="1" stop-color="#f8aa87" stop-opacity="0"/></radialGradient>
    <path id="outline" d="M79 91Q73 74 84 52Q73 19 96 19Q111 18 118 33Q131 28 142 29L137 23L150 27Q157 19 167 20L163 29Q176 29 185 34Q201 10 217 24Q231 36 217 56Q225 73 221 91L228 88L225 98L232 99Q226 138 153 139Q91 139 70 103L78 101L72 93Z"/>
    <g id="paw"><path d="M-14 1C-17-19 10-21 14-4Q18 12 9 11Q5 17-1 13Q-8 15-10 9Q-16 8-14 1" fill="#ffe6b6"/><path d="M-10 9L-9 4M-1 13V6M9 11L8 5M-8-7Q-6-11 1-10" stroke-width="1.2"/></g>
  </defs></svg>`;
  document.body.insertAdjacentHTML('beforeend',defs);
  function friend(face='idle',sign=true) {
    const happy=face==='joy', sad=face==='oops';
    const eyes=happy?'M109 83Q116 69 123 82M177 82Q184 68 191 83':
      sad?'M111 75L122 80L112 85M188 75L177 80L187 85':
      `M111 78a5 7 0 1 0 10 0a5 7 0 1 0-10 0M179 78a5 7 0 1 0 10 0a5 7 0 1 0-10 0`;
    return `<svg class="friend ${face}" aria-hidden="true" viewBox="0 0 300 ${sign?258:168}" stroke="#704934" stroke-width="2.15" fill="none">
      <ellipse fill="#986033" stroke="none" opacity=".12" cx="151" cy="${sign?242:153}" rx="112" ry="9"/>
      <g class="tail">
        <path fill="url(#fur)" d="M181 136C200 120 235 139 241 101Q245 83 231 84C215 84 227 51 255 63Q285 72 277 114L282 110Q277 162 202 159Z"/>
        <path stroke="#93593b" stroke-width="9" d="M244 73C276 70 285 145 215 148"/>
        <path stroke="#ffe3ab" stroke-width="6" d="M236 77C262 64 282 129 223 141"/>
        <path d="M255 67l6 4m9 32 1-9m-17 32-7 7" stroke-width="1"/>
      </g>
      <path fill="#d59661" d="M90 150Q88 112 150 112Q210 115 212 151Q135 159 90 150"/>
      <path fill="url(#scarf)" d="M108 135Q56 165 33 131L52 129L43 109Q62 125 105 120M93 122Q140 143 209 118Q226 145 158 148Q96 148 93 122"/>
      <path stroke="#fff2ca" stroke-width="1.4" stroke-dasharray="3 4" d="M47 132Q66 146 93 132M109 139Q164 154 206 134"/>
      <g class="head">
        <use href="#outline" fill="url(#fur)"/>
        <path fill="#f3ac90" d="M89 46C76 19 105 19 110 36Q95 40 89 46M192 36C205 13 226 34 214 49Q205 39 192 36" stroke-width="1.4"/>
        <path fill="#fff0c9" stroke="none" d="M77 98Q83 69 116 68Q135 69 138 85Q150 94 162 85Q168 68 183 68Q214 66 227 99Q215 137 151 137Q91 137 77 98"/>
        <path fill="#945634" stroke="none" opacity=".82" d="M124 33Q129 42 130 57Q117 48 114 36M143 30Q145 55 151 60Q157 49 158 30M177 33Q170 47 171 56Q182 48 186 36"/>
        <path d="M104 47l6-5m-15 15 5-6m9 1 4-4m72 0 4 5m5 0 4 6m-47-22 2 9m-34-6 6 9m54-9-5 8M97 111l5 5m3-3 6 5m86-7-7 6m-3-1-4 4" opacity=".6" stroke-width="1.1"/>
        <g fill="url(#cheek)" stroke="none"><ellipse cx="103" cy="96" rx="21" ry="13"/><ellipse cx="198" cy="96" rx="21" ry="13"/></g>
        <path stroke-width="1.3" d="M91 94L65 87M89 100L60 101M91 106L68 114M210 95L234 87M212 100L239 101M211 106L234 114"/>
        <path stroke-width="1.7" d="${sad?'M106 65L119 61M181 61L193 65':'M108 64Q113 60 119 63M182 63Q187 60 192 64'}"/>
        <g class="eyes"><path d="${eyes}" fill="${happy||sad?'none':'#473326'}" stroke-width="3.6"/>
          ${happy||sad?'':'<path d="M115 75h.1m67.9 0h.1" stroke="#fff9e3" stroke-width="4"/>'}
        </g>
        <path fill="#513727" d="M144 87Q150 84 156 87Q155 92 150 93Q145 91 144 87Z"/>
        <path d="${sad?'M143 106q7-6 14 0':happy?'M139 99Q149 106 161 98Q152 125 139 99Z':'M137 98Q144 106 150 97Q156 105 163 98M150 93V97'}" fill="${happy?'#bd6654':'none'}"/>
        <use href="#outline" fill="url(#paperFiber)" stroke="none"/>
        <path d="M83 51Q76 28 88 23M76 110Q81 121 105 132M218 53Q232 35 215 22M212 124L221 116" stroke-width=".85" opacity=".7"/>
      </g>
      ${sign?`<g class="signs">
        <image href="./sage.webp" x="66" y="125" width="148" height="78" transform="rotate(178 140 164)"/>
        <image href="./coral.webp" x="92" y="174" width="148" height="78" transform="rotate(-3 166 213)"/>
      </g>`:''}
      <use href="#paw" transform="translate(100 146) rotate(12)"/><use href="#paw" transform="translate(200 146) rotate(-12)"/>
      <g stroke="${sad?'#65879a':'#c5833f'}" stroke-width="3">
        ${sad?'<path d="M231 25Q248 43 236 45Q228 44 231 25" fill="#adcfda"/>':'<path d="M65 61l-13-8m8 20-18-2m188-18 10-10m-1 13 9-4"/>'}
        ${happy?'<path fill="#f1c860" d="M48 12l4 12 13 4-13 4-5 14-4-14-12-4 12-4Z M247 11l3 7 9 3-9 3-3 9-3-9-9-3 9-3Z"/>':''}
      </g>
    </svg>`;
  }
  window.ReverseArt={tile,friend,mark};
})();
