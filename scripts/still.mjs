// Render the black hole's still picture (src/assets/void-still.webp) from the same shader
// the live version uses (src/blackhole.frag), at time 0, so the live drawing fades in
// seamlessly over it. Run after changing the shader:  npm run still
//
// Needs Google Chrome (or set CHROME to another Chromium-based browser's path).
// Options: npm run still -- <width px, default 480> <WebP quality 0-1, default 0.75> <blur px, default 1>
// The picture is opaque, drawn on black, and the page shows it with screen blending
// (black adds nothing), because a WebP with transparency is about five times bigger.
// It is softened on purpose: it only shows until the live drawing takes over, and a soft
// opaque picture stays tiny (a few KB), small enough for Vite to inline into the CSS.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [width = 480, quality = 0.75, blur = 1] = process.argv.slice(2).map(Number);
const out = join(root, 'src/assets/void-still.webp');
const chromePath =
  process.env.CHROME ||
  {
    win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  }[process.platform] ||
  'google-chrome';

// Draw large (R = 120 px), then scale down: smooth, with no jagged fine detail.
const R = 120;
const bw = 12 * R;
const bh = 7 * R;
const outW = Math.round(width);
const outH = Math.round((outW * 7) / 12);
const frag = readFileSync(join(root, 'src/blackhole.frag'), 'utf8');

const page = `<!doctype html><canvas id="c" width="${bw}" height="${bh}"></canvas><script>
const c = document.getElementById('c');
const gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true });
gl.getExtension('OES_standard_derivatives');
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
  if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
const p = gl.createProgram();
gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}'));
gl.attachShader(p, sh(gl.FRAGMENT_SHADER, ${JSON.stringify(frag)}));
gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.uniform2f(gl.getUniformLocation(p, 'uRes'), ${bw}, ${bh});
gl.uniform1f(gl.getUniformLocation(p, 'uTime'), 0);
gl.viewport(0, 0, ${bw}, ${bh}); gl.drawArrays(gl.TRIANGLES, 0, 3);
const small = document.createElement('canvas'); small.width = ${outW}; small.height = ${outH};
const x = small.getContext('2d', { alpha: false });
x.fillStyle = '#000'; x.fillRect(0, 0, ${outW}, ${outH});
x.imageSmoothingQuality = 'high'; x.filter = 'blur(${blur}px)'; x.drawImage(c, 0, 0, ${outW}, ${outH});
window.result = small.toDataURL('image/webp', ${quality});
</script>`;

const dir = mkdtempSync(join(tmpdir(), 'void-still-'));
const htmlFile = join(dir, 'still.html');
writeFileSync(htmlFile, page);
const port = 9400 + (process.pid % 400);
const chrome = spawn(chromePath, [
  '--headless=new',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${join(dir, 'profile')}`,
  '--no-first-run',
  'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
    } catch {}
  }
  if (!target) throw new Error(`Could not start Chrome at ${chromePath} (set CHROME to its path).`);
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      pending.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Page.navigate', { url: 'file:///' + htmlFile.split('\\').join('/') });
  let data;
  for (let i = 0; i < 50 && !data; i++) {
    await sleep(200);
    const r = await send('Runtime.evaluate', { expression: 'window.result || ""', returnByValue: true });
    data = r.result?.result?.value;
  }
  if (!data?.startsWith('data:image/webp')) throw new Error('The shader did not render (check blackhole.frag).');
  const bytes = Buffer.from(data.split(',')[1], 'base64');
  writeFileSync(out, bytes);
  console.log(`Saved src/assets/void-still.webp: ${outW}×${outH}, ${(bytes.length / 1024).toFixed(1)} KB`);
} finally {
  try {
    ws?.close();
  } catch {}
  chrome.kill();
  await sleep(500);
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {}
}
