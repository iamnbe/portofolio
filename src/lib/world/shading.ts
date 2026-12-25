import { Color, MeshBasicMaterial, MeshLambertMaterial, ShadowMaterial, type Texture, Vector2, type WebGLProgramParametersWithUniforms } from "three";
import type { Light } from "./light";

/** Nilai yang dipakai bersama oleh semua bahan. */
export const shared = {
  uLight: { value: null as Texture | null },
  uSky: { value: new Color("#cde0e4") },
  uGround: { value: new Color("#bdbca8") },
  uLamp: { value: 0 },
  uLampColor: { value: new Color("#ffc27a") },
  uTop: { value: new Color() },
  uLow: { value: new Color() },
  uHaze: { value: new Vector2(60, 140) },
  uSize: { value: new Vector2(1, 1) },
};

export function applyLight(light: Light) {
  shared.uSky.value.copy(light.sky);
  shared.uGround.value.copy(light.ground);
  shared.uLamp.value = light.lamp;
  shared.uTop.value.copy(light.top);
  shared.uLow.value.copy(light.low);
}

const HAZE = /* glsl */ `
  float haze = smoothstep(uHaze.x, uHaze.y, vDepth);
  vec3 air = mix(uLow, uTop, clamp(gl_FragCoord.y / uSize.y, 0.0, 1.0));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, sRGBTransferOETF(vec4(air, 1.0)).rgb, haze);
`;

/**
 * Bahan utama. Cahaya langit dan cahaya lampu sudah dipanggang di `light.webp` (kanal merah dan hijau),
 * matahari dan bayangannya dihitung langsung supaya bisa digeser. Kanal alfa warna titik menyimpan
 * seberapa terang bagian itu menyala di malam hari.
 */
export function paint(options: { baked?: boolean; glow?: boolean } & ConstructorParameters<typeof MeshLambertMaterial>[0] = {}) {
  const { baked = true, glow = true, ...rest } = options;
  const material = new MeshLambertMaterial({ vertexColors: true, ...rest });
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nvarying float vDepth;\nvarying vec3 vUp;\n${baked ? "varying vec2 vBake;" : ""}`)
      .replace("#include <project_vertex>", `#include <project_vertex>\nvDepth = -mvPosition.z;\nvUp = vec3(viewMatrix[1][0], viewMatrix[1][1], viewMatrix[1][2]);\n${baked ? "vBake = uv;" : ""}`);
    if (baked && !shader.vertexShader.includes("attribute vec2 uv;")) shader.defines = { ...shader.defines };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uLight; uniform vec3 uSky, uGround, uLampColor, uTop, uLow; uniform float uLamp; uniform vec2 uHaze, uSize;
varying float vDepth; varying vec3 vUp; ${baked ? "varying vec2 vBake;" : ""}`,
      )
      .replace(
        "#include <aomap_fragment>",
        `vec2 bake = ${baked ? "texture2D(uLight, vBake).rg" : "vec2(0.92, 0.0)"};
bake *= bake;
float up = dot(normal, vUp) * 0.5 + 0.5;
vec3 body = diffuseColor.rgb;
reflectedLight.indirectDiffuse = body * mix(uGround, uSky, up) * bake.r * 1.1;
reflectedLight.indirectDiffuse += body * uLampColor * bake.g * 2.2 * uLamp;
${glow ? "totalEmissiveRadiance += mix(body, uLampColor, 0.35) * vColor.a * 3.0 * uLamp;" : ""}`,
      )
      // Warna titik disimpan dalam sRGB supaya 8 bit cukup, jadi dikembalikan ke linear di sini.
      .replace("#include <color_fragment>", "diffuseColor.rgb *= sRGBTransferEOTF(vec4(vColor.rgb, 1.0)).rgb;")
      .replace("#include <fog_fragment>", HAZE);
  };
  material.customProgramCacheKey = () => `paint-${baked}-${glow}`;
  return material;
}

/** Gambar datar yang menyala sendiri, tapi tetap ikut memudar di dalam kabut. */
export function picture(map: Texture | null) {
  const material = new MeshBasicMaterial({ map, transparent: true, toneMapped: false });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying float vDepth;").replace("#include <project_vertex>", "#include <project_vertex>\nvDepth = -mvPosition.z;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uTop, uLow; uniform vec2 uHaze, uSize; varying float vDepth;").replace("#include <fog_fragment>", HAZE);
  };
  return material;
}

/** Lantai tak terlihat yang hanya menerima bayangan, ditambah bayangan lembut di bawah papan. */
export function floorMaterial(half: number) {
  const material = new ShadowMaterial({ color: "#16302c", opacity: 0.26, transparent: true, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, { uHalf: { value: half } });
    shader.vertexShader = shader.vertexShader.replace("void main() {", "varying vec3 vWorld;\nvoid main() {").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWorld = (modelMatrix * vec4(position, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform float uHalf, uLamp; varying vec3 vWorld;\nvoid main() {")
      .replace(
        "gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );",
        `vec2 q = abs(vWorld.xz) - uHalf + 2.0;
float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 2.0;
float under = d < 0.0 ? 1.0 : 0.62 * exp(-d * 0.55) + 0.38 * exp(-d * 0.12);
float shade = (1.0 - getShadowMask()) * mix(1.0, 0.35, uLamp);
float far = 1.0 - smoothstep(uHalf + 18.0, uHalf + 46.0, length(vWorld.xz));
gl_FragColor = vec4(color, opacity * (1.0 - (1.0 - shade * far) * (1.0 - under * 0.85 * far)));`,
      );
  };
  return material;
}
