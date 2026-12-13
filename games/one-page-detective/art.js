(() => {
  'use strict';
  // Index pins sit beside the exhibits. Leaders point back to the original clues.
  const pins = {
    cafe: [[21,16],[85,23],[54,87],[61,17],[30,89],[7,50]],
    gallery: [[7,15],[92,16],[61,8],[40,89],[64,60],[7,80]],
    greenhouse: [[65,15],[41,51],[8,12],[73,91],[93,31],[19,83]]
  };
  function scene(name, points) {
    const leaders = points.map(([x,y],i) => {
      const [u,v] = pins[name][i];
      return `<path d="M${u*7.6} ${v*4.8} L${x*7.6} ${y*4.8}" stroke="#513c2c" stroke-width="2.4" stroke-dasharray="4 5"/><circle cx="${x*7.6}" cy="${y*4.8}" r="4" fill="#7c5339" stroke="#fff8e3"/>`;
    }).join('');
    return `<svg viewBox="0 0 760 480" aria-hidden="true">
      <image href="./${name}.webp" width="760" height="480"/>
      <g stroke-linecap="round">${leaders}</g>
    </svg>`;
  }
  // Each row belongs to a case. Witnesses can appear in any order.
  function portrait(id, caseIndex) {
    return `<svg class="portrait" viewBox="0 0 100 100" aria-hidden="true">
      <svg viewBox="${id*100} ${caseIndex*100} 100 100" overflow="hidden">
        <image href="./witnesses.webp" width="300" height="300"/>
      </svg>
    </svg>`;
  }
  window.DetectiveArt = {scene,portrait,pins};
})();
