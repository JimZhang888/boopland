(() => {
  'use strict';
  const shapes = {
    wolf: '<image href="./wolf.webp" x="6" y="6" width="88" height="88"/>',
    spirit: `<image href="./spirit.webp" x="8" y="6" width="84" height="88"/>`,
    guardian: '<image href="./guardian.webp" x="6" y="6" width="88" height="88"/>',
    chest: `<image x="5" y="3" width="90" height="91" preserveAspectRatio="xMidYMid meet" href="./treasure.webp" pointer-events="none"/>`,
    supply: `<image href="./tonic.webp" x="8" y="6" width="84" height="88"/>`,
    exit: `<image href="./portal.webp" x="8" y="6" width="84" height="88"/>`,
    camp: '<image href="./camp.webp" x="6" y="6" width="88" height="88"/>',
    path: `<path d="M30 81q-13-10 9-19 24-11 10-19-15-12 7-24" fill="none" stroke="#aeb79e" stroke-dasharray="3 6"/><path d="m23 49-4-9m4 9 5-7m41 26 1-10m-1 10 7-5M60 84l5-4" stroke="#b2bb9e"/><path d="m35 27 3-5m38 14 4 2" stroke="#c3c9b5"/>`,
    sword: `<path d="m28 77 39-48 13-7-1 17-43 44m-6-19 20 16m-23-4-8 9m-3-4 7 8" fill="#dce0d2" stroke-width="4"/><path d="m41 65 28-32" stroke="#9daa8e" stroke-width="2"/>`,
    shield: `<path d="M23 27q29 5 53-1l-3 36q-2 15-23 25-22-10-25-24Z" fill="#c0cbae" stroke-width="3"/><path d="M32 37q20 2 35-1l-3 26q-4 11-14 16-13-6-15-16Z" fill="none" stroke="#879975"/><path d="m50 44 1 22m-10-11 20-1" stroke="#e8ebda" stroke-width="3"/>`,
    coin: `<circle cx="50" cy="53" r="29" fill="#d9c18e" stroke-width="3"/><ellipse cx="50" cy="53" rx="21" ry="22" fill="none" stroke="#af9768"/><path d="m50 38 2 28m-8-20q15-6 14 4-1 5-12 5-6 7 10 7" fill="none" stroke="#a58e60" stroke-width="3"/>`,
    potion: `<path d="M37 21h25v10l-4 7q20 13 15 36-5 17-24 16-25 0-26-21-3-19 17-31l-3-7Z" fill="#d6b5a6" stroke-width="3"/><path d="M28 57q21 8 42-1v16q-3 13-20 13-20-1-22-17Z" fill="#b68b78" stroke="none"/><path d="M38 20v-7h23v7m-28 8h32" fill="#c5b68c"/><path d="m37 48-4 7m2 9 1 7" stroke="#f4e5d6" stroke-width="4"/>`,
    leaf: `<path d="M24 77Q9 28 77 19q6 55-47 57m-9 10 44-53M37 65l-6-21m19 9 18-2" fill="#ccd5ba" stroke-width="2.5"/>`,
    rune: `<path d="m50 12 27 39-26 38-28-39Z" fill="#d9cea5" stroke-width="2.5"/><path d="m50 29-14 22 15 22 13-22Zm0 0 1 44m-15-22h28" fill="none" stroke="#a59b72"/>`
  };
  const sprites = new Set(['hero', 'slime']);
  window.NineGridArt = (name, className = '') => `<svg class="${className}" viewBox="0 0 100 100" fill="none" stroke="#65715a" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sprites.has(name) ? `<image href="./assets/boop-${name}.webp" x="4" y="3" width="92" height="94"/>` : shapes[name] || shapes.leaf}</svg>`;
})();
