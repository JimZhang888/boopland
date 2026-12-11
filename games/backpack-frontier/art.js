(() => {
  'use strict';

  const source = type => 'assets/gear/' + type + '.webp';

  function icon(type) {
    return '<img class="item-icon" src="' + source(type) + '" width="152" height="152" alt="" draggable="false">';
  }

  window.FrontierArt = { source, icon };
})();
