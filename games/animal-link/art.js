/* Original colored-pencil orchard and woodland portraits. */
(function (root) {
  'use strict';
  function svg(id) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"><image href="./portraits/${id}.webp" width="100" height="100" /></svg>`;
  }
  root.LinkAnimalArt = Object.freeze({ svg });
})(typeof globalThis === 'undefined' ? this : globalThis);
