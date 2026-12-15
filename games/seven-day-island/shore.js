/* The beach is the board. Its tent, fire, cargo and planks follow the current plan. */
(() => {
  const svg = document.querySelector('#shore');
  const repeat = (count, draw) => Array.from({length:count},(_,i)=>draw(i)).join('');
  svg.innerHTML = `
  <defs>
    <linearGradient id="fur" x2=".28" y2="1"><stop stop-color="#edba80"/><stop offset=".6" stop-color="#c98b54"/><stop offset="1" stop-color="#a76b43"/></linearGradient>
    <linearGradient id="leaf" x2=".2" y2="1"><stop stop-color="#ced984"/><stop offset="1" stop-color="#76925e"/></linearGradient>
    <radialGradient id="surf"><stop stop-color="#86c5bd"/><stop offset=".76" stop-color="#addcd2"/><stop offset="1" stop-color="#d7e8da" stop-opacity="0"/></radialGradient>
    <linearGradient id="sand" x2="0" y2="1"><stop stop-color="#fff0c7"/><stop offset="1" stop-color="#ebc78a"/></linearGradient>
    <g id="frond">
      <path fill="url(#leaf)" d="M0 0Q36-42 78 1L65-3l-7-8 2 8-11-3-7-9 1 9-12-1-5-6 1 7Q9-5 0 0Z"/>
      <path d="M0 0Q36-28 73-1M15-8l6-6m10 2 4-5m1 6 3 4m11-4 2-3" fill="none" stroke-width="1" opacity=".57"/>
    </g>
    <g id="palm">
      <path d="M-9 1Q10-54-17-105L-9-106Q19-50 7 1" fill="url(#fur)"/>
      <path stroke-width="1" d="M-9-91l8-3m-2 13 7-3m-3 17 7-2M3-51l7-2M2-34l9 1M-2-15l11 3M-4-11l8 2"/>
      <g transform="translate(-12 -102)" stroke="#65764b" stroke-width="1.35">
        ${[[-1,-41],[1,-31],[-1,-9],[1,6],[-1,26],[1,40],[1,74]].map(([x,a],i)=>`<use href="#frond" transform="scale(${x} 1) rotate(${a}) scale(${i>5?.64:.92})"/>`).join('')}
      </g>
      <g fill="#be803f">${[-23,-6,-15].map((x,i)=>`<circle cx="${x}" cy="${i===2?-89:-97}" r="8"/><path d="M${x-4} ${i===2?-90:-98}q0-3 4-4" fill="none" stroke="#f7cc83"/>`).join('')}</g>
    </g>
    <g id="stone"><path d="M-22 1Q-19-11-9-14L2-19Q11-20 17-7L23 1Q0 5-22 1Z" fill="#bcb4a2"/><path d="M-20-2l14-4 8-12M-4-5l8 7m4-8 3 5m1-6 3 5" stroke-width="1" fill="none"/></g>
    <g id="log"><path fill="url(#fur)" d="M0-7L86-8Q94-7 94 0T86 7H0Z"/><ellipse rx="7" ry="7" fill="#f8d697"/><path stroke-width="1" fill="none" d="M2 3q-5 2-5-3t6 0q0 3-3 1m10-4 32-1m-12 6h12m12-1 29-2m-5 5h5"/></g>
  </defs>
  <ellipse cx="275" cy="187" rx="276" ry="68" fill="url(#surf)" stroke="none"/>
  <path d="M39 176q13 3 20 0m-6 17q29-3 64 1m-26 12 44-1m308-25 41-2m-3 5 27-1m-324 36q26-3 51 1t62-2m194-17-21 1" fill="none" stroke="#73a99c" stroke-width="1.2"/>
  <path d="M76 171Q130 107 259 121T464 172Q484 180 448 185C373 194 335 215 227 201Q198 201 137 187T76 171Z" fill="url(#sand)" stroke="#be9862"/>
  <path d="M63 172Q79 181 116 186T194 202T300 211M405 197q25-7 45-7t26-13" stroke="white" stroke-width="4" fill="none"/>
  ${repeat(75,i=>`<path d="M${111+(i*89)%301} ${157+(i*97)%28}l${1+i%4} -1" stroke="#af7e55" stroke-width="1" opacity=".6"/>`)}
  <g class="grove"><use href="#palm" transform="translate(93 153) scale(.71)"/></g>
  <use href="#palm" transform="translate(151 149) scale(-.94 .94)"/>
  <g class="reef"><use href="#stone" transform="translate(79 164) scale(1.6)"/><use href="#stone" transform="translate(62 174)"/><use href="#i-food" x="87" y="186" width="38" height="38"/></g>
  <use href="#stone" transform="translate(115 162) scale(.88)"/>
  <use href="#stone" transform="translate(88 173) scale(.51)"/>
  <g transform="translate(161 118)">
    <ellipse cy="55" rx="58" ry="8" fill="#926844" opacity=".22" stroke="none"/>
    <use class="tent" href="#i-camp" x="-65" y="-60" width="130" height="130"/>
    <g class="bare"><path d="M-44 52l10-23m-8 4 15 19m53-6 8-22m-9 5 15 21" stroke-width="4" fill="none"/><path d="M-35 35Q0 48 32 32" fill="none" stroke-width="2" stroke-dasharray="3 2"/></g>
  </g>
  <g transform="translate(424 119)">
    <use href="#i-signal" x="-36" y="-34" width="72" height="72" class="fire"/>
    <g class="smoke" fill="#b2b7aa" stroke="#92988a" stroke-width="1.2" opacity=".74"><path d="M-5-24q-22-9-9-20-18-15 2-18-6-9 5-11 3-19 19-10 19-7 19 8 13 15-10 14 7 12-10 14 8 13-16 23Z"/></g>
    ${repeat(3,i=>`<circle class="coal" cx="${i*19-19}" cy="44" r="6.5" fill="#fff5dc"/>`)}
  </g>
  <g id="otter" transform="translate(262 114)" stroke-width="2.25" stroke="#614936">
    <ellipse cy="67" rx="61" ry="8" fill="#915f3d" opacity=".24" stroke="none"/>
    <path fill="url(#fur)" d="M-20 31Q-41 61-81 49Q-99 46-86 56Q-47 76-17 62Z"/>
    <path fill="url(#fur)" d="M-32 14Q-53 69-6 69Q55 72 26 13Z"/>
    <ellipse cy="45" rx="23" ry="20" fill="#ffe0ae" stroke="none"/>
    <path fill="url(#fur)" d="M-31 52q-25 12-7 17l19-2q6-5-5-12m47 0q-16 12-4 14h16q15-2-4-15"/>
    <path d="M-40 68l4-5m3 5 3-5m56 5-1-5m9 5-2-5" fill="none" stroke-width="1.3"/>
    <g class="head">
      <circle cx="-38" cy="-35" r="13" fill="url(#fur)"/><circle cx="35" cy="-35" r="12" fill="url(#fur)"/>
      <circle cx="-37" cy="-35" r="7" fill="#a05f4d"/><circle cx="34" cy="-35" r="6" fill="#a05f4d"/>
      <path fill="url(#fur)" d="M-46-18Q-37-56 2-51T46-18Q61 23 9 26Q-53 31-46-18Z"/>
      <path d="M-41-12Q-45 4-27 10Q-16-15 5-9Q28-15 32 8Q46 4 46-12Q54 21 8 25Q-48 27-41-12" fill="#ffe1b3" stroke="none"/>
      <g class="eyes" fill="#40352e" stroke="none">${[-17,25].map(x=>`<ellipse cx="${x}" cy="-13" rx="4" ry="5.1"/><circle cx="${x-1}" cy="-15" r="1.45" fill="white"/>`).join('')}</g>
      <path d="M-27-24l8-2m40 1 7 2M-25 1l-26-7m24 11-26 2m85-5 23-6M35 6l19 3" stroke-width="1.4" fill="none"/>
      <path d="M-2-6Q4-9 12-6Q10 1 6 0T-2-6" fill="#463630"/>
      <path class="smile" d="M6 1q-3 10-12 5M6 1q2 10 12 5" fill="none"/>
      <path class="sad" d="M-2 10Q6 4 15 10" fill="none"/>
      <path d="M-32-7l9 2m52 1 7-2" stroke="#e89c7e" stroke-width="6" opacity=".72"/>
      <g class="skipper"><path fill="#fffcdf" d="M-37-46Q-58-74-22-75Q15-78 20-60L10-49Z"/><path fill="#5d8685" d="M-38-48Q-20-61 14-59Q28-48 31-42Q14-49-32-38Z"/><path d="M-18-69l2 9m-7-4q6 7 11-2" fill="none" stroke-width="1.5"/></g>
      <g class="scout"><path fill="#bbcd88" d="M-35-41Q-28-83-1-73Q16-68 22-52Q49-46 31-41L-27-37Z"/><path fill="#869956" d="M-26-47l45-9 6 6-48 10Z"/></g>
      <g class="wright"><path fill="#dc8059" d="M-38-39Q-45-67-15-72Q13-76 29-46Z"/><path fill="#eda663" d="M-38-49L24-57L32-45L-35-36Z"/><path stroke-width="1.3" d="M-26-48l2 8m10-9 2 7m11-9 2 8m10-9 2 7"/></g>
    </g>
    <path d="M-35 14Q2 32 32 15L21 28L-7 38L-20 31L-46 38L-38 26Z" fill="#c96648"/>
    <path d="M-25 22Q-5 33 22 23" stroke="#f9cd88" stroke-width="2" stroke-dasharray="3 5" fill="none"/>
    <g class="arms"><path fill="url(#fur)" d="M-34 28Q-48 47-13 52Q7 47-13 40L-24 34M31 26Q59 48 24 50Q11 47 26 34"/><circle cx="5" cy="44" r="17" fill="#fff6df"/><use id="cargo" x="-10" y="29" width="30" height="30" stroke-width="1.3"/></g>
  </g>
  <g transform="translate(376 176)">
    <g class="rescue" stroke="#65503e" stroke-width="2">
      <ellipse cy="42" rx="75" ry="7" fill="#639e9e" opacity=".4" stroke="none"/>
      <path d="M-40 14l10-35 42-3 6 15h24l3 23Z" fill="#fff4ce"/>
      <path d="M-38-18l5-7 47-3 5 5Z" fill="#a74935"/>
      <path d="M-10-27v-20l23 4-23 7" fill="#ce5e43"/>
      <path d="M-26-14l10-1-1 12-11 1ZM-9-15l12-1 2 12-14 1Z" fill="#8dbecc"/>
      <path fill="#6b969b" d="M-73 2Q-16 11 64 4L55 35Q14 44-49 36Z"/>
      <path fill="#d37149" d="M-59 23Q-18 30 59 24L55 35Q14 44-49 36Z"/>
      <circle cx="26" cy="12" r="12" fill="#fbecc9"/><circle cx="26" cy="12" r="6" fill="#709196"/>
      <path stroke="#c95b37" stroke-width="6" d="M26 1v5m0 12v5M15 12h5m12 0h5"/>
      <path d="M-79 37q12-4 25 0t34 0m28 4q25 5 38-2t33-1" stroke="#fffdf0" stroke-width="4"/>
    </g>
  </g>
  <g class="raft" transform="translate(319 202) rotate(-12)">
    <g class="boat"><ellipse cx="64" cy="34" rx="77" ry="10" fill="#629a95" stroke="none" opacity=".23"/>
    ${repeat(6,i=>`<use class="plank" href="#log" transform="translate(${i*8} ${i*8-13})"/>`)}
    <path class="rope" d="M13-19l52 54m-47-55 52 54M70-19l52 54m-48-54 52 53" fill="none" stroke="#907140" stroke-width="3"/>
    <g class="sail"><path d="M60 7v-80" stroke-width="4"/><path fill="#fff9da" d="M65-69Q111-36 112-18L65-9Q76-38 65-69Z"/><path d="M68-59Q98-36 103-23L71-17" stroke="#cc674f" stroke-dasharray="3 3" fill="none"/></g></g>
  </g>
  <g class="rain" stroke="#698fa4" opacity=".66">${repeat(42,i=>`<path d="M${25+i*67%490} ${16+i*61%165}l-4 10"/>`)}</g>
  <g class="wind" fill="none" stroke="#86a5a0"><path d="M348 52q66 1 66-12t-13-3M360 59h64q14 1 9 11M21 79h62q15 0 6-9"/></g>
  <g class="hot" stroke="#d09e58"><circle cx="369" cy="51" r="24" fill="#f5ce74"/><circle cx="369" cy="51" r="32" fill="none" stroke-width="4" stroke-dasharray="2 11"/></g>
  `;
  window.paintShore = (state,future,job) => {
    const win = state.result==='escaped' || state.result==='rescued';
    const count = state.result ? state.stock.raft : future.stock.raft;
    svg.setAttribute('class',[state.land,state.role,state.chart[state.day-1].weather,
      (state.result ? state.camp : future.camp) ? 'built' : 'empty',
      state.result==='rescued'||(!state.result && future.lit) ? 'burning' : '',
      state.result==='escaped'?'sailing':state.result==='rescued'?'saved':'',!win && (state.result || future.result==='depleted')?'worried':'',
      count >= 16 ? 'tied':''].join(' '));
    svg.querySelector('#cargo').setAttribute('href','#i-'+(win?'sail':job||'dice'));
    svg.querySelectorAll('.plank').forEach((log,i)=>log.style.opacity=count>i*4? (state.stock.raft>i*4?'1':'.73'):'.17');
    svg.querySelectorAll('.coal').forEach((mark,i)=>mark.setAttribute('fill',i<state.fires?'#d9582c':!state.result&&i<future.fires?'#ffb843':'#fff9de'));
  };
})();
