import { ImageAssetKey } from './imageAssets';

export type ZoneId =
  | 'player_cottage'
  | 'village'
  | 'wildflower_commons'
  | 'great_lookout'
  | 'hidden_grove'
  | 'yoda_cottage'
  | 'hollow_tree'
  | 'birthday_clearing';

export type PaperBoatId =
  | 'boat_01'
  | 'boat_02'
  | 'boat_03'
  | 'boat_04'
  | 'boat_05'
  | 'boat_06'
  | 'boat_07'
  | 'boat_08'
  | 'boat_09';

export type PaperBoatContentType =
  | 'illustrated_letter'
  | 'noticeboard_doodles'
  | 'notes_and_postal'
  | 'reconstructed_letter'
  | 'activity_map'
  | 'folded_sunset_letter'
  | 'poem_and_confession'
  | 'craft_instructions'
  | 'blank_page';

export type NpcId =
  | 'npc_yoda'
  | 'npc_shibibble'
  | 'npc_ishnoodle'
  | 'npc_atharbo'
  | 'npc_jasbean'
  | 'npc_shububble'
  | 'npc_bramble'
  | 'npc_clover'
  | 'npc_pipkin'
  | 'npc_barnaby'
  | 'npc_fern';

export type YodaState =
  | 'idle'
  | 'following'
  | 'interacting'
  | 'scripted_movement'
  | 'observing'
  | 'celebrating';

export type InventoryCategory =
  | 'quest'
  | 'collectible'
  | 'flower'
  | 'craft'
  | 'decoration'
  | 'keepsake';

export interface PaperBoatData {
  id: PaperBoatId;
  order: number;
  chapter: number;
  location: ZoneId;
  locationLabel: string;
  contentType: PaperBoatContentType;
  unlockCondition: string;
  atlasEntry: string;
  x: number;
  y: number;
  content: {
    title: string;
    subtitle: string;
    text: string;
    secondaryText?: string;
    postalSender?: string;
    postalMessage?: string;
    fragments?: { id: string; order: number; text: string }[];
    doodles?: string[];
    illustration: ImageAssetKey;
    illustrationCaption: string;
  };
  yodaReaction: string;
  atlasSummary: string;
  associatedNpc: NpcId;
}

export interface QuestObjective {
  id: string;
  type:
    | 'discover_object'
    | 'interact_npc'
    | 'visit_location'
    | 'collect_item'
    | 'complete_minigame'
    | 'read_boat'
    | 'solve_puzzle';
  label: string;
  targetId: string;
}

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  assignedNpc: NpcId;
  chapter: number;
  optional: boolean;
  startCondition: string;
  objectives: QuestObjective[];
  rewardText: string;
}

export interface ChapterDefinition {
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  summary: string;
  requiredBoats: PaperBoatId[];
  requiredScenes: string[];
  requiredQuests: string[];
}

export interface InventoryItemDef {
  id: string;
  name: string;
  category: InventoryCategory;
  description: string;
  isQuestItem: boolean;
}

export interface DialogueChoice {
  label: string;
  nextDialogueId: string | null;
  completionEvent?: string;
}

export interface DialogueNode {
  id: string;
  speakerId: NpcId;
  triggerCondition: string;
  text: string;
  choices?: DialogueChoice[];
  nextDialogueId?: string | null;
  sceneTransition?: string;
  completionEvent?: string;
}

export interface BirthdayPreparationState {
  decorationsPrepared: boolean;
  entertainmentPrepared: boolean;
  specialCreationCompleted: boolean;
  dedicationWritten: boolean;
  thoughtfulDetailAdded: boolean;
  celebrationLocationUnlocked: boolean;
}

export const CHAPTER_DEFINITIONS: ChapterDefinition[] = [
  {
    number: 1,
    title: 'Chapter 1 · Arrival',
    subtitle: 'A new roof, a brass key, and the first folded boat',
    summary:
      'Unpack inside your sunlit Pondfolk cottage, claim your Cottage Brass Key, walk two landmarks with Yoda, and investigate a paper boat that knows far too much about Biscuit Cotton.',
    requiredBoats: ['boat_01', 'boat_02'],
    requiredScenes: ['arrival_intro', 'cottage_key_claimed'],
    requiredQuests: ['quest_arrival_village'],
  },
  {
    number: 2,
    title: 'Chapter 2 · First Connection',
    subtitle: 'Greenhouse scraps, wax seals, and three-hour talks',
    summary:
      'Follow torn linen corners beside the Old Greenhouse, open a brief message from the Village Post, and piece together riverside scraps from a conversation that refused to end.',
    requiredBoats: ['boat_03', 'boat_04'],
    requiredScenes: ['biscuit_cotton_post'],
    requiredQuests: ['quest_first_connection'],
  },
  {
    number: 3,
    title: 'Chapter 3 · Shared Adventures',
    subtitle: 'Wildflower wickets, brass lenses, and sideways detours',
    summary:
      'Roam Wildflower Commons with Yoda, face Ishnoodle’s spirited six-ball over, collect Atharbo’s pocket lens, and ask Jasbean to inspect the recurring handwriting.',
    requiredBoats: ['boat_05'],
    requiredScenes: ['wildflower_exploration'],
    requiredQuests: ['quest_shared_adventures'],
  },
  {
    number: 4,
    title: 'Chapter 4 · Above the Quiet Village',
    subtitle: 'Golden dusk on the terrace and blossoms after dark',
    summary:
      'Step away from the bustle at the Great Lookout as sunset warms the pond roofs, then follow an unsigned poem resting beneath luminous petals in the Hidden Grove.',
    requiredBoats: ['boat_06', 'boat_07'],
    requiredScenes: ['lookout_sunset_scene', 'grove_confession_scene'],
    requiredQuests: ['quest_lookout_and_letter'],
  },
  {
    number: 5,
    title: 'Chapter 5 · The Missing Chapter',
    subtitle: 'Painted varnish, archival ink, and one untouched page',
    summary:
      'Spend an afternoon of stickers and paint at Yoda’s craft table, hear Shibibble unite all eight boats inside the Hollow Tree, and discover why the ninth boat remains blank.',
    requiredBoats: ['boat_08', 'boat_09'],
    requiredScenes: ['cottage_art_scene', 'hollow_tree_reveal'],
    requiredQuests: ['quest_final_chapter'],
  },
];

export const PAPER_BOATS: PaperBoatData[] = [
  {
    id: 'boat_01',
    order: 1,
    chapter: 1,
    location: 'village',
    locationLabel: 'Village Entrance · Biscuit Cotton Signpost',
    contentType: 'illustrated_letter',
    unlockCondition: 'cottage_and_tour_complete',
    atlasEntry: 'arrival_fragment',
    x: 280,
    y: 780,
    content: {
      title: 'Boat 01 · The Arrival',
      subtitle: 'Creased travel note found drifting beside the signpost',
      text: 'He had spent far too many seasons among unfamiliar lily pads. One brisk morning, he packed a single leather suitcase far heavier than himself, closed the iron gate of Biscuit Cotton behind him, and followed the reed road until the lanterns of Pondfolk came into view.',
      doodles: ['Oversized leather suitcase', 'Weathered road signpost', 'Faint spires of Biscuit Cotton'],
      illustration: 'pondfolkPaperBoatPond',
      illustrationCaption: 'Paper boats gliding past teal-shingled cottages while two flower-crowned frogs watch the ripples.',
    },
    yodaReaction: '“Hold on... how could a folded paper boat beside your new lane know you just left Biscuit Cotton? Let’s check the Square Noticeboard together—something tells me this isn’t a coincidence.”',
    atlasSummary: 'A travel-worn note describing the morning you left Biscuit Cotton behind—sparking a quiet village mystery.',
    associatedNpc: 'npc_yoda',
  },
  {
    id: 'boat_02',
    order: 2,
    chapter: 1,
    location: 'village',
    locationLabel: 'Village Square · Community Noticeboard',
    contentType: 'noticeboard_doodles',
    unlockCondition: 'boat_01_discovered',
    atlasEntry: 'great_pond_gathering',
    x: 785,
    y: 485,
    content: {
      title: 'Boat 02 · The Great Pond Gathering',
      subtitle: 'Pinned behind curled notices in the Village Square',
      text: 'A newcomer wandered into the square as teacups clinked under striped parasols. He did not know a single frog by name, yet the pond had a quiet, unmistakable habit of shifting a wooden chair aside to make room for one more.',
      doodles: ['Teacups on round garden tables', 'Pressed daisy pinned to oak', 'A newcomer holding a leather bag'],
      illustration: 'boatSquareGathering',
      illustrationCaption: 'A sunlit village square humming with teacups while a newcomer pauses shyly beside the wooden noticeboard.',
    },
    yodaReaction: '“Big gatherings always feel loud at the doorway. Still, give Pondfolk half a pot of chamomile and somehow everyone remembers your name.”',
    atlasSummary: 'A sunlit sketch of a newcomer standing at the edge of the Village Square noticeboard circle.',
    associatedNpc: 'npc_shibibble',
  },
  {
    id: 'boat_03',
    order: 3,
    chapter: 2,
    location: 'village',
    locationLabel: 'Old Greenhouse Pathway',
    contentType: 'notes_and_postal',
    unlockCondition: 'chapter_2_started',
    atlasEntry: 'first_encounter',
    x: 420,
    y: 350,
    content: {
      title: 'Boat 03 · The First Encounter',
      subtitle: 'Found on the rosemary bench beside a coral wax seal',
      text: 'Their paths crossed once beside the rain-warmed glass of the Old Greenhouse. Neither frog attempted a grand speech—only a brief nod, a glance over one shoulder, and the faint scent of crushed ivy.',
      secondaryText: 'By afternoon, a crisp linen envelope waited beneath a sprig of fern:',
      postalSender: 'Yoda · Village Post',
      postalMessage: '“So... how was Biscuit Cotton?”',
      doodles: ['Winding mossy flagstones', 'Ivy across glass arches', 'Coral wax seal pressed with a leaf'],
      illustration: 'boatGreenhousePost',
      illustrationCaption: 'Two frogs crossing quietly past the mossy glasshouse beside a wax-sealed letter on the wooden bench.',
    },
    yodaReaction: '“Look at the neatness of that wax seal—and that handwriting looks awfully familiar. Still, ‘how was Biscuit Cotton’ is a respectable way to break the ice.”',
    atlasSummary: 'Two crossing paths past the Old Greenhouse, followed by a coral-sealed slip asking about Biscuit Cotton.',
    associatedNpc: 'npc_yoda',
  },
  {
    id: 'boat_04',
    order: 4,
    chapter: 2,
    location: 'village',
    locationLabel: 'Riverside Path',
    contentType: 'reconstructed_letter',
    unlockCondition: 'boat_03_discovered',
    atlasEntry: 'too_many_words',
    x: 1185,
    y: 935,
    content: {
      title: 'Boat 04 · Two Frogs and Too Many Words',
      subtitle: 'Pieced together from four riverside paper slips',
      text: 'It began with one harmless question. Then another followed before the kettle had even cooled. Soon the replies stretched past the reeds and down the bridge until even Pipkin the postman began keeping spare inkwells in his cap.',
      fragments: [
        { id: 'frag_1', order: 1, text: '“One more thing before I go...”' },
        { id: 'frag_2', order: 2, text: '“Wait—I completely forgot to tell you something.”' },
        { id: 'frag_3', order: 3, text: '“This really was meant to be a short note.”' },
        { id: 'frag_4', order: 4, text: '“How on earth has it already been three hours?”' },
      ],
      doodles: ['Ink-smudged margins', 'Stacks of tied envelopes', 'A very patient postman cap'],
      illustration: 'pondfolkPaperBoatPond',
      illustrationCaption: 'Paper boats drifting lazily past the river stones as an afternoon slips comfortably into dusk.',
    },
    yodaReaction: '“In my defence, sundials are terribly unreliable when somebody is actually fun to talk to.”',
    atlasSummary: 'A cheerful riverside letter reconstructed from four scraps about conversations that refused to end.',
    associatedNpc: 'npc_yoda',
  },
  {
    id: 'boat_05',
    order: 5,
    chapter: 3,
    location: 'wildflower_commons',
    locationLabel: 'Wildflower Commons',
    contentType: 'activity_map',
    unlockCondition: 'wildflower_exploration_done',
    atlasEntry: 'day_of_absolutely_nothing',
    x: 560,
    y: 430,
    content: {
      title: 'Boat 05 · The Day of Absolutely Nothing',
      subtitle: 'Grass-stained meadow note tucked beneath the bunting',
      text: 'They set out across the commons looking for a proper adventure. Fortunately, the afternoon had no intention of keeping a timetable—only sunlit wickets, visiting woodland neighbours with baskets of scones, and buttercups taller than a teacup.',
      doodles: ['Wooden cricket wickets', 'A striped picnic parasol', 'A round beetle riding a clover leaf'],
      illustration: 'sceneCommonsCricket',
      illustrationCaption: 'Woodland neighbours gathering with scones and bunting along the sunlit meadow cricket pitch.',
    },
    yodaReaction: '“Mark my words: the afternoons without a proper agenda are always the ones you remember years later.”',
    atlasSummary: 'Notes from a sunlit Wildflower Commons detour filled with cricket, clover, and unplanned laughter.',
    associatedNpc: 'npc_ishnoodle',
  },
  {
    id: 'boat_06',
    order: 6,
    chapter: 4,
    location: 'great_lookout',
    locationLabel: 'Great Lookout · High Garden Terrace',
    contentType: 'folded_sunset_letter',
    unlockCondition: 'lookout_sunset_scene_done',
    atlasEntry: 'above_the_lily_pads',
    x: 420,
    y: 235,
    content: {
      title: 'Boat 06 · Above the Lily Pads',
      subtitle: 'Folded beside the warm timber terrace bench at dusk',
      text: 'Climb until the village voices turn to soft hush. Find the narrow stone garden where the horizon burns like marmalade. Some truths feel steadier spoken high above the rooftops, with room enough to let the silence answer back.',
      doodles: ['Lanterns twinkling far below', 'Two quiet seats on a bench', 'Warm amber sky over the pond'],
      illustration: 'pondfolkSunsetLookout',
      illustrationCaption: 'High above the village roofs, two frogs rest side by side as amber dusk settles across the water.',
    },
    yodaReaction: '“Thank you for sitting up here with me. I like how gentle the whole world sounds when we’re above the lily pads.”',
    atlasSummary: 'Discovered after an honest sunset pause high above Pondfolk—marking a first hug and held hands.',
    associatedNpc: 'npc_yoda',
  },
  {
    id: 'boat_07',
    order: 7,
    chapter: 4,
    location: 'hidden_grove',
    locationLabel: 'Hidden Grove · Beneath the Night Blossoms',
    contentType: 'poem_and_confession',
    unlockCondition: 'grove_poem_clue_done',
    atlasEntry: 'unsigned_letter',
    x: 545,
    y: 370,
    content: {
      title: 'Boat 07 · The Unsigned Letter',
      subtitle: 'Folded poem resting among luminous aqua blossoms',
      text: 'I have carried a small secret beneath my tongue longer than I meant to keep it hidden. The lantern-lit pond already knows the shape of it; perhaps it is time someone else heard it aloud.',
      doodles: ['Stepping stones in emerald water', 'Two tiny frogs along the margin', 'Pressed aqua blossoms'],
      illustration: 'sceneHiddenGrove',
      illustrationCaption: 'A delicate paper boat and unsigned poem glowing softly beneath luminous willow-shaded blossoms.',
    },
    yodaReaction: '“I’m so glad neither of us left that secret tucked beneath a lily pad forever.”',
    atlasSummary: 'An unsigned poem found beneath glowing petals that led to an honest confession and a quiet first kiss.',
    associatedNpc: 'npc_jasbean',
  },
  {
    id: 'boat_08',
    order: 8,
    chapter: 5,
    location: 'yoda_cottage',
    locationLabel: 'Yoda’s Cottage · Craft Table',
    contentType: 'craft_instructions',
    unlockCondition: 'cottage_art_activity_done',
    atlasEntry: 'extremely_serious_art_project',
    x: 365,
    y: 260,
    content: {
      title: 'Boat 08 · An Extremely Serious Art Project',
      subtitle: 'Splattered with clover green, marigold, and gold leaf',
      text: 'The artist held no credentials whatsoever. The canvas had no realistic hope of escaping. History will record only that three jars of varnish, twelve stickers, and zero regrets were involved.',
      doodles: ['Gold star and daisy stamps', 'Tiny glass varnish jars', 'One remarkably dignified frog portrait'],
      illustration: 'pondfolkCottageInterior',
      illustrationCaption: 'Sunlight spilling across the wooden craft table, brimming with brushes, sticker sheets, and tea.',
    },
    yodaReaction: '“Museum-worthy, honestly. Next week I’m charging admission just to inspect the brushwork.”',
    atlasSummary: 'Notes from a wildly focused afternoon of stickers and nail varnish inside Yoda’s sunlit cottage.',
    associatedNpc: 'npc_yoda',
  },
  {
    id: 'boat_09',
    order: 9,
    chapter: 5,
    location: 'hollow_tree',
    locationLabel: 'Hollow Tree · Hidden Archive Room',
    contentType: 'blank_page',
    unlockCondition: 'all_eight_boats_collected',
    atlasEntry: 'the_next_chapter',
    x: 360,
    y: 230,
    content: {
      title: 'Boat 09 · The Next Chapter',
      subtitle: 'Clean linen sheet resting inside the oak archive circle',
      text: '',
      secondaryText: 'Eight folded memories surround this ninth sheet—and this one is completely blank, warm beneath the brass lamp, waiting for whatever comes next.',
      doodles: [],
      illustration: 'sceneHollowTree',
      illustrationCaption: 'Eight folded cream boats gathered in a ring inside the Hollow Tree around one luminous untouched blank boat.',
    },
    yodaReaction: '“Well... I suppose this page belongs to us both to write.”',
    atlasSummary: 'The luminous blank final page revealed once all eight memories sat in order inside the Hollow Tree.',
    associatedNpc: 'npc_shibibble',
  },
];

export const QUEST_DEFINITIONS: QuestDefinition[] = [
  {
    id: 'quest_arrival_village',
    title: 'A New Roof & a Shared Mystery',
    description: 'Settle into your Pondfolk cottage, wander two corners of the village with Yoda, and uncover who left the first two paper boats.',
    assignedNpc: 'npc_yoda',
    chapter: 1,
    optional: false,
    startCondition: 'game_started',
    objectives: [
      { id: 'obj_cottage_key', type: 'collect_item', label: 'Take your Cottage Brass Key from the welcome table', targetId: 'cottage_key' },
      { id: 'obj_tour_1', type: 'visit_location', label: 'First stop with Yoda: Village Square (Noticeboard or Shibibble)', targetId: 'tour_stop_1' },
      { id: 'obj_tour_2', type: 'visit_location', label: 'Second stop with Yoda: Pond Bridge or Trading Post', targetId: 'tour_stop_2' },
      { id: 'obj_boat_01', type: 'read_boat', label: 'Inspect Boat 01 by the Village Entrance path', targetId: 'boat_01' },
      { id: 'obj_boat_02', type: 'read_boat', label: 'Trace the Noticeboard clue to Boat 02 in Village Square', targetId: 'boat_02' },
    ],
    rewardText: 'Opens the Lost Atlas & begins Chapter 2',
  },
  {
    id: 'quest_first_connection',
    title: 'Notes Across the Path',
    description: 'Follow stray paper scraps past the Old Greenhouse, unseal the Biscuit Cotton post, and piece together the riverside letter.',
    assignedNpc: 'npc_yoda',
    chapter: 2,
    optional: false,
    startCondition: 'chapter_2_started',
    objectives: [
      { id: 'obj_greenhouse_scraps', type: 'discover_object', label: 'Follow the paper scraps past the Old Greenhouse', targetId: 'greenhouse_scraps' },
      { id: 'obj_boat_03', type: 'read_boat', label: 'Open Boat 03 & unseal the Village Post slip', targetId: 'boat_03' },
      { id: 'obj_boat_04', type: 'solve_puzzle', label: 'Piece together Boat 04 along the Riverside Path', targetId: 'boat_04' },
      { id: 'obj_talk_yoda_ch2', type: 'interact_npc', label: 'Talk with Yoda about Biscuit Cotton', targetId: 'npc_yoda' },
    ],
    rewardText: 'Opens Wildflower Commons & Chapter 3',
  },
  {
    id: 'quest_shared_adventures',
    title: 'An Unplanned Afternoon',
    description: 'Explore Wildflower Commons, face Ishnoodle at the wickets, visit Atharbo’s Trading Post, and compare clues with Jasbean.',
    assignedNpc: 'npc_ishnoodle',
    chapter: 3,
    optional: false,
    startCondition: 'chapter_3_started',
    objectives: [
      { id: 'obj_visit_commons', type: 'visit_location', label: 'Walk east to Wildflower Commons', targetId: 'wildflower_commons' },
      { id: 'obj_park_explore', type: 'discover_object', label: 'Find three curiosities in Wildflower Commons', targetId: 'wildflower_exploration' },
      { id: 'obj_cricket_game', type: 'complete_minigame', label: 'Play an over of cricket with Ishnoodle', targetId: 'cricket_minigame' },
      { id: 'obj_atharbo_trade', type: 'interact_npc', label: 'Visit Atharbo at the Trading Post', targetId: 'npc_atharbo' },
      { id: 'obj_jasbean_clue', type: 'interact_npc', label: 'Examine the boat ink with Jasbean', targetId: 'npc_jasbean' },
      { id: 'obj_boat_05', type: 'read_boat', label: 'Collect Boat 05 in Wildflower Commons', targetId: 'boat_05' },
    ],
    rewardText: 'Opens the Great Lookout & Hidden Grove',
  },
  {
    id: 'quest_lookout_and_letter',
    title: 'Above the Quiet Village',
    description: 'Walk up to the Great Lookout with Yoda at dusk, then follow a petal trail to an unsigned poem in the Hidden Grove.',
    assignedNpc: 'npc_yoda',
    chapter: 4,
    optional: false,
    startCondition: 'chapter_4_started',
    objectives: [
      { id: 'obj_visit_lookout', type: 'visit_location', label: 'Climb to the Great Lookout with Yoda', targetId: 'great_lookout' },
      { id: 'obj_lookout_bench', type: 'discover_object', label: 'Pause at the Sunset Garden Bench', targetId: 'lookout_bench' },
      { id: 'obj_boat_06', type: 'read_boat', label: 'Read Boat 06 after the sunset talk', targetId: 'boat_06' },
      { id: 'obj_visit_grove', type: 'visit_location', label: 'Enter the Hidden Grove', targetId: 'hidden_grove' },
      { id: 'obj_grove_clue', type: 'discover_object', label: 'Follow the petal trail to the unsigned poem', targetId: 'grove_petal_clue' },
      { id: 'obj_boat_07', type: 'read_boat', label: 'Share your confession & take Boat 07', targetId: 'boat_07' },
    ],
    rewardText: 'Unlocks Yoda’s Cottage & Chapter 5',
  },
  {
    id: 'quest_final_chapter',
    title: 'The Missing Chapter',
    description: 'Join Yoda inside her cottage for an afternoon of paint and stickers, then meet Shibibble inside the Hollow Tree.',
    assignedNpc: 'npc_shibibble',
    chapter: 5,
    optional: false,
    startCondition: 'chapter_5_started',
    objectives: [
      { id: 'obj_visit_cottage', type: 'visit_location', label: 'Step inside Yoda’s Cottage', targetId: 'yoda_cottage' },
      { id: 'obj_art_activity', type: 'complete_minigame', label: 'Finish the sticker & nail-paint project', targetId: 'cottage_art' },
      { id: 'obj_boat_08', type: 'read_boat', label: 'Collect Boat 08 from Yoda’s craft table', targetId: 'boat_08' },
      { id: 'obj_shibibble_explain', type: 'interact_npc', label: 'Speak with Shibibble to open the Hollow Tree', targetId: 'npc_shibibble' },
      { id: 'obj_boat_09', type: 'read_boat', label: 'Read the blank ninth boat in the Hollow Tree', targetId: 'boat_09' },
    ],
    rewardText: 'Completes the Lost Atlas & opens the Birthday Clearing',
  },
  {
    id: 'quest_optional_shububble',
    title: 'Flower Porch Tea (Optional)',
    description: 'Share iced honey-peach tea with Ashitella beside the flower porch and soak up her warmest advice.',
    assignedNpc: 'npc_shububble',
    chapter: 2,
    optional: true,
    startCondition: 'chapter_2_started',
    objectives: [
      { id: 'obj_shububble_talk', type: 'interact_npc', label: 'Visit Ashitella beside the flower porch', targetId: 'npc_shububble' },
    ],
    rewardText: 'Adds a pressed daisy bookmark & sunny note to the Atlas',
  },
  {
    id: 'quest_optional_cricket_champ',
    title: 'Ishnoodle’s Century Challenge (Optional)',
    description: 'Score 18 or more runs in a single over on the Wildflower Commons pitch.',
    assignedNpc: 'npc_ishnoodle',
    chapter: 3,
    optional: true,
    startCondition: 'chapter_3_started',
    objectives: [
      { id: 'obj_cricket_18', type: 'complete_minigame', label: 'Score 18+ runs in one over', targetId: 'cricket_high_score' },
    ],
    rewardText: 'Earns the Village Cricket Crest',
  },
];

export const INVENTORY_CATALOG: Record<string, InventoryItemDef> = {
  item_cottage_key: {
    id: 'item_cottage_key',
    name: 'Cottage Brass Key',
    category: 'quest',
    description: 'A heavy, sun-warmed brass key with a lily-pad bow—fits the painted door of your new Pondfolk home.',
    isQuestItem: true,
  },
  item_suitcase_tag: {
    id: 'item_suitcase_tag',
    name: 'Biscuit Cotton Luggage Tag',
    category: 'keepsake',
    description: 'A frayed Pond Rail boarding tag still knotted with pale linen twine.',
    isQuestItem: false,
  },
  item_greenhouse_scraps: {
    id: 'item_greenhouse_scraps',
    name: 'Greenhouse Paper Scraps',
    category: 'quest',
    description: 'Torn corners of cream stationery scattered along the damp flagstones outside the glasshouse.',
    isQuestItem: true,
  },
  item_postal_slip: {
    id: 'item_postal_slip',
    name: 'Folded Village Post Slip',
    category: 'quest',
    description: 'Stamped in pond teal and written in careful ink: “So… how was Biscuit Cotton?”',
    isQuestItem: true,
  },
  item_clover_press: {
    id: 'item_clover_press',
    name: 'Four-Leaf Clover Stem',
    category: 'flower',
    description: 'Gathered on an entirely unplanned meander through Wildflower Commons.',
    isQuestItem: false,
  },
  item_sun_buttercup: {
    id: 'item_sun_buttercup',
    name: 'Wildflower Buttercup',
    category: 'flower',
    description: 'A sunlit petal plucked beside the meadow wickets.',
    isQuestItem: false,
  },
  item_cricket_badge: {
    id: 'item_cricket_badge',
    name: 'Village Cricket Crest',
    category: 'keepsake',
    description: 'Awarded by Ishnoodle after a thoroughly spirited six-ball over.',
    isQuestItem: false,
  },
  item_brass_compass: {
    id: 'item_brass_compass',
    name: 'Atharbo’s Brass Pocket Lens',
    category: 'quest',
    description: 'A polished counter magnifier that brings faint ink watermarks cleanly into view.',
    isQuestItem: true,
  },
  item_pressed_sunset_petal: {
    id: 'item_pressed_sunset_petal',
    name: 'Lookout Sunset Blossom',
    category: 'flower',
    description: 'Picked on the high terrace while the rooftops below settled into amber dusk.',
    isQuestItem: false,
  },
  item_grove_blossom: {
    id: 'item_grove_blossom',
    name: 'Luminous Grove Petal',
    category: 'flower',
    description: 'Still faintly cool from sheltering the unsigned poem beside the emerald pool.',
    isQuestItem: false,
  },
  item_sticker_sheet: {
    id: 'item_sticker_sheet',
    name: 'Sheet of Frog & Star Stickers',
    category: 'craft',
    description: 'Bright paper stars, daisies, clovers, and tiny boats from Yoda’s desk drawer.',
    isQuestItem: false,
  },
  item_paint_set: {
    id: 'item_paint_set',
    name: 'Tiny Varnish & Paint Jars',
    category: 'craft',
    description: 'Moss green, marigold, berry rose, and pond teal pots beside a pair of fine brushes.',
    isQuestItem: false,
  },
  item_shububble_tea: {
    id: 'item_shububble_tea',
    name: 'Pressed Chamomile Bookmark',
    category: 'keepsake',
    description: 'A cheerful wildflower gift from Ashitella remembering laughs, peach tea, and bright days together.',
    isQuestItem: false,
  },
  item_party_garland: {
    id: 'item_party_garland',
    name: 'Meadow Celebration Garland',
    category: 'decoration',
    description: 'Quietly braided by the neighbours for the clearing behind the Square.',
    isQuestItem: false,
  },
};

export interface NpcProfileMeta {
  id: NpcId;
  name: string;
  role: string;
  atlasBio: string;
  homeLocation: ZoneId;
  signatureContribution: string;
}

export const NPC_PROFILES: Record<NpcId, NpcProfileMeta> = {
  npc_yoda: {
    id: 'npc_yoda',
    name: 'Yoda',
    role: 'Companion & Birthday Organiser',
    atlasBio:
      'Quick-witted, gentle, and familiar with every mossy shortcut in Pondfolk. She keeps pace beside you on every turn while quietly arranging something unforgettable.',
    homeLocation: 'village',
    signatureContribution: 'Organised the clearing celebration & lanterns',
  },
  npc_shibibble: {
    id: 'npc_shibibble',
    name: 'Shibibble',
    role: 'Literary Archivist & Storyteller',
    atlasBio:
      'Custodian of the Hollow Tree chronicle. Speaks in fond footnotes and has a sharp eye for stray pages that belong in the same book.',
    homeLocation: 'village',
    signatureContribution: 'Inscribed the birthday dedication in the Lost Atlas',
  },
  npc_ishnoodle: {
    id: 'npc_ishnoodle',
    name: 'Ishnoodle',
    role: 'Cricket Captain & Social Organiser',
    atlasBio:
      'Keeps the Wildflower Commons pitch mowed to the millimetre, wears a striped scarf in every season, and can turn any quiet afternoon into an event.',
    homeLocation: 'wildflower_commons',
    signatureContribution: 'Strung the clearing lights & organised evening games',
  },
  npc_atharbo: {
    id: 'npc_atharbo',
    name: 'Atharbo',
    role: 'Trading Post Keeper & Collector',
    atlasBio:
      'Wears an ochre tweed waistcoat with deep pockets full of ribbons, brass lenses, and improbable bargains carried across the pond.',
    homeLocation: 'village',
    signatureContribution: 'Supplied gold bunting, bells & wrapped ribbons',
  },
  npc_jasbean: {
    id: 'npc_jasbean',
    name: 'Jasbean',
    role: 'Clue Analyst & Puzzle Helper',
    atlasBio:
      'Never without a burgundy bow tie and spiral notebook. Spots nib widths, paper grain, and the quiet pattern tying scattered clues together.',
    homeLocation: 'village',
    signatureContribution: 'Assembled a handmade keepsake box',
  },
  npc_shububble: {
    id: 'npc_shububble',
    name: 'Ashitella',
    role: 'Riverbank Elder & Tea Keeper',
    atlasBio:
      'Prefers warm chamomile and soft reed-light to hurried chatter, keeping Pondfolk’s oldest paper-boat customs safe in memory.',
    homeLocation: 'village',
    signatureContribution: 'Added pressed wildflowers & blessing notes',
  },
  npc_bramble: {
    id: 'npc_bramble',
    name: 'Bramble',
    role: 'Village Honey-Scone Baker',
    atlasBio:
      'Minds the warm brick oven west of the Square. Measures vanilla generously and struggles terribly to keep a three-tier surprise quiet.',
    homeLocation: 'village',
    signatureContribution: 'Baked warm honey scones & the three-tier cake',
  },
  npc_clover: {
    id: 'npc_clover',
    name: 'Clover',
    role: 'Greenhouse Botanist',
    atlasBio:
      'Tends misted ferns and terracotta moss pots beneath the glasshouse eaves—and notices every slip of paper caught on the morning breeze.',
    homeLocation: 'village',
    signatureContribution: 'Brought potted ferns & sprigs of rosemary',
  },
  npc_pipkin: {
    id: 'npc_pipkin',
    name: 'Pipkin',
    role: 'Snail-Mail Postman',
    atlasBio:
      'Fastest courier on webbed feet in the shire, though even Pipkin’s mailbag grows heavy when two frogs keep trading notes.',
    homeLocation: 'village',
    signatureContribution: 'Hand-stamped linen invitations for every neighbour',
  },
  npc_barnaby: {
    id: 'npc_barnaby',
    name: 'Barnaby',
    role: 'Lantern Lighter & Bridge Watcher',
    atlasBio:
      'Keeps watch over the arched timber bridge with an amber brass lantern, nodding to every ripple and drifting paper boat.',
    homeLocation: 'village',
    signatureContribution: 'Lit the dusk lantern trail from the bridge',
  },
  npc_fern: {
    id: 'npc_fern',
    name: 'Fern',
    role: 'Wildflower Meadow Weaver',
    atlasBio:
      'Spends bright afternoons in the Commons braiding daisies, buttercups, and clover stems into tidy woodland garlands.',
    homeLocation: 'wildflower_commons',
    signatureContribution: 'Braided meadow flower garlands for the clearing',
  },
};

// Structured dialogue nodes separated cleanly from gameplay logic
export const DIALOGUE_NODES: Record<string, DialogueNode> = {
  yoda_arrival_01: {
    id: 'yoda_arrival_01',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_1_start',
    text: '“Welcome home. The windows have been open all morning, and your Biscuit Cotton suitcase arrived completely dry—no small miracle in a village built beside a pond.”',
    choices: [
      { label: '“It already feels cosier than Biscuit Cotton.”', nextDialogueId: 'yoda_arrival_02' },
      { label: '“Thank you for helping me settle in, Yoda.”', nextDialogueId: 'yoda_arrival_02' },
    ],
  },
  yoda_arrival_02: {
    id: 'yoda_arrival_02',
    speakerId: 'npc_yoda',
    triggerCondition: 'yoda_arrival_01',
    text: '“Take your Cottage Brass Key off the welcome table beside the bed first. Then step outside—I want to show you two corners of Pondfolk before the light starts to turn.”',
    completionEvent: 'complete_arrival_intro',
    nextDialogueId: null,
  },
  yoda_ch1_need_key: {
    id: 'yoda_ch1_need_key',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_1_need_key',
    text: '“Your Cottage Brass Key is still resting on the welcome table. Tuck it into your satchel, and we’ll set off on that two-stop village walk.”',
    nextDialogueId: null,
  },
  yoda_ch1_tour_progress: {
    id: 'yoda_ch1_tour_progress',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_1_tour',
    text: '“Two proper stops before dusk: first the Village Square and its Noticeboard (or a quick word with Shibibble), then down to the Pond Bridge or Atharbo’s Trading Post.”',
    nextDialogueId: null,
  },
  yoda_ch1_tour_complete_mystery: {
    id: 'yoda_ch1_tour_complete_mystery',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_1_mystery_ready',
    text: '“Hang on… was that there a moment ago? A folded cream paper boat has drifted right up beside the Village Entrance path. Come have a look with me.”',
    nextDialogueId: null,
  },
  yoda_ch1_progress: {
    id: 'yoda_ch1_progress',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_1_active',
    text: '“Whoever folded Boat 01 knew you travelled here from Biscuit Cotton. Let’s check the Square Noticeboard—there may be a matching Boat 02 waiting.”',
    nextDialogueId: null,
  },
  yoda_ch2_start: {
    id: 'yoda_ch2_start',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_2_active',
    text: '“The trail keeps growing curiouser. Clover found torn paper scraps beside the Old Greenhouse, and there’s talk of a post slip mentioning Biscuit Cotton. Shall we take a closer look?”',
    choices: [
      { label: '“Let’s follow the scraps past the Greenhouse.”', nextDialogueId: null },
      { label: '“How does the whole village know about Biscuit Cotton?”', nextDialogueId: 'yoda_ch2_tease' },
    ],
  },
  yoda_ch2_tease: {
    id: 'yoda_ch2_tease',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_2_active',
    text: '“News carries briskly across a small pond. Still, someone folded that remark with care—let’s inspect the Greenhouse trail before it blows into the reeds.”',
    completionEvent: 'biscuit_cotton_chat',
    nextDialogueId: null,
  },
  yoda_ch3_active: {
    id: 'yoda_ch3_active',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_3_active',
    text: '“The east gate to Wildflower Commons is open. Ishnoodle’s laying wickets on the pitch, Fern is braiding clover, and Atharbo and Jasbean may help us read the ink more clearly.”',
    nextDialogueId: null,
  },
  yoda_ch4_active: {
    id: 'yoda_ch4_active',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_4_active',
    text: '“Let’s leave the clues alone for an hour and walk up to the Great Lookout. The cottages look quietly golden from the terrace just as the sun drops.”',
    nextDialogueId: null,
  },
  yoda_ch5_cottage: {
    id: 'yoda_ch5_cottage',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_5_before_art',
    text: '“My cottage latch is undone—come inside. I set out stickers and tiny jars of varnish on the craft table, and I’m afraid it’s far too late to turn back.”',
    nextDialogueId: null,
  },
  yoda_ch5_after_art: {
    id: 'yoda_ch5_after_art',
    speakerId: 'npc_yoda',
    triggerCondition: 'chapter_5_after_art',
    text: '“Shibibble asked to meet us inside the Hollow Tree, just past the Hidden Grove. He says he finally understands why all eight paper boats belong together.”',
    nextDialogueId: null,
  },
  yoda_finale_invite: {
    id: 'yoda_finale_invite',
    speakerId: 'npc_yoda',
    triggerCondition: 'boat_09_collected',
    text: '“So… now you know what the whole paper-boat mystery was keeping safe. I suppose that blank page belongs to both of us. Will you walk with me to the clearing north-east of the Square?”',
    choices: [
      {
        label: 'Walk with Yoda to the Birthday Clearing',
        nextDialogueId: null,
        completionEvent: 'start_birthday_finale',
      },
      { label: 'Stay a moment longer first', nextDialogueId: null },
    ],
  },

  shibibble_ch1: {
    id: 'shibibble_ch1',
    speakerId: 'npc_shibibble',
    triggerCondition: 'chapter_lt_5',
    text: '“Ah, welcome to the Square. I keep Pondfolk’s Literary Archive just behind the hedge. Lately, folded paper boats have begun turning up beside the Noticeboard—a remarkably tidy puzzle, wouldn’t you say?”',
    completionEvent: 'met_shibibble',
    nextDialogueId: null,
  },
  shibibble_ch5_reveal: {
    id: 'shibibble_ch5_reveal',
    speakerId: 'npc_shibibble',
    triggerCondition: 'boat_08_collected_before_09',
    text: '“Eight boats, eight chapters—from Biscuit Cotton and an oversized suitcase to three-hour talks and an afternoon of paint and stickers. They were never stray village rumours at all. Step inside the Hollow Tree; the ninth boat is waiting.”',
    completionEvent: 'unlock_hollow_tree',
    nextDialogueId: null,
  },
  shibibble_after_09: {
    id: 'shibibble_after_09',
    speakerId: 'npc_shibibble',
    triggerCondition: 'boat_09_collected',
    text: '“Every remembered fragment now sits in order inside your Lost Atlas. As for that untouched final page—I believe Yoda is waiting to finish it with you.”',
    nextDialogueId: null,
  },

  ishnoodle_intro: {
    id: 'ishnoodle_intro',
    speakerId: 'npc_ishnoodle',
    triggerCondition: 'any',
    text: '“Splendid timing! Fancy a brisk six-ball over on the Commons pitch? I’ve waxed the wickets—and, er, strung up extra lanterns strictly for twilight cricket. Strictly cricket!”',
    choices: [
      { label: 'Play an Over of Cricket', nextDialogueId: null, completionEvent: 'open_cricket_minigame' },
      { label: 'Perhaps in a minute', nextDialogueId: null },
    ],
  },

  atharbo_trade: {
    id: 'atharbo_trade',
    speakerId: 'npc_atharbo',
    triggerCondition: 'any',
    text: '“Good afternoon! Every ribbon, parcel stamp, and brass lens crosses my counter sooner or later. Take this Brass Pocket Lens—it should bring those faint boat creases into sharp focus. (And kindly ignore the crates of gold bunting behind me.)”',
    completionEvent: 'atharbo_discovery',
    nextDialogueId: null,
  },

  jasbean_clue: {
    id: 'jasbean_clue',
    speakerId: 'npc_jasbean',
    triggerCondition: 'any',
    text: '“Examine the corners under a glass—identical fine-nib stroke, identical pressed-clover watermark. Whoever folded these boats knows your entire road from Biscuit Cotton. Keep a close eye out for an unsigned poem in the Hidden Grove.”',
    completionEvent: 'jasbean_analysis',
    nextDialogueId: null,
  },

  shububble_lore: {
    id: 'shububble_lore',
    speakerId: 'npc_shububble',
    triggerCondition: 'any',
    text: '“Sit by the reeds for a cup of chamomile. Years back, folk in Pondfolk folded quiet wishes into paper boats whenever a newcomer found their home here. I suspect Yoda has simply kept the habit in her own gentle fashion.”',
    completionEvent: 'shububble_encounter',
    nextDialogueId: null,
  },

  bramble_banter: {
    id: 'bramble_banter',
    speakerId: 'npc_bramble',
    triggerCondition: 'any',
    text: '“Warm honey scones straight off the stone! Funny thing—Yoda dropped by asking whether a three-tier cake would travel safely across damp grass. Er… forget I mentioned three tiers. Have a scone!”',
    nextDialogueId: null,
  },

  clover_banter: {
    id: 'clover_banter',
    speakerId: 'npc_clover',
    triggerCondition: 'any',
    text: '“I’ve been repotting moss ferns beneath the glasshouse eaves, and torn corners of cream stationery keep drifting through the rosemary. Whoever wrote those boats paused right beside these panes.”',
    nextDialogueId: null,
  },

  pipkin_banter: {
    id: 'pipkin_banter',
    speakerId: 'npc_pipkin',
    triggerCondition: 'any',
    text: '“Heavens—Pondfolk Post hasn’t seen this much ink since the Great Frost of the Reeds! Two frogs traded so many folded notes my satchel nearly learnt to walk on its own.”',
    nextDialogueId: null,
  },

  barnaby_banter: {
    id: 'barnaby_banter',
    speakerId: 'npc_barnaby',
    triggerCondition: 'any',
    text: '“Welcome to the Pond Bridge. From here you can watch the lily pads catch the evening lantern-light—and spot the occasional folded paper boat drifting quietly downstream.”',
    completionEvent: 'visited_pondside_tour',
    nextDialogueId: null,
  },

  fern_banter: {
    id: 'fern_banter',
    speakerId: 'npc_fern',
    triggerCondition: 'any',
    text: '“The buttercups opened wonderfully bright this morning! I’m weaving extra garlands—strictly for the meadow hedge, of course. Do say hello to Ishnoodle over by the wickets.”',
    nextDialogueId: null,
  },
};
