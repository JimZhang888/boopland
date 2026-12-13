(function (root) {
  'use strict';
  const colors = ['#abc98e', '#8cc3ca', '#efc579', '#c0a6cf'];
  const creatures = [
    '<path d="m24 61-7-25 21 9q12-5 24 0l21-9-7 25q-2 23-26 27Q25 84 24 61Z"/><path d="m23 43 15 13-10 5m49-18L63 56l9 5" fill="#e89354"/><path d="m29 66 21 17 21-17-21 7Z" fill="#fff5de"/><path d="m46 70 4 4 4-4Z" fill="#51594c"/><path d="m36 61 3 1m22-1 3-1"/>',
    '<path d="M30 54q-19-47-5-46 16-1 16 39m18 0q3-44 16-39 12 6-4 46"/><ellipse cx="50" cy="66" rx="29" ry="24"/><path d="m27 19 8 24m34-23-5 23m-29 19v3m30-3v3m-17 5 3 3 3-3"/><path d="m44 77 6 3 6-3" fill="none"/>',
    '<path d="M24 62q1-25 28-25 27 0 27 27L65 85H37Z"/><path d="m23 62-16 9 18 4m53-12 15 7-16 5"/><path d="m45 63 7 7 8-7Z" fill="#d1b477"/><circle cx="39" cy="57" r="2" fill="#51594c"/><circle cx="64" cy="57" r="2" fill="#51594c"/><path d="m38 84-4 9m28-9 4 9m-17-54 3-10 5 10"/>',
    '<path d="M18 82q-5-19 12-19l48 6 9-12q10-3 10 9 0 23-26 24H25Z"/><circle cx="44" cy="60" r="27" fill="#ccb894"/><path d="M42 41q-19 3-15 21 5 18 23 11 13-7 4-18-9-8-14 1-3 6 4 8m40-5-2-16m10 16 5-15" fill="none"/><circle cx="82" cy="43" r="3"/><circle cx="97" cy="44" r="3"/>',
    '<ellipse cx="50" cy="70" rx="33" ry="23"/><circle cx="31" cy="47" r="13"/><circle cx="70" cy="47" r="13"/><circle cx="32" cy="47" r="4" fill="#51594c"/><circle cx="69" cy="47" r="4" fill="#51594c"/><path d="M33 73q17 13 34 0M24 85 9 93l24-1m43-7 15 8-24-1" fill="none"/>',
    '<path d="M45 58Q7 13 11 53q-4 31 33 27M56 58q38-45 34-5 4 31-33 27"/><path d="M45 64Q7 71 24 93l24-12m8-17q38 7 21 29L53 81"/><ellipse cx="50" cy="64" rx="8" ry="27" fill="#a58f78"/><path d="m47 38-8-12m15 12 9-12M22 51l14 14m42-14L64 65" fill="none"/><circle cx="27" cy="56" r="5" fill="#fff5de"/><circle cx="73" cy="56" r="5" fill="#fff5de"/>',
    '<path d="M23 76q-19 13-11 16l20-5m45-11q19 13 11 16l-20-5"/><ellipse cx="50" cy="64" rx="32" ry="26" fill="#afbc94"/><path d="m32 48 18-9 19 9v26L49 87 31 74Zm0 1 18 13 19-13M49 62v25" fill="none"/><ellipse cx="50" cy="35" rx="15" ry="12"/><path d="m44 34 1 1m10-1 1 1"/>',
    '<path d="m24 58-1-28 24 14 9 1 22-15 1 29q11 28-28 32-39-1-27-33Z"/><path d="m35 61 4 2m24-2 4-2m-20 10 4 4 4-4m-29 0-15-3m15 10-15 4m65-11 15-3m-15 10 15 4M29 86Q0 99 7 70" fill="none"/>',
    '<circle cx="25" cy="42" r="19"/><circle cx="76" cy="42" r="19"/><circle cx="25" cy="42" r="10" fill="#d9b5a9"/><circle cx="76" cy="42" r="10" fill="#d9b5a9"/><path d="M25 58q5-22 26-21 26 1 28 26L51 90Z"/><path d="m36 58 2 2m26-2-2 2m-17 18 6 5 6-5"/><path d="M69 85q28 10 27-7" fill="none"/>',
    '<path d="m23 56-3-28 29 12 31-12-3 28q13 30-26 35-40-2-28-35Z"/><ellipse cx="36" cy="59" rx="18" ry="21" fill="#fff5de"/><ellipse cx="66" cy="59" rx="18" ry="21" fill="#fff5de"/><circle cx="37" cy="59" r="5" fill="#51594c"/><circle cx="65" cy="59" r="5" fill="#51594c"/><path d="m46 71 5 8 6-8m-20 10 3 3m20-3 3 3"/>',
    '<path d="m34 43-9-18 3-17m-4 16L12 15m52 28 9-18-3-17m4 16 12-9" fill="none" stroke-width="4"/><path d="M31 46 15 36l7 22m46-12 16-10-7 22"/><path d="M28 55q-2-20 23-20 23 0 24 20L62 88H41Z"/><path d="m36 58 3 1m24-1-3 1m-14 17 5 4 6-4"/><path d="m47 43 4 6 4-6" fill="#fff5de"/>',
    '<path d="m33 48-9-23 19 10 15-6 13-18 2 32q15 9 11 24l-14 4-4 17H34l-8-22-16 7 6-28Z"/><path d="m33 37 5-14 11 11m18 38 10 10 10-11M40 86q-2 17-22 9" fill="none"/><path d="m36 54 7 1m19-5 7-1m-23 20 15 1"/><path d="m28 66 13 16 11-7-10-19Z" fill="#d6d9b9"/>'
  ];
  function card(id, hidden = false) {
    const set = Math.floor(id / 12), motif = id % 12, color = colors[set];
    const backgrounds = [
      '<path d="M0 99q18-21 45-6 22-22 55-5v37H0" fill="#cbd5b9"/><path d="M13 80V45m0 13Q-8 44 10 38m4 27q25-15 12-24M91 80V41m0 15Q72 38 81 31" fill="none" stroke="#99ad8d"/>',
      '<path d="M0 89q14-7 28 0t28 0 28 0 28 0v36H0" fill="#b8d0d1"/><path d="M2 102q15-6 28 0m19 6 21-2m6-10 19 1M14 47l13-10 13 10m-13-10V25" fill="none" stroke="#7f9fa9"/>',
      '<path d="M-4 38q3-12 16-8 5-23 22-9 19-6 21 17m17 44q0-14 14-12 14-20 27-1" fill="#fff8e8"/><path d="m7 106 88-7M10 113l78-8" stroke="#b4a27e"/><path d="m80 12 9 10-9 11-9-11Z" fill="#d3b387"/>',
      '<circle cx="76" cy="24" r="15" fill="#f3e4af"/><path d="M77 9q-12 15 10 27" fill="#c0a6cf" stroke="none"/><path d="m12 26 0 8m-4-4h8m38-18v7m-4-3h8m32 40v8m-4-4h8M0 104q24-15 48-2 26-16 52-4v30H0" stroke="#9e90ad" fill="#b6acc4"/>'
    ];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" aria-hidden="true"><rect x="3" y="3" width="114" height="154" rx="8" fill="#fffdf3" stroke="#646b5d" stroke-width="1.5"/><path d="M9 9 111 8 110 128 10 130Z" fill="' + color + '" stroke="#8a917f"/><g transform="translate(10 10)">' + backgrounds[set] + '<g transform="translate(6 21) scale(.88)" stroke="#51594c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="' + ['#d9be94', '#d4dfd2', '#f0dfb9', '#d4c8d6'][set] + '" opacity="' + (hidden ? '.18' : '1') + '">' + creatures[motif] + '<path d="m32 88 39-2 3 9-38 4Z" fill="' + color + '"/><path d="m48 87 9 8 9-10" fill="none"/>' + (set === 0 ? '<path d="m62 25 2-10 12-3q-1 15-14 13Z" fill="#7f9d78"/>' : set === 1 ? '<path d="m28 31 42-5-2-8-37 5Z" fill="#f2e8d1"/>' : set === 2 ? '<path d="m29 38 42-2-4-12-32 1Z" fill="#b6a07a"/><circle cx="41" cy="34" r="7" fill="#e9eee2"/><circle cx="59" cy="33" r="7" fill="#e9eee2"/>' : '<path d="m30 34 35-3L55 6Z" fill="#9d8db2"/><path d="m49 19 4 1-2 4" fill="#f3e4af"/>') + '</g><g stroke="#717b68" opacity=".25"><path d="m4 110 19-3m-17 6 13-2m64-1 10-2m-9 5 12-2"/></g></g><path d="M17 140h' + (27 + motif * 4) + 'm-27 7h55" stroke="#9da28f" stroke-width="2"/><g fill="#ad9565">' + Array.from({ length: [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 3][motif] + 1 }, (_, i) => '<circle cx="' + (96 - i * 7) + '" cy="143" r="2.2"/>').join('') + '</g></svg>';
  }
  function person(face = 0) {
    const coat = ['#85a974', '#b7a1a4', '#a4b8c3', '#c4ad86', '#a5a6bf', '#b7bb99'][face];
    const hair = ['#80583e','#564941','#ae7045'][face % 3];
    return `<g stroke="#644735" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-52 90Q-53 29-37 20Q-8 1 24 17Q46 24 51 80L47 94Z" fill="${coat}"/>
      <path d="M-44 78q14-4 14-36l6 43m43-7 14-32 7 35" fill="#574037" opacity=".17" stroke="none"/>
      <path d="M-17 5l1 16 17 11 13-15V4" fill="#ebbc94"/>
      <path d="M-18 13l19 17-12 13-17-25ZM1 30l15-17 9 5-14 24Z" fill="#fff1cc"/>
      <path d="M1 30v53M-30 49l17 2-2 16-14-2Z" fill="none" stroke-width="1.3"/>
      <path d="M-38 11Q-68-34-37-66Q-5-91 28-62Q54-38 34 3L13 17Z" fill="${hair}"/>
      <path d="M-34-39Q-45-18-31 1Q-13 25 15 12Q34 3 33-26L25-48Z" fill="#ffdbb5"/>
      <path d="M-33-11Q-45-16-43-5t14 8" fill="#f5c99e"/>
      <path d="M-37-9Q-56-47-27-63T30-55Q43-45 43-26Q25-26 15-46Q13-31-5-24L-2-34Q-15-23-27-24L-30-9Z" fill="${hair}"/>
      <path d="M-42-35Q-39-55-18-62M-32-37Q-21-37-12-49M-7-33Q9-39 11-53M19-54Q24-39 36-35" stroke="#ffe0ab" opacity=".46" stroke-width="1.5" fill="none"/>
      <path d="M-17-19q6-4 12-1m18-2q6-2 10 2M6-10l3 5-4 1m-6 7q8 7 15-2" fill="none"/>
      <path d="M-9-12v4m28-6v4" stroke-width="5" stroke="#45382c"/>
      <path d="M-21-3l8 1m33-2 5-2" stroke-width="6" opacity=".52" stroke="#e89076"/>
      ${face%2 ? '<path d="M-25-15q22-5 23 1 1 15-12 13-9 0-11-14m24 2q5-4 10-1-2 15 11 12 9-1 9-15L9-16m-35 3-10-2" fill="none" stroke="#59493b"/>' : ''}
      <path d="M-43 29Q-70 69-51 84Q-42 93-2 78L-9 56-33 60-29 47M36 28Q59 40 64 77L37 85 31 66" fill="${coat}"/>
      <path d="M-17 57l7 24m-14-22 6 22M44 68l14-5" fill="none" stroke-width="1.2"/>
    </g>`;
  }
  function scene(s) {
    const guest = s.phase === 'trade' ? s.queue[s.guest] : null;
    const stock = s.shelf.map((count, i) => {
      const packs = Array.from({length: Math.min(9,count)}, (_,j) => `
        <g transform="translate(${32+j*20} 0) rotate(${(j%3)-1})">
          <path d="M0 2l16-2 1 30-17 1Z" fill="${colors[i]}"/>
          <path d="M2 5h12M2 27h12M5 17l3-6 4 6-4 5Z" fill="#fff1cc" stroke-width=".8"/>
        </g>`).join('');
      return `<g transform="translate(0 ${101+39*i})">${packs}
        <path d="M23 31h204v6H23Z" fill="#c3905d"/><path d="M28 33h186" stroke="#ffdfa3"/>
      </g>`;
    }).join('');
    const visitor = guest ? `<g transform="translate(291 156) scale(1.35)">
      ${person(guest.face)}
      <g transform="translate(6 36) rotate(-12)" stroke="#735038" stroke-linejoin="round">
        <rect width="35" height="48" rx="3" fill="#fff8de" stroke-width="1.6"/>
        <path d="M3 4h29v34H3z" fill="${colors[guest.set]}"/>
        <path d="M7 20l-1-9 9 4h6l8-4-1 10Q19 39 7 20Z" fill="#ffdaa1"/>
        <path d="M13 20v2m10-2v2m-7 2 2 2 2-2M6 42h14" fill="none" stroke-width="1.4"/>
      </g>
      <path d="M-7 60Q4 53 13 63T14 78L-2 77ZM55 58Q42 52 38 60L35 70Q48 80 57 69Z" fill="#ffdbb5" stroke="#644735" stroke-width="1.7"/>
      <path d="M8 65l6 5M6 69l6 5m36-13-7 5m8-1-6 5" fill="none" stroke="#bc855d"/>
    </g>` : '<image href="seller.webp" x="197" y="59" width="195" height="212"/>';
    return `<svg viewBox="0 0 620 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
      <g stroke="#946c45" stroke-width="1.6">
        <path d="M12 269V80L235 77V270Z" fill="#e6b782"/>
        <path d="M25 90h197v172H25Z" fill="#f8e4bd"/>
        <path d="M15 86l214-2m-209 20v146M216 97l-1 150" stroke="#af774a" opacity=".52"/>
        ${stock}
        <path d="M390 28h205v204H390Z" fill="#fff1d4"/>
        <path d="M399 37h187v185H399Z" fill="#c9dedd"/>
        <path d="M400 173q61-66 106-15t79-11v74H400Z" fill="#adc4aa" stroke="none"/>
        <path d="M399 199q55-13 89-6t98-21v49H399Z" fill="#91aa85" stroke="none"/>
        <path d="M493 37v186M399 124h187" stroke-width="5" stroke="#f7eace"/>
        <path d="M385 224h217v10H385Z" fill="#d4aa76"/>
        <path d="M0 0h620v11H0Z" fill="#bb885b"/>
      </g>
      ${visitor}
      <g stroke="#845835" stroke-width="1.8">
        <path d="M0 264Q265 261 620 264v77H0Z" fill="#dfac72"/>
        <path d="M0 263h620v29H0Z" fill="#f4cd95"/>
        <path d="M0 299h619M73 310l98 1m81-35 44 1m21 41q55 3 103-1m12-13h67M12 331q56-4 156-2" fill="none" opacity=".4"/>
        <path d="M177 259l49-4 46 20-52 8Z" fill="#fff5d9"/>
        <path d="M219 257l13 22m-42-16 17-1m-9 5 19-1m16-1 9 4" stroke-width="1"/>
      </g>
      <image href="register.webp" x="375" y="182" width="113" height="99"/>
      <image href="plant.webp" x="513" y="163" width="98" height="112"/>
    </svg>`;
  }
  const api = { card, scene, person, colors };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShopArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
