import { ImageAssetKey } from '../../../data/imageAssets';
import { NpcId, ZoneId } from '../../../data/storyData';
import { PondAppId } from '../types';

export interface PondMapLocation {
  id: string;
  name: string;
  shortName: string;
  zoneId: ZoneId;
  xPct: number;
  yPct: number;
  stage: 1 | 2 | 3 | 4 | 5;
  unlockBeat: number;
  unlockClueText: string;
  residentId?: NpcId;
  linkedApp?: PondAppId;
  linkedAppLabel?: string;
  accent: string;
  category: 'Village Heart' | 'Resident Home' | 'Craft & Lore' | 'Mystery Site';
  tagline: string;
  summary: string;
  history: string[];
  photos: { asset: ImageAssetKey; caption: string }[];
  finds: { id: string; title: string; kind: 'Note' | 'Shortcut' | 'Artifact' | 'Memory'; detail: string }[];
  /** Hidden discovery that unlocks this spot early if inspected directly on the map */
  discoverSecretId?: string;
  requiredPathFrom?: string;
}

export interface PondMapHiddenObject {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  note: string;
  clueTag: string;
  unlocksLocationId?: string;
  secretId?: string;
  icon: 'compass' | 'lantern' | 'scroll' | 'key' | 'flower';
}

export interface PondMapPath {
  id: string;
  from: string;
  to: string;
  label: string;
  isHidden?: boolean;
  /** Quadratic curve control point offset in SVG % coords */
  cx: number;
  cy: number;
}

export const PONDMAP_LOCATIONS: PondMapLocation[] = [
  {
    id: 'village_square',
    name: 'The Village Square',
    shortName: 'Village Square',
    zoneId: 'village',
    xPct: 45,
    yPct: 49,
    stage: 1,
    unlockBeat: 1,
    unlockClueText: 'Always open — the warm heart of PondFolk.',
    linkedApp: 'gazette',
    linkedAppLabel: 'Read Pond Gazette',
    accent: '#9A5B2A',
    category: 'Village Heart',
    tagline: 'Announcements, noticeboard notes & community tea tables',
    summary:
      'Ringed by teal-shingled gables, warm brick bakeries, and the arched cedar bridge, the Village Square is where every rumor begins and every neighbor pauses for chamomile.',
    history: [
      'Originally built around a flat limestone millstone where early frogs traded pressed leaves and jars of pond honey.',
      'The weathered noticeboard at its north corner still holds layers of festival bills, cricket fixtures, and stray poems pinned under brass tacks.',
      'Old photographs show rows of paper lanterns strung directly across the tea circle during the annual Pond Celebration.',
    ],
    photos: [
      { asset: 'bgVillageDay', caption: 'Morning light across the Square and timber bridge.' },
      { asset: 'boatSquareGathering', caption: 'Villagers pausing beside the noticeboard for afternoon tea.' },
    ],
    finds: [
      { id: 'sq_board', title: 'Pinned Festival Flyer (Faded)', kind: 'Note', detail: '“Annual Lantern Float — Bring one folded paper wish and a dry coat!” (Date smudged by rain.)' },
      { id: 'sq_bench', title: 'Bramble’s Scone Chalkboard', kind: 'Note', detail: 'Today’s special: Warm blackberry honey scones, best enjoyed beside the bridge ripples.' },
      { id: 'sq_shortcut', title: 'Cobblestone Alleyway', kind: 'Shortcut', detail: 'Cuts smoothly behind the bakery toward Yoda’s garden gate.' },
    ],
  },
  {
    id: 'yodas_cottage',
    name: "Yoda's Cottage",
    shortName: "Yoda's Cottage",
    zoneId: 'yoda_cottage',
    xPct: 20,
    yPct: 58,
    stage: 1,
    unlockBeat: 1,
    unlockClueText: 'Always open — your constant companion’s woodland study.',
    residentId: 'npc_yoda',
    linkedApp: 'residents',
    linkedAppLabel: 'Chat with Yoda',
    accent: '#3F6B43',
    category: 'Resident Home',
    tagline: "Explorer's notes, hand-inked maps & mossy shortcuts",
    summary:
      'Tucked under sloping cedar eaves with a sunlit window overlooking the lower pond, Yoda’s Cottage smells of beeswax, pine needles, and fresh paper boats waiting to be folded.',
    history: [
      'Before moving in, Yoda spent two summers walking every deer path around the valley and sketching them onto linen scraps.',
      'A tiny oak table by the hearth holds jars of stickers, varnished brushes, and a well-thumbed brass compass.',
      'On rainy afternoons, Yoda keeps two mugs hanging right by the kettle—one always reserved for a visitor.',
    ],
    photos: [
      { asset: 'bgYodaCottage', caption: 'Sunbeams hitting Yoda’s craft table and pond window.' },
      { asset: 'willowbankCottage', caption: 'Quiet timber path curving beside the garden fence.' },
    ],
    finds: [
      { id: 'yoda_notes', title: 'Yoda’s Shortcut Sketch', kind: 'Shortcut', detail: '“Behind the mossy willow lies an old root-archway straight to the Hidden Grove—nobody remembers it except us!”' },
      { id: 'yoda_ink', title: 'Blue-Green Fountain Bottle', kind: 'Artifact', detail: 'Wait a moment… this exact shade of pond-teal ink matches the writing inside the mysterious paper boats!' },
      { id: 'yoda_tea', title: 'Spare Teacup Note', kind: 'Note', detail: '“Whenever the map feels too big, stop by and we’ll walk it together.”' },
    ],
  },
  {
    id: 'shibibbles_library',
    name: "Shibibble's Library",
    shortName: "Shibibble's Library",
    zoneId: 'hollow_tree',
    xPct: 81,
    yPct: 60,
    stage: 2,
    unlockBeat: 6,
    unlockClueText: 'Meet Shibibble or follow the east lantern trail (Phase 2).',
    residentId: 'npc_shibibble',
    linkedApp: 'library',
    linkedAppLabel: 'Open Library App',
    accent: '#6F4932',
    category: 'Craft & Lore',
    tagline: 'Books, pressed letters, poems & old village records',
    summary:
      'Floor-to-ceiling oak bookshelves curve right into the trunk of an ancient willow-oak, filled with hand-stitched chronicles, riddle slips, and warm green reading lamps.',
    history: [
      'Shibibble began archiving PondFolk’s stray recipes, winter poems, and wedding vows when she was scarcely tall enough to reach the third shelf.',
      'Three fragile pages are famously missing from the oldest pond chronicle—the very chapter describing why the village stopped celebrating.',
      'Every letter that reaches the Hollow Tree receives a neat pressed fern leaf as its bookmark.',
    ],
    photos: [
      { asset: 'bgHollowTree', caption: 'Lantern-lit reading galleries inside the old oak trunk.' },
      { asset: 'sceneHollowTree', caption: 'Stacks of cream folios tied with linen ribbon.' },
    ],
    finds: [
      { id: 'shib_folio', title: 'Volume IV: The Old Chronicle', kind: 'Note', detail: 'Three pages have been gently lifted out along the stitched spine—not torn, just tucked away safely.' },
      { id: 'shib_poem', title: 'Pressed Bookmark Verse', kind: 'Memory', detail: '“Some stories wait in silent ink until a newcomer asks the right question.”' },
      { id: 'shib_box', title: 'Locked Letter Drawer', kind: 'Artifact', detail: 'Stamped with faint wax smudges matching the handwriting found on late-night notes.' },
    ],
    discoverSecretId: 'obj_lantern_post',
    requiredPathFrom: 'village_square',
  },
  {
    id: 'cricket_grounds',
    name: 'Cricket Grounds',
    shortName: 'Cricket Grounds',
    zoneId: 'wildflower_commons',
    xPct: 79,
    yPct: 27,
    stage: 2,
    unlockBeat: 8,
    unlockClueText: 'Follow the clover path north-east of the Square (or play an over).',
    residentId: 'npc_ishnoodle',
    linkedApp: 'events',
    linkedAppLabel: 'Play Cricket Match',
    accent: '#B07228',
    category: 'Craft & Lore',
    tagline: "Ishnoodle's matches, chalked wickets & brass trophies",
    summary:
      'Sun-drenched Wildflower Commons stretches wide and bright beneath drooping willows, marked with crisp lime wickets and surrounded by spectator logs dusted in buttercups.',
    history: [
      'Every spring, Captain Ishnoodle trims the meadow grass by hand with brass shears to keep the boundary roll “fair and lively.”',
      'The cedar pavilion trophy shelf still proudly displays the chipped Acorn Cup won during the last grand festival summer.',
      'Lately, neighbors have noticed Ishnoodle slipping away mid-practice carrying mysterious chalk bags toward the north-east trees.',
    ],
    photos: [
      { asset: 'bgWildflowerCommons', caption: 'Bright afternoon sky across Wildflower Commons.' },
      { asset: 'sceneCommonsCricket', caption: 'Wickets chalked fresh beside the buttercup boundary.' },
    ],
    finds: [
      { id: 'crk_cup', title: 'The Acorn Cup Trophy', kind: 'Artifact', detail: 'Engraved softly: “Awarded to the kindest swing across the buttercup hedge.”' },
      { id: 'crk_note', title: 'Ishnoodle’s Practice Ledger', kind: 'Note', detail: 'One entry scribbled in haste: “Leave field early at 4 PM — check lantern rope height near the clearing!”' },
      { id: 'crk_branch', title: 'High Willow Scroll', kind: 'Artifact', detail: 'A rolled ribbon scroll retrieved from the tallest branch overlooking the pitch.' },
    ],
    requiredPathFrom: 'village_square',
  },
  {
    id: 'atharbos_house',
    name: "Atharbo's House",
    shortName: "Atharbo's House",
    zoneId: 'village',
    xPct: 58,
    yPct: 68,
    stage: 2,
    unlockBeat: 6,
    unlockClueText: 'Inspect the brass curiosity stall south of the bridge.',
    residentId: 'npc_atharbo',
    linkedApp: 'residents',
    linkedAppLabel: 'Visit Atharbo',
    accent: '#A86E2A',
    category: 'Resident Home',
    tagline: 'Strange objects, brass curios & unexpected discoveries',
    summary:
      'Half tidy timber cottage, half joyful rummage cabinet. Brass pocket lenses, mismatched buttons, coils of festival bunting, and humming bells spill comfortably over every wooden sill.',
    history: [
      'Atharbo claims every object inside has a story—even the single bronze teacup that only rings when thunder rolls across the valley.',
      'Once tripped over a mossy cedar chest and accidentally rediscovered PondFolk’s original stitched festival pennants.',
      'Neighbors are strongly advised to watch their boots around the doorway during decoration week.',
    ],
    photos: [
      { asset: 'moodLilyMarket', caption: 'Bunting, bells, and cheerful brass wares beside the path.' },
      { asset: 'mossgateStudy', caption: 'Atharbo’s sunlit roof overflowing with ivy and odd treasures.' },
    ],
    finds: [
      { id: 'ath_lens', title: 'Pocket Magnifying Glass', kind: 'Artifact', detail: 'Polished crystal glass—spots tiny pencil notes hidden in letter margins.' },
      { id: 'ath_ribbon', title: 'Spool of Gold Bunting', kind: 'Artifact', detail: 'Suspiciously fresh marigold ribbon identical to strands caught near the north-east glade.' },
      { id: 'ath_chest', title: 'Cedar Chest Scrap', kind: 'Note', detail: 'Inside sits a faded brass bell engraved with a lily leaf—the missing centerpiece of the old fair.' },
    ],
    requiredPathFrom: 'village_square',
  },
  {
    id: 'jasbeans_workshop',
    name: "Jasbean's Workshop",
    shortName: "Jasbean's Workshop",
    zoneId: 'great_lookout',
    xPct: 19,
    yPct: 24,
    stage: 3,
    unlockBeat: 10,
    unlockClueText: 'Climb the terrace path north-west (or open the blueprint clue).',
    residentId: 'npc_jasbean',
    linkedApp: 'workshop',
    linkedAppLabel: 'Open Workshop App',
    accent: '#285F68',
    category: 'Craft & Lore',
    tagline: 'Inventions, experiments, star-lanterns & cipher blueprints',
    summary:
      'Perched high along the breezy Lookout terrace, Jasbean’s studio is lined with charcoal sketches, miniature self-righting paper boats, rune dials, and softly ticking brass wonders.',
    history: [
      'Jasbean designed the village’s first floating oil-paper lantern so flames would stay glowing gently even across pond breezes.',
      'Blueprint shelves hold three separate ink analyses comparing nib pressure across the mystery boats.',
      'A sheet tucked beneath the drafting lamp reads simply: “Project Star-Canopy — For a very special night.”',
    ],
    photos: [
      { asset: 'bgGreatLookout', caption: 'High terrace views catching golden sunset clouds.' },
      { asset: 'pondfolkSunsetLookout', caption: 'Jasbean’s favorite evening spot for testing star-lanterns.' },
    ],
    finds: [
      { id: 'jas_blue', title: 'Rune Lock Blueprint', kind: 'Note', detail: 'Margin reminder: “First the falling Leaf, then the gentle Wave, last one quiet Star.”' },
      { id: 'jas_lantern', title: 'Miniature Star-Lantern', kind: 'Artifact', detail: 'A revolving brass globe projecting tiny soft constellations onto the ceiling beams.' },
      { id: 'jas_shortcut', title: 'Terrace Wind Line', kind: 'Shortcut', detail: 'Shows the exact golden breeze path drifting directly over the Hidden Grove.' },
    ],
    discoverSecretId: 'obj_brass_vane',
    requiredPathFrom: 'village_square',
  },
  {
    id: 'shububbles_cottage',
    name: "Ashitella's Flower Cottage",
    shortName: "Ashitella's",
    zoneId: 'village',
    xPct: 33,
    yPct: 77,
    stage: 4,
    unlockBeat: 18,
    unlockClueText: 'Inspect the Bridge Plank secret or reach Phase 3–4.',
    residentId: 'npc_shububble',
    linkedApp: 'residents',
    linkedAppLabel: 'Visit Ashitella',
    accent: '#B85D78',
    category: 'Resident Home',
    tagline: 'Wildflower porch, honey-peach iced tea & the warmest advice in town',
    summary:
      'Tucked beside sun-warmed daisies and hanging glass chimes, Ashitella’s Flower Cottage bursts with pastel ribbons, cozy cushions, and the smell of sweet honey-peach tea—always ready for Riyan to drop by.',
    history: [
      'The moment Ashitella moved onto the willow lane, she hung fairy paper garlands and turned the quiet cedar step into PondFolk’s favorite hangout porch.',
      'She swears she and Riyan have known each other forever, trading cheerful pep talks, dreamy stories, and fresh wildflower bouquets with every passerby.',
      'Right beside her porch railings, you can even spot the carved cedar pegs Shibibble set into the bridge planks years ago.',
    ],
    photos: [
      { asset: 'portraitAshitella', caption: 'Ashitella waving warmly with wildflowers and a steaming floral teacup.' },
      { asset: 'starlightHearth', caption: 'String lights twinkling softly over Ashitella’s cozy porch step.' },
    ],
    finds: [
      { id: 'shu_pegs', title: 'Ashitella’s Floral Teacup', kind: 'Memory', detail: 'Always filled with chilled honey-peach tea and a tiny sprig of fresh mint for Riyan.' },
      { id: 'shu_cups', title: 'Daisy Crown & Ribbons', kind: 'Artifact', detail: 'Hand-braided with buttercups and dusty-rose silk for the big village celebration.' },
      { id: 'shu_candle', title: 'Sunny Advice Cards', kind: 'Note', detail: 'Sweet handwritten reminders pinned by the door: “Breathe, sparkle, and trust your own cozy pace!”' },
    ],
    discoverSecretId: 'obj_bridge_plank',
    requiredPathFrom: 'yodas_cottage',
  },
  {
    id: 'forgotten_pond',
    name: 'The Forgotten Pond',
    shortName: 'Forgotten Pond',
    zoneId: 'hidden_grove',
    xPct: 68,
    yPct: 83,
    stage: 5,
    unlockBeat: 16,
    unlockClueText: 'Uncover the Whispering Fern clue or advance the Forgotten Pond mystery.',
    linkedApp: 'detective',
    linkedAppLabel: 'Open Detective Files',
    accent: '#2D6B6A',
    category: 'Mystery Site',
    tagline: 'The hidden sanctuary tied to the central PondFolk mystery',
    summary:
      'Beyond a veil of whispering ferns lies an overgrown stone terrace draped in old ribbons. When evening settles, soft golden blossoms mirror across the stillness like floating memories.',
    history: [
      'Once the radiant heart of PondFolk’s biggest annual celebration—alive with lantern boats, cricket laughter, and honey scones.',
      'No storm ever ruined it; villagers simply hurried forward into busy seasons until the lanterns dimmed one autumn and stayed unlit.',
      'Footprints and warm ribbon threads show that six friends have quietly returned here to light it back up—for you.',
    ],
    photos: [
      { asset: 'bgHiddenGrove', caption: 'Quiet lantern blossoms waking around the Forgotten Pond.' },
      { asset: 'sceneHiddenGrove', caption: 'Ancient stone terrace rediscovered behind the reeds.' },
      { asset: 'pondfolkBirthdayGlade', caption: 'The clearing ready to shine again beneath starlight.' },
    ],
    finds: [
      { id: 'fp_latch', title: 'Tarnished Lantern Latch', kind: 'Artifact', detail: 'Carved softly on the inner rim: “Where the village meets again, begin anew.”' },
      { id: 'fp_ribbons', title: 'Preserved Paper Bunting', kind: 'Memory', detail: 'Draped lovingly over old willow branches—waiting for a single spark of laughter.' },
      { id: 'fp_path', title: 'Hidden Glade Lantern Trail', kind: 'Shortcut', detail: 'Connects directly from the Forgotten Pond shore straight up to the Birthday Clearing.' },
    ],
    discoverSecretId: 'obj_whispering_fern',
    requiredPathFrom: 'shububbles_cottage',
  },
];

export const PONDMAP_HIDDEN_OBJECTS: PondMapHiddenObject[] = [
  {
    id: 'obj_lantern_post',
    label: 'Mossy Signpost Lantern',
    xPct: 62,
    yPct: 48,
    note: 'A brass key tag hangs beneath the lantern: “East trail leads directly to Shibibble’s Library shelves!”',
    clueTag: 'Map Clue',
    unlocksLocationId: 'shibibbles_library',
    icon: 'lantern',
  },
  {
    id: 'obj_bridge_plank',
    label: 'Loose Cedar Bridge Plank',
    xPct: 37,
    yPct: 63,
    note: 'Underneath the third plank rests a smooth carved peg stamped with “S”—Shibibble’s quiet signature from when she mended the bridge before dawn.',
    clueTag: 'Shibibble Trace',
    unlocksLocationId: 'shububbles_cottage',
    icon: 'key',
  },
  {
    id: 'obj_brass_vane',
    label: 'Spinning Wind Vane',
    xPct: 33,
    yPct: 33,
    note: 'Jasbean’s tiny copper arrow points stubbornly north-west toward the Lookout Workshop—with a note reading “Bring tea!”',
    clueTag: 'Shortcut Found',
    unlocksLocationId: 'jasbeans_workshop',
    icon: 'compass',
  },
  {
    id: 'obj_whispering_fern',
    label: 'Whispering Fern Arch',
    xPct: 55,
    yPct: 84,
    note: 'Parting the misty fronds reveals worn limestone steps leading down to the Forgotten Pond terrace!',
    clueTag: 'Hidden Path',
    unlocksLocationId: 'forgotten_pond',
    secretId: 'secret_grove_fern',
    icon: 'flower',
  },
  {
    id: 'obj_willow_note',
    label: 'Hollow Willow Knothole',
    xPct: 28,
    yPct: 45,
    note: 'Folded tightly inside: “Six friends keep a lantern hidden north-east of the Square. Keep following the ripples.”',
    clueTag: 'Secret Note',
    secretId: 'secret_village_willow',
    icon: 'scroll',
  },
];

export const PONDMAP_PATHS: PondMapPath[] = [
  { id: 'p_sq_yoda', from: 'village_square', to: 'yodas_cottage', label: 'Lower Lane', cx: 31, cy: 52 },
  { id: 'p_sq_shib', from: 'village_square', to: 'shibibbles_library', label: 'East Archive Walk', cx: 64, cy: 52 },
  { id: 'p_sq_crick', from: 'village_square', to: 'cricket_grounds', label: 'Clover Trail', cx: 62, cy: 36 },
  { id: 'p_sq_ath', from: 'village_square', to: 'atharbos_house', label: 'Bridge Road', cx: 52, cy: 59 },
  { id: 'p_sq_jas', from: 'village_square', to: 'jasbeans_workshop', label: 'Terrace Steps', cx: 31, cy: 34, isHidden: true },
  { id: 'p_yoda_shu', from: 'yodas_cottage', to: 'shububbles_cottage', label: 'Willow Bank Path', cx: 24, cy: 70, isHidden: true },
  { id: 'p_shu_pond', from: 'shububbles_cottage', to: 'forgotten_pond', label: 'Reeds Shortcut', cx: 50, cy: 84, isHidden: true },
  { id: 'p_shib_pond', from: 'shibibbles_library', to: 'forgotten_pond', label: 'Lantern Trail', cx: 77, cy: 73, isHidden: true },
];
