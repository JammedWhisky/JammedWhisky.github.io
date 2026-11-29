const probe = document.createElement('canvas');
const context = probe.getContext('webgl2');
if (context) {
  context.getExtension('WEBGL_lose_context')?.loseContext();
  import('./showcase.js');
}
