/** Decide once whether this device gets live WebGL or the still-image fallback. */
export const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

function hasWebGL2() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
const lowEnd = (navigator.hardwareConcurrency ?? 8) < 4 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) < 3;

/** `?lite` forces the fallback, `?full` forces WebGL; useful for testing. */
export const canRun3D = params?.has("full") ? true : !params?.has("lite") && !reducedMotion && !lowEnd && hasWebGL2();
