import { IMAGE_ASSETS } from '../data/imageAssets';

export type SpriteCharacterKey =
  | 'player'
  | 'yoda'
  | 'shibibble'
  | 'ishnoodle'
  | 'atharbo'
  | 'jasbean'
  | 'shububble'
  | 'bramble'
  | 'clover'
  | 'pipkin'
  | 'barnaby'
  | 'fern';

export interface CutoutSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  aspect: number;
  feetAnchorY: number; // fraction 0..1 where feet sit (near 0.97)
}

interface SheetSliceDef {
  sheet: string;
  xStartFrac: number;
  xEndFrac: number;
  yEndFrac?: number;
  scaleHint: number; // relative height multiplier for charming silhouette variety
}

const SHEET_SLICES: Record<SpriteCharacterKey, SheetSliceDef> = {
  player: { sheet: IMAGE_ASSETS.spritesMainQuartet, xStartFrac: 0.01, xEndFrac: 0.262, yEndFrac: 0.85, scaleHint: 0.98 },
  yoda: { sheet: IMAGE_ASSETS.spritesMainQuartet, xStartFrac: 0.262, xEndFrac: 0.515, yEndFrac: 0.85, scaleHint: 1.0 },
  shibibble: { sheet: IMAGE_ASSETS.spritesMainQuartet, xStartFrac: 0.515, xEndFrac: 0.742, yEndFrac: 0.85, scaleHint: 1.02 },
  ishnoodle: { sheet: IMAGE_ASSETS.spritesMainQuartet, xStartFrac: 0.742, xEndFrac: 0.995, yEndFrac: 0.85, scaleHint: 1.03 },

  atharbo: { sheet: IMAGE_ASSETS.spritesMerchantsQuartet, xStartFrac: 0.015, xEndFrac: 0.258, yEndFrac: 0.86, scaleHint: 1.04 },
  jasbean: { sheet: IMAGE_ASSETS.spritesMerchantsQuartet, xStartFrac: 0.258, xEndFrac: 0.502, yEndFrac: 0.86, scaleHint: 1.02 },
  shububble: { sheet: IMAGE_ASSETS.spritesMerchantsQuartet, xStartFrac: 0.502, xEndFrac: 0.735, yEndFrac: 0.86, scaleHint: 0.98 },
  bramble: { sheet: IMAGE_ASSETS.spritesMerchantsQuartet, xStartFrac: 0.735, xEndFrac: 0.988, yEndFrac: 0.86, scaleHint: 1.04 },

  clover: { sheet: IMAGE_ASSETS.spritesVillagersQuartet, xStartFrac: 0.04, xEndFrac: 0.285, scaleHint: 1.0 },
  pipkin: { sheet: IMAGE_ASSETS.spritesVillagersQuartet, xStartFrac: 0.285, xEndFrac: 0.498, scaleHint: 1.0 },
  barnaby: { sheet: IMAGE_ASSETS.spritesVillagersQuartet, xStartFrac: 0.498, xEndFrac: 0.748, scaleHint: 1.04 },
  fern: { sheet: IMAGE_ASSETS.spritesVillagersQuartet, xStartFrac: 0.748, xEndFrac: 0.988, scaleHint: 1.0 },
};

export function getCharacterScaleHint(key: SpriteCharacterKey): number {
  return SHEET_SLICES[key]?.scaleHint ?? 1.0;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Flood-fills pure white outer paper background starting from all four edges of the slice.
 * Dark closed sepia ink outlines keep cream clothes, white eyeballs, paper boats, and scones 100% opaque!
 */
function extractCutout(
  source: HTMLImageElement,
  xStartFrac: number,
  xEndFrac: number,
  yEndFrac = 1.0
): CutoutSprite | null {
  const sx = Math.floor(source.naturalWidth * xStartFrac);
  const sw = Math.max(16, Math.floor(source.naturalWidth * (xEndFrac - xStartFrac)));
  const sy = 0;
  const sh = Math.max(16, Math.floor(source.naturalHeight * yEndFrac));

  const work = document.createElement('canvas');
  work.width = sw;
  work.height = sh;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  if (!wctx) return null;

  wctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  const imgData = wctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;

  const visited = new Uint8Array(sw * sh);
  const isBg = (idx4: number): boolean => {
    const r = d[idx4];
    const g = d[idx4 + 1];
    const b = d[idx4 + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    // White / near-white paper tone with very low saturation
    return maxC > 224 && minC > 205 && maxC - minC < 34;
  };

  const stack = new Int32Array(sw * sh);
  let sp = 0;
  const push = (x: number, y: number) => {
    const p = y * sw + x;
    if (visited[p]) return;
    if (!isBg(p * 4)) return;
    visited[p] = 1;
    stack[sp++] = p;
  };

  for (let x = 0; x < sw; x++) {
    push(x, 0);
    push(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    push(0, y);
    push(sw - 1, y);
  }

  while (sp > 0) {
    const p = stack[--sp];
    const x = p % sw;
    const y = (p - x) / sw;
    if (x > 0) push(x - 1, y);
    if (x + 1 < sw) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y + 1 < sh) push(x, y + 1);
  }

  // Also gently clear enclosed pure-white gaps inside looped arms/legs/handles when large and neutral
  // (using safe high threshold so cream shirts & warm eye whites stay preserved)
  for (let i = 0; i < sw * sh; i++) {
    if (visited[i]) {
      d[i * 4 + 3] = 0;
    } else {
      const idx4 = i * 4;
      const r = d[idx4];
      const g = d[idx4 + 1];
      const b = d[idx4 + 2];
      // Anti-alias feather 1px boundary touching transparent background
      const x = i % sw;
      const y = (i - x) / sw;
      let touchesBg = false;
      if (x > 0 && visited[i - 1]) touchesBg = true;
      else if (x + 1 < sw && visited[i + 1]) touchesBg = true;
      else if (y > 0 && visited[i - sw]) touchesBg = true;
      else if (y + 1 < sh && visited[i + sw]) touchesBg = true;

      if (touchesBg && r > 185 && g > 180 && b > 170) {
        const lum = (r + g + b) / 3;
        d[idx4 + 3] = Math.max(0, Math.min(255, Math.round((252 - lum) * 3.8)));
      }
    }
  }

  wctx.putImageData(imgData, 0, 0);

  // Trim transparent bounding box cleanly
  let minX = sw;
  let maxX = 0;
  let minY = sh;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (minX >= maxX || minY >= maxY) return null;

  const pad = 6;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(sw - cx, maxX - minX + pad * 2);
  const ch = Math.min(sh - cy, maxY - minY + pad * 2);

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const octx = out.getContext('2d');
  if (!octx) return null;
  octx.drawImage(work, cx, cy, cw, ch, 0, 0, cw, ch);

  return {
    canvas: out,
    width: cw,
    height: ch,
    aspect: cw / ch,
    feetAnchorY: 0.96,
  };
}

let cachedPromise: Promise<Record<SpriteCharacterKey, CutoutSprite>> | null = null;

export function loadAllCharacterSprites(): Promise<Record<SpriteCharacterKey, CutoutSprite>> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const uniqueSheets = Array.from(new Set(Object.values(SHEET_SLICES).map((s) => s.sheet)));
    const loaded = new Map<string, HTMLImageElement>();
    await Promise.all(
      uniqueSheets.map(async (src) => {
        try {
          loaded.set(src, await loadImg(src));
        } catch {
          // Graceful fallback handled below
        }
      })
    );

    const out = {} as Record<SpriteCharacterKey, CutoutSprite>;
    (Object.keys(SHEET_SLICES) as SpriteCharacterKey[]).forEach((key) => {
      const def = SHEET_SLICES[key];
      const sheet = loaded.get(def.sheet);
      if (sheet) {
        const sprite = extractCutout(sheet, def.xStartFrac, def.xEndFrac, def.yEndFrac ?? 1.0);
        if (sprite) out[key] = sprite;
      }
    });
    return out;
  })();

  return cachedPromise;
}

/**
 * Generates a subtle cold-press watercolour paper grain tile for tactile storybook cohesion.
 */
export function createPaperGrainCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const img = ctx.createImageData(192, 192);
  const d = img.data;
  for (let i = 0; i < 192 * 192; i++) {
    const n = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const v = 236 + Math.floor(Math.abs(n) * 18);
    d[i * 4] = v;
    d[i * 4 + 1] = v - 4;
    d[i * 4 + 2] = v - 14;
    d[i * 4 + 3] = 20;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
