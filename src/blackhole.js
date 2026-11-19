/**
 * The black hole, drawn live. A WebGL shader (blackhole.frag) paints the glowing disk of
 * gas flowing around the hole into a canvas inside .void, then fades it in over the still
 * picture of the same scene (.void-still) that shows at page load. main.js loads this on
 * the visitor's first interaction, like the 3D shapes, so it never slows the first load.
 *
 * Kept cheap: drawn at reduced resolution (the soft look is intended), at most 30 frames
 * a second, and paused while the tab is hidden. With `still` (reduced motion) it draws a
 * single frame. Without WebGL, or with software-only WebGL, it returns null and the still
 * picture stays.
 */
import FRAG from './blackhole.frag?raw';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
const FRAME_MS = 1000 / 30;
const MAX_WIDTH = 900; // canvas pixels across the whole box (low on purpose: it blurs)

export function startBlackHole(box, { still = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'void__live';
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  gl.getExtension('OES_standard_derivatives'); // the shader smooths fine detail with it

  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);

  let alive = true;
  let raf = 0;
  let last = 0;
  let t0 = 0;
  let width = 0;
  let height = 0;
  let resizeTimer = 0;
  let uRes = null;
  let uTime = null;

  // Size the canvas to the box, at reduced resolution. Returns true if the size changed.
  const fit = () => {
    const rect = box.getBoundingClientRect();
    const scale = Math.min(Math.min(window.devicePixelRatio || 1, 1.5) * 0.45, MAX_WIDTH / rect.width);
    const w = Math.max(1, Math.round(rect.width * scale));
    const h = Math.max(1, Math.round(rect.height * scale));
    if (w === width && h === height) return false;
    canvas.width = width = w;
    canvas.height = height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
    return true;
  };

  const draw = (now) => {
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (now - last < FRAME_MS - 2) return;
    last = now;
    draw(now);
  };

  const onVisibility = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (alive && !document.hidden) raf = requestAnimationFrame(loop);
  };

  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (fit() && still) draw(t0);
    }, 150);
  };

  const onLost = (e) => {
    e.preventDefault();
    destroy();
  };

  function begin() {
    if (!alive) return;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (import.meta.env.DEV) console.warn('Black hole shader failed:', gl.getProgramInfoLog(program));
      destroy();
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    uRes = gl.getUniformLocation(program, 'uRes');
    uTime = gl.getUniformLocation(program, 'uTime');

    box.appendChild(canvas);
    fit();
    t0 = performance.now();
    draw(t0); // time 0: the same frame as the still picture, so the fade is seamless
    requestAnimationFrame(() => document.documentElement.classList.add('void-live'));

    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onLost);
    if (!still) {
      document.addEventListener('visibilitychange', onVisibility);
      onVisibility();
    }
  }

  function destroy() {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(raf);
    clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    document.documentElement.classList.remove('void-live');
    canvas.remove();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  // Let the browser compile the shader in the background where it can, so the page
  // doesn't stall on the first frame.
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  if (parallel) {
    const wait = () => {
      if (!alive) return;
      if (gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) begin();
      else setTimeout(wait, 50);
    };
    wait();
  } else {
    begin();
  }

  return { destroy };
}
