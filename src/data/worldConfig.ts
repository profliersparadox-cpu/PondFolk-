import { NpcId, PaperBoatId, ZoneId } from './storyData';

export type FrogColorId = 'moss' | 'sage' | 'teal' | 'olive' | 'honey' | 'berry';
export type HatId = 'none' | 'flowercrown' | 'tophat' | 'deerstalker' | 'pressvisor' | 'partyhat' | 'goldcrown';
export type OutfitId = 'none' | 'scarf' | 'waistcoat' | 'apron' | 'trenchcoat';

export const FROG_COLORS: { id: FrogColorId; name: string; hex: string; belly: string }[] = [
  { id: 'moss', name: 'Pond Moss', hex: '#7FB052', belly: '#F6F2DE' },
  { id: 'sage', name: 'Lily Green', hex: '#94BF62', belly: '#F6F2DE' },
  { id: 'teal', name: 'Pond Teal', hex: '#629E95', belly: '#E7F3ED' },
  { id: 'olive', name: 'Woodland Olive', hex: '#6B8B46', belly: '#F2EBD2' },
  { id: 'honey', name: 'Lantern Honey', hex: '#D8A64A', belly: '#FAF2D8' },
  { id: 'berry', name: 'Rose Clay', hex: '#C67B65', belly: '#F6F2DE' },
];

export interface CirclePond {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface LilyPadPlatform {
  id: string;
  x: number;
  y: number;
  r: number;
  hasFlower?: boolean;
}

export interface PortalDoor {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targetZone: ZoneId;
  spawnX: number;
  spawnY: number;
  label: string;
  unlockCondition?: 'chapter_3' | 'chapter_4' | 'chapter_5' | 'hollow_tree_unlocked' | 'birthday_unlocked';
}

export type PropKind =
  | 'cottage_home'
  | 'cottage_yoda'
  | 'cottage_archive'
  | 'cottage_trading'
  | 'cottage_greenhouse'
  | 'cottage_post'
  | 'hollow_tree_exterior'
  | 'wooden_bridge'
  | 'lantern_post'
  | 'oak_tree'
  | 'mushroom_cluster'
  | 'glow_mushroom'
  | 'mailbox'
  | 'notice_board'
  | 'fishing_pier'
  | 'trading_stall'
  | 'cricket_pitch'
  | 'lookout_bench'
  | 'lookout_railing'
  | 'craft_table'
  | 'unfinished_book'
  | 'paper_scraps'
  | 'park_curiosity'
  | 'grove_flower_clue'
  | 'birthday_cake_table'
  | 'birthday_arch'
  | 'waterfall_rock'
  | 'bookshelf_wall'
  | 'arched_window'
  | 'cottage_key_table';

export interface WorldProp {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PropKind;
  label?: string;
  solid: boolean;
  interactId?: string;
  boatId?: PaperBoatId;
}

export interface ZoneMapConfig {
  id: ZoneId;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  groundColor: string;
  isIndoor?: boolean;
  isSunset?: boolean;
  waterPonds: CirclePond[];
  lilyPads: LilyPadPlatform[];
  portals: PortalDoor[];
  props: WorldProp[];
}

export interface NpcPlacement {
  id: NpcId;
  name: string;
  role: string;
  zone: ZoneId;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  wanderRadius: number;
  variant:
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
  frogColor: FrogColorId;
}

export interface MapLocationMeta {
  id: string;
  zoneId: ZoneId;
  title: string;
  xPct: number;
  yPct: number;
  description: string;
  activityHint: string;
  unlockRequirementText?: string;
}

export const MAP_LOCATIONS: MapLocationMeta[] = [
  {
    id: 'loc_player_cottage',
    zoneId: 'player_cottage',
    title: 'Your New Cottage',
    xPct: 14,
    yPct: 68,
    description:
      'Your cosy moss-and-timber Pondfolk home, warm with lantern glow and your Biscuit Cotton suitcase neatly unpacked.',
    activityHint: 'Pick up your Cottage Brass Key off the welcome table and step outside to start your tour.',
  },
  {
    id: 'loc_village',
    zoneId: 'village',
    title: 'Pondfolk Village & Square',
    xPct: 43,
    yPct: 48,
    description:
      'Village Entrance from Biscuit Cotton, the central Square Noticeboard, Old Greenhouse path, Village Post, Riverside Path, and Atharbo’s Trading Post.',
    activityHint: 'Explore Paper Boats 01–04 and meet Yoda, Shibibble, Atharbo, Jasbean, and Ashitella.',
  },
  {
    id: 'loc_commons',
    zoneId: 'wildflower_commons',
    title: 'Wildflower Commons & Cricket Field',
    xPct: 83,
    yPct: 26,
    description:
      'Sun-dappled grassy meadow dotted with dandelions, clover oddities, and Ishnoodle’s Village Cricket Field.',
    activityHint: 'Play Cricket with Ishnoodle, inspect park curiosities, and uncover Boat 05.',
    unlockRequirementText: 'Unlocks in Chapter 03',
  },
  {
    id: 'loc_lookout',
    zoneId: 'great_lookout',
    title: 'The Great Lookout',
    xPct: 16,
    yPct: 18,
    description:
      'An elevated garden terrace high above the village canopy, bathed in quiet golden sunset light.',
    activityHint: 'Share a quiet sunset seat with Yoda and discover Boat 06.',
    unlockRequirementText: 'Unlocks in Chapter 04',
  },
  {
    id: 'loc_grove',
    zoneId: 'hidden_grove',
    title: 'Hidden Grove',
    xPct: 76,
    yPct: 82,
    description:
      'A secluded mossy sanctuary of luminous blossoms cradling the ancient Hollow Tree.',
    activityHint: 'Inspect the unsigned poem beneath the blossoms for Boat 07.',
    unlockRequirementText: 'Unlocks in Chapter 04',
  },
  {
    id: 'loc_cottage',
    zoneId: 'yoda_cottage',
    title: 'Yoda’s Cottage',
    xPct: 21,
    yPct: 52,
    description:
      'Yoda’s lantern-lit cottage studio stocked with sticker sheets, paintbrushes, and tiny varnish bottles.',
    activityHint: 'Complete the Sticker & Nail-Paint Art Project for Boat 08.',
    unlockRequirementText: 'Unlocks in Chapter 05',
  },
  {
    id: 'loc_hollow',
    zoneId: 'hollow_tree',
    title: 'The Hollow Tree Archive',
    xPct: 85,
    yPct: 62,
    description:
      'A secret timber chamber inside the oldest oak, sheltering the unfinished chronicle and Final Boat.',
    activityHint: 'Meet Shibibble inside to read the blank final page.',
    unlockRequirementText: 'Unlocks after Boat 08 & Shibibble’s explanation',
  },
  {
    id: 'loc_birthday',
    zoneId: 'birthday_clearing',
    title: 'The Birthday Clearing',
    xPct: 58,
    yPct: 19,
    description:
      'A flower-strewn glade north-east of the Square draped with bunting, lanterns, gifts, and cake.',
    activityHint: 'Celebrate Pondfolk’s secret surprise gathering!',
    unlockRequirementText: 'Unlocks after the Final Boat',
  },
];

export const ZONE_MAPS: Record<ZoneId, ZoneMapConfig> = {
  player_cottage: {
    id: 'player_cottage',
    name: 'Your New Cottage',
    subtitle: 'Timber Hearth · Biscuit Cotton Suitcase · Welcome Table',
    width: 720,
    height: 500,
    groundColor: '#4A3C2C',
    isIndoor: true,
    waterPonds: [],
    lilyPads: [],
    portals: [
      {
        id: 'exit_player_cottage',
        x: 315,
        y: 448,
        w: 90,
        h: 40,
        targetZone: 'village',
        spawnX: 245,
        spawnY: 1020,
        label: 'Step Outside to Village',
      },
    ],
    props: [
      {
        id: 'pc_welcome_table',
        x: 270,
        y: 165,
        w: 180,
        h: 86,
        kind: 'cottage_key_table',
        label: 'Welcome Table & Cottage Key',
        solid: true,
        interactId: 'inspect_cottage_key',
      },
      { id: 'pc_window', x: 485, y: 45, w: 145, h: 52, kind: 'arched_window', label: 'Window to Pondfolk', solid: true },
      { id: 'pc_shelf', x: 85, y: 75, w: 125, h: 64, kind: 'bookshelf_wall', solid: true },
    ],
  },

  village: {
    id: 'village',
    name: 'Pondfolk Village',
    subtitle: 'Village Entrance · Square · Old Greenhouse · Trading Post · Riverbank',
    width: 1960,
    height: 1400,
    groundColor: '#485A34',
    waterPonds: [{ x: 980, y: 820, rx: 320, ry: 205 }],
    lilyPads: [
      { id: 'vlp_1', x: 800, y: 760, r: 42, hasFlower: true },
      { id: 'vlp_2', x: 960, y: 700, r: 40 },
      { id: 'vlp_3', x: 1125, y: 760, r: 45, hasFlower: true },
      { id: 'vlp_4', x: 940, y: 925, r: 42 },
    ],
    portals: [
      {
        id: 'door_player_cottage',
        x: 215,
        y: 985,
        w: 62,
        h: 42,
        targetZone: 'player_cottage',
        spawnX: 360,
        spawnY: 415,
        label: 'Enter Your Cottage',
      },
      {
        id: 'door_yoda_cottage',
        x: 205,
        y: 660,
        w: 62,
        h: 42,
        targetZone: 'yoda_cottage',
        spawnX: 360,
        spawnY: 420,
        label: 'Enter Yoda’s Cottage',
        unlockCondition: 'chapter_5',
      },
      {
        id: 'path_commons',
        x: 1855,
        y: 650,
        w: 74,
        h: 135,
        targetZone: 'wildflower_commons',
        spawnX: 95,
        spawnY: 420,
        label: 'To Wildflower Commons',
        unlockCondition: 'chapter_3',
      },
      {
        id: 'path_lookout',
        x: 925,
        y: 45,
        w: 110,
        h: 64,
        targetZone: 'great_lookout',
        spawnX: 430,
        spawnY: 470,
        label: 'Climb to Great Lookout',
        unlockCondition: 'chapter_4',
      },
      {
        id: 'path_grove',
        x: 1715,
        y: 1185,
        w: 110,
        h: 72,
        targetZone: 'hidden_grove',
        spawnX: 160,
        spawnY: 420,
        label: 'Enter Hidden Grove',
        unlockCondition: 'chapter_4',
      },
      {
        id: 'path_birthday',
        x: 1380,
        y: 120,
        w: 120,
        h: 75,
        targetZone: 'birthday_clearing',
        spawnX: 460,
        spawnY: 560,
        label: 'Enter Birthday Clearing',
        unlockCondition: 'birthday_unlocked',
      },
    ],
    props: [
      { id: 'v_bridge', x: 865, y: 785, w: 230, h: 64, kind: 'wooden_bridge', solid: false },

      // West: Village Entrance, Protagonist Home & Yoda's Cottage
      { id: 'b_player_cottage', x: 165, y: 840, w: 160, h: 155, kind: 'cottage_home', label: 'Your Cottage (From Biscuit Cotton)', solid: true },
      { id: 'b_yoda_cottage', x: 145, y: 500, w: 165, h: 155, kind: 'cottage_yoda', label: 'Yoda’s Cottage', solid: true },
      { id: 'v_mailbox', x: 355, y: 865, w: 46, h: 48, kind: 'mailbox', label: 'Village Postbox', solid: true, interactId: 'open_mail' },

      // NW: Old Greenhouse & Paper Scrap Trail (Ch 2)
      { id: 'b_greenhouse', x: 280, y: 170, w: 185, h: 155, kind: 'cottage_greenhouse', label: 'Old Greenhouse', solid: true },
      { id: 'prop_scraps', x: 465, y: 315, w: 72, h: 52, kind: 'paper_scraps', label: 'Scattered Paper Scraps', solid: false, interactId: 'inspect_greenhouse_scraps' },

      // Center Square: Noticeboard, Archive Cottage & Trading Post
      { id: 'v_noticeboard', x: 705, y: 455, w: 66, h: 58, kind: 'notice_board', label: 'Square Noticeboard & Lost Atlas', solid: true, interactId: 'open_atlas' },
      { id: 'b_archive', x: 645, y: 155, w: 185, h: 155, kind: 'cottage_archive', label: 'Village Literary Archive', solid: true },
      { id: 'b_trading', x: 1405, y: 315, w: 190, h: 155, kind: 'cottage_trading', label: 'Atharbo’s Trading Post', solid: true },
      { id: 'v_trading_stall', x: 1380, y: 495, w: 120, h: 68, kind: 'trading_stall', label: 'Trading Post Curiosities', solid: true, interactId: 'inspect_trading_post' },
      { id: 'b_post_office', x: 1105, y: 185, w: 160, h: 145, kind: 'cottage_post', label: 'Pondfolk Post Office', solid: true },

      // Birthday Clearing Entrance Arch (Cordoned until Finale)
      { id: 'bday_arch_entry', x: 1375, y: 175, w: 130, h: 70, kind: 'birthday_arch', label: 'Shaded Forest Path', solid: false },

      // Riverbank & Fishing Pier
      { id: 'v_pier', x: 945, y: 1005, w: 76, h: 52, kind: 'fishing_pier', label: 'Riverside Lantern Pier', solid: true, interactId: 'inspect_riverbank' },

      // Lanterns & Trees
      { id: 'vlp_post1', x: 540, y: 560, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'vlp_post2', x: 830, y: 440, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'vlp_post3', x: 1280, y: 485, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'vlp_post4', x: 1140, y: 970, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'vt_1', x: 95, y: 115, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'vt_2', x: 525, y: 105, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'vt_3', x: 1745, y: 155, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'vt_4', x: 130, y: 1140, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'vt_5', x: 1450, y: 1140, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'vm_1', x: 545, y: 375, w: 52, h: 46, kind: 'mushroom_cluster', solid: true },
      { id: 'vm_2', x: 1320, y: 390, w: 52, h: 46, kind: 'mushroom_cluster', solid: true },
    ],
  },

  wildflower_commons: {
    id: 'wildflower_commons',
    name: 'Wildflower Commons',
    subtitle: 'Sunlit park meadow, curious detours & Village Cricket Field',
    width: 1320,
    height: 920,
    groundColor: '#566C3B',
    waterPonds: [{ x: 295, y: 690, rx: 140, ry: 95 }],
    lilyPads: [{ id: 'wc_lp1', x: 295, y: 690, r: 40, hasFlower: true }],
    portals: [
      {
        id: 'back_village_wc',
        x: 24,
        y: 365,
        w: 60,
        h: 115,
        targetZone: 'village',
        spawnX: 1785,
        spawnY: 715,
        label: 'Back to Pondfolk Village',
      },
    ],
    props: [
      { id: 'wc_cricket', x: 860, y: 370, w: 280, h: 170, kind: 'cricket_pitch', label: 'Village Cricket Field (Play Cricket)', solid: false, interactId: 'start_cricket' },
      { id: 'wc_curio_1', x: 375, y: 240, w: 64, h: 52, kind: 'park_curiosity', label: 'Suspiciously Round Beetle', solid: false, interactId: 'curio_beetle' },
      { id: 'wc_curio_2', x: 645, y: 650, w: 64, h: 52, kind: 'park_curiosity', label: 'Four-Leaf Clover Patch', solid: false, interactId: 'curio_clover' },
      { id: 'wc_curio_3', x: 520, y: 200, w: 64, h: 52, kind: 'park_curiosity', label: 'Sunlit Dandelion Ring', solid: false, interactId: 'curio_dandelion' },
      { id: 'wc_t1', x: 140, y: 110, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'wc_t2', x: 1080, y: 120, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'wc_t3', x: 1050, y: 710, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'wc_m1', x: 460, y: 710, w: 54, h: 48, kind: 'mushroom_cluster', solid: true },
    ],
  },

  great_lookout: {
    id: 'great_lookout',
    name: 'The Great Lookout',
    subtitle: 'High garden terrace overlooking the quiet village at sunset',
    width: 860,
    height: 600,
    groundColor: '#4A4932',
    isSunset: true,
    waterPonds: [],
    lilyPads: [],
    portals: [
      {
        id: 'back_village_lookout',
        x: 380,
        y: 530,
        w: 100,
        h: 50,
        targetZone: 'village',
        spawnX: 980,
        spawnY: 135,
        label: 'Descend to Village',
      },
    ],
    props: [
      { id: 'gl_railing_top', x: 95, y: 75, w: 670, h: 36, kind: 'lookout_railing', label: 'Terrace Overlook', solid: true },
      { id: 'gl_bench', x: 355, y: 165, w: 150, h: 72, kind: 'lookout_bench', label: 'Sunset Garden Sitting Area', solid: true, interactId: 'lookout_sit_scene' },
      { id: 'gl_lp1', x: 255, y: 175, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'gl_lp2', x: 575, y: 175, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'gl_m1', x: 145, y: 315, w: 56, h: 50, kind: 'mushroom_cluster', solid: true },
      { id: 'gl_m2', x: 655, y: 315, w: 56, h: 50, kind: 'mushroom_cluster', solid: true },
    ],
  },

  hidden_grove: {
    id: 'hidden_grove',
    name: 'Hidden Grove',
    subtitle: 'Luminous flowers, glowing water & the Ancient Hollow Tree',
    width: 1040,
    height: 740,
    groundColor: '#21332B',
    waterPonds: [{ x: 460, y: 420, rx: 175, ry: 115 }],
    lilyPads: [
      { id: 'hg_lp1', x: 460, y: 420, r: 48, hasFlower: true },
      { id: 'hg_lp2', x: 335, y: 445, r: 36 },
    ],
    portals: [
      {
        id: 'back_village_grove',
        x: 30,
        y: 365,
        w: 65,
        h: 110,
        targetZone: 'village',
        spawnX: 1660,
        spawnY: 1160,
        label: 'Return to Pondfolk Village',
      },
      {
        id: 'door_hollow_tree',
        x: 785,
        y: 235,
        w: 80,
        h: 55,
        targetZone: 'hollow_tree',
        spawnX: 360,
        spawnY: 425,
        label: 'Enter Hollow Tree',
        unlockCondition: 'hollow_tree_unlocked',
      },
    ],
    props: [
      { id: 'hg_hollow_tree', x: 710, y: 75, w: 225, h: 165, kind: 'hollow_tree_exterior', label: 'The Ancient Hollow Tree', solid: true },
      { id: 'hg_flower_clue', x: 515, y: 265, w: 74, h: 58, kind: 'grove_flower_clue', label: 'Luminous Blossom & Folded Note', solid: false, interactId: 'grove_petal_interact' },
      { id: 'hg_glow1', x: 175, y: 155, w: 54, h: 52, kind: 'glow_mushroom', solid: true },
      { id: 'hg_glow2', x: 185, y: 565, w: 54, h: 52, kind: 'glow_mushroom', solid: true },
      { id: 'hg_glow3', x: 840, y: 550, w: 54, h: 52, kind: 'glow_mushroom', solid: true },
      { id: 'hg_waterfall', x: 255, y: 120, w: 160, h: 72, kind: 'waterfall_rock', solid: true },
    ],
  },

  yoda_cottage: {
    id: 'yoda_cottage',
    name: 'Yoda’s Cottage',
    subtitle: 'Warm studio filled with paintbrushes, sticker sheets & lanterns',
    width: 720,
    height: 500,
    groundColor: '#4D4231',
    isIndoor: true,
    waterPonds: [],
    lilyPads: [],
    portals: [
      {
        id: 'exit_yoda_cottage',
        x: 315,
        y: 448,
        w: 90,
        h: 40,
        targetZone: 'village',
        spawnX: 235,
        spawnY: 730,
        label: 'Step Outside',
      },
    ],
    props: [
      { id: 'yc_craft_table', x: 270, y: 155, w: 180, h: 86, kind: 'craft_table', label: 'Stickers & Paint Craft Table', solid: true, interactId: 'open_art_activity' },
      { id: 'yc_window', x: 485, y: 45, w: 145, h: 52, kind: 'arched_window', label: 'Cottage Pond Window', solid: true },
      { id: 'yc_shelf', x: 85, y: 75, w: 125, h: 64, kind: 'bookshelf_wall', solid: true },
    ],
  },

  hollow_tree: {
    id: 'hollow_tree',
    name: 'The Hollow Tree',
    subtitle: 'Hidden timber archive housing the unfinished chronicle',
    width: 720,
    height: 500,
    groundColor: '#362B20',
    isIndoor: true,
    waterPonds: [],
    lilyPads: [],
    portals: [
      {
        id: 'exit_hollow_tree',
        x: 315,
        y: 448,
        w: 90,
        h: 40,
        targetZone: 'hidden_grove',
        spawnX: 825,
        spawnY: 325,
        label: 'Leave Hollow Tree',
      },
    ],
    props: [
      { id: 'ht_book', x: 295, y: 150, w: 130, h: 74, kind: 'unfinished_book', label: 'The Unfinished Chronicle', solid: true, interactId: 'inspect_unfinished_book' },
      { id: 'ht_shelf1', x: 85, y: 75, w: 135, h: 64, kind: 'bookshelf_wall', solid: true },
      { id: 'ht_shelf2', x: 500, y: 75, w: 135, h: 64, kind: 'bookshelf_wall', solid: true },
    ],
  },

  birthday_clearing: {
    id: 'birthday_clearing',
    name: 'The Birthday Clearing',
    subtitle: 'Lanterns, wildflowers, gifts & every Pondfolk friend',
    width: 920,
    height: 660,
    groundColor: '#384D2C',
    waterPonds: [],
    lilyPads: [],
    portals: [
      {
        id: 'exit_birthday_clearing',
        x: 410,
        y: 598,
        w: 100,
        h: 46,
        targetZone: 'village',
        spawnX: 1440,
        spawnY: 235,
        label: 'Return to Village Square',
      },
    ],
    props: [
      { id: 'bc_cake', x: 370, y: 205, w: 180, h: 92, kind: 'birthday_cake_table', label: 'Birthday Cake, Gifts & Celebration', solid: true, interactId: 'replay_birthday_celebration' },
      { id: 'bc_lp1', x: 230, y: 220, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'bc_lp2', x: 660, y: 220, w: 28, h: 52, kind: 'lantern_post', solid: true },
      { id: 'bc_t1', x: 110, y: 100, w: 96, h: 112, kind: 'oak_tree', solid: true },
      { id: 'bc_t2', x: 720, y: 100, w: 96, h: 112, kind: 'oak_tree', solid: true },
    ],
  },
};

export const INITIAL_NPCS: NpcPlacement[] = [
  {
    id: 'npc_yoda',
    name: 'Yoda',
    role: 'Companion & Birthday Organiser',
    zone: 'village',
    x: 345,
    y: 785,
    homeX: 345,
    homeY: 785,
    wanderRadius: 70,
    variant: 'yoda',
    frogColor: 'sage',
  },
  {
    id: 'npc_shibibble',
    name: 'Shibibble',
    role: 'Literary Archivist',
    zone: 'village',
    x: 735,
    y: 345,
    homeX: 735,
    homeY: 345,
    wanderRadius: 55,
    variant: 'shibibble',
    frogColor: 'olive',
  },
  {
    id: 'npc_ishnoodle',
    name: 'Ishnoodle',
    role: 'Cricket Captain',
    zone: 'wildflower_commons',
    x: 825,
    y: 445,
    homeX: 825,
    homeY: 445,
    wanderRadius: 65,
    variant: 'ishnoodle',
    frogColor: 'honey',
  },
  {
    id: 'npc_atharbo',
    name: 'Atharbo',
    role: 'Trading Post Keeper',
    zone: 'village',
    x: 1365,
    y: 545,
    homeX: 1365,
    homeY: 545,
    wanderRadius: 48,
    variant: 'atharbo',
    frogColor: 'teal',
  },
  {
    id: 'npc_jasbean',
    name: 'Jasbean',
    role: 'Clue Analyst',
    zone: 'village',
    x: 565,
    y: 440,
    homeX: 565,
    homeY: 440,
    wanderRadius: 72,
    variant: 'jasbean',
    frogColor: 'olive',
  },
  {
    id: 'npc_shububble',
    name: 'Ashitella',
    role: 'Cheerful Friend & Tea Host',
    zone: 'village',
    x: 1055,
    y: 1020,
    homeX: 1055,
    homeY: 1020,
    wanderRadius: 52,
    variant: 'shububble',
    frogColor: 'berry',
  },
  {
    id: 'npc_bramble',
    name: 'Bramble',
    role: 'Honey-Scone Baker',
    zone: 'village',
    x: 590,
    y: 635,
    homeX: 590,
    homeY: 635,
    wanderRadius: 50,
    variant: 'bramble',
    frogColor: 'honey',
  },
  {
    id: 'npc_clover',
    name: 'Clover',
    role: 'Greenhouse Botanist',
    zone: 'village',
    x: 410,
    y: 295,
    homeX: 410,
    homeY: 295,
    wanderRadius: 48,
    variant: 'clover',
    frogColor: 'sage',
  },
  {
    id: 'npc_pipkin',
    name: 'Pipkin',
    role: 'Snail-Mail Postman',
    zone: 'village',
    x: 1125,
    y: 350,
    homeX: 1125,
    homeY: 350,
    wanderRadius: 65,
    variant: 'pipkin',
    frogColor: 'teal',
  },
  {
    id: 'npc_barnaby',
    name: 'Barnaby',
    role: 'Bridge Watcher',
    zone: 'village',
    x: 845,
    y: 805,
    homeX: 845,
    homeY: 805,
    wanderRadius: 36,
    variant: 'barnaby',
    frogColor: 'olive',
  },
  {
    id: 'npc_fern',
    name: 'Fern',
    role: 'Wildflower Weaver',
    zone: 'wildflower_commons',
    x: 430,
    y: 525,
    homeX: 430,
    homeY: 525,
    wanderRadius: 72,
    variant: 'fern',
    frogColor: 'moss',
  },
];
