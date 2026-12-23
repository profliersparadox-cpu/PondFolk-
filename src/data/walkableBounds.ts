import { ZoneId } from './storyData';

export type Pt = readonly [number, number];

export interface EllipseObstacle {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface RectObstacle {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface ZoneWalkableMap {
  /** Union of walkable normalized (0..1) polygons matching actual painted floors/paths */
  polys: Pt[][];
  /** Solid interior ellipses (ponds, round rugs/tables) excluded from walking */
  ellipses?: EllipseObstacle[];
  /** Solid interior rects (tables, beds, hearths, desks) excluded from walking */
  rects?: RectObstacle[];
  /** Default safe spawn point on valid ground */
  safeSpawn: Pt;
}

/**
 * Pixel-calibrated walkable terrain traced directly from each hand-painted
 * Beatrix Potter background so frogs NEVER stand on roofs, walls, beds,
 * tables, cliffs, sky, or deep pond water.
 */
export const ZONE_WALKABLE_MAPS: Record<ZoneId, ZoneWalkableMap> = {
  village: {
    safeSpawn: [0.24, 0.87],
    polys: [
      // Lower-left dirt entrance path wrapping past yellow-door cottage
      [
        [0.16, 0.94],
        [0.24, 0.94],
        [0.37, 0.86],
        [0.44, 0.56],
        [0.38, 0.50],
        [0.25, 0.56],
        [0.22, 0.72],
        [0.16, 0.84],
      ],
      // Central cobblestone courtyard + dirt loop north of pond + path up to Greenhouse & Post Office
      [
        [0.32, 0.56],
        [0.34, 0.43],
        [0.43, 0.39],
        [0.64, 0.38],
        [0.74, 0.31],
        [0.84, 0.28],
        [0.80, 0.38],
        [0.70, 0.48],
        [0.66, 0.58],
        [0.54, 0.54],
        [0.40, 0.55],
      ],
      // East path between pond, bridge & Trading Post counter
      [
        [0.62, 0.48],
        [0.72, 0.46],
        [0.83, 0.56],
        [0.85, 0.70],
        [0.76, 0.86],
        [0.66, 0.92],
        [0.60, 0.86],
        [0.65, 0.72],
        [0.66, 0.58],
      ],
      // Lower path wrapping smoothly beneath the pond shoreline
      [
        [0.24, 0.95],
        [0.74, 0.95],
        [0.76, 0.85],
        [0.62, 0.86],
        [0.40, 0.86],
        [0.26, 0.84],
      ],
      // Arched wooden bridge crossing the east edge of the pond
      [
        [0.54, 0.52],
        [0.60, 0.51],
        [0.68, 0.64],
        [0.62, 0.70],
        [0.55, 0.60],
      ],
    ],
    ellipses: [
      // Central turquoise pond (only crossed via wooden bridge polygon excluded below)
      { cx: 0.51, cy: 0.71, rx: 0.145, ry: 0.14 },
    ],
  },

  player_cottage: {
    safeSpawn: [0.35, 0.84],
    polys: [
      // Timber plank floor + braided rug (stops cleanly in front of window, bed, shelves, hearth)
      [
        [0.19, 0.94],
        [0.76, 0.94],
        [0.77, 0.78],
        [0.69, 0.64],
        [0.66, 0.57],
        [0.37, 0.57],
        [0.30, 0.68],
        [0.18, 0.82],
      ],
    ],
    rects: [
      // Center oak tea table footprint (walk around front, sides, or back by window!)
      { x0: 0.41, y0: 0.67, x1: 0.61, y1: 0.79 },
    ],
  },

  yoda_cottage: {
    safeSpawn: [0.32, 0.82],
    polys: [
      // Plank floor behind & left of craft table
      [
        [0.24, 0.93],
        [0.39, 0.93],
        [0.40, 0.61],
        [0.74, 0.59],
        [0.78, 0.93],
        [0.86, 0.92],
        [0.83, 0.61],
        [0.73, 0.53],
        [0.34, 0.53],
        [0.26, 0.68],
      ],
    ],
    rects: [
      // Main wooden craft table obstacle
      { x0: 0.37, y0: 0.60, x1: 0.72, y1: 0.99 },
    ],
  },

  hollow_tree: {
    safeSpawn: [0.33, 0.87],
    polys: [
      // Round oak floor + floral carpet wrapping cleanly around the archive table
      [
        [0.17, 0.94],
        [0.72, 0.94],
        [0.74, 0.74],
        [0.69, 0.62],
        [0.32, 0.63],
        [0.19, 0.78],
      ],
    ],
    ellipses: [
      // Center round chronicle table
      { cx: 0.52, cy: 0.76, rx: 0.115, ry: 0.08 },
    ],
  },

  wildflower_commons: {
    safeSpawn: [0.24, 0.42],
    polys: [
      // Dirt stepping-stone path + sunny meadow + entire cricket oval
      [
        [0.09, 0.30],
        [0.26, 0.31],
        [0.48, 0.39],
        [0.87, 0.34],
        [0.92, 0.55],
        [0.86, 0.82],
        [0.52, 0.88],
        [0.38, 0.84],
        [0.36, 0.65],
        [0.19, 0.60],
        [0.16, 0.42],
        [0.07, 0.36],
      ],
    ],
    ellipses: [
      // Bottom-left willow duck pond
      { cx: 0.25, cy: 0.79, rx: 0.135, ry: 0.11 },
    ],
  },

  great_lookout: {
    safeSpawn: [0.38, 0.86],
    polys: [
      // Stone terrace floor ONLY — strictly in front of the balustrade cliff wall!
      [
        [0.20, 0.95],
        [0.80, 0.95],
        [0.78, 0.75],
        [0.22, 0.75],
      ],
    ],
    rects: [
      // Curved wooden bench footprint
      { x0: 0.40, y0: 0.71, x1: 0.60, y1: 0.79 },
    ],
  },

  hidden_grove: {
    safeSpawn: [0.56, 0.84],
    polys: [
      // Mossy foreground clearing + stepping-stone path right up to Hollow Tree door
      [
        [0.42, 0.90],
        [0.64, 0.90],
        [0.79, 0.74],
        [0.80, 0.59],
        [0.70, 0.55],
        [0.58, 0.58],
        [0.56, 0.73],
        [0.42, 0.80],
      ],
    ],
    ellipses: [
      // Luminous grove pond
      { cx: 0.41, cy: 0.62, rx: 0.18, ry: 0.15 },
    ],
  },

  birthday_clearing: {
    safeSpawn: [0.35, 0.82],
    polys: [
      // Mossy banquet glade & patterned picnic rugs between giant tree trunks
      [
        [0.22, 0.93],
        [0.76, 0.93],
        [0.76, 0.68],
        [0.24, 0.68],
      ],
    ],
    rects: [
      // Center birthday cake banquet table
      { x0: 0.41, y0: 0.64, x1: 0.59, y1: 0.75 },
    ],
  },
};

/** Exact normalized coordinates aligning interactive pins to painted landmarks */
export const HOTSPOT_COORDS: Record<string, Pt> = {
  // Village portals & landmarks matching bg_village_day
  door_player_cottage: [0.19, 0.83],
  door_yoda_cottage: [0.18, 0.51],
  path_commons: [0.85, 0.69],
  path_lookout: [0.76, 0.25],
  path_grove: [0.72, 0.92],
  path_birthday: [0.82, 0.34],
  v_mailbox: [0.70, 0.30],
  prop_scraps: [0.37, 0.41],
  v_noticeboard: [0.44, 0.43],
  v_trading_stall: [0.81, 0.58],
  v_pier: [0.60, 0.60],

  // Player cottage interior
  exit_player_cottage: [0.51, 0.58],
  pc_welcome_table: [0.57, 0.68],
  pc_hearth: [0.19, 0.69],
  pc_lantern: [0.79, 0.28],
  pc_window: [0.51, 0.43],
  pc_bed: [0.82, 0.64],
  pc_suitcase: [0.87, 0.85],
  pc_shelf: [0.09, 0.56],

  // Yoda's cottage interior
  exit_yoda_cottage: [0.51, 0.54],
  yc_craft_table: [0.56, 0.73],
  yc_hearth: [0.18, 0.62],
  yc_easel: [0.73, 0.74],
  yc_window: [0.51, 0.36],

  // Hollow Tree archive interior
  exit_hollow_tree: [0.68, 0.62],
  ht_book: [0.52, 0.72],
  ht_chandelier: [0.51, 0.24],
  ht_chair: [0.84, 0.78],
  ht_shelves: [0.24, 0.54],

  // Wildflower Commons
  back_village_wc: [0.11, 0.34],
  wc_cricket: [0.68, 0.55],
  wc_curio_1: [0.28, 0.44],
  wc_curio_2: [0.46, 0.76],
  wc_curio_3: [0.39, 0.36],

  // Great Lookout
  back_village_lookout: [0.50, 0.93],
  gl_bench: [0.50, 0.73],

  // Hidden Grove
  back_village_grove: [0.50, 0.88],
  door_hollow_tree: [0.77, 0.58],
  hg_flower_clue: [0.56, 0.72],

  // Birthday Clearing
  exit_birthday_clearing: [0.50, 0.92],
  bc_cake: [0.50, 0.63],
};

/** Real walkable-path Dewdrop / Firefly collectables for tactile foraging loop */
export const ZONE_DEWDROPS: Record<ZoneId, { id: string; nx: number; ny: number }[]> = {
  village: [
    { id: 'dd_v1', nx: 0.29, ny: 0.74 },
    { id: 'dd_v2', nx: 0.36, ny: 0.55 },
    { id: 'dd_v3', nx: 0.51, ny: 0.45 },
    { id: 'dd_v4', nx: 0.61, ny: 0.59 },
    { id: 'dd_v5', nx: 0.74, ny: 0.70 },
    { id: 'dd_v6', nx: 0.46, ny: 0.90 },
    { id: 'dd_v7', nx: 0.30, ny: 0.62 },
  ],
  wildflower_commons: [
    { id: 'dd_w1', nx: 0.23, ny: 0.41 },
    { id: 'dd_w2', nx: 0.45, ny: 0.52 },
    { id: 'dd_w3', nx: 0.62, ny: 0.48 },
    { id: 'dd_w4', nx: 0.79, ny: 0.62 },
    { id: 'dd_w5', nx: 0.56, ny: 0.79 },
  ],
  great_lookout: [
    { id: 'dd_g1', nx: 0.30, ny: 0.83 },
    { id: 'dd_g2', nx: 0.50, ny: 0.86 },
    { id: 'dd_g3', nx: 0.70, ny: 0.83 },
  ],
  hidden_grove: [
    { id: 'dd_h1', nx: 0.51, ny: 0.82 },
    { id: 'dd_h2', nx: 0.65, ny: 0.71 },
    { id: 'dd_h3', nx: 0.71, ny: 0.63 },
  ],
  player_cottage: [
    { id: 'dd_pc1', nx: 0.34, ny: 0.76 },
    { id: 'dd_pc2', nx: 0.65, ny: 0.85 },
  ],
  yoda_cottage: [
    { id: 'dd_yc1', nx: 0.32, ny: 0.78 },
    { id: 'dd_yc2', nx: 0.80, ny: 0.79 },
  ],
  hollow_tree: [
    { id: 'dd_ht1', nx: 0.35, ny: 0.82 },
    { id: 'dd_ht2', nx: 0.65, ny: 0.86 },
  ],
  birthday_clearing: [
    { id: 'dd_b1', nx: 0.32, ny: 0.80 },
    { id: 'dd_b2', nx: 0.68, ny: 0.80 },
  ],
};

/** Safe walkable paper boat placements directly along shorelines/paths */
export const BOAT_COORDS: Record<string, Pt> = {
  boat_01: [0.39, 0.88],
  boat_02: [0.54, 0.50],
  boat_03: [0.38, 0.46],
  boat_04: [0.57, 0.87],
  boat_05: [0.43, 0.64],
  boat_06: [0.64, 0.81],
  boat_07: [0.58, 0.76],
  boat_08: [0.76, 0.64],
  boat_09: [0.49, 0.86],
};

/** Ground-calibrated NPC homes inside real walkable space */
export const NPC_SAFE_HOMES: Record<string, Pt> = {
  npc_yoda: [0.31, 0.80],
  npc_shibibble: [0.53, 0.45],
  npc_ishnoodle: [0.66, 0.52],
  npc_atharbo: [0.76, 0.62],
  npc_jasbean: [0.36, 0.52],
  npc_shububble: [0.62, 0.88],
  npc_bramble: [0.73, 0.42],
  npc_clover: [0.40, 0.48],
  npc_pipkin: [0.68, 0.36],
  npc_barnaby: [0.61, 0.61],
  npc_fern: [0.64, 0.74],
};

function pointInPoly(px: number, py: number, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function closestPointOnSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): Pt {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-9) return [ax, ay];
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return [ax + dx * t, ay + dy * t];
}

function isInsideBridge(zoneId: ZoneId, nx: number, ny: number): boolean {
  if (zoneId !== 'village') return false;
  const bridge = ZONE_WALKABLE_MAPS.village.polys[4];
  return pointInPoly(nx, ny, bridge);
}

export function isPointWalkable(zoneId: ZoneId, nx: number, ny: number): boolean {
  const map = ZONE_WALKABLE_MAPS[zoneId];
  if (!map) return true;
  if (!map.polys.some((poly) => pointInPoly(nx, ny, poly))) return false;

  // Exclude interior rects (tables, etc.)
  if (map.rects?.some((r) => nx >= r.x0 && nx <= r.x1 && ny >= r.y0 && ny <= r.y1)) {
    return false;
  }

  // Exclude ponds unless standing right on the wooden bridge deck!
  if (map.ellipses && !isInsideBridge(zoneId, nx, ny)) {
    for (const e of map.ellipses) {
      const dx = (nx - e.cx) / e.rx;
      const dy = (ny - e.cy) / e.ry;
      if (dx * dx + dy * dy < 1) return false;
    }
  }
  return true;
}

export function clampToWalkable(zoneId: ZoneId, nx: number, ny: number): Pt {
  const cx = Math.max(0.06, Math.min(0.94, nx));
  const cy = Math.max(0.18, Math.min(0.95, ny));
  if (isPointWalkable(zoneId, cx, cy)) return [cx, cy];

  const map = ZONE_WALKABLE_MAPS[zoneId];
  if (!map) return [cx, cy];

  // First try closest point along polygon boundary edges (nudged slightly inward)
  let bestPt: Pt = map.safeSpawn;
  let bestDist = Infinity;

  for (const poly of map.polys) {
    let polyCx = 0;
    let polyCy = 0;
    for (const p of poly) {
      polyCx += p[0];
      polyCy += p[1];
    }
    polyCx /= poly.length;
    polyCy /= poly.length;

    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const hit = closestPointOnSeg(cx, cy, a[0], a[1], b[0], b[1]);
      // Nudge slightly toward polygon interior so point stays strictly walkable
      const inX = hit[0] + (polyCx - hit[0]) * 0.04;
      const inY = hit[1] + (polyCy - hit[1]) * 0.04;
      if (!isPointWalkable(zoneId, inX, inY)) continue;
      const d = Math.hypot(inX - cx, inY - cy);
      if (d < bestDist) {
        bestDist = d;
        bestPt = [inX, inY];
      }
    }
  }

  // If point landed inside an obstacle (pond/table), push outward radially
  if (bestDist === Infinity || map.rects?.some((r) => cx >= r.x0 && cx <= r.x1 && cy >= r.y0 && cy <= r.y1) || map.ellipses?.some((e) => Math.hypot((cx - e.cx) / e.rx, (cy - e.cy) / e.ry) < 1)) {
    for (let r = 0.02; r <= 0.25; r += 0.02) {
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const tx = cx + Math.cos(ang) * r;
        const ty = cy + Math.sin(ang) * r;
        if (isPointWalkable(zoneId, tx, ty)) {
          const d = Math.hypot(tx - cx, ty - cy);
          if (d < bestDist) {
            bestDist = d;
            bestPt = [tx, ty];
          }
        }
      }
      if (bestDist < Infinity) break;
    }
  }

  return bestPt;
}

/** Smooth wall-sliding movement step so frogs glide gracefully along house walls and shores */
export function resolveWalkStep(
  zoneId: ZoneId,
  curNx: number,
  curNy: number,
  nextNx: number,
  nextNy: number
): Pt {
  if (isPointWalkable(zoneId, nextNx, nextNy)) return [nextNx, nextNy];
  if (isPointWalkable(zoneId, nextNx, curNy)) return [nextNx, curNy];
  if (isPointWalkable(zoneId, curNx, nextNy)) return [curNx, nextNy];
  // If somehow outside (e.g., initial zone switch), slide gently back onto valid terrain
  return clampToWalkable(zoneId, curNx, curNy);
}

/** Determines footstep sound surface (wood planks/bridge vs stone vs grass) */
export function isOnWoodSurface(zoneId: ZoneId, nx: number, ny: number): boolean {
  if (zoneId === 'player_cottage' || zoneId === 'yoda_cottage' || zoneId === 'hollow_tree') {
    return true;
  }
  return isInsideBridge(zoneId, nx, ny);
}
