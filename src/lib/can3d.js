/*
  Whether this device should run the 3D world: WebGL on a real GPU, at least 4 GB of memory
  and no data saver. Everyone else gets the flat frame, which carries the same content.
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
    const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 4;
    cached = !!gl && !software && !lowMemory && !navigator.connection?.saveData;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
