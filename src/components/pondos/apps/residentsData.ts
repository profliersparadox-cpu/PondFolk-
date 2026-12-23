import { ImageAssetKey } from '../../../data/imageAssets';
import { CoreFriendId } from '../../../data/storylineArc';
import { NpcId } from '../../../data/storyData';

export interface ResidentBelonging {
  id: string;
  name: string;
  label: string;
  significance: string;
  clueNote?: string;
  unlockCollectibleId?: string;
}

export interface ResidentMessage {
  id: string;
  dateTag: string;
  text: string;
  minBeat: number;
  mood: string;
}

export interface ResidentRelation {
  targetId: CoreFriendId;
  bond: string;
  quote: string;
}

export interface ResidentUpdate {
  id: string;
  phaseLabel: string;
  minBeat: number;
  text: string;
  isBirthday?: boolean;
}

export interface ResidentCollectionItem {
  id: string;
  title: string;
  kind: 'Photo' | 'Trophy' | 'Letter' | 'Sketch' | 'Memory' | 'Keepsake';
  detail: string;
  photoAsset?: ImageAssetKey;
  minBeat?: number;
  shububbleMemId?: string;
}

export interface ResidentDossier {
  id: CoreFriendId;
  name: string;
  title: string;
  epithet: string;
  palette: {
    primary: string;
    soft: string;
    paper: string;
    tape: string;
    border: string;
    ink: string;
  };
  tagline: string;
  homeLabel: string;
  favoriteTea: string;
  signatureTrait: string;
  bio: string;
  /** Extra signature panel unique to each resident! */
  featureTitle: string;
  featureItems: { label: string; value: string; note?: string }[];
  handwrittenQuote: string;
  belongings: ResidentBelonging[];
  messages: ResidentMessage[];
  relations: ResidentRelation[];
  updates: ResidentUpdate[];
  collection: ResidentCollectionItem[];
  /** Shububble's incomplete fields before memories unlock */
  redactedBio?: string;
  referencesFromFriends?: { fromId: CoreFriendId; note: string }[];
}

export const RESIDENT_DOSSIERS: ResidentDossier[] = [
  {
    id: 'npc_yoda',
    name: 'Yoda',
    title: 'The Explorer',
    epithet: 'Village Guide & Trail Finder',
    palette: {
      primary: '#3F6B43',
      soft: '#E1ECD4',
      paper: '#F6F4E7',
      tape: 'rgba(109, 166, 88, 0.55)',
      border: '#3F6B43',
      ink: '#223B22',
    },
    tagline: 'Knows every mossy shortcut, warm puddle, and quiet overlook in PondFolk.',
    homeLabel: "Yoda's Cottage · Lower Lane",
    favoriteTea: 'Wild thyme & clover honey',
    signatureTrait: 'Always keeps a spare teacup warming',
    bio: 'Quick-witted, gentle, and unmistakably curious. Yoda walked every deer trail in PondFolk long before sketching them onto linen—and decided on day one that you would never have to explore alone.',
    featureTitle: "Explorer's Shortcut Ledger",
    featureItems: [
      { label: 'Willow Arch Trail', value: 'Open', note: 'Hidden root-archway connecting the Square straight to the Forgotten Pond.' },
      { label: 'Bakery Cobble Alley', value: '2 min', note: 'Warmest morning route past Bramble’s honey scones.' },
      { label: 'Lookout Sunset Steps', value: 'Evening', note: 'Best golden light hits the upper balustrade right at dusk.' },
      { label: 'North-East Clearing', value: 'Keep Out*', note: '*“Absolutely nothing important over there. Look at that cloud instead!”' },
    ],
    handwrittenQuote: '“Maps only show the roads people already walked. The best spots are the ones we find together.”',
    belongings: [
      {
        id: 'yoda_boat',
        name: 'Folded Paper Boat',
        label: 'Boat #01',
        significance: 'Crisply creased from heavy cream stationery with tiny blue-green ink marks inside the sail.',
        clueNote: 'Notice how the crease matches the exact fold angle of the paper boats around the village…',
      },
      {
        id: 'yoda_compass',
        name: 'Brass Pocket Compass',
        label: 'Heirloom',
        significance: 'Its needle spins happily toward the pond rather than true north—Yoda swears it points toward good company.',
      },
      {
        id: 'yoda_wreath',
        name: 'Marigold Wreath',
        label: 'Keepsake',
        significance: 'Woven by Fern on the first day of spring. Yoda wears it whenever welcoming a new neighbor.',
      },
      {
        id: 'yoda_ink',
        name: 'Teal Fountain Bottle',
        label: 'Clue!',
        significance: 'Unusual blue-green pond ink, half-empty from weeks of late-night folding and letter writing.',
        clueNote: 'Matches the ink analyzed inside Detective Files!',
      },
    ],
    messages: [
      {
        id: 'yoda_m1',
        dateTag: 'Phase 1',
        mood: 'Warm',
        minBeat: 1,
        text: 'Welcome home! Drop your suitcase, take a breath, and explore PondOS at your own pace. I pinned the best village shortcuts inside PondMap.',
      },
      {
        id: 'yoda_m2',
        dateTag: 'Phase 3',
        mood: 'Curious',
        minBeat: 14,
        text: 'Wait—Shibibble just read me the story of the Forgotten Pond celebration. I recognise that curved willow root! Meet me on the south path.',
      },
      {
        id: 'yoda_m3',
        dateTag: 'Phase 6',
        mood: 'Suspicious',
        minBeat: 37,
        text: 'Quick note! Definitely DO NOT walk past the north-east clearing after dusk. There is a very aggressive patch of buttercups being inspected.',
      },
      {
        id: 'yoda_m4',
        dateTag: 'Phase 7',
        mood: 'Heartfelt',
        minBeat: 45,
        text: 'Every trail, every boat, and every detour led to tonight. Thank you for making PondFolk feel twice as bright simply by living here.',
      },
    ],
    relations: [
      { targetId: 'npc_shibibble', bond: 'Trail & Archive Partner', quote: '“She finds the myths; I find the doors they hide behind.”' },
      { targetId: 'npc_ishnoodle', bond: 'Cricket Cheerer', quote: '“Only frog who insists I can field in a kerchief.”' },
      { targetId: 'npc_atharbo', bond: 'Bunting Accomplice', quote: '“Half my gray hairs come from holding Atharbo’s ladder.”' },
      { targetId: 'npc_jasbean', bond: 'Map Co-Author', quote: '“We argue kindly over compass roses every Tuesday.”' },
      { targetId: 'npc_shububble', bond: 'Adventure Duo', quote: '“Ashitella brings the snacks, the wildflowers, and somehow knows Riyan’s favorite joke already.”' },
    ],
    updates: [
      { id: 'y_u1', phaseLabel: 'Arrival', minBeat: 1, text: 'Listed as official Village Guide & keeper of two spare mugs.' },
      { id: 'y_u2', phaseLabel: 'Investigation', minBeat: 14, text: 'Recognised the Forgotten Pond terrace from Shibibble’s willow sketch.' },
      { id: 'y_u3', phaseLabel: 'Phase 6 Note', minBeat: 37, text: 'Spotted inventing elaborate cloud excuses near the north-east lane.' },
      { id: 'y_u4', phaseLabel: 'Birthday Update', minBeat: 45, isBirthday: true, text: 'Revealed as the master planner behind the entire surprise adventure!' },
    ],
    collection: [
      { id: 'yc1', title: 'Dawn Over the Bridge', kind: 'Photo', detail: 'Golden light kissing willow fronds.', photoAsset: 'bgVillageDay' },
      { id: 'yc2', title: 'Hidden Grove Fern Sketch', kind: 'Sketch', detail: 'Drawn lightly in green pencil.', photoAsset: 'sceneHiddenGrove', minBeat: 8 },
      { id: 'yc3', title: 'Final Blank Page Note', kind: 'Letter', detail: 'Reserved for your favorite chapter together.', minBeat: 44 },
    ],
  },

  {
    id: 'npc_shibibble',
    name: 'Shibibble',
    title: 'The Storyteller & Builder',
    epithet: 'Archivist & Willow-Arch Craftsperson',
    palette: {
      primary: '#6F4932',
      soft: '#EDE0D1',
      paper: '#FAF4E9',
      tape: 'rgba(138, 86, 50, 0.45)',
      border: '#6F4932',
      ink: '#3A2316',
    },
    tagline: 'Guards PondFolk’s stitched chronicles—and quietly mends every bridge plank & lantern arch.',
    homeLabel: "Shibibble's Library · Hollow Tree",
    favoriteTea: 'Chamomile with pressed lavender',
    signatureTrait: 'Tucks a dry fern leaf into every book and signs cedar pegs with a tiny “S”',
    bio: 'Inside the curved timber galleries of the Hollow Tree, Shibibble preserves village poems, letters, and forgotten records—and long before dawn, she is the quiet builder bending willow lantern arches by hand and reinforcing PondFolk’s wooden bridges.',
    featureTitle: 'Books, Lantern Arch & Archive Records',
    featureItems: [
      { label: 'Vol. IV: The Old Pond', value: '3 Missing', note: 'Pages describing why the festival stopped were neatly lifted out.' },
      { label: 'Bridge Craftsmanship', value: 'Verified', note: 'Carved cedar pegs stamped “S” still reinforce every plank.' },
      { label: 'Founding Candle', value: 'Polished', note: 'Kept dry beside her hearth just in case music returned to the pond.' },
      { label: 'Secret Folio (Draft)', value: 'In Progress', note: '“Personalised gift volume for Riyan — keep brass lock shut!”' },
    ],
    handwrittenQuote: '“A village only truly forgets a story when nobody leaves a chair open—or keeps one candle dry beside the hearth.”',
    belongings: [
      {
        id: 'shib_glasses',
        name: 'Round Brass Spectacles',
        label: 'Daily',
        significance: 'Slightly crooked on the left bridge from peering too closely at faded nineteenth-century margins.',
      },
      {
        id: 'shib_quill',
        name: 'Heron Archive Quill',
        label: 'Tool',
        significance: 'Used solely for official chronicles, riddle clues, and late-night birthday dedications.',
        unlockCollectibleId: 'stamp_quill',
      },
      {
        id: 'shib_fern',
        name: 'Pressed Fern Bookmark',
        label: 'Keepsake',
        significance: 'Marks the exact page where the Forgotten Pond celebration was first recorded.',
      },
      {
        id: 'shib_wax',
        name: 'Gold Sealing Wax',
        label: 'Clue!',
        significance: 'Freshly melted drops noticed on her desk right after festival preparations began…',
        clueNote: 'Used for secret invitations to the surprise clearing!',
      },
    ],
    messages: [
      {
        id: 'shib_m1',
        dateTag: 'Phase 2',
        mood: 'Scholarly',
        minBeat: 1,
        text: 'Do drop by the Library! I left three poems on the oak stand and a very curious cream slip waiting for clever eyes.',
      },
      {
        id: 'shib_m2',
        dateTag: 'Phase 3',
        mood: 'Excited',
        minBeat: 14,
        text: 'You will not believe what tumbled out of Volume IV—PondFolk once held a lantern celebration every single year!',
      },
      {
        id: 'shib_m3',
        dateTag: 'Phase 6',
        mood: 'Hushed',
        minBeat: 37,
        text: 'Pay no mind to the candle flickering past midnight in the Hollow Tree. Purely inventory sorting. Definitely not binding a gift book.',
      },
      {
        id: 'shib_m4',
        dateTag: 'Phase 7',
        mood: 'Proud',
        minBeat: 45,
        text: 'Every story you gathered is now sewn between linen boards with your name gilded on the spine. Happy Birthday, dear friend.',
      },
    ],
    relations: [
      { targetId: 'npc_yoda', bond: 'Kindred Curious Spirit', quote: '“He climbs the roots I only read about.”' },
      { targetId: 'npc_jasbean', bond: 'Ink & Riddle Colleague', quote: '“His magnifying lens catches what even my spectacles miss.”' },
      { targetId: 'npc_shububble', bond: 'Cozy Tea Partner', quote: '“Ashitella keeps dragging me out of the library for peach tea—and she’s always right.”' },
      { targetId: 'npc_atharbo', bond: 'Gentle Warning', quote: '“He may borrow any book once he returns the spoon.”' },
      { targetId: 'npc_ishnoodle', bond: 'Unexpected Fan', quote: '“He insists cricket scores count as poetry. I permit it.”' },
    ],
    updates: [
      { id: 'sh_u1', phaseLabel: 'Intro', minBeat: 1, text: 'Cataloguing village poems & letters inside the Hollow Tree.' },
      { id: 'sh_u2', phaseLabel: 'Mystery', minBeat: 22, text: 'Discovered three missing pages from the Forgotten Pond chronicle.' },
      { id: 'sh_u3', phaseLabel: 'Phase 6 Note', minBeat: 37, text: 'Seen sealing mysterious gold-wax envelopes late at night.' },
      { id: 'sh_u4', phaseLabel: 'Birthday Update', minBeat: 45, isBirthday: true, text: 'Bound a personalised keepsake anthology of your PondFolk adventures!' },
    ],
    collection: [
      { id: 'sc1', title: 'Hollow Tree Gallery', kind: 'Photo', detail: 'Lamps glowing along curved oak shelves.', photoAsset: 'bgHollowTree' },
      { id: 'sc2', title: 'Forgotten Festival Page', kind: 'Letter', detail: 'Water-stained corner depicting floating lanterns.', photoAsset: 'pondfolkPaperBoatPond', minBeat: 14 },
      { id: 'sc3', title: 'Your Linen Anthology', kind: 'Keepsake', detail: 'Stitched secretly for Phase 7.', minBeat: 45 },
    ],
  },

  {
    id: 'npc_ishnoodle',
    name: 'Ishnoodle',
    title: 'The Cricket Champion',
    epithet: 'Captain of Wildflower Commons',
    palette: {
      primary: '#B07228',
      soft: '#F5E5C4',
      paper: '#FDF7E9',
      tape: 'rgba(201, 130, 50, 0.5)',
      border: '#B07228',
      ink: '#4A2F0F',
    },
    tagline: 'Loudest cheer on the clover pitch, fastest runner between wickets, and loyal friend.',
    homeLabel: 'Cricket Grounds · Wildflower Commons',
    favoriteTea: 'Peppermint iced with lemon rind',
    signatureTrait: 'Chalks boundaries straighter than a ruler',
    bio: 'Whether turning a drizzly Tuesday into a neighborhood match or leaping effortlessly to snag a ribbon scroll off a high willow branch, Ishnoodle brings heart and friendly competition to PondFolk.',
    featureTitle: 'Cricket Stats & Upcoming Fixtures',
    featureItems: [
      { label: 'Career Boundary Sixes', value: '42 Sixes', note: 'Seven of them landed gently inside Bramble’s hydrangea hedge.' },
      { label: 'Acorn Cup Streak', value: '3 Seasons', note: 'Defending captain of the Wildflower Commons Eleven.' },
      { label: 'Next Fixture', value: 'Starlight Over', note: 'Lantern-lit friendly tournament right after the festival!' },
      { label: 'Rivalry Meter', value: 'Friendly', note: 'Still waiting for a rematch where you clear the buttercup fence.' },
    ],
    handwrittenQuote: '“Play bold, swing clean, and never let a muddy hop spoil a good laugh!”',
    belongings: [
      {
        id: 'ish_bat',
        name: 'Seasoned Willow Bat',
        label: 'Champion',
        significance: 'Lightly oiled every morning with linseed—bears a tiny notch from his very first village six.',
      },
      {
        id: 'ish_cup',
        name: 'The Acorn Cup',
        label: 'Trophy',
        significance: 'PondFolk’s prized cricket trophy, polished until it reflects every cloud overhead.',
      },
      {
        id: 'ish_cap',
        name: 'Tweed Flat Cap',
        label: 'Signature',
        significance: 'Worn even indoors; tipped kindly toward every good shot and clever catch.',
      },
      {
        id: 'ish_chalk',
        name: 'Missing Chalk Bag',
        label: 'Clue!',
        significance: 'Half-empty lately—Ishnoodle keeps slipping away mid-practice saying he needs “extra chalk for the far clearing.”',
        clueNote: 'He’s been marking starlight lantern wickets for your birthday!',
      },
    ],
    messages: [
      {
        id: 'ish_m1',
        dateTag: 'Phase 2',
        mood: 'Competitive',
        minBeat: 1,
        text: 'OI, newcomer! Drop by Village Events when you’re brave enough—six balls, buttercup hedge boundary. Let’s see what you’ve got!',
      },
      {
        id: 'ish_m2',
        dateTag: 'Phase 3',
        mood: 'Helpful',
        minBeat: 18,
        text: 'Snagged that rolled scroll straight off the high willow branch in one leap! Tell Jasbean to guard it better than I guard leg stump.',
      },
      {
        id: 'ish_m3',
        dateTag: 'Phase 6',
        mood: 'Flustered',
        minBeat: 37,
        text: 'Me? Disappearing from practice? Nonsense! Just—uh—checking the wind speed near the north-east clearing. Crucial cricket science!',
      },
      {
        id: 'ish_m4',
        dateTag: 'Phase 7',
        mood: 'Jubilant',
        minBeat: 45,
        text: 'Happy Birthday, champ! Lantern wickets are glowing on the clearing meadow—tonight everybody plays on the same team.',
      },
    ],
    relations: [
      { targetId: 'npc_yoda', bond: 'Opening Partner', quote: '“Best scout in the shire—spots a lost ball in seconds!”' },
      { targetId: 'npc_atharbo', bond: 'Friendly Rivalry', quote: '“He once bowled a polished pocket watch by mistake.”' },
      { targetId: 'npc_shibibble', bond: 'Match Reporter', quote: '“She turns my terrible puns into magnificent headlines.”' },
      { targetId: 'npc_jasbean', bond: 'Lantern Engineer', quote: '“He wired tiny glow-globes right onto the wooden stumps!”' },
      { targetId: 'npc_shububble', bond: 'Loudest Fan', quote: '“Nobody cheers louder from the willow bench than Ashitella with her daisy bouquet!”' },
    ],
    updates: [
      { id: 'is_u1', phaseLabel: 'Intro', minBeat: 1, text: 'Reigning champion of Wildflower Commons Cricket Grounds.' },
      { id: 'is_u2', phaseLabel: 'Assistance', minBeat: 18, text: 'Retrieved a hidden festival scroll from a high willow branch.' },
      { id: 'is_u3', phaseLabel: 'Phase 6 Note', minBeat: 37, text: 'Caught vanishing mid-over with extra bags of white field chalk.' },
      { id: 'is_u4', phaseLabel: 'Birthday Update', minBeat: 45, isBirthday: true, text: 'Organised evening lantern cricket & party games for everyone!' },
    ],
    collection: [
      { id: 'ic1', title: 'Wildflower Pitch', kind: 'Photo', detail: 'Crisp wickets ready for sunny afternoons.', photoAsset: 'sceneCommonsCricket' },
      { id: 'ic2', title: 'Acorn Cup Ribbon', kind: 'Trophy', detail: 'Gold-embroidered winning pennant.', minBeat: 10 },
      { id: 'ic3', title: 'Starlight Wicket Sketch', kind: 'Sketch', detail: 'Secret night-game layout.', minBeat: 44 },
    ],
  },

  {
    id: 'npc_atharbo',
    name: 'Atharbo',
    title: 'The Troublemaker',
    epithet: 'Adventurer, Collector & Bunting Chief',
    palette: {
      primary: '#A04C35',
      soft: '#F3DBD3',
      paper: '#FBF2EE',
      tape: 'rgba(182, 98, 72, 0.5)',
      border: '#A04C35',
      ink: '#4A2116',
    },
    tagline: 'Never meets a locked chest, crooked ladder, or village rumor he doesn’t poke.',
    homeLabel: "Atharbo's House · Trading Post Lane",
    favoriteTea: 'Spiced ginger with double honey',
    signatureTrait: 'Whistles louder the more suspicious he looks',
    bio: 'Cheerfully chaotic and endlessly generous, Atharbo runs PondFolk’s brass curiosity stall—where half the treasures were found completely by accident while tripping over something far more interesting.',
    featureTitle: 'Incident Reports & Village Gossip',
    featureItems: [
      { label: 'Incident #14', value: 'Resolved', note: 'Spilled 83 brass buttons chasing a runaway marigold ribbon.' },
      { label: 'Incident #19', value: 'Accidental Win', note: 'Tripped over a tree root and cracked open the lost cedar festival chest!' },
      { label: 'Current Rumor', value: 'Unverified', note: 'Swears the suspiciously round ribbon packages contain “spare doorknobs.”' },
      { label: 'Ladder Status', value: 'Wobbly', note: 'Two ladders tilted; zero lanterns dropped (personal record).' },
    ],
    handwrittenQuote: '“If a plan doesn’t go slightly sideways, was it ever really an adventure?”',
    belongings: [
      {
        id: 'ath_lens',
        name: 'Pocket Brass Lens',
        label: 'Trading Post',
        significance: 'Slightly scratched from inspecting coins, beetles, and suspiciously tiny handwriting.',
        unlockCollectibleId: 'souvenir_brass_thimble',
      },
      {
        id: 'ath_bunting',
        name: 'Spool of Gold Bunting',
        label: 'Festival',
        significance: 'Enough marigold ribbon to wrap PondFolk twice—and leave suspicious gold threads along every lane.',
        clueNote: 'Links directly to the Cordoned Glade clue in Detective Files!',
      },
      {
        id: 'ath_bell',
        name: 'Missing Village Bell',
        label: 'Oops!',
        significance: 'Was briefly misplaced during a “quick treasure errand” before turning up inside his soup tureen.',
      },
      {
        id: 'ath_parcels',
        name: 'Wrapped Ribbon Parcels',
        label: 'Clue!',
        significance: 'Seen scurrying past the Square juggling suspiciously cake-shaped boxes while whistling innocently.',
      },
    ],
    messages: [
      {
        id: 'ath_m1',
        dateTag: 'Phase 2',
        mood: 'Cheeky',
        minBeat: 1,
        text: 'Stop by anytime! Completely unrelated question: have you seen a tiny brass frog button rolling down the cobblestones?',
      },
      {
        id: 'ath_m2',
        dateTag: 'Phase 3',
        mood: 'Triumphant',
        minBeat: 20,
        text: 'HA! Told Yoda tripping over that root was brilliant strategy—we found an entire cedar chest full of original festival bunting!',
      },
      {
        id: 'ath_m3',
        dateTag: 'Phase 6',
        mood: 'Innocent?',
        minBeat: 37,
        text: 'Those packages under my arm? Mere turnip weights! Very heavy! Nothing to see here, carry on whistling!',
      },
      {
        id: 'ath_m4',
        dateTag: 'Phase 7',
        mood: 'Beaming',
        minBeat: 45,
        text: 'Ta-da! Not a single ladder fell tonight! Happy Birthday—come catch the floating ribbons!',
      },
    ],
    relations: [
      { targetId: 'npc_yoda', bond: 'Partner in Mischief', quote: '“He pretends to sigh, then grabs the other end of the ladder.”' },
      { targetId: 'npc_ishnoodle', bond: 'Loudest Duo', quote: '“Between his cheers and my bells, nobody oversleeps.”' },
      { targetId: 'npc_shibibble', bond: 'Book-Borrowing Truce', quote: '“I only used one dry biscuit as a bookmark once!”' },
      { targetId: 'npc_jasbean', bond: 'Contraption Tester', quote: '“If it survives me poking it, it’s ready for the festival.”' },
      { targetId: 'npc_shububble', bond: 'Gossip Buddy', quote: '“She trades the sweetest advice for one fresh honey scone every Tuesday.”' },
    ],
    updates: [
      { id: 'at_u1', phaseLabel: 'Intro', minBeat: 1, text: 'Keeper of PondFolk’s delightfully cluttered brass curiosity stall.' },
      { id: 'at_u2', phaseLabel: 'Lucky Find', minBeat: 20, text: 'Accidentally unearthed the cedar chest of preserved festival stamps.' },
      { id: 'at_u3', phaseLabel: 'Phase 6 Note', minBeat: 37, text: 'Spotted smuggling suspicious ribbon-wrapped parcels past the bakery.' },
      { id: 'at_u4', phaseLabel: 'Birthday Update', minBeat: 45, isBirthday: true, text: 'Decorated the entire clearing with gold bunting, bells & entertainment!' },
    ],
    collection: [
      { id: 'ac1', title: 'Trading Post Shelf', kind: 'Photo', detail: 'Sparkling brass curios and odd bargains.', photoAsset: 'moodLilyMarket' },
      { id: 'ac2', title: 'Lost Bunting Scrap', kind: 'Keepsake', detail: 'Marigold ribbon rescued from the cedar chest.', minBeat: 20 },
      { id: 'ac3', title: 'Ribbon Parcel Receipt', kind: 'Letter', detail: 'Stamped “Top Secret — Do Not Shake!”', minBeat: 37 },
    ],
  },

  {
    id: 'npc_jasbean',
    name: 'Jasbean',
    title: 'The Inventor',
    epithet: 'Puzzle-Maker, Cartographer & Clue Analyst',
    palette: {
      primary: '#285F68',
      soft: '#D6E8EC',
      paper: '#F1F7F8',
      tape: 'rgba(63, 132, 123, 0.48)',
      border: '#285F68',
      ink: '#173A40',
    },
    tagline: 'Quiet, endlessly observant, and happiest surrounded by charcoal maps and brass gears.',
    homeLabel: "Jasbean's Workshop · Great Lookout",
    favoriteTea: 'Smoked pine & roasted barley',
    signatureTrait: 'Measures ink nib pressure while casually chatting',
    bio: 'From his breezy workbench above the treetops, Jasbean sketches self-righting paper boats, decodes forgotten rune locks, and notices the quiet mathematical patterns connecting PondFolk’s mysteries.',
    featureTitle: 'Workshop Inventions & Experiments',
    featureItems: [
      { label: 'Self-Righting Boats', value: 'Prototype v4', note: 'Never tips even during breezy afternoon pond ripples.' },
      { label: 'Hollow Rune Lock', value: 'Decodable', note: 'Leaf · Wave · Star — test the wooden dial inside Workshop.' },
      { label: 'Ink Pressure Report', value: '98% Match', note: 'All nine mystery boats share the same neat blue-green slant.' },
      { label: 'Project Star-Canopy', value: 'Confidential', note: 'Revolving brass globe built to scatter constellation glow.' },
    ],
    handwrittenQuote: '“Most puzzles aren’t meant to hide the truth—only to slow you down long enough to appreciate it.”',
    belongings: [
      {
        id: 'jas_hat',
        name: 'Plaid Deerstalker Cap',
        label: 'Thinking Cap',
        significance: 'Always tilted slightly forward when deciphering torn margins or testing wind direction.',
      },
      {
        id: 'jas_notebook',
        name: 'Spiral Clue Notebook',
        label: 'Data',
        significance: 'Packed with tiny neat diagrams comparing paper grain, nib width, and frosting preferences.',
      },
      {
        id: 'jas_lantern',
        name: 'Brass Star-Lantern',
        label: 'Invention!',
        significance: 'A delicate revolving globe engineered to project soft pond ripples and stars onto the leaves above.',
        clueNote: 'Built as a one-of-a-kind birthday surprise!',
      },
      {
        id: 'jas_dial',
        name: 'Rune Dial Key',
        label: 'Puzzle',
        significance: 'Turns the hidden lock in the Hollow Tree Archive—hint scribbled on the back edge.',
      },
    ],
    messages: [
      {
        id: 'jas_m1',
        dateTag: 'Phase 2',
        mood: 'Observant',
        minBeat: 1,
        text: 'Drop by Workshop whenever you want to test the 3-rune dial. My brass compass insists there’s a stamp tucked inside.',
      },
      {
        id: 'jas_m2',
        dateTag: 'Phase 3',
        mood: 'Analytical',
        minBeat: 18,
        text: 'Fascinating! The lantern latch from the Forgotten Pond carries an etched coordinate leading right back toward the Square.',
      },
      {
        id: 'jas_m3',
        dateTag: 'Phase 6',
        mood: 'Too Casual',
        minBeat: 37,
        text: 'Purely for meteorological calibration: what is your favorite cake frosting hue, lantern color, and wildflower scent? Thanks.',
      },
      {
        id: 'jas_m4',
        dateTag: 'Phase 7',
        mood: 'Warm',
        minBeat: 45,
        text: 'Project Star-Canopy is calibrated and glowing cleanly across the clearing. Happy Birthday—look upward tonight.',
      },
    ],
    relations: [
      { targetId: 'npc_shibibble', bond: 'Archival Co-Sleuth', quote: '“She keeps the history intact; I measure the ink.”' },
      { targetId: 'npc_yoda', bond: 'Map-Making Duo', quote: '“He trusts his boots; I trust geometry. Together we never get lost.”' },
      { targetId: 'npc_ishnoodle', bond: 'Lighting Partner', quote: '“Engineered glow-wickets so evening cricket stays bright.”' },
      { targetId: 'npc_atharbo', bond: 'Stress Test Lead', quote: '“If Atharbo doesn’t wobble it during afternoon tea, it’s heirloom quality.”' },
      { targetId: 'npc_shububble', bond: 'Tea & Ribbon Ally', quote: '“Ashitella cheerfully wrapped brass lights in daisies while cheering everyone on!”' },
    ],
    updates: [
      { id: 'ja_u1', phaseLabel: 'Intro', minBeat: 1, text: 'Sketching inventions & maps above the Lookout terrace.' },
      { id: 'ja_u2', phaseLabel: 'Breakthrough', minBeat: 18, text: 'Decoded the hidden etched message on the Forgotten Pond latch.' },
      { id: 'ja_u3', phaseLabel: 'Phase 6 Note', minBeat: 37, text: 'Asking unusually specific cake and lantern questions “for science.”' },
      { id: 'ja_u4', phaseLabel: 'Birthday Update', minBeat: 45, isBirthday: true, text: 'Unveiled the revolving brass Star-Lantern made just for tonight!' },
    ],
    collection: [
      { id: 'jc1', title: 'Great Lookout Terrace', kind: 'Photo', detail: 'Sunset breeze ideal for lantern testing.', photoAsset: 'pondfolkSunsetLookout' },
      { id: 'jc2', title: 'Rune Blueprint Sheet', kind: 'Sketch', detail: 'Leaf · Wave · Star dial diagram.', minBeat: 12 },
      { id: 'jc3', title: 'Star-Lantern Spec', kind: 'Sketch', detail: 'Secret Phase 7 optical assembly.', minBeat: 44 },
    ],
  },

  {
    id: 'npc_shububble',
    name: 'Ashitella',
    title: 'The Sunshine Friend',
    epithet: 'Tea Host, Advice Keeper & Cheerleader',
    palette: {
      primary: '#B85D78',
      soft: '#F7E1E8',
      paper: '#FFF7FA',
      tape: 'rgba(218, 134, 158, 0.5)',
      border: '#B85D78',
      ink: '#4D2231',
    },
    tagline: 'Whimsical, bubbly, endlessly sweet—acts like she’s known Riyan since forever!',
    homeLabel: "Ashitella's Flower Cottage · Willow Bank",
    favoriteTea: 'Honey-peach iced tea with fresh mint',
    signatureTrait: 'Always carries spare daisies, warm hugs, and shockingly accurate life advice',
    bio: 'Ashitella is the joyful spark of PondFolk! Young, social, and delightfully whimsical, she greets Riyan on Day 1 like a lifelong best friend returning from a quick errand. Whether you need a pep talk, a giggling gossip debrief, or wise gentle advice wrapped in a cloud metaphor, her flower-covered doorstep always has two steaming teacups waiting.',
    featureTitle: 'Ashitella’s Little Notes for Riyan',
    featureItems: [
      { label: 'Best Advice Card', value: 'Take It Slow', note: '“Even wildflowers don’t bloom on a timer, Riyan. You’re doing amazingly.”' },
      { label: 'Energy Level', value: '110% Daisy', note: 'Somehow planned three tea parties before breakfast.' },
      { label: 'Secret-Keeping Skill', value: 'Terrible', note: 'Already accidentally winked twice about tonight’s surprise!' },
      { label: 'Friendship Meter', value: 'Lifelong Bestie', note: 'Claims she literally saved you a seat years ago.' },
    ],
    handwrittenQuote: '“Wait—Riyan!! Stop everything, look at this tiny daisy, AND tell me your whole day because you deserve a giant cheerleader!”',
    belongings: [
      {
        id: 'ash_teacup',
        name: 'Floral Porcelain Teacup',
        label: 'Always Warm',
        significance: 'Always poured slightly too full because Ashitella says “half-empty cups are illegal on Willow Bank.”',
      },
      {
        id: 'ash_bracelet',
        name: 'Woven Friendship Bracelet',
        label: 'Matching Pair',
        significance: 'Braided in sage, gold, and dusty rose—she insists Riyan wore the twin one in another lifetime.',
      },
      {
        id: 'ash_bouquet',
        name: 'Daily Wildflower Bouquet',
        label: 'Whimsical',
        significance: 'Fresh buttercups, lavender, and chamomile tucked into neighbors’ doorframes whenever anyone looks tired.',
      },
      {
        id: 'ash_crown',
        name: 'Secret Daisy Crown',
        label: 'Birthday!',
        significance: 'Hand-braided with tiny golden ribbons for Riyan’s big evening at the Forgotten Pond!',
        unlockCollectibleId: 'photo_lily_lanterns',
      },
    ],
    messages: [
      {
        id: 'ash_m1',
        dateTag: 'Day 01',
        mood: 'Ecstatic',
        minBeat: 1,
        text: 'RIYAN!! Oh my goodness, finally!! I knew you’d feel right at home here—come grab peach tea anytime and let me be your official village bestie!',
      },
      {
        id: 'ash_m2',
        dateTag: 'Advice Note',
        mood: 'Warm',
        minBeat: 14,
        text: 'Quick reminder while you’re chasing clues: don’t rush the good parts. You’re allowed to enjoy the breeze and still solve the whole mystery! ✨',
      },
      {
        id: 'ash_m3',
        dateTag: 'Phase 5',
        mood: 'Excited',
        minBeat: 27,
        text: 'Okay listen—everybody is SO happy since you moved in! Even Shibibble grinned three times today while fixing the arch. Pure magic!',
      },
      {
        id: 'ash_m4',
        dateTag: 'Phase 7',
        mood: 'Overjoyed',
        minBeat: 45,
        text: 'I ALMOST spilled the secret like four times, Riyan, so give me a trophy!! Happy Birthday to my absolute favorite person in PondFolk!!',
      },
    ],
    relations: [
      { targetId: 'npc_shibibble', bond: 'Cozy Tea Partner', quote: '“She keeps me grounded while I convince her to take breaks from mending bridges!”' },
      { targetId: 'npc_yoda', bond: 'Adventure Duo', quote: '“We make the best welcome committee in the entire valley.”' },
      { targetId: 'npc_jasbean', bond: 'Sparkly Brainstormer', quote: '“He builds the lanterns; I insist they need at least twenty more sparkles.”' },
      { targetId: 'npc_ishnoodle', bond: 'Loudest Cheering Section', quote: '“Nobody waves daisy pom-poms harder at cricket than me!”' },
      { targetId: 'npc_atharbo', bond: 'Playful Tease', quote: '“We trade notes, scones, and dramatic eyebrows every single Tuesday.”' },
    ],
    updates: [
      { id: 'sb_u1', phaseLabel: 'Day One', minBeat: 1, text: 'Already treats Riyan like a lifelong best friend with endless tea invites.' },
      { id: 'sb_u2', phaseLabel: 'Advice Drop', minBeat: 16, text: 'Left cheerful handwritten pep-talk cards inside the village postbox.' },
      { id: 'sb_u3', phaseLabel: 'Lantern Cheer', minBeat: 28, text: 'Weaving daisy garlands and pep-talking everyone restoring the pond.' },
      { id: 'sb_u4', phaseLabel: 'Birthday Update', minBeat: 45, isBirthday: true, text: 'Hosting the surprise celebration with a hand-braided daisy crown for Riyan!' },
    ],
    collection: [
      { id: 'sbc1', title: 'Tea & Wildflowers', kind: 'Photo', detail: 'Ashitella’s favorite sunny afternoon setup.', photoAsset: 'portraitAshitella' },
      { id: 'sbc2', title: 'Daisy Garland Sketch', kind: 'Sketch', detail: 'Twisted blossoms planned for the willow arch.', shububbleMemId: 'shu_mem_arch' },
      { id: 'sbc3', title: 'Riyan’s Pep-Talk Card', kind: 'Letter', detail: 'Folded heart-shaped advice note.', shububbleMemId: 'shu_mem_bridge' },
      { id: 'sbc4', title: 'Glow of Lantern Night', kind: 'Keepsake', detail: 'The happiest evening in PondFolk.', photoAsset: 'pondfolkBirthdayGlade', shububbleMemId: 'shu_mem_return' },
    ],
    referencesFromFriends: [
      { fromId: 'npc_shibibble', note: '“Ashitella brings warm sunshine into every quiet shelf in my library.”' },
      { fromId: 'npc_ishnoodle', note: '“Best pep talks before a big cricket match—hands down!”' },
      { fromId: 'npc_yoda', note: '“One afternoon with Ashitella and you’ll swear you grew up right next door to her.”' },
    ],
  },
];

export const SUPPORTING_RESIDENT_IDS: NpcId[] = [
  'npc_bramble',
  'npc_clover',
  'npc_pipkin',
  'npc_barnaby',
  'npc_fern',
];
