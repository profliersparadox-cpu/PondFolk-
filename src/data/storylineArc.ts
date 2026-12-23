import { NpcId, ZoneId } from './storyData';
import { CottageCustomState } from './villageSystems';

export type HouseChoiceId = 'willowbank' | 'mossgate' | 'starlight';

export interface HouseChoiceOption {
  id: HouseChoiceId;
  name: string;
  tagline: string;
  priceNote: string;
  styleSummary: string;
  swatch: string;
  customPreset: CottageCustomState;
}

export const HOUSE_CHOICES: HouseChoiceOption[] = [
  {
    id: 'willowbank',
    name: 'Willowbank Cottage',
    tagline: 'Sun-dappled timber beside the lower path',
    priceNote: 'A warm handshake & a promise to water the geraniums',
    styleSummary: 'Cream floral walls · Rose braided rug · Red geranium sill',
    swatch: '#EBD3A3',
    customPreset: {
      wallpaper: 'cream_floral',
      rug: 'braided_rose',
      decor: 'window_geraniums',
      roomTier: 1,
    },
  },
  {
    id: 'mossgate',
    name: 'Mossgate Study',
    tagline: 'Bookish hideaway wrapped in trailing ivy',
    priceNote: 'One borrowed poem for the village shelf',
    styleSummary: 'Sage meadow walls · Clover woven rug · Hanging ivy',
    swatch: '#B9CFA7',
    customPreset: {
      wallpaper: 'sage_vine',
      rug: 'moss_woven',
      decor: 'hanging_ivy',
      roomTier: 1,
    },
  },
  {
    id: 'starlight',
    name: 'Starlight Hearth',
    tagline: 'Quiet lantern cottage overlooking the pond mist',
    priceNote: 'A pledge to keep one warm lamp lit at dusk',
    styleSummary: 'Pond dusk walls · Starlight loom rug · Fairy lanterns',
    swatch: '#A4B9C9',
    customPreset: {
      wallpaper: 'twilight_blue',
      rug: 'star_indigo',
      decor: 'lantern_garland',
      roomTier: 1,
    },
  },
];

export type CoreFriendId =
  | 'npc_yoda'
  | 'npc_shibibble'
  | 'npc_ishnoodle'
  | 'npc_atharbo'
  | 'npc_jasbean'
  | 'npc_shububble';

export interface CharacterSpecialty {
  id: CoreFriendId;
  name: string;
  specialty: string;
  bondLine: string;
  birthdayRole: string;
  accent: string;
}

export const CORE_FRIENDS: CharacterSpecialty[] = [
  {
    id: 'npc_yoda',
    name: 'Yoda',
    specialty: 'Exploration, hidden paths & treasure hunts',
    bondLine: 'Your constant companion—the frog who makes PondFolk feel like home.',
    birthdayRole: 'Planned the entire adventure and guided you through every chapter.',
    accent: '#4E7532',
  },
  {
    id: 'npc_shibibble',
    name: 'Shibibble',
    specialty: 'Reading, storytelling, riddles & historical mysteries',
    bondLine: 'Keeps PondFolk’s forgotten stories safe between pressed pages.',
    birthdayRole: 'Prepared a personalised collection of stories and letters for you.',
    accent: '#8A5632',
  },
  {
    id: 'npc_ishnoodle',
    name: 'Ishnoodle',
    specialty: 'Cricket, competitions & physical challenges',
    bondLine: 'Loudest cheer on the clover pitch and quickest to lend a hand.',
    birthdayRole: 'Organised evening lantern games and village competitions.',
    accent: '#C46835',
  },
  {
    id: 'npc_atharbo',
    name: 'Atharbo',
    specialty: 'Adventures, mischief & unexpected quests',
    bondLine: 'Never turns down a wild scheme—especially when bunting is involved.',
    birthdayRole: 'Arranged all the festival decorations, ribbons, and entertainment.',
    accent: '#B07D2B',
  },
  {
    id: 'npc_jasbean',
    name: 'Jasbean',
    specialty: 'Puzzles, inventions & map-making',
    bondLine: 'Reads ink pressure like a poet and builds tiny brass wonders.',
    birthdayRole: 'Crafted a special clockwork lantern invention just for tonight.',
    accent: '#2F726B',
  },
  {
    id: 'npc_shububble',
    name: 'Ashitella',
    specialty: 'Relationship-building & uncovering forgotten memories',
    bondLine: 'The quiet heart of PondFolk whose past built the very festival you saved.',
    birthdayRole: 'Brought back the village’s original founding keepsake to honor you.',
    accent: '#68598A',
  },
];

export interface ShububbleMemoryChapter {
  id: string;
  title: string;
  whisper: string;
  reveal: string;
}

export const SHUBUBBLE_MEMORIES: ShububbleMemoryChapter[] = [
  {
    id: 'shu_mem_arch',
    title: 'Shibibble’s First Lantern Arch',
    whisper: 'Carved initials beneath the old willow arch',
    reveal: 'Long before Riyan arrived, Shibibble spent three autumns bending willow branches by hand so every frog had a lit archway to gather beneath.',
  },
  {
    id: 'shu_mem_bridge',
    title: 'Steps Across the Pond',
    whisper: 'Smooth cedar pegs tucked along the wooden bridge',
    reveal: 'When winter storms washed out the pond crossing, Shibibble quietly mended every plank before dawn so neighbors could still reach one another.',
  },
  {
    id: 'shu_mem_letters',
    title: 'Ashitella’s Sunshine Spark',
    whisper: 'Honey-peach teacups and daisy doodles by the porch',
    reveal: 'Even when days grew busy, Ashitella kept waving from her flower porch—acting like everyone’s lifelong best friend and serving warm advice with every cup.',
  },
  {
    id: 'shu_mem_return',
    title: 'Crowning the Circle',
    whisper: 'A fresh candle lit beneath freshly braided daisies',
    reveal: 'Hearing Riyan’s laughter brought the whole circle rushing back together: Shibibble set out the founding candle while Ashitella braided a bright daisy crown just for Riyan!',
  },
];

export interface StoryBeat {
  beat: number; // 1..55
  phase: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: string;
  text: string;
  speakerId: NpcId;
  speakerLabel: string;
  zone?: ZoneId;
  actionLabel?: string;
  actionModal?:
    | 'house_picker'
    | 'cricket_game'
    | 'cipher_puzzle'
    | 'detective_board'
    | 'world_map'
    | 'lost_atlas'
    | 'album'
    | 'mailbox'
    | 'gardening'
    | 'baking'
    | 'fishing'
    | 'parcel_delivery'
    | 'birthday_finale';
  isShububbleHeart?: boolean;
}

export interface PhaseMeta {
  phase: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: string;
  subtitle: string;
  range: [number, number];
}

export const STORY_PHASES: PhaseMeta[] = [
  { phase: 1, title: 'Phase 1: A New Frog in Town', subtitle: 'Arrive, choose a cottage & meet Yoda', range: [1, 7] },
  { phase: 2, title: 'Phase 2: Getting to Know the Residents', subtitle: 'Grove walks, books, cricket & mischief', range: [8, 13] },
  { phase: 3, title: 'Phase 3: The Secret of the Forgotten Pond', subtitle: 'Uncover PondFolk’s lost celebration', range: [14, 21] },
  { phase: 4, title: 'Phase 4: The Village Mystery', subtitle: 'Find missing pages & unite five skills', range: [22, 26] },
  { phase: 5, title: 'Phase 5: Bringing PondFolk Together', subtitle: 'Restore the festival with Ashitella & friends', range: [27, 36] },
  { phase: 6, title: 'Phase 6: Something Is Going On', subtitle: 'Strange behavior & a hidden room', range: [37, 44] },
  { phase: 7, title: 'Phase 7: The Big Birthday Reveal', subtitle: 'Six friends, one unforgettable night', range: [45, 55] },
];

export const STORY_BEATS: StoryBeat[] = [
  // Phase 1: A New Frog in Town (1-7)
  { beat: 1, phase: 1, title: 'Arrival in PondFolk', text: 'You step off the mossy lane into PondFolk Village with one slightly overpacked leather suitcase and the scent of pond lilies in the breeze.', speakerId: 'npc_yoda', speakerLabel: 'PondFolk Welcome', zone: 'village' },
  { beat: 2, phase: 1, title: 'Meet the Estate Agent', text: 'A brisk frog with brass spectacles tips her hat. “We have three charming cottages available today—pick the roof that feels most like home!”', speakerId: 'npc_atharbo', speakerLabel: 'Village Estate Agent', actionLabel: 'Choose Your House', actionModal: 'house_picker' },
  { beat: 3, phase: 1, title: 'Purchase & Unpack', text: 'The brass key turns smoothly in your oak door. Inside, you unpack your keepsakes, fluff the braided rug, and hang your coat beside the hearth.', speakerId: 'npc_yoda', speakerLabel: 'Your New Cottage', zone: 'player_cottage' },
  { beat: 4, phase: 1, title: 'Meet Yoda', text: 'A gentle knock echoes at the door. “I’m Yoda—resident explorer! Leave the kettle to settle and let me show you our corner of the pond.”', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Companion', zone: 'player_cottage' },
  { beat: 5, phase: 1, title: 'The Village Tour', text: 'Yoda leads you across the cobblestones, pointing out the arched bridge, the postbox, the greenhouse beds, and tucked-away woodland shortcuts.', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Explorer', zone: 'village', actionLabel: 'Open Village Map', actionModal: 'world_map' },
  { beat: 6, phase: 1, title: 'Meeting the Residents', text: 'Along the square you greet Shibibble carrying stacked chronicles, Ishnoodle twirling a willow bat, Atharbo jangling brass curios, and Jasbean checking ink maps.', speakerId: 'npc_shibibble', speakerLabel: 'Village Square', zone: 'village' },
  { beat: 7, phase: 1, title: 'First Mysterious Letter', text: 'A folded cream envelope slides from the postbox—unmarked, warm to the touch, whispering of something long forgotten beneath PondFolk’s waters.', speakerId: 'npc_pipkin', speakerLabel: 'Mysterious Mail', zone: 'village', actionLabel: 'Open Postbox', actionModal: 'mailbox' },

  // Phase 2: Getting to Know the Residents (8-13)
  { beat: 8, phase: 2, title: 'Exploring the Grove', text: 'Yoda guides you down a fern-lined lane into the quiet grove, pointing out glowing moss rings and whispering reeds only locals notice.', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Guide', zone: 'hidden_grove' },
  { beat: 9, phase: 2, title: 'Shibibble’s Book-Filled Cottage', text: 'Shelves stretch to the rafters. Shibibble pours chamomile tea and opens her treasured shelf of old PondFolk letters, riddles, and hand-stitched poems.', speakerId: 'npc_shibibble', speakerLabel: 'Shibibble · Archivist', zone: 'hollow_tree', actionLabel: 'Open Lost Atlas', actionModal: 'lost_atlas' },
  { beat: 10, phase: 2, title: 'Ishnoodle’s Cricket Challenge', text: '“Right then, newcomer! Six balls, clover outfield—let’s see if you can clear the buttercup hedge!” Ishnoodle grins wide beside the wickets.', speakerId: 'npc_ishnoodle', speakerLabel: 'Ishnoodle · Captain', zone: 'wildflower_commons', actionLabel: 'Play Cricket Over', actionModal: 'cricket_game' },
  { beat: 11, phase: 2, title: 'Atharbo’s Mischief', text: 'Atharbo invites you on a “quick treasure errand” that ends in spilled brass buttons, muddy boots, and one conspicuously missing village bell.', speakerId: 'npc_atharbo', speakerLabel: 'Atharbo · Adventurer', zone: 'village' },
  { beat: 12, phase: 2, title: 'Jasbean’s Puzzle & Map', text: 'Jasbean spreads a crisp charcoal sketch across his desk. “Twist the three wooden runes in order—my little brass compass insists it unlocks a secret!”', speakerId: 'npc_jasbean', speakerLabel: 'Jasbean · Inventor', zone: 'hollow_tree', actionLabel: 'Try Cipher Puzzle', actionModal: 'cipher_puzzle' },
  { beat: 13, phase: 2, title: 'Growing Friendships', text: 'Between fishing off the pier, baking scones, planting flowers, and delivering snail-mail, the village begins to greet you by name—and you feel at home.', speakerId: 'npc_yoda', speakerLabel: 'Friendship Moments', actionLabel: 'View Friends & Album', actionModal: 'album' },

  // Phase 3: The Secret of the Forgotten Pond (14-21)
  { beat: 14, phase: 3, title: 'A Forgotten Story', text: 'Sorting dusty folios, Shibibble pauses with wide eyes. “Look at this faded water-stained tale—PondFolk used to hold a grand celebration by the pond!”', speakerId: 'npc_shibibble', speakerLabel: 'Shibibble · Discovery', zone: 'hollow_tree' },
  { beat: 15, phase: 3, title: 'The Greatest Event in PondFolk', text: '“Lantern boats, willow arches, cricket matches, honey scones—every frog in the valley came together once a year under the stars.”', speakerId: 'npc_shibibble', speakerLabel: 'Shibibble · Lore', zone: 'hollow_tree' },
  { beat: 16, phase: 3, title: 'Yoda Recognises the Spot', text: 'Yoda leans over the ink sketch. “Wait... I know that curved willow root! Come on, I can lead us straight to it.”', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Explorer', zone: 'village' },
  { beat: 17, phase: 3, title: 'The Abandoned Pond Shore', text: 'Behind tangled reeds lies a quiet stone terrace draped in old ribbons—silent for years, yet still holding faint echoes of laughter.', speakerId: 'npc_yoda', speakerLabel: 'Forgotten Shore', zone: 'hidden_grove' },
  { beat: 18, phase: 3, title: 'A Hidden Message', text: 'Jasbean lifts a tarnished brass lantern latch from the moss. Beneath his magnifying glass gleams a tiny etched message pointing toward the next clue.', speakerId: 'npc_jasbean', speakerLabel: 'Jasbean · Clue Analyst', zone: 'hidden_grove' },
  { beat: 19, phase: 3, title: 'Ishnoodle’s High-Branch Reach', text: 'A rolled scroll sits wedged high above the pond lilies. With one fearless cricket-field leap, Ishnoodle snags it cleanly off the branch!', speakerId: 'npc_ishnoodle', speakerLabel: 'Ishnoodle · Rescue', zone: 'wildflower_commons' },
  { beat: 20, phase: 3, title: 'Atharbo’s Accidental Find', text: 'While tripping over a decorative root, Atharbo accidentally cracks open an old cedar chest holding preserved paper bunting and festival stamps.', speakerId: 'npc_atharbo', speakerLabel: 'Atharbo · Surprise', zone: 'village' },
  { beat: 21, phase: 3, title: 'Piecing the Past Together', text: 'Back beside the square, you pin your first clues onto the corkboard. Why did such a joyous celebration fade into silence?', speakerId: 'npc_jasbean', speakerLabel: 'Detective Board', actionLabel: 'Open Detective Board', actionModal: 'detective_board' },

  // Phase 4: The Village Mystery (22-26)
  { beat: 22, phase: 4, title: 'Missing Chronicle Pages', text: 'Shibibble frowns at the stitched spine of the old story. “Three pages were carefully tucked away... we’ll have to search the whole village.”', speakerId: 'npc_shibibble', speakerLabel: 'Shibibble · Archivist', zone: 'hollow_tree' },
  { beat: 23, phase: 4, title: 'Searching PondFolk', text: 'You follow wind-blown breadcrumbs across cottage ledges, bridge stones, and greenhouse flowerbeds hunting for the missing chronicle pages.', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Search Party', zone: 'village' },
  { beat: 24, phase: 4, title: 'Five Friends, Five Talents', text: 'Everyone pitches in: Yoda maps hidden trails, Shibibble deciphers old ink, Ishnoodle tackles high reaches, Atharbo tumbles into clues, and Jasbean rebuilds the torn margins.', speakerId: 'npc_jasbean', speakerLabel: 'Team Investigation', actionLabel: 'Connect Clues on Board', actionModal: 'detective_board' },
  { beat: 25, phase: 4, title: 'Why It Ended', text: 'The reconstructed page reads softly: no storm ended the festival. Frogs simply grew busy and stopped gathering—until the pond fell quiet.', speakerId: 'npc_shibibble', speakerLabel: 'The Truth Revealed', zone: 'hollow_tree' },
  { beat: 26, phase: 4, title: 'Bringing It Back', text: 'Nobody says a word for a beat—then Yoda smiles. “If the pond only needed friends to gather again... let’s bring the celebration back.”', speakerId: 'npc_yoda', speakerLabel: 'A Shared Promise', zone: 'village' },

  // Phase 5: Bringing PondFolk Together (27-36, including Shububble's deeply emotional arc!)
  { beat: 27, phase: 5, title: 'Finding the Festival Grounds', text: 'With Yoda holding the brass lantern, you trace the overgrown path beyond the pond to a wide sunlit clearing made for gathering.', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Scout', zone: 'great_lookout' },
  { beat: 28, phase: 5, title: 'Reviving Old Traditions', text: 'Shibibble compiles the original lantern toast, pressed-flower vows, and paper-boat wishes inside her treasured ribbon folio.', speakerId: 'npc_shibibble', speakerLabel: 'Shibibble · Traditions', zone: 'hollow_tree' },
  { beat: 29, phase: 5, title: 'Festival Games & Cricket', text: 'Ishnoodle chalks fresh wickets and sets up friendly afternoon tournaments so every frog—young or shy—has a spot on the field.', speakerId: 'npc_ishnoodle', speakerLabel: 'Ishnoodle · Games', zone: 'wildflower_commons', actionLabel: 'Practice Cricket', actionModal: 'cricket_game' },
  { beat: 30, phase: 5, title: 'Atharbo’s Grand Bunting', text: 'Atharbo hangs mile-long daisy streamers and brass bells. Two ladders wobble and one scones tray spills, yet the square looks magical.', speakerId: 'npc_atharbo', speakerLabel: 'Atharbo · Decor', zone: 'village', actionLabel: 'Bake Honey Scones', actionModal: 'baking' },
  { beat: 31, phase: 5, title: 'Jasbean’s Lantern Layout', text: 'Jasbean sketches glowing sightlines and engineers self-righting paper boats that float effortlessly across the pond ripples.', speakerId: 'npc_jasbean', speakerLabel: 'Jasbean · Layout', zone: 'village', actionLabel: 'Tend Garden Flowers', actionModal: 'gardening' },
  { beat: 32, phase: 5, title: 'Ashitella’s Pep Talk', text: 'Across the wooden bridge, Ashitella waves both arms wildly holding two cups of honey-peach tea and a bright wildflower bouquet for Riyan.', speakerId: 'npc_shububble', speakerLabel: 'Ashitella · Sunshine Friend', zone: 'village', isShububbleHeart: true },
  { beat: 33, phase: 5, title: 'Instant Best Friends', text: 'She chats like you’ve known each other forever—trading giggles, cozy life advice, and daisy ideas before anyone else even finishes breakfast.', speakerId: 'npc_shububble', speakerLabel: 'Ashitella’s Porch', zone: 'village', isShububbleHeart: true },
  { beat: 34, phase: 5, title: 'Uncovering Shibibble’s Craft', text: 'Over peach tea, Ashitella points out how Shibibble carved the cedar bridge pegs and built the very first willow lantern arch!', speakerId: 'npc_shububble', speakerLabel: 'Lantern Lore', zone: 'village', actionLabel: 'Go Pond Fishing', actionModal: 'fishing', isShububbleHeart: true },
  { beat: 35, phase: 5, title: 'An Honest Invitation', text: 'The whole circle gathers laughing on Ashitella’s flower porch—ready to relight PondFolk’s forgotten evening together.', speakerId: 'npc_shububble', speakerLabel: 'Reconnecting', zone: 'village', isShububbleHeart: true },
  { beat: 36, phase: 5, title: 'A Meaningful Return', text: 'Shibibble carries out the original carved brass candle while Ashitella loops cheerful daisy garlands across the willow arch!', speakerId: 'npc_shububble', speakerLabel: 'Heart of PondFolk', zone: 'village', isShububbleHeart: true },

  // Phase 6: Something Is Going On (37-44)
  { beat: 37, phase: 6, title: 'Strange Whispers', text: 'Just as festival lanterns go up, everyone starts acting oddly—hushed conversations stop the instant your boots step onto the cobblestones.', speakerId: 'npc_yoda', speakerLabel: 'Something’s Afoot', zone: 'village' },
  { beat: 38, phase: 6, title: 'Missing From Practice', text: 'Ishnoodle keeps slipping away from cricket practice mid-over, mumbling about “fetching extra chalk from the far clearing.”', speakerId: 'npc_ishnoodle', speakerLabel: 'Ishnoodle · Suspicious', zone: 'wildflower_commons' },
  { beat: 39, phase: 6, title: 'Secret Letters', text: 'Late at night, candle glow flickers in Shibibble’s window as quill strokes race across thick cream stationery sealed with gold wax.', speakerId: 'npc_shibibble', speakerLabel: 'Shibibble · Secretive', zone: 'hollow_tree' },
  { beat: 40, phase: 6, title: 'Wrapped Packages', text: 'Atharbo hurries past juggling suspiciously round ribbon-wrapped parcels—whistling far too loudly whenever you glance over.', speakerId: 'npc_atharbo', speakerLabel: 'Atharbo · Parcels', zone: 'village', actionLabel: 'Deliver a Parcel', actionModal: 'parcel_delivery' },
  { beat: 41, phase: 6, title: 'Unusual Questions', text: 'Jasbean casually asks your favorite cake frosting, favorite flower shade, and favorite lantern hue—“purely for meteorological accuracy!”', speakerId: 'npc_jasbean', speakerLabel: 'Jasbean · Curious', zone: 'great_lookout' },
  { beat: 42, phase: 6, title: 'Yoda’s Detours', text: 'Suddenly Yoda becomes remarkably keen on steering you away from the north-east clearing. “Look! A very important cloud in the opposite direction!”', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Covering Up', zone: 'village' },
  { beat: 43, phase: 6, title: 'Following the Clues', text: 'Gold ribbon scraps, wax smudges, and cake flour footprints connect into one unmistakable pattern on your Detective Board.', speakerId: 'npc_jasbean', speakerLabel: 'Follow the Clues', actionLabel: 'Solve Detective Board', actionModal: 'detective_board' },
  { beat: 44, phase: 6, title: 'The Hidden Room', text: 'Peeking behind the mossy lantern curtain, you gasp at wrapped presents, painted banners, and glowing bunting—every bit of it prepared for YOU.', speakerId: 'npc_yoda', speakerLabel: 'The Secret Revealed', zone: 'birthday_clearing' },

  // Phase 7: The Big Birthday Reveal (45-55)
  { beat: 45, phase: 7, title: 'The Final Invitation', text: 'One last warm envelope lands in your hand: “Come to the festival grounds at starlight. Bring your favorite coat.”', speakerId: 'npc_pipkin', speakerLabel: 'Final Letter', zone: 'village' },
  { beat: 46, phase: 7, title: 'Six Friends Waiting', text: 'As lantern light spills across the clearing, Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean, and Ashitella step forward grinning from ear to ear.', speakerId: 'npc_yoda', speakerLabel: 'Festival Grounds', zone: 'birthday_clearing' },
  { beat: 47, phase: 7, title: 'Surprise!', text: '“Happy Birthday, Riyan!” echoes across the willows. The whole village spent weeks turning the forgotten pond celebration into a night just for you.', speakerId: 'npc_yoda', speakerLabel: 'Birthday Surprise', zone: 'birthday_clearing' },
  { beat: 48, phase: 7, title: 'Yoda’s Adventure', text: 'Yoda raises a warm teacup: “I planned the trail so you’d never walk alone—from your first key to tonight, Riyan, you truly belong here.”', speakerId: 'npc_yoda', speakerLabel: 'Yoda · Constant Companion', zone: 'birthday_clearing' },
  { beat: 49, phase: 7, title: 'Shibibble’s Folio & Candle', text: 'Shibibble presents a linen-bound volume with Riyan’s name on the spine and lights the original founding candle inside the willow arch they built by hand.', speakerId: 'npc_shibibble', speakerLabel: 'Shibibble · Gift', zone: 'birthday_clearing' },
  { beat: 50, phase: 7, title: 'Ishnoodle’s Evening Games', text: 'Ishnoodle flicks on lantern wickets across the meadow for friendly starlight cricket, laughter echoing under the trees.', speakerId: 'npc_ishnoodle', speakerLabel: 'Ishnoodle · Gift', zone: 'birthday_clearing' },
  { beat: 51, phase: 7, title: 'Atharbo’s Grand Show', text: 'Atharbo releases floating paper ribbons and chimes brass bells as everyone claps—not a single ladder wobbled this time.', speakerId: 'npc_atharbo', speakerLabel: 'Atharbo · Gift', zone: 'birthday_clearing' },
  { beat: 52, phase: 7, title: 'Jasbean’s Brass Wonder', text: 'Jasbean sets down a tiny revolving star-lantern engineered to project gentle pond ripples and constellation dots onto the leaves above.', speakerId: 'npc_jasbean', speakerLabel: 'Jasbean · Gift', zone: 'birthday_clearing' },
  { beat: 53, phase: 7, title: 'Ashitella’s Daisy Crown', text: 'Squealing with joy, Ashitella crowns Riyan with freshly braided daisies and honey-peach cupcakes: “I knew we were instant best friends the second you stepped off the lane!”', speakerId: 'npc_shububble', speakerLabel: 'Ashitella · Heartfelt Gift', zone: 'birthday_clearing', isShububbleHeart: true },
  { beat: 54, phase: 7, title: 'Your Memory Scrapbook', text: 'All six friends press a final stamp into Riyan’s keepsake book—filled with photographs, sketches, stories, and quiet moments you made together.', speakerId: 'npc_yoda', speakerLabel: 'Scrapbook of Adventures', actionLabel: 'Open Lost Atlas', actionModal: 'lost_atlas' },
  { beat: 55, phase: 7, title: 'Everyone Celebrates Together', text: 'Beneath drifting golden lanterns and warm blackberry cake, Riyan realizes this isn’t just a game—it’s six lifelong friends and a home beside the pond.', speakerId: 'npc_yoda', speakerLabel: 'Grand Celebration', actionLabel: 'Launch Birthday Celebration!', actionModal: 'birthday_finale' },
];
