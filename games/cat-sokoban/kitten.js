(() => {
  'use strict';
  // Local coordinates are one 64-unit square. The back, front and profile
  // have different silhouettes, limb order and points of contact with a crate.
  const colors = `
    <radialGradient id="ginger" cx=".37" cy=".27" r=".78">
      <stop stop-color="#ffce73"/><stop offset=".66" stop-color="#ffab48"/><stop offset="1" stop-color="#e28033"/>
    </radialGradient>
    <linearGradient id="sock" x2=".2" y2="1">
      <stop stop-color="#fffdf2"/><stop offset=".78" stop-color="#fff0d9"/><stop offset="1" stop-color="#f1c898"/>
    </linearGradient>
    <linearGradient id="scarf" x2=".35" y2="1">
      <stop stop-color="#b8ca66"/><stop offset="1" stop-color="#639142"/>
    </linearGradient>`;
  const scarf = `<g fill="url(#scarf)" stroke="#576531" stroke-width=".95">
    <g class="k-tie">
      <path d="M1 0Q-11 2-12-11Q-1-11 1 0M0 0Q-3 10-13 7Q-9-2 0 0Z"/>
      <path d="M-1-1L-8-8M-1 1L-9 5" fill="none" stroke="#7f913e"/>
    </g>
    <circle r="3.1"/><path d="M-2 1Q-2-1 0-2" stroke="#e8e591" fill="none"/>
  </g>`;
  const tail = `<g class="k-tail">
    <path d="M20 43C7 45-3 27 5 17C12 9 23 15 18 22C16 25 9 23 11 29Q12 34 22 35Z" fill="url(#ginger)"/>
    <path d="M3 21Q7 21 12 25L11 29Q7 26 2.1 26M3 32L12 31L15 34L6 37M10 40L17 34L20 35L15 42" fill="#d96e26" stroke="none"/>
    <path d="M4 22Q7 14 13 16" stroke="#ffe399" stroke-width="1.4" fill="none"/>
  </g>`;
  const eye = (x,y) => `<g transform="translate(${x} ${y})" stroke="none">
    <g class="k-eye"><ellipse rx="2.55" ry="3.35" fill="#56321f"/><circle cx=".62" cy="-1.34" r="1.07" fill="#fff"/></g>
    <path class="k-squeeze" d="M-2.4 .4Q0-2.7 2.4 .4" fill="none" stroke="#623422" stroke-width="1.8"/>
  </g>`;
  const cheek = `<ellipse rx="4.4" ry="2.4" fill="#f68661" stroke="none" opacity=".47"/>
    <path d="M-2 1l1-2M0 1l1-2M2 1l1-2" stroke="#e48057" stroke-width=".7"/>`;
  const toes = `<path d="M-1 3.6l-.15-1.7m2.7 1.6l-.3-1.8" stroke="#cd9768" stroke-width=".7" fill="none"/>`;
  function leg(x,y,phase,deep=false) {
    return `<g transform="translate(${x} ${y})"><g class="k-leg ${phase}">
      <path fill="${deep?'#d9792c':'url(#ginger)'}" d="M-4.8-2Q-5 6-4 11H4Q6 1 4-2"/>
      <path fill="${deep?'#e7bd8d':'url(#sock)'}" d="M-4.3 8Q.6 6 4.1 8C10 11 6 15 1 15H-2Q-7 14-4.3 8Z"/>
      <g transform="translate(1 11)">${toes}</g>
    </g></g>`;
  }
  const profile = `
    ${tail}<g class="k-hind">${leg(23,41,'b',true)}</g><g class="forelegs">${leg(45,41,'a',true)}</g>
    <path fill="url(#ginger)" d="M12 44Q12 31 30 32L45 30Q55 44 47 50C34 58 12 56 12 44Z"/>
    <path fill="url(#sock)" d="M18 48Q33 52 47 41L50 42Q48 56 23 53" stroke="none"/>
    <path d="M18 35Q19 42 23 43L22 34M25 33Q27 43 30 42L29 33" fill="#de7526" stroke="none"/>
    <g class="k-hind">${leg(18,44,'a')}</g><g class="forelegs">${leg(39,44,'b')}</g>
    <path fill="url(#ginger)" stroke="none" d="M13.1 44Q14 37 23 39L25 46Q15 52 13.1 44M34 44Q39 42 44 40V46L35 48"/>
    <g class="k-head">
      <path d="M29 32Q34 42 51 37L51 41Q34 47 27 35Z" fill="url(#scarf)" stroke="#566834"/>
      <path fill="#e78530" d="M43 12Q49 2 53 3Q55 5 54 18Z"/>
      <path fill="url(#ginger)" d="M24 25Q24 21 27 16Q24 1 28 1Q32 1 39 10Q54 9 58 22C63 24 63 31 57 35Q47 43 33 38Q23 34 24 25Z"/>
      <path d="M29 14Q27 7 29 5Q32 6 36 11Z" fill="#fa9c82" stroke="#d68454" stroke-width=".7"/>
      <path d="M27 17Q35 17 41 23Q32 23 25 21M24.6 25Q34 26 38 30Q30 31 25 29M43 11Q44 16 50 18L47 11.8" fill="#db7227" stroke="none"/>
      <path d="M30 35C41 35 44 28 54 25Q65 23 59 32C53 40 39 40 30 35" fill="url(#sock)" stroke="none"/>
      ${eye(52,23)}
      <path d="M58 24Q59 22 62 23Q64 26 60 27Z" fill="#ea8361" stroke-width=".7"/>
      <path d="M60 27Q60 30 57 29" fill="none" stroke-width=".9"/>
      <g transform="translate(44 30)">${cheek}</g>
      <path d="M34 14l2-1M37 14l1-1M29 31l-5 2m6 0-4 3" stroke-width=".76" fill="none"/>
      <g transform="translate(29 36)">${scarf}</g>
    </g>
    <g class="k-reach">
      <path fill="url(#ginger)" d="M39 41Q49 42 58 37L62 44Q49 51 37 49"/>
      <path fill="url(#sock)" d="M55 38Q61 33 64 37Q67 44 57 46Q53 43 55 38Z"/>
      <path d="M62 38l2 0M62 41h2" fill="none" stroke-width=".8"/>
    </g>`;
  const head = `<path d="M10 23Q8 0 13 2Q18 3 24 10Q31 8 40 10Q46 3 51 2Q56 2 54 23C65 48-1 48 10 23Z" fill="url(#ginger)"/>
    <path d="M24 10Q25 16 29 19L28 10M31 9Q31 16 34 20L36 10M38 10L38 17L43 10
      M10 21L19 25L9.6 25M9.5 28L19 29L11 32M54 21L45 25L54.4 25M54.5 28L45 29L53 32" stroke="none" fill="#df7928"/>`;
  const front = `
    <g transform="translate(60 -3) scale(-.88 .96)">${tail}</g>
    ${leg(20,38,'b',true)}${leg(44,38,'a',true)}
    <ellipse cx="32" cy="40" rx="17" ry="15" fill="url(#ginger)"/>
    <ellipse cx="32" cy="45" rx="11" ry="9.5" fill="url(#sock)" stroke="none"/>
    <g class="forelegs">${leg(24,44,'a')}${leg(40,44,'b')}</g>
    <g class="k-head">
      <path d="M14 35Q32 41 50 35L47 42Q32 47 17 42Z" fill="url(#scarf)" stroke="#53662b"/>
      ${head}
      <path d="M13 18L13 6Q17 7 21 12M51 18V6Q47 7 43 12" fill="#ffa18c" stroke="#dc8257" stroke-width=".8"/>
      <path d="M11 31Q25 30 32 22Q39 30 53 31C49 43 15 43 11 31" fill="url(#sock)" stroke="none"/>
      ${eye(22.5,24)}${eye(41.5,24)}
      <path d="M29.6 27Q32 25 34.4 27Q34 29 32 29Q30 29 29.6 27" fill="#f59178" stroke-width=".6"/>
      <path d="M32 29Q31 33 28 31M32 29Q33 33 36 31M14 30L6 29M15 32L8 34M50 30L58 29M49 32L56 34" stroke="#834325" stroke-width="1.05" fill="none"/>
      <g transform="translate(18 30) scale(.86)">${cheek}</g><g transform="translate(46 30) scale(.86)">${cheek}</g>
      <g transform="translate(17 38) rotate(-8)">${scarf}</g>
    </g>`;
  const rear = `
    <g class="forelegs">${leg(14,19,'a',true)}${leg(50,19,'b',true)}</g>
    <g class="k-head" transform="translate(0 -1)">
      ${head}
      <path d="M16 32Q32 38 48 32L47 38Q32 45 17 38Z" fill="url(#scarf)" stroke="#53662b"/>
    </g>
    ${leg(21,44,'b')}${leg(43,44,'a')}
    <path d="M15 43Q17 34 32 36Q48 34 49 44Q49 56 32 54Q14 56 15 43Z" fill="url(#ginger)"/>
    <path d="M16 42Q22 40 26 44L16 46M48 42Q42 40 38 44L48 46" fill="#db7425" stroke="none"/>
    <g transform="translate(55 9) scale(-1 1)">${tail}</g>
    <g transform="translate(28 36) rotate(-18)">${scarf}</g>`;
  function paws(north) {
    return `<g class="k-reach" transform="${north?'translate(0 64) scale(1 -1)':''}">
      ${(north?[12,52]:[17,47]).map(x=>`<g transform="translate(${x} 0)"><path fill="url(#ginger)" d="M-5 41Q-8 47-5 58H5L6 42"/><ellipse cy="58" rx="6" ry="5.5" fill="url(#sock)"/><g transform="translate(0 59)">${toes}</g></g>`).join('')}
    </g>`;
  }
  const group = body => `<g fill="none" stroke="#975123" stroke-width="1.13" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
  window.Kitten = {
    defs: colors + `<symbol id="cat-art" viewBox="0 0 64 64">${group(profile)}</symbol>`,
    actor: `<ellipse cx="32" cy="55" rx="24" ry="6" fill="#7b461f" opacity=".23"/>
      <g class="cat-face">${group(`
        <g class="k-side">${profile}</g>
        <g class="k-up">${paws(true)}${rear}</g>
        <g class="k-down">${front}${paws(false)}</g>
      `)}</g>`
  };
})();
