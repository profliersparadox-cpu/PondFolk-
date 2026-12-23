import { NpcId, ZoneId } from './storyData';
import { TimePhase } from '../context/GameStateContext';

export type WeatherId = 'clear' | 'drizzle' | 'rain' | 'fog' | 'fireflies';

export interface WeatherOption {
  id: WeatherId;
  label: string;
  description: string;
}

export const WEATHER_OPTIONS: WeatherOption[] = [
  { id: 'clear', label: 'Clear', description: 'Crisp sunlit skies and gentle breeze' },
  { id: 'drizzle', label: 'Drizzle', description: 'Soft silver mist over pond lilies' },
  { id: 'rain', label: 'Rain', description: 'Steady patter and dancing puddle rings' },
  { id: 'fog', label: 'Fog', description: 'Dreamy golden haze along the shore' },
  { id: 'fireflies', label: 'Fireflies', description: 'Warm drifting lanterns after sundown' },
];

export interface ScheduleSlot {
  zone: ZoneId;
  nx: number;
  ny: number;
  activity: string;
}

/** Daily character routines across Morning, Afternoon, Dusk, and Starlight */
export const NPC_SCHEDULES: Record<Exclude<NpcId, 'npc_yoda'>, Record<TimePhase, ScheduleSlot>> = {
  npc_shibibble: {
    Morning: { zone: 'village', nx: 0.53, ny: 0.45, activity: 'Checking the noticeboard' },
    Afternoon: { zone: 'hollow_tree', nx: 0.35, ny: 0.78, activity: 'Cataloguing chronicles' },
    Dusk: { zone: 'great_lookout', nx: 0.65, ny: 0.84, activity: 'Sketching the sunset' },
    Starlight: { zone: 'hollow_tree', nx: 0.64, ny: 0.82, activity: 'Reading by lantern' },
  },
  npc_ishnoodle: {
    Morning: { zone: 'village', nx: 0.66, ny: 0.52, activity: 'Polishing cricket bats' },
    Afternoon: { zone: 'wildflower_commons', nx: 0.68, ny: 0.55, activity: 'Practicing spins' },
    Dusk: { zone: 'village', nx: 0.72, ny: 0.68, activity: 'Chatting near the stall' },
    Starlight: { zone: 'village', nx: 0.46, ny: 0.89, activity: 'Stargazing by the pond' },
  },
  npc_atharbo: {
    Morning: { zone: 'village', nx: 0.76, ny: 0.62, activity: 'Opening the Trading Post' },
    Afternoon: { zone: 'village', nx: 0.79, ny: 0.64, activity: 'Appraising curiosities' },
    Dusk: { zone: 'village', nx: 0.74, ny: 0.56, activity: 'Packing brass lanterns' },
    Starlight: { zone: 'village', nx: 0.67, ny: 0.84, activity: 'Counting starry coins' },
  },
  npc_jasbean: {
    Morning: { zone: 'village', nx: 0.36, ny: 0.52, activity: 'Examining ink scraps' },
    Afternoon: { zone: 'wildflower_commons', nx: 0.44, ny: 0.50, activity: 'Studying clover clues' },
    Dusk: { zone: 'hidden_grove', nx: 0.60, ny: 0.74, activity: 'Watching glowing petals' },
    Starlight: { zone: 'great_lookout', nx: 0.34, ny: 0.84, activity: 'Connecting village leads' },
  },
  npc_shububble: {
    Morning: { zone: 'village', nx: 0.62, ny: 0.88, activity: 'Arranging porch wildflowers' },
    Afternoon: { zone: 'village', nx: 0.58, ny: 0.61, activity: 'Pouring honey-peach tea' },
    Dusk: { zone: 'hidden_grove', nx: 0.50, ny: 0.83, activity: 'Hanging fairy ribbons' },
    Starlight: { zone: 'village', nx: 0.49, ny: 0.90, activity: 'Sharing warm advice on the porch' },
  },
  npc_bramble: {
    Morning: { zone: 'village', nx: 0.73, ny: 0.42, activity: 'Baking honey scones' },
    Afternoon: { zone: 'village', nx: 0.76, ny: 0.66, activity: 'Serving berry tarts' },
    Dusk: { zone: 'wildflower_commons', nx: 0.56, ny: 0.76, activity: 'Gathering wild berries' },
    Starlight: { zone: 'player_cottage', nx: 0.36, ny: 0.78, activity: 'Dropping off warm tea' },
  },
  npc_clover: {
    Morning: { zone: 'village', nx: 0.40, ny: 0.48, activity: 'Watering the Greenhouse' },
    Afternoon: { zone: 'wildflower_commons', nx: 0.25, ny: 0.44, activity: 'Pressing wildflowers' },
    Dusk: { zone: 'village', nx: 0.37, ny: 0.56, activity: 'Trimming climbing roses' },
    Starlight: { zone: 'hidden_grove', nx: 0.66, ny: 0.68, activity: 'Watching moonpetals' },
  },
  npc_pipkin: {
    Morning: { zone: 'village', nx: 0.68, ny: 0.36, activity: 'Sorting snail-mail' },
    Afternoon: { zone: 'village', nx: 0.31, ny: 0.76, activity: 'Delivering village post' },
    Dusk: { zone: 'great_lookout', nx: 0.50, ny: 0.86, activity: 'Resting after routes' },
    Starlight: { zone: 'village', nx: 0.69, ny: 0.34, activity: 'Sealing night letters' },
  },
  npc_barnaby: {
    Morning: { zone: 'village', nx: 0.61, ny: 0.61, activity: 'Sweeping bridge planks' },
    Afternoon: { zone: 'village', nx: 0.64, ny: 0.63, activity: 'Spotting river fish' },
    Dusk: { zone: 'village', nx: 0.60, ny: 0.60, activity: 'Lighting bridge lanterns' },
    Starlight: { zone: 'village', nx: 0.61, ny: 0.61, activity: 'Keeping bridge watch' },
  },
  npc_fern: {
    Morning: { zone: 'wildflower_commons', nx: 0.52, ny: 0.78, activity: 'Weaving daisy chains' },
    Afternoon: { zone: 'village', nx: 0.64, ny: 0.74, activity: 'Selling ribbon wreaths' },
    Dusk: { zone: 'great_lookout', nx: 0.70, ny: 0.84, activity: 'Singing dusk tunes' },
    Starlight: { zone: 'hidden_grove', nx: 0.55, ny: 0.80, activity: 'Catching fireflies' },
  },
};

export interface ExtraChoiceOption {
  label: string;
  friendshipDelta: number;
  reply: string;
  memoryNote: string;
  unlockCollectibleId?: string;
}

/** Richer friendship-building conversation prompts attached to every NPC */
export const EXTRA_NPC_CHOICES: Record<NpcId, ExtraChoiceOption[]> = {
  npc_yoda: [
    {
      label: 'Ask about their favorite Pondfolk corner',
      friendshipDelta: 1,
      reply: '“Honestly? Wherever the kettle is humming and you happen to pause beside the bridge.”',
      memoryNote: 'Shared their favorite quiet corner by the bridge',
      unlockCollectibleId: 'photo_bridge_dawn',
    },
    {
      label: 'Share a warm joke about frogs in raincoats',
      friendshipDelta: 1,
      reply: 'Yoda chuckles softly. “Now that belongs in the Lost Atlas margins!”',
      memoryNote: 'Laughed together about rainy-day frog fashion',
    },
  ],
  npc_shibibble: [
    {
      label: 'Ask about the oldest village chronicle',
      friendshipDelta: 1,
      reply: '“Legend says the Hollow Tree holds a rune lock hiding Pondfolk’s very first postage stamp.”',
      memoryNote: 'Told you a hint about the Hollow Tree cipher',
      unlockCollectibleId: 'stamp_quill',
    },
  ],
  npc_ishnoodle: [
    {
      label: 'Praise their village cricket pitch',
      friendshipDelta: 1,
      reply: '“Finest clover outfield this side of the willow! Drop by for an over whenever you like.”',
      memoryNote: 'Cheered on their cricket coaching',
    },
  ],
  npc_atharbo: [
    {
      label: 'Trade a curious glance at the brass shelves',
      friendshipDelta: 1,
      reply: '“Ah, keen eyes! I keep a spare lucky brass lure tucked away for true pond explorers.”',
      memoryNote: 'Admired Atharbo’s brass curiosity shelf',
      unlockCollectibleId: 'souvenir_brass_thimble',
    },
  ],
  npc_jasbean: [
    {
      label: 'Compare ink smudges from the paper boats',
      friendshipDelta: 1,
      reply: '“Identical nib pressure! Pin your clues on the Detective Board—you’re close to cracking it.”',
      memoryNote: 'Compared matching blue-green ink clues',
    },
  ],
  npc_shububble: [
    {
      label: 'Listen quietly to the pond ripples',
      friendshipDelta: 1,
      reply: '“Patience brings the brightest fish and the truest friends. Keep this river photograph.”',
      memoryNote: 'Sat peacefully by the pond lilies together',
      unlockCollectibleId: 'photo_lily_lanterns',
    },
  ],
  npc_bramble: [
    {
      label: 'Compliment the scent of honey scones',
      friendshipDelta: 1,
      reply: '“Oh bless your whiskers! Take a butter-stamp—my oven’s always warm when you’re hungry.”',
      memoryNote: 'Swapped baking tips outside the stall',
      unlockCollectibleId: 'stamp_acorn',
    },
  ],
  npc_clover: [
    {
      label: 'Ask for greenhouse gardening advice',
      friendshipDelta: 1,
      reply: '“Moonpetals love misty air! Come plant a row in the garden beds anytime you pass through.”',
      memoryNote: 'Shared wildflower planting secrets',
    },
  ],
  npc_pipkin: [
    {
      label: 'Offer to help with an urgent snail-mail parcel',
      friendshipDelta: 1,
      reply: '“Would you really? You’re a lifesaver! My satchel is bursting—stop by the Postbox anytime.”',
      memoryNote: 'Volunteered as an honorary postman',
      unlockCollectibleId: 'stamp_snail',
    },
  ],
  npc_barnaby: [
    {
      label: 'Ask what hides beneath the wooden bridge',
      friendshipDelta: 1,
      reply: '“At dusk, golden carp glide right past the third plank—and a loose stone hides a secret!”',
      memoryNote: 'Whispered a secret about the bridge planks',
    },
  ],
  npc_fern: [
    {
      label: 'Admire the hand-woven daisy garlands',
      friendshipDelta: 1,
      reply: '“I saved a tiny pressed violet keepsake just for your cottage shelf!”',
      memoryNote: 'Received a pressed violet keepsake',
      unlockCollectibleId: 'souvenir_ribbon_spool',
    },
  ],
};

export type CollectibleKind = 'stamp' | 'photo' | 'souvenir' | 'letter';

export interface CollectibleDef {
  id: string;
  title: string;
  kind: CollectibleKind;
  note: string;
  howToFind: string;
  color: string;
  icon: string;
}

export const COLLECTIBLES_CATALOG: CollectibleDef[] = [
  // Stamps
  { id: 'stamp_acorn', title: 'Acorn Post Stamp', kind: 'stamp', note: 'Stamped in warm honey ink at Bramble’s stall.', howToFind: 'Chat warmly with Bramble', color: '#C98A3A', icon: '✦' },
  { id: 'stamp_snail', title: 'Snail Express Stamp', kind: 'stamp', note: 'Official seal of Pondfolk’s fastest slow delivery.', howToFind: 'Offer to help Pipkin or deliver a parcel', color: '#3F847B', icon: '◎' },
  { id: 'stamp_quill', title: 'Archive Quill Stamp', kind: 'stamp', note: 'Reserved for friends of the Hollow Tree.', howToFind: 'Ask Shibibble about old chronicles', color: '#8A5A3A', icon: '✎' },
  { id: 'stamp_detective', title: 'Crimson String Seal', kind: 'stamp', note: 'Awarded for solving a village mystery on the Board.', howToFind: 'Connect clues on the Detective Board', color: '#A84A3A', icon: '◆' },
  { id: 'stamp_cipher', title: 'Hollow Rune Stamp', kind: 'stamp', note: 'Hidden inside the ancient twisting archive dial.', howToFind: 'Solve the Hollow Tree Cipher Puzzle', color: '#5A7B48', icon: '❋' },
  // Photographs
  { id: 'photo_bridge_dawn', title: 'Dawn Over the Bridge', kind: 'photo', note: 'Soft golden light kissing the willow fronds.', howToFind: 'Share a quiet moment with Yoda', color: '#D8A24A', icon: '▣' },
  { id: 'photo_lily_lanterns', title: 'Lanterns on Lily Pond', kind: 'photo', note: 'Ashitella & Shibibble’s favorite lantern print.', howToFind: 'Chat over peach tea with Ashitella', color: '#3E7A84', icon: '▣' },
  { id: 'photo_chimney_robin', title: 'Robin on the Chimney', kind: 'photo', note: 'Snapped from a hidden cottage discovery!', howToFind: 'Find the hidden robin inside your cottage', color: '#C25E44', icon: '▣' },
  { id: 'photo_secret_grove', title: 'Moonlit Fern Pool', kind: 'photo', note: 'A secret snapshot behind the ancient roots.', howToFind: 'Discover the hidden fern in Hidden Grove', color: '#2F6E62', icon: '▣' },
  // Souvenirs
  { id: 'souvenir_brass_thimble', title: 'Lucky Brass Thimble', kind: 'souvenir', note: 'A shiny trader’s charm from Atharbo.', howToFind: 'Admire Atharbo’s brass shelf', color: '#B88B36', icon: '●' },
  { id: 'souvenir_ribbon_spool', title: 'Pressed Violet Spool', kind: 'souvenir', note: 'Tied with Fern’s meadow silk.', howToFind: 'Chat warmly with Fern', color: '#9D6DA0', icon: '✿' },
  { id: 'souvenir_golden_carp', title: 'Golden Carp Scale', kind: 'souvenir', note: 'Shimmering souvenir from Pondside Fishing.', howToFind: 'Catch a fish off the wooden pier', color: '#D49E32', icon: '◈' },
  { id: 'souvenir_honey_scone', title: 'Honey-Scone Pin', kind: 'souvenir', note: 'Baked fresh at Bramble’s golden oven.', howToFind: 'Bake a perfect batch in Bramble’s Bakery', color: '#C67E3B', icon: '◉' },
  { id: 'souvenir_bouquet', title: 'Wildflower Posy', kind: 'souvenir', note: 'Homegrown in Clover’s sunny beds.', howToFind: 'Harvest a blooming flower in Gardening', color: '#5D9249', icon: '❀' },
  { id: 'souvenir_moonstone', title: 'Terrace Moonstone', kind: 'souvenir', note: 'Tucked beneath the Great Lookout balustrade.', howToFind: 'Inspect the secret stone at Great Lookout', color: '#7D95B2', icon: '◇' },
  // Letters
  { id: 'letter_parcel_thanks', title: 'Thank-You Postcard', kind: 'letter', note: 'Written in cheerful green ink after a delivery.', howToFind: 'Complete a Snail-Mail Parcel delivery', color: '#6E8F52', icon: '✉' },
  { id: 'letter_secret_shortcut', title: 'Willow Path Map Scrap', kind: 'letter', note: 'Reveals the hidden shortcut between Village & Grove.', howToFind: 'Find the hidden willow hollow in the Village', color: '#4A7568', icon: '✉' },
];

export interface CottageCustomState {
  wallpaper: 'cream_floral' | 'sage_vine' | 'honey_linen' | 'twilight_blue';
  rug: 'braided_rose' | 'moss_woven' | 'quilted_gold' | 'star_indigo';
  decor: 'none' | 'window_geraniums' | 'hanging_ivy' | 'lantern_garland' | 'brass_chimes';
  roomTier: 1 | 2 | 3;
}

export const COTTAGE_WALLPAPERS: {
  id: CottageCustomState['wallpaper'];
  name: string;
  swatch: string;
  overlayTint: string;
  costDewdrops: number;
}[] = [
  { id: 'cream_floral', name: 'Cream Floral', swatch: '#F5EBD4', overlayTint: 'rgba(255,244,218,0.0)', costDewdrops: 0 },
  { id: 'sage_vine', name: 'Sage Meadow', swatch: '#C9D9B8', overlayTint: 'rgba(138,176,120,0.16)', costDewdrops: 0 },
  { id: 'honey_linen', name: 'Honey Linen', swatch: '#ECD19A', overlayTint: 'rgba(228,178,86,0.16)', costDewdrops: 4 },
  { id: 'twilight_blue', name: 'Pond Dusk', swatch: '#AEC4CF', overlayTint: 'rgba(84,126,158,0.18)', costDewdrops: 8 },
];

export const COTTAGE_RUGS: {
  id: CottageCustomState['rug'];
  name: string;
  swatch: string;
  border: string;
  costDewdrops: number;
}[] = [
  { id: 'braided_rose', name: 'Rose Braided', swatch: '#C98A7A', border: '#7A463B', costDewdrops: 0 },
  { id: 'moss_woven', name: 'Clover Woven', swatch: '#8AA471', border: '#465D36', costDewdrops: 0 },
  { id: 'quilted_gold', name: 'Buttercup Quilt', swatch: '#DDB359', border: '#845D20', costDewdrops: 3 },
  { id: 'star_indigo', name: 'Starlight Loom', swatch: '#6F84A4', border: '#32425D', costDewdrops: 6 },
];

export const COTTAGE_DECORS: {
  id: CottageCustomState['decor'];
  name: string;
  note: string;
  costDewdrops: number;
}[] = [
  { id: 'none', name: 'Simple Sill', note: 'Clean original painting', costDewdrops: 0 },
  { id: 'window_geraniums', name: 'Window Blooms', note: 'Painted red geranium pots', costDewdrops: 0 },
  { id: 'hanging_ivy', name: 'Trailing Ivy', note: 'Lush vines draping the frame', costDewdrops: 3 },
  { id: 'lantern_garland', name: 'Fairy Lanterns', note: 'Glowing amber paper orbs', costDewdrops: 6 },
  { id: 'brass_chimes', name: 'Brass Chimes', note: 'Soft golden shimmer & sparkle', costDewdrops: 10 },
];

export const ROOM_TIERS: {
  tier: 1 | 2 | 3;
  name: string;
  note: string;
  costDewdrops: number;
}[] = [
  { tier: 1, name: 'Cozy Hearth', note: 'Starter woodland cottage', costDewdrops: 0 },
  { tier: 2, name: 'Reading Nook', note: 'Warm candlelit bookish glow', costDewdrops: 5 },
  { tier: 3, name: 'Tea Parlor', note: 'Golden heirloom hearth warmth', costDewdrops: 12 },
];

export interface DetectiveNode {
  id: string;
  label: string;
  kind: 'clue' | 'character' | 'event';
  xPct: number;
  yPct: number;
  note: string;
}

export interface DetectiveDeduction {
  id: string;
  title: string;
  pair: [string, string];
  reveal: string;
}

export const DETECTIVE_NODES: DetectiveNode[] = [
  { id: 'clue_ink', label: 'Blue-Green Ink', kind: 'clue', xPct: 22, yPct: 24, note: 'Found inside the folded paper boats.' },
  { id: 'clue_scraps', label: 'Greenhouse Scraps', kind: 'clue', xPct: 50, yPct: 19, note: 'Torn origami corners near the glasshouse.' },
  { id: 'clue_ribbon', label: 'Gold Thread', kind: 'clue', xPct: 78, yPct: 26, note: 'Snagged along the Hidden Grove trail.' },
  { id: 'char_yoda', label: 'Yoda', kind: 'character', xPct: 24, yPct: 58, note: 'Always knows just where the next boat lands.' },
  { id: 'char_jasbean', label: 'Jasbean', kind: 'character', xPct: 52, yPct: 52, note: 'Spotted matching nib pressure across letters.' },
  { id: 'char_shibibble', label: 'Shibibble', kind: 'character', xPct: 78, yPct: 60, note: 'Guards the quiet chair in the Hollow Tree.' },
  { id: 'evt_boats', label: 'Paper Boats', kind: 'event', xPct: 35, yPct: 84, note: 'Nine mystery boats left across Pondfolk.' },
  { id: 'evt_glade', label: 'Cordoned Glade', kind: 'event', xPct: 68, yPct: 83, note: 'Lanterns glowing softly north-east of Square.' },
];

export const DETECTIVE_DEDUCTIONS: DetectiveDeduction[] = [
  {
    id: 'ded_ink_yoda',
    title: 'The Boat-Folder',
    pair: ['clue_ink', 'char_yoda'],
    reveal: 'The neat blue-green ink matches Yoda’s favorite fountain pen—every paper boat was folded with care for you.',
  },
  {
    id: 'ded_scraps_boats',
    title: 'Practice Folds',
    pair: ['clue_scraps', 'evt_boats'],
    reveal: 'The Greenhouse scraps are early practice folds before the nine finished boats drifted across the village.',
  },
  {
    id: 'ded_ribbon_glade',
    title: 'Secret Preparations',
    pair: ['clue_ribbon', 'evt_glade'],
    reveal: 'Gold thread from the garland trail leads directly toward the secret birthday celebration in the glade!',
  },
  {
    id: 'ded_shibibble_glade',
    title: 'The Missing Chapter',
    pair: ['char_shibibble', 'evt_glade'],
    reveal: 'Shibibble saved the final blank page so the whole village could celebrate the story you wrote together.',
  },
];

export interface SecretSpot {
  id: string;
  zone: ZoneId;
  nx: number;
  ny: number;
  label: string;
  rewardText: string;
  collectibleId: string;
}

export const HIDDEN_SECRETS: SecretSpot[] = [
  {
    id: 'secret_cottage_robin',
    zone: 'player_cottage',
    nx: 0.25,
    ny: 0.34,
    label: 'Chimney Robin',
    rewardText: 'A tiny robin tapped softly on the flue and left a charming photograph!',
    collectibleId: 'photo_chimney_robin',
  },
  {
    id: 'secret_village_willow',
    zone: 'village',
    nx: 0.27,
    ny: 0.39,
    label: 'Hollow Willow Knothole',
    rewardText: 'Inside the willow sits a secret map scrap revealing the Willow Path to Hidden Grove!',
    collectibleId: 'letter_secret_shortcut',
  },
  {
    id: 'secret_lookout_stone',
    zone: 'great_lookout',
    nx: 0.72,
    ny: 0.70,
    label: 'Loose Balustrade Stone',
    rewardText: 'Tucked beneath the stone glimmers a smooth blue-silver Terrace Moonstone!',
    collectibleId: 'souvenir_moonstone',
  },
  {
    id: 'secret_grove_fern',
    zone: 'hidden_grove',
    nx: 0.44,
    ny: 0.86,
    label: 'Whispering Fern',
    rewardText: 'Parting the misty fern reveals a quiet pool shot lit by floating spores!',
    collectibleId: 'photo_secret_grove',
  },
];

export interface ParcelTask {
  recipientId: Exclude<NpcId, 'npc_yoda'>;
  recipientName: string;
  clue: string;
  itemLabel: string;
}

export const PARCEL_POOL: ParcelTask[] = [
  {
    recipientId: 'npc_bramble',
    recipientName: 'Bramble',
    clue: 'Smells of warm cinnamon and honey scones.',
    itemLabel: 'Tin of Clove Sugar',
  },
  {
    recipientId: 'npc_clover',
    recipientName: 'Clover',
    clue: 'Bound in green twine for the village botanist.',
    itemLabel: 'Moonpetal Bulb',
  },
  {
    recipientId: 'npc_shibibble',
    recipientName: 'Shibibble',
    clue: 'Marked with an archive owl wax seal.',
    itemLabel: 'Bottle of Teal Ink',
  },
  {
    recipientId: 'npc_atharbo',
    recipientName: 'Atharbo',
    clue: 'Rattles lightly like tiny brass coins.',
    itemLabel: 'Polished Compass Screw',
  },
  {
    recipientId: 'npc_fern',
    recipientName: 'Fern',
    clue: 'Tied in bright buttercup silk ribbon.',
    itemLabel: 'Spool of Meadow Silk',
  },
];

export function makeEdgeKey(a: string, b: string): string {
  return [a, b].sort().join('::');
}

export function getNpcCurrentSlot(
  npcId: NpcId,
  timePhase: TimePhase,
  fallbackZone: ZoneId,
  fallbackNx = 0.5,
  fallbackNy = 0.7
): ScheduleSlot {
  if (npcId === 'npc_yoda') {
    return { zone: fallbackZone, nx: fallbackNx, ny: fallbackNy, activity: 'Walking with you' };
  }
  const sched = NPC_SCHEDULES[npcId];
  return sched?.[timePhase] || { zone: fallbackZone, nx: fallbackNx, ny: fallbackNy, activity: 'Exploring Pondfolk' };
}
