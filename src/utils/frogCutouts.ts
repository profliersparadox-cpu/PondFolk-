import { IMAGE_ASSETS } from '../data/imageAssets';

export interface SpriteCropBox {
  src: string;
  /** Normalized 0..1 bounding box inside the sprite sheet */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Optional target height in px for crisp retina sizing */
  targetH?: number;
}

export type PipOutfitId = 'waistcoat' | 'raincoat' | 'botanist' | 'cloak' | 'cottage';

export interface PipOutfitDef {
  id: PipOutfitId;
  name: string;
  note: string;
  cutoutKey: string;
}

export const PIP_OUTFITS: PipOutfitDef[] = [
  {
    id: 'waistcoat',
    name: 'Traveler Waistcoat',
    note: 'Cream waistcoat, daisy, and leaf satchel',
    cutoutKey: 'player',
  },
  {
    id: 'raincoat',
    name: 'Pond Raincoat',
    note: 'Ochre oiled coat and paper boat hat',
    cutoutKey: 'outfit_raincoat',
  },
  {
    id: 'botanist',
    name: 'Botanist Cardigan',
    note: 'Moss wool knit, plaid scarf, and fern sprig',
    cutoutKey: 'outfit_botanist',
  },
  {
    id: 'cloak',
    name: 'Twilight Cloak',
    note: 'Slate-teal traveling cloak and straw hat',
    cutoutKey: 'outfit_cloak',
  },
  {
    id: 'cottage',
    name: 'Baker Apron',
    note: 'Flour-dusted linen apron and rolled trousers',
    cutoutKey: 'outfit_cottage',
  },
];

const FROG_CROP_MAP: Record<string, SpriteCropBox> = {
  player: { src: IMAGE_ASSETS.spritesMainQuartet, x0: 0.03, y0: 0.18, x1: 0.26, y1: 0.87 },
  yoda: { src: IMAGE_ASSETS.spritesMainQuartet, x0: 0.28, y0: 0.17, x1: 0.505, y1: 0.87 },
  shibibble: { src: IMAGE_ASSETS.spritesMainQuartet, x0: 0.505, y0: 0.21, x1: 0.75, y1: 0.87 },
  ishnoodle: { src: IMAGE_ASSETS.spritesMainQuartet, x0: 0.75, y0: 0.18, x1: 0.985, y1: 0.87 },

  atharbo: { src: IMAGE_ASSETS.spritesMerchantsQuartet, x0: 0.02, y0: 0.13, x1: 0.27, y1: 0.885 },
  jasbean: { src: IMAGE_ASSETS.spritesMerchantsQuartet, x0: 0.265, y0: 0.15, x1: 0.515, y1: 0.885 },
  shububble: { src: IMAGE_ASSETS.spritesMerchantsQuartet, x0: 0.51, y0: 0.18, x1: 0.75, y1: 0.885 },
  bramble: { src: IMAGE_ASSETS.spritesMerchantsQuartet, x0: 0.74, y0: 0.14, x1: 0.985, y1: 0.885 },

  clover: { src: IMAGE_ASSETS.spritesVillagersQuartet, x0: 0.04, y0: 0.17, x1: 0.29, y1: 0.9 },
  pipkin: { src: IMAGE_ASSETS.spritesVillagersQuartet, x0: 0.29, y0: 0.17, x1: 0.52, y1: 0.9 },
  barnaby: { src: IMAGE_ASSETS.spritesVillagersQuartet, x0: 0.52, y0: 0.18, x1: 0.765, y1: 0.9 },
  fern: { src: IMAGE_ASSETS.spritesVillagersQuartet, x0: 0.765, y0: 0.175, x1: 0.985, y1: 0.9 },

  outfit_raincoat: { src: IMAGE_ASSETS.pipOutfitsSheet, x0: 0.03, y0: 0.14, x1: 0.27, y1: 0.86 },
  outfit_botanist: { src: IMAGE_ASSETS.pipOutfitsSheet, x0: 0.28, y0: 0.16, x1: 0.51, y1: 0.86 },
  outfit_cloak: { src: IMAGE_ASSETS.pipOutfitsSheet, x0: 0.515, y0: 0.13, x1: 0.75, y1: 0.86 },
  outfit_cottage: { src: IMAGE_ASSETS.pipOutfitsSheet, x0: 0.76, y0: 0.16, x1: 0.985, y1: 0.86 },
};

const ITEM_CROP_MAP: Record<string, SpriteCropBox> = {
  item_cottage_key: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.04, y0: 0.05, x1: 0.28, y1: 0.5, targetH: 200 },
  item_suitcase_tag: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.29, y0: 0.05, x1: 0.5, y1: 0.5, targetH: 200 },
  item_greenhouse_scraps: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.51, y0: 0.05, x1: 0.72, y1: 0.5, targetH: 200 },
  item_postal_slip: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.73, y0: 0.05, x1: 0.97, y1: 0.5, targetH: 200 },
  item_clover_press: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.04, y0: 0.53, x1: 0.25, y1: 0.96, targetH: 200 },
  item_sun_buttercup: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.28, y0: 0.53, x1: 0.47, y1: 0.96, targetH: 200 },
  item_cricket_badge: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.51, y0: 0.53, x1: 0.73, y1: 0.96, targetH: 200 },
  item_brass_compass: { src: IMAGE_ASSETS.collectablesSheetA, x0: 0.75, y0: 0.51, x1: 0.98, y1: 0.96, targetH: 200 },

  item_pressed_sunset_petal: { src: IMAGE_ASSETS.collectablesSheetB, x0: 0.05, y0: 0.05, x1: 0.3, y1: 0.5, targetH: 200 },
  item_grove_blossom: { src: IMAGE_ASSETS.collectablesSheetB, x0: 0.36, y0: 0.05, x1: 0.64, y1: 0.5, targetH: 200 },
  item_sticker_sheet: { src: IMAGE_ASSETS.collectablesSheetB, x0: 0.7, y0: 0.05, x1: 0.95, y1: 0.5, targetH: 200 },
  item_paint_set: { src: IMAGE_ASSETS.collectablesSheetB, x0: 0.03, y0: 0.54, x1: 0.33, y1: 0.96, targetH: 200 },
  item_shububble_tea: { src: IMAGE_ASSETS.collectablesSheetB, x0: 0.38, y0: 0.54, x1: 0.62, y1: 0.96, targetH: 200 },
  item_party_garland: { src: IMAGE_ASSETS.collectablesSheetB, x0: 0.66, y0: 0.54, x1: 0.97, y1: 0.96, targetH: 200 },
};

const PICKUP_CROP_MAP: Record<string, SpriteCropBox> = {
  pickup_boat: { src: IMAGE_ASSETS.worldPickupsSheet, x0: 0.02, y0: 0.3, x1: 0.28, y1: 0.7, targetH: 180 },
  pickup_key: { src: IMAGE_ASSETS.worldPickupsSheet, x0: 0.29, y0: 0.25, x1: 0.49, y1: 0.75, targetH: 180 },
  pickup_letter: { src: IMAGE_ASSETS.worldPickupsSheet, x0: 0.49, y0: 0.28, x1: 0.72, y1: 0.72, targetH: 180 },
  pickup_suitcase: { src: IMAGE_ASSETS.worldPickupsSheet, x0: 0.72, y0: 0.28, x1: 0.98, y1: 0.72, targetH: 200 },
};

const ALL_CROPS: Record<string, SpriteCropBox> = {
  ...FROG_CROP_MAP,
  ...ITEM_CROP_MAP,
  ...PICKUP_CROP_MAP,
};

const cutoutCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

function isBgPixel(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (r > 236 && g > 236 && b > 236) return true;
  if (min > 224 && max - min < 16) return true;
  return false;
}

function loadCutoutByKey(key: string): Promise<string> {
  const cached = cutoutCache.get(key);
  if (cached) return Promise.resolve(cached);

  const pending = inflightCache.get(key);
  if (pending) return pending;

  const box = ALL_CROPS[key] || FROG_CROP_MAP.player;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const sx = Math.floor(box.x0 * img.naturalWidth);
      const sy = Math.floor(box.y0 * img.naturalHeight);
      const sw = Math.max(1, Math.floor((box.x1 - box.x0) * img.naturalWidth));
      const sh = Math.max(1, Math.floor((box.y1 - box.y0) * img.naturalHeight));

      const targetH = box.targetH || 280;
      const targetW = Math.max(1, Math.round((sw / sh) * targetH));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(box.src);
        return;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      const imgData = ctx.getImageData(0, 0, targetW, targetH);
      const d = imgData.data;
      const total = targetW * targetH;
      const visited = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;

      const tryPush = (idx: number) => {
        if (visited[idx]) return;
        const p = idx * 4;
        if (isBgPixel(d[p], d[p + 1], d[p + 2])) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = 0; x < targetW; x++) {
        tryPush(x);
        tryPush((targetH - 1) * targetW + x);
      }
      for (let y = 0; y < targetH; y++) {
        tryPush(y * targetW);
        tryPush(y * targetW + targetW - 1);
      }

      while (head < tail) {
        const cur = queue[head++];
        d[cur * 4 + 3] = 0;

        const cx = cur % targetW;
        const cy = (cur - cx) / targetW;
        if (cx > 0) tryPush(cur - 1);
        if (cx < targetW - 1) tryPush(cur + 1);
        if (cy > 0) tryPush(cur - targetW);
        if (cy < targetH - 1) tryPush(cur + targetW);
      }

      // 1px halo feathering around cleared pixels so ink edges sit cleanly on grass, water, & parchment
      for (let y = 1; y < targetH - 1; y++) {
        for (let x = 1; x < targetW - 1; x++) {
          const idx = y * targetW + x;
          if (visited[idx]) continue;
          const nearBg =
            visited[idx - 1] ||
            visited[idx + 1] ||
            visited[idx - targetW] ||
            visited[idx + targetW];
          if (!nearBg) continue;
          const p = idx * 4;
          const max = Math.max(d[p], d[p + 1], d[p + 2]);
          const min = Math.min(d[p], d[p + 1], d[p + 2]);
          if (min > 196 && max - min < 26) {
            d[p + 3] = Math.round(d[p + 3] * 0.25);
          }
        }
      }

      let minX = targetW;
      let maxX = 0;
      let minY = targetH;
      let maxY = 0;
      for (let y = 0; y < targetH; y++) {
        for (let x = 0; x < targetW; x++) {
          if (d[(y * targetW + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);

      let outUrl = '';
      if (maxX > minX && maxY > minY) {
        const pad = 4;
        const tx = Math.max(0, minX - pad);
        const ty = Math.max(0, minY - pad);
        const tw = Math.min(targetW - tx, maxX - minX + pad * 2);
        const th = Math.min(targetH - ty, maxY - minY + pad * 2);
        const trimmed = document.createElement('canvas');
        trimmed.width = tw;
        trimmed.height = th;
        trimmed.getContext('2d')?.drawImage(canvas, tx, ty, tw, th, 0, 0, tw, th);
        outUrl = trimmed.toDataURL('image/png');
      } else {
        outUrl = canvas.toDataURL('image/png');
      }

      cutoutCache.set(key, outUrl);
      inflightCache.delete(key);
      resolve(outUrl);
    };
    img.onerror = () => {
      inflightCache.delete(key);
      resolve(box.src);
    };
    img.src = box.src;
  });

  inflightCache.set(key, promise);
  return promise;
}

export function loadFrogCutoutUrl(variant: string): Promise<string> {
  return loadCutoutByKey(variant.replace(/^npc_/, ''));
}

export function getCachedFrogCutoutUrl(variant: string): string | null {
  return cutoutCache.get(variant.replace(/^npc_/, '')) || null;
}

export function getOutfitCutoutKey(outfitId: PipOutfitId): string {
  return PIP_OUTFITS.find((o) => o.id === outfitId)?.cutoutKey || 'player';
}

export function loadPipOutfitUrl(outfitId: PipOutfitId): Promise<string> {
  return loadCutoutByKey(getOutfitCutoutKey(outfitId));
}

export function getCachedPipOutfitUrl(outfitId: PipOutfitId): string | null {
  return cutoutCache.get(getOutfitCutoutKey(outfitId)) || null;
}

export function loadItemCutoutUrl(itemId: string): Promise<string> {
  return loadCutoutByKey(itemId);
}

export function getCachedItemCutoutUrl(itemId: string): string | null {
  return cutoutCache.get(itemId) || null;
}

export function loadPickupCutoutUrl(pickupKey: string): Promise<string> {
  return loadCutoutByKey(pickupKey);
}

export function getCachedPickupCutoutUrl(pickupKey: string): string | null {
  return cutoutCache.get(pickupKey) || null;
}

export const ALL_FROG_VARIANTS = Object.keys(FROG_CROP_MAP);
export const ALL_ITEM_CUTOUT_IDS = Object.keys(ITEM_CROP_MAP);
export const ALL_PICKUP_KEYS = Object.keys(PICKUP_CROP_MAP);
