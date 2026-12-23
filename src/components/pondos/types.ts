import { ImageAssetKey } from '../../data/imageAssets';
import { NpcId } from '../../data/storyData';

export type PondAppId =
  | 'pondmap'
  | 'residents'
  | 'postbox'
  | 'gazette'
  | 'library'
  | 'detective'
  | 'events'
  | 'album'
  | 'workshop'
  | 'bulletin'
  | 'folder_keepsakes'
  | 'folder_secrets'
  | 'folder_cottage'
  | 'folder_act6_secrets'
  | 'achievements'
  | 'recycle_bin';

export interface AppMeta {
  id: PondAppId;
  title: string;
  shortLabel: string;
  subtitle: string;
  kind: 'app' | 'folder';
  accent: string;
  tint: string;
  defaultSize: { w: number; h: number };
  defaultPos: { x: number; y: number };
  unlockBeat?: number;
  unlockHint?: string;
}

export interface WindowState {
  id: PondAppId;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WallpaperOption {
  id: ImageAssetKey;
  label: string;
  seasonNote: string;
  theme?: string;
}

export const PONDOS_THEME_WALLPAPERS: ImageAssetKey[] = [
  'bgVillageDay',
  'era1950Meadow',
  'era1894Foundry',
  'eraFutureBotanical',
];

export const PONDOS_WALLPAPERS: WallpaperOption[] = [
  { id: 'bgVillageDay', label: 'Village Square', seasonNote: 'Sunlit pond, wooden bridge & teal roofs', theme: 'Square' },
  { id: 'era1950Meadow', label: 'Riverside Cafe', seasonNote: 'Striped awnings, wildflowers & sailboats', theme: 'Riverside' },
  { id: 'era1894Foundry', label: 'Autumn Sepia', seasonNote: 'Warm ink wash, glowing lanterns & willows', theme: 'Sepia' },
  { id: 'eraFutureBotanical', label: 'Glasshouse Glow', seasonNote: 'Botanical conservatories & twilight water lamps', theme: 'Glasshouse' },
  { id: 'bgWildflowerCommons', label: 'Wildflower Commons', seasonNote: 'Meadow cricket & willow shade' },
  { id: 'bgGreatLookout', label: 'Great Lookout', seasonNote: 'Golden sunset above the valley' },
  { id: 'bgHiddenGrove', label: 'Hidden Grove', seasonNote: 'Misty blossoms & secret pond' },
  { id: 'bgPlayerCottage', label: 'Cottage Hearth', seasonNote: 'Cozy study by the pond window' },
  { id: 'bgHollowTree', label: 'Hollow Tree Archive', seasonNote: 'Lantern-lit oak bookshelves' },
  { id: 'bgBirthdayClearing', label: 'Festival Glade', seasonNote: 'Lantern canopy & bunting' },
];

export const PONDOS_APPS: AppMeta[] = [
  {
    id: 'pondmap',
    title: 'PondMap',
    shortLabel: 'PondMap',
    subtitle: 'Interactive village atlas & schedules',
    kind: 'app',
    accent: '#3F6B43',
    tint: '#DDE8CE',
    defaultSize: { w: 980, h: 610 },
    defaultPos: { x: 96, y: 26 },
  },
  {
    id: 'residents',
    title: 'Residents',
    shortLabel: 'Residents',
    subtitle: 'Six core friends & daily routines',
    kind: 'app',
    accent: '#8C4E32',
    tint: '#F3DFCF',
    defaultSize: { w: 940, h: 610 },
    defaultPos: { x: 120, y: 34 },
  },
  {
    id: 'postbox',
    title: 'Postbox',
    shortLabel: 'Postbox',
    subtitle: 'Letters, paper boats & snail-mail',
    kind: 'app',
    accent: '#2D6B6A',
    tint: '#D4E9E6',
    defaultSize: { w: 940, h: 610 },
    defaultPos: { x: 142, y: 40 },
  },
  {
    id: 'gazette',
    title: 'Pond Gazette',
    shortLabel: 'Gazette',
    subtitle: 'Village broadsheet & gossip desk',
    kind: 'app',
    accent: '#4A3A2C',
    tint: '#EFE4CC',
    defaultSize: { w: 960, h: 620 },
    defaultPos: { x: 132, y: 28 },
  },
  {
    id: 'library',
    title: "Shibibble's Library",
    shortLabel: 'Library',
    subtitle: 'Searchable archive, poems & diaries',
    kind: 'app',
    accent: '#6F4932',
    tint: '#EADACA',
    defaultSize: { w: 940, h: 610 },
    defaultPos: { x: 112, y: 32 },
  },
  {
    id: 'detective',
    title: 'Detective Files',
    shortLabel: 'Detective',
    subtitle: 'Case folders, witnesses & timelines',
    kind: 'app',
    accent: '#9A3D2F',
    tint: '#F1D6CE',
    defaultSize: { w: 950, h: 610 },
    defaultPos: { x: 128, y: 30 },
  },
  {
    id: 'events',
    title: 'Village Events',
    shortLabel: 'Events',
    subtitle: 'Calendar, cricket & festivals',
    kind: 'app',
    accent: '#B07228',
    tint: '#F5E4BE',
    defaultSize: { w: 950, h: 610 },
    defaultPos: { x: 140, y: 36 },
  },
  {
    id: 'album',
    title: 'Memory Album',
    shortLabel: 'Album',
    subtitle: 'Scrapbook chapters & Polaroids',
    kind: 'app',
    accent: '#685284',
    tint: '#E6DCEE',
    defaultSize: { w: 930, h: 605 },
    defaultPos: { x: 126, y: 42 },
  },
  {
    id: 'workshop',
    title: "Jasbean's Workshop",
    shortLabel: 'Workshop',
    subtitle: 'Inventions, ciphers & blueprints',
    kind: 'app',
    accent: '#285F68',
    tint: '#D1E4E7',
    defaultSize: { w: 940, h: 605 },
    defaultPos: { x: 148, y: 34 },
  },
  {
    id: 'bulletin',
    title: 'The Bulletin Board',
    shortLabel: 'Bulletin Board',
    subtitle: 'Central investigation corkboard',
    kind: 'app',
    accent: '#8B2E22',
    tint: '#F0CFAF',
    defaultSize: { w: 1020, h: 625 },
    defaultPos: { x: 78, y: 22 },
  },
  {
    id: 'folder_keepsakes',
    title: 'My Keepsakes',
    shortLabel: 'Keepsakes',
    subtitle: 'Desktop folder · notes & curios',
    kind: 'folder',
    accent: '#9B7531',
    tint: '#F3E6C4',
    defaultSize: { w: 620, h: 430 },
    defaultPos: { x: 240, y: 92 },
  },
  {
    id: 'folder_secrets',
    title: 'Secret Files',
    shortLabel: 'Secret Files',
    subtitle: 'Desktop folder · sealed memos',
    kind: 'folder',
    accent: '#7A3E36',
    tint: '#EED6CF',
    defaultSize: { w: 620, h: 440 },
    defaultPos: { x: 274, y: 108 },
  },
  {
    id: 'folder_cottage',
    title: 'Cottage & Desk',
    shortLabel: 'Desk Setup',
    subtitle: 'Wallpaper, seasons, clock & sound',
    kind: 'folder',
    accent: '#4C6E44',
    tint: '#DFEAD5',
    defaultSize: { w: 660, h: 480 },
    defaultPos: { x: 224, y: 78 },
  },
  {
    id: 'folder_act6_secrets',
    title: 'Suspicious Drafts',
    shortLabel: 'Late Drafts',
    subtitle: 'Unlocked folder · midnight memos',
    kind: 'folder',
    accent: '#8B3E30',
    tint: '#F4DFD5',
    defaultSize: { w: 610, h: 430 },
    defaultPos: { x: 256, y: 98 },
    unlockBeat: 22,
  },
  {
    id: 'achievements',
    title: 'Achievements',
    shortLabel: 'Awards',
    subtitle: 'What you’ve learned & gathered',
    kind: 'app',
    accent: '#9C7324',
    tint: '#F4E6C1',
    defaultSize: { w: 920, h: 600 },
    defaultPos: { x: 136, y: 38 },
  },
  {
    id: 'recycle_bin',
    title: 'Wastepaper Basket',
    shortLabel: 'Recycle Bin',
    subtitle: 'Crumpled notes & doodles',
    kind: 'folder',
    accent: '#6B5844',
    tint: '#E8DFCE',
    defaultSize: { w: 580, h: 430 },
    defaultPos: { x: 290, y: 112 },
  },
];

export const APP_MAP: Record<PondAppId, AppMeta> = PONDOS_APPS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PondAppId, AppMeta>
);

export interface PondOSPrefs {
  wallpaper: ImageAssetKey;
  electionVote: NpcId | null;
  readPostboxIds: string[];
  gazetteSecretFound: boolean;
  folderRobinFound: boolean;
  folderWillowFound: boolean;
  birthdayInviteRead: boolean;
  contraptions: {
    fireflyJar: boolean;
    windMeter: boolean;
    starProjector: boolean;
    teaKettleHum: boolean;
  };
  welcomeDismissed: boolean;
}

export const DEFAULT_PONDOS_PREFS: PondOSPrefs = {
  wallpaper: 'bgVillageDay',
  electionVote: null,
  readPostboxIds: [],
  gazetteSecretFound: false,
  folderRobinFound: false,
  folderWillowFound: false,
  birthdayInviteRead: false,
  contraptions: {
    fireflyJar: false,
    windMeter: true,
    starProjector: false,
    teaKettleHum: true,
  },
  welcomeDismissed: false,
};

export const PONDOS_PREFS_KEY = 'pondos_prefs_v1';

export interface OpenAppFn {
  (id: PondAppId): void;
}
