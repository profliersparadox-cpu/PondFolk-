import { IMAGE_ASSETS } from '../data/imageAssets';
import { ZoneId } from '../data/storyData';

export interface GlowLightSpot {
  nx: number; // normalized 0..1 across painted image width
  ny: number; // normalized 0..1 across painted image height
  radius: number; // fraction of image width
  color: string;
  alwaysOn?: boolean;
  flicker?: boolean;
}

export interface PondRippleZone {
  nx: number;
  ny: number;
  nrx: number;
  nry: number;
  tint: string;
}

export interface ChimneySmokeSpot {
  nx: number;
  ny: number;
  scale?: number;
}

export interface FurnitureStation {
  id: string;
  nx: number;
  ny: number;
  label: string;
  kind:
    | 'hearth_tea'
    | 'bed_rest'
    | 'suitcase_satchel'
    | 'bookshelf_atlas'
    | 'window_peek'
    | 'lantern_toggle'
    | 'reading_chair'
    | 'studio_desk'
    | 'craft_table'
    | 'archive_table';
}

export interface ZoneBackdropConfig {
  id: ZoneId;
  src: string;
  isCutaway?: boolean; // Interior cutaway floating gracefully on cream paper
  isInterior?: boolean; // Full-bleed cozy interior room
  cropPadFrac?: { left: number; top: number; right: number; bottom: number };
  walkBoundsNorm: { xMin: number; xMax: number; yMin: number; yMax: number };
  spriteHeightFrac: number; // height of a character relative to viewport/world stage
  lights: GlowLightSpot[];
  ponds: PondRippleZone[];
  chimneys: ChimneySmokeSpot[];
  stations?: FurnitureStation[];
  // Remaps legacy pixel coordinates in worldConfig onto exact scenic spots of each painted backdrop
  anchorPoints?: Record<string, { nx: number; ny: number }>;
  // Optional warm paper mat border color for cutaway dioramas
  matColor?: string;
}

export const ZONE_BACKDROP_CONFIGS: Record<ZoneId, ZoneBackdropConfig> = {
  player_cottage: {
    id: 'player_cottage',
    src: IMAGE_ASSETS.bgPlayerCottage,
    isInterior: true,
    matColor: '#3C2D20',
    walkBoundsNorm: { xMin: 0.24, xMax: 0.72, yMin: 0.62, yMax: 0.90 },
    spriteHeightFrac: 0.27,
    lights: [
      { nx: 0.195, ny: 0.62, radius: 0.22, color: '#FF9A3E', alwaysOn: true, flicker: true },
      { nx: 0.755, ny: 0.34, radius: 0.18, color: '#FFD27A', alwaysOn: true, flicker: true },
      { nx: 0.54, ny: 0.38, radius: 0.25, color: '#FFEBB8', alwaysOn: true },
    ],
    ponds: [{ nx: 0.545, ny: 0.455, nrx: 0.085, nry: 0.036, tint: '#B5F3EB' }],
    chimneys: [{ nx: 0.175, ny: 0.68, scale: 0.55 }],
    stations: [
      { id: 'pc_hearth', nx: 0.20, ny: 0.68, label: 'Hearth · Brew Tea / Fire', kind: 'hearth_tea' },
      { id: 'pc_bookshelf', nx: 0.08, ny: 0.62, label: 'Bookshelf · Open Lost Atlas', kind: 'bookshelf_atlas' },
      { id: 'pc_window', nx: 0.54, ny: 0.45, label: 'Window · Look Out at Pond', kind: 'window_peek' },
      { id: 'pc_lantern', nx: 0.755, ny: 0.36, label: 'Lantern · Toggle Glow', kind: 'lantern_toggle' },
      { id: 'pc_bed', nx: 0.80, ny: 0.68, label: 'Patchwork Bed · Rest & Advance Time', kind: 'bed_rest' },
      { id: 'pc_suitcase', nx: 0.87, ny: 0.85, label: 'Suitcase · Open Satchel', kind: 'suitcase_satchel' },
    ],
    anchorPoints: {
      pc_welcome_table: { nx: 0.50, ny: 0.72 },
      exit_player_cottage: { nx: 0.50, ny: 0.91 },
      npc_yoda: { nx: 0.36, ny: 0.79 },
    },
  },

  village: {
    id: 'village',
    src: IMAGE_ASSETS.bgVillageDay,
    walkBoundsNorm: { xMin: 0.08, xMax: 0.92, yMin: 0.34, yMax: 0.91 },
    spriteHeightFrac: 0.135,
    lights: [
      // Cottage warm windows & lanterns
      { nx: 0.17, ny: 0.75, radius: 0.065, color: '#FFD073', flicker: true },
      { nx: 0.23, ny: 0.74, radius: 0.045, color: '#FFB84D', flicker: true },
      { nx: 0.13, ny: 0.49, radius: 0.055, color: '#FFD073', flicker: true },
      { nx: 0.31, ny: 0.47, radius: 0.048, color: '#FFC966', flicker: true },
      { nx: 0.535, ny: 0.39, radius: 0.06, color: '#FFD170', flicker: true },
      { nx: 0.57, ny: 0.37, radius: 0.042, color: '#FFB84D', flicker: true },
      { nx: 0.67, ny: 0.24, radius: 0.055, color: '#FFC966', flicker: true },
      { nx: 0.725, ny: 0.31, radius: 0.045, color: '#FFB84D', flicker: true },
      { nx: 0.825, ny: 0.47, radius: 0.06, color: '#FFC966', flicker: true },
      { nx: 0.765, ny: 0.84, radius: 0.048, color: '#FFB84D', flicker: true },
    ],
    ponds: [{ nx: 0.505, ny: 0.71, nrx: 0.155, nry: 0.135, tint: '#A8F5EC' }],
    chimneys: [
      { nx: 0.165, ny: 0.33, scale: 0.9 },
      { nx: 0.49, ny: 0.18, scale: 0.8 },
      { nx: 0.635, ny: 0.09, scale: 0.9 },
    ],
    anchorPoints: {
      // Match landmark interactables directly to the illustrated buildings/bridge/noticeboard!
      door_player_cottage: { nx: 0.175, ny: 0.81 },
      door_yoda_cottage: { nx: 0.165, ny: 0.56 },
      v_mailbox: { nx: 0.27, ny: 0.74 },
      prop_scraps: { nx: 0.34, ny: 0.39 },
      v_noticeboard: { nx: 0.435, ny: 0.44 },
      b_archive: { nx: 0.535, ny: 0.45 },
      v_trading_stall: { nx: 0.79, ny: 0.56 },
      v_pier: { nx: 0.50, ny: 0.86 },
      path_commons: { nx: 0.93, ny: 0.54 },
      path_lookout: { nx: 0.58, ny: 0.22 },
      path_grove: { nx: 0.88, ny: 0.86 },
      path_birthday: { nx: 0.84, ny: 0.19 },
      boat_01: { nx: 0.29, ny: 0.69 },
      boat_02: { nx: 0.46, ny: 0.48 },
      boat_03: { nx: 0.39, ny: 0.36 },
      boat_04: { nx: 0.60, ny: 0.73 },
      npc_shibibble: { nx: 0.53, ny: 0.46 },
      npc_atharbo: { nx: 0.80, ny: 0.60 },
      npc_jasbean: { nx: 0.41, ny: 0.50 },
      npc_shububble: { nx: 0.44, ny: 0.85 },
      npc_bramble: { nx: 0.33, ny: 0.62 },
      npc_clover: { nx: 0.31, ny: 0.34 },
      npc_pipkin: { nx: 0.69, ny: 0.31 },
      npc_barnaby: { nx: 0.61, ny: 0.58 },
    },
  },

  wildflower_commons: {
    id: 'wildflower_commons',
    src: IMAGE_ASSETS.bgWildflowerCommons,
    cropPadFrac: { left: 0.032, top: 0.048, right: 0.032, bottom: 0.048 },
    walkBoundsNorm: { xMin: 0.08, xMax: 0.92, yMin: 0.34, yMax: 0.90 },
    spriteHeightFrac: 0.16,
    lights: [],
    ponds: [{ nx: 0.24, ny: 0.80, nrx: 0.115, nry: 0.095, tint: '#C2F7F0' }],
    chimneys: [],
    anchorPoints: {
      back_village_wc: { nx: 0.08, ny: 0.40 },
      wc_cricket: { nx: 0.69, ny: 0.58 },
      wc_curio_1: { nx: 0.28, ny: 0.44 },
      wc_curio_2: { nx: 0.44, ny: 0.78 },
      wc_curio_3: { nx: 0.42, ny: 0.35 },
      boat_05: { nx: 0.36, ny: 0.64 },
      npc_ishnoodle: { nx: 0.64, ny: 0.56 },
      npc_fern: { nx: 0.33, ny: 0.60 },
    },
  },

  great_lookout: {
    id: 'great_lookout',
    src: IMAGE_ASSETS.bgGreatLookout,
    walkBoundsNorm: { xMin: 0.14, xMax: 0.86, yMin: 0.68, yMax: 0.92 },
    spriteHeightFrac: 0.24,
    lights: [
      { nx: 0.275, ny: 0.445, radius: 0.14, color: '#FFCB66', alwaysOn: true, flicker: true },
      { nx: 0.725, ny: 0.445, radius: 0.14, color: '#FFCB66', alwaysOn: true, flicker: true },
      { nx: 0.50, ny: 0.26, radius: 0.26, color: '#FFB878', alwaysOn: true },
    ],
    ponds: [{ nx: 0.50, ny: 0.52, nrx: 0.06, nry: 0.08, tint: '#FFE6A8' }],
    chimneys: [],
    anchorPoints: {
      back_village_lookout: { nx: 0.50, ny: 0.90 },
      gl_bench: { nx: 0.50, ny: 0.72 },
      boat_06: { nx: 0.61, ny: 0.80 },
      npc_yoda: { nx: 0.43, ny: 0.75 },
    },
  },

  hidden_grove: {
    id: 'hidden_grove',
    src: IMAGE_ASSETS.bgHiddenGrove,
    isCutaway: true,
    matColor: '#1E2D28',
    walkBoundsNorm: { xMin: 0.16, xMax: 0.82, yMin: 0.54, yMax: 0.86 },
    spriteHeightFrac: 0.185,
    lights: [
      { nx: 0.715, ny: 0.47, radius: 0.13, color: '#FFC65C', alwaysOn: true, flicker: true },
      { nx: 0.365, ny: 0.74, radius: 0.09, color: '#7EF5E6', alwaysOn: true },
      { nx: 0.475, ny: 0.74, radius: 0.08, color: '#C1A6FF', alwaysOn: true },
      { nx: 0.865, ny: 0.68, radius: 0.08, color: '#8DF7B0', alwaysOn: true },
      { nx: 0.475, ny: 0.39, radius: 0.07, color: '#8DF7B0', alwaysOn: true },
    ],
    ponds: [{ nx: 0.41, ny: 0.63, nrx: 0.16, nry: 0.09, tint: '#96FFF2' }],
    chimneys: [],
    anchorPoints: {
      back_village_grove: { nx: 0.16, ny: 0.80 },
      door_hollow_tree: { nx: 0.78, ny: 0.60 },
      hg_flower_clue: { nx: 0.52, ny: 0.72 },
      boat_07: { nx: 0.61, ny: 0.69 },
    },
  },

  yoda_cottage: {
    id: 'yoda_cottage',
    src: IMAGE_ASSETS.bgYodaCottage,
    isInterior: true,
    matColor: '#3C2D20',
    walkBoundsNorm: { xMin: 0.24, xMax: 0.78, yMin: 0.58, yMax: 0.90 },
    spriteHeightFrac: 0.26,
    lights: [
      { nx: 0.77, ny: 0.22, radius: 0.15, color: '#FFD27A', alwaysOn: true, flicker: true },
      { nx: 0.825, ny: 0.27, radius: 0.16, color: '#FFD27A', alwaysOn: true, flicker: true },
      { nx: 0.52, ny: 0.32, radius: 0.24, color: '#FFEBB8', alwaysOn: true },
    ],
    ponds: [{ nx: 0.525, ny: 0.425, nrx: 0.068, nry: 0.045, tint: '#BAFAF0' }],
    chimneys: [],
    stations: [
      { id: 'yc_desk', nx: 0.17, ny: 0.64, label: 'Writing Desk · Open Lost Atlas', kind: 'studio_desk' },
      { id: 'yc_window', nx: 0.525, ny: 0.38, label: 'Window · Look Out at Lily Pond', kind: 'window_peek' },
      { id: 'yc_lantern', nx: 0.825, ny: 0.28, label: 'Studio Lanterns · Toggle Glow', kind: 'lantern_toggle' },
    ],
    anchorPoints: {
      exit_yoda_cottage: { nx: 0.32, ny: 0.90 },
      yc_craft_table: { nx: 0.56, ny: 0.72 },
      boat_08: { nx: 0.63, ny: 0.65 },
      npc_yoda: { nx: 0.35, ny: 0.74 },
    },
  },

  hollow_tree: {
    id: 'hollow_tree',
    src: IMAGE_ASSETS.bgHollowTree,
    isInterior: true,
    matColor: '#2B2219',
    walkBoundsNorm: { xMin: 0.20, xMax: 0.80, yMin: 0.62, yMax: 0.90 },
    spriteHeightFrac: 0.24,
    lights: [
      { nx: 0.505, ny: 0.29, radius: 0.22, color: '#FFD170', alwaysOn: true, flicker: true },
      { nx: 0.57, ny: 0.57, radius: 0.13, color: '#FFE08A', alwaysOn: true, flicker: true },
      { nx: 0.50, ny: 0.09, radius: 0.28, color: '#FFE9B4', alwaysOn: true },
    ],
    ponds: [],
    chimneys: [],
    stations: [
      { id: 'ht_shelves', nx: 0.14, ny: 0.54, label: 'Archive Shelves · Open Lost Atlas', kind: 'bookshelf_atlas' },
      { id: 'ht_chandelier', nx: 0.505, ny: 0.29, label: 'Chandelier · Toggle Glow', kind: 'lantern_toggle' },
      { id: 'ht_chair', nx: 0.89, ny: 0.76, label: 'Reading Chair · Archival Note', kind: 'reading_chair' },
    ],
    anchorPoints: {
      exit_hollow_tree: { nx: 0.50, ny: 0.90 },
      ht_book: { nx: 0.50, ny: 0.68 },
      boat_09: { nx: 0.50, ny: 0.65 },
      npc_shibibble: { nx: 0.68, ny: 0.72 },
      npc_yoda: { nx: 0.31, ny: 0.74 },
    },
  },

  birthday_clearing: {
    id: 'birthday_clearing',
    src: IMAGE_ASSETS.bgBirthdayClearing,
    cropPadFrac: { left: 0.028, top: 0.042, right: 0.028, bottom: 0.042 },
    walkBoundsNorm: { xMin: 0.16, xMax: 0.84, yMin: 0.56, yMax: 0.90 },
    spriteHeightFrac: 0.185,
    lights: [
      { nx: 0.26, ny: 0.31, radius: 0.12, color: '#FFD16B', alwaysOn: true, flicker: true },
      { nx: 0.375, ny: 0.275, radius: 0.12, color: '#FFD16B', alwaysOn: true, flicker: true },
      { nx: 0.425, ny: 0.325, radius: 0.1, color: '#FFD16B', alwaysOn: true, flicker: true },
      { nx: 0.625, ny: 0.275, radius: 0.12, color: '#FFD16B', alwaysOn: true, flicker: true },
      { nx: 0.71, ny: 0.23, radius: 0.13, color: '#FFD16B', alwaysOn: true, flicker: true },
      { nx: 0.745, ny: 0.365, radius: 0.1, color: '#FFD16B', alwaysOn: true, flicker: true },
      { nx: 0.51, ny: 0.46, radius: 0.11, color: '#FFE08A', alwaysOn: true, flicker: true },
    ],
    ponds: [],
    chimneys: [],
    anchorPoints: {
      exit_birthday_clearing: { nx: 0.50, ny: 0.90 },
      bc_cake: { nx: 0.50, ny: 0.62 },
    },
  },
};
