import * as THREE from 'three';
import {
  FROG_COLORS,
  FrogColorId,
  HatId,
  OutfitId,
} from '../data/worldConfig';
import { getImageTexture } from './pondfolkTextures';

export const WORLD_SCALE = 0.04;

export interface WindUniforms {
  uTime: { value: number };
}

export interface WaterUniforms {
  uTime: { value: number };
  uNight: { value: number };
}

// ============================================================================
// DETERMINISTIC ORGANIC NOISE & GEOMETRY SCULPTING HELPERS
// ============================================================================

function hash3(ix: number, iy: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function noise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return (nxy0 + (nxy1 - nxy0) * uz) * 2 - 1;
}

export function displaceGeometryOrganic<T extends THREE.BufferGeometry>(
  geo: T,
  opts: {
    amp?: number;
    freq?: number;
    seed?: number;
    flattenBottom?: boolean;
    colBase?: string;
    colHighlight?: string;
    colShadow?: string;
  }
): T {
  const amp = opts.amp ?? 0.16;
  const freq = opts.freq ?? 1.8;
  const seed = opts.seed ?? 11;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const colors = opts.colBase ? new Float32Array(count * 3) : null;

  const baseC = opts.colBase ? new THREE.Color(opts.colBase) : null;
  const highC = opts.colHighlight ? new THREE.Color(opts.colHighlight) : baseC;
  const shadC = opts.colShadow ? new THREE.Color(opts.colShadow) : baseC;
  const tmpC = new THREE.Color();

  for (let i = 0; i < count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const n1 = noise3D(x * freq + seed * 3.1, y * freq + seed * 1.7, z * freq + seed * 2.3);
    const n2 = noise3D(x * freq * 2.1 + seed * 7.3, y * freq * 2.1, z * freq * 2.1) * 0.45;
    const disp = (n1 + n2) * amp;

    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * disp;
    y += (y / len) * disp * 0.82;
    z += (z / len) * disp;

    if (opts.flattenBottom && y < 0) {
      y *= 0.42;
    }

    pos.setXYZ(i, x, y, z);

    if (colors && baseC && highC && shadC) {
      const hBlend = THREE.MathUtils.clamp((y / (len || 1) + 1) * 0.5 + n1 * 0.22, 0, 1);
      tmpC.copy(shadC).lerp(baseC, Math.min(1, hBlend * 1.3));
      if (hBlend > 0.55) {
        tmpC.lerp(highC, (hBlend - 0.55) * 1.9);
      }
      colors[i * 3] = tmpC.r;
      colors[i * 3 + 1] = tmpC.g;
      colors[i * 3 + 2] = tmpC.b;
    }
  }

  pos.needsUpdate = true;
  if (colors) {
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// HAND-INKED CONTOUR LINES & STORYBOOK GOUACHE SHADERS
// ============================================================================

const inkOutlineMatCache = new Map<string, THREE.MeshBasicMaterial>();

function getInkOutlineMat(color = '#3A2A1E'): THREE.MeshBasicMaterial {
  let mat = inkOutlineMatCache.get(color);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.BackSide,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: 2.5,
      polygonOffsetUnits: 2.5,
    });
    inkOutlineMatCache.set(color, mat);
  }
  return mat;
}

const STORYBOOK_TOON_GRADIENT = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([174, 224, 255]), 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

function makeCelMat(params: THREE.MeshToonMaterialParameters): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    gradientMap: STORYBOOK_TOON_GRADIENT,
    ...params,
  });
}

/**
 * Adds a crisp inverted-hull sepia ink contour around a hero mesh so characters,
 * cottages, props, and mushrooms read with traditional picture-book penwork from any 360° angle.
 */
export function addInkOutline(
  mesh: THREE.Mesh,
  thickness = 1.028,
  inkColor = '#3A2A1E'
): THREE.Mesh {
  const outline = new THREE.Mesh(mesh.geometry, getInkOutlineMat(inkColor));
  // Clamp extreme scale thickening so elongated roofs/boxes never shimmer when orbiting
  const safeThick = Math.min(thickness, 1.045);
  outline.scale.setScalar(safeThick);
  outline.userData.isInkOutline = true;
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}

/**
 * Injects luminous fairytale gouache brushwork modulation, warm-sun / airy-sage-shadow tinting,
 * watercolor paper grain, and gentle sepia edge contours onto any MeshStandardMaterial.
 */
export function applyStorybookGouache(
  mat: THREE.MeshStandardMaterial,
  washStrength = 0.11,
  inkRim = 0.14
): THREE.MeshStandardMaterial {
  mat.roughness = Math.max(mat.roughness, 0.78);
  mat.envMapIntensity = mat.metalness > 0.35 ? 0.65 : 0.18;

  const prevCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevCompile) prevCompile(shader, renderer);
    shader.uniforms.uWashStr = { value: washStrength };
    shader.uniforms.uInkRim = { value: inkRim };

    shader.vertexShader =
      `varying vec3 vStoryWorldPos;
varying vec3 vStoryWorldNormal;
` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
vec4 storyWp = vec4(transformed, 1.0);
mat3 storyNm = mat3(modelMatrix);
#ifdef USE_INSTANCING
  storyWp = instanceMatrix * storyWp;
  storyNm = storyNm * mat3(instanceMatrix);
#endif
vStoryWorldPos = (modelMatrix * storyWp).xyz;
vStoryWorldNormal = normalize(storyNm * normal);`
    );

    shader.fragmentShader =
      `uniform float uWashStr;
uniform float uInkRim;
varying vec3 vStoryWorldPos;
varying vec3 vStoryWorldNormal;
` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
float pWaveA = sin(vStoryWorldPos.x * 1.25 + vStoryWorldPos.z * 0.95) * cos(vStoryWorldPos.y * 1.75 - vStoryWorldPos.x * 0.65);
float pWaveB = sin(vStoryWorldPos.x * 3.4 - vStoryWorldPos.z * 2.8 + vStoryWorldPos.y * 2.1);
float grain = fract(sin(dot(floor(vStoryWorldPos.xz * 22.0 + vStoryWorldPos.y * 9.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
diffuseColor.rgb *= (1.0 + pWaveA * uWashStr + pWaveB * (uWashStr * 0.42) + grain * (uWashStr * 0.32));`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float storySunDot = dot(normalize(vStoryWorldNormal), normalize(vec3(0.45, 0.78, 0.42)));
vec3 coolShadowTint = vec3(0.92, 0.98, 0.94);
vec3 warmSunTint = vec3(1.12, 1.07, 0.96);
float shadowMix = smoothstep(0.28, -0.45, storySunDot);
gl_FragColor.rgb *= mix(warmSunTint, coolShadowTint, shadowMix * 0.5);
float edgeN = clamp(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.76, 0.67, 0.57), smoothstep(0.62, 0.95, edgeN) * uInkRim);
#include <dithering_fragment>`
    );
  };
  mat.customProgramCacheKey = () =>
    `pondfolk-gouache-v3-${Math.round(washStrength * 100)}-${Math.round(inkRim * 100)}`;
  return mat;
}

/**
 * World-space painterly meadow terrain shader: adds luminous spring pigment islands,
 * delicate clover/golden sunlit pools, and gentle canopy dapple.
 */
export function applyPaintedTerrainShader(
  mat: THREE.MeshStandardMaterial,
  windUniforms: WindUniforms,
  isGrotto = false
): THREE.MeshStandardMaterial {
  mat.roughness = 0.94;
  mat.envMapIntensity = 0.14;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uIsGrotto = { value: isGrotto ? 1.0 : 0.0 };

    shader.vertexShader =
      `varying vec3 vTerrWorld;
` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
vTerrWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`
    );

    shader.fragmentShader =
      `uniform float uTime;
uniform float uIsGrotto;
varying vec3 vTerrWorld;
` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
float patchA = sin(vTerrWorld.x * 0.22 + cos(vTerrWorld.z * 0.19) * 1.4) * cos(vTerrWorld.z * 0.21);
float patchB = sin(vTerrWorld.x * 0.65 - vTerrWorld.z * 0.55) * 0.5 + 0.5;
vec3 warmMeadow = mix(vec3(1.20, 1.16, 0.96), vec3(0.98, 1.22, 1.18), uIsGrotto);
vec3 deepMoss = mix(vec3(0.84, 0.95, 0.78), vec3(0.68, 0.88, 0.92), uIsGrotto);
diffuseColor.rgb *= mix(deepMoss, warmMeadow, smoothstep(-0.45, 0.55, patchA) * 0.65 + patchB * 0.35);
float dapple = sin(vTerrWorld.x * 0.42 + uTime * 0.18 + sin(vTerrWorld.z * 0.31) * 1.6) * cos(vTerrWorld.z * 0.39 - uTime * 0.14);
float sunPool = smoothstep(0.18, 0.78, dapple);
diffuseColor.rgb *= mix(0.92, 1.18, sunPool);`
    );
  };
  mat.customProgramCacheKey = () => `pondfolk-terrain-v2-${isGrotto ? 'g' : 'd'}`;
  return mat;
}

export function applyWindSway(
  mat: THREE.MeshStandardMaterial,
  uniforms: WindUniforms,
  amplitude = 0.12,
  speed = 1.65,
  heightStart = 0.12
): THREE.MeshStandardMaterial {
  mat.roughness = Math.max(mat.roughness, 0.82);
  mat.envMapIntensity = 0.14;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWindAmp = { value: amplitude };
    shader.uniforms.uWindSpeed = { value: speed };
    shader.uniforms.uWindStart = { value: heightStart };

    shader.vertexShader =
      `uniform float uTime;
uniform float uWindAmp;
uniform float uWindSpeed;
uniform float uWindStart;
varying vec3 vSwayWorld;
` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
float swayHeight = max(0.0, transformed.y - uWindStart);
vec2 swayOrigin = modelMatrix[3].xz;
#ifdef USE_INSTANCING
  swayOrigin += instanceMatrix[3].xz;
#endif
float wave = sin(uTime * uWindSpeed + swayOrigin.x * 0.45 + swayOrigin.y * 0.35 + transformed.y * 0.45);
float gust = cos(uTime * (uWindSpeed * 0.62) + swayOrigin.x * 0.21 - swayOrigin.y * 0.27);
transformed.x += (wave * 0.72 + gust * 0.28) * uWindAmp * swayHeight;
transformed.z += (gust * 0.65 - wave * 0.25) * (uWindAmp * 0.68) * swayHeight;`
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
vec4 swWp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  swWp = instanceMatrix * swWp;
#endif
vSwayWorld = (modelMatrix * swWp).xyz;`
    );

    shader.fragmentShader =
      `varying vec3 vSwayWorld;
` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
float folWash = sin(vSwayWorld.x * 1.05 + vSwayWorld.z * 0.9) * cos(vSwayWorld.y * 1.4);
diffuseColor.rgb *= (1.0 + folWash * 0.14);`
    );
  };
  mat.customProgramCacheKey = () => 'pondfolk-wind-gouache-v3';
  return mat;
}

export function applyWaterShader(
  mat: THREE.MeshStandardMaterial,
  uniforms: WaterUniforms,
  isGrotto = false
): THREE.MeshStandardMaterial {
  mat.envMapIntensity = 0.32;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uNight = uniforms.uNight;
    shader.uniforms.uGrotto = { value: isGrotto ? 1.0 : 0.0 };

    shader.vertexShader =
      `uniform float uTime;
varying vec2 vWaterUv;
varying vec3 vWaterLocal;
` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
vWaterUv = uv;
vWaterLocal = position;
float radial = length(position.xy);
float ripple = sin(radial * 15.0 - uTime * 1.8) * 0.011 + cos(position.x * 9.0 + uTime * 1.2) * sin(position.y * 8.5 - uTime * 1.0) * 0.008;
transformed.z += ripple * smoothstep(1.0, 0.15, radial);`
    );

    shader.fragmentShader =
      `uniform float uTime;
uniform float uNight;
uniform float uGrotto;
varying vec2 vWaterUv;
varying vec3 vWaterLocal;
` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
float distCenter = length(vWaterLocal.xy);
float causticA = sin(vWaterLocal.x * 20.0 + uTime * 1.1) * cos(vWaterLocal.y * 18.0 - uTime * 0.95);
float causticB = sin((vWaterLocal.x + vWaterLocal.y) * 14.0 - uTime * 1.35);
float caustic = smoothstep(0.55, 0.96, causticA * 0.5 + causticB * 0.5 + 0.14);
float shoreRing = smoothstep(0.76, 0.97, distCenter) * (0.55 + 0.45 * sin(distCenter * 34.0 - uTime * 2.1));
vec3 daySparkle = vec3(0.70, 0.90, 0.80);
vec3 nightSparkle = mix(vec3(0.45, 0.88, 0.84), vec3(0.95, 0.82, 0.48), 0.35);
vec3 sparkleCol = mix(daySparkle, nightSparkle, max(uNight, uGrotto));
totalEmissiveRadiance += sparkleCol * (caustic * (0.16 + uGrotto * 0.26 + uNight * 0.12) + shoreRing * 0.15);`
    );
  };
  mat.customProgramCacheKey = () => `pondfolk-water-v4-${isGrotto ? 'g' : 'p'}`;
  return mat;
}

/**
 * Soft additive radial glow sprite for cottage windows, porch lanterns, and fairy mushrooms.
 */
export function buildWarmGlowHalo(
  glowTex: THREE.Texture,
  size = 1.6,
  color = '#FFCD74',
  opacity = 0.58
): THREE.Sprite {
  const mat = new THREE.SpriteMaterial({
    map: glowTex,
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

// ============================================================================
// FROG CHARACTER RIGS (HAND-INKED STORYBOOK FROGS WITH WEBBED HANDS & FEET)
// ============================================================================

export interface FrogRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  throatSac: THREE.Mesh;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftFootPivot: THREE.Group;
  rightFootPivot: THREE.Group;
  leftFoot: THREE.Object3D;
  rightFoot: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  contactShadow: THREE.Mesh;
  hatGroup: THREE.Group;
  outfitGroup: THREE.Group;
  skinMeshes: THREE.Mesh[];
  bellyMeshes: THREE.Mesh[];
  currentColor: FrogColorId;
  currentHat: HatId;
  currentOutfit: OutfitId;
  clothTex?: THREE.Texture;
  travelerCoatTex?: THREE.Texture;
  navyDotsTex?: THREE.Texture;
  dispose: () => void;
}

function buildWebbedFootGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.055, -0.04);
  shape.quadraticCurveTo(-0.15, 0.13, -0.14, 0.22);
  shape.quadraticCurveTo(-0.07, 0.16, -0.035, 0.25);
  shape.quadraticCurveTo(0, 0.18, 0.035, 0.25);
  shape.quadraticCurveTo(0.07, 0.16, 0.14, 0.22);
  shape.quadraticCurveTo(0.15, 0.13, 0.055, -0.04);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.009,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

function buildWebbedHandGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.03, -0.02);
  shape.quadraticCurveTo(-0.08, 0.06, -0.07, 0.11);
  shape.quadraticCurveTo(-0.03, 0.08, 0, 0.13);
  shape.quadraticCurveTo(0.03, 0.08, 0.07, 0.11);
  shape.quadraticCurveTo(0.08, 0.06, 0.03, -0.02);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI * 0.45);
  return geo;
}

/**
 * Sculpts the signature flat-bottomed, wide-cheeked trapezoidal storybook frog head
 * seen in the traveler frog reference sheet.
 */
function buildFrogHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.32, 22, 16);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const ny = THREE.MathUtils.clamp(y / 0.32, -1, 1);
    const nz = THREE.MathUtils.clamp(z / 0.32, -1, 1);

    // Wide flat-jaw cheeks at bottom, tapered upper cranium toward the eyes
    const widthCurve = ny < 0 ? 1.24 - Math.abs(ny) * 0.08 : 1.24 - ny * 0.42;
    x *= widthCurve;

    // Gentle muzzle taper forward & flat jawline underneath
    z = z * (0.98 - Math.max(0, ny) * 0.14) + 0.04;
    if (nz > 0.15) {
      x *= 1.0 - (nz - 0.15) * 0.14;
    }

    if (y < -0.03) {
      y = -0.03 + (y + 0.03) * 0.36;
    } else {
      y *= 0.72;
    }

    pos.setXYZ(i, x, y + 0.09, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

const SHARED_GEO = {
  torso: new THREE.CylinderGeometry(0.19, 0.25, 0.56, 16),
  hipDome: new THREE.SphereGeometry(0.24, 16, 12),
  chest: new THREE.SphereGeometry(0.21, 16, 12),
  frogHead: buildFrogHeadGeometry(),
  jaw: new THREE.TorusGeometry(0.26, 0.015, 6, 18, Math.PI * 0.86),
  eyeRidge: new THREE.SphereGeometry(0.132, 16, 14),
  iris: new THREE.SphereGeometry(0.112, 14, 12),
  eyelid: new THREE.SphereGeometry(0.135, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
  pupil: new THREE.SphereGeometry(0.068, 12, 10),
  eyeHighlight: new THREE.SphereGeometry(0.025, 8, 8),
  cheek: new THREE.SphereGeometry(0.056, 10, 8),
  trouserLeg: new THREE.CylinderGeometry(0.088, 0.084, 0.26, 10),
  cuff: new THREE.TorusGeometry(0.092, 0.03, 7, 14),
  shin: new THREE.CapsuleGeometry(0.036, 0.16, 6, 8),
  webbedFoot: buildWebbedFootGeometry(),
  bellSleeve: new THREE.CylinderGeometry(0.068, 0.142, 0.29, 12),
  sleeveRim: new THREE.TorusGeometry(0.136, 0.022, 6, 14),
  forearm: new THREE.CapsuleGeometry(0.036, 0.15, 6, 8),
  webbedHand: buildWebbedHandGeometry(),
  throat: new THREE.SphereGeometry(0.17, 12, 10),
  shadowDisc: new THREE.PlaneGeometry(1.0, 1.0),
};

function makeStandingLeg(
  skinMat: THREE.Material,
  trouserMat: THREE.Material,
  cuffMat: THREE.Material,
  strapMat: THREE.Material
): THREE.Group {
  const leg = new THREE.Group();

  const thigh = new THREE.Mesh(SHARED_GEO.trouserLeg, trouserMat);
  thigh.position.set(0, -0.12, 0);
  thigh.castShadow = true;
  addInkOutline(thigh, 1.045);
  leg.add(thigh);

  // Thick rolled sage-green traveler trouser cuff
  const cuff = new THREE.Mesh(SHARED_GEO.cuff, cuffMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.scale.set(1.04, 1.04, 1.25);
  cuff.position.set(0, -0.24, 0);
  addInkOutline(cuff, 1.055);
  leg.add(cuff);

  const shin = new THREE.Mesh(SHARED_GEO.shin, skinMat);
  shin.position.set(0, -0.34, 0.01);
  shin.castShadow = true;
  addInkOutline(shin, 1.06);
  leg.add(shin);

  const foot = new THREE.Group();
  foot.position.set(0, -0.42, 0.04);
  const webbedPad = new THREE.Mesh(SHARED_GEO.webbedFoot, skinMat);
  webbedPad.castShadow = true;
  addInkOutline(webbedPad, 1.055);
  foot.add(webbedPad);

  // Classic dark ankle wrap cord
  const wrap = new THREE.Mesh(SHARED_GEO.cuff, strapMat);
  wrap.rotation.x = Math.PI / 2;
  wrap.scale.setScalar(0.68);
  wrap.position.set(0, 0.026, -0.02);
  foot.add(wrap);

  leg.add(foot);
  return leg;
}

function makeSlenderArm(
  side: -1 | 1,
  skinMat: THREE.Material,
  sleeveMat: THREE.Material,
  cuffMat: THREE.Material
): { pivot: THREE.Group; parts: THREE.Mesh[] } {
  const pivot = new THREE.Group();
  // Wide flared bohemian haori/kimono bell sleeve
  const sleeve = new THREE.Mesh(SHARED_GEO.bellSleeve, sleeveMat);
  sleeve.position.set(side * 0.055, -0.13, 0.02);
  sleeve.rotation.z = side * 0.24;
  sleeve.castShadow = true;
  addInkOutline(sleeve, 1.045);

  const cuff = new THREE.Mesh(SHARED_GEO.sleeveRim, cuffMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.rotation.y = side * 0.24;
  cuff.position.set(side * 0.088, -0.27, 0.02);

  const forearm = new THREE.Mesh(SHARED_GEO.forearm, skinMat);
  forearm.position.set(side * 0.095, -0.34, 0.055);
  forearm.rotation.x = -0.35;
  forearm.castShadow = true;
  addInkOutline(forearm, 1.06);

  const hand = new THREE.Mesh(SHARED_GEO.webbedHand, skinMat);
  hand.position.set(side * 0.095, -0.41, 0.11);
  hand.rotation.z = side * 0.14;
  hand.castShadow = true;
  addInkOutline(hand, 1.065);

  pivot.add(sleeve, cuff, forearm, hand);
  return { pivot, parts: [forearm, hand] };
}

function buildMiniBloom(petalColor: string, centerColor = '#54351C', scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pMat = makeCelMat({ color: petalColor });
  const cMat = makeCelMat({ color: centerColor });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.SphereGeometry(0.03 * scale, 7, 5), pMat);
    pet.scale.set(1.28, 0.42, 0.88);
    pet.position.set(Math.cos(a) * 0.034 * scale, 0, Math.sin(a) * 0.034 * scale);
    pet.rotation.y = -a;
    addInkOutline(pet, 1.08);
    g.add(pet);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.021 * scale, 7, 5), cMat);
  center.position.y = 0.012 * scale;
  g.add(center);
  return g;
}

export function createFrogRig(opts: {
  frogColor: FrogColorId;
  hat: HatId;
  outfit: OutfitId;
  variant?: string;
  contactShadowTex: THREE.Texture;
  frogSkinTex?: THREE.Texture;
  clothWeaveTex?: THREE.Texture;
  travelerCoatTex?: THREE.Texture;
  navyDotsTex?: THREE.Texture;
  paperBump?: THREE.Texture;
}): FrogRig {
  const colorDef = FROG_COLORS.find((c) => c.id === opts.frogColor) || FROG_COLORS[0];

  const root = new THREE.Group();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: opts.contactShadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(SHARED_GEO.shadowDisc, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.024;
  contactShadow.scale.set(1.3, 1.1, 1);
  root.add(contactShadow);

  // Crisp cel-shaded picture-book toon materials matching traveler frogs sheet!
  const skinMat = makeCelMat({
    map: opts.frogSkinTex || null,
    color: colorDef.hex,
  });

  const bellyMat = makeCelMat({
    map: opts.frogSkinTex || null,
    color: colorDef.belly,
  });

  const isNoble = opts.variant === 'atharbo' || opts.variant === 'barnaby' || opts.variant === 'jasbean';
  const trouserMat = makeCelMat({
    map: opts.clothWeaveTex || null,
    color: isNoble ? '#2B302C' : '#252B36',
  });
  const cuffMat = makeCelMat({
    map: opts.clothWeaveTex || null,
    color: isNoble ? '#4F5A6E' : '#648358',
  });
  const strapMat = makeCelMat({
    color: '#251E18',
  });
  const sleeveMat = makeCelMat({
    map: isNoble ? opts.clothWeaveTex || null : opts.travelerCoatTex || opts.clothWeaveTex || null,
    color: isNoble ? '#2E4D4B' : '#FBF5E4',
  });

  // Expressive storybook eyes: cream-white sclera on top of brow + dark brown pupils + bright highlights
  const irisMat = makeCelMat({
    color: opts.variant === 'atharbo' || opts.variant === 'jasbean' ? '#F3D298' : '#FFFDF6',
    emissive: new THREE.Color('#423B2D'),
    emissiveIntensity: 0.14,
  });
  const pupilMat = makeCelMat({ color: '#241B14' });
  const eyeGlintMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const lipMat = makeCelMat({ color: '#2B1F16' });
  const cheekMat = makeCelMat({ color: '#F09D8F' });

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const leftFootPivot = makeStandingLeg(skinMat, trouserMat, cuffMat, strapMat);
  leftFootPivot.position.set(-0.15, 0.44, 0);
  const rightFootPivot = makeStandingLeg(skinMat, trouserMat, cuffMat, strapMat);
  rightFootPivot.position.set(0.15, 0.44, 0);
  bodyPivot.add(leftFootPivot, rightFootPivot);

  const torso = new THREE.Mesh(SHARED_GEO.torso, skinMat);
  torso.position.set(0, 0.72, 0);
  torso.castShadow = true;
  addInkOutline(torso, 1.038);
  bodyPivot.add(torso);

  const hip = new THREE.Mesh(SHARED_GEO.hipDome, trouserMat);
  hip.scale.set(1.06, 0.65, 1.02);
  hip.position.set(0, 0.47, 0);
  hip.castShadow = true;
  addInkOutline(hip, 1.04);
  bodyPivot.add(hip);

  const belly = new THREE.Mesh(SHARED_GEO.chest, bellyMat);
  belly.scale.set(0.92, 1.1, 0.72);
  belly.position.set(0, 0.72, 0.14);
  bodyPivot.add(belly);

  const outfitGroup = new THREE.Group();
  bodyPivot.add(outfitGroup);

  const leftArmBuilt = makeSlenderArm(-1, skinMat, sleeveMat, cuffMat);
  leftArmBuilt.pivot.position.set(-0.22, 0.94, 0);
  const rightArmBuilt = makeSlenderArm(1, skinMat, sleeveMat, cuffMat);
  rightArmBuilt.pivot.position.set(0.22, 0.94, 0);
  bodyPivot.add(leftArmBuilt.pivot, rightArmBuilt.pivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.05, 0.02);
  bodyPivot.add(headPivot);

  // Sculpted trapezoidal wedge frog head (single crisp silhouette!)
  const headMesh = new THREE.Mesh(SHARED_GEO.frogHead, skinMat);
  headMesh.castShadow = true;
  addInkOutline(headMesh, 1.035);
  headPivot.add(headMesh);

  // Subtle curved ink smile line across wide frog mouth
  const jaw = new THREE.Mesh(SHARED_GEO.jaw, lipMat);
  jaw.rotation.x = Math.PI * 0.48;
  jaw.rotation.z = -Math.PI * 0.07;
  jaw.position.set(0, 0.055, 0.155);
  headPivot.add(jaw);

  const throatSac = new THREE.Mesh(SHARED_GEO.throat, bellyMat);
  throatSac.scale.set(1.16, 0.56, 0.94);
  throatSac.position.set(0, -0.025, 0.12);
  addInkOutline(throatSac, 1.04);
  headPivot.add(throatSac);

  [-1, 1].forEach((s) => {
    const ch = new THREE.Mesh(SHARED_GEO.cheek, cheekMat);
    ch.scale.set(1.38, 0.72, 0.65);
    ch.position.set(s * 0.245, 0.07, 0.255);
    headPivot.add(ch);
  });

  const eyelids: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.175, 0.265, 0.12);

    const ridge = new THREE.Mesh(SHARED_GEO.eyeRidge, skinMat);
    ridge.scale.set(1.04, 1.06, 0.96);
    addInkOutline(ridge, 1.048);
    eyeGroup.add(ridge);

    const iris = new THREE.Mesh(SHARED_GEO.iris, irisMat);
    iris.scale.set(1.05, 1.08, 0.94);
    iris.position.set(0, 0.008, 0.046);
    addInkOutline(iris, 1.042);
    eyeGroup.add(iris);

    // Big warm dark round storybook pupil + crisp white catchlight
    const pupil = new THREE.Mesh(SHARED_GEO.pupil, pupilMat);
    pupil.scale.set(1.12, 1.14, 0.85);
    pupil.position.set(0, 0.008, 0.102);
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(SHARED_GEO.eyeHighlight, eyeGlintMat);
    glint.position.set(side * 0.024, 0.035, 0.145);
    eyeGroup.add(glint);

    const lid = new THREE.Mesh(SHARED_GEO.eyelid, skinMat);
    lid.rotation.x = -Math.PI * 0.48;
    lid.position.set(0, 0.015, 0.01);
    eyeGroup.add(lid);
    eyelids.push(lid);

    headPivot.add(eyeGroup);
  });

  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.315, -0.02);
  headPivot.add(hatGroup);

  // Character-specific silhouettes & signature storybook props
  if (opts.variant === 'yoda') {
    bodyPivot.scale.set(0.96, 1.02, 0.96);
    const satchel = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.24, 0.1),
      makeCelMat({ color: '#8E6240' })
    );
    satchel.position.set(-0.23, 0.56, -0.1);
    satchel.rotation.z = 0.25;
    addInkOutline(satchel, 1.05);
    bodyPivot.add(satchel);

    const bouquet = buildMiniBloom('#F5A2A8', '#E9B44C', 1.35);
    bouquet.position.set(0.08, -0.36, 0.16);
    bouquet.rotation.x = 0.7;
    rightArmBuilt.pivot.add(bouquet);
  } else if (opts.variant === 'atharbo') {
    bodyPivot.scale.set(1.06, 1.05, 1.05);
    const caneShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.018, 0.92, 8),
      makeCelMat({ color: '#4B321F' })
    );
    caneShaft.position.set(0.11, -0.42, 0.14);
    caneShaft.rotation.x = 0.12;
    addInkOutline(caneShaft, 1.09);
    const caneKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 8),
      makeCelMat({ color: '#E8B648' })
    );
    caneKnob.position.set(0.11, 0.05, 0.19);
    rightArmBuilt.pivot.add(caneShaft, caneKnob);
  } else if (opts.variant === 'jasbean') {
    bodyPivot.scale.set(1.08, 1.0, 1.04);
    const cigar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.02, 0.2, 8),
      makeCelMat({ color: '#6E4427' })
    );
    cigar.rotation.z = Math.PI * 0.42;
    cigar.rotation.y = 0.28;
    cigar.position.set(-0.18, 0.05, 0.34);
    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 6, 6),
      new THREE.MeshBasicMaterial({ color: '#FF7838' })
    );
    ember.position.set(-0.27, 0.07, 0.37);
    headPivot.add(cigar, ember);

    const lensRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.018, 8, 16),
      makeCelMat({ color: '#E8B648' })
    );
    lensRim.position.set(0.11, -0.4, 0.18);
    const lensGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.088, 12),
      makeCelMat({ color: '#C6F2EC', transparent: true, opacity: 0.65 })
    );
    lensGlass.position.copy(lensRim.position);
    rightArmBuilt.pivot.add(lensRim, lensGlass);
  } else if (opts.variant === 'ishnoodle') {
    bodyPivot.scale.set(0.95, 0.98, 0.96);
    const notepad = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.22, 0.04),
      makeCelMat({ color: '#FAF2DE' })
    );
    notepad.position.set(-0.12, -0.34, 0.17);
    notepad.rotation.x = -0.35;
    addInkOutline(notepad, 1.06);
    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6),
      makeCelMat({ color: '#E9B44C' })
    );
    pencil.position.set(0.1, -0.36, 0.16);
    pencil.rotation.z = 0.6;
    leftArmBuilt.pivot.add(notepad);
    rightArmBuilt.pivot.add(pencil);
  } else if (opts.variant === 'shibibble') {
    bodyPivot.scale.set(1.04, 0.96, 1.04);
    const specs = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.012, 6, 12),
      makeCelMat({ color: '#D6A04C' })
    );
    specs.position.set(-0.175, 0.25, 0.23);
    const specsR = specs.clone();
    specsR.position.x = 0.175;
    headPivot.add(specs, specsR);

    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.25, 0.06),
      makeCelMat({ color: '#9D5B42' })
    );
    book.position.set(-0.12, -0.34, 0.17);
    book.rotation.x = -0.32;
    addInkOutline(book, 1.06);
    leftArmBuilt.pivot.add(book);
  } else if (opts.variant === 'shububble') {
    bodyPivot.scale.set(1.02, 0.98, 1.0);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.052, 0.09, 10),
      makeCelMat({ color: '#FAF2DF' })
    );
    cup.position.set(-0.11, -0.36, 0.16);
    const tea = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 10),
      makeCelMat({ color: '#83AA5E' })
    );
    tea.rotation.x = -Math.PI / 2;
    tea.position.set(-0.11, -0.313, 0.16);
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.16, 6),
      makeCelMat({ color: '#FFE496', emissive: new THREE.Color('#F2B84B'), emissiveIntensity: 0.9 })
    );
    lantern.position.set(0.12, -0.42, 0.14);
    leftArmBuilt.pivot.add(cup, tea);
    rightArmBuilt.pivot.add(lantern);
  } else if (opts.variant === 'bramble') {
    bodyPivot.scale.set(1.08, 0.96, 1.06);
    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.03, 12),
      makeCelMat({ color: '#986C44' })
    );
    tray.position.set(0.12, -0.38, 0.18);
    addInkOutline(tray, 1.05);
    const sconeMat = makeCelMat({ color: '#E8B25E' });
    [-0.05, 0.05].forEach((ox) => {
      const scone = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), sconeMat);
      scone.scale.set(1, 0.7, 1);
      scone.position.set(0.12 + ox, -0.34, 0.18);
      rightArmBuilt.pivot.add(scone);
    });
    rightArmBuilt.pivot.add(tray);
  } else if (opts.variant === 'clover') {
    bodyPivot.scale.set(0.95, 1.0, 0.95);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.06, 0.11, 10),
      makeCelMat({ color: '#C6745A' })
    );
    pot.position.set(-0.12, -0.37, 0.16);
    addInkOutline(pot, 1.06);
    const sprout = new THREE.Mesh(
      displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.072, 1), { amp: 0.018, freq: 14, seed: 4 }),
      makeCelMat({ color: '#7BB059' })
    );
    sprout.position.set(-0.12, -0.29, 0.16);
    leftArmBuilt.pivot.add(pot, sprout);
  } else if (opts.variant === 'pipkin') {
    bodyPivot.scale.set(0.94, 1.02, 0.96);
    const mailStack = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.08, 0.16),
      makeCelMat({ color: '#FAF2DF' })
    );
    mailStack.position.set(-0.12, -0.36, 0.17);
    addInkOutline(mailStack, 1.06);
    const seal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.02, 8),
      makeCelMat({ color: '#C86D52' })
    );
    seal.position.set(-0.12, -0.315, 0.17);
    leftArmBuilt.pivot.add(mailStack, seal);
  } else if (opts.variant === 'barnaby') {
    bodyPivot.scale.set(1.06, 1.02, 1.04);
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.095, 0.18, 6),
      makeCelMat({ color: '#FFE496', emissive: new THREE.Color('#F2B84B'), emissiveIntensity: 0.92 })
    );
    lantern.position.set(0.12, -0.44, 0.16);
    rightArmBuilt.pivot.add(lantern);
  } else if (opts.variant === 'fern') {
    bodyPivot.scale.set(0.95, 0.98, 0.95);
    ['#F2C55F', '#EB8E96', '#FAF4E2'].forEach((col, i) => {
      const fl = buildMiniBloom(col, '#DFAD4E', 1.15);
      fl.position.set(0.11 + (i - 1) * 0.04, -0.31 + (i % 2) * 0.03, 0.18);
      fl.rotation.x = 0.5;
      rightArmBuilt.pivot.add(fl);
    });
  }

  const rig: FrogRig = {
    root,
    bodyPivot,
    headPivot,
    throatSac,
    leftEyelid: eyelids[0],
    rightEyelid: eyelids[1],
    leftArmPivot: leftArmBuilt.pivot,
    rightArmPivot: rightArmBuilt.pivot,
    leftFootPivot,
    rightFootPivot,
    leftFoot: leftFootPivot,
    rightFoot: rightFootPivot,
    leftArm: leftArmBuilt.pivot,
    rightArm: rightArmBuilt.pivot,
    contactShadow,
    hatGroup,
    outfitGroup,
    skinMeshes: [
      torso,
      headMesh,
      ...leftArmBuilt.parts,
      ...rightArmBuilt.parts,
      eyelids[0],
      eyelids[1],
    ],
    bellyMeshes: [belly, throatSac],
    currentColor: opts.frogColor,
    currentHat: 'none',
    currentOutfit: 'none',
    clothTex: opts.clothWeaveTex,
    travelerCoatTex: opts.travelerCoatTex,
    navyDotsTex: opts.navyDotsTex,
    dispose: () => {
      skinMat.dispose();
      bellyMat.dispose();
      trouserMat.dispose();
      cuffMat.dispose();
      strapMat.dispose();
      sleeveMat.dispose();
      irisMat.dispose();
      pupilMat.dispose();
      eyeGlintMat.dispose();
      lipMat.dispose();
      cheekMat.dispose();
      shadowMat.dispose();
    },
  };

  applyFrogHat(rig, opts.hat);
  applyFrogOutfit(rig, opts.outfit);

  return rig;
}

export function applyFrogColor(rig: FrogRig, frogColor: FrogColorId, isGolden = false) {
  if (rig.currentColor === frogColor || isGolden) return;
  rig.currentColor = frogColor;
  const def = FROG_COLORS.find((c) => c.id === frogColor) || FROG_COLORS[0];
  const skinMat = rig.skinMeshes[0].material as THREE.MeshToonMaterial;
  const bellyMat = rig.bellyMeshes[0].material as THREE.MeshToonMaterial;
  skinMat.color.set(def.hex);
  bellyMat.color.set(def.belly);
}

export function applyFrogHat(rig: FrogRig, hat: HatId) {
  if (rig.currentHat === hat && rig.hatGroup.children.length > 0) return;
  rig.currentHat = hat;
  while (rig.hatGroup.children.length > 0) {
    const child = rig.hatGroup.children.pop()!;
    rig.hatGroup.remove(child);
    child.traverse((o) => {
      if (o instanceof THREE.Mesh && !o.userData.isInkOutline) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  }

  if (hat === 'none') return;

  if (hat === 'flowercrown') {
    const vine = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.03, 8, 20),
      makeCelMat({ color: '#5A843E' })
    );
    vine.rotation.x = Math.PI / 2;
    rig.hatGroup.add(vine);

    // Signature crisp cream-white traveler headscarf with draped tails (matches traveler frogs!)
    const wrapMat = makeCelMat({
      map: rig.clothTex || null,
      color: '#FAF5E6',
    });
    const headscarf = new THREE.Mesh(
      new THREE.SphereGeometry(0.285, 14, 10, Math.PI * 0.6, Math.PI * 0.8, 0.16, Math.PI * 0.72),
      wrapMat
    );
    headscarf.position.set(0, -0.055, -0.045);
    addInkOutline(headscarf, 1.045);

    const tailL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 6), wrapMat);
    tailL.position.set(-0.1, -0.22, -0.23);
    tailL.rotation.x = 0.25;
    tailL.rotation.z = -0.2;
    addInkOutline(tailL, 1.05);
    const tailR = tailL.clone();
    tailR.position.x = 0.1;
    tailR.rotation.z = 0.2;
    rig.hatGroup.add(headscarf, tailL, tailR);

    // Lush marigold-orange, golden, coral & cream poppies + splayed green leaves
    const petalColors = ['#F79C3C', '#FAD65C', '#EF7046', '#FAF4E4', '#F5A668', '#F28B3C'];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const fl = buildMiniBloom(petalColors[i % petalColors.length], '#4E311A', 1.56);
      fl.position.set(Math.cos(ang) * 0.26, 0.045 + (i % 2) * 0.032, Math.sin(ang) * 0.24);
      fl.rotation.x = Math.sin(ang) * 0.45;
      fl.rotation.z = -Math.cos(ang) * 0.45;
      rig.hatGroup.add(fl);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.058, 6, 5),
        makeCelMat({ color: '#83B356' })
      );
      leaf.scale.set(1.55, 0.24, 0.62);
      leaf.position.set(Math.cos(a) * 0.31, 0.072, Math.sin(a) * 0.26);
      leaf.rotation.y = -a;
      leaf.rotation.z = 0.45;
      addInkOutline(leaf, 1.06);
      rig.hatGroup.add(leaf);
    }
  } else if (hat === 'tophat') {
    const felt = makeCelMat({ map: rig.clothTex || null, color: '#272B24' });
    const bandMat = makeCelMat({ color: '#E8B242' });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.04, 18), felt);
    addInkOutline(brim, 1.045);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.33, 18), felt);
    crown.position.y = 0.18;
    addInkOutline(crown, 1.048);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.06, 18), bandMat);
    band.position.y = 0.05;
    rig.hatGroup.add(brim, crown, band);
  } else if (hat === 'deerstalker') {
    const tweed = makeCelMat({ map: rig.clothTex || null, color: '#8C6E4F' });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), tweed);
    addInkOutline(cap, 1.045);
    const visorF = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.18), tweed);
    visorF.position.set(0, 0.01, 0.24);
    const visorB = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.14), tweed);
    visorB.position.set(0, 0.01, -0.23);
    rig.hatGroup.add(cap, visorF, visorB);
  } else if (hat === 'pressvisor') {
    const capMat = makeCelMat({ map: rig.clothTex || null, color: '#618852' });
    const brimMat = makeCelMat({ color: '#7CB8AE' });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 16, 1, true), capMat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.025, 16, 1, false, -Math.PI * 0.4, Math.PI * 0.8), brimMat);
    brim.position.set(0, -0.02, 0.12);
    addInkOutline(brim, 1.05);
    rig.hatGroup.add(band, brim);
  } else if (hat === 'partyhat') {
    const coneMat = makeCelMat({ map: rig.clothTex || null, color: '#D47658' });
    const trimMat = makeCelMat({ color: '#F0BD54' });
    const pomMat = makeCelMat({ color: '#FAF2DF' });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.44, 16), coneMat);
    cone.position.y = 0.2;
    addInkOutline(cone, 1.05);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 16), trimMat);
    ring.rotation.x = Math.PI / 2;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), pomMat);
    pom.position.y = 0.43;
    addInkOutline(pom, 1.07);
    rig.hatGroup.add(cone, ring, pom);
  } else if (hat === 'goldcrown') {
    const goldMat = makeCelMat({ color: '#F0BC4D' });
    const gemMat = makeCelMat({ color: '#7BC2B9' });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.12, 16), goldMat);
    base.position.y = 0.05;
    addInkOutline(base, 1.045);
    rig.hatGroup.add(base);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.14, 6), goldMat);
      spike.position.set(Math.cos(a) * 0.19, 0.15, Math.sin(a) * 0.19);
      rig.hatGroup.add(spike);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), gemMat);
    gem.position.set(0, 0.06, 0.22);
    rig.hatGroup.add(gem);
  }
}

export function applyFrogOutfit(rig: FrogRig, outfit: OutfitId) {
  if (rig.currentOutfit === outfit && rig.outfitGroup.children.some((c) => c.userData.isDynamicOutfit)) {
    return;
  }
  rig.currentOutfit = outfit;
  const toRemove: THREE.Object3D[] = [];
  rig.outfitGroup.children.forEach((c) => {
    if (c.userData.isDynamicOutfit) toRemove.push(c);
  });
  toRemove.forEach((c) => {
    rig.outfitGroup.remove(c);
    c.traverse((o) => {
      if (o instanceof THREE.Mesh && !o.userData.isInkOutline) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  });

  const wrapper = new THREE.Group();
  wrapper.userData.isDynamicOutfit = true;

  if (outfit === 'waistcoat') {
    const coatMat = makeCelMat({ map: rig.clothTex || null, color: '#2F5552' });
    const vestMat = makeCelMat({ map: rig.clothTex || null, color: '#D69B3A' });
    const shirtMat = makeCelMat({ map: rig.clothTex || null, color: '#FAF3E2' });
    const brassMat = makeCelMat({ color: '#F0BC4D' });

    const coat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.35, 0.64, 16, 1, true, Math.PI * 0.22, Math.PI * 1.56),
      coatMat
    );
    coat.position.set(0, 0.68, 0);
    addInkOutline(coat, 1.036);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.275, 0.24, 0.16, 14, 1, true, Math.PI * 0.26, Math.PI * 1.48),
      coatMat
    );
    collar.position.set(0, 1.0, 0.01);
    addInkOutline(collar, 1.04);

    const vest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.26, 0.44, 14, 1, true, -Math.PI * 0.26, Math.PI * 0.52),
      vestMat
    );
    vest.position.set(0, 0.72, 0.02);

    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.08), shirtMat);
    shirt.position.set(0, 0.94, 0.18);

    [-1, 1].forEach((side) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.28, 0.03), coatMat);
      lapel.position.set(side * 0.125, 0.84, 0.22);
      lapel.rotation.z = side * 0.18;
      lapel.rotation.y = -side * 0.35;
      wrapper.add(lapel);
    });

    const lapelFlower = buildMiniBloom('#FAF3E2', '#E2A94C', 0.95);
    lapelFlower.position.set(0.17, 0.84, 0.23);
    lapelFlower.rotation.x = Math.PI / 2;
    wrapper.add(coat, collar, vest, shirt, lapelFlower);

    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), brassMat);
      btn.position.set(0, 0.58 + i * 0.075, 0.27);
      wrapper.add(btn);
    }
  } else if (outfit === 'trenchcoat') {
    const suitMat = makeCelMat({ map: rig.clothTex || null, color: '#2C3032' });
    const shirtMat = makeCelMat({ map: rig.clothTex || null, color: '#FAF3E6' });
    const bowMat = makeCelMat({ map: rig.clothTex || null, color: '#C95443' });

    const coat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.35, 0.64, 16, 1, true, Math.PI * 0.2, Math.PI * 1.6),
      suitMat
    );
    coat.position.set(0, 0.68, 0);
    addInkOutline(coat, 1.038);

    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.06), shirtMat);
    shirtV.position.set(0, 0.78, 0.2);

    const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 4), bowMat);
    bowL.rotation.z = -Math.PI / 2;
    bowL.position.set(-0.05, 0.95, 0.24);
    const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 4), bowMat);
    bowR.rotation.z = Math.PI / 2;
    bowR.position.set(0.05, 0.95, 0.24);
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), bowMat);
    bowKnot.position.set(0, 0.95, 0.25);

    wrapper.add(coat, shirtV, bowL, bowR, bowKnot);
  } else if (outfit === 'apron') {
    const tunicMat = makeCelMat({ map: rig.clothTex || null, color: '#688F59' });
    const linenMat = makeCelMat({ map: rig.clothTex || null, color: '#FAF3E2' });
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.28, 0.52, 14), tunicMat);
    tunic.position.set(0, 0.72, 0);
    addInkOutline(tunic, 1.038);
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.06), linenMat);
    bib.position.set(0, 0.68, 0.23);
    addInkOutline(bib, 1.045);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 16), linenMat);
    strap.rotation.x = Math.PI / 2;
    strap.position.set(0, 0.88, 0.02);
    wrapper.add(tunic, bib, strap);
  } else {
    const haoriColor = outfit === 'scarf' ? '#F8F0DC' : '#FBF5E4';
    const trimColor = outfit === 'scarf' ? '#D67652' : '#DF7F52';
    const haoriMat = makeCelMat({
      map: rig.travelerCoatTex || rig.clothTex || null,
      color: haoriColor,
      side: THREE.DoubleSide,
    });
    const innerShirtMat = makeCelMat({
      map: rig.clothTex || null,
      color: '#526D54',
    });
    const trimMat = makeCelMat({ map: rig.clothTex || null, color: trimColor });
    const scarfMat = makeCelMat({ map: rig.navyDotsTex || rig.clothTex || null, color: '#FFFFFF' });
    const bagMat = makeCelMat({ color: '#6B4830' });
    const tasselMat = makeCelMat({ color: '#EE8C42' });

    // Patterned olive inner tunic visible through open front of the flared traveler haori
    const innerTunic = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.24, 0.42, 12, 1, true, -Math.PI * 0.26, Math.PI * 0.52),
      innerShirtMat
    );
    innerTunic.position.set(0, 0.72, 0.02);

    // Flared cream bohemian traveler haori coat with geometric hem
    const haori = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.365, 0.62, 16, 1, true, Math.PI * 0.18, Math.PI * 1.64),
      haoriMat
    );
    haori.position.set(0, 0.7, 0);
    addInkOutline(haori, 1.036);

    // Terracotta & sage patterned hem band
    const hemBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.348, 0.37, 0.075, 16, 1, true, Math.PI * 0.18, Math.PI * 1.64),
      trimMat
    );
    hemBand.position.set(0, 0.43, 0);

    // Chunky dark navy dotted neck kerchief + front triangular bib
    const neckerchief = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.066, 8, 18), scarfMat);
    neckerchief.rotation.x = Math.PI / 2;
    neckerchief.position.set(0, 1.0, 0.02);
    addInkOutline(neckerchief, 1.05);

    const kerchiefPoint = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 4), scarfMat);
    kerchiefPoint.rotation.x = Math.PI;
    kerchiefPoint.rotation.y = Math.PI / 4;
    kerchiefPoint.scale.set(1.15, 0.9, 0.45);
    kerchiefPoint.position.set(0, 0.91, 0.2);
    addInkOutline(kerchiefPoint, 1.05);

    // Traveler backpack + dangling orange tassels
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.18), bagMat);
    pack.position.set(0, 0.76, -0.27);
    addInkOutline(pack, 1.05);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.1, 0.19), trimMat);
    flap.position.set(0, 0.88, -0.27);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.022, 6, 16), bagMat);
    strap.rotation.y = Math.PI / 4;
    strap.position.set(0, 0.76, 0);
    [-0.14, 0.14].forEach((tx) => {
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.13, 6), tasselMat);
      tassel.position.set(tx, 0.56, -0.25);
      wrapper.add(tassel);
    });

    wrapper.add(innerTunic, haori, hemBand, neckerchief, kerchiefPoint, pack, flap, strap);
  }

  rig.outfitGroup.add(wrapper);
}

// ============================================================================
// FRAMED ARTWORK (USED INDOORS ON WALLS & VILLAGE NOTICEBOARD)
// ============================================================================

export function createFramedIllustration(
  imageUrl: string,
  width: number,
  height: number,
  options?: { easel?: boolean; frameColor?: string; emissive?: boolean }
): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: options?.frameColor || '#7D5432',
    roughness: 0.86,
  });
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.22, height + 0.22, 0.1),
    frameMat
  );
  backing.castShadow = true;
  backing.receiveShadow = true;
  addInkOutline(backing, 1.03);
  group.add(backing);

  const tex = getImageTexture(imageUrl);
  const artMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.78,
    metalness: 0.0,
    emissive: options?.emissive ? new THREE.Color('#2D2518') : new THREE.Color('#000000'),
    emissiveMap: options?.emissive ? tex : null,
    emissiveIntensity: options?.emissive ? 0.26 : 0,
  });

  const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), artMat);
  artPlane.position.z = 0.055;
  group.add(artPlane);

  if (options?.easel) {
    const legGeo = new THREE.CylinderGeometry(0.05, 0.06, height * 1.45, 8);
    const legL = new THREE.Mesh(legGeo, frameMat);
    legL.position.set(-width * 0.36, -height * 0.35, -0.1);
    legL.rotation.z = -0.12;
    const legR = new THREE.Mesh(legGeo, frameMat);
    legR.position.set(width * 0.36, -height * 0.35, -0.1);
    legR.rotation.z = 0.12;
    const legB = new THREE.Mesh(legGeo, frameMat);
    legB.position.set(0, -height * 0.35, -0.45);
    legB.rotation.x = 0.32;
    group.add(legL, legR, legB);
  }

  return group;
}

// ============================================================================
// HAND-CRAFTED STORYBOOK ARCHITECTURE & COTTAGES
// ============================================================================

function buildStorybookGableRoofGeo(width: number, depth: number, height: number): THREE.BufferGeometry {
  const hw = width * 0.56;
  const hd = depth * 0.58;
  const segX = 12;
  const segZ = 8;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const z = -hd + vz * hd * 2;
    const ridgeSag = -Math.sin(vz * Math.PI) * 0.18;
    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const nx = vx * 2 - 1;
      const x = nx * hw;
      const absX = Math.abs(nx);
      const slopeY = (1 - Math.pow(absX, 0.86)) * height + ridgeSag * (1 - absX * 0.5);
      const flareOut = Math.pow(absX, 2.2) * 0.22;
      positions.push(x + Math.sign(nx) * flareOut, slopeY, z);
      uvs.push(vz * 2.2, absX * 1.4);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = (iz + 1) * (segX + 1) + ix;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildCrookedChimney(stoneMat: THREE.Material): THREE.Group {
  const ch = new THREE.Group();
  const base = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.BoxGeometry(0.7, 1.55, 0.7, 4, 6, 4), { amp: 0.045, freq: 3.5, seed: 3 }),
    stoneMat
  );
  base.position.y = 0.75;
  base.castShadow = true;
  addInkOutline(base, 1.045);

  const upper = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.BoxGeometry(0.58, 1.3, 0.58, 4, 5, 4), { amp: 0.04, freq: 4.0, seed: 8 }),
    stoneMat
  );
  upper.position.set(0.06, 1.9, -0.03);
  upper.rotation.z = -0.06;
  upper.castShadow = true;
  addInkOutline(upper, 1.05);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.14, 0.74), stoneMat);
  crown.position.set(0.08, 2.58, -0.03);
  addInkOutline(crown, 1.05);

  const potMat = new THREE.MeshStandardMaterial({ color: '#9D5D46', roughness: 0.88 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 10), potMat);
  pot.position.set(0.09, 2.77, -0.03);
  addInkOutline(pot, 1.07);

  ch.add(base, upper, crown, pot);
  return ch;
}

function buildFlowerBox(woodMat: THREE.Material, width: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, 0.24), woodMat);
  addInkOutline(box, 1.05);
  g.add(box);
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#56783E', roughness: 0.88 });
  const cols = ['#DF848C', '#E6BF5C', '#F2E7D0', '#96B2C6'];
  for (let i = 0; i < 4; i++) {
    const ox = -width * 0.32 + (i / 3) * width * 0.64;
    const tuft = new THREE.Mesh(
      displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.11, 1), { amp: 0.025, freq: 8, seed: seed + i }),
      foliageMat
    );
    tuft.position.set(ox, 0.1, 0.02);
    g.add(tuft);
    const fl = buildMiniBloom(cols[(i + seed) % cols.length], '#E5B24C', 1.45);
    fl.position.set(ox + (i % 2 === 0 ? 0.03 : -0.03), 0.18, 0.08);
    fl.rotation.x = 0.4;
    g.add(fl);
  }
  return g;
}

/**
 * Helper to create a cluster of crossed alpha-cutout botanical leaf cards for organic storybook canopies & ivy.
 */
function buildLeafClusterMesh(
  size: number,
  leafMat: THREE.MeshStandardMaterial,
  seed: number,
  count = 3
): THREE.Group {
  const g = new THREE.Group();
  const cardGeo = new THREE.PlaneGeometry(size, size);
  for (let i = 0; i < count; i++) {
    const card = new THREE.Mesh(cardGeo, leafMat);
    card.rotation.y = (i / count) * Math.PI + (seed % 5) * 0.3;
    card.rotation.x = ((i % 2 === 0 ? 1 : -1) * 0.38) + ((seed % 3) - 1) * 0.12;
    card.rotation.z = ((i % 3) - 1) * 0.28;
    card.castShadow = true;
    card.receiveShadow = true;
    g.add(card);
  }
  return g;
}

export function buildHalfTimberCottage(opts: {
  width: number;
  depth: number;
  halfTimberTex: THREE.Texture;
  shingleTex: THREE.Texture;
  tealShingleTex?: THREE.Texture;
  useTealRoof?: boolean;
  roofBump?: THREE.Texture;
  latticeTex: THREE.Texture;
  barkTex: THREE.Texture;
  stoneTex: THREE.Texture;
  foliageTex?: THREE.Texture;
  leafClusterTex?: THREE.Texture;
  warmGlowTex?: THREE.Texture;
  roofTint?: string;
  hasBalcony?: boolean;
  hasStairs?: boolean;
  turquoiseDoor?: boolean;
  seed?: number;
}): { group: THREE.Group; roofMat: THREE.MeshStandardMaterial } {
  const { width: w, depth: d } = opts;
  const seed = opts.seed ?? 7;
  const group = new THREE.Group();

  const stoneMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.stoneTex, roughness: 0.92 }),
    0.1,
    0.22
  );
  const wallMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.halfTimberTex, roughness: 0.88 }),
    0.1,
    0.18
  );
  const woodMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.barkTex, color: '#8A5C38', roughness: 0.84 }),
    0.08,
    0.16
  );
  const activeShingle = opts.useTealRoof && opts.tealShingleTex ? opts.tealShingleTex : opts.shingleTex;
  const roofMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({
      map: activeShingle,
      bumpMap: opts.roofBump || null,
      bumpScale: 0.048,
      color: opts.useTealRoof ? '#FFFFFF' : opts.roofTint || '#E08C70',
      roughness: 0.82,
      side: THREE.DoubleSide,
    }),
    0.1,
    0.16
  );
  const doorMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({
      color: opts.turquoiseDoor !== false ? '#53BFB5' : '#855834',
      roughness: 0.74,
    }),
    0.07,
    0.14
  );
  const shutterMat = new THREE.MeshStandardMaterial({
    color: opts.useTealRoof ? '#529B92' : seed % 2 === 0 ? '#689352' : '#71A3A1',
    roughness: 0.82,
  });
  const winMat = new THREE.MeshStandardMaterial({
    map: opts.latticeTex,
    emissive: new THREE.Color('#FFD268'),
    emissiveMap: opts.latticeTex,
    emissiveIntensity: 1.48,
    roughness: 0.34,
  });

  // Irregular mossy stone plinth + timber stilt porch deck
  const plinth = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.BoxGeometry(w + 0.65, 0.58, d + 0.65, 6, 3, 6), { amp: 0.055, freq: 2.2, seed }),
    stoneMat
  );
  plinth.position.y = 0.29;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  addInkOutline(plinth, 1.022);
  group.add(plinth);

  const frontZ = d * 0.5 + 0.04;
  if (opts.hasStairs) {
    // Raised storybook wooden deck porch & front wooden plank staircase with handrails
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.14, 0.92), woodMat);
    porchDeck.position.set(0, 0.62, frontZ + 0.44);
    porchDeck.castShadow = true;
    porchDeck.receiveShadow = true;
    addInkOutline(porchDeck, 1.03);
    group.add(porchDeck);

    [-w * 0.36, w * 0.36].forEach((px) => {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.66, 6), woodMat);
      stilt.position.set(px, 0.3, frontZ + 0.82);
      addInkOutline(stilt, 1.06);
      group.add(stilt);
    });

    // Porch side flower-filled railings
    [-w * 0.26, w * 0.26].forEach((rx, idx) => {
      const pRail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.24, 0.08, 0.08), woodMat);
      pRail.position.set(rx, 1.06, frontZ + 0.84);
      group.add(pRail);
      for (let k = -1; k <= 1; k++) {
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 6), woodMat);
        bal.position.set(rx + k * 0.24, 0.84, frontZ + 0.84);
        group.add(bal);
      }
      const pBox = buildFlowerBox(woodMat, w * 0.24, seed + idx * 7);
      pBox.position.set(rx, 1.08, frontZ + 0.92);
      group.add(pBox);
    });

    // 4-step wooden plank staircase leading down from porch
    for (let st = 0; st < 4; st++) {
      const tread = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.24), woodMat);
      tread.position.set(0, 0.52 - st * 0.14, frontZ + 0.98 + st * 0.22);
      tread.castShadow = true;
      tread.receiveShadow = true;
      addInkOutline(tread, 1.04);
      group.add(tread);
    }
    [-0.6, 0.6].forEach((sx) => {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 1.05), woodMat);
      stringer.position.set(sx, 0.32, frontZ + 1.3);
      stringer.rotation.x = 0.52;
      addInkOutline(stringer, 1.05);
      const stairRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 1.08), woodMat);
      stairRail.position.set(sx, 0.78, frontZ + 1.3);
      stairRail.rotation.x = 0.52;
      const postBot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.58, 6), woodMat);
      postBot.position.set(sx, 0.29, frontZ + 1.78);
      addInkOutline(postBot, 1.06);
      group.add(stringer, stairRail, postBot);
    });
  } else {
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 0.68), stoneMat);
    step1.position.set(0, 0.12, d * 0.5 + 0.58);
    step1.receiveShadow = true;
    addInkOutline(step1, 1.04);
    group.add(step1);
  }

  // Main half-timbered ground story
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, 2.55, d), wallMat);
  body.position.y = 1.82;
  body.castShadow = true;
  body.receiveShadow = true;
  addInkOutline(body, 1.022);
  group.add(body);

  // Actual 3D timber corner posts & horizontal cornice beams
  [-w * 0.5, w * 0.5].forEach((cx) => {
    [-d * 0.5, d * 0.5].forEach((cz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.62, 0.2), woodMat);
      col.position.set(cx, 1.82, cz);
      col.castShadow = true;
      addInkOutline(col, 1.06);
      group.add(col);
    });
  });

  const beltBeam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.16, d + 0.28), woodMat);
  beltBeam.position.y = 3.04;
  beltBeam.castShadow = true;
  addInkOutline(beltBeam, 1.025);
  group.add(beltBeam);

  // Overhanging upper timbered loft story
  const loft = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 1.32, d * 0.92), wallMat);
  loft.position.y = 3.55;
  loft.castShadow = true;
  loft.receiveShadow = true;
  addInkOutline(loft, 1.024);
  group.add(loft);

  // Gable wall end triangles + arched attic window in front gable
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-w * 0.48, 0);
  gableShape.lineTo(w * 0.48, 0);
  gableShape.lineTo(0, 2.2);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: d * 0.92, bevelEnabled: false });
  gableGeo.translate(0, 4.12, -d * 0.46);
  const gableMesh = new THREE.Mesh(gableGeo, wallMat);
  gableMesh.castShadow = true;
  addInkOutline(gableMesh, 1.02);
  group.add(gableMesh);

  const gableWin = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16), winMat);
  gableWin.position.set(0, 4.78, d * 0.47);
  const gableWinRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 7, 16), woodMat);
  gableWinRim.position.copy(gableWin.position);
  group.add(gableWin, gableWinRim);

  // Curved swooping storybook gable roof + sepia ink silhouette
  const roofMesh = new THREE.Mesh(buildStorybookGableRoofGeo(w * 1.14, d * 1.18, 2.45), roofMat);
  roofMesh.position.y = 4.02;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  addInkOutline(roofMesh, 1.026);
  group.add(roofMesh);

  // Carved dark timber gable bargeboards + crossed X-finials at front & back peaks!
  [-d * 0.64, d * 0.64].forEach((bz) => {
    [-1, 1].forEach((side) => {
      const barge = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.16, 0.12), woodMat);
      barge.position.set(side * w * 0.29, 5.26, bz);
      barge.rotation.z = -side * 0.72;
      addInkOutline(barge, 1.06);
      group.add(barge);

      // Crossed storybook X-finial horn protruding above gable apex
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.92, 6), woodMat);
      finial.position.set(side * 0.18, 6.46, bz);
      finial.rotation.z = -side * 0.56;
      addInkOutline(finial, 1.06);
      group.add(finial);
    });
  });

  // Ridge timber beam + mossy roof patches
  const ridgeBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, d * 1.36, 8), woodMat);
  ridgeBeam.rotation.x = Math.PI / 2;
  ridgeBeam.position.set(0, 6.32, 0);
  addInkOutline(ridgeBeam, 1.08);
  group.add(ridgeBeam);

  const roofMossMat = new THREE.MeshStandardMaterial({
    map: opts.foliageTex || null,
    color: '#5C7C3E',
    roughness: 0.92,
  });
  for (let m = 0; m < 4; m++) {
    const patch = new THREE.Mesh(
      displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.32, 1), { amp: 0.08, freq: 5, seed: seed + m * 3 }),
      roofMossMat
    );
    patch.scale.set(1.4, 0.35, 1.1);
    patch.position.set(
      (m % 2 === 0 ? -1 : 1) * w * 0.24,
      5.24 - (m % 2) * 0.3,
      (m < 2 ? -1 : 1) * d * 0.22
    );
    patch.rotation.z = m % 2 === 0 ? 0.55 : -0.55;
    group.add(patch);
  }

  // Dormer window peeking from front-side roof slope
  const dormerGroup = new THREE.Group();
  dormerGroup.position.set(w * 0.22, 4.98, d * 0.12);
  dormerGroup.rotation.y = Math.PI / 2;
  const dormerBox = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.78, 0.85), wallMat);
  addInkOutline(dormerBox, 1.04);
  const dormerRoof = new THREE.Mesh(buildStorybookGableRoofGeo(1.02, 1.06, 0.7), roofMat);
  dormerRoof.position.y = 0.36;
  addInkOutline(dormerRoof, 1.04);
  const dormerWin = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), winMat);
  dormerWin.position.set(0, -0.02, 0.44);
  dormerGroup.add(dormerBox, dormerRoof, dormerWin);
  if (opts.warmGlowTex) {
    const halo = buildWarmGlowHalo(opts.warmGlowTex, 1.25, '#FFC864', 0.48);
    halo.position.set(0, 0, 0.65);
    dormerGroup.add(halo);
  }
  group.add(dormerGroup);

  // Front wooden balcony, carved handrail & cascading flower box
  if (opts.hasBalcony !== false) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.14, 0.86), woodMat);
    deck.position.set(0, 2.98, d * 0.52);
    deck.castShadow = true;
    addInkOutline(deck, 1.04);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.09, 0.1), woodMat);
    rail.position.set(0, 3.48, d * 0.52 + 0.36);
    const balFlower = buildFlowerBox(woodMat, w * 0.62, seed + 19);
    balFlower.position.set(0, 3.44, d * 0.52 + 0.46);
    group.add(deck, rail, balFlower);
    for (let i = -3; i <= 3; i++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.48, 6), woodMat);
      post.position.set((i / 3) * (w * 0.34), 3.22, d * 0.52 + 0.36);
      group.add(post);
    }
  }

  // Arched turquoise painted front door, timber frame, awning hood & hanging porch lantern
  const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.16, 12), doorMat);
  doorArch.rotation.x = Math.PI / 2;
  doorArch.position.set(0, 1.72, frontZ);
  addInkOutline(doorArch, 1.05);
  const doorBody = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.24, 0.16), doorMat);
  doorBody.position.set(0, 1.1, frontZ);
  const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.32, 0.1), woodMat);
  doorTrim.position.set(0, 1.1, frontZ - 0.03);
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 7, 7),
    new THREE.MeshStandardMaterial({ color: '#E9B44C', metalness: 0.72, roughness: 0.3 })
  );
  knob.position.set(0.28, 1.12, frontZ + 0.1);
  const doorHood = new THREE.Mesh(buildStorybookGableRoofGeo(1.48, 0.82, 0.62), roofMat);
  doorHood.position.set(0, 2.2, frontZ + 0.28);
  addInkOutline(doorHood, 1.04);
  group.add(doorTrim, doorArch, doorBody, knob, doorHood);

  const porchLantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 0.18, 6),
    new THREE.MeshStandardMaterial({
      color: '#FFE69C',
      emissive: new THREE.Color('#F2B249'),
      emissiveIntensity: 1.28,
      roughness: 0.3,
    })
  );
  porchLantern.position.set(0.68, 2.02, frontZ + 0.45);
  group.add(porchLantern);
  if (opts.warmGlowTex) {
    const lHalo = buildWarmGlowHalo(opts.warmGlowTex, 1.5, '#FFCC66', 0.66);
    lHalo.position.set(0.68, 2.02, frontZ + 0.5);
    group.add(lHalo);
  }

  // Glowing front & side windows with wooden shutters, flower boxes & warm amber glow halos
  [-w * 0.31, w * 0.31].forEach((wx, idx) => {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.78), winMat);
    win.position.set(wx, 1.74, frontZ + 0.03);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.88, 0.06), woodMat);
    frame.position.set(wx, 1.74, frontZ);
    const shutterL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.84, 0.06), shutterMat);
    shutterL.position.set(wx - 0.5, 1.74, frontZ + 0.02);
    addInkOutline(shutterL, 1.07);
    const shutterR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.84, 0.06), shutterMat);
    shutterR.position.set(wx + 0.5, 1.74, frontZ + 0.02);
    addInkOutline(shutterR, 1.07);
    const fbox = buildFlowerBox(woodMat, 0.86, seed + idx * 5);
    fbox.position.set(wx, 1.24, frontZ + 0.14);
    group.add(frame, win, shutterL, shutterR, fbox);

    if (opts.warmGlowTex) {
      const wHalo = buildWarmGlowHalo(opts.warmGlowTex, 1.65, '#FFCA68', 0.52);
      wHalo.position.set(wx, 1.74, frontZ + 0.25);
      group.add(wHalo);
    }
  });

  // Side windows + glow halos for 360-degree camera orbit
  [-w * 0.5 - 0.04, w * 0.5 + 0.04].forEach((sx, sideIdx) => {
    const rotY = sideIdx === 0 ? -Math.PI / 2 : Math.PI / 2;
    const sWin = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.76), winMat);
    sWin.position.set(sx, 1.75, 0);
    sWin.rotation.y = rotY;
    const fbox = buildFlowerBox(woodMat, 0.85, seed + sideIdx + 9);
    fbox.position.set(sx + (sideIdx === 0 ? -0.1 : 0.1), 1.26, 0);
    fbox.rotation.y = rotY;
    group.add(sWin, fbox);
    if (opts.warmGlowTex) {
      const sHalo = buildWarmGlowHalo(opts.warmGlowTex, 1.5, '#FFCA68', 0.45);
      sHalo.position.set(sx + (sideIdx === 0 ? -0.22 : 0.22), 1.75, 0);
      group.add(sHalo);
    }
  });

  // Back garden window
  const backWin = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.78), winMat);
  backWin.position.set(0, 1.75, -d * 0.5 - 0.03);
  backWin.rotation.y = Math.PI;
  group.add(backWin);

  // Painted leaf-card climbing ivy & flowering hedges around stone plinth
  const vineCardMat = opts.leafClusterTex
    ? new THREE.MeshStandardMaterial({
        map: opts.leafClusterTex,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.88,
      })
    : applyStorybookGouache(
        new THREE.MeshStandardMaterial({ map: opts.foliageTex || null, color: '#5D8047', roughness: 0.9 }),
        0.08,
        0.18
      );

  for (let i = 0; i < 6; i++) {
    const bx = -w * 0.44 + (i / 5) * (w * 0.88);
    if (Math.abs(bx) < 0.72) continue;
    if (opts.leafClusterTex) {
      const bush = buildLeafClusterMesh(0.95 + (i % 2) * 0.22, vineCardMat, seed + i, 3);
      bush.position.set(bx, 0.82, frontZ + 0.22);
      group.add(bush);
    } else {
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), vineCardMat);
      bush.position.set(bx, 0.58, frontZ + 0.25);
      group.add(bush);
    }
    if (i % 2 === 0) {
      const rose = buildMiniBloom('#DC828B', '#E5B454', 1.75);
      rose.position.set(bx + 0.05, 0.9, frontZ + 0.42);
      rose.rotation.x = 0.5;
      group.add(rose);
    }
  }

  // Crooked storybook stone chimney
  const chimney = buildCrookedChimney(stoneMat);
  chimney.position.set(w * 0.26, 4.35, -d * 0.16);
  group.add(chimney);

  return { group, roofMat };
}

/**
 * Giant Multi-Story Hollow Tree House with 3 stacked glowing round diorama windows,
 * wooden rung ladder, flared gnarled roots, climbing vines & lush leaf-card crown.
 */
export function buildTreeTrunkInn(opts: {
  width: number;
  barkTex: THREE.Texture;
  barkBump?: THREE.Texture;
  shingleTex: THREE.Texture;
  latticeTex: THREE.Texture;
  foliageTex?: THREE.Texture;
  leafClusterTex?: THREE.Texture;
  warmGlowTex?: THREE.Texture;
}): { group: THREE.Group; roofMat: THREE.MeshStandardMaterial } {
  const w = opts.width;
  const group = new THREE.Group();
  const barkMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({
      map: opts.barkTex,
      bumpMap: opts.barkBump || null,
      bumpScale: 0.05,
      roughness: 0.92,
    }),
    0.1,
    0.26
  );
  const roofMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.shingleTex, color: '#45837C', roughness: 0.84 }),
    0.1,
    0.22
  );
  const winMat = new THREE.MeshStandardMaterial({
    map: opts.latticeTex,
    emissive: new THREE.Color('#FFD670'),
    emissiveMap: opts.latticeTex,
    emissiveIntensity: 1.52,
    roughness: 0.32,
  });
  const woodMat = new THREE.MeshStandardMaterial({ map: opts.barkTex, color: '#7D5432', roughness: 0.84 });

  const trunkH = 5.4;
  const trunkGeo = displaceGeometryOrganic(
    new THREE.CylinderGeometry(w * 0.38, w * 0.62, trunkH, 18, 8),
    { amp: 0.14, freq: 1.85, seed: 22 }
  );
  const trunk = new THREE.Mesh(trunkGeo, barkMat);
  trunk.position.y = trunkH * 0.5;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  addInkOutline(trunk, 1.03);
  group.add(trunk);

  // Flared gnarled roots
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + 0.3;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * w * 0.36, 1.15, Math.sin(a) * w * 0.36),
      new THREE.Vector3(Math.cos(a) * w * 0.56, 0.38, Math.sin(a) * w * 0.56),
      new THREE.Vector3(Math.cos(a) * w * 0.74, 0.05, Math.sin(a) * w * 0.74),
    ]);
    const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 6, 0.24, 7, false), barkMat);
    root.castShadow = true;
    addInkOutline(root, 1.05);
    group.add(root);
  }

  // Cozy wrap-around eave & upper loft eave
  const eave1 = new THREE.Mesh(new THREE.ConeGeometry(w * 0.62, 0.85, 16), roofMat);
  eave1.position.y = 4.65;
  eave1.castShadow = true;
  addInkOutline(eave1, 1.035);
  const eave2 = new THREE.Mesh(new THREE.ConeGeometry(w * 0.48, 1.05, 16), roofMat);
  eave2.position.y = 5.6;
  eave2.castShadow = true;
  addInkOutline(eave2, 1.035);
  group.add(eave1, eave2);

  // Hand-painted alpha-cutout leaf-card canopy crown + hanging ivy along trunk sides
  const canopyMat = opts.leafClusterTex
    ? applyStorybookGouache(
        new THREE.MeshStandardMaterial({
          map: opts.leafClusterTex,
          color: '#FFFFFF',
          alphaTest: 0.36,
          side: THREE.DoubleSide,
          roughness: 0.88,
        }),
        0.1,
        0.1
      )
    : applyStorybookGouache(
        new THREE.MeshStandardMaterial({ map: opts.foliageTex || null, color: '#6F9F52', roughness: 0.88 }),
        0.1,
        0.16
      );

  if (opts.leafClusterTex) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const rad = ((i % 3) * 0.24 + 0.14) * w;
      const cluster = buildLeafClusterMesh(w * (0.5 + (i % 3) * 0.08), canopyMat, 50 + i, 2);
      cluster.position.set(
        Math.cos(a) * rad,
        6.1 + ((i % 4) - 1.5) * 0.38,
        Math.sin(a) * rad
      );
      group.add(cluster);
    }
    for (let v = 0; v < 5; v++) {
      const side = v % 2 === 0 ? -1 : 1;
      const vine = buildLeafClusterMesh(0.95, canopyMat, 80 + v, 2);
      vine.position.set(side * w * 0.42, 1.2 + v * 0.85, w * 0.15);
      group.add(vine);
    }
  } else {
    const cg = displaceGeometryOrganic(new THREE.IcosahedronGeometry(w * 0.56, 2), { amp: w * 0.08, seed: 41 });
    const crown = new THREE.Mesh(cg, canopyMat);
    crown.position.y = 6.2;
    group.add(crown);
  }

  // 3 STACKED GLOWING CIRCULAR DIORAMA ROOM WINDOWS (matching reference Hollow Tree House!)
  const stackedRooms = [
    { x: -0.1, y: 1.52, z: w * 0.45, r: 0.68 },
    { x: 0.08, y: 2.86, z: w * 0.41, r: 0.64 },
    { x: -0.05, y: 4.18, z: w * 0.37, r: 0.56 },
  ];
  const shelfFrogMat = makeCelMat({ color: '#7BB648' });

  stackedRooms.forEach((rm, idx) => {
    const roundWin = new THREE.Mesh(new THREE.CircleGeometry(rm.r, 24), winMat);
    roundWin.position.set(rm.x, rm.y, rm.z);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(rm.r + 0.02, 0.07, 8, 24), woodMat);
    rim.position.copy(roundWin.position);
    addInkOutline(rim, 1.05);

    // Interior windowsill ledge, tiny table & cel-shaded frog silhouette inside each diorama window
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(rm.r * 1.48, 0.08, 0.16), woodMat);
    ledge.position.set(rm.x, rm.y - rm.r * 0.42, rm.z + 0.04);
    const miniFrog = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), shelfFrogMat);
    miniFrog.position.set(rm.x + (idx % 2 === 0 ? -0.18 : 0.18), rm.y - rm.r * 0.22, rm.z + 0.06);
    addInkOutline(miniFrog, 1.07);
    const miniTable = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.1), woodMat);
    miniTable.position.set(rm.x + (idx % 2 === 0 ? 0.18 : -0.18), rm.y - rm.r * 0.28, rm.z + 0.05);
    group.add(roundWin, rim, ledge, miniFrog, miniTable);

    if (opts.warmGlowTex) {
      const halo = buildWarmGlowHalo(opts.warmGlowTex, rm.r * 3.4, '#FFD674', 0.62);
      halo.position.set(rm.x, rm.y, rm.z + 0.14);
      group.add(halo);
    }
  });

  // Vertical wooden rung ladder connecting the stacked treehouse rooms
  const ladderX = w * 0.19;
  const ladderZ = w * 0.46;
  [-0.14, 0.14].forEach((ox) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 4.35, 6), woodMat);
    rail.position.set(ladderX + ox, 2.35, ladderZ);
    rail.rotation.x = -0.05;
    addInkOutline(rail, 1.08);
    group.add(rail);
  });
  for (let r = 0; r < 11; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 6), woodMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(ladderX, 0.45 + r * 0.38, ladderZ + (r - 5) * -0.018);
    group.add(rung);
  }

  // Side & rear windows + ground arched timber doorway
  const backRoundWin = new THREE.Mesh(new THREE.CircleGeometry(0.48, 18), winMat);
  backRoundWin.position.set(0, 2.1, -w * 0.44);
  backRoundWin.rotation.y = Math.PI;
  const backRim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 18), woodMat);
  backRim.position.copy(backRoundWin.position);
  backRim.rotation.y = Math.PI;

  const door = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 14), woodMat);
  door.rotation.x = Math.PI / 2;
  door.position.set(-w * 0.28, 0.88, w * 0.44);
  door.rotation.y = -0.35;
  addInkOutline(door, 1.05);
  const doorBase = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.88, 0.22), woodMat);
  doorBase.position.set(-w * 0.28, 0.44, w * 0.44);
  doorBase.rotation.y = -0.35;

  group.add(backRoundWin, backRim, door, doorBase);
  return { group, roofMat };
}

/**
 * Crooked Misty Woodland Stilt Tower with gnarled stilt legs, hanging lantern,
 * overhanging mossy gable roof, warm amber arched windows & timber stairs.
 */
export function buildBayouStiltHut(opts: {
  barkTex: THREE.Texture;
  latticeTex: THREE.Texture;
  foliageTex?: THREE.Texture;
  shingleTex?: THREE.Texture;
  warmGlowTex?: THREE.Texture;
  scale?: number;
  heightScale?: number;
}): THREE.Group {
  const s = opts.scale ?? 1;
  const hs = opts.heightScale ?? 1.25;
  const g = new THREE.Group();
  const woodMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.barkTex, color: '#4A3927', roughness: 0.9 }),
    0.1,
    0.24
  );
  const roofMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({
      map: opts.shingleTex || opts.foliageTex || null,
      color: '#466D5B',
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
    0.12,
    0.22
  );
  const mossMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.foliageTex || null, color: '#4E7A56', roughness: 0.92 }),
    0.1,
    0.2
  );
  const winMat = new THREE.MeshStandardMaterial({
    map: opts.latticeTex,
    emissive: new THREE.Color('#FFBE4A'),
    emissiveMap: opts.latticeTex,
    emissiveIntensity: 1.28,
    roughness: 0.36,
  });

  const deckY = 2.35 * s * hs;
  // Crooked gnarled stilt legs + cross-bracing
  [-0.95, 0.95].forEach((px, ix) => {
    [-0.95, 0.95].forEach((pz, iz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.13 * s, deckY + 0.25 * s, 7), woodMat);
      post.position.set(px * s, deckY * 0.5, pz * s);
      post.rotation.z = (ix === 0 ? -1 : 1) * 0.05;
      post.rotation.x = (iz === 0 ? 1 : -1) * 0.04;
      post.castShadow = true;
      addInkOutline(post, 1.07);
      g.add(post);
    });
  });

  const platform = new THREE.Mesh(new THREE.BoxGeometry(2.55 * s, 0.18 * s, 2.55 * s), woodMat);
  platform.position.y = deckY;
  platform.castShadow = true;
  addInkOutline(platform, 1.03);

  // Wooden stair steps descending forward from platform
  for (let st = 0; st < 5; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.76 * s, 0.08 * s, 0.22 * s), woodMat);
    step.position.set(0.45 * s, deckY - 0.36 * s - st * 0.38 * s, (1.28 + st * 0.24) * s);
    addInkOutline(step, 1.05);
    g.add(step);
  }

  // Timber cabin with slight storybook tilt
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75 * s, 1.65 * s, 1.65 * s), woodMat);
  cabin.position.y = deckY + 0.9 * s;
  cabin.rotation.z = 0.025;
  cabin.castShadow = true;
  addInkOutline(cabin, 1.03);

  // Warm amber arched doorway + side glowing window
  const frontArchWin = new THREE.Mesh(new THREE.CircleGeometry(0.32 * s, 14), winMat);
  frontArchWin.position.set(-0.22 * s, deckY + 1.05 * s, 0.85 * s);
  const frontDoorWin = new THREE.Mesh(new THREE.PlaneGeometry(0.48 * s, 0.78 * s), winMat);
  frontDoorWin.position.set(0.35 * s, deckY + 0.56 * s, 0.85 * s);
  const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(0.52 * s, 0.56 * s), winMat);
  sideWin.position.set(0.9 * s, deckY + 0.95 * s, 0);
  sideWin.rotation.y = Math.PI / 2;

  // Steep crooked overhanging mossy gable roof + crossed peak finials
  const roof = new THREE.Mesh(buildStorybookGableRoofGeo(2.35 * s, 2.3 * s, 1.85 * s), roofMat);
  roof.position.y = deckY + 1.66 * s;
  roof.rotation.z = 0.03;
  roof.castShadow = true;
  addInkOutline(roof, 1.035);

  const mossCap = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.7 * s, 1), { amp: 0.1 * s, freq: 3.5, seed: 27 }),
    mossMat
  );
  mossCap.scale.set(1.6, 0.36, 1.45);
  mossCap.position.set(0, deckY + 2.65 * s, 0);

  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 0.55 * s, 6), woodMat);
    horn.position.set(side * 0.12 * s, deckY + 3.52 * s, 1.1 * s);
    horn.rotation.z = -side * 0.52;
    g.add(horn);
  });

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.13 * s, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#FFE08A', emissive: new THREE.Color('#FFBA49'), emissiveIntensity: 1.3 })
  );
  lantern.position.set(-0.92 * s, deckY + 0.55 * s, 1.05 * s);

  g.add(platform, cabin, frontArchWin, frontDoorWin, sideWin, roof, mossCap, lantern);
  if (opts.warmGlowTex) {
    const h1 = buildWarmGlowHalo(opts.warmGlowTex, 1.6 * s, '#FFCA66', 0.62);
    h1.position.copy(lantern.position);
    const h2 = buildWarmGlowHalo(opts.warmGlowTex, 1.8 * s, '#FFBE58', 0.5);
    h2.position.set(0.1 * s, deckY + 0.9 * s, 1.05 * s);
    g.add(h1, h2);
  }
  return g;
}

/**
 * Outdoor cafe umbrella table with carved wooden chairs, teacups, striped or sage parasol & warm under-lantern.
 */
export function buildCafeUmbrellaTable(opts: {
  barkTex: THREE.Texture;
  stripedCloth: THREE.Texture;
  warmGlowTex?: THREE.Texture;
  parasolColor?: string;
  striped?: boolean;
  seed?: number;
}): THREE.Group {
  const g = new THREE.Group();
  const seed = opts.seed ?? 1;
  const woodMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.barkTex, color: '#7D5736', roughness: 0.86 }),
    0.08,
    0.2
  );
  const topMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.barkTex, color: '#C2935B', roughness: 0.8 }),
    0.07,
    0.16
  );

  // Round cafe tabletop + central leg
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.8, 0.1, 16), topMat);
  tableTop.position.y = 0.72;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  addInkOutline(tableTop, 1.03);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 0.7, 8), woodMat);
  pedestal.position.y = 0.35;
  pedestal.castShadow = true;
  addInkOutline(pedestal, 1.06);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.35, 8), woodMat);
  pole.position.y = 1.18;
  pole.castShadow = true;
  addInkOutline(pole, 1.07);
  g.add(tableTop, pedestal, pole);

  // Ribbed parasol canopy (striped coral/teal/cream or sage green)
  const canopyMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({
      map: opts.striped ? opts.stripedCloth : null,
      color: opts.striped ? '#FFFFFF' : opts.parasolColor || '#669B70',
      roughness: 0.84,
      side: THREE.DoubleSide,
    }),
    0.1,
    0.2
  );
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.52, 0.65, 10, 1, true), canopyMat);
  canopy.position.y = 2.28;
  canopy.castShadow = true;
  addInkOutline(canopy, 1.025);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), woodMat);
  finial.position.y = 2.63;
  g.add(canopy, finial);

  // Tiny glowing under-umbrella lantern + teacups on table
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#FFE69C', emissive: new THREE.Color('#F2B249'), emissiveIntensity: 1.2 })
  );
  bulb.position.set(0.18, 1.94, 0.1);
  g.add(bulb);
  if (opts.warmGlowTex) {
    const halo = buildWarmGlowHalo(opts.warmGlowTex, 1.35, '#FFCC68', 0.5);
    halo.position.copy(bulb.position);
    g.add(halo);
  }

  const cupMat = new THREE.MeshStandardMaterial({ color: '#FAF3E1', roughness: 0.45 });
  [-0.25, 0.24].forEach((cx, i) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.11, 8), cupMat);
    cup.position.set(cx, 0.82, i === 0 ? 0.18 : -0.16);
    g.add(cup);
  });

  // 3 cozy wooden chairs arranged around the table
  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2 + seed * 0.45;
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), woodMat);
    seat.position.y = 0.42;
    addInkOutline(seat, 1.05);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.06), woodMat);
    back.position.set(0, 0.68, -0.18);
    addInkOutline(back, 1.05);
    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.05, 0.36),
      new THREE.MeshStandardMaterial({ color: c % 2 === 0 ? '#5C8D89' : '#DF8C68', roughness: 0.85 })
    );
    cushion.position.y = 0.46;
    chair.add(seat, back, cushion);
    [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 5), woodMat);
      leg.position.set(lx, 0.21, lz);
      chair.add(leg);
    });
    chair.position.set(Math.cos(ang) * 1.12, 0, Math.sin(ang) * 1.12);
    chair.rotation.y = -ang + Math.PI / 2;
    g.add(chair);
  }
  return g;
}

/**
 * Raised timber garden planter bed with soil rows of cabbages, herbs, marigolds & wildflowers.
 */
export function buildRaisedGardenBed(opts: {
  barkTex: THREE.Texture;
  gardenSoilTex: THREE.Texture;
  seed?: number;
}): THREE.Group {
  const g = new THREE.Group();
  const seed = opts.seed ?? 1;
  const woodMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.barkTex, color: '#7A5434', roughness: 0.88 }),
    0.08,
    0.22
  );
  const soilMat = new THREE.MeshStandardMaterial({ map: opts.gardenSoilTex, roughness: 0.96 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.34, 1.95), woodMat);
  frame.position.y = 0.17;
  frame.castShadow = true;
  frame.receiveShadow = true;
  addInkOutline(frame, 1.03);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.08, 1.74), soilMat);
  soil.position.y = 0.33;
  soil.receiveShadow = true;
  g.add(frame, soil);

  const rowStyles = [
    { leaf: '#6E9F4A', bloom: '' },
    { leaf: '#86B657', bloom: '#F0BD4C' },
    { leaf: '#5C8C48', bloom: '#DF848C' },
    { leaf: '#7AA852', bloom: '#A88EE0' },
  ];
  for (let r = 0; r < 4; r++) {
    const rz = -0.6 + r * 0.4;
    const style = rowStyles[(r + seed) % rowStyles.length];
    const leafMat = new THREE.MeshStandardMaterial({ color: style.leaf, roughness: 0.85 });
    for (let c = 0; c < 6; c++) {
      const cx = -1.0 + c * 0.4;
      const tuft = new THREE.Mesh(
        displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.14, 1), { amp: 0.03, freq: 7, seed: r * 7 + c }),
        leafMat
      );
      tuft.scale.set(1.1, 0.72, 1.0);
      tuft.position.set(cx, 0.43, rz);
      tuft.castShadow = true;
      g.add(tuft);
      if (style.bloom && c % 2 === 0) {
        const fl = buildMiniBloom(style.bloom, '#F5E48A', 1.35);
        fl.position.set(cx, 0.53, rz);
        g.add(fl);
      }
    }
  }
  return g;
}

/**
 * Overhead catenary string of warm glowing storybook fairy lights (zero extra PointLights).
 */
export function buildStringLightGarland(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  warmGlowTex?: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const mid = p1.clone().add(p2).multiplyScalar(0.5);
  mid.y -= Math.min(1.4, p1.distanceTo(p2) * 0.14);
  const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 16, 0.02, 5, false),
    new THREE.MeshBasicMaterial({ color: '#2F251B' })
  );
  g.add(wire);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#FFF1BD',
    emissive: new THREE.Color('#FFBE4A'),
    emissiveIntensity: 1.45,
    roughness: 0.25,
  });
  const count = 9;
  for (let i = 1; i < count; i++) {
    const pt = curve.getPoint(i / count);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 7), bulbMat);
    bulb.position.copy(pt);
    g.add(bulb);
    if (warmGlowTex && i % 2 === 1) {
      const halo = buildWarmGlowHalo(warmGlowTex, 1.15, '#FFD06A', 0.46);
      halo.position.copy(pt);
      g.add(halo);
    }
  }
  return g;
}

/**
 * Tall misty woodland umbrella-canopy tree for the Hidden Grove silhouette aesthetic.
 */
export function buildMistyCanopyTree(
  scale: number,
  barkTex: THREE.Texture,
  windUniforms: WindUniforms,
  seed: number,
  leafClusterTex?: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const barkMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: barkTex, color: '#39453B', roughness: 0.94 }),
    0.08,
    0.22
  );
  const h = (6.8 + (seed % 3) * 1.4) * scale;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(((seed % 2) * 2 - 1) * 0.25 * scale, h * 0.5, 0.15 * scale),
    new THREE.Vector3(0, h, 0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 8, 0.24 * scale, 7, false), barkMat);
  trunk.castShadow = true;
  addInkOutline(trunk, 1.04);
  g.add(trunk);

  const canopyMat = applyWindSway(
    new THREE.MeshStandardMaterial({
      map: leafClusterTex || null,
      color: leafClusterTex ? '#497365' : '#3E6557',
      alphaTest: leafClusterTex ? 0.34 : 0,
      side: THREE.DoubleSide,
      roughness: 0.9,
    }),
    windUniforms,
    0.05,
    1.1,
    h * 0.65
  );

  // Layered flat umbrella-like canopy pads
  [
    { y: h * 0.96, r: 2.3 * scale, ox: 0, oz: 0 },
    { y: h * 0.78, r: 1.55 * scale, ox: 0.9 * scale, oz: -0.4 * scale },
  ].forEach((tier, tIdx) => {
    const disc = new THREE.Mesh(
      displaceGeometryOrganic(new THREE.CylinderGeometry(tier.r, tier.r * 0.72, 0.55 * scale, 12, 2), {
        amp: 0.14 * scale,
        freq: 2.0,
        seed: seed + tIdx * 5,
      }),
      canopyMat
    );
    disc.position.set(tier.ox, tier.y, tier.oz);
    disc.castShadow = true;
    addInkOutline(disc, 1.03);
    g.add(disc);
  });
  return g;
}

export function buildSquareLanternPost(warmGlowTex?: THREE.Texture): {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  light: THREE.PointLight;
  hangPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const woodMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#42301F', roughness: 0.86 }),
    0.08,
    0.22
  );
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#FFE69C',
    emissive: new THREE.Color('#F2B448'),
    emissiveIntensity: 1.28,
    roughness: 0.3,
  });

  const plinth = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.BoxGeometry(0.36, 0.38, 0.36, 3, 3, 3), { amp: 0.03, freq: 5, seed: 5 }),
    new THREE.MeshStandardMaterial({ color: '#6E7266', roughness: 0.92 })
  );
  plinth.position.y = 0.19;
  addInkOutline(plinth, 1.06);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.15, 0.14), woodMat);
  post.position.y = 1.25;
  post.castShadow = true;
  addInkOutline(post, 1.08);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.1), woodMat);
  arm.position.set(0.14, 2.32, 0);
  group.add(plinth, post, arm);

  const hangPivot = new THREE.Group();
  hangPivot.position.set(0.28, 2.28, 0);
  group.add(hangPivot);

  const glassCube = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 0.32), bulbMat);
  glassCube.position.y = -0.22;
  const frameTop = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.24, 4), woodMat);
  frameTop.rotation.y = Math.PI / 4;
  frameTop.position.y = 0.06;
  addInkOutline(frameTop, 1.07);
  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.38), woodMat);
  frameBase.position.y = -0.44;
  hangPivot.add(glassCube, frameTop, frameBase);

  if (warmGlowTex) {
    const halo = buildWarmGlowHalo(warmGlowTex, 1.9, '#FFC95E', 0.58);
    halo.position.y = -0.22;
    hangPivot.add(halo);
  }

  const light = new THREE.PointLight('#FFBE58', 8.5, 16, 1.5);
  light.position.set(0.28, 2.1, 0);
  group.add(light);

  return { group, bulbMat, light, hangPivot };
}

export function buildWaterfallLedge(waterfallTex: THREE.Texture, scale = 1): {
  group: THREE.Group;
  fallMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const rockMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#586157', roughness: 0.94, vertexColors: true }),
    0.1,
    0.26
  );
  const mossMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#5A7B40', roughness: 0.9 }),
    0.12,
    0.2
  );

  const cliffGeo = displaceGeometryOrganic(new THREE.IcosahedronGeometry(1.55 * scale, 2), {
    amp: 0.28 * scale,
    freq: 1.5,
    seed: 14,
    colBase: '#586157',
    colHighlight: '#7C8574',
    colShadow: '#394038',
  });
  const cliff = new THREE.Mesh(cliffGeo, rockMat);
  cliff.scale.set(1.45, 1.32, 1.05);
  cliff.position.y = 1.12 * scale;
  cliff.castShadow = true;
  cliff.receiveShadow = true;
  addInkOutline(cliff, 1.03);
  group.add(cliff);

  const sideRock = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.85 * scale, 2), {
      amp: 0.16 * scale,
      freq: 1.8,
      seed: 29,
      colBase: '#586157',
      colHighlight: '#7C8574',
      colShadow: '#394038',
    }),
    rockMat
  );
  sideRock.position.set(-1.35 * scale, 0.58 * scale, 0.45 * scale);
  sideRock.castShadow = true;
  addInkOutline(sideRock, 1.04);
  group.add(sideRock);

  const mossCap = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.IcosahedronGeometry(1.32 * scale, 2), { amp: 0.18 * scale, freq: 2.2, seed: 33 }),
    mossMat
  );
  mossCap.scale.set(1.38, 0.45, 1.02);
  mossCap.position.y = 2.02 * scale;
  group.add(mossCap);

  const fallMat = new THREE.MeshStandardMaterial({
    map: waterfallTex,
    transparent: true,
    opacity: 0.85,
    emissive: new THREE.Color('#6CE2D6'),
    emissiveIntensity: 0.24,
    roughness: 0.3,
    side: THREE.DoubleSide,
  });
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1.12 * scale, 2.25 * scale), fallMat);
  curtain.position.set(0, 1.12 * scale, 1.16 * scale);
  curtain.rotation.x = -0.15;

  const splashFoam = new THREE.Mesh(
    new THREE.CircleGeometry(0.95 * scale, 16),
    new THREE.MeshBasicMaterial({ color: '#E8FBF8', transparent: true, opacity: 0.52 })
  );
  splashFoam.rotation.x = -Math.PI / 2;
  splashFoam.position.set(0, 0.09, 1.48 * scale);

  group.add(curtain, splashFoam);
  return { group, fallMat };
}

export function buildSunbeamRay(height = 14, width = 3.2): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    color: '#FFE8A3',
    transparent: true,
    opacity: 0.085,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const geo = new THREE.CylinderGeometry(width * 0.4, width, height, 10, 1, true);
  const ray = new THREE.Mesh(geo, mat);
  ray.rotation.z = -0.34;
  ray.rotation.x = 0.2;
  return ray;
}

// ============================================================================
// HAND-PAINTED LEAF-CARD STORYBOOK TREES (OAK, BIRCH, BLOSSOM, WILLOW)
// ============================================================================

function populateBotanicalCrown(
  group: THREE.Group,
  specs: { x: number; y: number; z: number; size: number; tint: string }[],
  tex: THREE.Texture,
  windUniforms: WindUniforms,
  seed: number,
  heightStart: number
) {
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  specs.forEach((sp, idx) => {
    const mat = applyWindSway(
      new THREE.MeshStandardMaterial({
        map: tex,
        color: sp.tint,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        roughness: 0.88,
      }),
      windUniforms,
      0.06,
      1.3,
      heightStart
    );
    for (let c = 0; c < 3; c++) {
      const plane = new THREE.Mesh(cardGeo, mat);
      plane.position.set(sp.x, sp.y, sp.z);
      plane.scale.setScalar(sp.size);
      plane.rotation.set(
        ((c % 2 === 0 ? 1 : -1) * 0.34) + ((idx + seed) % 3 - 1) * 0.12,
        (c / 3) * Math.PI + idx * 0.75 + seed * 0.3,
        ((c % 3) - 1) * 0.22
      );
      plane.castShadow = true;
      plane.receiveShadow = true;
      group.add(plane);
    }
  });
}

export function buildStorybookOakTree(
  scale = 1,
  barkTex: THREE.Texture,
  windUniforms: WindUniforms,
  seed = 1,
  foliageTex?: THREE.Texture,
  leafClusterTex?: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92 }),
    0.1,
    0.26
  );

  const bend = ((seed % 5) - 2) * 0.16 * scale;
  const leanZ = (((seed * 7) % 5) - 2) * 0.08 * scale;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bend * 0.4, 1.25 * scale, leanZ * 0.5),
    new THREE.Vector3(bend, 2.55 * scale, leanZ),
    new THREE.Vector3(bend * 0.65, 3.65 * scale, leanZ * 0.4),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.36 * scale, 9, false), trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  addInkOutline(trunk, 1.05);
  g.add(trunk);

  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + seed * 0.4;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.16 * scale, 0.52 * scale, Math.sin(a) * 0.16 * scale),
      new THREE.Vector3(Math.cos(a) * 0.68 * scale, 0.08 * scale, Math.sin(a) * 0.68 * scale),
    ]);
    const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 4, 0.14 * scale, 6, false), trunkMat);
    root.castShadow = true;
    addInkOutline(root, 1.06);
    g.add(root);
  }

  const boughA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(bend * 0.7, 2.35 * scale, leanZ * 0.6),
    new THREE.Vector3(bend - 1.15 * scale, 3.45 * scale, 0.52 * scale),
  ]);
  const boughB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(bend * 0.7, 2.5 * scale, leanZ * 0.6),
    new THREE.Vector3(bend + 1.15 * scale, 3.55 * scale, -0.45 * scale),
  ]);
  const boughC = new THREE.CatmullRomCurve3([
    new THREE.Vector3(bend * 0.75, 2.75 * scale, leanZ * 0.5),
    new THREE.Vector3(bend * 0.3, 3.7 * scale, 1.08 * scale),
  ]);
  [boughA, boughB, boughC].forEach((bc) => {
    const bm = new THREE.Mesh(new THREE.TubeGeometry(bc, 5, 0.15 * scale, 7, false), trunkMat);
    bm.castShadow = true;
    addInkOutline(bm, 1.06);
    g.add(bm);
  });

  const tex = leafClusterTex || foliageTex;
  if (leafClusterTex) {
    const tints =
      seed % 3 === 0
        ? ['#7A9A52', '#9DB86A', '#627E40', '#B6C775']
        : seed % 3 === 1
        ? ['#6B8B49', '#8EA862', '#526E36', '#A7B86C']
        : ['#849E56', '#A8B96E', '#678042', '#BEBF77'];
    const crownSpecs = [
      { x: bend * 0.6, y: 4.35 * scale, z: 0, size: 3.1 * scale, tint: tints[0] },
      { x: bend - 1.25 * scale, y: 3.65 * scale, z: 0.56 * scale, size: 2.35 * scale, tint: tints[2] },
      { x: bend + 1.24 * scale, y: 3.72 * scale, z: -0.48 * scale, size: 2.3 * scale, tint: tints[1] },
      { x: bend + 0.18 * scale, y: 3.9 * scale, z: 1.1 * scale, size: 2.15 * scale, tint: tints[1] },
      { x: bend - 0.18 * scale, y: 3.78 * scale, z: -1.0 * scale, size: 2.05 * scale, tint: tints[2] },
      { x: bend - 0.15 * scale, y: 5.1 * scale, z: -0.08 * scale, size: 2.35 * scale, tint: tints[3] },
    ];
    populateBotanicalCrown(g, crownSpecs, leafClusterTex, windUniforms, seed, 2.0 * scale);
  } else {
    const leafMat = applyWindSway(
      new THREE.MeshStandardMaterial({ map: tex || null, color: '#6E8E4E', roughness: 0.86 }),
      windUniforms,
      0.052,
      1.2,
      2.0 * scale
    );
    const crown = new THREE.Mesh(
      displaceGeometryOrganic(new THREE.IcosahedronGeometry(1.7 * scale, 2), { amp: 0.3 * scale, seed }),
      leafMat
    );
    crown.position.set(bend * 0.6, 4.25 * scale, 0);
    g.add(crown);
  }

  return g;
}

export function buildSilverBirchTree(
  scale = 1,
  windUniforms: WindUniforms,
  seed = 1,
  foliageTex?: THREE.Texture,
  leafClusterTex?: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const birchBarkMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#DCD4C2', roughness: 0.88 }),
    0.1,
    0.26
  );

  [-0.22, 0.24].forEach((ox, idx) => {
    const lean = (idx === 0 ? -1 : 1) * (0.28 + (seed % 3) * 0.12) * scale;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ox * scale, 0, 0),
      new THREE.Vector3(ox * scale + lean * 0.4, 1.7 * scale, (idx - 0.5) * 0.15 * scale),
      new THREE.Vector3(ox * scale + lean, 3.6 * scale, (idx - 0.5) * 0.25 * scale),
    ]);
    const tMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, (0.16 - idx * 0.02) * scale, 7, false), birchBarkMat);
    tMesh.castShadow = true;
    addInkOutline(tMesh, 1.07);
    g.add(tMesh);

    const knotMat = new THREE.MeshStandardMaterial({ color: '#3B3429', roughness: 0.9 });
    for (let k = 0; k < 4; k++) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.168 * scale, 0.168 * scale, 0.08 * scale, 7), knotMat);
      band.position.set(ox * scale + lean * (k / 4), (0.6 + k * 0.72) * scale, 0);
      g.add(band);
    }
  });

  if (leafClusterTex) {
    populateBotanicalCrown(
      g,
      [
        { x: -0.35 * scale, y: 3.9 * scale, z: 0.2 * scale, size: 2.25 * scale, tint: '#B2C46D' },
        { x: 0.45 * scale, y: 4.15 * scale, z: -0.15 * scale, size: 2.1 * scale, tint: '#C9CE76' },
        { x: 0.05 * scale, y: 4.75 * scale, z: 0.05 * scale, size: 1.9 * scale, tint: '#D8D47C' },
      ],
      leafClusterTex,
      windUniforms,
      seed + 5,
      1.8 * scale
    );
  } else {
    const leafMat = applyWindSway(
      new THREE.MeshStandardMaterial({ map: foliageTex || null, color: '#9BB066', roughness: 0.85 }),
      windUniforms,
      0.07,
      1.4,
      1.8 * scale
    );
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15 * scale, 1), leafMat);
    m.position.set(0, 4.1 * scale, 0);
    g.add(m);
  }

  return g;
}

export function buildBlossomTree(
  scale = 1,
  barkTex: THREE.Texture,
  windUniforms: WindUniforms,
  seed = 1,
  foliageTex?: THREE.Texture,
  blossomClusterTex?: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: barkTex, color: '#5E4433', roughness: 0.9 }),
    0.1,
    0.26
  );

  const bend = ((seed % 3) - 1) * 0.25 * scale;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bend * 0.4, 1.15 * scale, 0.1 * scale),
    new THREE.Vector3(bend, 2.3 * scale, -0.05 * scale),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 8, 0.26 * scale, 8, false), trunkMat);
  trunk.castShadow = true;
  addInkOutline(trunk, 1.055);
  g.add(trunk);

  if (blossomClusterTex) {
    populateBotanicalCrown(
      g,
      [
        { x: bend, y: 3.1 * scale, z: 0, size: 2.6 * scale, tint: '#FFFFFF' },
        { x: bend - 0.95 * scale, y: 2.75 * scale, z: 0.42 * scale, size: 2.0 * scale, tint: '#F6E0E4' },
        { x: bend + 0.98 * scale, y: 2.85 * scale, z: -0.35 * scale, size: 1.98 * scale, tint: '#FAD6DC' },
        { x: bend + 0.1 * scale, y: 3.72 * scale, z: 0.1 * scale, size: 1.88 * scale, tint: '#FFF5F4' },
      ],
      blossomClusterTex,
      windUniforms,
      seed + 9,
      1.9 * scale
    );
  } else {
    const blossomMat = applyWindSway(
      new THREE.MeshStandardMaterial({ map: foliageTex || null, color: '#E3A7AD', roughness: 0.82 }),
      windUniforms,
      0.065,
      1.35,
      1.9 * scale
    );
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.38 * scale, 1), blossomMat);
    mesh.position.set(bend, 3.1 * scale, 0);
    g.add(mesh);
  }

  return g;
}

export function buildWeepingWillow(
  scale = 1,
  barkTex: THREE.Texture,
  windUniforms: WindUniforms,
  isGlowing = false,
  foliageTex?: THREE.Texture,
  leafClusterTex?: THREE.Texture,
  willowFrondTex?: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.9 }),
    0.1,
    0.26
  );

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.28 * scale, 1.5 * scale, 0.1 * scale),
    new THREE.Vector3(-0.18 * scale, 3.05 * scale, -0.08 * scale),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.34 * scale, 9, false), trunkMat);
  trunk.castShadow = true;
  addInkOutline(trunk, 1.055);
  g.add(trunk);

  if (leafClusterTex) {
    populateBotanicalCrown(
      g,
      [
        { x: -0.12 * scale, y: 3.6 * scale, z: 0, size: 3.3 * scale, tint: isGlowing ? '#5BA896' : '#7D9E56' },
        { x: -0.95 * scale, y: 3.25 * scale, z: 0.65 * scale, size: 2.35 * scale, tint: isGlowing ? '#4E998A' : '#6A8B48' },
        { x: 0.85 * scale, y: 3.3 * scale, z: -0.6 * scale, size: 2.35 * scale, tint: isGlowing ? '#6AC2AE' : '#8FAE62' },
      ],
      leafClusterTex,
      windUniforms,
      27,
      2.0 * scale
    );
  } else {
    const canopyMat = applyWindSway(
      new THREE.MeshStandardMaterial({ map: foliageTex || null, color: '#6E8F4E', roughness: 0.85 }),
      windUniforms,
      0.06,
      1.2,
      2.1 * scale
    );
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7 * scale, 2), canopyMat);
    dome.position.set(-0.12 * scale, 3.45 * scale, 0);
    g.add(dome);
  }

  // Painted swaying willow frond curtains instead of skinny stick cylinders
  if (willowFrondTex) {
    const curtainMat = applyWindSway(
      new THREE.MeshStandardMaterial({
        map: willowFrondTex,
        color: isGlowing ? '#7DE4D4' : '#A9BE72',
        emissive: isGlowing ? new THREE.Color('#276E67') : new THREE.Color('#000000'),
        emissiveIntensity: isGlowing ? 0.35 : 0,
        alphaTest: 0.3,
        side: THREE.DoubleSide,
        roughness: 0.84,
      }),
      windUniforms,
      0.16,
      1.55,
      0.75 * scale
    );
    const frondGeo = new THREE.PlaneGeometry(1.15 * scale, 2.2 * scale);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rad = (1.15 + (i % 3) * 0.24) * scale;
      const curtain = new THREE.Mesh(frondGeo, curtainMat);
      curtain.position.set(-0.12 * scale + Math.cos(a) * rad, 2.3 * scale, Math.sin(a) * rad);
      curtain.rotation.y = -a + Math.PI / 2;
      g.add(curtain);
    }
  }
  return g;
}

// ============================================================================
// FLOWERS, FERNS, MUSHROOMS, BOULDERS, LOGS, GARDEN PROPS, ROWBOAT, BOATS
// ============================================================================

export function buildFairytaleMushroomCluster(opts: {
  isGlow: boolean;
  capTex: THREE.Texture;
  glowTex: THREE.Texture;
  glowCaps?: THREE.MeshStandardMaterial[];
  warmGlowTex?: THREE.Texture;
  scale?: number;
}): THREE.Group {
  const s = opts.scale ?? 1;
  const cluster = new THREE.Group();
  const capMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({
      map: opts.isGlow ? opts.glowTex : opts.capTex,
      color: opts.isGlow ? '#7CF2EB' : '#FFFFFF',
      emissive: opts.isGlow ? new THREE.Color('#39BEB7') : new THREE.Color('#000000'),
      emissiveIntensity: opts.isGlow ? 0.95 : 0,
      roughness: opts.isGlow ? 0.5 : 0.8,
    }),
    0.08,
    0.22
  );
  if (opts.isGlow && opts.glowCaps) opts.glowCaps.push(capMat);

  const stemMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#F2EAD4', roughness: 0.88 }),
    0.08,
    0.22
  );
  const gillMat = new THREE.MeshStandardMaterial({
    color: opts.isGlow ? '#BDF9F4' : '#E7D8BE',
    emissive: opts.isGlow ? new THREE.Color('#47C6BF') : new THREE.Color('#000000'),
    emissiveIntensity: opts.isGlow ? 0.4 : 0,
    roughness: 0.85,
  });

  const specs = [
    { x: 0, z: 0, r: 0.62 * s, h: 0.88 * s, leanX: 0.08 },
    { x: -0.48 * s, z: 0.26 * s, r: 0.38 * s, h: 0.54 * s, leanX: -0.14 },
    { x: 0.45 * s, z: -0.22 * s, r: 0.34 * s, h: 0.46 * s, leanX: 0.12 },
    { x: 0.24 * s, z: 0.42 * s, r: 0.2 * s, h: 0.26 * s, leanX: 0.05 },
  ];

  specs.forEach((m, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(m.x, 0, m.z),
      new THREE.Vector3(m.x + m.leanX * 0.4, m.h * 0.5, m.z),
      new THREE.Vector3(m.x + m.leanX, m.h, m.z),
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, m.r * 0.24, 8, false),
      stemMat
    );
    stem.castShadow = true;
    addInkOutline(stem, 1.07);

    const capGroup = new THREE.Group();
    capGroup.position.set(m.x + m.leanX, m.h, m.z);
    capGroup.rotation.z = -m.leanX * 0.65;

    const capGeo = displaceGeometryOrganic(
      new THREE.SphereGeometry(m.r, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      { amp: m.r * 0.08, freq: 3.5, seed: idx + 5 }
    );
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.scale.y = 0.76;
    cap.castShadow = true;
    addInkOutline(cap, 1.055);

    const gills = new THREE.Mesh(new THREE.CylinderGeometry(m.r * 0.94, m.r * 0.28, 0.08 * s, 14), gillMat);
    gills.position.y = -0.02;

    capGroup.add(cap, gills);
    cluster.add(stem, capGroup);
  });

  if (opts.isGlow) {
    const glowPt = new THREE.PointLight('#6CE5DF', 5.5, 10, 1.5);
    glowPt.position.set(0, 1.15 * s, 0);
    cluster.add(glowPt);
    if (opts.warmGlowTex) {
      const halo = buildWarmGlowHalo(opts.warmGlowTex, 2.1 * s, '#7DF4EB', 0.44);
      halo.position.set(0, 0.95 * s, 0);
      cluster.add(halo);
    }
  }
  return cluster;
}

export function buildOversizedFlower(
  petalColor: string,
  scale = 1,
  windUniforms: WindUniforms
): THREE.Group {
  const g = new THREE.Group();
  const stemMat = applyWindSway(
    new THREE.MeshStandardMaterial({ color: '#53753C', roughness: 0.85 }),
    windUniforms,
    0.14,
    1.75,
    0.05
  );
  const petalMat = applyWindSway(
    new THREE.MeshStandardMaterial({ color: petalColor, roughness: 0.76 }),
    windUniforms,
    0.14,
    1.75,
    0.05
  );
  const centerMat = applyWindSway(
    new THREE.MeshStandardMaterial({
      color: '#ECC05A',
      roughness: 0.65,
      emissive: new THREE.Color('#704B08'),
      emissiveIntensity: 0.16,
    }),
    windUniforms,
    0.14,
    1.75,
    0.05
  );

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08 * scale, 0.48 * scale, 0.04 * scale),
    new THREE.Vector3(0.14 * scale, 0.95 * scale, 0),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 7, 0.042 * scale, 6, false), stemMat);
  stem.castShadow = true;
  addInkOutline(stem, 1.09);
  g.add(stem);

  [-1, 1].forEach((dir) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16 * scale, 8, 6), stemMat);
    leaf.scale.set(1.65, 0.22, 0.78);
    leaf.position.set(dir * 0.18 * scale, 0.25 * scale, 0);
    leaf.rotation.z = dir * 0.42;
    addInkOutline(leaf, 1.08);
    g.add(leaf);
  });

  const headCenter = new THREE.Vector3(0.14 * scale, 0.96 * scale, 0);
  const pollen = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 10, 8), centerMat);
  pollen.scale.y = 0.65;
  pollen.position.copy(headCenter);
  addInkOutline(pollen, 1.08);
  g.add(pollen);

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 8, 8), petalMat);
    petal.scale.set(1.32, 0.28, 0.84);
    petal.position.set(
      headCenter.x + Math.cos(a) * 0.19 * scale,
      headCenter.y - 0.02 * scale,
      headCenter.z + Math.sin(a) * 0.19 * scale
    );
    petal.rotation.y = -a;
    petal.rotation.z = 0.26;
    addInkOutline(petal, 1.08);
    g.add(petal);
  }
  return g;
}

export function buildFernCluster(
  scale = 1,
  windUniforms: WindUniforms,
  seed = 1,
  fernFrondTex?: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const frondMat = applyWindSway(
    new THREE.MeshStandardMaterial({
      map: fernFrondTex || null,
      color: seed % 2 === 0 ? '#749852' : '#89AA5E',
      alphaTest: fernFrondTex ? 0.34 : 0,
      roughness: 0.86,
      side: THREE.DoubleSide,
    }),
    windUniforms,
    0.1,
    1.55,
    0.05
  );
  const frondCount = 7;
  const frondGeo = fernFrondTex ? new THREE.PlaneGeometry(0.55 * scale, 0.95 * scale) : new THREE.SphereGeometry(0.22 * scale, 7, 5);
  for (let i = 0; i < frondCount; i++) {
    const a = (i / frondCount) * Math.PI * 2 + seed * 0.4;
    const frond = new THREE.Mesh(frondGeo, frondMat);
    if (fernFrondTex) {
      frond.position.set(Math.cos(a) * 0.28 * scale, 0.35 * scale, Math.sin(a) * 0.28 * scale);
      frond.rotation.y = -a + Math.PI / 2;
      frond.rotation.x = 0.72;
    } else {
      frond.scale.set(3.2, 0.16, 0.55);
      frond.position.set(Math.cos(a) * 0.38 * scale, 0.26 * scale, Math.sin(a) * 0.38 * scale);
      frond.rotation.y = -a;
      frond.rotation.z = -0.35;
    }
    g.add(frond);
  }
  return g;
}

export function buildSwingingLanternPost(
  windUniforms: WindUniforms,
  warmGlowTex?: THREE.Texture
): {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  light: THREE.PointLight;
  hangPivot: THREE.Group;
} {
  void windUniforms;
  return buildSquareLanternPost(warmGlowTex);
}

export function buildMossyBoulder(scale = 1, seed = 9): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#787E72', roughness: 0.94, vertexColors: true }),
    0.1,
    0.26
  );
  const mossMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#5A7A3E', roughness: 0.92 }),
    0.12,
    0.22
  );

  const rockGeo = displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.65 * scale, 2), {
    amp: 0.14 * scale,
    freq: 2.1,
    seed,
    flattenBottom: true,
    colBase: '#787E72',
    colHighlight: '#969C8D',
    colShadow: '#51564C',
  });
  const rock = new THREE.Mesh(rockGeo, stoneMat);
  rock.scale.set(1.25, 0.72, 1.05);
  rock.position.y = 0.25 * scale;
  rock.castShadow = true;
  rock.receiveShadow = true;
  addInkOutline(rock, 1.045);

  const mossGeo = displaceGeometryOrganic(
    new THREE.SphereGeometry(0.55 * scale, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
    { amp: 0.06 * scale, freq: 3.5, seed: seed + 5 }
  );
  const moss = new THREE.Mesh(mossGeo, mossMat);
  moss.scale.set(1.2, 0.52, 1.0);
  moss.position.y = 0.34 * scale;
  moss.receiveShadow = true;

  g.add(rock, moss);
  return g;
}

export function buildHollowLog(barkTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const barkMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92 }),
    0.1,
    0.24
  );
  const innerMat = new THREE.MeshStandardMaterial({ color: '#2F2014', roughness: 0.95 });
  const mossMat = new THREE.MeshStandardMaterial({ color: '#618244', roughness: 0.9 });
  const shelfCapMat = new THREE.MeshStandardMaterial({ color: '#C98A5A', roughness: 0.82 });

  const logGeo = displaceGeometryOrganic(new THREE.CylinderGeometry(0.36, 0.42, 2.2, 12, 4), {
    amp: 0.04,
    freq: 2.5,
    seed: 16,
  });
  const log = new THREE.Mesh(logGeo, barkMat);
  log.rotation.z = Math.PI / 2;
  log.position.y = 0.34;
  log.castShadow = true;
  log.receiveShadow = true;
  addInkOutline(log, 1.05);
  g.add(log);

  const hollow = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), innerMat);
  hollow.rotation.y = Math.PI / 2;
  hollow.position.set(1.11, 0.34, 0);
  g.add(hollow);

  const moss = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.38, 1), { amp: 0.06, freq: 4, seed: 31 }),
    mossMat
  );
  moss.scale.set(2.1, 0.28, 0.85);
  moss.position.set(-0.15, 0.65, 0.04);
  g.add(moss);

  for (let i = 0; i < 3; i++) {
    const bracket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.12, 0.05, 8, 1, false, 0, Math.PI),
      shelfCapMat
    );
    bracket.position.set(-0.4 + i * 0.38, 0.46 + (i % 2) * 0.08, 0.34);
    bracket.rotation.y = -Math.PI / 2;
    addInkOutline(bracket, 1.08);
    g.add(bracket);
  }
  return g;
}

export function buildGardenDetailCluster(opts: {
  kind: 'fence_pots' | 'wheelbarrow' | 'crates_barrel';
  barkTex: THREE.Texture;
  seed?: number;
}): THREE.Group {
  const g = new THREE.Group();
  const seed = opts.seed ?? 3;
  const woodMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ map: opts.barkTex, color: '#7D5E40', roughness: 0.88 }),
    0.08,
    0.22
  );
  const clayMat = new THREE.MeshStandardMaterial({ color: '#B66A52', roughness: 0.84 });

  if (opts.kind === 'fence_pots') {
    for (let i = -2; i <= 2; i++) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72 + (i % 2) * 0.06, 0.07), woodMat);
      picket.position.set(i * 0.36, 0.36, 0);
      picket.rotation.z = ((i + seed) % 3 - 1) * 0.035;
      picket.castShadow = true;
      addInkOutline(picket, 1.06);
      g.add(picket);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.06), woodMat);
    rail.position.set(0, 0.46, -0.02);
    g.add(rail);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.28, 10), clayMat);
    pot.position.set(0.42, 0.14, 0.28);
    pot.castShadow = true;
    addInkOutline(pot, 1.07);
    const bloom = buildMiniBloom('#DFA0A8', '#E5B24C', 1.8);
    bloom.position.set(0.42, 0.33, 0.28);
    g.add(pot, bloom);
  } else if (opts.kind === 'wheelbarrow') {
    const basin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.58), woodMat);
    basin.position.set(0, 0.46, 0);
    basin.rotation.z = 0.08;
    basin.castShadow = true;
    addInkOutline(basin, 1.045);
    const soil = new THREE.Mesh(
      displaceGeometryOrganic(new THREE.SphereGeometry(0.32, 8, 6), { amp: 0.04, freq: 5, seed }),
      new THREE.MeshStandardMaterial({ color: '#4B3927', roughness: 0.94 })
    );
    soil.scale.set(1.3, 0.42, 0.75);
    soil.position.set(0, 0.64, 0);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 12), woodMat);
    wheel.position.set(0.56, 0.24, 0);
    addInkOutline(wheel, 1.08);
    [-0.18, 0.18].forEach((hz) => {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), woodMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(-0.62, 0.42, hz);
      g.add(handle);
    });
    const fl = buildMiniBloom('#E7BE5E', '#754C24', 1.7);
    fl.position.set(0.05, 0.76, 0.04);
    g.add(basin, soil, wheel, fl);
  } else {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.68, 12), woodMat);
    barrel.position.set(-0.22, 0.34, 0);
    barrel.castShadow = true;
    addInkOutline(barrel, 1.06);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.54), woodMat);
    crate.position.set(0.34, 0.23, 0.12);
    crate.rotation.y = 0.24;
    crate.castShadow = true;
    addInkOutline(crate, 1.05);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 10), clayMat);
    pot.position.set(0.34, 0.57, 0.12);
    addInkOutline(pot, 1.07);
    g.add(barrel, crate, pot);
  }
  return g;
}

export function buildPondRowboat(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = applyStorybookGouache(
    new THREE.MeshStandardMaterial({ color: '#7D583A', roughness: 0.86 }),
    0.09,
    0.24
  );
  const trimMat = new THREE.MeshStandardMaterial({ color: '#587846', roughness: 0.82 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#B66A52', roughness: 0.88 });

  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.48, 2.25, 14, 1, false, 0, Math.PI), woodMat);
  hull.rotation.z = Math.PI / 2;
  hull.rotation.x = Math.PI;
  hull.scale.set(0.65, 1, 1.05);
  hull.position.y = 0.26;
  hull.castShadow = true;
  addInkOutline(hull, 1.045);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.06, 8, 18), trimMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1.25, 0.72, 1);
  rim.position.y = 0.28;
  addInkOutline(rim, 1.05);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.98), woodMat);
  seat.position.set(0, 0.22, 0);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.6), cushionMat);
  cushion.position.set(0, 0.28, 0);

  const oarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.55, 6), woodMat);
  oarShaft.rotation.z = Math.PI / 2;
  oarShaft.rotation.y = 0.18;
  oarShaft.position.set(-0.15, 0.34, 0.32);

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshStandardMaterial({
      color: '#FFE08A',
      emissive: new THREE.Color('#E9B44C'),
      emissiveIntensity: 1.05,
      roughness: 0.35,
    })
  );
  lantern.position.set(0.95, 0.42, 0);

  g.add(hull, rim, seat, cushion, oarShaft, lantern);
  return g;
}

export function buildPaperBoatMesh(isBlank = false): THREE.Group {
  const g = new THREE.Group();
  const paperMat = new THREE.MeshStandardMaterial({
    color: isBlank ? '#FFFDF8' : '#F4EBD3',
    roughness: 0.8,
    emissive: new THREE.Color(isBlank ? '#E5D59A' : '#8A6C26'),
    emissiveIntensity: isBlank ? 0.34 : 0.22,
  });
  const foldMat = new THREE.MeshStandardMaterial({
    color: isBlank ? '#EFE8D2' : '#DFCFA4',
    roughness: 0.84,
  });
  const haloMat = new THREE.MeshBasicMaterial({
    color: isBlank ? '#FFF5C2' : '#E9B44C',
    transparent: true,
    opacity: 0.54,
    side: THREE.DoubleSide,
  });

  const hull = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 4), paperMat);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(0.42, 1.0, 0.65);
  hull.position.y = 0.18;
  hull.castShadow = true;
  addInkOutline(hull, 1.07);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.26), foldMat);
  rim.position.y = 0.2;

  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 3), paperMat);
  sail.position.y = 0.44;
  sail.scale.set(0.55, 1, 1.05);
  sail.castShadow = true;
  addInkOutline(sail, 1.08);

  const halo = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.5, 22), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.04;

  g.add(hull, rim, sail, halo);
  return g;
}
