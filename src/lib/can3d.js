/*
  Gate for the 3D scenes: WebGL must exist on a hardware renderer, and the visitor must not have asked to save
  data. Device memory and frame rate are not used to turn 3D off (a design decision: every device with a GPU
  gets the full scenes). A scene still hands back to its drawn still if the GPU loses its context.
*/
let cached;

export default function can3D() {
  if (cached !== undefined) return cached;
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    const info = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    const software = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
    const saveData = !!navigator.connection?.saveData;
    cached = !!gl && !software && !saveData;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
