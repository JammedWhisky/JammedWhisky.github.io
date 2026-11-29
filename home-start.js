const canvas = document.querySelector('#home-bg');
if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  import('./home.js');
}
