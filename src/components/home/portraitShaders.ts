/**
 * Shaders for the hero portrait (WebGL2).
 *
 * Inputs: the cut-out photo (premultiplied RGBA) and its depth map (white = nearer).
 * - Parallax: pixels shift by their depth relative to a pivot, so the head appears to
 *   turn toward the cursor (`uLook`, -1..1 on each axis).
 * - Rim light: a soft lime highlight on surfaces facing the cursor, using normals
 *   derived from the depth map.
 * - Scan lens: inside a wobbly circle around the cursor, the face is redrawn as lime
 *   topographic lines traced from the depth map, over olive.
 */

export const VERTEX_SHADER = /* glsl */ `#version 300 es
out vec2 vUv;
void main() {
  // One triangle that covers the screen; vUv has (0,0) at the top left.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uLook;       // where the head faces, -1..1 (y down)
uniform vec2 uCursor;     // cursor position in canvas uv
uniform float uReveal;    // 0..1, scan lens size
uniform float uTime;      // seconds
uniform float uVisible;   // share of the photo's height shown, from the top
uniform float uAspect;    // canvas width / height
uniform vec3 uLime;
uniform vec3 uInk;

const float PIVOT = 0.55;           // depth that stays put while the head turns
const vec2 MAX_SHIFT = vec2(0.04, 0.024);
const float SCAN_LINES = 15.0;      // contour lines across the depth range

float depthAt(vec2 p) {
  return texture(uDepth, p).r;
}

// Cheap smooth value noise, used to make the lens edge wobble.
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec2 uv = vec2(vUv.x, vUv.y * uVisible);

  // Parallax: near pixels move toward the cursor and far ones away. A few refinement
  // steps sample the depth where the pixel actually lands.
  vec2 shift = uLook * MAX_SHIFT;
  vec2 p = uv;
  for (int i = 0; i < 5; i++) {
    p = uv - shift * (depthAt(p) - PIVOT);
  }

  vec4 color = texture(uColor, p);
  float alpha = color.a;
  float depth = depthAt(p);

  // Surface normal from the depth gradient (image space, y down).
  vec2 texel = 1.0 / vec2(textureSize(uDepth, 0));
  float dx = depthAt(p + vec2(texel.x * 2.0, 0.0)) - depthAt(p - vec2(texel.x * 2.0, 0.0));
  float dy = depthAt(p + vec2(0.0, texel.y * 2.0)) - depthAt(p - vec2(0.0, texel.y * 2.0));
  vec3 normal = normalize(vec3(-dx * 9.0, -dy * 9.0, 1.0));

  // Soft lime rim light on the side the cursor is on, plus gentle shading.
  float strength = clamp(length(uLook), 0.0, 1.0);
  vec2 dir = uLook / max(length(uLook), 1e-4);
  float facing = max(dot(normalize(normal.xy + 1e-5), dir), 0.0);
  float rim = smoothstep(0.06, 0.55, 1.0 - normal.z) * facing * strength;
  color.rgb += uLime * rim * 0.5 * alpha;
  float light = dot(normal, normalize(vec3(dir * strength * 0.8, 1.0)));
  color.rgb *= mix(0.88, 1.0, clamp(light, 0.0, 1.0));

  // Scan lens around the cursor.
  vec2 q = (vUv - uCursor) * vec2(uAspect, 1.0);
  float r = length(q);
  float angle = atan(q.y, q.x);
  // The wobble scales with the lens, so a closed lens leaves nothing behind.
  float wobble = ((valueNoise(vec2(angle * 1.7 + 4.0, uTime * 0.8)) - 0.5) * 0.05
               + (valueNoise(q * 9.0 + uTime * 0.4) - 0.5) * 0.02) * uReveal;
  float radius = 0.21 * uReveal;
  float edge = r + wobble;
  float inside = (1.0 - smoothstep(radius - 0.006, radius + 0.006, edge)) * smoothstep(0.0, 0.08, uReveal);

  // Topographic lines of the face: isolines of a smoothed depth (a lower mip level),
  // drifting slowly.
  float smoothDepth = textureLod(uDepth, p, 2.5).r;
  float t = smoothDepth * SCAN_LINES - uTime * 0.2;
  float toLine = min(fract(t), 1.0 - fract(t));
  float w = fwidth(t);
  float line = 1.0 - smoothstep(w * 0.8, w * 2.0, toLine);
  float lum = dot(color.rgb / max(alpha, 1e-4), vec3(0.299, 0.587, 0.114));
  vec3 scan = mix(uInk, uInk + vec3(0.14), lum);
  scan = mix(scan, uLime, line);
  vec4 scanned = vec4(scan * alpha, alpha);

  vec4 result = mix(color, scanned, inside);

  // Thin olive outline around the lens.
  float ring = (1.0 - smoothstep(0.0, 0.0045, abs(edge - radius))) * smoothstep(0.05, 0.2, uReveal) * 0.7;
  result = vec4(uInk * ring, ring) + result * (1.0 - ring);

  outColor = result;
}
`;
