(() => {
  'use strict';
  // Keep the original shuffle order. The same print moves from the table to the album.
  const ids = ['sandals', 'teapot', 'ferry', 'fan', 'lantern', 'camera',
    'parasol', 'fish', 'key', 'swallow', 'gourd', 'lute'];
  const tones = ['#dfcaa4','#c9d2bf','#c8d5cf','#d8c4ac','#dfc6b9','#c2ccc6',
    '#ddc6b5','#bdd2d0','#d7ceb1','#c4cfd4','#dbcca9','#dbc7b1'];
  const ns = 'http://www.w3.org/2000/svg';
  window.AlbumArt = {
    ids,
    color: id => tones[ids.indexOf(id)],
    picture(id) {
      const index = ids.indexOf(id);
      const svg = document.createElementNS(ns, 'svg');
      // Clip in a square viewport before fitting a rectangular pocket or photo.
      svg.setAttribute('viewBox', '0 0 100 100');
      const crop = document.createElementNS(ns, 'svg');
      crop.setAttribute('viewBox', `${index % 4 * 100} ${Math.floor(index / 4) * 100} 100 100`);
      crop.setAttribute('overflow', 'hidden');
      svg.setAttribute('aria-hidden', 'true');
      const sheet = document.createElementNS(ns, 'image');
      sheet.setAttribute('href', './souvenirs.webp');
      sheet.setAttribute('width', '400');
      sheet.setAttribute('height', '300');
      crop.append(sheet);
      svg.append(crop);
      return svg;
    }
  };
})();
