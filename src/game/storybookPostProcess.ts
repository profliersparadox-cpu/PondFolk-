import * as THREE from 'three';

/**
 * Screen-space hand-inked pen-and-ink contour + watercolor grading shader.
 * Turns any 3D Three.js frame into a crisp, sunlit Beatrix Potter / European
 * storybook illustration from all 360° camera angles:
 *  - Sepia Sobel edge linework (#2A1D13) along silhouettes & creases
 *  - Delicate diagonal pen cross-hatching inside deep shadows
 *  - Warm golden-sun saturation lift (matching the 2D village/interior art)
 *  - Subtle cold-press watercolor paper tooth & cozy vignette
 */
export const StorybookInkWatercolorShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uInkColor: { value: new THREE.Color('#2B1E14') },
    uInkStrength: { value: 0.62 },
    uInkThreshold: { value: 0.11 },
    uSaturation: { value: 1.18 },
    uWarmth: { value: 0.04 },
    uPaperStrength: { value: 0.042 },
    uHatchStrength: { value: 0.11 },
    uVignette: { value: 0.18 },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform vec3 uInkColor;
    uniform float uInkStrength;
    uniform float uInkThreshold;
    uniform float uSaturation;
    uniform float uWarmth;
    uniform float uPaperStrength;
    uniform float uHatchStrength;
    uniform float uVignette;
    uniform float uTime;

    varying vec2 vUv;

    float luma(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float valueNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    void main() {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      vec4 baseSample = texture2D(tDiffuse, vUv);
      vec3 col = baseSample.rgb;

      // Subtle quantized watercolor wash warmth without crushing soft gradients
      float cLum = luma(col);

      // Sobel 3x3 luminance edge detector for crisp hand-inked contours at every angle
      float tl = luma(texture2D(tDiffuse, vUv + texel * vec2(-1.0,  1.0)).rgb);
      float tc = luma(texture2D(tDiffuse, vUv + texel * vec2( 0.0,  1.0)).rgb);
      float tr = luma(texture2D(tDiffuse, vUv + texel * vec2( 1.0,  1.0)).rgb);
      float ml = luma(texture2D(tDiffuse, vUv + texel * vec2(-1.0,  0.0)).rgb);
      float mr = luma(texture2D(tDiffuse, vUv + texel * vec2( 1.0,  0.0)).rgb);
      float bl = luma(texture2D(tDiffuse, vUv + texel * vec2(-1.0, -1.0)).rgb);
      float bc = luma(texture2D(tDiffuse, vUv + texel * vec2( 0.0, -1.0)).rgb);
      float br = luma(texture2D(tDiffuse, vUv + texel * vec2( 1.0, -1.0)).rgb);

      float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
      float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;
      float edgeMag = sqrt(gx * gx + gy * gy);

      // Subtle chroma edge boost so adjacent sunlit green leaves & terracotta roofs still get crisp ink lines
      vec3 cL = texture2D(tDiffuse, vUv + texel * vec2(-1.0, 0.0)).rgb;
      vec3 cR = texture2D(tDiffuse, vUv + texel * vec2( 1.0, 0.0)).rgb;
      vec3 cU = texture2D(tDiffuse, vUv + texel * vec2( 0.0, 1.0)).rgb;
      vec3 cD = texture2D(tDiffuse, vUv + texel * vec2( 0.0,-1.0)).rgb;
      float chromaEdge = length(cR - cL) + length(cU - cD);

      float edge = smoothstep(uInkThreshold, uInkThreshold + 0.14, edgeMag * 0.72 + chromaEdge * 0.36);

      // Gentle boost in saturation & warm sunlit cream tint (removes ACES/fog greyness)
      vec3 satCol = mix(vec3(cLum), col, uSaturation);
      satCol += vec3(uWarmth * 1.1, uWarmth * 0.65, -uWarmth * 0.55) * (0.35 + cLum * 0.65);

      // Soft lift in shadows toward warm moss/umber instead of harsh digital black
      satCol = mix(satCol, satCol + vec3(0.025, 0.02, 0.01), smoothstep(0.32, 0.0, cLum));

      // Delicate diagonal pen cross-hatching in deep shadows
      vec2 hatchUv = vUv * uResolution * 0.16;
      float diagA = smoothstep(0.42, 0.62, abs(sin((hatchUv.x + hatchUv.y) * 0.95)));
      float diagB = smoothstep(0.48, 0.68, abs(sin((hatchUv.x - hatchUv.y) * 0.95)));
      float shadowMask = smoothstep(0.30, 0.06, cLum);
      float hatch = (1.0 - diagA) * shadowMask * uHatchStrength
                  + (1.0 - diagB) * smoothstep(0.14, 0.02, cLum) * uHatchStrength * 0.75;
      satCol = mix(satCol, uInkColor, clamp(hatch, 0.0, 0.22));

      // Apply warm sepia hand-inked contours (faded softly near screen edges)
      float edgeFade = 1.0 - smoothstep(0.55, 0.92, length(vUv - 0.5));
      float inkMask = edge * uInkStrength * (0.72 + 0.28 * edgeFade);
      satCol = mix(satCol, uInkColor, clamp(inkMask, 0.0, 0.78));

      // Subtle cold-press watercolor paper tooth
      float paperA = valueNoise(vUv * vec2(260.0, 146.0));
      float paperB = valueNoise(vUv * vec2(520.0, 292.0) + 13.7);
      float grain = (paperA * 0.6 + paperB * 0.4) - 0.5;
      satCol *= (1.0 + grain * uPaperStrength);

      // Gentle storybook warm-edge framing vignette
      vec2 dv = (vUv - 0.5) * vec2(1.08, 1.02);
      float vig = smoothstep(0.38, 0.88, length(dv));
      satCol = mix(satCol, satCol * vec3(0.76, 0.69, 0.60), vig * uVignette);

      gl_FragColor = vec4(clamp(satCol, 0.0, 1.0), baseSample.a);
    }
  `,
};
