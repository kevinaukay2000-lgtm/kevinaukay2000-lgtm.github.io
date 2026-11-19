// The black hole, drawn as light: a dark shadow with a thin bright ring at its edge, a
// flat glowing disk crossing in front of it, the far side of that disk bent up over the
// top (a bright arc that flares out into the disk on both sides) and a thin ring under
// the bottom, all in a soft blue haze. The gas streams around the hole in long, smooth
// streaks, faster near the centre.
//
// Kept clean: every part is one smooth family of curves. The disk's ring of radius rho
// shows as an ellipse over the top (lensed), as a flat ellipse in front (near side) and as
// a thin ellipse under the bottom; they meet with matching tangents, so there are no
// gaps, seams or corners, and all edges fall off softly.
//
// Units: the shadow radius R = 1. The canvas shows x from -9 to 3 and y from -3.5 to 3.5,
// with the hole at 0,0 (see BOX_* and .void in styles.css, which must match).
// Output is premultiplied alpha, so the page's own black shows through.

#extension GL_OES_standard_derivatives : enable
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;   // canvas size in pixels
uniform float uTime; // seconds

const vec2 BOX_MIN = vec2(-9.0, -3.5);
const vec2 BOX_SIZE = vec2(12.0, 7.0);
const float TILT = 0.1;   // the disk leans: lower on the left
const float COS_I = 0.1;  // how flat the near side of the disk looks
const float TAU = 6.2831853;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Value noise that repeats every P cells in y, so it wraps seamlessly around an orbit.
float pnoise(vec2 p, float P) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float y0 = mod(i.y, P);
  float y1 = mod(i.y + 1.0, P);
  return mix(
    mix(hash(vec2(i.x, y0)), hash(vec2(i.x + 1.0, y0)), u.x),
    mix(hash(vec2(i.x, y1)), hash(vec2(i.x + 1.0, y1)), u.x),
    u.y
  );
}

// Height of the ring of radius rho's image: over the top (lensed) and under the bottom.
float hTop(float rho) { return 1.03 + 0.2 * (rho - 1.0); }
float hLow(float rho) { return 1.0 + 0.25 * (rho - 1.0); }

// Which ring passes through q? Finds rho with (x/rho)^2 + (y/h(rho))^2 = 1 by bisection.
// Returns 0 inside the innermost ring (that is the shadow).
float ringTop(vec2 q) {
  if (q.x * q.x + q.y * q.y / (1.03 * 1.03) < 1.0) return 0.0;
  float lo = 1.0;
  float hi = 14.0;
  for (int i = 0; i < 12; i++) {
    float m = 0.5 * (lo + hi);
    float h = hTop(m);
    if (q.x * q.x / (m * m) + q.y * q.y / (h * h) > 1.0) lo = m;
    else hi = m;
  }
  return 0.5 * (lo + hi);
}

float ringLow(vec2 q) {
  if (q.x * q.x + q.y * q.y < 1.0) return 0.0;
  float lo = 1.0;
  float hi = 14.0;
  for (int i = 0; i < 12; i++) {
    float m = 0.5 * (lo + hi);
    float h = hLow(m);
    if (q.x * q.x / (m * m) + q.y * q.y / (h * h) > 1.0) lo = m;
    else hi = m;
  }
  return 0.5 * (lo + hi);
}

// How brightly the gas glows at ring radius rho: a soft inner edge, a bright inner part
// and a long, faint tail.
float profile(float rho) {
  return smoothstep(0.96, 1.3, rho) * (0.9 * pow(1.08 / max(rho, 1.08), 2.0) + 0.12 * exp(-(rho - 1.08) / 3.0));
}

// Long, soft streaks running along each orbit, flowing around the hole (faster inside).
// a is the position along the orbit in turns; fp is the size of one pixel in rho: any
// streak narrower than about five pixels is smoothed away, so the picture never turns
// blocky or shimmers when the low-resolution canvas is scaled up. k sets the contrast.
float streaks(float rho, float a, float fp, float k) {
  float flow = fract(a - uTime * 0.07 * pow(rho, -1.5));
  float n = 0.7 * mix(pnoise(vec2(rho * 6.0, flow * 5.0), 5.0), 0.5, smoothstep(0.06, 0.18, 6.0 * fp));
  n += 0.3 * mix(pnoise(vec2(rho * 13.0, flow * 10.0), 10.0), 0.5, smoothstep(0.06, 0.18, 13.0 * fp));
  return 1.0 + k * (n - 0.5);
}

vec3 ramp(float I) {
  vec3 c = mix(vec3(0.0, 0.0, 0.4), vec3(0.16, 0.19, 0.86), smoothstep(0.03, 0.35, I)); // #000066 to blue
  c = mix(c, vec3(0.56, 0.62, 1.0), smoothstep(0.3, 0.8, I));                            // light blue
  return mix(c, vec3(0.94, 0.95, 1.0), smoothstep(0.85, 1.6, I));                         // off-white
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = BOX_MIN + uv * BOX_SIZE;
  float cs = cos(TILT);
  float sn = sin(TILT);
  vec2 q = vec2(cs * p.x + sn * p.y, -sn * p.x + cs * p.y); // into the disk's frame
  float r = length(q);

  // Which ring of the disk shows here, and where along it: lensed over the top (y > 0) or
  // the near side (y < 0). Both give the same ring at y = 0, so they join without a seam.
  float rho = 0.0;
  float ang = 0.0;
  float low = 0.0; // the thin ring under the bottom, behind the near side
  if (q.y >= 0.0) {
    rho = ringTop(q);
    float m = max(rho, 1.0);
    ang = atan(q.y / hTop(m), q.x / m);
  } else {
    rho = sqrt(q.x * q.x + (q.y / COS_I) * (q.y / COS_I));
    ang = atan(q.y / COS_I, q.x);
    float rl = ringLow(q);
    // Fades in from zero at the shadow's edge, so it never starts with a hard line.
    if (rl > 0.0) low = 0.45 * exp(-pow((rl - 1.3) / 0.3, 2.0)) * smoothstep(1.0, 1.3, rl) * smoothstep(0.0, 0.25, -q.y);
  }
  float fp = fwidth(rho); // outside the branches, so it is well defined everywhere
  float disk = 0.0;
  // Streaks show over the top and under the bottom, and fade out where the arc joins the
  // band (there they would run across it), so the band itself stays smooth.
  float k = 0.6 * smoothstep(0.1, 0.6, abs(sin(ang)));
  if (rho > 0.0) disk = 1.5 * profile(rho) * (1.0 - 0.12 * cos(ang)) * streaks(rho, ang / TAU, fp, k);
  // Over the top, the bent image is a thin bright arc with a soft flare: its outer rings
  // fade faster the higher they climb. Both factors are 1 at y = 0, so the disk stays
  // seamless where the arc meets it.
  float up = max(q.y, 0.0);
  disk *= pow(1.08 / max(rho, 1.08), 2.0 * smoothstep(0.0, 0.5, up)) * exp(-max(rho - 1.3, 0.0) * up * 1.5);
  // In front of the hole the near half's inner edge would draw a crisp line across it, so
  // it fades there and the soft band below carries the crossing. The fade is 1 at y = 0.
  disk *= mix(1.0, smoothstep(0.5, 1.5, abs(q.x)), smoothstep(0.0, 0.1, -q.y));

  // A soft glow right at the shadow's edge.
  float ring = 0.4 * exp(-pow((r - 1.03) / 0.08, 2.0));

  // Soft blue haze: around the hole and along the disk, wide enough to fill the corner.
  float glow = 0.3 * exp(-max(r - 1.0, 0.0) / 2.0)
    + 0.2 * exp(-abs(q.y + 0.05) / 1.1) * exp(min(q.x, 0.0) / 7.0) * exp(-max(q.x, 0.0) / 3.0);

  // The glowing band where the disk crosses in front of the hole: one soft shape, brightest
  // at the hole, widening and fading as it runs out to the sides.
  float ax = abs(q.x);
  float bw = 0.12 + 0.03 * ax;
  float band = 0.6 * profile(max(ax, 1.35)) * exp(-pow((q.y + 0.09) / bw, 2.0));

  float shadow = 1.0 - smoothstep(0.8, 1.1, r);
  // The disk is added in one piece (so nothing changes where its two halves meet); what is
  // in front of the hole (the near half and the band) hides the rings behind it.
  float nearW = 1.0 - smoothstep(-0.05, 0.05, q.y);
  float occ = clamp((disk * nearW + band) * 1.2, 0.0, 1.0);
  float L = disk + band + (low + ring) * (1.0 - shadow * 0.5) * (1.0 - occ) + glow * (1.0 - shadow);

  // Fade out well before every edge of the box, so it never ends in a line.
  float edge = smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.9, uv.x)
    * smoothstep(0.0, 0.3, uv.y) * smoothstep(1.0, 0.82, uv.y);
  L *= edge;
  shadow *= edge;

  float a = clamp(L * 1.1, 0.0, 1.0);
  float dark = 0.9 * shadow * (1.0 - a);
  gl_FragColor = vec4(ramp(L) * a + vec3(0.01, 0.012, 0.04) * dark, a + dark);
}
