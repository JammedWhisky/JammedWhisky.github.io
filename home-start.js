const canvas = document.querySelector('#home-bg');

function showIntroduction() {
  delete document.documentElement.dataset.sceneReturn;
}

if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  import('./home.js').catch(error => {
    showIntroduction();
    console.error(error);
  });
} else {
  showIntroduction();
}
