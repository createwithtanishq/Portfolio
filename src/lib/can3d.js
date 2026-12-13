/*
  First gate for the 3D world: WebGL must exist on a hardware renderer, and the visitor must not have asked
  to save data. Memory is a hint, not a verdict: only very small devices (under 2 GB) are skipped up front.
  The real decision is made by measuring: the world times its own frames, drops resolution when it is slow,
  and hands back to the static drawing if it stays slow or loses its context (see three/World.jsx).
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
    const tiny = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 2;
    const saveData = !!navigator.connection?.saveData;
    cached = !!gl && !software && !tiny && !saveData;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
