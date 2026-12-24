import { ImageAssetKey } from '../../../data/imageAssets';
import { NpcId, PaperBoatId } from '../../../data/storyData';
import { PondAppId } from '../types';

export type MailCategory = 'Personal' | 'Announcement' | 'Invitation' | 'Mystery';

export interface MailAttachment {
  id: string;
  title: string;
  kind: 'Photo' | 'Document' | 'Drawing' | 'Evidence';
  caption: string;
  imageAsset?: ImageAssetKey;
  pinLabel: string;
  collectibleId?: string;
}

export interface MailPresetReply {
  id: string;
  label: string;
  responseAuthor: string;
  responseText: string;
  friendshipDelta: number;
  memoryNote: string;
}

export interface PostboxLetterDef {
  id: string;
  senderId: NpcId | 'estate' | 'unknown';
  senderName: string;
  senderRole: string;
  subject: string;
  category: MailCategory;
  dateLabel: string;
  stampCode: string;
  stampColor: string;
  paperBg: string;
  paperBorder: string;
  inkColor: string;
  waxSeal: string;
  body: string;
  postscript?: string;
  minBeat: number;
  minAct?: number;
  boatId?: PaperBoatId;
  attachment?: MailAttachment;
  presetReplies?: MailPresetReply[];
  targetApp?: PondAppId;
  targetAppLabel?: string;
  isFinalInvite?: boolean;
}

export interface PinnedMailItem {
  id: string;
  letterId: string;
  senderName: string;
  title: string;
  caption: string;
  imageAsset?: ImageAssetKey;
  pinnedAt: string;
}

export const PINNED_BOARD_KEY = 'pondos_pinned_board_v1';

export const POSTBOX_LETTERS: PostboxLetterDef[] = [
  {
    id: 'mail_yoda_welcome',
    senderId: 'npc_yoda',
    senderName: 'Yoda',
    senderRole: 'Village Explorer',
    subject: 'Welcome to PondFolk — your first little map note!',
    category: 'Personal',
    dateLabel: 'Day 01 · Morning',
    stampCode: 'LEAF',
    stampColor: '#3F6B43',
    paperBg: '#F9F6EA',
    paperBorder: '#3F6B43',
    inkColor: '#233822',
    waxSeal: '#5E8A49',
    minBeat: 1,
    body: `You finally arrived from Biscuit Cotton! I made sure your overstuffed leather suitcase stayed dry on the reed road, tucked a spare kettle on the hob, and dropped your cottage key beside the geranium sill.\n\nPondOS has everything we villagers use to keep in touch—open PondMap whenever you fancy a wander, or peek at Residents to learn who’s hiding behind each gabled roof.`,
    postscript: 'P.S. Check the bottom of the mailbox—there’s an unmarked cream envelope nobody admits leaving, and it somehow already knows you came from Biscuit Cotton.',
    attachment: {
      id: 'att_village_morning',
      title: 'Morning Over PondFolk Square',
      kind: 'Photo',
      caption: 'Taken from the wooden bridge just after dawn—teal roofs and quiet lilies.',
      imageAsset: 'bgVillageDay',
      pinLabel: 'Village Square — Arrival Day',
      collectibleId: 'photo_bridge_dawn',
    },
    presetReplies: [
      {
        id: 'y_r1',
        label: 'Thank you, Yoda! Save me a cup of tea.',
        responseAuthor: 'Yoda',
        responseText: '“Kettle’s already humming! Come knock on the lower lane cottage anytime—two mugs waiting.”',
        friendshipDelta: 1,
        memoryNote: 'Accepted Yoda’s warm tea invitation',
      },
      {
        id: 'y_r2',
        label: 'Tell me more about that unmarked envelope…',
        responseAuthor: 'Yoda',
        responseText: '“Now that’s the spirit of a proper explorer! Read it closely and pin anything odd to Detective Files.”',
        friendshipDelta: 1,
        memoryNote: 'Teamed up with Yoda on the first mystery note',
      },
    ],
    targetApp: 'pondmap',
    targetAppLabel: 'Explore on PondMap',
  },
  {
    id: 'mail_estate_deed',
    senderId: 'estate',
    senderName: 'PondFolk Estate Office',
    senderRole: 'Village Hall Announcement',
    subject: 'Three woodland cottages available + Election notice',
    category: 'Announcement',
    dateLabel: 'Day 01 · Noon',
    stampCode: 'HALL',
    stampColor: '#9A6B2A',
    paperBg: '#FBF5E6',
    paperBorder: '#9A6B2A',
    inkColor: '#3B2A14',
    waxSeal: '#C28A32',
    minBeat: 1,
    body: `Dear New Neighbor,\n\nThree cosy homes are ready for viewing in Village Events: Willowbank Cottage, Mossgate Study, and Starlight Hearth. Pick whichever roof suits your heart.\n\nIn civic news, voting for this season’s Festival Committee Chair is now open inside Village Events!`,
    targetApp: 'events',
    targetAppLabel: 'Choose Cottage & Vote',
  },
  {
    id: 'mail_mystery_first',
    senderId: 'unknown',
    senderName: 'Unsigned Sender',
    senderRole: 'Mysterious Correspondence',
    subject: 'So… how was Biscuit Cotton?',
    category: 'Mystery',
    dateLabel: 'Phase 1 · Cream Wax',
    stampCode: '????',
    stampColor: '#8B3E30',
    paperBg: '#F8EFE6',
    paperBorder: '#8B3E30',
    inkColor: '#3A1F18',
    waxSeal: '#9E3426',
    minBeat: 1,
    boatId: 'boat_01',
    body: `So… how was Biscuit Cotton? You can set your luggage tag on the shelf now—PondFolk keeps better secrets than train timetables.\n\nBefore moss grew thick over the terrace stones, every frog here gathered by the willow shore once a year. Lights floated across the water like captured stars. Ask Shibibble about the missing pages—and save every folded boat that drifts near your bridge.`,
    postscript: 'Written in neat blue-green ink with a slightly slanted nib.',
    attachment: {
      id: 'att_paper_boat_01',
      title: 'Folded Paper Boat Sketch',
      kind: 'Evidence',
      caption: 'Crease angle and blue-green nib slant match three other village notes.',
      imageAsset: 'pondfolkPaperBoatPond',
      pinLabel: 'Evidence: Teal Ink Paper Boat',
    },
    targetApp: 'detective',
    targetAppLabel: 'Open Detective Files',
  },
  {
    id: 'mail_shibibble_festival',
    senderId: 'npc_shibibble',
    senderName: 'Shibibble',
    senderRole: 'The Storyteller · Hollow Tree',
    subject: 'An old village celebration in Volume IV!',
    category: 'Personal',
    dateLabel: 'Phase 2 · Archive Mail',
    stampCode: 'BOOK',
    stampColor: '#6F4932',
    paperBg: '#FAF3E7',
    paperBorder: '#6F4932',
    inkColor: '#362115',
    waxSeal: '#8A5632',
    minBeat: 8,
    minAct: 2,
    boatId: 'boat_02',
    body: `My dear friend,\n\nI was dusting behind the winter ballads this morning when a water-stained sheet slipped straight onto my spectacles! It describes the Forgotten Pond Celebration—once the grandest gathering in all of PondFolk.\n\nEven curiouser: three pages are missing from the stitched spine. Drop by the Library and read along with me.`,
    attachment: {
      id: 'att_old_square',
      title: 'Archival Photograph: The Great Pond Gathering',
      kind: 'Photo',
      caption: 'Teacups under striped parasols beside the original noticeboard.',
      imageAsset: 'boatSquareGathering',
      pinLabel: 'Photo: Old Village Celebration',
      collectibleId: 'stamp_quill',
    },
    presetReplies: [
      {
        id: 'shib_r1',
        label: 'I’ll help search for the missing pages!',
        responseAuthor: 'Shibibble',
        responseText: '“Oh, bless your curious heart! I tucked a fresh pressed fern bookmark inside the Library desk for you.”',
        friendshipDelta: 1,
        memoryNote: 'Promised to help Shibibble find the missing pages',
      },
      {
        id: 'shib_r2',
        label: 'Who could have taken them out?',
        responseAuthor: 'Shibibble',
        responseText: '“They weren’t torn—they were lifted gently, almost to keep them safe. Ask Jasbean about the ink!”',
        friendshipDelta: 1,
        memoryNote: 'Wondered gently about the missing chronicle pages',
      },
    ],
    targetApp: 'library',
    targetAppLabel: "Open Shibibble's Library",
  },
  {
    id: 'mail_ishnoodle_cricket',
    senderId: 'npc_ishnoodle',
    senderName: 'Ishnoodle',
    senderRole: 'Cricket Captain · Commons',
    subject: 'INVITE: Six-ball over at Wildflower Commons!',
    category: 'Invitation',
    dateLabel: 'Phase 2 · Chalk Dust',
    stampCode: 'BALL',
    stampColor: '#B07228',
    paperBg: '#FCF6E6',
    paperBorder: '#B07228',
    inkColor: '#432A0D',
    waxSeal: '#C87D28',
    minBeat: 15,
    minAct: 3,
    body: `Oi, newcomer!\n\nWickets are chalked, buttercups are trimmed, and the clover turf is playing brisk and joyful. Fancy a friendly six-ball over this afternoon?\n\nClear the yellow hedge and I’ll buy you a peppermint iced tea—no excuses!`,
    attachment: {
      id: 'att_cricket_field',
      title: 'Match Flyer: Commons Six-Ball Over',
      kind: 'Drawing',
      caption: 'Hand-drawn pitch diagram marking the buttercup boundary (6 runs!).',
      imageAsset: 'sceneCommonsCricket',
      pinLabel: 'Invite: Wildflower Cricket Pitch',
    },
    presetReplies: [
      {
        id: 'ish_r1',
        label: 'Count me in — watch out for a six!',
        responseAuthor: 'Ishnoodle',
        responseText: '“HA! That’s the confidence PondFolk needs! See you on the pitch inside Village Events!”',
        friendshipDelta: 1,
        memoryNote: 'Accepted Ishnoodle’s cricket challenge',
      },
      {
        id: 'ish_r2',
        label: 'Go easy on the spin bowls!',
        responseAuthor: 'Ishnoodle',
        responseText: '“No promises—but I’ll clap loudest when you smack one through the daisies!”',
        friendshipDelta: 1,
        memoryNote: 'Joked with Ishnoodle before the cricket over',
      },
    ],
    targetApp: 'events',
    targetAppLabel: 'Play Cricket Match',
  },
  {
    id: 'mail_atharbo_gossip',
    senderId: 'npc_atharbo',
    senderName: 'Atharbo',
    senderRole: 'Trading Post & Trouble',
    subject: 'Totally innocent update (+ missing brass bell)',
    category: 'Personal',
    dateLabel: 'Phase 2 · Button Smudge',
    stampCode: 'BELL',
    stampColor: '#A04C35',
    paperBg: '#FCF1EC',
    paperBorder: '#A04C35',
    inkColor: '#451E14',
    waxSeal: '#B95439',
    minBeat: 15,
    minAct: 3,
    body: `Hello neighbor!\n\nPurely hypothetical gossip: suppose someone tripped over a mossy root and cracked open a cedar chest overflowing with old gold festival bunting AND preserved stamps.\n\nWould you classify that as “accidental mess” or “heroic archaeology”? Asking for a friend.`,
    postscript: 'Also if you see a shiny soup-ladle bell, it belongs to the square.',
    attachment: {
      id: 'att_bunting_scrap',
      title: 'Recovered Gold Bunting Thread',
      kind: 'Evidence',
      caption: 'Strands of bright marigold ribbon matching threads found on the north-east lane.',
      imageAsset: 'moodLilyMarket',
      pinLabel: 'Evidence: Marigold Bunting Scrap',
    },
    presetReplies: [
      {
        id: 'ath_r1',
        label: 'Definitely heroic archaeology!',
        responseAuthor: 'Atharbo',
        responseText: '“KNEW you had wise judgment! Tell Shibibble I’ll return the chest lid by Tuesday!”',
        friendshipDelta: 1,
        memoryNote: 'Backed up Atharbo’s cedar chest excuse',
      },
    ],
    targetApp: 'residents',
    targetAppLabel: 'View Atharbo’s File',
  },
  {
    id: 'mail_jasbean_cipher',
    senderId: 'npc_jasbean',
    senderName: 'Jasbean',
    senderRole: 'Inventor · Lookout Studio',
    subject: 'Technical Note: Coded rune dial & nib widths',
    category: 'Mystery',
    dateLabel: 'Phase 3 · Blueprint',
    stampCode: 'GEAR',
    stampColor: '#285F68',
    paperBg: '#EEF5F7',
    paperBorder: '#285F68',
    inkColor: '#16383E',
    waxSeal: '#2F726B',
    minBeat: 15,
    minAct: 3,
    boatId: 'boat_03',
    body: `Quick analytical summary:\n\n1. The ink slant across Boat 01, 02, and the Greenhouse scraps matches to 98% accuracy.\n2. The etched lantern latch from the Forgotten Pond mirrors the ancient wooden dial inside my Workshop.\n\nCipher sequence hint: First the falling Leaf, then the gentle Wave, last one quiet Star.`,
    attachment: {
      id: 'att_lookout_sketch',
      title: 'Blueprint: Terrace Wind & Rune Dial',
      kind: 'Document',
      caption: 'Technical sketch linking the Greenhouse scraps to the Hollow Tree cipher.',
      imageAsset: 'pondfolkSunsetLookout',
      pinLabel: 'Blueprint: Leaf · Wave · Star',
      collectibleId: 'stamp_cipher',
    },
    presetReplies: [
      {
        id: 'jas_r1',
        label: 'Got it! Heading to try the dial.',
        responseAuthor: 'Jasbean',
        responseText: '“Splendid! Pin this blueprint to the Detective Board so nothing slips past us.”',
        friendshipDelta: 1,
        memoryNote: 'Collaborated on Jasbean’s cipher clues',
      },
    ],
    targetApp: 'workshop',
    targetAppLabel: "Open Jasbean's Workshop",
  },
  {
    id: 'mail_shububble_fragment',
    senderId: 'npc_shububble',
    senderName: 'Ashitella',
    senderRole: 'Sunshine Friend & Tea Host',
    subject: 'Riyan!! Come split honey-peach tea on my porch!!',
    category: 'Personal',
    dateLabel: 'Phase 4 · Wildflower Ink',
    stampCode: 'DAIS',
    stampColor: '#B85D78',
    paperBg: '#FFF7FA',
    paperBorder: '#B85D78',
    inkColor: '#3D2230',
    waxSeal: '#C86D88',
    minBeat: 22,
    minAct: 4,
    body: `Riyan, stop everything and tell me I’m not imagining how cozy you make this village!\n\nEven though you just unpacked, it honestly feels like we’ve been best friends forever. I spotted Shibibble’s freshly lit lantern on the willow arch—turns out Shibibble bent those branches and carved the cedar bridge pegs years ago so every frog would always have a warm way home.\n\nIf you ever need a pep talk, life advice, or just two cups of iced honey-peach tea and a fresh bouquet of wildflowers, my flower porch is literally always open!`,
    attachment: {
      id: 'att_lily_lanterns',
      title: 'Porch Snapshot: Tea & Daisies with Ashitella',
      kind: 'Photo',
      caption: 'A bright pastel portrait tucked right next to a sprig of pressed chamomile and a doodle of two teacups.',
      imageAsset: 'portraitAshitella',
      pinLabel: 'Memory: Ashitella’s Porch Advice',
      collectibleId: 'photo_lily_lanterns',
    },
    presetReplies: [
      {
        id: 'shu_r1',
        label: 'Save me a daisy and a peach tea—on my way!',
        responseAuthor: 'Ashitella',
        responseText: '“Eeeek, YES!! I’m braiding a daisy crown and pouring double honey for you right now, Riyan!”',
        friendshipDelta: 2,
        memoryNote: 'Shared honey-peach tea and life advice with Ashitella',
      },
    ],
    targetApp: 'residents',
    targetAppLabel: 'Visit Ashitella’s Profile',
  },
  {
    id: 'mail_phase6_shib_secret',
    senderId: 'npc_shibibble',
    senderName: 'Shibibble',
    senderRole: 'Smudged Gold Wax',
    subject: 'Do NOT check the north-east clearing yet!',
    category: 'Mystery',
    dateLabel: 'Phase 6 · Hushed',
    stampCode: 'SEAL',
    stampColor: '#9A6824',
    paperBg: '#FDF6E2',
    paperBorder: '#9A6824',
    inkColor: '#4A3110',
    waxSeal: '#C89228',
    minBeat: 34,
    minAct: 6,
    body: `That is—I mean—there is nothing unusual whatsoever occurring behind the mossy lantern curtain.\n\nDefinitely not a three-tier blackberry cake. Definitely not Atharbo arguing with a ribbon ladder. Definitely not six friends waiting with wrapped parcels. Please continue solving riddles elsewhere!`,
    attachment: {
      id: 'att_glade_glow',
      title: 'Glowing Clearing Snapshot',
      kind: 'Evidence',
      caption: 'Captured accidentally from the bridge—suspiciously festive lanterns!',
      imageAsset: 'sceneHiddenGrove',
      pinLabel: 'Phase 6 Clue: Secret Clearing',
    },
    targetApp: 'detective',
    targetAppLabel: 'Check Detective Files',
  },
  {
    id: 'mail_birthday_final',
    senderId: 'npc_yoda',
    senderName: 'Yoda & All Six Friends',
    senderRole: 'Sealed Starlight Invitation',
    subject: 'Come to the Festival Grounds at Starlight',
    category: 'Invitation',
    dateLabel: 'Phase 7 · Gold Wax',
    stampCode: 'GIFT',
    stampColor: '#B87B1E',
    paperBg: '#FFF7DF',
    paperBorder: '#B87B1E',
    inkColor: '#3B260A',
    waxSeal: '#D49A28',
    minBeat: 40,
    minAct: 7,
    isFinalInvite: true,
    body: `Dear Riyan,\n\nLeave the detective notebook behind tonight and wear your favorite coat.\n\nFollow the glowing reeds straight past the Forgotten Pond to the clearing north-east of the Square. All six of us—Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean, and Ashitella—have been keeping one wonderful secret since the very first day you arrived.`,
    postscript: 'Open whenever you’re ready to step into the Birthday Reveal!',
    attachment: {
      id: 'att_birthday_glade',
      title: 'Festival Clearing — Tonight!',
      kind: 'Photo',
      caption: 'Lanterns lit across the canopy for your surprise birthday celebration.',
      imageAsset: 'pondfolkBirthdayGlade',
      pinLabel: 'Final Invitation: Birthday Clearing',
    },
  },
];
