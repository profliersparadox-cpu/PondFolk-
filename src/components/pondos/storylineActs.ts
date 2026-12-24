import { PondAppId } from './types';

export interface CharacterBeat {
  name: string;
  role: string;
  note: string;
}

export interface StoryActDef {
  act: number;
  code: string;
  title: string;
  objective: string;
  discovery: string;
  unlockNotice: string;
  quickSteps: { label: string; app: PondAppId }[];
  minStoryBeat: number;
  targetApp: PondAppId;
  targetAppLabel: string;
  highlightLocationIds: string[];
  characterBeats?: CharacterBeat[];
  caseUnlock?: string;
}

export const STORYLINE_ACTS: StoryActDef[] = [
  {
    act: 1,
    code: 'TASK 01',
    title: 'Fresh From Biscuit Cotton',
    objective: 'Settle into your new cottage after leaving Biscuit Cotton, read Yoda’s welcome note and the strange Biscuit Cotton envelope in Postbox, and inspect the dusty pond photo inside Shibibble’s Library.',
    discovery: 'All six neighbors are smiling together beside a lantern-lit pond… with the date carefully smudged out.',
    unlockNotice: 'Opens Detective Files — Case 001: The Forgotten Photograph',
    quickSteps: [
      { label: 'Read & write back in Postbox', app: 'postbox' },
      { label: 'Pin the dusty pond photo', app: 'library' },
      { label: 'Open your Awards journal', app: 'achievements' },
    ],
    minStoryBeat: 1,
    targetApp: 'library',
    targetAppLabel: "Visit Shibibble's Library",
    highlightLocationIds: ['village_square', 'yodas_cottage', 'shibibbles_library'],
    caseUnlock: 'case_001',
  },
  {
    act: 2,
    code: 'TASK 02',
    title: 'Echoes of an Old Feast',
    objective: 'Track down the faded journal describing PondFolk’s lost lantern evening, check Shibibble’s latest letter, and flip through the Gazette archive.',
    discovery: 'Years ago, the whole village stopped celebrating together—and nobody quite remembers why.',
    unlockNotice: 'Fresh clues unlocked for your Detective Files & Bulletin Board',
    quickSteps: [
      { label: 'Read the Gazette front page', app: 'gazette' },
      { label: 'Inspect Case 002', app: 'detective' },
    ],
    minStoryBeat: 8,
    targetApp: 'gazette',
    targetAppLabel: 'Read The Pond Gazette',
    highlightLocationIds: ['shibibbles_library', 'village_square'],
    caseUnlock: 'case_002',
  },
  {
    act: 3,
    code: 'TASK 03',
    title: 'Six Friends, Six Pieces',
    objective: 'Check in with Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean, and your whirlwind new best friend Ashitella—and save your favorite finds inside My Keepsakes.',
    discovery: 'Shibibble quietly built and mended the original lantern arch, while Ashitella has been bubbling over with sweet ideas and great advice from the very first hello!',
    unlockNotice: 'Shibibble’s builder sketches & Ashitella’s tea-table notes added to your files',
    quickSteps: [
      { label: 'Meet Ashitella in Residents', app: 'residents' },
      { label: 'Inspect objects in My Keepsakes', app: 'folder_keepsakes' },
      { label: 'Check Awards earned so far', app: 'achievements' },
    ],
    minStoryBeat: 15,
    targetApp: 'residents',
    targetAppLabel: 'Check On the Neighbors',
    highlightLocationIds: ['shububbles_cottage', 'cricket_grounds', 'jasbeans_workshop', 'atharbos_house'],
    characterBeats: [
      { name: 'Yoda', role: 'Explorer', note: 'Finds a hand-drawn map of the old celebration shore.' },
      { name: 'Shibibble', role: 'Storyteller & Builder', note: 'Uncovers old festival letters—and admits she mended the willow arch by hand.' },
      { name: 'Ishnoodle', role: 'Cricket Captain', note: 'Polishes a chipped trophy from the last festival summer.' },
      { name: 'Atharbo', role: 'Gossip & Post', note: 'Trips over a cedar chest stuffed with gold bunting.' },
      { name: 'Jasbean', role: 'Inventor', note: 'Cracks the coded pattern etched on an old lantern latch.' },
      { name: 'Ashitella', role: 'Best Friend & Tea Host', note: 'Immediately hugs Riyan like you’ve known each other forever and shares the sweetest advice over wildflowers!' },
    ],
  },
  {
    act: 4,
    code: 'TASK 04',
    title: 'Tea Tables & Tall Tales',
    objective: 'Drop by the village gathering inside Events, send Ashitella a letter over tea, and untangle everyone’s sweet little secrets.',
    discovery: 'Ashitella laughs softly: “Honestly, Riyan? When friends get this delightfully bad at keeping secrets, something magical is right around the corner.”',
    unlockNotice: 'Community notes & Ashitella’s tea-house memo added to your files',
    quickSteps: [
      { label: 'Join a Village Event', app: 'events' },
      { label: 'Write Ashitella back in Postbox', app: 'postbox' },
    ],
    minStoryBeat: 22,
    targetApp: 'events',
    targetAppLabel: 'Join Village Events',
    highlightLocationIds: ['village_square', 'shububbles_cottage'],
  },
  {
    act: 5,
    code: 'TASK 05',
    title: 'Lanterns Wake Again',
    objective: 'Help dust off the old tradition! Watch PondMap brighten as neighbors clear paths, hang bunting, and pull out forgotten keepsakes.',
    discovery: 'PondFolk is buzzing with laughter again… though everyone suddenly goes quiet whenever you walk into a room.',
    unlockNotice: 'New trail unlocked to the Forgotten Pond on PondMap',
    quickSteps: [
      { label: 'Spot new trail on PondMap', app: 'pondmap' },
      { label: 'Link clues on Bulletin Board', app: 'bulletin' },
    ],
    minStoryBeat: 28,
    targetApp: 'pondmap',
    targetAppLabel: 'Watch PondMap Change',
    highlightLocationIds: ['forgotten_pond', 'cricket_grounds', 'jasbeans_workshop'],
    characterBeats: [
      { name: 'Yoda', role: 'Grounds', note: 'Clears the mossy path down to the forgotten shore.' },
      { name: 'Shibibble', role: 'Traditions & Craft', note: 'Copies out old lantern verses and oils the cedar bridge pegs.' },
      { name: 'Ishnoodle', role: 'Activities', note: 'Chalks fresh lines across the clover cricket pitch.' },
      { name: 'Atharbo', role: 'Preparations', note: 'Secretly gathers rolls of marigold ribbon.' },
      { name: 'Jasbean', role: 'Decorations', note: 'Tinkers late with tiny clockwork star-lanterns.' },
      { name: 'Ashitella', role: 'Wildflowers & Cheer', note: 'Weaves daisy garlands while giving everyone pep talks and honey tea!' },
    ],
  },
  {
    act: 6,
    code: 'TASK 06',
    title: 'Whispers After Dusk',
    objective: 'Catch why all six friends are acting terribly suspicious—peek inside the newly unlocked Late Drafts folder, Postbox, and Jasbean’s Workshop.',
    discovery: 'Your neighbors are definitely hiding something huge behind the north-east ferns… and Ashitella is physically bouncing trying not to spoil it.',
    unlockNotice: 'Suspicious drafts & secret flour-footprint clues unlocked',
    quickSteps: [
      { label: 'Inspect Late Drafts folder', app: 'folder_act6_secrets' },
      { label: 'Check Jasbean’s Workshop', app: 'workshop' },
    ],
    minStoryBeat: 34,
    targetApp: 'workshop',
    targetAppLabel: "Peek in Jasbean's Workshop",
    highlightLocationIds: ['atharbos_house', 'jasbeans_workshop', 'forgotten_pond'],
    characterBeats: [
      { name: 'Atharbo', role: 'Delivery', note: 'Signs for mysterious flour-dusted parcels at dawn.' },
      { name: 'Ishnoodle', role: 'Practice', note: 'Dashes away mid-over claiming urgent ribbon duty.' },
      { name: 'Shibibble', role: 'Letters & Arch', note: 'Seals hushed gold-wax invites beneath the mended willow arch.' },
      { name: 'Jasbean', role: 'Locked Bench', note: 'Throws a cloth over a humming brass lantern.' },
      { name: 'Ashitella', role: 'Bad Secret-Keeper', note: 'Winks wildly, slips Riyan a flower, and whispers “you’re going to LOVE tonight!”' },
      { name: 'Yoda', role: 'Distraction', note: 'Keeps pointing at frog-shaped clouds the other way.' },
    ],
  },
  {
    act: 7,
    code: 'TASK 07',
    title: 'What Are They Planning?',
    objective: 'Unseal Case 007 inside Detective Files and tie the final crimson strings together on your Bulletin Board.',
    discovery: 'Every ribbon, parcel, daisy garland, and detour was for one surprise celebration—thrown just for Riyan!',
    unlockNotice: 'Unlocks Case 007 & Yoda’s gold-sealed invitation',
    quickSteps: [
      { label: 'Unseal Case 007', app: 'detective' },
      { label: 'Connect strings on Board', app: 'bulletin' },
    ],
    minStoryBeat: 40,
    targetApp: 'bulletin',
    targetAppLabel: 'Solve on Bulletin Board',
    highlightLocationIds: ['forgotten_pond'],
    caseUnlock: 'case_007',
  },
  {
    act: 8,
    code: 'TASK 08',
    title: 'Follow the Lanterns',
    objective: 'Open the gold-sealed invitation in your Postbox and walk down to the glowing Forgotten Pond clearing to meet everyone.',
    discovery: 'A little village, six familiar faces, and a whole lot of love. Happy Birthday, Riyan!',
    unlockNotice: 'Your Memory Album completes the village keepsake page',
    quickSteps: [
      { label: 'Read the gold invitation', app: 'postbox' },
      { label: 'Open Memory Album', app: 'album' },
    ],
    minStoryBeat: 46,
    targetApp: 'postbox',
    targetAppLabel: 'Open Final Invitation',
    highlightLocationIds: ['forgotten_pond'],
    characterBeats: [
      { name: 'Shibibble', role: 'Special Letter & Candle', note: 'Hands over a handwritten keepsake book beside the founding candle.' },
      { name: 'Ishnoodle', role: 'Competition', note: 'Saves the brightest swing on the meadow pitch.' },
      { name: 'Atharbo', role: 'Decorations', note: 'Strings glowing marigold bunting overhead.' },
      { name: 'Jasbean', role: 'Invention', note: 'Releases the finished Clockwork Star-Lantern.' },
      { name: 'Ashitella', role: 'Host & Hugs', note: 'Hands Riyan a daisy crown, warm tea, and the sweetest birthday speech!' },
      { name: 'Yoda', role: 'Surprise!', note: 'Reveals all six friends planned it from your first morning.' },
    ],
  },
];

export const FINAL_BIRTHDAY_MESSAGE =
  'A little village, six familiar faces, and a whole lot of love. Happy Birthday, Riyan!';
