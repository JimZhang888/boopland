/* Small pencil symbols stay crisp on the page tabs and upgrade cards. */
(function () {
  'use strict';
  const symbols = {
    market: {
      wash: '#e5bc89', shape: 'M3 11 7 4 25 4 29 11q-3 5-6 0-4 5-7 0-4 5-7 0-4 5-6 0Z',
      detail: 'M6 15v12h21V15M10 26v-7h7v7m4-8h3m-12-8 2-6m6 6-1-6'
    },
    map: {
      wash: '#c8d6bd', shape: 'M3 8 12 4l9 3 8-3-1 21-8 4-9-4-8 4Z',
      detail: 'm12 4-1 21m10-18-1 22M6 19q4-7 9-4t10-4'
    },
    caravan: {
      wash: '#d9bb96', shape: 'M3 20V12q1-8 9-8 10-1 12 8v7l2 1-2 4H5Z',
      detail: 'M4 18h20M8 7q3 3 2 10m7-11q3 3 3 11m5 4 6-1M6 26a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm13 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z'
    },
    ledger: {
      wash: '#cfb9a6', shape: 'M8 3h18v25H7q-3-1-2-5L6 6q0-2 2-3Z',
      detail: 'M9 4 8 23h18M6 25h17M13 10h9m-9 5h7'
    },
    guard: {
      wash: '#c4cebd', shape: 'M16 3q6 4 12 5v8q-2 9-12 14Q5 24 4 16V8q6-1 12-5Z',
      detail: 'm10 16 4 5 8-11'
    },
    scout: {
      wash: '#e3c99c', shape: 'M16 3a13 13 0 1 0 .1 0Z',
      detail: 'm21 9-3 10-8 4 3-10Zm-8 4 5 6m-2-15v3m12 9h-3M4 16h3m9 12v-3'
    }
  };
  function symbol(name) {
    const { wash, shape, detail } = symbols[name];
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.45');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    for (const [d, fill] of [[shape, wash], [detail, 'none']]) {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', fill);
      svg.append(path);
    }
    return svg;
  }
  window.CaravanArt = { symbol };
})();
