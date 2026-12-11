(function () {
  'use strict';
  const ink = '#4c554d';
  const bodies = {
    fold: `<path d="M18 65 14 42 30 17 48 36 66 20 81 45 76 70 59 79 30 77Z" fill="#b8c5cc"/><path d="m14 42 34-6 33 9-22 20-29-1Z" fill="#dce5e4"/><path d="m30 17 3 28 15-9m18-16-8 27 23-2M30 64l8 14m21-13-3 14" fill="none"/><path d="m20 66-4 16 15-6 9-13m27 1 13 14-3-16" fill="#9cadb7"/><path d="m49 47 13 12-13 20-13-20Z" fill="#8fa7ac"/><path d="m49 51 8 8-8 13-8-13Z" fill="none"/><path d="m24 49 5 2m39-1 5-2"/><circle cx="33" cy="48" r="2" fill="${ink}"/><circle cx="62" cy="47" r="2" fill="${ink}"/>`,
    quill: `<path d="m22 62-17-6 13-11-9-13 20 7 9 25Z" fill="#c49a72"/><path d="m30 68-2-34 6-22 17 24 20-20 5 25-9 29-16 9Z" fill="#e0b984"/><path d="m28 34 23 2 25 5-26 22Z" fill="#f6e7ca"/><path d="m34 12 5 25m32-21-13 24M30 68l20-5 17 7m-17-7 1 16" fill="none"/><path d="m29 72-6 11 18-6m17-1 16 5-9-11" fill="#aa805e"/><path d="m68 69 16-30-3 33m-7-11 9 3" fill="#e5c79a"/><path d="m36 46 5 2m17 0 5-2"/><path d="m47 54 5 0-2 3Z" fill="${ink}"/>`,
    thread: `<path d="m26 42-8-24 4-12 11 6 12 29m10 0 9-30 11-5 3 12-9 26" fill="#bac7a6"/><path d="m26 14 11 26m33-26-8 26" fill="none"/><path d="M23 45 40 32 65 36 78 51 70 76 48 82 26 73Z" fill="#d4dbc0"/><path d="m23 45 25 18 30-12M26 73l22-10 22 13m-22-13v19" fill="none"/><circle cx="36" cy="49" r="2" fill="${ink}"/><circle cx="62" cy="48" r="2" fill="${ink}"/><path d="m46 55 5 1-2 4Z" fill="${ink}"/><path d="m25 70-10 6 9 8 18-9" fill="#a4b48d"/><path d="m67 68 15 8-9 9-14-10" fill="#a4b48d"/><path d="m14 62 7-8 15 7-6 10Z" fill="#eae1cd"/><path d="m19 59 13 6m-16-2 13 5m-11-9 12 5" stroke="#7c9272"/>`,
    glow: `<path d="M42 47 27 13 9 26 15 57 36 72 43 60M54 46 72 13 88 27 80 60 59 72 54 61Z" fill="#e8d2a9"/><path d="m27 13 3 39-21-26m6 31 15-5 6 20m36-59-4 40 20-26m-8 33-12-7-9 19" fill="none"/><path d="m39 35 17-1 10 27-12 20-15-2-10-20Z" fill="#e9e3c6"/><path d="m39 35 9 20 8-21m-8 21-9 24m9-24 6 26" fill="none"/><path d="m41 33-7-11m20 10 8-12"/><circle cx="39" cy="48" r="2" fill="${ink}"/><circle cx="56" cy="47" r="2" fill="${ink}"/><path d="m44 62 7-1 3 9-7 4-6-6Z" fill="#c7a55f"/>`,
    cutter: `<path d="m14 67 9-26-6-19 23 10 14-16 10 19 20 5-14 11 9 23-26-9-15 15Z" fill="#9b9c94"/><path d="m23 41 27 11 14-17m-14 17 3 13-15 15m12-28 20-1" fill="none"/><path d="m29 42 9 5m20-3 9-4" stroke="#f6eee0" stroke-width="4"/><path d="m19 66-9 17 22-7m34-7 17 12-5-16" fill="#727c76"/>`,
    blot: `<path d="M13 67 20 53 17 37 31 25 42 30 55 19 68 31 70 45 83 60 75 77 53 71 35 80 21 74Z" fill="#a4a4af"/><path d="m25 58 12 7 16-5 16 5m-37-26 9 3m14-5 10 1" fill="none"/><circle cx="37" cy="43" r="3" fill="#f1eee2"/><circle cx="59" cy="41" r="3" fill="#f1eee2"/><path d="m43 53 10-2" stroke="#ece9dc"/><path d="m21 32 12-6 10 8m16 31 13 5-5 7" fill="none" opacity=".6"/>`,
    wisp: `<path d="m45 34-26-18-6 20 13 19-17 12 19 12 20-19 21 18 18-15-19-14 15-18-13-18-20 21Z" fill="#b4b5b7"/><path d="m19 16 7 39 22 5 20-11 2-36m-44 42 2 24m40-30 1 29" fill="none"/><path d="m41 32 14 2 7 20-12 22-13-23Z" fill="#d2cebe"/><path d="m42 45 3 2m8-1 4-2" stroke-width="3"/>`,
    boss: `<path d="m10 70 7-31 10-13 6-20 15 14L64 6l6 20 11 13 7 34-26-7-15 19-15-17Z" fill="#a4a49a"/><path d="m17 39 30 12 34-12-14 25-20-13-15 17Z" fill="#c5c1ae"/><path d="m27 26 21 7 22-7-6-20-16 14L33 6Z" fill="#dfc990"/><path d="m27 26 20 9 23-9m-23 9v16m-30-12 15 29m49-29-14 25" fill="none"/><path d="m30 45 9 4m16-1 10-4" stroke="#f6f0de" stroke-width="4"/><path d="m42 61 11 0-6 9Z" fill="#6e776e"/>`
  };
  const scoring = {
    fold: 'm20 43 22-4m14 1 18 5m-8 16 8-7',
    quill: 'm32 38 15 2m8 0 16 3M31 59l8 4m23 6 5-5',
    thread: 'm29 44 10 8m18 4 12-4m-41 16 14-4m24-45-4 14',
    glow: 'm13 28 14 19m58-18L74 46m-28 8 3 6',
    boss: 'm24 39 17 6m15 0 17-6m-37-18 8 6m8 0 8-8'
  };
  window.BeastArt = {
    svg(kind, extra = '') {
      const crease = scoring[kind]
        ? `<path d="${scoring[kind]}" fill="none" stroke="#fff9e6" stroke-width="1.45" stroke-linecap="round" opacity=".83"/>`
        : '';
      return `<svg class="beast-art ${extra}" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><ellipse cx="48" cy="84" rx="32" ry="5" fill="#797052" opacity=".17"/><g stroke="${ink}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${bodies[kind] || bodies.fold}</g>${crease}<path d="m21 88 12 1m25-1 13-1M8 46l-2 7m81-5 3 7" stroke="#70796c" stroke-width=".7" opacity=".3" fill="none"/></svg>`;
    },
    terrain(k) {
      const paths = {
        '#': '<path d="m8 37 11-25 21-4 11 28-18 9Z" fill="#d9d8c5"/><path d="m19 12 14 33 7-37m-32 29 25 8"/><path d="m21 18 6 13m-3-14 5 12" opacity=".5"/>',
        i: '<path d="M8 25q9-10 20-9t22 9q7 8-5 13t-26 4Q2 39 8 25" fill="#ccd0d6"/><path d="m17 29 11-3m7 8 8-3M11 35l8 2" stroke="#9a9fa8"/>',
        c: '<path d="M13 45V24m8 20V17m10 28V23m10 19V16"/><path d="M13 31Q-1 21 9 17q13 3 4 14m8-7Q12 12 24 9q8 8-3 15m10 12Q18 26 29 19q13 3 2 17m10-11Q30 11 43 8q10 7-2 17" fill="#c4d4b7"/>',
        n: '<ellipse cx="29" cy="34" rx="22" ry="12" fill="#d6dfc5"/><path d="M12 31q18 12 36 0m-33 8 9 3m4-14 5 13m-13-21 3 8m14-7-2 8" stroke="#8b9a7c"/><path d="m20 26 6-12 8 13-8 8Z" fill="#e5e7cb"/>'
      };
      return paths[k] ? `<svg class="terrain-art" viewBox="0 0 60 54" aria-hidden="true"><g stroke="#7b8474" stroke-width="1.1" fill="none" stroke-linejoin="round">${paths[k]}</g></svg>` : '';
    }
  };
})();
