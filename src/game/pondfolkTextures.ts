import * as THREE from 'three';

const loader = new THREE.TextureLoader();
const imageTextureCache = new Map<string, THREE.Texture>();
let maxAniso = 4;

export function setTextureAnisotropy(aniso: number) {
  maxAniso = Math.max(1, Math.min(8, aniso));
}

export function getImageTexture(url: string): THREE.Texture {
  const existing = imageTextureCache.get(url);
  if (existing) return existing;
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  imageTextureCache.set(url, tex);
  return tex;
}

const panoramaCache = new Map<string, THREE.CanvasTexture>();

/**
 * Wraps a high-resolution storybook illustration seamlessly across 360 degrees
 * by mirroring horizontally ([original | flipped]), feathering the upper zenith
 * sky and lower woodland horizon so orbiting in any direction stays painterly
 * with zero seams, stretching, or sudden void edges.
 */
export function getSeamlessPanoramaTexture(
  url: string,
  options: {
    zenithColor?: string;
    horizonMist?: string;
    groundColor?: string;
    bandTop?: number;
    bandBottom?: number;
    paperStrength?: number;
    blurPx?: number;
  } = {}
): THREE.CanvasTexture {
  const key = `${url}|${options.zenithColor ?? ''}|${options.groundColor ?? ''}|${options.blurPx ?? 0}`;
  const existing = panoramaCache.get(key);
  if (existing) return existing;

  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const zenith = options.zenithColor ?? '#B8CBB2';
  const mist = options.horizonMist ?? '#EAE1C7';
  const ground = options.groundColor ?? '#4D6140';
  const bandTop = options.bandTop ?? 0.14;
  const bandBottom = options.bandBottom ?? 0.68;

  const drawFallback = () => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, zenith);
    g.addColorStop(0.32, mist);
    g.addColorStop(0.56, mist);
    g.addColorStop(0.72, ground);
    g.addColorStop(1.0, ground);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  drawFallback();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  panoramaCache.set(key, tex);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.clearRect(0, 0, W, H);
    drawFallback();

    const destY = Math.round(H * bandTop);
    const destH = Math.round(H * (bandBottom - bandTop));
    const halfW = W / 2;

    ctx.save();
    if (options.blurPx && options.blurPx > 0) {
      ctx.filter = `blur(${options.blurPx}px)`;
    }
    // Left half: original artwork
    ctx.drawImage(img, 0, destY, halfW + 2, destH);
    // Right half: horizontally mirrored for zero 360° seam
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, destY, halfW + 2, destH);
    ctx.restore();
    ctx.restore();

    // Soft cross-fade over both mirror seams (center x=W/2 and wrap edge x=0/W)
    const seamBlend = (cx: number) => {
      const grad = ctx.createLinearGradient(cx - 120, 0, cx + 120, 0);
      grad.addColorStop(0.0, 'rgba(234,225,199,0)');
      grad.addColorStop(0.5, 'rgba(234,225,199,0.26)');
      grad.addColorStop(1.0, 'rgba(234,225,199,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - 120, destY, 240, destH);
    };
    seamBlend(halfW);
    seamBlend(0);
    seamBlend(W);

    // Feather upper sky smoothly into zenith watercolor wash
    const topMask = ctx.createLinearGradient(0, 0, 0, destY + destH * 0.25);
    topMask.addColorStop(0.0, zenith);
    topMask.addColorStop(0.42, zenith);
    topMask.addColorStop(1.0, 'rgba(234,225,199,0)');
    ctx.fillStyle = topMask;
    ctx.fillRect(0, 0, W, destY + destH * 0.25);

    // Feather lower horizon into misty woodland floor
    const botMask = ctx.createLinearGradient(0, destY + destH * 0.62, 0, H);
    botMask.addColorStop(0.0, 'rgba(77,97,64,0)');
    botMask.addColorStop(0.35, mist + '66');
    botMask.addColorStop(0.62, ground);
    botMask.addColorStop(1.0, ground);
    ctx.fillStyle = botMask;
    ctx.fillRect(0, destY + destH * 0.62, W, H);

    // Gentle sunlit veil so 3D cottages & frogs pop crisply in front of the panorama
    ctx.fillStyle = 'rgba(246, 238, 218, 0.12)';
    ctx.fillRect(0, 0, W, H);

    // Delicate cold-press paper grain tiled across the full 2048px width
    paintPaperTooth(ctx, H, options.paperStrength ?? 0.04, 412);
    ctx.save();
    ctx.translate(halfW, 0);
    paintPaperTooth(ctx, H, options.paperStrength ?? 0.04, 412);
    ctx.restore();
    tex.needsUpdate = true;
  };
  img.src = url;

  return tex;
}


function makeCanvasTex(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeat = 1,
  srgb = true,
  clamp = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function seeded(i: number, salt = 17): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Cold-press watercolor paper tooth + delicate sepia ink crosshatching.
 */
function paintPaperTooth(ctx: CanvasRenderingContext2D, s: number, strength = 0.09, seedSalt = 700) {
  ctx.save();
  for (let i = 0; i < 620; i++) {
    const x = seeded(i, seedSalt) * s;
    const y = seeded(i, seedSalt + 1) * s;
    const r = 0.8 + seeded(i, seedSalt + 2) * 3.2;
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(252, 245, 228, ${strength})`
        : `rgba(48, 36, 24, ${strength * 0.9})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = `rgba(52, 38, 25, ${strength * 0.7})`;
  ctx.lineWidth = 0.75;
  for (let i = 0; i < 160; i++) {
    const x = seeded(i, seedSalt + 4) * s;
    const y = seeded(i, seedSalt + 5) * s;
    const ang = seeded(i, seedSalt + 6) * Math.PI * 2;
    const len = 4 + seeded(i, seedSalt + 7) * 9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Tileable translucent watercolor pigment wash blotch.
 */
function drawSeamlessWash(
  ctx: CanvasRenderingContext2D,
  s: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let ox = -1; ox <= 1; ox++) {
    for (let oy = -1; oy <= 1; oy++) {
      const px = cx + ox * s;
      const py = cy + oy * s;
      if (px + rx < 0 || px - rx > s || py + ry < 0 || py - ry > s) continue;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draws a hand-inked, watercolor-shaded botanical leaf with central rib vein.
 */
function drawPaintedLeaf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  wid: number,
  angle: number,
  fillCol: string,
  tipCol: string,
  inkCol = 'rgba(34, 28, 18, 0.78)'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const grad = ctx.createLinearGradient(-len * 0.5, 0, len * 0.5, 0);
  grad.addColorStop(0, fillCol);
  grad.addColorStop(1, tipCol);

  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.bezierCurveTo(-len * 0.15, -wid, len * 0.25, -wid * 0.8, len * 0.52, 0);
  ctx.bezierCurveTo(len * 0.25, wid * 0.8, -len * 0.15, wid, -len * 0.5, 0);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = inkCol;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Delicate center vein & side veins
  ctx.strokeStyle = 'rgba(244, 240, 210, 0.35)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(len * 0.38, 0);
  ctx.stroke();

  ctx.restore();
}

export interface ProceduralSurfaceSet {
  mossGrass: THREE.CanvasTexture;
  mossBump: THREE.CanvasTexture;
  dirtPath: THREE.CanvasTexture;
  dirtBump: THREE.CanvasTexture;
  forestFloor: THREE.CanvasTexture;
  grottoMoss: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  stonePath: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  waterfallTex: THREE.CanvasTexture;
  stripedCloth: THREE.CanvasTexture;
  clothWeaveTex: THREE.CanvasTexture;
  rugWeaveTex: THREE.CanvasTexture;
  barkTex: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  foliageTex: THREE.CanvasTexture;
  leafClusterTex: THREE.CanvasTexture;
  blossomClusterTex: THREE.CanvasTexture;
  willowFrondTex: THREE.CanvasTexture;
  fernFrondTex: THREE.CanvasTexture;
  warmGlowSpriteTex: THREE.CanvasTexture;
  skyDomeTex: THREE.CanvasTexture;
  lilyPadTex: THREE.CanvasTexture;
  roofShingleTex: THREE.CanvasTexture;
  tealShingleTex: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
  latticeWindowTex: THREE.CanvasTexture;
  halfTimberTex: THREE.CanvasTexture;
  travelerCoatTex: THREE.CanvasTexture;
  navyDotsTex: THREE.CanvasTexture;
  gardenSoilTex: THREE.CanvasTexture;
  frogSkinTex: THREE.CanvasTexture;
  mushroomSpots: THREE.CanvasTexture;
  glowCapTex: THREE.CanvasTexture;
  paperBump: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralSurfaces(): ProceduralSurfaceSet {
  // Cold-press watercolor paper tooth bump texture
  const paperBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1600; i++) {
        const v = Math.floor(96 + seeded(i, 901) * 64);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        ctx.ellipse(
          seeded(i, 902) * s,
          seeded(i, 903) * s,
          1.2 + seeded(i, 904) * 3.4,
          0.9 + seeded(i, 905) * 2.4,
          seeded(i, 906) * Math.PI,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    4,
    false
  );

  // Luminous sunlit fairytale meadow & clover watercolor ground (matches whimsical village grass!)
  const mossGrass = makeCanvasTex(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#8DB957';
      ctx.fillRect(0, 0, s, s);

      const washes = ['#A5CF6B', '#7BA84B', '#C0DF7E', '#CEE58D', '#89B555', '#AED473', '#D9EC99'];
      for (let i = 0; i < 720; i++) {
        drawSeamlessWash(
          ctx,
          s,
          seeded(i, 1) * s,
          seeded(i, 2) * s,
          9 + seeded(i, 3) * 26,
          6 + seeded(i, 4) * 16,
          seeded(i, 5) * Math.PI,
          washes[i % washes.length],
          0.24 + seeded(i, 6) * 0.28
        );
      }

      // Expressive colored-pencil grass tufts & subtle ink tuft bases
      ctx.lineCap = 'round';
      for (let i = 0; i < 520; i++) {
        const x = seeded(i, 11) * s;
        const y = seeded(i, 12) * s;
        ctx.strokeStyle =
          i % 4 === 0
            ? 'rgba(222, 236, 152, 0.78)'
            : i % 3 === 0
            ? 'rgba(154, 190, 96, 0.7)'
            : 'rgba(56, 78, 36, 0.48)';
        ctx.lineWidth = 1.3;
        for (let b = -1; b <= 1; b++) {
          ctx.beginPath();
          ctx.moveTo(x + b * 1.8, y);
          ctx.quadraticCurveTo(x + b * 2.8, y - 4.5, x + b * 4.5 + (seeded(i, 13) - 0.5) * 3.5, y - 9.5);
          ctx.stroke();
        }
      }

      // Painted clover rosettes & wildflower petals
      for (let i = 0; i < 125; i++) {
        const x = seeded(i, 21) * s;
        const y = seeded(i, 22) * s;
        ctx.fillStyle =
          i % 5 === 0 ? '#F2A9AE' : i % 4 === 0 ? '#F5D66B' : i % 3 === 0 ? '#FAF4E2' : '#96CED0';
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(x, y, 1.8 + seeded(i, 23) * 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(54, 42, 26, 0.32)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.06, 710);
    },
    16
  );

  const mossBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 750; i++) {
        const v = Math.floor(86 + seeded(i, 31) * 94);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.globalAlpha = 0.38;
        ctx.beginPath();
        ctx.arc(seeded(i, 32) * s, seeded(i, 33) * s, 2.5 + seeded(i, 34) * 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    16,
    false
  );

  // Storybook winding woodland sandy-cream path with mossy grass edges & hand-inked pebbles
  const dirtPath = makeCanvasTex(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#E5CB93';
      ctx.fillRect(0, 0, s, s);

      const earthWashes = ['#F2DDB0', '#D1B37E', '#F8E8C2', '#C2A36F', '#F9EDD0', '#96BC62'];
      for (let i = 0; i < 560; i++) {
        const isEdgeMoss = i % 7 === 0;
        const x = isEdgeMoss
          ? (seeded(i, 151) < 0.5 ? seeded(i, 152) * s * 0.16 : s - seeded(i, 152) * s * 0.16)
          : seeded(i, 152) * s;
        drawSeamlessWash(
          ctx,
          s,
          x,
          seeded(i, 153) * s,
          8 + seeded(i, 154) * 24,
          5 + seeded(i, 155) * 14,
          seeded(i, 156) * Math.PI,
          isEdgeMoss ? '#7CA350' : earthWashes[i % (earthWashes.length - 1)],
          isEdgeMoss ? 0.45 : 0.26 + seeded(i, 157) * 0.24
        );
      }

      // Crisp hand-inked pebbles & stray autumn leaves
      for (let i = 0; i < 160; i++) {
        const px = seeded(i, 161) * s;
        const py = seeded(i, 162) * s;
        const rx = 2.5 + seeded(i, 163) * 7.2;
        const ry = 1.8 + seeded(i, 164) * 5.0;
        const rot = seeded(i, 165) * Math.PI;
        ctx.fillStyle = i % 4 === 0 ? '#EDE0C4' : i % 3 === 0 ? '#CCB48C' : '#9B8260';
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(54, 38, 22, 0.45)';
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
      for (let i = 0; i < 65; i++) {
        const lx = seeded(i, 171) * s;
        const ly = seeded(i, 172) * s;
        ctx.fillStyle = i % 3 === 0 ? '#E39A64' : i % 2 === 0 ? '#ECC468' : '#8CAE5A';
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 4.8, 2.3, seeded(i, 173) * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.06, 720);
    },
    1
  );

  const dirtBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 400; i++) {
        const v = Math.floor(82 + seeded(i, 181) * 110);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.globalAlpha = 0.36;
        ctx.beginPath();
        ctx.ellipse(seeded(i, 182) * s, seeded(i, 183) * s, 2 + seeded(i, 184) * 6, 2 + seeded(i, 185) * 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    1,
    false
  );

  const forestFloor = makeCanvasTex(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#2E4023';
      ctx.fillRect(0, 0, s, s);
      const colors = ['#3A502C', '#24341B', '#4B6338', '#5E4B33', '#6E583D'];
      for (let i = 0; i < 780; i++) {
        drawSeamlessWash(
          ctx,
          s,
          seeded(i, 42) * s,
          seeded(i, 43) * s,
          6 + seeded(i, 44) * 18,
          4 + seeded(i, 45) * 12,
          seeded(i, 46) * Math.PI,
          colors[i % colors.length],
          0.28 + seeded(i, 41) * 0.28
        );
      }
      ctx.globalAlpha = 0.78;
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#C88D5E' : i % 2 === 0 ? '#879E5C' : '#B56B52';
        ctx.beginPath();
        ctx.ellipse(seeded(i, 47) * s, seeded(i, 48) * s, 4, 2, seeded(i, 49) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.08, 730);
    },
    14
  );

  const grottoMoss = makeCanvasTex(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#1B2D28';
      ctx.fillRect(0, 0, s, s);
      const colors = ['#253D36', '#162521', '#315148', '#3B6357', '#294840'];
      for (let i = 0; i < 720; i++) {
        drawSeamlessWash(
          ctx,
          s,
          seeded(i, 52) * s,
          seeded(i, 53) * s,
          6 + seeded(i, 54) * 16,
          5 + seeded(i, 51) * 12,
          seeded(i, 55) * Math.PI,
          colors[i % colors.length],
          0.35
        );
      }
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#E8BE62' : '#7FE0D6';
        ctx.globalAlpha = 0.4 + seeded(i, 56) * 0.35;
        ctx.beginPath();
        ctx.arc(seeded(i, 57) * s, seeded(i, 58) * s, 1.4 + seeded(i, 59) * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.07, 740);
    },
    10
  );

  // Warm honey-oak wooden plank floorboards for cosy cottages
  const woodFloor = makeCanvasTex(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#AF8355';
      ctx.fillRect(0, 0, s, s);
      const plankH = 48;
      for (let row = 0; row < Math.ceil(s / plankH); row++) {
        const y = row * plankH;
        const tone = row % 3 === 0 ? '#BC8E5E' : row % 3 === 1 ? '#AA7E52' : '#9B7046';
        ctx.fillStyle = tone;
        ctx.fillRect(0, y, s, plankH - 2);
        ctx.strokeStyle = 'rgba(66, 40, 20, 0.28)';
        ctx.lineWidth = 1.3;
        for (let g = 0; g < 6; g++) {
          const gy = y + 6 + g * 7;
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(s * 0.3, gy + (g % 2 === 0 ? 3 : -3), s * 0.65, gy - 2, s, gy);
          ctx.stroke();
        }
        ctx.fillStyle = '#4B321C';
        ctx.fillRect(0, y + plankH - 2.5, s, 2.8);
        const seam = ((row * 163 + 45) % (s - 60)) + 30;
        ctx.fillRect(seam, y, 2.8, plankH);
        ctx.beginPath();
        ctx.arc(seam - 9, y + 12, 2.3, 0, Math.PI * 2);
        ctx.arc(seam - 9, y + plankH - 12, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      paintPaperTooth(ctx, s, 0.06, 750);
    },
    5
  );

  const woodBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#909090';
      ctx.fillRect(0, 0, s, s);
      const plankH = 24;
      for (let row = 0; row < Math.ceil(s / plankH); row++) {
        const y = row * plankH;
        ctx.fillStyle = '#282828';
        ctx.fillRect(0, y + plankH - 2, s, 2);
        const seam = ((row * 83 + 22) % (s - 30)) + 15;
        ctx.fillRect(seam, y, 2, plankH);
      }
    },
    5,
    false
  );

  // Hand-inked watercolor flagstones with mossy joints
  const stonePath = makeCanvasTex(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#5F5542';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 340; i++) {
        drawSeamlessWash(
          ctx,
          s,
          seeded(i, 61) * s,
          seeded(i, 62) * s,
          8 + seeded(i, 63) * 14,
          7 + seeded(i, 69) * 11,
          seeded(i, 60) * Math.PI,
          i % 3 === 0 ? '#556D3D' : '#584B37',
          0.38
        );
      }
      const stonePalette = ['#B5A485', '#9D8C6F', '#C3B396', '#8E7D63', '#A99779'];
      const cols = 7;
      const rows = 7;
      const cw = s / cols;
      const ch = s / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const jx = (seeded(idx, 64) - 0.5) * cw * 0.3;
          const jy = (seeded(idx, 65) - 0.5) * ch * 0.3;
          const cx = (c + 0.5) * cw + jx;
          const cy = (r + 0.5) * ch + jy;
          const rx = cw * (0.33 + seeded(idx, 66) * 0.13);
          const ry = ch * (0.29 + seeded(idx, 67) * 0.13);
          const rot = (seeded(idx, 68) - 0.5) * 0.55;
          ctx.fillStyle = '#3B3023';
          ctx.beginPath();
          ctx.ellipse(cx + 2, cy + 2, rx + 2, ry + 2, rot, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = stonePalette[idx % stonePalette.length];
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(42, 32, 22, 0.72)';
          ctx.lineWidth = 1.7;
          ctx.stroke();
          ctx.fillStyle = 'rgba(247, 240, 224, 0.26)';
          ctx.beginPath();
          ctx.ellipse(cx - rx * 0.2, cy - ry * 0.2, rx * 0.45, ry * 0.36, rot, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      paintPaperTooth(ctx, s, 0.07, 760);
    },
    6
  );

  const stoneBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#383838';
      ctx.fillRect(0, 0, s, s);
      const cols = 7;
      const rows = 7;
      const cw = s / cols;
      const ch = s / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const cx = (c + 0.5) * cw + (seeded(idx, 64) - 0.5) * cw * 0.3;
          const cy = (r + 0.5) * ch + (seeded(idx, 65) - 0.5) * ch * 0.3;
          const rx = cw * (0.33 + seeded(idx, 66) * 0.13);
          const ry = ch * (0.29 + seeded(idx, 67) * 0.13);
          ctx.fillStyle = '#D4D4D4';
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, (seeded(idx, 68) - 0.5) * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    6,
    false
  );

  // Luminous fairytale turquoise pond watercolor surface with delicate ink ripple rings & sunlit sparkles
  const waterRipple = makeCanvasTex(
    512,
    (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, s, s);
      grad.addColorStop(0, '#44B9B3');
      grad.addColorStop(0.5, '#64D5CE');
      grad.addColorStop(1, '#39A39F');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 110; i++) {
        drawSeamlessWash(
          ctx,
          s,
          seeded(i, 71) * s,
          seeded(i, 72) * s,
          18 + seeded(i, 73) * 34,
          8 + seeded(i, 74) * 16,
          seeded(i, 75) * 0.6,
          i % 3 === 0 ? '#8BE8E0' : i % 2 === 0 ? '#319694' : '#73D6C6',
          0.2
        );
      }

      for (let i = 0; i < 70; i++) {
        const x = seeded(i, 71) * s;
        const y = seeded(i, 72) * s;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(252, 255, 246, 0.48)' : 'rgba(176, 245, 236, 0.42)';
        ctx.lineWidth = 1.6 + seeded(i, 73) * 1.4;
        ctx.beginPath();
        ctx.ellipse(x, y, 16 + seeded(i, 74) * 30, 5 + seeded(i, 75) * 11, seeded(i, 76) * 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 250, 224, 0.64)';
      for (let i = 0; i < 65; i++) {
        ctx.beginPath();
        ctx.arc(seeded(i, 77) * s, seeded(i, 78) * s, 1.3 + seeded(i, 79) * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      paintPaperTooth(ctx, s, 0.04, 770);
    },
    3
  );

  const waterBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 42; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#A4A4A4' : '#5E5E5E';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
          seeded(i, 81) * s,
          seeded(i, 82) * s,
          12 + seeded(i, 83) * 20,
          6 + seeded(i, 84) * 8,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    },
    3,
    false
  );

  const waterfallTex = makeCanvasTex(
    256,
    (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, 'rgba(154, 216, 210, 0.72)');
      grad.addColorStop(0.5, 'rgba(212, 242, 236, 0.85)');
      grad.addColorStop(1, 'rgba(248, 250, 244, 0.94)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 75; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 252, 244, 0.5)' : 'rgba(116, 188, 180, 0.42)';
        ctx.fillRect(seeded(i, 86) * s, seeded(i, 87) * s, 2 + seeded(i, 88) * 5, 22 + seeded(i, 89) * 48);
      }
    },
    2
  );

  // Hand-woven linen/wool cloth texture
  const clothWeaveTex = makeCanvasTex(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#F2EAD9';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(72, 56, 38, 0.16)';
      ctx.lineWidth = 1;
      for (let i = 0; i < s; i += 4) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
      for (let i = 0; i < 95; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,244,0.24)' : 'rgba(95,72,48,0.14)';
        ctx.beginPath();
        ctx.arc(seeded(i, 211) * s, seeded(i, 212) * s, 2 + seeded(i, 213) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    2
  );

  // Crisp coral-pink, aqua-teal & warm cream cafe parasol stripes (matching whimsical village!)
  const stripedCloth = makeCanvasTex(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#FAF2DE';
      ctx.fillRect(0, 0, s, s);
      const stripeW = s / 4;
      ctx.fillStyle = '#E58A82';
      ctx.fillRect(0, 0, stripeW, s);
      ctx.fillStyle = '#5EB6AF';
      ctx.fillRect(stripeW * 2, 0, stripeW, s);
      ctx.strokeStyle = 'rgba(46, 34, 24, 0.48)';
      ctx.lineWidth = 2;
      for (let x = stripeW; x < s; x += stripeW) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
      paintPaperTooth(ctx, s, 0.05, 780);
    },
    2
  );

  // Braided cottage rug texture with concentric woven rings
  const rugWeaveTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#C9B18A';
      ctx.fillRect(0, 0, s, s);
      const cx = s / 2;
      const cy = s / 2;
      const ringCols = ['#B56E53', '#6E8855', '#DFCEAA', '#7A999A', '#C89B54', '#9A634A'];
      for (let r = s * 0.48; r > 6; r -= 10) {
        ctx.strokeStyle = ringCols[Math.floor(r / 10) % ringCols.length];
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(54, 38, 24, 0.34)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      paintPaperTooth(ctx, s, 0.07, 790);
    },
    1
  );

  // Hand-inked tree bark with moss flecks and crosshatching
  const barkTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#563D28';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 160; i++) {
        const x = seeded(i, 91) * s;
        ctx.fillStyle = i % 4 === 0 ? '#3A2718' : i % 4 === 1 ? '#73563B' : i % 4 === 2 ? '#546F3D' : '#806247';
        ctx.globalAlpha = i % 4 === 2 ? 0.42 : 0.52;
        ctx.fillRect(x, 0, 2 + seeded(i, 92) * 5, s);
      }
      ctx.strokeStyle = 'rgba(34, 22, 12, 0.68)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 70; i++) {
        const x = seeded(i, 93) * s;
        const y = seeded(i, 94) * s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 3, y + 25, x - 3, y + 55, x + 1, y + 85);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.07, 800);
    },
    2
  );

  const barkBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 130; i++) {
        const v = Math.floor(70 + seeded(i, 96) * 115);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(seeded(i, 97) * s, 0, 2 + seeded(i, 98) * 5, s);
      }
      ctx.globalAlpha = 1;
    },
    2,
    false
  );

  // Dappled opaque watercolor foliage texture
  const foliageTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#B8C998';
      ctx.fillRect(0, 0, s, s);
      const leafCols = ['#94AF72', '#CAD7A6', '#7C985D', '#DAE0B2', '#68824C'];
      for (let i = 0; i < 360; i++) {
        const lx = seeded(i, 221) * s;
        const ly = seeded(i, 222) * s;
        const rx = 5 + seeded(i, 223) * 10;
        const ry = 3 + seeded(i, 224) * 6;
        const rot = seeded(i, 225) * Math.PI;
        ctx.fillStyle = leafCols[i % leafCols.length];
        ctx.globalAlpha = 0.52 + seeded(i, 226) * 0.35;
        ctx.beginPath();
        ctx.ellipse(lx, ly, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
        if (i % 3 === 0) {
          ctx.strokeStyle = 'rgba(42, 58, 30, 0.42)';
          ctx.lineWidth = 1.0;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.06, 810);
    },
    2
  );

  // ALPHA-CUTOUT HAND-PAINTED LEAF CLUSTER CARD (replaces solid sphere tree blobs!)
  const leafClusterTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      const cx = s * 0.5;
      const cy = s * 0.5;

      // Subtle inner backing cluster so canopy has depth without hard circular silhouette
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + seeded(i, 331) * 0.4;
        const r = seeded(i, 332) * s * 0.24;
        const lx = cx + Math.cos(a) * r;
        const ly = cy + Math.sin(a) * r;
        drawPaintedLeaf(
          ctx,
          lx,
          ly,
          38 + seeded(i, 333) * 20,
          17 + seeded(i, 334) * 8,
          a + (seeded(i, 335) - 0.5) * 0.9,
          '#53723C',
          '#7D9D58',
          'rgba(28, 38, 20, 0.72)'
        );
      }

      // Outer sunlit watercolor leaves with crisp sepia ink outlines
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2 + seeded(i, 341) * 0.35;
        const r = (0.14 + seeded(i, 342) * 0.25) * s;
        const lx = cx + Math.cos(a) * r;
        const ly = cy + Math.sin(a) * r;
        const light = ly < cy;
        drawPaintedLeaf(
          ctx,
          lx,
          ly,
          34 + seeded(i, 343) * 20,
          14 + seeded(i, 344) * 8,
          a + (seeded(i, 345) - 0.5) * 0.7,
          light ? '#7E9F58' : '#658547',
          light ? '#C8D688' : '#96B268',
          'rgba(32, 26, 17, 0.78)'
        );
      }
    },
    1,
    true,
    true
  );

  // ALPHA-CUTOUT BLOSSOM CLUSTER CARD (cherry/apple blossom trees & rose shrubs)
  const blossomClusterTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      const cx = s * 0.5;
      const cy = s * 0.5;
      // Soft green leaves underneath blossoms
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const r = (0.1 + seeded(i, 351) * 0.26) * s;
        drawPaintedLeaf(
          ctx,
          cx + Math.cos(a) * r,
          cy + Math.sin(a) * r,
          34,
          14,
          a,
          '#5D7C46',
          '#8EA96B',
          'rgba(34, 30, 22, 0.65)'
        );
      }
      // Clusters of 5-petal painted blossoms
      const bCols = ['#F4D8DA', '#E9A9B2', '#F8ECE6', '#DF8E9B'];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + seeded(i, 353) * 0.4;
        const r = (0.06 + seeded(i, 354) * 0.3) * s;
        const bx = cx + Math.cos(a) * r;
        const by = cy + Math.sin(a) * r;
        const pCol = bCols[i % bCols.length];
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2 + i * 0.3;
          ctx.fillStyle = pCol;
          ctx.beginPath();
          ctx.ellipse(bx + Math.cos(pa) * 9, by + Math.sin(pa) * 9, 8.5, 6, pa, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(72, 42, 46, 0.48)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.fillStyle = '#E8BE5A';
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    1,
    true,
    true
  );

  // ALPHA-CUTOUT WEEPING WILLOW LEAFY FROND CURTAIN
  const willowFrondTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      const strands = 6;
      for (let st = 0; st < strands; st++) {
        const sx = (0.14 + (st / (strands - 1)) * 0.72) * s;
        const lenY = s * (0.72 + seeded(st, 361) * 0.24);
        ctx.strokeStyle = 'rgba(56, 68, 34, 0.8)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, 4);
        ctx.quadraticCurveTo(sx + (st % 2 === 0 ? 6 : -6), lenY * 0.5, sx, lenY);
        ctx.stroke();

        for (let y = 14; y < lenY; y += 16) {
          const side = Math.floor(y / 16) % 2 === 0 ? 1 : -1;
          drawPaintedLeaf(
            ctx,
            sx + side * 9,
            y,
            24,
            7.5,
            side * 0.85 + Math.PI * 0.5,
            '#6B8B4C',
            '#A6BF72',
            'rgba(32, 40, 22, 0.7)'
          );
        }
      }
    },
    1,
    true,
    true
  );

  // ALPHA-CUTOUT FERN FROND
  const fernFrondTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(46, 58, 28, 0.88)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s * 0.5, s * 0.96);
      ctx.quadraticCurveTo(s * 0.48, s * 0.5, s * 0.5, s * 0.08);
      ctx.stroke();
      for (let i = 0; i < 14; i++) {
        const t = i / 13;
        const y = s * (0.9 - t * 0.78);
        const span = Math.sin(t * Math.PI * 0.92 + 0.15) * s * 0.28;
        [-1, 1].forEach((side) => {
          drawPaintedLeaf(
            ctx,
            s * 0.5 + side * span * 0.52,
            y,
            span * 1.05,
            9.5 * (1 - t * 0.35),
            side * -0.25,
            '#4D7039',
            '#8AB05D',
            'rgba(28, 38, 20, 0.7)'
          );
        });
      }
    },
    1,
    true,
    true
  );

  // SOFT RADIAL GOLDEN LANTERN / WINDOW GLOW HALO SPRITE
  const warmGlowSpriteTex = makeCanvasTex(
    128,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      const grad = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s * 0.5);
      grad.addColorStop(0, 'rgba(255, 232, 162, 0.92)');
      grad.addColorStop(0.32, 'rgba(246, 184, 78, 0.45)');
      grad.addColorStop(0.7, 'rgba(218, 134, 48, 0.12)');
      grad.addColorStop(1, 'rgba(218, 134, 48, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
    },
    1,
    true,
    true
  );

  // 360-DEGREE HAND-PAINTED STORYBOOK SKY & MISTY WOODLAND VALLEY HORIZON DOME
  const skyDomeTex = makeCanvasTex(
    1024,
    (ctx, s) => {
      const h = s;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0.0, '#7AA8A5'); // clear storybook sage-azure zenith
      skyGrad.addColorStop(0.24, '#C4DCBE'); // sunlit spring sky wash
      skyGrad.addColorStop(0.46, '#F5EBC9'); // warm cream-gold meadow horizon
      skyGrad.addColorStop(0.55, '#9AB874'); // sunlit distant hillock
      skyGrad.addColorStop(0.66, '#5D7D48'); // lush woodland mid-ridge
      skyGrad.addColorStop(1.0, '#3D5432');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, s, h);

      // Soft sunlit gouache cloud puffs
      for (let i = 0; i < 64; i++) {
        const cx = seeded(i, 411) * s;
        const cy = (0.12 + seeded(i, 412) * 0.28) * h;
        const rx = 42 + seeded(i, 413) * 90;
        const ry = 14 + seeded(i, 414) * 28;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 249, 232, 0.34)' : 'rgba(244, 229, 192, 0.22)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lush scalloped woodland canopy silhouettes painted seamlessly around 360°
      const crownLayers = [
        { yBase: 0.515, amp: 0.04, col: '#84A868', stroke: 'rgba(60,82,48,0.22)', count: 48, rBase: 26 },
        { yBase: 0.56, amp: 0.042, col: '#5E8447', stroke: 'rgba(42,58,32,0.32)', count: 56, rBase: 28 },
        { yBase: 0.625, amp: 0.036, col: '#456436', stroke: 'rgba(30,42,24,0.38)', count: 64, rBase: 30 },
      ];
      crownLayers.forEach((lay, li) => {
        ctx.fillStyle = lay.col;
        ctx.strokeStyle = lay.stroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let i = 0; i <= lay.count; i++) {
          const x = (i / lay.count) * s;
          const u = (i / lay.count) * Math.PI * 2;
          const mound = Math.sin(u * 5 + li * 1.7) * lay.amp * h;
          const cy = lay.yBase * h - mound;
          ctx.lineTo(x, cy);
        }
        ctx.lineTo(s, h);
        ctx.closePath();
        ctx.fill();

        // Scalloped leaf-crown bumps along each ridge so it reads as painted fairytale trees
        for (let i = 0; i < lay.count; i++) {
          const cx = ((i + 0.5) / lay.count) * s;
          const u = (i / lay.count) * Math.PI * 2;
          const mound = Math.sin(u * 5 + li * 1.7) * lay.amp * h;
          const cy = lay.yBase * h - mound;
          const r = lay.rBase + seeded(i + li * 100, 430) * 18;
          ctx.beginPath();
          ctx.arc(cx, cy + r * 0.25, r, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });

      paintPaperTooth(ctx, s, 0.045, 890);
    },
    1,
    true,
    false
  );
  skyDomeTex.wrapS = THREE.RepeatWrapping;
  skyDomeTex.wrapT = THREE.ClampToEdgeWrapping;

  // Hand-painted lily pad with radiating veins
  const lilyPadTex = makeCanvasTex(
    256,
    (ctx, s) => {
      const cx = s / 2;
      const cy = s / 2;
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, s * 0.5);
      grad.addColorStop(0, '#8FAF65');
      grad.addColorStop(0.72, '#698D49');
      grad.addColorStop(1, '#4C6A34');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(222, 236, 184, 0.42)';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(
          cx + Math.cos(a + 0.1) * s * 0.24,
          cy + Math.sin(a + 0.1) * s * 0.24,
          cx + Math.cos(a) * s * 0.48,
          cy + Math.sin(a) * s * 0.48
        );
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(34, 48, 22, 0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.48, 0, Math.PI * 2);
      ctx.stroke();
      paintPaperTooth(ctx, s, 0.05, 820);
    },
    1
  );

  // Bold storybook terracotta & mossy scalloped roof tiles with deep ink lines
  const roofShingleTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#8F4E3A';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const cols = 8;
      const rw = s / cols;
      const rh = s / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const offset = (r % 2) * (rw * 0.5);
          const x = (c * rw + offset) % s;
          const y = r * rh;
          const idx = r * cols + c;
          ctx.fillStyle =
            idx % 5 === 0
              ? '#6A844C'
              : idx % 4 === 0
              ? '#BF7455'
              : idx % 3 === 0
              ? '#AA6348'
              : '#8C4D38';
          ctx.beginPath();
          ctx.roundRect(x + 1, y + 1, rw - 2, rh - 2, 7);
          ctx.fill();
          ctx.strokeStyle = 'rgba(42, 22, 14, 0.84)';
          ctx.lineWidth = 2.0;
          ctx.stroke();
          ctx.fillStyle = 'rgba(250, 226, 194, 0.22)';
          ctx.fillRect(x + 3, y + 3, rw - 6, 4);
        }
      }
      paintPaperTooth(ctx, s, 0.07, 830);
    },
    3
  );

  const roofBump = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#505050';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const cols = 8;
      const rw = s / cols;
      const rh = s / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const offset = (r % 2) * (rw * 0.5);
          const x = (c * rw + offset) % s;
          const y = r * rh;
          ctx.fillStyle = '#C8C8C8';
          ctx.beginPath();
          ctx.roundRect(x + 1.5, y + 1.5, rw - 3, rh - 3, 5);
          ctx.fill();
        }
      }
    },
    3,
    false
  );

  // Luminous teal-slate scalloped cottage roof shingles (from whimsical village art!)
  const tealShingleTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#408A8C';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const cols = 8;
      const rw = s / cols;
      const rh = s / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const offset = (r % 2) * (rw * 0.5);
          const x = (c * rw + offset) % s;
          const y = r * rh;
          const idx = r * cols + c;
          ctx.fillStyle =
            idx % 5 === 0
              ? '#6BB08C'
              : idx % 4 === 0
              ? '#59A6A8'
              : idx % 3 === 0
              ? '#499397'
              : '#3A7D82';
          ctx.beginPath();
          ctx.roundRect(x + 1, y + 1, rw - 2, rh - 2, 7);
          ctx.fill();
          ctx.strokeStyle = 'rgba(26, 36, 36, 0.84)';
          ctx.lineWidth = 2.0;
          ctx.stroke();
          ctx.fillStyle = 'rgba(226, 250, 238, 0.28)';
          ctx.fillRect(x + 3, y + 3, rw - 6, 4);
        }
      }
      paintPaperTooth(ctx, s, 0.05, 835);
    },
    3
  );

  // Cream-ivory traveler haori coat texture with bold terracotta, sage & amber geometric diamond borders
  const travelerCoatTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#FBF5E4';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(238, 224, 194, 0.28)' : 'rgba(255, 253, 246, 0.42)';
        ctx.beginPath();
        ctx.arc(seeded(i, 511) * s, seeded(i, 512) * s, 3 + seeded(i, 513) * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      const hemY = s * 0.72;
      ctx.fillStyle = '#5F8B58';
      ctx.fillRect(0, hemY - 6, s, 5);
      ctx.fillStyle = '#D96F4B';
      ctx.fillRect(0, s - 14, s, 14);
      ctx.strokeStyle = '#2B2118';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, s - 14);
      ctx.lineTo(s, s - 14);
      ctx.stroke();

      const cols = 8;
      const step = s / cols;
      for (let i = 0; i < cols; i++) {
        const cx = (i + 0.5) * step;
        const cy = hemY + 28;
        ctx.fillStyle = i % 3 === 0 ? '#5F8C58' : i % 3 === 1 ? '#E0794F' : '#EDB546';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 20);
        ctx.lineTo(cx + 12, cy);
        ctx.lineTo(cx, cy + 20);
        ctx.lineTo(cx - 12, cy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#2A2118';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      paintPaperTooth(ctx, s, 0.04, 845);
    },
    1
  );

  // Dark slate-navy dotted neck kerchief fabric (matches traveler frog neck scarf!)
  const navyDotsTex = makeCanvasTex(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#272F3C';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(248, 240, 218, 0.78)';
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          const x = ((c + (r % 2) * 0.5) / 6) * s;
          const y = ((r + 0.5) / 6) * s;
          ctx.beginPath();
          ctx.arc(x, y, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    2
  );

  // Rich garden bed soil & herb rows
  const gardenSoilTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#4B3624';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#3A281A' : i % 2 === 0 ? '#624832' : '#73573E';
        ctx.beginPath();
        ctx.arc(seeded(i, 531) * s, seeded(i, 532) * s, 2 + seeded(i, 533) * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      paintPaperTooth(ctx, s, 0.06, 848);
    },
    2
  );

  // Warm leaded lattice window glow
  const latticeWindowTex = makeCanvasTex(
    256,
    (ctx, s) => {
      const grad = ctx.createRadialGradient(s * 0.5, s * 0.5, 8, s * 0.5, s * 0.5, s * 0.52);
      grad.addColorStop(0, '#FFF7D4');
      grad.addColorStop(0.55, '#F5C45E');
      grad.addColorStop(1, '#BA762E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);

      ctx.strokeStyle = '#362314';
      ctx.lineWidth = 11;
      for (let i = 1; i < 4; i++) {
        const p = (i / 4) * s;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(s, p);
        ctx.stroke();
      }
      ctx.lineWidth = 16;
      ctx.strokeRect(0, 0, s, s);
    },
    1
  );

  // Sunlit cream plaster + warm honey-oak half-timbering (matches whimsical fairytale cottages!)
  const halfTimberTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#F8EED8';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(182, 150, 108, 0.12)'
            : i % 2 === 0
            ? 'rgba(116, 152, 82, 0.09)'
            : 'rgba(255, 251, 240, 0.25)';
        ctx.beginPath();
        ctx.arc(seeded(i, 121) * s, seeded(i, 122) * s, 5 + seeded(i, 123) * 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#734C2B';
      ctx.lineWidth = 15;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      ctx.beginPath();
      ctx.moveTo(s * 0.5, 0);
      ctx.lineTo(s * 0.5, s);
      ctx.moveTo(0, s * 0.52);
      ctx.lineTo(s, s * 0.52);
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.5, s * 0.52);
      ctx.moveTo(s, 0);
      ctx.lineTo(s * 0.5, s * 0.52);
      ctx.stroke();
      paintPaperTooth(ctx, s, 0.06, 840);
    },
    1
  );

  // Clean, luminous storybook watercolor frog skin (matches bright tree-frog illustration sheet!)
  const frogSkinTex = makeCanvasTex(
    256,
    (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, '#E8F0D2');
      grad.addColorStop(0.55, '#F5F7E6');
      grad.addColorStop(1, '#F9F6EA');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 160; i++) {
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(128, 172, 86, 0.14)'
            : i % 2 === 0
            ? 'rgba(232, 198, 102, 0.12)'
            : 'rgba(255, 252, 242, 0.22)';
        ctx.beginPath();
        ctx.arc(seeded(i, 131) * s, seeded(i, 132) * s, 3 + seeded(i, 133) * 9, 0, Math.PI * 2);
        ctx.fill();
      }
      paintPaperTooth(ctx, s, 0.04, 850);
    },
    1
  );

  const mushroomSpots = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#B8624A';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#9D4F3A' : '#CC785D';
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(seeded(i, 101) * s, seeded(i, 102) * s, 10 + seeded(i, 103) * 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.94;
      ctx.fillStyle = '#F5EEDD';
      for (let i = 0; i < 24; i++) {
        const rx = 6 + seeded(i, 104) * 11;
        const ry = 5 + seeded(i, 105) * 9;
        ctx.beginPath();
        ctx.ellipse(seeded(i, 106) * s, seeded(i, 107) * s, rx, ry, seeded(i, 108) * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(54, 28, 20, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.06, 860);
    },
    1
  );

  const glowCapTex = makeCanvasTex(
    256,
    (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, '#44A8A2');
      grad.addColorStop(0.65, '#6FDAD2');
      grad.addColorStop(1, '#C4F5EF');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#F5FDF9';
      for (let i = 0; i < 34; i++) {
        ctx.globalAlpha = 0.48 + seeded(i, 111) * 0.42;
        ctx.beginPath();
        ctx.arc(seeded(i, 112) * s, seeded(i, 113) * s, 2 + seeded(i, 114) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      paintPaperTooth(ctx, s, 0.05, 870);
    },
    1
  );

  const contactShadowTex = makeCanvasTex(
    128,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      const grad = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s * 0.46);
      grad.addColorStop(0, 'rgba(18, 24, 13, 0.56)');
      grad.addColorStop(0.55, 'rgba(20, 26, 15, 0.28)');
      grad.addColorStop(1, 'rgba(20, 26, 15, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
    },
    1,
    true,
    true
  );

  return {
    mossGrass,
    mossBump,
    dirtPath,
    dirtBump,
    forestFloor,
    grottoMoss,
    woodFloor,
    woodBump,
    stonePath,
    stoneBump,
    waterRipple,
    waterBump,
    waterfallTex,
    stripedCloth,
    clothWeaveTex,
    rugWeaveTex,
    barkTex,
    barkBump,
    foliageTex,
    leafClusterTex,
    blossomClusterTex,
    willowFrondTex,
    fernFrondTex,
    warmGlowSpriteTex,
    skyDomeTex,
    lilyPadTex,
    roofShingleTex,
    tealShingleTex,
    roofBump,
    latticeWindowTex,
    halfTimberTex,
    travelerCoatTex,
    navyDotsTex,
    gardenSoilTex,
    frogSkinTex,
    mushroomSpots,
    glowCapTex,
    paperBump,
    contactShadowTex,
    dispose: () => {
      mossGrass.dispose();
      mossBump.dispose();
      dirtPath.dispose();
      dirtBump.dispose();
      forestFloor.dispose();
      grottoMoss.dispose();
      woodFloor.dispose();
      woodBump.dispose();
      stonePath.dispose();
      stoneBump.dispose();
      waterRipple.dispose();
      waterBump.dispose();
      waterfallTex.dispose();
      stripedCloth.dispose();
      clothWeaveTex.dispose();
      rugWeaveTex.dispose();
      barkTex.dispose();
      barkBump.dispose();
      foliageTex.dispose();
      leafClusterTex.dispose();
      blossomClusterTex.dispose();
      willowFrondTex.dispose();
      fernFrondTex.dispose();
      warmGlowSpriteTex.dispose();
      skyDomeTex.dispose();
      lilyPadTex.dispose();
      roofShingleTex.dispose();
      tealShingleTex.dispose();
      roofBump.dispose();
      latticeWindowTex.dispose();
      halfTimberTex.dispose();
      travelerCoatTex.dispose();
      navyDotsTex.dispose();
      gardenSoilTex.dispose();
      frogSkinTex.dispose();
      mushroomSpots.dispose();
      glowCapTex.dispose();
      paperBump.dispose();
      contactShadowTex.dispose();
    },
  };
}
