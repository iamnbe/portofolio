import * as THREE from "three";
import { mistNoise } from "./textures";

export const DROPS = 7;

const vertexShader = `
varying vec2 v;
void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const blurShader = `
uniform sampler2D t;
uniform vec2 d;
varying vec2 v;
void main() {
  vec4 c = texture2D(t, v) * .1964;
  c += (texture2D(t, v + d * 1.41) + texture2D(t, v - d * 1.41)) * .2969;
  c += (texture2D(t, v + d * 3.29) + texture2D(t, v - d * 3.29)) * .0945;
  c += (texture2D(t, v + d * 5.18) + texture2D(t, v - d * 5.18)) * .0104;
  gl_FragColor = min(c, vec4(8.));
}`;

/** Kaca berembun: mencampur gambar tajam dan buram sesuai bagian yang sudah diusap. */
const glassShader = `
uniform sampler2D sharpMap, softMap, wipeMap, noiseMap;
uniform vec2 size;
uniform float time, fog, mobile, side;
uniform vec3 from, to, mistColor;
uniform vec4 drops[${DROPS}];
varying vec2 v;

vec3 aces(vec3 x) { x *= .92; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
vec3 srgb(vec3 c) { return mix(1.055 * pow(max(c, vec3(.0001)), vec3(.4167)) - .055, c * 12.92, step(c, vec3(.0031))); }
float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5); }
vec3 backdrop(vec2 u) { return mix(from, to, smoothstep(.1, 1.05, u.x * .8 + (1. - u.y) * .25)); }

/* Objek 3D di atas latar, memudar di sisi yang ditempati teks. */
vec3 look(sampler2D t, vec2 u) {
  vec4 c = texture2D(t, u);
  float a = clamp(c.a, 0., 1.);
  vec3 k = srgb(aces(c.rgb / max(a, .001)));
  float x = side > 0. ? u.x : 1. - u.x;
  a *= mix(mix(1., smoothstep(.06, .36, x), smoothstep(.1, .9, abs(side))), smoothstep(.36, .5, u.y), mobile);
  return mix(backdrop(u), k, a);
}

/* Butir embun kecil. Mengembalikan arah bias (xy) dan kekuatannya (z). */
vec3 bead(vec2 u, float cell, float threshold) {
  vec2 g = u / cell, i = floor(g), f = fract(g) - .5;
  if (hash(i) < threshold) return vec3(0.);
  vec2 o = (vec2(hash(i + 3.1), hash(i + 7.7)) - .5) * .5;
  vec2 q = (f - o) / (.07 + .17 * hash(i + 1.7));
  return vec3(q, smoothstep(1., .82, length(q)));
}

void main() {
  vec2 u = v, q = v * size;
  float wiped = smoothstep(.12, .62, texture2D(wipeMap, u).r);
  vec2 e = 22. / size;
  vec2 slope = vec2(
    texture2D(wipeMap, u + vec2(e.x, 0.)).r - texture2D(wipeMap, u - vec2(e.x, 0.)).r,
    texture2D(wipeMap, u + vec2(0., e.y)).r - texture2D(wipeMap, u - vec2(0., e.y)).r);
  float n = texture2D(noiseMap, u * vec2(size.x / size.y, 1.) * .55 + vec2(time * .006, -time * .004)).r * .6
          + texture2D(noiseMap, u * 1.3 - vec2(time * .009, time * .003)).r * .4;

  float d = clamp(fog * (.52 + n * .62), 0., 1.) * (1. - wiped);
  float edge = max(abs(u.x - .5) * 2., abs(u.y - .5) * 2.);
  d = max(d, (1. - wiped) * fog * smoothstep(.7, 1.1, edge) * .8);

  vec3 sharp = look(sharpMap, u + slope * .008 * fog * fog);
  vec3 mist = mix(look(softMap, u), mistColor, .38 + .34 * n);
  vec3 c = mix(sharp, mist, smoothstep(0., .55, d) * mix(.55, .97, d));
  c += .05 * (hash(floor(gl_FragCoord.xy)) - .5) * d;
  c += length(slope) * .025 * fog * (1. - wiped);

  /* Butir embun dan tetes membiaskan gambar di belakangnya. */
  vec3 b = bead(q, 26., .72), big = bead(q + 91., 58., .8);
  if (big.z > b.z) b = big;
  float objectSide = mix(smoothstep(.36, .46, side > 0. ? u.x : 1. - u.x), smoothstep(.36, .46, u.y), mobile);
  b.z *= smoothstep(.12, .4, d) * mix(.3, 1., objectSide);
  for (int i = 0; i < ${DROPS}; i++) {
    vec2 z = (q - drops[i].xy * size) / drops[i].z;
    z.y *= z.y > 0. ? .62 : 1.;
    float a = smoothstep(1., .84, length(z)) * drops[i].w;
    if (a > b.z) b = vec3(z, a);
  }
  if (b.z > 0.) {
    float l = dot(b.xy, b.xy);
    vec3 k = mix(look(sharpMap, u - b.xy * vec2(.028, .045)), mist, .38);
    k = mix(k, k * .76, smoothstep(.3, 1., l) * step(0., b.y + .25));
    k += smoothstep(.34, .0, length(b.xy - vec2(-.32, .42))) * .5 + smoothstep(.2, 1., l) * step(b.y, -.1) * .14;
    c = mix(c, k, b.z * .92);
  }
  gl_FragColor = vec4(c, 1.);
}`;

/** Menggambar adegan 3D ke layar melalui kaca berembun. */
export function createGlass(renderer: THREE.WebGLRenderer, wipeMap: THREE.Texture) {
  const target = (options?: THREE.RenderTargetOptions) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...options });
  const full = target({ samples: 4 });
  const ping = target({ depthBuffer: false });
  const pong = target({ depthBuffer: false });
  const noise = mistNoise();

  const uniforms = {
    sharpMap: { value: full.texture }, softMap: { value: pong.texture }, wipeMap: { value: wipeMap }, noiseMap: { value: noise },
    size: { value: new THREE.Vector2() }, time: { value: 0 }, fog: { value: 1 }, mobile: { value: 0 }, side: { value: 1 },
    from: { value: new THREE.Vector3() }, to: { value: new THREE.Vector3() }, mistColor: { value: new THREE.Vector3() },
    drops: { value: Array.from({ length: DROPS }, () => new THREE.Vector4(0, 2, 1, 0)) },
  };
  const shader = (fragmentShader: string, u: THREE.ShaderMaterialParameters["uniforms"]) =>
    new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, depthTest: false, depthWrite: false });
  const blur = shader(blurShader, { t: { value: null }, d: { value: new THREE.Vector2() } });
  const composite = shader(glassShader, uniforms);

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), composite);
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene().add(quad);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pass = (material: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) => {
    quad.material = material;
    renderer.setRenderTarget(to);
    renderer.render(quadScene, flat);
  };
  const blurPass = (source: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, x: number, y: number) => {
    blur.uniforms.t.value = source.texture;
    blur.uniforms.d.value.set(x / ping.width, y / ping.height);
    pass(blur, to);
  };

  return {
    uniforms,
    resize(width: number, height: number, ratio: number) {
      full.setSize(Math.floor(width * ratio), Math.floor(height * ratio));
      for (const t of [ping, pong]) t.setSize(Math.max(1, Math.floor(width / 4)), Math.max(1, Math.floor(height / 4)));
      uniforms.size.value.set(width, height);
    },
    /** Adegan 3D dan versi buramnya. Cukup dipanggil saat sudut pandang berubah. */
    capture(scene: THREE.Scene, camera: THREE.Camera) {
      renderer.setClearColor(0, 0);
      renderer.setRenderTarget(full);
      renderer.clear();
      renderer.render(scene, camera);
      blurPass(full, ping, 1.2, 0);
      for (const spread of [1.4, 2.2]) {
        blurPass(ping, pong, 0, spread);
        blurPass(pong, ping, spread, 0);
      }
      blurPass(ping, pong, 0, 1.2);
    },
    present: () => pass(composite, null),
    dispose() {
      for (const item of [full, ping, pong, noise, blur, composite, quad.geometry]) item.dispose();
    },
  };
}
