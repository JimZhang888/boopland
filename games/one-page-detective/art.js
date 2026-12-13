(() => {
  const defs = `<defs>
    <pattern id="floor" width="90" height="36" patternUnits="userSpaceOnUse" patternTransform="skewX(-25)"><path d="M0 0h90v36H0Zm45 0v36" stroke="#9da58c" stroke-width=".7" opacity=".3" fill="none"/></pattern>
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><path d="M0 0v7" stroke="#748066" stroke-width=".6" opacity=".22"/></pattern>
    <pattern id="grain" width="120" height="120" patternUnits="userSpaceOnUse"><image href="paper.svg" width="120" height="120"/></pattern>
    <linearGradient id="wood" x2=".2" y2="1"><stop stop-color="#f0d6ad"/><stop offset="1" stop-color="#c58e63"/></linearGradient>
    <linearGradient id="rain" x2="0" y2="1"><stop stop-color="#a8c0ca"/><stop offset="1" stop-color="#e5e1c6"/></linearGradient>
    <linearGradient id="letter" x2=".2" y2="1"><stop stop-color="#cadddf"/><stop offset="1" stop-color="#83a9bc"/></linearGradient>
  </defs>`;
  const room = `<path d="M47 50 704 44l13 293-677 7Z" fill="#fff2d9"/><path d="m40 344 677-7 30 118-724 2Z" fill="#e8c69b"/><image href="../../assets/paper-play/oak.webp" x="41" y="344" width="675" height="107" preserveAspectRatio="none" opacity=".45"/><path d="m47 50-7 294m664-300 13 293M43 327l670-7" stroke="#9ba38c"/><path d="m52 56 646-5M45 349l674-6" stroke="#a8ad98" stroke-width=".8"/>`;
  const plant = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})"><image x="-53" y="-79" width="106" height="125" preserveAspectRatio="xMidYMid meet" href="./plant.webp" pointer-events="none"/></g>`;
  const camera = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})"><image x="-30" y="-32" width="60" height="56" preserveAspectRatio="xMidYMid meet" href="./camera.webp" pointer-events="none"/></g>`;
  const flower = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})"><image x="-53" y="-79" width="106" height="125" preserveAspectRatio="xMidYMid meet" href="./flower.webp" pointer-events="none"/></g>`;
  const cafe = `${room}
    <!-- Rainy street behind a partly open casement. -->
    <path d="m74 66 232-2 1 187-234 3Z" fill="url(#rain)"/>
    <g opacity=".65" stroke="#83968c" stroke-width="1.25">
      <path d="M76 169l59-48 56 48v78H76zM205 167l49-37 49 36v84h-98Z" fill="#efe6cb"/>
      <path d="m75 166 61-49 62 50-8 3-55-44-55 47zm130-3 49-39 50 37-1 8-49-37-48 37Z" fill="#999989"/>
      <path d="M117 167h20v32h-20zM233 173h19v26h-19z" fill="#f9db9d"/>
      <path d="M81 249q-14-34 15-37 12-25 30-8 37-7 34 22 37-8 40 19zM239 242q6-40 24-28 16-32 37-19v49Z" fill="#91ad9d"/>
    </g>
    <path d="M76 70h228v181H76z M84 78h100v73H84zm0 81h100v83H84zm110-81h101v164H194Z" fill="#d8b88d" fill-rule="evenodd"/>
    <path d="m194 78 84 15-1 139-83 10Z" fill="#e3f2ee" fill-opacity=".53"/>
    <path d="m194 151 83 2m-7-61v140m-9-69 8-1v9m-75-93v164" stroke="#82735e" stroke-width="3"/>
    <path d="m128 91-9 24m36-17-7 18m25 64-11 28m-53-20-6 17m122-94-7 19m32-26-6 17m-7 58-9 24" stroke="#faf9ed" stroke-width="3"/>
    <path d="M65 249l248-3 7 10-259 4z" fill="#cfa67a"/>
    <path d="M59 56Q80 104 58 200l34-8q29-91-4-138Zm264-1Q305 110 324 192l-32-7Q271 112 301 55Z" fill="#b7c6a1"/>
    <path d="M77 61q20 51 3 125m10-114q16 44-2 102m221-111q-16 45-7 112m11-97q-12 52-4 92" stroke="#879777"/>
    <path d="m289 234-6 19 4 24-67 41m62-53-16 10m5 8-26 4" stroke="#6f9fa7" stroke-width="3" opacity=".76"/>
    <!-- Wall print, shade and counter. -->
    <path d="m346 66 64-2-2 83-64 1Z" fill="#c8a980"/><path d="M351 71h52v69h-52Z" fill="#ffefcd"/>
    <path d="M358 126q8-18 20-14t18-14v34h-38Z" fill="#afbaa0" stroke="none"/><circle cx="372" cy="91" r="9" fill="#e1ac77" stroke="none"/>
    <path d="M529 49v29m-8 4 1-8h14l1 8" fill="#968062"/><path d="M495 107q8-27 33-27t36 26z" fill="#799682"/><ellipse cx="529" cy="107" rx="35" ry="5" fill="#ffe0a8"/>
    <path d="M358 384l311-3 31 33-362 4z" fill="#9c704d" opacity=".22" stroke="none"/>
    <path d="m365 219 312-3-9 175-306 3z" fill="url(#wood)"/>
    <path d="m367 196 294-3 21 30-326 4z" fill="#c7986e"/><path d="m356 227 326-4-2 10-324 4z" fill="#ad7651"/>
    <path d="m376 246 286-4-3 53-284 4z" fill="#ebc698"/><path d="m383 253 269-4m-268 10 157-2m-152 29 104-1m67-1 85-1" stroke="#bd946f"/>
    <path d="m499 267q1 19 38-1z" fill="#9c8154"/>
    <path d="m376 309 283-4-2 67-284 5Z" fill="#876650"/>
    <path d="m377 312 278-5 12 60-309 5z" fill="#d6ad83"/>
    <g transform="rotate(-5 514 342)">
      <path d="m451 311 126 1 2 60-128-2Z" fill="url(#letter)" stroke="#536f76"/>
      <path d="m452 370 54-37m73 38-56-38m-72-22 64 38 62-37" stroke="#577884"/>
      <path d="m459 323q-7 10 3 12 6-2-3-12m13 16q-6 7 0 9t0-9" fill="#b2cdd6" stroke="#769da7"/>
      <circle cx="515" cy="346" r="10" fill="#bd6044" stroke="#874636"/><path d="m510 346 5-4 5 5-5 4Z" stroke="#efb288"/>
    </g>
    <path d="m357 368 311-5-1 28-309 4Z" fill="#e4bc8e"/><path d="M492 377q17 17 35-1Z" fill="#97734a"/>
    <path d="m404 204 10-54 84-1 11 55Z" fill="#9baa8e"/><path d="m419 158 75-2m-78 13 81-2m-83 14 86-1m-88 14 89-2"/>
    <path d="m428 124 52 4-2 39-54-5z" fill="#fff1c3"/><path d="m434 136 34 3m-36 5 27 3m-28 4 29 3" stroke="#9a8061"/><circle cx="455" cy="129" r="3" fill="#bd6544"/>
    ${camera(576,176,1.42)}
    <path d="m627 166 20-1-1 32-20 1Z" fill="#eadfc4"/><path d="M631 175h12m-12 6h10m-10 6h12" stroke="#a8aa91"/>
    <!-- Wet umbrella, table and old print. -->
    <ellipse cx="230" cy="431" rx="115" ry="12" fill="#a17253" opacity=".22" stroke="none"/>
    <path d="M139 353l9 77h11l-3-78m148-6-2 79h11l8-82" fill="#b48865"/>
    <path d="m148 303 162-6 32 53-217 6Z" fill="#e5b98a"/><path d="M125 356l217-6-2 11-213 6z" fill="#bc8258"/>
    <path d="m152 319 89-4m-63 31 121-3m-44-6 66-2" stroke="#a8724f" opacity=".55"/>
    <path d="m167 311 57-5 18 30-62 8Z" fill="#fff7df"/><path d="m175 314 44-4 13 20-47 6Z" fill="#92b3ba"/><path d="m175 314 31 8 13-12"/>
    <ellipse cx="271" cy="323" rx="28" ry="7" fill="#f8eacc"/><path d="m285 300q25-4 12 12l-14 1m-32-14 36-1-5 22q-11 8-26 1Z" fill="#fdf2d7"/><ellipse cx="269" cy="299" rx="18" ry="4" fill="#986347"/>
    <path d="M70 290q-2-26 15-22 13 2 8 14m-23 3 9 110" stroke-width="4"/><path d="m72 290 32 88-26-6-24 8z" fill="#66918e"/><path d="m73 298 4 74m-16-32 28-2"/>
    <path d="M55 324l28-3 1 14-27 3z" fill="#f8e2b5"/><path d="m62 330 13-2"/>
    <ellipse cx="79" cy="405" rx="33" ry="6" fill="#a6bfbc" opacity=".8"/><path d="M95 390q-8 13 0 12t0-12Z" fill="#9eb6be"/>
    ${plant(680,309,.89)}`;

  const gallery = `${room}
    <path d="m267 79 257 5-5 183-257-8Z" fill="url(#wood)" transform="rotate(5 390 170)"/><path d="m280 92 230 5-5 155-229-7Z" fill="#f7f2dd" transform="rotate(5 390 170)"/><g transform="rotate(5 390 170)"><path d="m289 225 55-71 40 36 49-59 62 101Z" fill="#b5c3a0"/><path d="m286 237 61-34 51 25 53-32 50 44Z" fill="#d5d8b8"/><circle cx="452" cy="127" r="18" fill="#e3d5aa"/><g stroke-width="1.1">
      <path d="M288 221l40-36 27 8 40-26 32 21 25-17 45 55 1 16-210-4Z" fill="#9aaa84" stroke="#819374"/>
      <path d="M288 224q47-18 81-4t56-3q34-21 73 3v22l-211-4Z" fill="#baced0" stroke="#79968f"/>
      <path d="M312 206l7-21 6 21h-5v8m8-9 9-26 7 26h-6v8m120 0 8-23 6 23h-5v5" fill="#73937c" stroke="#587960"/>
      <path d="M340 227l30 1m-4 6 31 1m36-11 19 1m-138 6 12 1" stroke="#f6f0db" stroke-width="2.5"/>
      <path d="m314 139 7 3 6-4m-5 12 8 3 5-3M405 135q10-5 18 0t12 1" stroke="#7c8a7e"/>
      <path d="M271 86l248 6-6 182m-248-18 248 9M279 98l226 5" stroke="#a66e48"/>
    </g>
    <path d="m277 90 232 6m-242-19 258 6" stroke="#9c947d"/><path d="m500 95 8 12-13-5m5-7-3 14" stroke="#486c3e" stroke-width="4"/></g>
    <path d="M379 67q8-9 15 0m-5-2 28 14"/><path d="m345 291 97 2-1 23-97-2Z" fill="#e8e4d2"/><path d="m356 301 71 2m-54 6 35 1" stroke="#a1a38f"/>
    <path d="m63 113 111-3 1 83-113 2Z" fill="#688984"/><path d="m72 121 94-2 1 64-95 2Z" fill="#e3e7d4"/><path d="m97 134 48-1v30H96Z" fill="#cec8ae"/><path d="m104 156 14-15 10 12 10-9 5 15Z" fill="#aebf9b"/><path d="m85 175 19-1m9 0h18m9-1h17" stroke="#b4bca4"/>
    <path d="m60 259 116-1 3 72-119 4Z" fill="#8b9687"/><path d="m69 268 99-1 1 53-101 3Z" fill="#e3e7d4"/><path d="m96 279 52 5-3 27-52-5Z" fill="#cfc3a6"/><path d="m100 300 16-12 12 12 12-6 2 13Z" fill="#aebf9b"/>
    <path d="m584 105 75-3 2 116-77 1Z" fill="#c4bea4"/><path d="m592 112 59-2 2 98-60 2Z" fill="#f8f4df"/><path d="m606 99 34-1 1 12-35 2Z" fill="#9eaa92"/><path d="m600 132 44-1m-43 14 41-1m-39 14 38-1m-38 14 36-1" stroke="#abb09a"/><path d="m606 186 8-9 5 11 5-14 6 13 9-7" stroke="#6e7e66"/>
    <path d="m538 293 143-3 11 23-154 3Z" fill="#cec1a5"/><path d="m545 316 137-3-6 83-129 3Z" fill="#e2dac5"/><path d="m608 318-2 78m-47-41h12m57-2h12"/>
    <path d="m589 242-45 156" stroke="#a29b79" stroke-width="8"/><path d="m583 257-37 129" stroke="#d2c7a0" stroke-width="2"/><path d="m524 393 42 7-5 19-44-7Z" fill="#98aa81"/><path d="m523 403-2 8m10-6-2 8m10-7-2 8m10-6-2 7m9-5-2 6" stroke="#6b855d"/>
    <path d="m220 361 33-11 12 23-31 14Z" fill="#d7ddd0"/><ellipse cx="223" cy="374" rx="13" ry="16" transform="rotate(-28 223 374)" fill="#edf0e1"/><path d="m244 388 31 3 10 24-35-1Z" fill="#f7f2e0"/><path d="m252 399 16 1m-13 7 15 1" stroke="#a3a58e"/><path d="m272 374 49-9 26 9-9 12-49 4-17-16Z" fill="#9cc8c7" stroke="#659590"/><path d="m298 367 47-13 53 3" stroke="#c4d2c6" stroke-width="4"/>
    ${plant(695,308,.65)}<path d="m203 61-2-19m200 18V41m184 17 1-17"/><path d="m190 61 23 1-3 9-18-1Zm199-1 25-1-3 10-20 1Zm173-2 25 1-2 10-21-1Z" fill="#c9ccb4"/><path d="m198 73-32 29m37-28 27 29m174-29-28 25m33-26 33 27m144-29-25 27" stroke="#dedcc4"/>
    <path d="m182 429 45 1m135 5 55-2m158 5 52-2" stroke="#a7ae94"/>`;
  const greenhouse = `<path d="m49 155 330-126 329 122 11 212-678 1Z" fill="url(#rain)"/><path d="m41 364 678-1 30 91-722 3Z" fill="#e2e3d0"/><path d="m41 364 678-1 30 91-722 3Z" fill="url(#floor)"/>
    <path d="m49 155 330-126 329 122M46 160l667-4M379 29l-2 335m-186-262-7 262M561 98l7 268M49 155l-8 209m667-213 11 212M46 249l667-6" stroke="#8fa18a" stroke-width="3"/><path d="m105 157 9 202m137-202-4 205m193-205 3 206M627 157l6 205M50 155l328-88 330 84" stroke="#b4c2aa"/>
    <path d="m83 276 95-5 3 71-99 1m118-65 146-7-1 70-146 2m212-74 108-6 2 80-112 1" fill="#cedbc1" stroke="#b5c8a8"/><path d="m92 270 16-33 16 21 16-44 22 54m51-2 23-47 17 29 32-57 21 70 24-39 14 40m78-4 13-43 23 27 16-45 22 50 15-22" fill="#acc69e" stroke="#849d79"/>
    <g fill="#839e7f" stroke="#72876c" stroke-width="1.1">
      <path d="M225 277q-24-16-18-35 16 10 18 35-3-47 24-64 4 26-24 64m55-6q-17-23-12-44 17 11 12 44 12-38 36-38-5 26-36 38m205-4q-33-8-40-37 27 3 40 37 1-34 17-52 8 24-17 52"/>
      <path d="M156 268q-24-8-36-26 22-1 36 26-1-44 33-54-1 34-33 54Z"/>
    </g>
    <path d="m514 164 93-3 4 192-95 3Z" fill="#dae2d1"/><path d="m523 173 74-3 3 173-74 3Z" fill="#eaf0e1"/><path d="m525 343 58-14 12-153-72-3" fill="#cad9bf"/><path d="m584 266 10-1m-71-95 5 181"/><path d="m538 113 40-1 2 41-42 1Z" fill="#d0d7c1"/><path d="m545 121 25-1m-24 9h20m-20 10h25" stroke="#7e9574"/>
    <path d="m91 91 56-1 1 86-57 2Z" fill="#e1d9be"/><path d="m101 100 36-1v33l-36 1Z" fill="#d0dcc6"/><path d="m111 110 15-1m-14 10h14m-8 22v20m-5-10h10" stroke="#8b9b7b"/><circle cx="120" cy="162" r="6" fill="#bd9078"/>
    <path d="m276 307 136-2 17 40-167 2Z" fill="url(#wood)"/><path d="m267 347-2 70m156-72 2 71m-151-21 143-1"/><path d="m316 312 41-3 16 26-49 1Z" fill="#ece6d0"/><path d="m321 308 20-2 3 8-20 1Z" fill="#a7b095"/><path d="m328 320 24-1m-21 9 25-1" stroke="#969c84"/>
    <path d="m455 342 115-3 34 54-136 6Z" fill="#87a69b"/><path d="m456 341-14-48-29 1m39 43-12-36-23 1" stroke="#809474" stroke-width="4"/><path d="m468 352 90-3 27 33-107 7Z" fill="#d4dac1"/><ellipse cx="523" cy="369" rx="25" ry="13" stroke="#9da98c"/><circle cx="479" cy="411" r="17" fill="#9fa98f"/><circle cx="584" cy="405" r="17" fill="#9fa98f"/><circle cx="479" cy="411" r="6" fill="#dfdfcc"/><circle cx="584" cy="405" r="6" fill="#dfdfcc"/><path d="m583 389 4 6 8-3" stroke="#eeeeda" stroke-width="4"/>
    <path d="m621 193 93-8 27 20-128 9Z" fill="#8fa683"/><path d="m621 214 1 140m108-144 3 141" stroke="#9b9c78" stroke-width="4"/><path d="m621 214 108-6-1 14q-9 10-18 0-9 11-18 1-8 12-18 1-9 11-18 1-10 12-18 1-9 11-17 1Z" fill="#ede4be"/>
    <path d="M369 426l268-12-24 15-243 6Z" fill="#898d78" opacity=".18" stroke="none"/>
    <path d="M538 280h23v-24h-23Z" fill="#c5aa78"/><circle cx="555" cy="268" r="3" fill="#8e6745"/>
    ${flower(676,303,.86)}
    <ellipse cx="209" cy="375" rx="44" ry="18" fill="#f2f0dd" stroke="#c5c6ad" stroke-dasharray="4 5"/><path d="m260 397-13-17q23-5 26 13Z" fill="#d6c692"/><path d="m247 380 17 13" stroke="#b5a573"/>
    <path d="m564 355 39 22m-61-24 41 26m22 3 8 6m-28-5 9 6" stroke="#b5af8c" stroke-width="5" stroke-dasharray="7 6"/>
    ${plant(95,329,.85)}${plant(391,282,.48)}<path d="m228 76 22 57m-5-65 23 56m194-62-10 65m19-59-7 59" stroke="#f5f7eb" stroke-width="3"/><path d="m65 444 54-4m88 7 53-3m381-2 45 2" stroke="#a2a98e"/>`;
  // Index pins sit beside the exhibits. Leaders point back to the original clues.
  const pins = {
    cafe: [[21,16],[85,23],[54,87],[61,17],[30,89],[7,50]],
    gallery: [[7,15],[92,16],[61,8],[40,89],[64,60],[7,80]],
    greenhouse: [[65,15],[41,51],[8,12],[73,91],[93,31],[19,83]]
  };
  const scenes = {cafe,gallery,greenhouse};
  function scene(name, points) {
    const leaders = points.map(([x,y],i) => {
      const [u,v] = pins[name][i];
      return `<path d="M${u*7.6} ${v*4.8} L${x*7.6} ${y*4.8}" stroke="#6c5741" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${x*7.6}" cy="${y*4.8}" r="4" fill="#7c5339" stroke="#fff8e3"/>`;
    }).join('');
    return `<svg viewBox="0 0 760 480" aria-hidden="true">${defs}${scenes[name]}${leaders}<path d="M20 20h720v450H20Z" fill="url(#grain)" stroke="none"/></svg>`;
  }
  function portrait(id) {
    const coat = ['#9aa988','#86a5ac','#d99979'][id];
    const hair = [
      '<path d="M9 22Q3 4 19 3q18-1 13 22l-4-6-2-8q-5 6-14 6l-1 7z" fill="#735448"/><path d="M11 13q5 0 10-6m1 0q-3 6-9 8" stroke="#b58e69"/>',
      '<path d="M10 22Q4 7 20 5q16 1 10 17l-5-9-12 2Z" fill="#5d5146"/><path d="M7 13Q9 1 24 4q9 2 8 10Z" fill="#80988b"/><path d="M7 14q10-6 27 1-13 4-27-1Z" fill="#637870"/>',
      '<path d="M9 30Q2 3 20 5q17-1 12 25l-5-3-2-14-3 4-2-6-8 7 1 9Z" fill="#956850"/><path d="M6 14Q3 4 20 5q15-5 14 6Z" fill="#be795c"/><path d="m19 5-2-3"/>'
    ][id];
    const glasses = id===0 ? '<circle cx="16" cy="20" r="4"/><circle cx="25" cy="20" r="4"/>' : '';
    return `<svg class="portrait" viewBox="0 0 40 44" aria-hidden="true" style="stroke:#604d41;stroke-width:1.25"><path d="M3 42q1-13 17-14 15 1 17 14" fill="${coat}"/><path d="M15 26v6l5 4 5-4v-6" fill="#f1c49d"/><path d="M10 16Q11 6 21 7q13 1 9 15-1 8-10 9-11-1-10-15Z" fill="#ffdfbe"/>${hair}<path d="M16 19v2m9-2v2m-8 5q4 2 6-1" stroke-width="1.8"/>${glasses}<path d="m13 24 2-.3m10 0 2-.4" stroke="#d68669" stroke-width="2"/><path d="m13 31 7 6 7-6m-7 6v5" stroke="#fff0ce"/></svg>`;

  }
  window.DetectiveArt = {scene,portrait,pins};
})();
