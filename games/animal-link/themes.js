/* A tile's identity and translated label stay independent of its portrait. */
(function (root) {
  'use strict';
  function theme(id, portraits) {
    return {
      id,
      label: id,
      icons: portraits.map(([name, wash]) => ({ id: name, label: name, wash, svg: root.LinkAnimalArt.svg(name) }))
    };
  }
  root.LinkThemes = [
    theme('animals', [
      ['fox', '#f1dcc7'], ['cat', '#dce6e9'], ['rabbit', '#f0dfe4'], ['frog', '#dce4cb'],
      ['chick', '#f0e5c2'], ['bear', '#e8d6c5'], ['panda', '#e7e9e2'], ['owl', '#eee3d1']
    ]),
    theme('fruit', [
      ['apple', '#efddd5'], ['pear', '#e6ebd5'], ['orange', '#f3e4cc'], ['strawberry', '#f3dfe4'],
      ['grapes', '#e7dff0'], ['lemon', '#f3ebcd'], ['peach', '#f3e0d8'], ['cherries', '#eedce0']
    ])
  ];
})(typeof globalThis === 'undefined' ? this : globalThis);
