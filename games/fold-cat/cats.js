/* The same ink portraits appear in the little windows and on the saved pages. */
const FoldCats = (() => {
  'use strict';
  const names = 'Momo Pipa Sora Nori Mimi Taro Kiki Luna Yuzu Coco Mochi Tofu Uma Nana Fika Lilo Milo Mugi Sumi Poppy Kumo Yuki Chai Bobo'.split(' ');
  const coats = [
    ['#fff3d9','#de9352'], ['#ebe6d9','#677981'], ['#f0bc81','#ad6844'],
    ['#faecd1','#735347'], ['#b6bdba','#65757c'], ['#fff8ed','#c78768']
  ];
  const inks = ['#c66b54','#508181','#d39441','#887095'];
  function portrait(i, happy = false) {
    const [fur,spot] = coats[i%6], ink=inks[Math.floor(i/6)];
    const tilt = [-5,3,0,5,-3,2][i%6], pattern = (i+Math.floor(i/6))%4;
    const patch = [
      '<path d="M-31 -16Q-36 -38 -31 -42L-14 -30Q-6 -33 -3 -27C-8 -18 -9 -7 -20 -5Q-31 -2 -32 -9Z"/>',
      '<path d="M-22 -29Q-18 -17 -15 -18L-13 -31M-6 -32Q-2 -7 3 -31M11 -31Q14 -12 20 -29M-33 -9L-19 -4L-32 -2M32 -11L20 -5L33 -4"/>',
      '<path d="M-31 -18Q-36 -39 -31 -42L-16 -30Q0 -34 15 -30Q28 -43 30 -40L31 -17Q39 -1 22 0Q9 -1 4 -17Q0 -23 -5 -15Q-14 3 -32 -3Z"/>',
      '<path d="M5 -30Q10 -33 16 -29L30 -41L31 -15Q37 -6 27 -5Q12 -1 5 -30ZM-28 -23Q-24 -28 -12 -30Q-10 -17 -28 -23Z"/>'
    ][pattern];
    const eye = happy ? '<path d="M-20 -6q6 -7 11 0m18 0q6 -7 11 0" fill="none" stroke-width="2.6"/>' :
      [-14,14].map(x=>'<ellipse cx="'+x+'" cy="-7" rx="3.5" ry="4.6" fill="#443528"/><circle cx="'+(x-1)+'" cy="-9" r="1.4" stroke="none" fill="#fff"/>').join('');
    return `<g stroke="#634c3d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-26 30Q-22 8 -15 5H16Q26 14 26 30Z" fill="${fur}"/>
      <path d="M-19 7Q-2 17 19 8L20 15L5 21H-6L-20 15Z" fill="${ink}"/>
      <circle cy="21" r="5" fill="#efc462"/><path d="M0 23v3"/>
      <g transform="rotate(${tilt})">
       <path d="M-32 -16Q-36 -44 -31 -43Q-24 -41 -15 -31Q-1 -35 15 -31Q29 -45 31 -42Q34 -38 32 -17Q38 -5 32 3L35 4Q30 10 21 12C12 18 -15 18 -23 12Q-31 10 -35 4L-32 3Q-37 -3 -32 -16Z" fill="${fur}"/>
       <g stroke="none" fill="${spot}">${patch}</g>
       <path d="M-28 -21l-1 -15 10 8M20 -28l8 -8v15" fill="#ecada0" stroke-width="1"/>
       <path d="M-21 8Q-15 -3 0 -3Q15 -2 21 9Q2 20 -21 8" fill="#fff5de" opacity=".85" stroke="none"/>
       ${eye}
       <path d="M-3 -2Q0 -4 3 -2L0 1ZM0 1Q-3 7 -7 3M0 1Q3 7 7 3" fill="#bc756b"/>
       <path d="M-22 0l-18 -3m19 6l-16 4m59 -7l18 -4M21 3l17 3M-9 -29l2 5m3 -6l1 4" fill="none" stroke-width="1.15"/>
       <path d="M-21 0h4M17 0h4" stroke="#ec9682" opacity=".75" stroke-width="3.8"/>
      </g>
      <path d="M-30 30c0 -17 20 -17 20 0zM11 30c0 -16 19 -17 19 0Z" fill="${fur}"/>
      <path d="M-24 26v4m6 -5v5m35 -5v5m6 -4v4" stroke-width="1.1"/>
    </g>`;
  }
  function stamp(i, happy) {
    return '<svg viewBox="-46 -48 92 84" aria-hidden="true">'+portrait(i,happy)+'</svg>';
  }
  // The six variations of each hiding place share a silhouette.
  function scene(i) {
    const shade=inks[Math.floor(i/6)];
    const props=[
      '<path fill="#a7d2cb" d="M-88 21q22 -5 43 0t46 0t44 0t43 0l-6 16q-58 10 -164 -1Z"/><path fill="#fff5d8" d="M-76 7L0 -21L76 7L42 37L-44 36Z"/><path d="M-75 8L-2 27L73 8M-2 27l-39 -9 8 15M0 26l27 -9 -4 17" fill="none"/>',
      '<path d="M-70 30V-30Q0 -77 70 -30V30Z" fill="#eed2a1"/><path d="M-49 25V-24Q0 -53 49 -24V25" fill="#957358"/><path d="M-50 -23L-83 -33V17L-50 25ZM50 -23L83 -33V17L50 25Z" fill="#96afa4"/><path d="M-76 -12l20 6m-20 4l20 5m112 -9l20 -5M56 3l20 -5"/><path fill="#ce9868" d="M-76 25H76V35H-76Z"/>',
      '<ellipse rx="68" ry="17" cy="11" fill="#a47854"/><path d="M-68 10Q0 31 68 10L54 36Q0 48 -53 36Z" fill="#deae71"/><path d="M-56 22Q0 38 56 22M-50 30Q0 45 50 30M-42 20l6 18M-28 21l6 17M34 20l-5 18M48 18l-6 18" fill="none"/><path d="M-62 9C-64 -65 61 -65 62 9" fill="none" stroke-width="5" stroke="#a7734b"/>',
      '<path d="M-67 30V-18Q0 -61 67 -18V30Z" fill="#c08765"/><path d="M-47 29V-17Q0 -46 47 -17V29Z" fill="#80604f"/><path d="M-78 -14L-1 -55L80 -14L72 -7L0 -41L-73 -6Z" fill="#709194"/><path d="M-77 26H78L68 37H-68Z" fill="#d6a571"/><path d="M-58 -7v22m116 -22v22M-69 30H66" fill="none"/>'
    ][Math.floor(i/6)];
    return `<svg class="scene" viewBox="-106 -68 212 118" aria-hidden="true">
      <ellipse cy="35" rx="82" ry="8" fill="#7857311d"/>
      <g stroke="#785840" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${props}</g>
      <g transform="translate(0 ${i<6?2:-1}) scale(.96)">${portrait(i,true)}</g>
      <path d="M-88 -24l-6 -2m10 -6l-4 -6M87 -17l6 -4M83 -26l2 -6" stroke="${shade}" stroke-linecap="round" stroke-width="2.4"/>
    </svg>`;
  }
  return { names, portrait, stamp, scene };
})();
