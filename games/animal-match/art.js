/* These portraits are shared by the board, the field guide and the results. */
(() => {
  'use strict';
  const names = ['fox', 'cat', 'rabbit', 'frog', 'chick', 'bear'];
  const colors = ['#d68a4c', '#7899b4', '#dc9e92', '#8eaa69', '#dfb354', '#ac92b4'];
  function portrait(type) {
    return `<img src="./assets/${names[type]}.webp" width="192" height="192" alt="" draggable="false">`;
  }
  window.AnimalArt = Object.freeze({ colors, portrait });
})();
