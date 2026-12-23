import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BedDouble,
  BookOpen,
  Briefcase,
  CircleDot,
  Eye,
  Flame,
  Lamp,
  Mail,
  Palette,
  Sailboat,
  Sparkles,
} from 'lucide-react';
import {
  INITIAL_NPCS,
  PortalDoor,
  ZONE_MAPS,
  ZoneMapConfig,
} from '../data/worldConfig';
import { PAPER_BOATS, ZoneId } from '../data/storyData';
import { getZoneIllustrationAsset } from '../data/imageAssets';
import {
  BOAT_COORDS,
  clampToWalkable,
  HOTSPOT_COORDS,
  isOnWoodSurface,
  isPointWalkable,
  NPC_SAFE_HOMES,
  resolveWalkStep,
  ZONE_DEWDROPS,
  ZONE_WALKABLE_MAPS,
} from '../data/walkableBounds';
import {
  COTTAGE_WALLPAPERS,
  getNpcCurrentSlot,
  HIDDEN_SECRETS,
} from '../data/villageSystems';
import { CottageDecorArt, CottageRugArt } from './CottageDecorArt';
import {
  ALL_FROG_VARIANTS,
  ALL_PICKUP_KEYS,
  getCachedFrogCutoutUrl,
  getCachedPickupCutoutUrl,
  getCachedPipOutfitUrl,
  getOutfitCutoutKey,
  loadFrogCutoutUrl,
  loadPickupCutoutUrl,
} from '../utils/frogCutouts';
import { PaperBoatManager } from '../managers/gameManagers';
import { SeasonId, useGameState } from '../context/GameStateContext';
import { NearestInteractable, NpcRuntimeState } from '../game/pondfolkTypes';
import { playChime, playPlop, playRibbit, playStamp } from '../utils/sound';
import { AmbienceMode, pondfolkAmbience } from '../utils/ambience';

export interface VirtualInputRef {
  moveX: number;
  moveY: number;
  triggerHop: () => void;
  triggerInteract: () => void;
  triggerRibbit: () => void;
  teleportToVillage: () => void;
  teleportToLocation: (zone: ZoneId, x: number, y: number) => void;
  resetCameraView?: () => void;
}

interface GameCanvasProps {
  inputBridgeRef: React.MutableRefObject<VirtualInputRef>;
  onNearestChange: (nearest: NearestInteractable | null) => void;
}

interface StageHotspot {
  id: string;
  /** Normalized stage coordinates 0..1 */
  nx: number;
  ny: number;
  label: string;
  kind: 'portal' | 'prop' | 'boat' | 'furniture' | 'npc';
  icon?:
    | 'hearth'
    | 'lamp'
    | 'window'
    | 'bed'
    | 'bag'
    | 'book'
    | 'easel'
    | 'portal'
    | 'boat'
    | 'mail'
    | 'sparkle'
    | 'dot';
  pickupImg?: 'pickup_boat' | 'pickup_key' | 'pickup_letter' | 'pickup_suitcase';
  radiusPx: number;
  action: () => void;
}

interface WeatherParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  phase: number;
  color: string;
  rot: number;
  rotSpeed: number;
}

interface RippleEffect {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  color: string;
}

interface SteamWisp {
  age: number;
  offsetX: number;
  speed: number;
  size: number;
}

interface SparkleBurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  color: string;
}

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
}

interface ChimneyPuff {
  chimneyIdx: number;
  age: number;
  maxAge: number;
  drift: number;
  size: number;
}

const VILLAGE_CHIMNEYS: [number, number][] = [
  [0.145, 0.56],
  [0.16, 0.25],
  [0.735, 0.16],
  [0.84, 0.34],
];

const VILLAGE_GLOW_WINDOWS: { nx: number; ny: number; r: number }[] = [
  { nx: 0.23, ny: 0.72, r: 24 },
  { nx: 0.21, ny: 0.44, r: 20 },
  { nx: 0.35, ny: 0.35, r: 26 },
  { nx: 0.69, ny: 0.28, r: 20 },
  { nx: 0.79, ny: 0.49, r: 24 },
  { nx: 0.85, ny: 0.53, r: 18 },
];

function getShadowOffset(timeOfDay: number, isIndoor: boolean): { dx: number; dy: number; alpha: number; tint: string } {
  if (isIndoor) {
    return { dx: 4, dy: 2, alpha: 0.34, tint: '48, 34, 22' };
  }
  if (timeOfDay < 0.35) {
    // Soft morning sun from left -> gentle shadow down-right
    return { dx: 8, dy: 2, alpha: 0.28, tint: '42, 48, 52' };
  }
  if (timeOfDay < 0.62) {
    // Midday sun overhead -> tight balanced shadow
    return { dx: 2, dy: 1, alpha: 0.34, tint: '44, 36, 26' };
  }
  if (timeOfDay < 0.82) {
    // Golden dusk sun from right -> long warm shadow left
    return { dx: -10, dy: 2, alpha: 0.32, tint: '72, 40, 26' };
  }
  // Starlight -> subtle cool shadow
  return { dx: -4, dy: 1, alpha: 0.24, tint: '20, 28, 48' };
}

const BIRTHDAY_SPOTS_NORM: Record<string, [number, number]> = {
  npc_yoda: [0.36, 0.80],
  npc_shibibble: [0.30, 0.72],
  npc_ishnoodle: [0.69, 0.72],
  npc_atharbo: [0.27, 0.84],
  npc_jasbean: [0.72, 0.84],
  npc_shububble: [0.35, 0.70],
  npc_bramble: [0.64, 0.70],
  npc_clover: [0.25, 0.76],
  npc_pipkin: [0.74, 0.76],
  npc_barnaby: [0.61, 0.86],
  npc_fern: [0.46, 0.87],
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function getSeasonPalette(season: SeasonId): string[] {
  switch (season) {
    case 'spring':
      return ['#FAD4DC', '#FFEAF0', '#FFF6DA', '#F1B0C2'];
    case 'summer':
      return ['#FFE787', '#FFF6C8', '#FFD265', '#D6EEAA'];
    case 'autumn':
      return ['#E1722F', '#F0A43E', '#C44D2D', '#F5CB6E'];
    case 'winter':
      return ['#FFFFFF', '#E6F3FB', '#D2E8F6', '#F8FCFF'];
  }
}

function getBackdropFilter(
  season: SeasonId,
  timeOfDay: number,
  isIndoor: boolean,
  hearthLit: boolean,
  lampsLit: boolean
): string {
  const nightFactor =
    timeOfDay > 0.78
      ? clamp((timeOfDay - 0.78) / 0.14, 0, 1)
      : timeOfDay < 0.14
      ? clamp((0.14 - timeOfDay) / 0.14, 0, 1)
      : 0;
  const duskFactor = timeOfDay > 0.6 && timeOfDay <= 0.8 ? 1 - Math.abs(timeOfDay - 0.7) / 0.1 : 0;

  if (isIndoor) {
    if (!hearthLit && !lampsLit) return 'brightness(0.68) contrast(1.04) saturate(0.78)';
    if (hearthLit && !lampsLit) return 'brightness(0.84) sepia(0.18) saturate(1.12)';
    return 'brightness(1.02) saturate(1.06)';
  }

  let sat = 1.06;
  let bri = 1.03;
  let sepia = 0.02;
  let hue = 0;

  if (season === 'summer') {
    sat = 1.12;
    bri = 1.05;
    sepia = 0.06;
  } else if (season === 'autumn') {
    sat = 1.16;
    bri = 0.99;
    sepia = 0.22;
  } else if (season === 'winter') {
    sat = 0.72;
    bri = 1.06;
    hue = -12;
  }

  if (duskFactor > 0.05) {
    sepia += duskFactor * 0.24;
    bri -= duskFactor * 0.08;
    sat += duskFactor * 0.08;
  }
  if (nightFactor > 0.05) {
    bri -= nightFactor * 0.42;
    sat -= nightFactor * 0.22;
  }

  return `brightness(${bri.toFixed(2)}) saturate(${sat.toFixed(2)}) sepia(${sepia.toFixed(2)}) hue-rotate(${hue}deg)`;
}

function getTimeTintOverlay(season: SeasonId, timeOfDay: number, isIndoor: boolean, hearthLit: boolean): string {
  const nightFactor =
    timeOfDay > 0.78
      ? clamp((timeOfDay - 0.78) / 0.14, 0, 1)
      : timeOfDay < 0.14
      ? clamp((0.14 - timeOfDay) / 0.14, 0, 1)
      : 0;
  const duskFactor = timeOfDay > 0.6 && timeOfDay <= 0.8 ? 1 - Math.abs(timeOfDay - 0.7) / 0.1 : 0;

  if (isIndoor) {
    return hearthLit ? 'rgba(255, 180, 90, 0.06)' : 'rgba(26, 36, 58, 0.22)';
  }
  if (nightFactor > 0.2) return `rgba(22, 34, 68, ${(nightFactor * 0.42).toFixed(2)})`;
  if (duskFactor > 0.1) return `rgba(232, 134, 62, ${(duskFactor * 0.2).toFixed(2)})`;
  if (season === 'winter') return 'rgba(182, 218, 240, 0.2)';
  if (season === 'autumn') return 'rgba(222, 138, 62, 0.08)';
  return 'rgba(255, 246, 212, 0.04)';
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  inputBridgeRef,
  onNearestChange,
}) => {
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const game = useGameState();
  const stateRef = useRef(game);
  stateRef.current = game;

  const [zoneFade, setZoneFade] = useState(false);
  const [hearthLit, setHearthLit] = useState(true);
  const [lampsLit, setLampsLit] = useState(true);
  const interiorFlagsRef = useRef({ hearthLit: true, lampsLit: true });
  interiorFlagsRef.current = { hearthLit, lampsLit };

  // Preload seamless full-body transparent illustrated frog cutouts + outfit variants + painted world pickups
  const [cutoutUrls, setCutoutUrls] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    ALL_FROG_VARIANTS.forEach((v) => {
      const cached = getCachedFrogCutoutUrl(v);
      if (cached) initial[v] = cached;
    });
    return initial;
  });
  const [pickupUrls, setPickupUrls] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    ALL_PICKUP_KEYS.forEach((k) => {
      const cached = getCachedPickupCutoutUrl(k);
      if (cached) initial[k] = cached;
    });
    return initial;
  });

  useEffect(() => {
    let active = true;
    Promise.all(
      ALL_FROG_VARIANTS.map(async (variant) => {
        const url = await loadFrogCutoutUrl(variant);
        return [variant, url] as const;
      })
    ).then((entries) => {
      if (!active) return;
      const next: Record<string, string> = {};
      entries.forEach(([variant, url]) => {
        next[variant] = url;
      });
      setCutoutUrls(next);
    });
    Promise.all(
      ALL_PICKUP_KEYS.map(async (key) => {
        const url = await loadPickupCutoutUrl(key);
        return [key, url] as const;
      })
    ).then((entries) => {
      if (!active) return;
      const next: Record<string, string> = {};
      entries.forEach(([key, url]) => {
        next[key] = url;
      });
      setPickupUrls(next);
    });
    return () => {
      active = false;
    };
  }, []);

  // Smooth 2.5D parallax camera tilt + zoom state
  const [camTransform, setCamTransform] = useState({ rx: 0, ry: 0, panX: 0, panY: 0, zoom: 1.06 });
  const camRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetZoom: 1.06,
    rx: 0,
    ry: 0,
    zoom: 1.06,
    dragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
  });

  // Player & NPC positions strictly grounded on real walkable floors/paths
  const initialZone = ZONE_MAPS[game.currentLocation];
  const rawInitNx = (game.playerCoordinates?.x || initialZone.width * 0.5) / initialZone.width;
  const rawInitNy = (game.playerCoordinates?.y || initialZone.height * 0.75) / initialZone.height;
  const [safeInitNx, safeInitNy] = isPointWalkable(initialZone.id, rawInitNx, rawInitNy)
    ? [rawInitNx, rawInitNy]
    : ZONE_WALKABLE_MAPS[initialZone.id].safeSpawn;

  const playerPosRef = useRef({
    px: safeInitNx * initialZone.width,
    py: safeInitNy * initialZone.height,
    targetPx: null as number | null,
    targetPy: null as number | null,
    pendingAction: null as (() => void) | null,
    stuckTimer: 0,
    facingRight: true,
    hopY: 0,
    hopVel: 0,
    bobPhase: 0,
    croakTimer: 0,
    moving: false,
    footstepAccum: 0,
  });

  const npcsRef = useRef<NpcRuntimeState[]>(
    INITIAL_NPCS.map((n) => {
      const nz = ZONE_MAPS[n.zone];
      const safeNorm =
        n.zone === 'village' && NPC_SAFE_HOMES[n.id]
          ? NPC_SAFE_HOMES[n.id]
          : clampToWalkable(n.zone, n.homeX / nz.width, n.homeY / nz.height);
      const sx = safeNorm[0] * nz.width;
      const sy = safeNorm[1] * nz.height;
      return {
        ...n,
        x: sx,
        y: sy,
        homeX: sx,
        homeY: sy,
        walkPhase: Math.random() * 6,
        targetX: sx,
        targetY: sy,
        pauseTimer: 1.5 + Math.random() * 2.5,
        facingX: 0,
        facingZ: 1,
        currentYaw: 0,
        walkBlend: 0,
        idlePhase: Math.random() * 6,
        blinkTimer: 2,
        headYaw: 0,
        greetTimer: 0,
        croakTimer: 0,
      };
    })
  );

  // Render-synced snapshot for crisp illustrated character standees & clickable hotspot tags
  const [standeeTick, setStandeeTick] = useState(0);
  const [nearestId, setNearestId] = useState<string>('');
  const ripplesRef = useRef<RippleEffect[]>([]);
  const sparklesRef = useRef<SparkleBurstParticle[]>([]);
  const dustRef = useRef<DustPuff[]>([]);
  const chimneyRef = useRef<ChimneyPuff[]>(
    Array.from({ length: 14 }, (_, i) => ({
      chimneyIdx: i % VILLAGE_CHIMNEYS.length,
      age: (i * 0.42) % 4.5,
      maxAge: 4.5,
      drift: (Math.random() - 0.5) * 14,
      size: 6 + (i % 4) * 2.5,
    }))
  );

  const zone: ZoneMapConfig = ZONE_MAPS[game.currentLocation];
  const zoneArt = getZoneIllustrationAsset(zone.id);

  // Helper to resolve safe scenic entry point when switching zones
  const getSafeZoneSpawn = useCallback((zId: ZoneId, rawX?: number, rawY?: number): [number, number] => {
    const z = ZONE_MAPS[zId];
    if (typeof rawX === 'number' && typeof rawY === 'number') {
      const rnx = rawX / z.width;
      const rny = rawY / z.height;
      if (isPointWalkable(zId, rnx, rny)) {
        return [rnx * z.width, rny * z.height];
      }
    }
    const [snx, sny] = ZONE_WALKABLE_MAPS[zId].safeSpawn;
    return [snx * z.width, sny * z.height];
  }, []);

  // Reset player coordinates when switching zones externally (e.g. World Map teleport)
  const prevZoneRef = useRef<ZoneId>(game.currentLocation);
  useEffect(() => {
    if (prevZoneRef.current !== game.currentLocation) {
      prevZoneRef.current = game.currentLocation;
      const [sx, sy] = getSafeZoneSpawn(
        game.currentLocation,
        game.playerCoordinates?.x,
        game.playerCoordinates?.y
      );
      playerPosRef.current.px = sx;
      playerPosRef.current.py = sy;
      playerPosRef.current.targetPx = null;
      playerPosRef.current.targetPy = null;
      playerPosRef.current.pendingAction = null;
      playerPosRef.current.stuckTimer = 0;
      camRef.current.targetRx = 0;
      camRef.current.targetRy = 0;
      camRef.current.targetZoom = 1.06;
    }
  }, [game.currentLocation, game.playerCoordinates, getSafeZoneSpawn]);

  const triggerZoneChange = useCallback(
    (z: ZoneId, x: number, y: number) => {
      const [sx, sy] = getSafeZoneSpawn(z, x, y);
      setZoneFade(true);
      playPlop(stateRef.current.soundEnabled);
      window.setTimeout(() => {
        stateRef.current.moveToZone(z, sx, sy);
        playerPosRef.current.px = sx;
        playerPosRef.current.py = sy;
        playerPosRef.current.targetPx = null;
        playerPosRef.current.targetPy = null;
        playerPosRef.current.pendingAction = null;
        playerPosRef.current.stuckTimer = 0;
        window.setTimeout(() => setZoneFade(false), 120);
      }, 150);
    },
    [getSafeZoneSpawn]
  );

  // Build interactive hotspots aligned to exact painted landmarks across all 8 scenes
  const buildHotspots = useCallback((z: ZoneMapConfig): StageHotspot[] => {
    const s = stateRef.current;
    const list: StageHotspot[] = [];
    const coord = (id: string, fallbackNx: number, fallbackNy: number): [number, number] => {
      const c = HOTSPOT_COORDS[id];
      return c ? [c[0], c[1]] : [fallbackNx, fallbackNy];
    };

    // Interior functional illustrated furniture hotspots positioned directly over painted objects
    if (z.id === 'player_cottage') {
      const [hx, hy] = coord('pc_hearth', 0.19, 0.69);
      const [lx, ly] = coord('pc_lantern', 0.79, 0.28);
      const [wx, wy] = coord('pc_window', 0.51, 0.43);
      const [bx, by] = coord('pc_bed', 0.82, 0.64);
      const [sx, sy] = coord('pc_suitcase', 0.87, 0.85);
      const [shx, shy] = coord('pc_shelf', 0.09, 0.56);
      list.push(
        {
          id: 'pc_hearth',
          nx: hx,
          ny: hy,
          label: interiorFlagsRef.current.hearthLit ? 'Hearth' : 'Light Hearth',
          kind: 'furniture',
          icon: 'hearth',
          radiusPx: 92,
          action: () => {
            const next = !interiorFlagsRef.current.hearthLit;
            setHearthLit(next);
            if (next) {
              pondfolkAmbience.playKettleWhistle(s.soundEnabled);
              s.pushToast('Hearth Rekindled & Tea Brewing', 'Warm oak embers crackle and the copper kettle whistles softly.');
            } else {
              playPlop(s.soundEnabled);
              s.pushToast('Hearth Banked', 'The coals settle into a gentle slumber.');
            }
          },
        },
        {
          id: 'pc_lantern',
          nx: lx,
          ny: ly,
          label: interiorFlagsRef.current.lampsLit ? 'Lantern' : 'Light Lantern',
          kind: 'furniture',
          icon: 'lamp',
          radiusPx: 75,
          action: () => {
            const next = !interiorFlagsRef.current.lampsLit;
            setLampsLit(next);
            playPlop(s.soundEnabled);
            s.pushToast(next ? 'Lantern Lit' : 'Lantern Dimmed', next ? 'Warm amber glow fills the rafters.' : 'Hearth embers and pond light soften the room.');
          },
        },
        {
          id: 'pc_window',
          nx: wx,
          ny: wy,
          label: 'Window',
          kind: 'furniture',
          icon: 'window',
          radiusPx: 95,
          action: () => {
            playPlop(s.soundEnabled);
            const label = s.season.charAt(0).toUpperCase() + s.season.slice(1);
            s.pushToast(`${label} ${s.timePhase} Outside`, 'Weeping willow fronds sway above shimmering turquoise pond water.');
          },
        },
        {
          id: 'pc_bed',
          nx: bx,
          ny: by,
          label: 'Rest',
          kind: 'furniture',
          icon: 'bed',
          radiusPx: 92,
          action: () => {
            playChime(s.soundEnabled);
            s.setTimeOfDay((s.timeOfDay + 0.25) % 1);
            s.pushToast('Rested Gently', 'Time drifts forward across Pondfolk Village.');
          },
        },
        {
          id: 'pc_suitcase',
          nx: sx,
          ny: sy,
          label: 'Outfits',
          kind: 'furniture',
          icon: 'bag',
          // Already painted directly on the floor — use sleek pin without duplicate cutout overlay
          radiusPx: 82,
          action: () => {
            playPlop(s.soundEnabled);
            s.setActiveModal('wardrobe');
          },
        },
        {
          id: 'pc_shelf',
          nx: shx,
          ny: shy,
          label: 'Lost Atlas',
          kind: 'furniture',
          icon: 'book',
          radiusPx: 80,
          action: () => {
            playPlop(s.soundEnabled);
            s.setActiveModal('lost_atlas');
          },
        }
      );
    } else if (z.id === 'yoda_cottage') {
      const [hx, hy] = coord('yc_hearth', 0.18, 0.62);
      const [ex, ey] = coord('yc_easel', 0.73, 0.74);
      const [wx, wy] = coord('yc_window', 0.51, 0.36);
      list.push(
        {
          id: 'yc_hearth',
          nx: hx,
          ny: hy,
          label: interiorFlagsRef.current.hearthLit ? 'Hearth' : 'Light Hearth',
          kind: 'furniture',
          icon: 'hearth',
          radiusPx: 90,
          action: () => {
            const next = !interiorFlagsRef.current.hearthLit;
            setHearthLit(next);
            if (next) pondfolkAmbience.playKettleWhistle(s.soundEnabled);
            else playPlop(s.soundEnabled);
            s.pushToast(next ? 'Kettle Steaming' : 'Hearth Banked', 'Yoda’s studio hums with cozy warmth.');
          },
        },
        {
          id: 'yc_easel',
          nx: ex,
          ny: ey,
          label: 'Easel',
          kind: 'furniture',
          icon: 'easel',
          radiusPx: 95,
          action: () => {
            playPlop(s.soundEnabled);
            s.setActiveModal('art_activity');
          },
        },
        {
          id: 'yc_window',
          nx: wx,
          ny: wy,
          label: 'Window',
          kind: 'furniture',
          icon: 'window',
          radiusPx: 90,
          action: () => {
            playPlop(s.soundEnabled);
            s.pushToast('Village Courtyard View', 'Sunlight glints softly across the garden path.');
          },
        }
      );
    } else if (z.id === 'hollow_tree') {
      const [cx, cy] = coord('ht_chandelier', 0.51, 0.24);
      const [chx, chy] = coord('ht_chair', 0.84, 0.78);
      const [shx, shy] = coord('ht_shelves', 0.24, 0.54);
      list.push(
        {
          id: 'ht_chandelier',
          nx: cx,
          ny: cy,
          label: interiorFlagsRef.current.lampsLit ? 'Chandelier' : 'Light Lamp',
          kind: 'furniture',
          icon: 'lamp',
          radiusPx: 85,
          action: () => {
            const next = !interiorFlagsRef.current.lampsLit;
            setLampsLit(next);
            playPlop(s.soundEnabled);
            s.pushToast(next ? 'Chandelier Lit' : 'Chandelier Dimmed', 'Golden light dances over the oak bookshelves.');
          },
        },
        {
          id: 'ht_chair',
          nx: chx,
          ny: chy,
          label: 'Chair',
          kind: 'furniture',
          icon: 'sparkle',
          radiusPx: 85,
          action: () => {
            playChime(s.soundEnabled);
            s.pushToast('Shibibble’s Note', '“Every good story saves one quiet chair by the lamp for the friend who returns.”');
          },
        },
        {
          id: 'ht_shelves',
          nx: shx,
          ny: shy,
          label: 'Shelves',
          kind: 'furniture',
          icon: 'book',
          radiusPx: 90,
          action: () => {
            playPlop(s.soundEnabled);
            s.setActiveModal('lost_atlas');
          },
        }
      );
    }

    // Map portals aligned directly to painted doors & forest paths
    z.portals.forEach((portal: PortalDoor) => {
      const [nx, ny] = coord(
        portal.id,
        clamp((portal.x + portal.w / 2) / z.width, 0.08, 0.92),
        clamp((portal.y + portal.h / 2) / z.height, 0.14, 0.9)
      );
      const unlocked = s.unlockedLocations.includes(portal.targetZone);
      const shortPortal = ZONE_MAPS[portal.targetZone]?.name || portal.label;
      list.push({
        id: portal.id,
        nx,
        ny,
        label: unlocked ? shortPortal : `${shortPortal} · Locked`,
        kind: 'portal',
        icon: 'portal',
        radiusPx: 84,
        action: () => {
          if (!unlocked) {
            playStamp(s.soundEnabled);
            s.pushToast('Path Not Yet Open', 'Continue exploring this chapter to unlock the way.');
            return;
          }
          triggerZoneChange(portal.targetZone, portal.spawnX, portal.spawnY);
        },
      });
    });

    // Zone Props aligned directly to painted furniture, noticeboards & stalls
    z.props.forEach((prop) => {
      if (!prop.interactId || !prop.label) return;
      const [nx, ny] = coord(
        prop.id,
        clamp((prop.x + prop.w / 2) / z.width, 0.08, 0.92),
        clamp((prop.y + prop.h / 2) / z.height, 0.16, 0.9)
      );
      const iconKind: StageHotspot['icon'] =
        prop.interactId === 'open_mail'
          ? 'mail'
          : prop.interactId === 'open_atlas' || prop.interactId === 'inspect_unfinished_book'
          ? 'book'
          : prop.interactId === 'open_art_activity'
          ? 'easel'
          : prop.interactId === 'inspect_cottage_key'
          ? 'sparkle'
          : 'dot';
      const shortPropLabel =
        prop.interactId === 'inspect_cottage_key'
          ? 'Tea Table'
          : prop.interactId === 'open_mail'
          ? 'Postbox'
          : prop.interactId === 'open_atlas'
          ? 'Lost Atlas'
          : prop.interactId === 'start_cricket'
          ? 'Cricket'
          : prop.interactId === 'open_art_activity'
          ? 'Art Table'
          : prop.label.length > 18
          ? prop.label.split(' ').slice(0, 2).join(' ')
          : prop.label;
      // Avoid duplicate floating key PNG inside player_cottage where the brass key is already painted!
      const pickupImg: StageHotspot['pickupImg'] =
        prop.interactId === 'open_mail' ? 'pickup_letter' : undefined;
      list.push({
        id: prop.id,
        nx,
        ny,
        label: shortPropLabel,
        kind: 'prop',
        icon: iconKind,
        pickupImg,
        radiusPx: 82,
        action: () => {
          if (prop.interactId === 'inspect_cottage_key') s.inspectCottageKey();
          else if (prop.interactId === 'open_mail') s.setActiveModal('mailbox');
          else if (prop.interactId === 'open_atlas') {
            s.recordTourSpot('tour_stop_1');
            s.setActiveModal('lost_atlas');
          } else if (prop.interactId === 'inspect_greenhouse_scraps') s.inspectGreenhouseScraps();
          else if (prop.interactId === 'inspect_trading_post') s.interactWithNpc('npc_atharbo');
          else if (prop.interactId === 'inspect_riverbank') {
            s.recordTourSpot('tour_stop_2');
            s.setActiveModal('fishing');
          } else if (prop.interactId === 'start_cricket') s.setActiveModal('cricket_game');
          else if (prop.interactId?.startsWith('curio_')) s.inspectParkCuriosity(prop.interactId, prop.label!);
          else if (prop.interactId === 'lookout_sit_scene') s.setActiveStoryScene('lookout_sunset');
          else if (prop.interactId === 'grove_petal_interact') s.setActiveStoryScene('grove_confession');
          else if (prop.interactId === 'open_art_activity') s.setActiveModal('art_activity');
          else if (prop.interactId === 'inspect_unfinished_book') s.tryOpenPaperBoat('boat_09');
          else if (prop.interactId === 'replay_birthday_celebration') s.setFinaleActive(true);
        },
      });
    });

    // Landmark shortcut pins for Fishing, Gardening, Bakery, Decorate & Cipher Puzzle
    if (z.id === 'village') {
      list.push(
        {
          id: 'lm_garden_beds',
          nx: 0.34,
          ny: 0.49,
          label: 'Garden',
          kind: 'prop',
          icon: 'sparkle',
          radiusPx: 70,
          action: () => s.setActiveModal('gardening'),
        },
        {
          id: 'lm_bakery',
          nx: 0.72,
          ny: 0.47,
          label: 'Bakery',
          kind: 'prop',
          icon: 'hearth',
          radiusPx: 70,
          action: () => s.setActiveModal('baking'),
        },
        {
          id: 'lm_parcel',
          nx: 0.69,
          ny: 0.34,
          label: 'Parcels',
          kind: 'prop',
          icon: 'mail',
          radiusPx: 70,
          action: () => s.setActiveModal('parcel_delivery'),
        }
      );
    } else if (z.id === 'player_cottage') {
      list.push({
        id: 'lm_decorate',
        nx: 0.32,
        ny: 0.60,
        label: 'Decorate',
        kind: 'furniture',
        icon: 'sparkle',
        radiusPx: 75,
        action: () => s.setActiveModal('house_custom'),
      });
    } else if (z.id === 'hollow_tree') {
      list.push({
        id: 'lm_cipher',
        nx: 0.52,
        ny: 0.58,
        label: 'Cipher Lock',
        kind: 'furniture',
        icon: 'book',
        radiusPx: 78,
        action: () => s.setActiveModal('cipher_puzzle'),
      });
    }

    // Origami Paper Boats aligned directly onto walkable shoreline/paths
    PAPER_BOATS.filter((b) => b.location === z.id).forEach((boat) => {
      const status = PaperBoatManager.isBoatUnlocked(boat.id, s);
      const found = s.discoveredBoats.includes(boat.id);
      if (!found && !status.unlocked) return;
      const bPt = BOAT_COORDS[boat.id];
      const nx = bPt ? bPt[0] : clamp(boat.x / z.width, 0.08, 0.92);
      const ny = bPt ? bPt[1] : clamp(boat.y / z.height, 0.16, 0.9);
      list.push({
        id: boat.id,
        nx,
        ny,
        label: found ? boat.content.title : 'Paper Boat',
        kind: 'boat',
        icon: 'boat',
        pickupImg: 'pickup_boat',
        radiusPx: 76,
        action: () => s.tryOpenPaperBoat(boat.id),
      });
    });

    // Visible NPCs obeying live daily schedules
    npcsRef.current.forEach((n) => {
      const slot = getNpcCurrentSlot(n.id, s.timePhase, n.zone, n.homeX / z.width, n.homeY / z.height);
      const show =
        z.id === 'birthday_clearing'
          ? true
          : n.id === 'npc_yoda'
          ? !z.isIndoor && z.id !== 'hollow_tree'
          : slot.zone === z.id;
      if (!show) return;
      list.push({
        id: n.id,
        nx: clamp(n.x / z.width, 0.08, 0.92),
        ny: clamp(n.y / z.height, 0.18, 0.94),
        label: n.name,
        kind: 'npc',
        radiusPx: 88,
        action: () => s.interactWithNpc(n.id),
      });
    });

    return list;
  }, [triggerZoneChange]);

  // Core 60fps simulation + 2D atmospheric particle / steam / shimmer canvas loop
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Initialize seasonal particles
    const particles: WeatherParticle[] = Array.from({ length: 68 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 3 + Math.random() * 5,
      speedY: 18 + Math.random() * 34,
      speedX: (Math.random() - 0.5) * 20,
      phase: Math.random() * Math.PI * 2,
      color: '#FAD4DC',
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2.1,
    }));

    const steamWisps: SteamWisp[] = Array.from({ length: 6 }, (_, i) => ({
      age: i * 0.45,
      offsetX: (Math.random() - 0.5) * 14,
      speed: 24 + Math.random() * 14,
      size: 6 + Math.random() * 8,
    }));

    let lastSeason: SeasonId | null = null;
    const syncSeasonColors = (season: SeasonId) => {
      if (lastSeason === season) return;
      lastSeason = season;
      const pal = getSeasonPalette(season);
      particles.forEach((p, i) => {
        p.color = pal[i % pal.length];
      });
    };
    syncSeasonColors(stateRef.current.season);

    // Keyboard & Pointer Input
    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      pondfolkAmbience.unlock();
      keys[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        if (playerPosRef.current.hopY <= 0.5) {
          playerPosRef.current.hopVel = 240;
          playPlop(stateRef.current.soundEnabled);
        }
      } else if (e.code === 'KeyE') {
        inputBridgeRef.current.triggerInteract();
      } else if (e.code === 'KeyR') {
        inputBridgeRef.current.triggerRibbit();
      } else if (e.code === 'KeyV') {
        camRef.current.targetRx = 0;
        camRef.current.targetRy = 0;
        camRef.current.targetZoom = 1.06;
      } else if (e.code === 'KeyJ') {
        stateRef.current.setActiveModal(
          stateRef.current.activeModal === 'lost_atlas' ? null : 'lost_atlas'
        );
      } else if (e.code === 'KeyM') {
        stateRef.current.setActiveModal(
          stateRef.current.activeModal === 'world_map' ? null : 'world_map'
        );
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      if (camRef.current.dragging) {
        const dx = e.clientX - camRef.current.lastX;
        const dy = e.clientY - camRef.current.lastY;
        if (Math.hypot(dx, dy) > 4) camRef.current.dragMoved = true;
        camRef.current.lastX = e.clientX;
        camRef.current.lastY = e.clientY;
        camRef.current.targetRy = clamp(camRef.current.targetRy + dx * 0.012, -2.0, 2.0);
        camRef.current.targetRx = clamp(camRef.current.targetRx - dy * 0.009, -1.3, 1.3);
      } else {
        // Delicate storybook plate breathing tilt keeping dip-pen ink lines razor sharp
        camRef.current.targetRy = nx * 1.45;
        camRef.current.targetRx = -ny * 0.95;
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camRef.current.targetZoom = clamp(camRef.current.targetZoom - e.deltaY * 0.0005, 1.0, 1.24);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', resize);

    inputBridgeRef.current = {
      moveX: 0,
      moveY: 0,
      triggerHop: () => {
        if (playerPosRef.current.hopY <= 0.5) {
          playerPosRef.current.hopVel = 240;
          playPlop(stateRef.current.soundEnabled);
        }
      },
      triggerInteract: () => {
        const z = ZONE_MAPS[stateRef.current.currentLocation];
        const spots = buildHotspots(z);
        const pxScreen = (playerPosRef.current.px / z.width) * window.innerWidth;
        const pyScreen = (playerPosRef.current.py / z.height) * window.innerHeight;
        let best: StageHotspot | null = null;
        let bestD = Infinity;
        spots.forEach((sp) => {
          const sx = sp.nx * window.innerWidth;
          const sy = sp.ny * window.innerHeight;
          const d = Math.hypot(pxScreen - sx, pyScreen - sy);
          if (d < Math.max(sp.radiusPx, 115) && d < bestD) {
            bestD = d;
            best = sp;
          }
        });
        if (best) (best as StageHotspot).action();
      },
      triggerRibbit: () => {
        const z = ZONE_MAPS[stateRef.current.currentLocation];
        playerPosRef.current.croakTimer = 0.5;
        playRibbit(stateRef.current.soundEnabled);
        ripplesRef.current.push({
          x: (playerPosRef.current.px / z.width) * window.innerWidth,
          y: (playerPosRef.current.py / z.height) * window.innerHeight,
          age: 0,
          maxAge: 0.75,
          color: '#FFF6D8',
        });
      },
      teleportToVillage: () => {
        const [vx, vy] = ZONE_WALKABLE_MAPS.village.safeSpawn;
        triggerZoneChange('village', vx * ZONE_MAPS.village.width, vy * ZONE_MAPS.village.height);
      },
      teleportToLocation: (z: ZoneId, x: number, y: number) => triggerZoneChange(z, x, y),
      resetCameraView: () => {
        camRef.current.targetRx = 0;
        camRef.current.targetRy = 0;
        camRef.current.targetZoom = 1.06;
      },
    };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let uiTimer = 0;
    let nearestKey = '';

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const s = stateRef.current;
      const z = ZONE_MAPS[s.currentLocation];
      const W = window.innerWidth;
      const H = window.innerHeight;

      if (s.hasStarted && !s.activeModal && !s.dialogue && s.autoTime) {
        s.advanceTime(dt);
      }

      // 5D Ambience audio sync
      const nightFactor =
        s.timeOfDay > 0.78
          ? clamp((s.timeOfDay - 0.78) / 0.14, 0, 1)
          : s.timeOfDay < 0.14
          ? clamp((0.14 - s.timeOfDay) / 0.14, 0, 1)
          : 0;
      const ambMode: AmbienceMode = z.isIndoor
        ? interiorFlagsRef.current.hearthLit
          ? 'indoor_hearth'
          : 'indoor_quiet'
        : s.season === 'winter'
        ? 'winter_wind'
        : nightFactor > 0.5
        ? 'outdoor_night'
        : s.timeOfDay > 0.65
        ? 'outdoor_dusk'
        : 'outdoor_day';
      pondfolkAmbience.update(s.soundEnabled && s.hasStarted, ambMode);

      // Player Movement
      const p = playerPosRef.current;
      const locked = s.showMainMenu || Boolean(s.activeModal) || Boolean(s.dialogue) || s.finaleActive;
      let mx = 0;
      let my = 0;
      if (!locked) {
        if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) my += 1;
        if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
        mx += inputBridgeRef.current.moveX;
        my += inputBridgeRef.current.moveY;
      }

      const speed = z.isIndoor ? 185 : 225;
      const curNx = p.px / z.width;
      const curNy = p.py / z.height;
      if (Math.hypot(mx, my) > 0.1) {
        p.targetPx = null;
        p.targetPy = null;
        p.pendingAction = null;
        p.stuckTimer = 0;
        const len = Math.hypot(mx, my);
        const nextNx = clamp((p.px + (mx / len) * speed * dt) / z.width, 0.04, 0.96);
        const nextNy = clamp((p.py + (my / len) * speed * dt) / z.height, 0.14, 0.96);
        const [wx, wy] = resolveWalkStep(z.id, curNx, curNy, nextNx, nextNy);
        p.px = wx * z.width;
        p.py = wy * z.height;
        if (mx > 0.08) p.facingRight = true;
        else if (mx < -0.08) p.facingRight = false;
        p.moving = Math.hypot(wx - curNx, wy - curNy) > 0.0002;
      } else if (p.targetPx !== null && p.targetPy !== null) {
        const dx = p.targetPx - p.px;
        const dy = p.targetPy - p.py;
        const d = Math.hypot(dx, dy);
        if (d < 16) {
          p.targetPx = null;
          p.targetPy = null;
          p.stuckTimer = 0;
          p.moving = false;
          if (p.pendingAction) {
            const act = p.pendingAction;
            p.pendingAction = null;
            act();
          }
        } else {
          const nextNx = clamp((p.px + (dx / d) * speed * dt) / z.width, 0.04, 0.96);
          const nextNy = clamp((p.py + (dy / d) * speed * dt) / z.height, 0.14, 0.96);
          const [wx, wy] = resolveWalkStep(z.id, curNx, curNy, nextNx, nextNy);
          const movedPx = Math.hypot((wx - curNx) * z.width, (wy - curNy) * z.height);
          p.px = wx * z.width;
          p.py = wy * z.height;
          if (dx > 1) p.facingRight = true;
          else if (dx < -1) p.facingRight = false;
          if (movedPx < 0.45) {
            p.stuckTimer += dt;
            if (p.stuckTimer > 0.25) {
              p.targetPx = null;
              p.targetPy = null;
              p.stuckTimer = 0;
              p.moving = false;
              if (p.pendingAction && d < 95) {
                const act = p.pendingAction;
                p.pendingAction = null;
                act();
              } else {
                p.pendingAction = null;
              }
            }
          } else {
            p.stuckTimer = 0;
            p.moving = true;
          }
        }
      } else {
        p.stuckTimer = 0;
        p.moving = false;
      }

      if (p.moving) {
        p.bobPhase += dt * 11;
        p.footstepAccum += dt;
        if (p.footstepAccum > 0.34 && p.hopY <= 1) {
          p.footstepAccum = 0;
          const onWood = isOnWoodSurface(z.id, p.px / z.width, p.py / z.height);
          if (s.hasStarted) {
            pondfolkAmbience.playFootstep(s.soundEnabled, onWood, false);
          }
          // Subtle footpath dust specks behind webbed feet on dirt/meadow paths
          if (!onWood && z.id !== 'player_cottage') {
            const sx = (p.px / z.width) * W;
            const sy = (p.py / z.height) * H;
            for (let k = 0; k < 2; k++) {
              dustRef.current.push({
                x: sx + (p.facingRight ? -6 : 6) + (Math.random() - 0.5) * 6,
                y: sy - 1 + (Math.random() - 0.5) * 3,
                vx: (p.facingRight ? -12 : 12) + (Math.random() - 0.5) * 8,
                vy: -8 - Math.random() * 8,
                age: 0,
                maxAge: 0.45 + Math.random() * 0.2,
                size: 2.5 + Math.random() * 2.5,
              });
            }
          }
        }
      } else {
        p.bobPhase += dt * 2.2;
      }

      if (p.hopY > 0 || p.hopVel !== 0) {
        p.hopY += p.hopVel * dt;
        p.hopVel -= 820 * dt;
        if (p.hopY <= 0) {
          p.hopY = 0;
          p.hopVel = 0;
          ripplesRef.current.push({
            x: (p.px / z.width) * W,
            y: (p.py / z.height) * H,
            age: 0,
            maxAge: 0.5,
            color: '#F5E7BC',
          });
        }
      }
      p.croakTimer = Math.max(0, p.croakTimer - dt);

      // Tactile Golden Dewdrop foraging auto-pickup with celebratory sparkle burst
      if (s.hasStarted && !locked) {
        const pnxNow = p.px / z.width;
        const pnyNow = p.py / z.height;
        const zoneDrops = ZONE_DEWDROPS[z.id] || [];
        for (const dd of zoneDrops) {
          if (s.collectedDewdrops.includes(dd.id)) continue;
          if (Math.hypot(pnxNow - dd.nx, pnyNow - dd.ny) < 0.055) {
            s.collectDewdrop(dd.id);
            const sx = dd.nx * W;
            const sy = dd.ny * H;
            ripplesRef.current.push({
              x: sx,
              y: sy,
              age: 0,
              maxAge: 0.72,
              color: '#FFD96A',
            });
            for (let k = 0; k < 12; k++) {
              const ang = (k / 12) * Math.PI * 2 + Math.random() * 0.3;
              const spd = 42 + Math.random() * 68;
              sparklesRef.current.push({
                x: sx,
                y: sy,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 28,
                age: 0,
                maxAge: 0.6 + Math.random() * 0.35,
                size: 2.5 + Math.random() * 3.5,
                color: k % 2 === 0 ? '#FFE684' : '#FFF7D6',
              });
            }
          }
        }
      }

      // Ground-constrained NPC wander / Yoda follow
      npcsRef.current.forEach((n) => {
        if (z.id === 'birthday_clearing') {
          const sp = BIRTHDAY_SPOTS_NORM[n.id];
          if (sp) {
            const [bx, by] = clampToWalkable('birthday_clearing', sp[0], sp[1]);
            n.x = bx * z.width;
            n.y = by * z.height;
          }
          n.walkBlend = 0;
          return;
        }
        if (n.id === 'npc_yoda' && !z.isIndoor && z.id !== 'hollow_tree') {
          const desired = clampToWalkable(z.id, p.px / z.width - 0.055, p.py / z.height + 0.015);
          const tx = desired[0] * z.width;
          const ty = desired[1] * z.height;
          const dx = tx - n.x;
          const dy = ty - n.y;
          const d = Math.hypot(dx, dy);
          if (d > 26 && d < z.width * 0.48) {
            const step = Math.min(d, 148 * dt);
            const [wx, wy] = resolveWalkStep(
              z.id,
              n.x / z.width,
              n.y / z.height,
              (n.x + (dx / d) * step) / z.width,
              (n.y + (dy / d) * step) / z.height
            );
            n.x = wx * z.width;
            n.y = wy * z.height;
            n.facingX = dx;
            n.walkBlend = 1;
          } else if (d >= z.width * 0.48) {
            // Keep Yoda nearby on valid ground after big zone transitions
            n.x = tx;
            n.y = ty;
            n.walkBlend = 0;
          } else {
            n.walkBlend = 0;
          }
        } else {
          // Live schedule routing based on current TimePhase
          const slot = getNpcCurrentSlot(n.id, s.timePhase, n.zone);
          if (slot.zone !== z.id) {
            n.walkBlend = 0;
            return;
          }
          const [schedNx, schedNy] = clampToWalkable(z.id, slot.nx, slot.ny);
          const schedX = schedNx * z.width;
          const schedY = schedNy * z.height;
          if (n.zone !== slot.zone || Math.hypot(n.homeX - schedX, n.homeY - schedY) > 65) {
            n.zone = slot.zone;
            n.homeX = schedX;
            n.homeY = schedY;
            n.x = schedX;
            n.y = schedY;
            n.targetX = schedX;
            n.targetY = schedY;
          }
          n.pauseTimer -= dt;
          if (n.pauseTimer <= 0) {
            const ang = Math.random() * Math.PI * 2;
            const r = Math.random() * 0.036;
            const candNx = n.homeX / z.width + Math.cos(ang) * r;
            const candNy = n.homeY / z.height + Math.sin(ang) * r;
            const [safeNx, safeNy] = isPointWalkable(z.id, candNx, candNy)
              ? [candNx, candNy]
              : clampToWalkable(z.id, n.homeX / z.width, n.homeY / z.height);
            n.targetX = safeNx * z.width;
            n.targetY = safeNy * z.height;
            n.pauseTimer = 3.2 + Math.random() * 3.8;
          }
          const dx = n.targetX - n.x;
          const dy = n.targetY - n.y;
          const d = Math.hypot(dx, dy);
          if (d > 8) {
            const [wx, wy] = resolveWalkStep(
              z.id,
              n.x / z.width,
              n.y / z.height,
              (n.x + (dx / d) * 30 * dt) / z.width,
              (n.y + (dy / d) * 30 * dt) / z.height
            );
            n.x = wx * z.width;
            n.y = wy * z.height;
            n.facingX = dx;
            n.walkBlend = 1;
          } else {
            n.walkBlend = 0;
          }
        }
      });

      // Smooth 2.5D tilt follow
      const c = camRef.current;
      c.rx += (c.targetRx - c.rx) * Math.min(1, dt * 5.2);
      c.ry += (c.targetRy - c.ry) * Math.min(1, dt * 5.2);
      c.zoom += (c.targetZoom - c.zoom) * Math.min(1, dt * 6);
      const panX = ((p.px / z.width) - 0.5) * -28;
      const panY = ((p.py / z.height) - 0.5) * -18;

      // Render 2D Atmosphere Canvas (weather petals/leaves/snow, hearth glow, steam wisps, ripples)
      ctx.clearRect(0, 0, W, H);
      syncSeasonColors(s.season);

      // Sunbeams gently slanting through indoor cottage windows
      if (z.isIndoor) {
        const beamGrad = ctx.createLinearGradient(W * 0.45, 0, W * 0.65, H * 0.85);
        beamGrad.addColorStop(0, 'rgba(255, 244, 198, 0.16)');
        beamGrad.addColorStop(0.6, 'rgba(255, 238, 178, 0.05)');
        beamGrad.addColorStop(1, 'rgba(255, 238, 178, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(W * 0.36, 0);
        ctx.lineTo(W * 0.62, 0);
        ctx.lineTo(W * 0.78, H * 0.9);
        ctx.lineTo(W * 0.28, H * 0.9);
        ctx.closePath();
        ctx.fill();

        // Warm flickering hearth firelight + rising kettle steam wisps
        if (interiorFlagsRef.current.hearthLit && (z.id === 'player_cottage' || z.id === 'yoda_cottage')) {
          const hx = z.id === 'player_cottage' ? W * 0.2 : W * 0.22;
          const hy = W > 800 ? H * 0.6 : H * 0.58;
          const flicker = 0.24 + Math.sin(elapsed * 9.5) * 0.045 + Math.cos(elapsed * 14.3) * 0.03;
          const hGrad = ctx.createRadialGradient(hx, hy, 12, hx, hy, Math.min(W, H) * 0.34);
          hGrad.addColorStop(0, `rgba(255, 176, 72, ${flicker})`);
          hGrad.addColorStop(0.5, `rgba(255, 132, 48, ${(flicker * 0.42).toFixed(3)})`);
          hGrad.addColorStop(1, 'rgba(255, 120, 40, 0)');
          ctx.fillStyle = hGrad;
          ctx.fillRect(0, 0, W, H);

          // Steam wisps drifting gently from kettle spout / teacup
          steamWisps.forEach((sw) => {
            sw.age = (sw.age + dt) % 2.4;
            const t = sw.age / 2.4;
            const sx = (z.id === 'player_cottage' ? W * 0.47 : hx + 18) + sw.offsetX + Math.sin(t * 5 + sw.size) * 10;
            const sy = (z.id === 'player_cottage' ? H * 0.57 : hy - 14) - t * 62;
            const op = (1 - t) * 0.32;
            ctx.fillStyle = `rgba(255, 250, 238, ${op.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, sw.size * (0.65 + t * 1.15), 0, Math.PI * 2);
            ctx.fill();
          });
        }
      } else {
        // Warm glowing amber cottage windows in village during Dusk & Starlight
        if (z.id === 'village' && (s.timeOfDay > 0.62 || s.timeOfDay < 0.16)) {
          const wGlow =
            s.timeOfDay > 0.78 || s.timeOfDay < 0.12
              ? 0.48 + Math.sin(elapsed * 2.3) * 0.04
              : clamp((s.timeOfDay - 0.62) / 0.16, 0, 1) * 0.42;
          VILLAGE_GLOW_WINDOWS.forEach((win) => {
            const wx = win.nx * W;
            const wy = win.ny * H;
            const wg = ctx.createRadialGradient(wx, wy, 2, wx, wy, win.r * 1.45);
            wg.addColorStop(0, `rgba(255, 224, 138, ${wGlow.toFixed(3)})`);
            wg.addColorStop(0.55, `rgba(244, 174, 78, ${(wGlow * 0.36).toFixed(3)})`);
            wg.addColorStop(1, 'rgba(244, 174, 78, 0)');
            ctx.fillStyle = wg;
            ctx.beginPath();
            ctx.arc(wx, wy, win.r * 1.45, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Gentle curling chimney woodsmoke wisps in Pondfolk Village
        if (z.id === 'village') {
          chimneyRef.current.forEach((cp) => {
            cp.age += dt;
            if (cp.age >= cp.maxAge) {
              cp.age = 0;
              cp.drift = (Math.random() - 0.5) * 14;
            }
            const t = cp.age / cp.maxAge;
            const [cnx, cny] = VILLAGE_CHIMNEYS[cp.chimneyIdx];
            const sx = cnx * W + t * 34 + Math.sin(t * 4.5 + cp.chimneyIdx) * 8 + cp.drift * t;
            const sy = cny * H - t * 68;
            const op = Math.sin(t * Math.PI) * (s.season === 'winter' ? 0.34 : 0.22);
            ctx.fillStyle = `rgba(248, 243, 232, ${op.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, cp.size * (0.65 + t * 1.45), 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Gentle water shimmer glints + live raindrop ripples inside ponds
        z.waterPonds.forEach((pond) => {
          const cx = (pond.x / z.width) * W;
          const cy = (pond.y / z.height) * H;
          const rx = (pond.rx / z.width) * W;
          const ry = (pond.ry / z.height) * H;
          for (let i = 0; i < 6; i++) {
            const ang = elapsed * 0.45 + i * 1.05;
            const gx = cx + Math.cos(ang) * rx * 0.55;
            const gy = cy + Math.sin(ang * 1.3) * ry * 0.42;
            const pulse = 0.25 + 0.35 * Math.sin(elapsed * 3.1 + i * 2.1);
            ctx.fillStyle = `rgba(255, 254, 240, ${pulse.toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(gx, gy, 7, 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          if (s.weather === 'rain' || s.weather === 'drizzle') {
            const ringCount = s.weather === 'rain' ? 5 : 2;
            for (let k = 0; k < ringCount; k++) {
              const t = (elapsed * 1.4 + k * 0.37) % 1;
              const px = cx + Math.sin(k * 2.7 + Math.floor(elapsed + k)) * rx * 0.62;
              const py = cy + Math.cos(k * 1.9 + Math.floor(elapsed + k)) * ry * 0.54;
              ctx.save();
              ctx.strokeStyle = 'rgba(232, 246, 252, 0.55)';
              ctx.lineWidth = 1.1;
              ctx.globalAlpha = 1 - t;
              ctx.beginPath();
              ctx.ellipse(px, py, 3 + t * 14, 1.5 + t * 6, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }
        });

        // Volumetric seasonal weather particles (petals, pollen/fireflies, autumn leaves, snow)
        particles.forEach((pt) => {
          const fall = s.season === 'winter' ? 1.15 : s.season === 'summer' ? 0.28 : 0.85;
          pt.y += pt.speedY * fall * dt;
          pt.x += (pt.speedX + Math.sin(elapsed * 1.1 + pt.phase) * (s.season === 'autumn' ? 28 : 14)) * dt;
          pt.rot += pt.rotSpeed * dt;
          if (pt.y > H + 16) {
            pt.y = -12;
            pt.x = Math.random() * W;
          }
          if (pt.x > W + 16) pt.x = -12;
          if (pt.x < -16) pt.x = W + 12;

          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          if (s.season === 'summer') {
            const glow = 0.45 + 0.4 * Math.sin(elapsed * 3.2 + pt.phase);
            ctx.fillStyle = pt.color;
            ctx.globalAlpha = glow;
            ctx.beginPath();
            ctx.arc(0, 0, pt.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          } else if (s.season === 'winter') {
            ctx.fillStyle = pt.color;
            ctx.globalAlpha = 0.82;
            ctx.beginPath();
            ctx.arc(0, 0, pt.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = pt.color;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });

        // Dynamic Weather Overlays (rain streaks, drizzle, misty fog, glowing fireflies)
        if (s.weather === 'rain' || s.weather === 'drizzle') {
          const dropCount = s.weather === 'rain' ? 95 : 42;
          const len = s.weather === 'rain' ? 20 : 11;
          ctx.save();
          ctx.strokeStyle = s.weather === 'rain' ? 'rgba(218, 236, 248, 0.56)' : 'rgba(225, 240, 248, 0.36)';
          ctx.lineWidth = s.weather === 'rain' ? 1.4 : 1.0;
          ctx.beginPath();
          for (let r = 0; r < dropCount; r++) {
            const rx = ((r * 137.5 + elapsed * 185) % (W + 120)) - 60;
            const ry = ((r * 91.3 + elapsed * (s.weather === 'rain' ? 680 : 390)) % (H + 80)) - 40;
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 5, ry + len);
          }
          ctx.stroke();
          ctx.restore();
          // Cool misty rainwater wash
          ctx.fillStyle = s.weather === 'rain' ? 'rgba(42, 66, 84, 0.14)' : 'rgba(92, 118, 134, 0.08)';
          ctx.fillRect(0, 0, W, H);
        } else if (s.weather === 'fog') {
          const drift = Math.sin(elapsed * 0.25) * 35;
          const fogGrad = ctx.createLinearGradient(0, H * 0.35, 0, H);
          fogGrad.addColorStop(0, 'rgba(244, 240, 228, 0)');
          fogGrad.addColorStop(0.6, 'rgba(242, 236, 222, 0.28)');
          fogGrad.addColorStop(1, 'rgba(235, 228, 212, 0.42)');
          ctx.fillStyle = fogGrad;
          ctx.fillRect(drift * 0.3, 0, W, H);
        } else if (s.weather === 'fireflies') {
          for (let f = 0; f < 22; f++) {
            const fx = ((f * 173 + Math.sin(elapsed * 0.7 + f) * 55) % W + W) % W;
            const fy = ((f * 119 + Math.cos(elapsed * 0.55 + f * 1.4) * 38) % (H * 0.85) + H * 0.08);
            const g = 0.35 + 0.6 * Math.sin(elapsed * 2.8 + f * 1.7);
            const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 14);
            fg.addColorStop(0, `rgba(255, 248, 185, ${g.toFixed(3)})`);
            fg.addColorStop(1, 'rgba(255, 210, 90, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(fx, fy, 14, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Ground click & hop ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.age += dt;
        const t = rp.age / rp.maxAge;
        if (t >= 1) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = (1 - t) * 0.72;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, 12 + t * 44, 5 + t * 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Soft footpath dust puffs behind walking webbed feet
      for (let i = dustRef.current.length - 1; i >= 0; i--) {
        const dp = dustRef.current[i];
        dp.age += dt;
        const t = dp.age / dp.maxAge;
        if (t >= 1) {
          dustRef.current.splice(i, 1);
          continue;
        }
        dp.x += dp.vx * dt;
        dp.y += dp.vy * dt;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.34;
        ctx.fillStyle = '#E8DAB8';
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, dp.size * (0.8 + t * 0.7), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Subtle hand-inked destination ring on active click-to-walk target
      if (p.targetPx !== null && p.targetPy !== null) {
        const tx = (p.targetPx / z.width) * W;
        const ty = (p.targetPy / z.height) * H;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5.2);
        ctx.save();
        ctx.strokeStyle = 'rgba(74, 56, 40, 0.58)';
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.ellipse(tx, ty, 11 + pulse * 3, 4.5 + pulse * 1.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(255, 245, 214, 0.8)';
        ctx.beginPath();
        ctx.moveTo(tx - 4, ty);
        ctx.lineTo(tx + 4, ty);
        ctx.moveTo(tx, ty - 2);
        ctx.lineTo(tx, ty + 2);
        ctx.stroke();
        ctx.restore();
      }

      // Golden dewdrop sparkle burst particles
      for (let i = sparklesRef.current.length - 1; i >= 0; i--) {
        const sp = sparklesRef.current[i];
        sp.age += dt;
        const t = sp.age / sp.maxAge;
        if (t >= 1) {
          sparklesRef.current.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 90 * dt;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.95;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (1 - t * 0.55), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Throttle React DOM updates (~20Hz) for ultra-smooth standees, parallax & labels
      uiTimer += dt;
      if (uiTimer > 0.048) {
        uiTimer = 0;
        setCamTransform({ rx: c.rx, ry: c.ry, panX, panY, zoom: c.zoom });
        setStandeeTick((t) => (t + 1) % 100000);

        const spots = buildHotspots(z);
        const pxScreen = (p.px / z.width) * W;
        const pyScreen = (p.py / z.height) * H;
        let best: StageHotspot | null = null;
        let bestD = Infinity;
        spots.forEach((sp) => {
          const d = Math.hypot(pxScreen - sp.nx * W, pyScreen - sp.ny * H);
          if (d < sp.radiusPx + 45 && d < bestD) {
            bestD = d;
            best = sp;
          }
        });
        const key = best ? (best as StageHotspot).id : '';
        if (key !== nearestKey) {
          nearestKey = key;
          setNearestId(key);
          if (best) {
            const b = best as StageHotspot;
            onNearestChange({
              x: b.nx * z.width,
              y: b.ny * z.height,
              label: b.kind === 'npc' ? `Talk · ${b.label}` : b.label,
            });
          } else {
            onNearestChange(null);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', resize);
      pondfolkAmbience.stop();
    };
  }, [buildHotspots, inputBridgeRef, onNearestChange, triggerZoneChange]);

  // Compute live clickable hotspots & visible illustrated standees
  const hotspots = useMemo(() => buildHotspots(zone), [buildHotspots, zone, standeeTick, hearthLit, lampsLit]);
  const visibleNpcs = useMemo(
    () =>
      npcsRef.current.filter((n) => {
        if (zone.id === 'birthday_clearing') return true;
        if (n.id === 'npc_yoda') return !zone.isIndoor && zone.id !== 'hollow_tree';
        return getNpcCurrentSlot(n.id, game.timePhase, n.zone).zone === zone.id;
      }),
    [zone.id, zone.isIndoor, game.timePhase, standeeTick]
  );

  const p = playerPosRef.current;
  const pLeftPct = clamp((p.px / zone.width) * 100, 6, 94);
  const pTopPct = clamp((p.py / zone.height) * 100, 14, 95);
  const pBobPx = p.moving ? Math.abs(Math.sin(p.bobPhase)) * 7 : Math.sin(p.bobPhase) * 1.8;
  const pWaddleDeg = p.moving && p.hopY <= 1 ? Math.sin(p.bobPhase) * 3.2 : 0;
  const pCroakScale = p.croakTimer > 0 ? 1.1 : 1;
  const pStretchY = p.hopY > 8 ? 1.06 : p.moving ? 0.99 + Math.abs(Math.sin(p.bobPhase)) * 0.03 : 1;
  const pSquashX = p.hopY > 8 ? 0.95 : 1;

  const isIndoor = Boolean(zone.isIndoor);
  const backdropFilter = getBackdropFilter(game.season, game.timeOfDay, isIndoor, hearthLit, lampsLit);
  const tintOverlay = getTimeTintOverlay(game.season, game.timeOfDay, isIndoor, hearthLit);
  const characterFilter = isIndoor
    ? !hearthLit && !lampsLit
      ? 'brightness(0.76) saturate(0.84)'
      : hearthLit && !lampsLit
      ? 'brightness(0.92) sepia(0.14) saturate(1.06)'
      : undefined
    : game.timePhase === 'Starlight'
    ? 'brightness(0.76) saturate(0.82)'
    : game.timePhase === 'Dusk'
    ? 'brightness(0.94) sepia(0.15) saturate(1.04)'
    : game.season === 'winter'
    ? 'brightness(1.02) saturate(0.86)'
    : undefined;
  const outfitCutoutKey = getOutfitCutoutKey(game.equippedOutfit);
  const playerCutoutUrl =
    cutoutUrls[outfitCutoutKey] ||
    getCachedPipOutfitUrl(game.equippedOutfit) ||
    cutoutUrls.player ||
    getCachedFrogCutoutUrl('player');

  // Realistic house-to-frog height scaling + subtle 2.5D vertical perspective depth
  const getFrogHeightPx = (topPct: number, isPlayer: boolean) => {
    const depthT = clamp((topPct - 18) / 70, 0, 1);
    if (isIndoor) {
      return Math.round((isPlayer ? 104 : 98) + depthT * 36);
    }
    const base = zone.id === 'village' ? 44 : zone.id === 'great_lookout' ? 54 : 50;
    const range = zone.id === 'village' ? 30 : 28;
    return Math.round(base + (isPlayer ? 4 : 0) + depthT * range);
  };
  const playerHeightPx = getFrogHeightPx(pTopPct, true);
  const playerShadowW = Math.round(playerHeightPx * 0.48);
  const playerShadowH = Math.max(6, Math.round(playerHeightPx * 0.11));
  const shadowDir = getShadowOffset(game.timeOfDay, isIndoor);
  const isNearPondShore = (nx: number, ny: number) =>
    zone.waterPonds.some((pond) => {
      const dx = (nx - pond.x / zone.width) / (pond.rx / zone.width + 0.045);
      const dy = (ny - pond.y / zone.height) / (pond.ry / zone.height + 0.06);
      return dx * dx + dy * dy < 1.3 && ny <= pond.y / zone.height + pond.ry / zone.height * 0.35;
    });
  const walkToAndRun = (nx: number, ny: number, action: () => void, reachDist = 0.12) => {
    const pnxNow = playerPosRef.current.px / zone.width;
    const pnyNow = playerPosRef.current.py / zone.height;
    if (Math.hypot(pnxNow - nx, pnyNow - ny) <= reachDist) {
      action();
      return;
    }
    const [safeNx, safeNy] = clampToWalkable(zone.id, nx, ny);
    playerPosRef.current.targetPx = safeNx * zone.width;
    playerPosRef.current.targetPy = safeNy * zone.height;
    playerPosRef.current.stuckTimer = 0;
    playerPosRef.current.pendingAction = action;
  };

  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pondfolkAmbience.unlock();
    camRef.current.dragging = true;
    camRef.current.dragMoved = false;
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
  };

  const guideWispTarget = useMemo((): [number, number] | null => {
    if (zone.id === 'player_cottage' && !game.completedStoryScenes.includes('cottage_key_claimed')) {
      const kPt = HOTSPOT_COORDS.pc_welcome_table;
      return kPt ? [kPt[0], kPt[1]] : null;
    }
    const nextBoat = PAPER_BOATS.find(
      (b) =>
        b.location === zone.id &&
        !game.discoveredBoats.includes(b.id) &&
        PaperBoatManager.isBoatUnlocked(b.id, game).unlocked
    );
    if (nextBoat && BOAT_COORDS[nextBoat.id]) {
      return [BOAT_COORDS[nextBoat.id][0], BOAT_COORDS[nextBoat.id][1]];
    }
    return null;
  }, [zone.id, game.completedStoryScenes, game.discoveredBoats, game.unlockedLocations]);

  const onStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const moved = camRef.current.dragMoved;
    camRef.current.dragging = false;
    camRef.current.dragMoved = false;
    if (moved) return;
    if (game.showMainMenu || game.activeModal || game.dialogue) return;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const rect = stageRef.current?.getBoundingClientRect();
    const clickNx = rect ? (e.clientX - rect.left) / rect.width : e.clientX / W;
    const clickNy = rect ? (e.clientY - rect.top) / rect.height : e.clientY / H;

    // Clamp clicked point (roofs, sky, walls, pond water, tables) to the nearest real walkable ground!
    const [safeNx, safeNy] = clampToWalkable(zone.id, clickNx, clickNy);
    playerPosRef.current.targetPx = safeNx * zone.width;
    playerPosRef.current.targetPy = safeNy * zone.height;
    playerPosRef.current.pendingAction = null;
    playerPosRef.current.stuckTimer = 0;
    const rippleX = rect ? rect.left + safeNx * rect.width : safeNx * W;
    const rippleY = rect ? rect.top + safeNy * rect.height : safeNy * H;
    ripplesRef.current.push({
      x: rippleX,
      y: rippleY,
      age: 0,
      maxAge: 0.65,
      color: '#F5C445',
    });
  };

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-[#2C221A] select-none"
      onPointerDown={onStagePointerDown}
      onPointerUp={onStagePointerUp}
    >
      {/* 2.5D Perspective Parallax Illustrated Storybook Stage */}
      <div
        className="w-full h-full will-change-transform transition-transform duration-75 ease-out"
        style={{
          perspective: '1300px',
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          ref={stageRef}
          className="relative w-full h-full will-change-transform"
          style={{
            transform: `scale(${camTransform.zoom.toFixed(3)}) translate3d(${camTransform.panX.toFixed(1)}px, ${camTransform.panY.toFixed(1)}px, 0) rotateX(${camTransform.rx.toFixed(2)}deg) rotateY(${camTransform.ry.toFixed(2)}deg)`,
            transformOrigin: 'center center',
          }}
        >
          {/* Full-resolution Beatrix Potter hand-painted backdrop */}
          <img
            src={zoneArt.src}
            alt={zoneArt.alt}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-[filter] duration-700"
            style={{ filter: backdropFilter }}
          />

          {/* Seasonal & Time-of-Day Watercolor Wash Overlay */}
          <div
            className="pointer-events-none absolute inset-0 transition-colors duration-700"
            style={{ backgroundColor: tintOverlay }}
          />

          {/* Live Hand-Inked Watercolour House Customisation inside Player Cottage */}
          {zone.id === 'player_cottage' && (
            <>
              <div
                className="pointer-events-none absolute inset-0 transition-colors duration-500"
                style={{
                  backgroundColor:
                    COTTAGE_WALLPAPERS.find((w) => w.id === game.cottageCustom.wallpaper)?.overlayTint ||
                    'transparent',
                }}
              />
              <CottageRugArt rugId={game.cottageCustom.rug} />
              <CottageDecorArt decorId={game.cottageCustom.decor} timePhase={game.timePhase} />
            </>
          )}

          {/* Hidden Interactive Secrets tucked subtly onto painted scenery */}
          {!game.showMainMenu &&
            !game.activeModal &&
            !game.dialogue &&
            HIDDEN_SECRETS.filter(
              (sec) => sec.zone === zone.id && !game.discoveredSecrets.includes(sec.id)
            ).map((sec) => (
              <button
                key={sec.id}
                type="button"
                aria-label={`Inspect hidden ${sec.label}`}
                title="Something glints here..."
                onPointerUp={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  pondfolkAmbience.unlock();
                  walkToAndRun(sec.nx, sec.ny, () => game.discoverSecret(sec.id), 0.16);
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center cursor-pointer focus:outline-none z-[965]"
                style={{ left: `${sec.nx * 100}%`, top: `${sec.ny * 100}%` }}
              >
                <svg viewBox="0 0 20 20" className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:scale-125 transition-all">
                  <path
                    d="M10 1 L12 8 L19 10 L12 12 L10 19 L8 12 L1 10 L8 8 Z"
                    fill="#FFF4BE"
                    stroke="#A67622"
                    strokeWidth="1.2"
                  />
                </svg>
              </button>
            ))}

          {/* Collectible Golden Pond Dewdrops locked to exact walkable paths */}
          {!game.showMainMenu &&
            !game.activeModal &&
            !game.dialogue &&
            (ZONE_DEWDROPS[zone.id] || [])
              .filter((dd) => !game.collectedDewdrops.includes(dd.id))
              .map((dd, idx) => {
                const ddFrogH = getFrogHeightPx(dd.ny * 100, false);
                const ddH = Math.max(10, Math.min(18, Math.round(ddFrogH * 0.22)));
                const ddW = Math.round(ddH * 0.82);
                const bobY = Math.sin(standeeTick * 0.14 + idx * 1.4) * 2.5;
                const pulse = 0.88 + 0.12 * Math.sin(standeeTick * 0.2 + idx * 0.9);
                return (
                  <button
                    key={dd.id}
                    type="button"
                    aria-label="Collect Golden Dewdrop"
                    onClick={(e) => {
                      e.stopPropagation();
                      pondfolkAmbience.unlock();
                      const [safeNx, safeNy] = clampToWalkable(zone.id, dd.nx, dd.ny);
                      const pnxNow = playerPosRef.current.px / zone.width;
                      const pnyNow = playerPosRef.current.py / zone.height;
                      const triggerBurst = () => {
                        stateRef.current.collectDewdrop(dd.id);
                        const rect = stageRef.current?.getBoundingClientRect();
                        const sx = rect ? rect.left + dd.nx * rect.width : dd.nx * window.innerWidth;
                        const sy = rect ? rect.top + dd.ny * rect.height : dd.ny * window.innerHeight;
                        ripplesRef.current.push({ x: sx, y: sy, age: 0, maxAge: 0.72, color: '#FFD96A' });
                        for (let k = 0; k < 12; k++) {
                          const ang = (k / 12) * Math.PI * 2 + Math.random() * 0.3;
                          const spd = 42 + Math.random() * 68;
                          sparklesRef.current.push({
                            x: sx,
                            y: sy,
                            vx: Math.cos(ang) * spd,
                            vy: Math.sin(ang) * spd - 28,
                            age: 0,
                            maxAge: 0.6 + Math.random() * 0.35,
                            size: 2.5 + Math.random() * 3.5,
                            color: k % 2 === 0 ? '#FFE684' : '#FFF7D6',
                          });
                        }
                      };
                      if (Math.hypot(pnxNow - dd.nx, pnyNow - dd.ny) < 0.1) {
                        triggerBurst();
                      } else {
                        playerPosRef.current.targetPx = safeNx * zone.width;
                        playerPosRef.current.targetPy = safeNy * zone.height;
                        playerPosRef.current.stuckTimer = 0;
                        playerPosRef.current.pendingAction = triggerBurst;
                      }
                    }}
                    className="group absolute -translate-x-1/2 -translate-y-full cursor-pointer focus:outline-none p-2.5"
                    style={{
                      left: `${dd.nx * 100}%`,
                      top: `${dd.ny * 100}%`,
                      zIndex: Math.round(dd.ny * 1000) - 1,
                    }}
                  >
                    <div className="relative flex flex-col items-center pointer-events-none">
                      <div
                        className="absolute bottom-0 rounded-full bg-[#FFD96A]/45 blur-[2px]"
                        style={{ width: `${ddW + 2}px`, height: '4px', opacity: pulse }}
                      />
                      <svg
                        viewBox="0 0 18 22"
                        className="transition-transform duration-150 group-hover:scale-125 drop-shadow-[0_0_6px_rgba(255,214,96,0.85)]"
                        style={{
                          width: `${ddW}px`,
                          height: `${ddH}px`,
                          transform: `translateY(${bobY.toFixed(1)}px) scale(${pulse.toFixed(2)})`,
                        }}
                      >
                        <path
                          d="M9 1.5C9 1.5 2.5 9.2 2.5 13.8C2.5 17.5 5.4 20.5 9 20.5C12.6 20.5 15.5 17.5 15.5 13.8C15.5 9.2 9 1.5 9 1.5Z"
                          fill="#FFF5BE"
                          stroke="#C88E26"
                          strokeWidth="1.4"
                        />
                        <circle cx="6.8" cy="13.2" r="1.4" fill="#FFFFFF" opacity="0.88" />
                      </svg>
                    </div>
                  </button>
                );
              })}

          {/* Subtle Golden Guiding Firefly Wisp gently orbiting active clue or next paper boat */}
          {!game.showMainMenu && !game.activeModal && !game.dialogue && guideWispTarget && (
            <div
              className="pointer-events-none absolute"
              style={{
                left: `calc(${guideWispTarget[0] * 100}% + ${(Math.cos(standeeTick * 0.1) * 18).toFixed(1)}px)`,
                top: `calc(${guideWispTarget[1] * 100}% + ${(-18 + Math.sin(standeeTick * 0.16) * 8).toFixed(1)}px)`,
                zIndex: 970,
              }}
            >
              <div className="relative -translate-x-1/2 -translate-y-1/2">
                <div className="w-7 h-7 rounded-full bg-[#FFE37A]/32 blur-[5px]" />
                <div className="absolute inset-0 m-auto w-2 h-2 rounded-full bg-[#FFFDF0] shadow-[0_0_8px_#FFD659]" />
              </div>
            </div>
          )}

          {/* Full-Body Illustrated Frog NPCs Scaled Realistically to Houses & Rooms */}
          {!game.showMainMenu &&
            visibleNpcs.map((n) => {
              const variantKey = n.variant.replace(/^npc_/, '');
              const cutoutUrl = cutoutUrls[variantKey] || getCachedFrogCutoutUrl(variantKey);
              if (!cutoutUrl) return null;
              const npcNx = n.x / zone.width;
              const npcNy = n.y / zone.height;
              const leftPct = clamp(npcNx * 100, 7, 93);
              const topPct = clamp(npcNy * 100, 18, 95);
              const hPx = getFrogHeightPx(topPct, false);
              const showReflect = !isIndoor && isNearPondShore(npcNx, npcNy);
              const npcBob =
                n.walkBlend > 0.1
                  ? Math.abs(Math.sin(standeeTick * 0.42 + n.idlePhase)) * 3.5
                  : Math.sin(standeeTick * 0.14 + n.idlePhase) * 1.2;
              const npcWaddle =
                n.walkBlend > 0.1 ? Math.sin(standeeTick * 0.42 + n.idlePhase) * 2.2 : 0;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    pondfolkAmbience.unlock();
                    walkToAndRun(npcNx, npcNy, () => game.interactWithNpc(n.id), 0.13);
                  }}
                  className="group absolute -translate-x-1/2 -translate-y-full flex flex-col items-center overflow-visible cursor-pointer focus:outline-none"
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    zIndex: Math.round(topPct * 10),
                  }}
                  title={`Talk to ${n.name}`}
                >
                  <div className="relative flex flex-col items-center overflow-visible">
                    {/* Faint pond shoreline watercolor reflection */}
                    {showReflect && (
                      <img
                        src={cutoutUrl}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none absolute top-[94%] left-1/2 -translate-x-1/2 w-auto max-w-none object-contain opacity-18 blur-[1.2px] select-none"
                        style={{
                          height: `${Math.round(hPx * 0.6)}px`,
                          transform: `translateX(-50%) scaleY(-0.55) ${n.facingX < -2 ? 'scaleX(-1)' : ''}`,
                          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)',
                          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)',
                        }}
                      />
                    )}
                    {/* Directional time-of-day cast ground shadow */}
                    <div
                      className="pointer-events-none absolute -bottom-0.5 left-1/2 rounded-full blur-[2px] transition-all duration-700"
                      style={{
                        width: `${Math.round(hPx * 0.48)}px`,
                        height: `${Math.max(5, Math.round(hPx * 0.1))}px`,
                        backgroundColor: `rgba(${shadowDir.tint}, ${shadowDir.alpha})`,
                        transform: `translate(calc(-50% + ${shadowDir.dx}px), ${shadowDir.dy}px)`,
                      }}
                    />
                    <div
                      className="relative z-10 origin-bottom transition-transform duration-150 group-hover:scale-105 group-hover:-translate-y-0.5"
                      style={{
                        transform: `translateY(${-npcBob}px) rotate(${npcWaddle.toFixed(1)}deg) ${
                          n.facingX < -2 ? 'scaleX(-1)' : ''
                        }`,
                        filter: characterFilter,
                      }}
                    >
                      <img
                        src={cutoutUrl}
                        alt={n.name}
                        draggable={false}
                        className="w-auto max-w-none object-contain object-bottom pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(44,30,18,0.22)]"
                        style={{ height: `${hPx}px` }}
                      />
                    </div>
                  </div>
                  <div
                    className={`mt-1 px-2 py-0.5 pondfolk-nameplate font-serif text-[10px] font-medium whitespace-nowrap transition-opacity duration-150 pointer-events-none ${
                      nearestId === n.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {n.name}
                  </div>
                </button>
              );
            })}

          {/* Player Frog (Pip) Full-Body Illustrated Character With Live Outfit Swap */}
          {!game.showMainMenu && playerCutoutUrl && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full flex flex-col items-center overflow-visible"
              style={{
                left: `${pLeftPct}%`,
                top: `${pTopPct}%`,
                zIndex: Math.round(pTopPct * 10) + 2,
              }}
            >
              <div className="relative flex flex-col items-center overflow-visible">
                {!isIndoor && isNearPondShore(p.px / zone.width, p.py / zone.height) && (
                  <img
                    src={playerCutoutUrl}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute top-[94%] left-1/2 w-auto max-w-none object-contain opacity-20 blur-[1.2px] select-none"
                    style={{
                      height: `${Math.round(playerHeightPx * 0.6)}px`,
                      transform: `translateX(-50%) scaleY(-0.55) scaleX(${p.facingRight ? 1 : -1})`,
                      maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)',
                      WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)',
                    }}
                  />
                )}
                <div
                  className="pointer-events-none absolute -bottom-0.5 left-1/2 rounded-full blur-[2px] transition-all"
                  style={{
                    width: `${Math.max(18, playerShadowW - p.hopY * 0.2)}px`,
                    height: `${playerShadowH}px`,
                    backgroundColor: `rgba(${shadowDir.tint}, ${Math.max(0.14, shadowDir.alpha - p.hopY * 0.004)})`,
                    transform: `translate(calc(-50% + ${shadowDir.dx}px), ${shadowDir.dy}px)`,
                  }}
                />
                <div
                  className="relative z-10 origin-bottom"
                  style={{
                    transform: `translateY(${-(pBobPx * 0.65 + p.hopY * 0.44)}px) rotate(${pWaddleDeg.toFixed(1)}deg) scale(${
                      (p.facingRight ? 1 : -1) * pCroakScale * pSquashX
                    }, ${pCroakScale * pStretchY})`,
                    filter: characterFilter,
                  }}
                >
                  <img
                    src={playerCutoutUrl}
                    alt="Pip exploring Pondfolk Village"
                    draggable={false}
                    className="w-auto max-w-none object-contain object-bottom pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(44,30,18,0.24)]"
                    style={{ height: `${playerHeightPx}px` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Sleek Interactive World Pickups (Real Painted Watercolour Props) & Minimal Pins */}
          {!game.showMainMenu &&
            !game.activeModal &&
            !game.dialogue &&
            hotspots
              .filter((h) => h.kind !== 'npc')
              .map((h) => {
                const isNear = nearestId === h.id;
                const pickupUrl = h.pickupImg ? pickupUrls[h.pickupImg] : null;
                // True-to-life Beatrix Potter scale: tie every pickup directly to a frog at the SAME ground depth!
                const refFrogH = getFrogHeightPx(h.ny * 100, false);
                const pickupHeightPx =
                  h.pickupImg === 'pickup_suitcase'
                    ? clamp(Math.round(refFrogH * 0.44), isIndoor ? 34 : 22, isIndoor ? 54 : 36)
                    : h.pickupImg === 'pickup_boat'
                    ? clamp(Math.round(refFrogH * 0.28), isIndoor ? 24 : 15, isIndoor ? 36 : 24)
                    : h.pickupImg === 'pickup_letter'
                    ? clamp(Math.round(refFrogH * 0.24), isIndoor ? 20 : 13, isIndoor ? 30 : 20)
                    : clamp(Math.round(refFrogH * 0.22), isIndoor ? 18 : 12, isIndoor ? 26 : 18);
                const renderIcon = () => {
                  const cls = 'w-3 h-3';
                  switch (h.icon) {
                    case 'hearth':
                      return <Flame className={cls} />;
                    case 'lamp':
                      return <Lamp className={cls} />;
                    case 'window':
                      return <Eye className={cls} />;
                    case 'bed':
                      return <BedDouble className={cls} />;
                    case 'bag':
                      return <Briefcase className={cls} />;
                    case 'book':
                      return <BookOpen className={cls} />;
                    case 'easel':
                      return <Palette className={cls} />;
                    case 'mail':
                      return <Mail className={cls} />;
                    case 'portal':
                      return <ArrowUpRight className={cls} />;
                    case 'boat':
                      return <Sailboat className={cls} />;
                    case 'sparkle':
                      return <Sparkles className={cls} />;
                    default:
                      return <CircleDot className={cls} />;
                  }
                };
                return (
                  <button
                    key={h.id}
                    type="button"
                    aria-label={h.label}
                    onClick={(e) => {
                      e.stopPropagation();
                      pondfolkAmbience.unlock();
                      // Walk realistically to doors, boats, and props before interacting!
                      const reach = h.kind === 'portal' ? 0.11 : 0.13;
                      walkToAndRun(h.nx, h.ny, h.action, reach);
                    }}
                    className={`group absolute cursor-pointer focus:outline-none ${
                      pickupUrl
                        ? '-translate-x-1/2 -translate-y-full p-2.5 flex flex-col items-center'
                        : '-translate-x-1/2 -translate-y-1/2 flex flex-col items-center'
                    }`}
                    style={{
                      left: `${h.nx * 100}%`,
                      top: `${h.ny * 100}%`,
                      zIndex: pickupUrl
                        ? Math.round(h.ny * 1000)
                        : isNear
                        ? 955
                        : 940,
                    }}
                  >
                    <div
                      className={`px-2 py-0.5 pondfolk-nameplate font-serif text-[10.5px] font-medium whitespace-nowrap pointer-events-none transition-all duration-150 ${
                        pickupUrl ? 'absolute -top-6 left-1/2 -translate-x-1/2' : 'mb-1'
                      } ${
                        isNear
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
                      }`}
                    >
                      {h.label}
                    </div>
                    {pickupUrl ? (
                      <div
                        className={`relative flex items-end justify-center transition-transform duration-150 ${
                          isNear ? 'scale-115 -translate-y-0.5' : 'group-hover:scale-115 group-hover:-translate-y-0.5'
                        }`}
                        style={{ filter: characterFilter }}
                      >
                        <div
                          className="pointer-events-none absolute -bottom-0.5 left-1/2 rounded-full blur-[1.5px]"
                          style={{
                            width: `${Math.max(12, Math.round(pickupHeightPx * 1.15))}px`,
                            height: `${Math.max(3, Math.round(pickupHeightPx * 0.24))}px`,
                            backgroundColor: `rgba(${shadowDir.tint}, ${Math.min(0.38, shadowDir.alpha + 0.04)})`,
                            transform: `translate(calc(-50% + ${Math.round(shadowDir.dx * 0.45)}px), ${Math.round(shadowDir.dy * 0.5)}px)`,
                          }}
                        />
                        <img
                          src={pickupUrl}
                          alt={h.label}
                          draggable={false}
                          className="relative z-10 w-auto object-contain object-bottom pointer-events-none select-none drop-shadow-[0_1px_2px_rgba(44,30,18,0.22)]"
                          style={{ height: `${pickupHeightPx}px` }}
                        />
                      </div>
                    ) : (
                      <div
                        className={`w-6 h-6 rounded-full border backdrop-blur-sm flex items-center justify-center transition-all duration-150 ${
                          isNear
                            ? 'scale-115 shadow-[0_3px_12px_rgba(44,30,18,0.28)]'
                            : 'shadow-[0_2px_6px_rgba(44,30,18,0.2)] group-hover:scale-115'
                        } ${
                          h.kind === 'boat'
                            ? 'bg-[#FFF7DC]/92 border-[#B66A36]/75 text-[#8A4620]'
                            : h.kind === 'portal'
                            ? 'bg-[#DCE8C8]/88 border-[#4A3828]/45 text-[#2C4222]'
                            : 'bg-[#F8F1E2]/80 border-[#4A3828]/38 text-[#4A3828]'
                        }`}
                      >
                        {renderIcon()}
                      </div>
                    )}
                  </button>
                );
              })}
        </div>
      </div>

      {/* Live 5D Atmospheric Weather, Hearth Glow, Steam & Ripple Canvas */}
      <canvas ref={fxCanvasRef} className="pointer-events-none fixed inset-0 w-full h-full" />

      {/* Physical Cold-Press Cotton Watercolor Paper Grain Overlay */}
      <div className="pondfolk-paper-grain pointer-events-none fixed inset-0" aria-hidden="true" />

      {/* Gentle archival storybook plate edge framing vignette */}
      <div
        className={`pondfolk-bookplate-edge pointer-events-none fixed inset-0 transition-shadow duration-700 ${
          isIndoor
            ? hearthLit
              ? 'shadow-[inset_0_0_115px_rgba(255,168,68,0.22)]'
              : 'shadow-[inset_0_0_135px_rgba(20,26,42,0.45)]'
            : game.timePhase === 'Starlight'
            ? 'shadow-[inset_0_0_125px_rgba(22,34,64,0.44)]'
            : game.timePhase === 'Dusk'
            ? 'shadow-[inset_0_0_110px_rgba(218,128,62,0.26)]'
            : 'shadow-[inset_0_0_88px_rgba(74,56,40,0.18)]'
        }`}
      />

      {/* Smooth zone transition fade */}
      <div
        className={`pointer-events-none fixed inset-0 bg-[#2C221A] transition-opacity duration-300 ${
          zoneFade ? 'opacity-90' : 'opacity-0'
        }`}
      />
    </div>
  );
};
