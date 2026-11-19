/**
 * The travelling shapes.
 *
 * One main shape follows the visitor down the page. It docks in a slot in every
 * section (the [data-stone-anchor] elements in index.html), and each slot names its
 * own shape with data-stone-shape: the stone (a nod to Palawan's limestone islands),
 * an octahedron, a cube, a pyramid, a dodecahedron, a ring.
 *
 * A few smaller shapes keep it company. They roam the free space (the empty bands,
 * the free lane on wide screens, around the hero stone) and the glass cards, which
 * blur whatever drifts behind them.
 *
 * Scrolling discombobulates everything: while you scroll, each shape breaks into its
 * faces, with thin lines keeping neighbouring shards connected, and the small shapes
 * set off for new spots. The moment you stop, every shape re-forms where it stopped,
 * even behind a card.
 *
 * How it stays light:
 *  - one fixed canvas behind the content; every shape shares two shader programs, and
 *    the shatter runs in the vertex shader, so the CPU only updates a few uniforms
 *  - devicePixelRatio capped at 1.75, render loop paused while the tab is hidden,
 *    and every other frame skipped while nothing is moving
 *  - loaded with a dynamic import on first interaction (see main.js)
 * main.js decides whether to load it at all: reduced motion, low-power devices and
 * software-only WebGL keep the static SVG in the hero instead.
 */
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  IcosahedronGeometry,
  OctahedronGeometry,
  TetrahedronGeometry,
  DodecahedronGeometry,
  BoxGeometry,
  TorusGeometry,
  BufferGeometry,
  BufferAttribute,
  Float32BufferAttribute,
  ShaderMaterial,
  Mesh,
  LineSegments,
  Group,
  Color,
  Vector3,
  DoubleSide,
} from 'three';

// Palette (three converts these sRGB colors to linear for lighting).
const STONE = '#e6e7eb'; // off-white, never pure white
const SKY = '#ffffff';
const BLUE = '#000066';
const PINK = '#ff2e97';
const LINE = '#f4f4f2';

const FOV = 30;
const CAMERA_Z = 10;
const SPREAD = 1.5; // how far shards travel from the core, in shape radii
const RADIUS = 1.12; // every shape is scaled to this radius, so slots size them alike
const LANE_MIN_WIDTH = 1024; // matches the stone lane in styles.css
const BEHIND_CARD_ALPHA = 0.55; // small shapes behind a glass card show at this strength

/* ---------------------------------------------------------------- shapes */

/** Seeded random, so the shapes and their shards look the same on every visit. */
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const keyOf = (x, y, z) => `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;

/** The stone: push each corner in or out a little; shared corners move together. */
function roughen(geo) {
  const rand = seeded(11);
  const pos = geo.attributes.position;
  const offsets = new Map();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = keyOf(x, y, z);
    if (!offsets.has(k)) offsets.set(k, 1 + (rand() * 2 - 1) * 0.13);
    const f = offsets.get(k);
    pos.setXYZ(i, x * f, y * f * 0.9, z * f);
  }
  return geo;
}

/**
 * Split every triangle into four, keeping faces flat (no rounding), so crisp shapes
 * like the octahedron break into enough shards to read as a cloud.
 */
function subdivide(geo, times) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  for (let t = 0; t < times; t++) {
    const p = g.attributes.position;
    const out = [];
    const v = (i) => [p.getX(i), p.getY(i), p.getZ(i)];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    for (let i = 0; i < p.count; i += 3) {
      const a = v(i);
      const b = v(i + 1);
      const c = v(i + 2);
      const ab = mid(a, b);
      const bc = mid(b, c);
      const ca = mid(c, a);
      out.push(...a, ...ab, ...ca, ...ab, ...b, ...bc, ...ca, ...bc, ...c, ...ab, ...bc, ...ca);
    }
    g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(out, 3));
  }
  return g;
}

/** Keep only positions (no index, normals or UVs) and scale to the shared radius. */
function prepare(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const clean = new BufferGeometry();
  const pos = g.attributes.position.clone();
  let max = 0;
  for (let i = 0; i < pos.count; i++) {
    max = Math.max(max, Math.hypot(pos.getX(i), pos.getY(i), pos.getZ(i)));
  }
  const s = RADIUS / max;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) * s, pos.getY(i) * s, pos.getZ(i) * s);
  clean.setAttribute('position', pos);
  return clean;
}

/** The shape set. A slot picks one with data-stone-shape="cube" (default: stone). */
const SHAPES = {
  stone: () => roughen(new IcosahedronGeometry(1, 1)), // 80 faces
  octahedron: () => subdivide(new OctahedronGeometry(1, 0), 2), // 128
  cube: () => new BoxGeometry(1, 1, 1, 3, 3, 3), // 108
  pyramid: () => subdivide(new TetrahedronGeometry(1, 0), 2), // 64
  dodecahedron: () => subdivide(new DodecahedronGeometry(1, 0), 1), // 144
  ring: () => new TorusGeometry(0.72, 0.3, 6, 14).rotateX(0.5), // 168
};
const SHAPE_NAMES = Object.keys(SHAPES);

/**
 * Turn a shape into loose triangles, each with what the shader needs to fly it apart:
 * its centre, a direction to travel, a spin axis and speed, and its flat normal.
 * Also builds the "plexus" lines: one line between the centres of every pair of faces
 * that share an edge, so neighbouring shards stay visibly connected.
 */
function buildShards(source, seed) {
  const rand = seeded(seed);
  const geo = prepare(source);
  const pos = geo.attributes.position;
  const count = pos.count;
  const faces = count / 3;
  const aCentroid = new Float32Array(count * 3);
  const aDir = new Float32Array(count * 3);
  const aSpin = new Float32Array(count * 4);
  const aNormalF = new Float32Array(count * 3);
  const faceCentroid = [];
  const faceDir = [];
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const n = new Vector3();
  const e1 = new Vector3();
  const e2 = new Vector3();

  for (let f = 0; f < faces; f++) {
    a.fromBufferAttribute(pos, f * 3);
    b.fromBufferAttribute(pos, f * 3 + 1);
    c.fromBufferAttribute(pos, f * 3 + 2);
    const centre = new Vector3().add(a).add(b).add(c).divideScalar(3);
    // three's shapes wind counter-clockwise, so this normal already points outward.
    n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();

    // Fly mostly outward, with some scatter, at uneven distances.
    const out = centre.lengthSq() > 1e-6 ? centre.clone().normalize() : n.clone();
    const dir = out
      .add(new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.9))
      .normalize()
      .multiplyScalar(0.6 + rand() * 0.8);
    const axis = new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    const speed = (rand() * 2 - 1) * 3.2;

    for (let v = 0; v < 3; v++) {
      const i = f * 3 + v;
      aCentroid.set([centre.x, centre.y, centre.z], i * 3);
      aDir.set([dir.x, dir.y, dir.z], i * 3);
      aSpin.set([axis.x, axis.y, axis.z, speed], i * 4);
      aNormalF.set([n.x, n.y, n.z], i * 3);
    }
    faceCentroid.push(centre);
    faceDir.push(dir);
  }

  geo.setAttribute('aCentroid', new BufferAttribute(aCentroid, 3));
  geo.setAttribute('aDir', new BufferAttribute(aDir, 3));
  geo.setAttribute('aSpin', new BufferAttribute(aSpin, 4));
  geo.setAttribute('aNormalF', new BufferAttribute(aNormalF, 3));

  // Faces that share an edge are neighbours: connect their centres.
  const edgeFaces = new Map();
  for (let f = 0; f < faces; f++) {
    const keys = [0, 1, 2].map((v) => keyOf(pos.getX(f * 3 + v), pos.getY(f * 3 + v), pos.getZ(f * 3 + v)));
    for (const [p, q] of [
      [0, 1],
      [1, 2],
      [2, 0],
    ]) {
      const edge = [keys[p], keys[q]].sort().join('|');
      if (!edgeFaces.has(edge)) edgeFaces.set(edge, []);
      edgeFaces.get(edge).push(f);
    }
  }
  const pairs = [...edgeFaces.values()].filter((list) => list.length === 2);

  const lineCentroid = new Float32Array(pairs.length * 6);
  const lineDir = new Float32Array(pairs.length * 6);
  const lineTint = new Float32Array(pairs.length * 2);
  pairs.forEach(([f, g], i) => {
    lineCentroid.set([...faceCentroid[f].toArray(), ...faceCentroid[g].toArray()], i * 6);
    lineDir.set([...faceDir[f].toArray(), ...faceDir[g].toArray()], i * 6);
    const tint = rand() < 0.16 ? 0.75 : 0; // a few lines carry a touch of pink
    lineTint.set([tint, tint], i * 2);
  });
  const lines = new BufferGeometry();
  lines.setAttribute('position', new BufferAttribute(lineCentroid.slice(), 3));
  lines.setAttribute('aCentroid', new BufferAttribute(lineCentroid, 3));
  lines.setAttribute('aDir', new BufferAttribute(lineDir, 3));
  lines.setAttribute('aTint', new BufferAttribute(lineTint, 1));

  return { geo, lines };
}

/* ---------------------------------------------------------------- shaders */

const shardVertex = /* glsl */ `
  uniform float uShatter;
  uniform float uSpread;
  attribute vec3 aCentroid;
  attribute vec3 aDir;
  attribute vec4 aSpin;
  attribute vec3 aNormalF;
  varying vec3 vNormal;
  varying vec3 vWorld;

  vec3 rotateAxis(vec3 v, vec3 axis, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
  }

  void main() {
    float s = uShatter;
    float angle = s * aSpin.w;
    vec3 local = rotateAxis(position - aCentroid, aSpin.xyz, angle) * (1.0 - 0.3 * s);
    vec3 p = aCentroid + aDir * s * uSpread + local;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * rotateAxis(aNormalF, aSpin.xyz, angle));
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const shardFragment = /* glsl */ `
  uniform vec3 uStone;
  uniform vec3 uSky;
  uniform vec3 uGround;
  uniform vec3 uKeyDir;
  uniform float uKey;
  uniform vec3 uGlowPos;
  uniform vec3 uGlow;
  uniform float uGlowRange;
  uniform float uAlpha;
  varying vec3 vNormal;
  varying vec3 vWorld;

  void main() {
    vec3 n = normalize(vNormal);
    if (!gl_FrontFacing) n = -n;
    vec3 ambient = mix(uGround, uSky, n.y * 0.5 + 0.5);
    float key = max(dot(n, uKeyDir), 0.0);
    vec3 toGlow = uGlowPos - vWorld;
    float d2 = dot(toGlow, toGlow) / (uGlowRange * uGlowRange);
    float glow = max(dot(n, normalize(toGlow)), 0.0) / (1.0 + d2 * 2.0);
    vec3 color = uStone * (ambient + uKey * key) + uGlow * glow;
    gl_FragColor = vec4(color, uAlpha);
    #include <colorspace_fragment>
  }
`;

const lineVertex = /* glsl */ `
  uniform float uShatter;
  uniform float uSpread;
  attribute vec3 aCentroid;
  attribute vec3 aDir;
  attribute float aTint;
  varying float vTint;

  void main() {
    vTint = aTint;
    vec3 p = aCentroid + aDir * uShatter * uSpread;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const lineFragment = /* glsl */ `
  uniform vec3 uLine;
  uniform vec3 uPink;
  uniform float uLineAlpha;
  varying float vTint;

  void main() {
    gl_FragColor = vec4(mix(uLine, uPink, vTint), uLineAlpha);
    #include <colorspace_fragment>
  }
`;

/* ---------------------------------------------------------------- helpers */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const shapeOf = (el) => (el.dataset.stoneShape in SHAPES ? el.dataset.stoneShape : 'stone');
const pickOther = (name) => {
  const others = SHAPE_NAMES.filter((n) => n !== name);
  return others[Math.floor(Math.random() * others.length)];
};

/* ---------------------------------------------------------------- main */

export function initHero3D({ anchors, onReady, onFail } = {}) {
  if (!anchors?.length) return { destroy() {} };

  let renderer;
  try {
    renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
      // Refuse software-rendered WebGL (no GPU, or a blocklisted one): every frame
      // would run on the CPU, so those devices keep the static SVG instead.
      failIfMajorPerformanceCaveat: true,
    });
  } catch (err) {
    onFail?.(err);
    return { destroy() {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'stone-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  // Lighting and colour every shape shares.
  const look = {
    uSpread: { value: SPREAD },
    uStone: { value: new Color(STONE) },
    uSky: { value: new Color(SKY).multiplyScalar(0.32) },
    uGround: { value: new Color(BLUE).multiplyScalar(0.35) },
    uKeyDir: { value: new Vector3(-3, 4, 5).normalize() },
    uKey: { value: 0.85 },
    uGlow: { value: new Color(PINK).multiplyScalar(1.45) },
    uLine: { value: new Color(LINE) },
    uPink: { value: new Color(PINK) },
  };

  // Each shape's shards and lines are built once and shared by every actor.
  const geos = {};
  SHAPE_NAMES.forEach((name, i) => (geos[name] = buildShards(SHAPES[name](), 11 + i * 7)));

  /**
   * An actor is one shape on screen: its own position, shatter and opacity, and one
   * mesh per shape it can become (only the current one, or two while swapping, draw).
   */
  const actors = [];
  const createActor = () => {
    const group = new Group();
    scene.add(group);
    const own = { uShatter: { value: 1 }, uGlowPos: { value: new Vector3() }, uGlowRange: { value: 1 } };
    const parts = {};
    for (const name of SHAPE_NAMES) {
      const shardMaterial = new ShaderMaterial({
        uniforms: { ...look, ...own, uAlpha: { value: 0 } },
        vertexShader: shardVertex,
        fragmentShader: shardFragment,
        side: DoubleSide,
        transparent: true,
      });
      const lineMaterial = new ShaderMaterial({
        uniforms: { ...look, ...own, uLineAlpha: { value: 0 } },
        vertexShader: lineVertex,
        fragmentShader: lineFragment,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new Mesh(geos[name].geo, shardMaterial);
      const link = new LineSegments(geos[name].lines, lineMaterial);
      // The shader moves vertices far from the original bounds, so skip culling.
      mesh.frustumCulled = false;
      link.frustumCulled = false;
      // Left visible so the background shader compile includes them; draw() sets the
      // real visibility on every frame.
      group.add(mesh, link);
      parts[name] = { mesh, link, shardMaterial, lineMaterial, weight: 0 };
    }
    const actor = { group, own, parts };
    actors.push(actor);
    return actor;
  };

  /** Blend an actor toward showing `name` (the old shape fades as the new one appears). */
  const blendShape = (actor, name, rate) => {
    for (const [n, part] of Object.entries(actor.parts)) {
      part.weight += ((n === name ? 1 : 0) - part.weight) * rate;
    }
  };

  /** Draw an actor at a screen position (px) and size (px). */
  const draw = (actor, { x, y, size, shatter, alpha, rotX, rotY }) => {
    // Snap shut once nearly whole, so no hairline cracks linger between faces.
    const s = shatter < 0.03 ? 0 : clamp(shatter, 0, 1);
    // The core shrinks as it scatters, so the shard cloud stays about as wide as the shape.
    const scale = ((size * 0.5 * pxToWorld) / RADIUS) * (1 - 0.45 * s);
    actor.group.position.set((x - W / 2) * pxToWorld, (H / 2 - y) * pxToWorld, 0);
    actor.group.scale.setScalar(scale);
    actor.group.rotation.set(rotX, rotY, 0);
    actor.own.uShatter.value = s;
    actor.own.uGlowPos.value.set(2.1 * scale, -2.3 * scale, 2.2 * scale).add(actor.group.position);
    actor.own.uGlowRange.value = 1.7 * scale;
    for (const part of Object.values(actor.parts)) {
      const w = clamp(part.weight, 0, 1);
      const on = w > 0.002 && alpha > 0.002;
      part.mesh.visible = on;
      part.link.visible = on;
      // Shards turn see-through as they scatter, so text they pass behind stays readable.
      part.shardMaterial.uniforms.uAlpha.value = alpha * w * (1 - 0.55 * s);
      part.lineMaterial.uniforms.uLineAlpha.value = alpha * w * 0.5 * smooth(0.05, 0.5, s);
    }
  };

  const main = createActor();

  /* ---------- Layout: slots, free zones and cards ---------- */

  let W = 1;
  let H = 1;
  let pxToWorld = 1;
  let slots = [];
  let zones = []; // { x0, y0, x1, y1, card } in page coordinates

  const pageRect = (el) => {
    const r = el.getBoundingClientRect();
    return { x0: r.left, x1: r.right, y0: r.top + window.scrollY, y1: r.bottom + window.scrollY };
  };

  const measure = () => {
    W = document.documentElement.clientWidth || window.innerWidth;
    H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    pxToWorld = (2 * CAMERA_Z * Math.tan(((FOV / 2) * Math.PI) / 180)) / H;
    const y0 = window.scrollY;
    slots = anchors
      .filter((el) => el.offsetParent !== null)
      .map((el) => {
        const r = el.getBoundingClientRect();
        // data-stone-anchor="0.6" draws the shape at 60% of the slot's size.
        const factor = parseFloat(el.dataset.stoneAnchor) || 1;
        return {
          x: r.left + r.width / 2,
          y: r.top + y0 + r.height / 2,
          size: Math.min(r.width, r.height) * factor,
          shape: shapeOf(el),
        };
      });

    // Where the small shapes may stop. Free space holds no text at all; on cards the
    // glass blurs them and they show at reduced strength, so the text stays readable.
    zones = [];
    const pad = 10;
    const hero = document.getElementById('hero-visual');
    if (hero) {
      const r = pageRect(hero);
      zones.push({ x0: Math.max(r.x0, pad), x1: Math.min(r.x1, W - pad), y0: r.y0 + pad, y1: r.y1 - pad, card: false });
    }
    const wrap = document.querySelector('main > section:not(.hero) > .wrap');
    const edge = wrap ? wrap.getBoundingClientRect() : { left: pad, right: W - pad };
    document.querySelectorAll('main > section:not(.hero)').forEach((section) => {
      const r = pageRect(section);
      const cs = getComputedStyle(section);
      const top = parseFloat(cs.paddingTop);
      const bottom = parseFloat(cs.paddingBottom);
      zones.push({ x0: edge.left, x1: edge.right, y0: r.y0 + pad, y1: r.y0 + top - pad, card: false }); // top band
      zones.push({ x0: edge.left, x1: edge.right, y0: r.y1 - bottom + pad, y1: r.y1 - pad, card: false }); // bottom gap
      const slot = section.querySelector('.stone-slot');
      if (slot && W >= LANE_MIN_WIDTH) {
        const s = slot.getBoundingClientRect();
        zones.push({ x0: s.left, x1: s.right, y0: r.y0 + top, y1: r.y1 - bottom, card: false }); // free lane
      }
    });
    document
      .querySelectorAll('.shift__col, .step, .contact__panel, .case__intro, .case__details')
      .forEach((el) => zones.push({ ...pageRect(el), card: true }));
  };

  /**
   * Where the main shape should be at a given scroll position, and which shape it is.
   * Docked: it rides with its slot while the slot is between 62% and 26% of the
   * screen height; past that it heads for the next slot.
   *
   * Wide screens: it travels down through the current section's free lane (the side
   * its cards keep clear), and crosses to the next section's side only inside that
   * section's free top band, so it never passes over text. The sides alternate, so it
   * zigzags down the page, and it becomes the next slot's shape halfway.
   * Phones have no lane: it fades where it is, and the next one assembles in its own
   * slot, so nothing flies over the content.
   * Shattering is separate: scrolling breaks it apart, stopping re-forms it.
   */
  const target = (sy) => {
    const dockTop = 0.26 * H;
    const dockBottom = 0.62 * H;
    const laneMode = W >= LANE_MIN_WIDTH;
    const last = slots.length - 1;

    for (let i = 0; i < last; i++) {
      const A = slots[i];
      const B = slots[i + 1];
      const leave = A.y - dockTop; // slot i starts to leave
      const arrive = B.y - dockBottom; // slot i+1 is in place
      if (sy <= leave) return { x: A.x, y: A.y - sy, size: A.size, fade: 1, key: i, shape: A.shape };
      if (sy < arrive) {
        const p = (sy - leave) / (arrive - leave);
        if (laneMode) {
          const docY = lerp(A.y, B.y, p);
          const cross = smooth(B.y - B.size * 0.7, B.y - B.size * 0.1, docY);
          return {
            x: lerp(A.x, B.x, cross),
            y: docY - sy,
            size: lerp(A.size, B.size, cross),
            fade: 1,
            key: 'lane',
            shape: p < 0.5 ? A.shape : B.shape,
          };
        }
        // Phones: fade out at A, then assemble at B. The switch happens while invisible.
        const atB = p >= 0.5;
        const S = atB ? B : A;
        const fade = atB ? smooth(0.5, 0.62, p) : 1 - smooth(0.38, 0.5, p);
        return { x: S.x, y: S.y - sy, size: S.size, fade, key: atB ? i + 1 : i, shape: S.shape };
      }
    }
    const L = slots[last];
    return { x: L.x, y: L.y - sy, size: L.size, fade: 1, key: last, shape: L.shape };
  };

  /* ---------- The small shapes ---------- */

  const satCount = window.innerWidth >= LANE_MIN_WIDTH ? 4 : 3;
  const sats = Array.from({ length: satCount }, (_, i) => ({
    actor: createActor(),
    shape: SHAPE_NAMES[(i * 2 + 1) % SHAPE_NAMES.length],
    live: false,
    wait: 0.5 + i * 0.35, // seconds before it first appears
    x: 0, // page coordinates
    y: 0,
    tx: 0, // where it is heading
    ty: 0,
    size: 0,
    card: false,
    alpha: 0,
    shatter: 1,
    armed: false,
    delay: 0,
    spin: Math.random() * 6,
    spinSpeed: 0.2 + Math.random() * 0.35,
    tilt: 0.2 + Math.random() * 1.1,
    bob: Math.random() * 6.28,
  }));

  /** Choose a random stopping spot that is on screen, in a zone, and clear of the others. */
  const pickSpot = (sat, sy, mainPos) => {
    const base = W >= LANE_MIN_WIDTH ? clamp(W * 0.05, 48, 92) : 46;
    const size = base * (0.75 + Math.random() * 0.6);
    const r = size * 0.6;
    const top = sy + H * 0.14; // below the nav
    const bottom = sy + H * 0.92;
    const options = zones
      .map((z) => ({ z, y0: Math.max(z.y0, top), y1: Math.min(z.y1, bottom) }))
      .filter((o) => o.y1 - o.y0 >= 2 * r && o.z.x1 - o.z.x0 >= 2 * r);
    if (!options.length) return null;
    const weights = options.map((o) => (o.y1 - o.y0) * (o.z.x1 - o.z.x0));
    const total = weights.reduce((sum, w) => sum + w, 0);
    const keepOut = [
      ...slots.map((s) => ({ x: s.x, y: s.y, r: s.size * 0.6 })),
      { x: mainPos.x, y: mainPos.y, r: mainPos.size * 0.7 },
      ...sats.filter((o) => o !== sat && o.live).map((o) => ({ x: o.tx, y: o.ty, r: o.size * 0.7 })),
    ];
    for (let attempt = 0; attempt < 18; attempt++) {
      let pick = Math.random() * total;
      let k = 0;
      while (pick > weights[k] && k < options.length - 1) pick -= weights[k++];
      const { z, y0, y1 } = options[k];
      const x = z.x0 + r + Math.random() * (z.x1 - z.x0 - 2 * r);
      const y = y0 + r + Math.random() * (y1 - y0 - 2 * r);
      if (keepOut.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r)) return { x, y, size, card: z.card };
    }
    return null;
  };

  /* ---------- Input: pointer lean and scroll energy ---------- */

  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  let lastInput = performance.now();
  const onPointer = (e) => {
    lean.tx = (e.clientX / window.innerWidth) * 2 - 1;
    lean.ty = (e.clientY / window.innerHeight) * 2 - 1;
    lastInput = performance.now();
  };
  const onScroll = () => (lastInput = performance.now());
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);
  window.addEventListener('resize', measure);
  measure();

  /* ---------- Loop ---------- */

  const start = target(window.scrollY);
  const cur = { ...start, shatter: 1 }; // arrive as shards and assemble on load
  main.parts[start.shape].weight = 1;
  let spin = 0;
  let born = performance.now();
  let last = born;
  let lastScroll = window.scrollY;
  let lastScrollAt = 0;
  let heat = 0; // scroll energy: rises while scrolling, fades once you stop
  let first = true;
  let skip = false;

  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    // Scroll energy: everything shatters while you scroll and re-forms when you stop.
    const sy = window.scrollY;
    const moved = Math.abs(sy - lastScroll);
    lastScroll = sy;
    if (moved > 0.5) {
      heat = Math.min(1, heat + moved / (0.16 * H));
      lastScrollAt = now;
    } else if (now - lastScrollAt > 120) {
      heat *= Math.exp(-dt * 7); // stopped: re-form in about half a second
    }

    /* Main shape */
    const t = target(sy);
    // Phones swap slots while the shape is invisible: jump there instead of sliding.
    if (t.key !== cur.key) {
      if (typeof t.key === 'number' && typeof cur.key === 'number') {
        cur.x = t.x;
        cur.y = t.y;
        cur.size = t.size;
      }
      cur.key = t.key;
    }
    const follow = 1 - Math.exp(-dt * 12);
    cur.x += (t.x - cur.x) * follow;
    cur.y += (t.y - cur.y) * follow;
    cur.size += (t.size - cur.size) * follow;
    cur.shatter += (heat - cur.shatter) * (1 - Math.exp(-dt * 8));
    cur.fade += (t.fade - cur.fade) * (1 - Math.exp(-dt * 16));
    blendShape(main, t.shape, 1 - Math.exp(-dt * 10));

    /* Small shapes */
    const mainPos = { x: cur.x, y: cur.y + sy, size: cur.size };
    let satsBusy = false;
    for (const sat of sats) {
      if (!sat.live) {
        sat.wait -= dt;
        if (sat.wait <= 0) {
          const spot = pickSpot(sat, sy, mainPos);
          if (spot) {
            Object.assign(sat, spot, { tx: spot.x, ty: spot.y, live: true, shatter: 1, alpha: 0, armed: heat < 0.1 });
            for (const [n, part] of Object.entries(sat.actor.parts)) part.weight = n === sat.shape ? 1 : 0;
          } else sat.wait = 0.4;
        }
        continue;
      }

      // A new scroll sends each one off to a new spot (staggered), as a new shape.
      if (heat < 0.08) sat.armed = true;
      const offScreen = sat.ty - sy < -sat.size || sat.ty - sy > H + sat.size;
      if ((sat.armed && heat > 0.3) || (offScreen && heat > 0.15)) {
        sat.armed = false;
        sat.delay = Math.random() * 0.25;
      }
      if (sat.delay > 0) {
        sat.delay -= dt;
        if (sat.delay <= 0) {
          const spot = pickSpot(sat, sy, mainPos);
          if (spot) {
            sat.tx = spot.x;
            sat.ty = spot.y;
            sat.size = spot.size;
            sat.card = spot.card;
            sat.next = pickOther(sat.shape);
          }
        }
      }

      // Travel as shards; stay shattered until it reaches its spot, then re-form there.
      const move = 1 - Math.exp(-dt * 5);
      sat.x += (sat.tx - sat.x) * move;
      sat.y += (sat.ty - sat.y) * move;
      // Treat "within a few pixels" as arrived, so it can close up fully.
      const dist = Math.hypot(sat.tx - sat.x, sat.ty - sat.y);
      const away = dist < 3 ? 0 : clamp(dist / (sat.size * 0.6), 0, 1);
      const goal = Math.max(heat, away);
      sat.shatter += (goal - sat.shatter) * (1 - Math.exp(-dt * 8));
      if (sat.next && sat.shatter > 0.7) {
        sat.shape = sat.next;
        sat.next = null;
      }
      blendShape(sat.actor, sat.shape, 1 - Math.exp(-dt * 10));
      const alphaGoal = sat.card ? BEHIND_CARD_ALPHA : 1;
      sat.alpha += (alphaGoal - sat.alpha) * (1 - Math.exp(-dt * 4));
      sat.spin += dt * (sat.spinSpeed + sat.shatter * 1.6);
      if (sat.shatter > 0.01 || away > 0.01) satsBusy = true;
    }

    const ease = 1 - Math.exp(-dt * 2.6);
    lean.x += (lean.tx - lean.x) * ease;
    lean.y += (lean.ty - lean.y) * ease;

    // Idle and settled: render every other frame to save battery.
    const busy = heat > 0.01 || cur.shatter > 0.01 || satsBusy || now - lastInput < 1500 || now - born < 2500;
    skip = busy ? false : !skip;
    if (skip) return;

    spin += dt * (0.16 + cur.shatter * 1.4);
    const intro = smooth(0, 600, now - born);
    draw(main, {
      x: cur.x,
      y: cur.y,
      size: cur.size,
      shatter: cur.shatter,
      alpha: intro * clamp(cur.fade, 0, 1),
      rotX: 0.35 + lean.y * 0.3 + cur.shatter * 0.5,
      rotY: 0.6 + spin + lean.x * 0.45,
    });
    for (const sat of sats) {
      if (!sat.live) continue;
      draw(sat.actor, {
        x: sat.x,
        y: sat.y - sy + Math.sin(now / 1700 + sat.bob) * 4,
        size: sat.size,
        shatter: sat.shatter,
        alpha: sat.alpha,
        rotX: sat.tilt + lean.y * 0.2,
        rotY: sat.spin + lean.x * 0.3,
      });
    }

    renderer.render(scene, camera);
    if (first) {
      first = false;
      onReady?.();
    }
  };

  // Run only while the tab is in front.
  let ready = false;
  const update = () => {
    const run = ready && !document.hidden;
    if (run) last = performance.now();
    renderer.setAnimationLoop(run ? frame : null);
  };
  document.addEventListener('visibilitychange', update);

  const onLost = (e) => {
    e.preventDefault();
    renderer.setAnimationLoop(null);
    onFail?.(new Error('WebGL context lost'));
  };
  canvas.addEventListener('webglcontextlost', onLost);

  // Compile in the background first (KHR_parallel_shader_compile where supported).
  let destroyed = false;
  const compiled = renderer.compileAsync
    ? renderer.compileAsync(scene, camera).catch(() => {})
    : Promise.resolve();
  compiled.then(() => {
    if (destroyed) return;
    ready = true;
    born = performance.now();
    update();
  });

  return {
    destroy() {
      destroyed = true;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', update);
      canvas.removeEventListener('webglcontextlost', onLost);
      for (const actor of actors) {
        for (const part of Object.values(actor.parts)) {
          part.shardMaterial.dispose();
          part.lineMaterial.dispose();
        }
      }
      for (const { geo, lines } of Object.values(geos)) {
        geo.dispose();
        lines.dispose();
      }
      renderer.dispose();
      canvas.remove();
    },
  };
}
