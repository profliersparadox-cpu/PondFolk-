import { ImageAssetKey } from '../../../data/imageAssets';
import { PondAppId } from '../types';

export type GazetteSectionId =
  | 'front'
  | 'headlines'
  | 'gossip'
  | 'sports'
  | 'community'
  | 'people'
  | 'archives';

export interface GazetteArticle {
  id: string;
  issueNumber: number;
  section: Exclude<GazetteSectionId, 'front'>;
  kicker: string;
  headline: string;
  subhead: string;
  byline: string;
  dateStamp: string;
  photoAsset?: ImageAssetKey;
  photoCaption?: string;
  body: string[];
  correctionNote?: string;
  editorMargin?: string;
  pinLabel: string;
  linkedApp?: PondAppId;
  linkedAppLabel?: string;
  isFeatured?: boolean;
  isInterview?: boolean;
  isSecretArchive?: boolean;
}

export interface GazetteIssue {
  issueNumber: number;
  volLabel: string;
  title: string;
  subtitle: string;
  minBeat: number;
  bannerStamp?: string;
}

export const GAZETTE_ISSUES: GazetteIssue[] = [
  { issueNumber: 1, volLabel: 'Vol. IV · No. 01', title: 'A New Arrival & Sunny Wickets', subtitle: 'Morning tea resumes across PondFolk Square', minBeat: 1 },
  { issueNumber: 2, volLabel: 'Vol. IV · No. 02', title: 'The Forgotten Celebration', subtitle: 'Old pond folio discovered in the Hollow Tree', minBeat: 1 },
  { issueNumber: 3, volLabel: 'Vol. IV · No. 03', title: 'Debate Over Bringing It Back', subtitle: 'Quiet doubts & determined lantern-makers', minBeat: 1 },
  { issueNumber: 4, volLabel: 'Vol. IV · No. 04', title: 'Suspicious Whistling Across Town', subtitle: 'Atharbo’s gossip column overflows', minBeat: 12 },
  { issueNumber: 5, volLabel: 'Vol. IV · No. 05', title: 'Missing Pages & Sealed Letters', subtitle: 'Where are the north-east lanterns going?', minBeat: 20 },
  { issueNumber: 6, volLabel: 'EXTRA · No. 06', title: 'SPECIAL BIRTHDAY EDITION', subtitle: 'The grandest surprise in PondFolk history!', minBeat: 34, bannerStamp: 'KEEPSAKE ISSUE' },
];

export const GAZETTE_ARTICLES: GazetteArticle[] = [
  // Issue 1 — Early Village Life
  {
    id: 'gz_01_lead',
    issueNumber: 1,
    section: 'headlines',
    kicker: 'Village Headline',
    headline: 'Newcomer Arrives From Biscuit Cotton With Remarkable Suitcase',
    subhead: 'Estate Office offers three charming cottages; Yoda leads impromptu kettle welcome.',
    byline: 'By Shibibble, Chief Correspondent',
    dateStamp: 'Day 01 · Morning Press',
    photoAsset: 'bgVillageDay',
    photoCaption: 'Sunlight warming the arched cedar bridge as PondFolk greeted its newest neighbor.',
    body: [
      'A gentle stir rippled across the cobblestones this morning when a brand-new frog stepped down the reed road carrying one leather suitcase almost larger than the bakery oven.',
      'Resident explorer Yoda was first to offer a handshake and an enthusiastic tour encompassing the Square noticeboard, the arched bridge, and two separate scone tables. “Every frog deserves a warm kettle on their first afternoon,” Yoda told this paper.',
      'Readers who happen to spot folded cream paper boats near the lampposts are politely asked to bring them to Postbox rather than feeding them to the carp.',
    ],
    editorMargin: 'Editor’s Note: Counted three mysterious boats drifting near the lower pier already.',
    pinLabel: 'Gazette: Arrival & First Paper Boats',
    linkedApp: 'pondmap',
    linkedAppLabel: 'Inspect Village Square on PondMap',
    isFeatured: true,
  },
  {
    id: 'gz_01_gossip',
    issueNumber: 1,
    section: 'gossip',
    kicker: 'The Gossip Column',
    headline: 'Who Spilled Eighty-Three Brass Buttons Outside the Postbox?',
    subhead: 'This reporter alleges it was a “sudden gust of wind.” Witnesses doubt it.',
    byline: 'By Atharbo (Totally Unbiased)',
    dateStamp: 'Society Page',
    photoAsset: 'moodLilyMarket',
    photoCaption: 'The Trading Post lane shortly before Tuesday’s great button cascade.',
    body: [
      'Reliable sources (mostly myself and one startled robin) confirm that eighty-three gleaming brass buttons rolled cleanly down Bridge Road during the noon chime.',
      'While rumors swirl about a runaway teacup tray, I wish to assure readers that every button has been safely recovered—except the one currently keeping Bramble’s flour barrel balanced.',
      'Separately: somebody left a suspiciously neat puddle of teal ink beside the Hollow Tree door. No suspects yet, though Jasbean refused to empty his pockets.',
    ],
    correctionNote: 'CORRECTION: Count revised to 85 buttons. Two were discovered inside Ishnoodle’s cricket boot.',
    pinLabel: 'Gossip: Teal Ink Outside Archive',
    linkedApp: 'detective',
    linkedAppLabel: 'Cross-Reference in Detective Files',
  },
  {
    id: 'gz_01_sports',
    issueNumber: 1,
    section: 'sports',
    kicker: 'Sports Desk',
    headline: 'Wildflower Commons Opens Six-Ball Challenge to Newcomers',
    subhead: 'Captain Ishnoodle vows fair spins, trim buttercups, and brisk peppermint tea.',
    byline: 'By Ishnoodle, Sporting Editor',
    dateStamp: 'Cricket Notes',
    photoAsset: 'sceneCommonsCricket',
    photoCaption: 'Fresh white chalk lines gleaming across the clover outfield.',
    body: [
      'With spring breezes dry and dandelions behaving politely, Wildflower Commons is officially open for six-ball afternoon overs!',
      'Defending Acorn Cup captain Ishnoodle challenged our newest resident to clear the yellow buttercup hedge. “Play bold, swing clean, and never fear a lofty ball,” the captain grinned while oiling his seasoned willow bat.',
      'Fixture Reminder: Friendly evening lantern cricket rumored once the festival bunting goes up.',
    ],
    pinLabel: 'Sports: Wildflower Commons Fixture',
    linkedApp: 'events',
    linkedAppLabel: 'Play Cricket in Village Events',
  },
  {
    id: 'gz_01_community',
    issueNumber: 1,
    section: 'community',
    kicker: 'Community Corner',
    headline: 'Festival Committee Chair Ballot Opens Across PondFolk',
    subhead: 'All six beloved villagers nominated; zero mudslinging (plenty of scones).',
    byline: 'Village Hall Clerk',
    dateStamp: 'Public Notice',
    body: [
      'Ballots are officially open inside Village Events for this season’s honorary Festival Committee Chair.',
      'Candidates include Yoda (campaigning on hidden shortcuts), Shibibble (dry book boxes & sturdy willow arches), Ishnoodle (extra pitches), Atharbo (double bunting), Jasbean (self-righting boats), and Ashitella (free peach tea & daisy crowns for every Tuesday).',
      'Estate Reminder: Newcomers may still inspect Willowbank Cottage, Mossgate Study, and Starlight Hearth.',
    ],
    pinLabel: 'Notice: Village Chair Election',
    linkedApp: 'events',
    linkedAppLabel: 'Cast Ballot in Village Events',
  },
  {
    id: 'gz_01_people',
    issueNumber: 1,
    section: 'people',
    kicker: 'People of PondFolk',
    headline: 'Five Minutes With Yoda: “The Best Paths Aren’t on Maps Yet”',
    subhead: 'Our resident explorer chats tea blends, mossy roots, and paper-boat folding.',
    byline: 'Interview by The Gazette',
    dateStamp: 'Portrait Desk',
    photoAsset: 'bgYodaCottage',
    photoCaption: 'Inside Yoda’s sunlit lower-lane cottage overlooking the pond.',
    body: [
      'Q: Favorite corner of PondFolk?\nA: “Anywhere the kettle is humming—though the sunset terrace above the willows comes close.”',
      'Q: Any advice for our newest neighbor?\nA: “Don’t rush the map. Click the loose plank on the bridge, read old letters twice, and save room for blackberry scones.”',
      'Q: Are you hiding a secret inside that stack of folded cream paper?\nA: *(smiles warmly and changes the subject to clouds)*',
    ],
    editorMargin: 'Margin note: Notice Yoda sidestepped the final question completely.',
    pinLabel: 'Interview: Yoda Dodges Boat Question',
    linkedApp: 'residents',
    linkedAppLabel: 'Open Yoda’s File in Residents',
    isInterview: true,
  },

  // Issue 2 — Forgotten Celebration
  {
    id: 'gz_02_lead',
    issueNumber: 2,
    section: 'headlines',
    kicker: 'Special Discovery',
    headline: 'Forgotten Pond Celebration Rediscovered in Old Chronicle',
    subhead: 'Water-stained folio reveals PondFolk’s grandest annual lantern gathering.',
    byline: 'By Shibibble & Jasbean',
    dateStamp: 'Day 04 · Late Edition',
    photoAsset: 'pondfolkPaperBoatPond',
    photoCaption: 'An illustrated archival page showing glowing boats gliding past the cottages.',
    body: [
      'Sorting dusty winter ballads inside the Hollow Tree, archivist Shibibble uncovered a brittle illustrated page describing PondFolk’s lost centerpiece: an annual celebration by the Forgotten Pond shore.',
      'Glowing paper boats, willow arches, evening cricket, and honey scones once brought every single frog under the stars. Sadly, three pages of Volume IV explaining how the festival faded are neatly missing.',
      'Anyone spotting torn cream scraps near the Greenhouse or unusual brass latches near the reeds is urged to report them directly to Detective Files.',
    ],
    correctionNote: 'EDITOR’S CHECK: The missing pages were NOT torn out—someone lifted them along the stitched thread carefully.',
    pinLabel: 'Report: Missing Chronicle Pages',
    linkedApp: 'library',
    linkedAppLabel: "Read Volume IV in Library",
    isFeatured: true,
  },
  {
    id: 'gz_02_people',
    issueNumber: 2,
    section: 'people',
    kicker: 'People of PondFolk',
    headline: 'Inside Jasbean’s Workshop: Blueprints, Nib Slants & Star-Lanterns',
    subhead: 'Our quietest inventor admits three separate paper boats share one pen.',
    byline: 'Interview by The Gazette',
    dateStamp: 'Lookout Studio',
    photoAsset: 'pondfolkSunsetLookout',
    photoCaption: 'Jasbean’s breezy terrace desk where evening inventions are calibrated.',
    body: [
      'Q: What are you measuring with that pocket glass?\nA: “Nib pressure. Whoever folded those boats used blue-green pond ink and paused gently at the commas.”',
      'Q: What’s the brass cylinder under that cloth?\nA: “Strictly a meteorological star-lantern. Nothing festive whatsoever. Please stop squinting at it.”',
    ],
    pinLabel: 'Interview: Jasbean Ink Match (98%)',
    linkedApp: 'workshop',
    linkedAppLabel: "Visit Jasbean's Workshop",
    isInterview: true,
  },

  // Issue 3 — Debate Over Bringing It Back
  {
    id: 'gz_03_lead',
    issueNumber: 3,
    section: 'headlines',
    kicker: 'Town Debate',
    headline: 'PondFolk Divided: Should We Relight the Forgotten Pond?',
    subhead: 'Enthusiasts rally with bunting while quiet voices worry old memories may sting.',
    byline: 'By The Editorial Board',
    dateStamp: 'Day 07 · Morning Edition',
    photoAsset: 'boatSquareGathering',
    photoCaption: 'Lively teacup debate breaking out beside the Square noticeboard.',
    body: [
      'News of the old pond celebration sparked the warmest—and liveliest—tea-table debate in years. Ishnoodle immediately offered two sets of wickets, while Atharbo ordered double marigold bunting before anyone had even voted.',
      'Shibibble smiled gently over the Square teacups. “No storm ended that festival,” they reminded everyone. “Neighbors simply grew busy and stopped coming together. If we relight the willow arch, every chair stays open.” Ashitella promptly rallied the whole table with fresh honey-peach tea and a daisy grin: “Then let’s make tonight feel like home for Riyan and every single frog!”',
      'By dusk, every resident agreed on one promise: the willow lanterns would be lit gently, together.',
    ],
    pinLabel: 'Editorial: Relighting the Willow Arch',
    linkedApp: 'residents',
    linkedAppLabel: 'Visit Ashitella’s Profile',
    isFeatured: true,
  },

  // Issue 4 — Suspicious Behavior & Gossip
  {
    id: 'gz_04_lead',
    issueNumber: 4,
    section: 'headlines',
    kicker: 'Investigation Desk',
    headline: 'Editorial Alert: Entire Village Caught Whistling Suspiciously',
    subhead: 'Flour footprints, vanishing athletes & mystery frosting questions sweep PondFolk.',
    byline: 'By An Increasingly Puzzled Editor',
    dateStamp: 'Phase 6 · Afternoon Extra',
    photoAsset: 'frogDetectiveOffice',
    photoCaption: 'Cross-referenced clues mounting inside the village detective office.',
    body: [
      'This newspaper prides itself on calm reporting, yet even our printing press raised an eyebrow today. Ishnoodle disappeared mid-over carrying chalk bags; Shibibble hastily sat upon a gold-wax envelope; and Atharbo juggled suspiciously round parcels past Bramble’s bakery.',
      'Most startling of all, Yoda attempted to steer our correspondent away from the north-east clearing by shouting: “Goodness, look at that cloud shaped like a teapot!” There were no clouds in the sky.',
      'Readers with clues are encouraged to pin everything immediately to Detective Files.',
    ],
    correctionNote: 'CORRECTION: One very tiny cirrus cloud was sighted near sunset, roughly shaped like a scone.',
    pinLabel: 'Headline: Suspicious North-East Activity',
    linkedApp: 'detective',
    linkedAppLabel: 'Open Detective Files Board',
    isFeatured: true,
  },
  {
    id: 'gz_04_gossip',
    issueNumber: 4,
    section: 'gossip',
    kicker: 'The Gossip Column',
    headline: 'Three Tiers of Blackberries Ordered “Strictly for Jam Practice”',
    subhead: 'Bramble refuses comment while wiping icing sugar off his baker’s cap.',
    byline: 'By Atharbo (Definitely Not Involved)',
    dateStamp: 'Hot Off the Oven',
    body: [
      'Our baker claims Tuesday’s mountain of blackberries, wild cream, and butter-vanilla is “ordinary household jam testing.” Strangely, the aroma drifting from the brick oven smells precisely like a celebratory cake.',
      'Also spotted: Jasbean asking innocent bystanders what lantern hue feels “most meteorologically comforting.”',
    ],
    pinLabel: 'Gossip: Secret Three-Tier Cake',
    linkedApp: 'postbox',
    linkedAppLabel: 'Check Secret Mail in Postbox',
  },

  // Issue 5 — Missing Info & Uncertainty
  {
    id: 'gz_05_lead',
    issueNumber: 5,
    section: 'headlines',
    kicker: 'Late Night Wire',
    headline: 'Blank Notice Found Pinned Beside the North-East Lantern Arch',
    subhead: 'Single line printed in gold ink: “Come at Starlight — Bring Your Favorite Coat.”',
    byline: 'By Night Watch Desk',
    dateStamp: 'Phase 6 · Dusk Edition',
    photoAsset: 'sceneHiddenGrove',
    photoCaption: 'Soft amber light flickering steadily beyond the whispering ferns.',
    body: [
      'No signature, no committee stamp—only a warm cream card tucked beneath freshly strung ribbons near the Forgotten Pond terrace.',
      'All six of PondFolk’s core residents declined comment while smiling furiously into their teacups. Observers suspect the mystery surrounding the Forgotten Pond is about to reveal something far more heartfelt than anyone guessed.',
    ],
    pinLabel: 'Wire: Starlight Clearing Card',
    linkedApp: 'detective',
    linkedAppLabel: 'Unlock Hidden Room in Detective Files',
    isFeatured: true,
  },

  // Issue 6 — Special Birthday Edition
  {
    id: 'gz_06_lead',
    issueNumber: 6,
    section: 'headlines',
    kicker: 'SPECIAL KEEPSAKE ISSUE',
    headline: 'Happy Birthday! Six Friends Light Up the Forgotten Pond!',
    subhead: 'Every clue, boat, cake tier & willow lantern was gathered just for you.',
    byline: 'By Every Single Frog in PondFolk',
    dateStamp: 'Starlight Keepsake Edition',
    photoAsset: 'pondfolkBirthdayGlade',
    photoCaption: 'The decorated clearing shining warmly beneath golden lanterns and bunting.',
    body: [
      'Extra! Extra! Read all about it: PondFolk’s grandest secret is finally out! From the morning Riyan arrived with an oversized suitcase, Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean, and Ashitella secretly wove every puzzle, paper boat, daisy garland, and revived festival tradition into an unforgettable birthday night.',
      'Tonight, Shibibble lights PondFolk’s original founding candle beneath the willow arch while Ashitella crowns Riyan with daisies—celebrating the home built with six lifelong friends.',
    ],
    pinLabel: 'Keepsake: Special Birthday Edition',
    linkedApp: 'album',
    linkedAppLabel: 'View Final Memory Album',
    isFeatured: true,
  },

  // Vintage Archives (Older Historical Editions)
  {
    id: 'gz_arch_01',
    issueNumber: 1,
    section: 'archives',
    kicker: 'Archive Clipping · 12 Years Ago',
    headline: 'Quiet Craftsman Bends First Willow Lantern Arch by Hand',
    subhead: 'Neighbors praise cedar bridge joinery stamped neatly with an “S.”',
    byline: 'From the Dusty Oak Press',
    dateStamp: 'Autumn · Vol. I',
    photoAsset: 'starlightHearth',
    photoCaption: 'Early archival print showing the original candlelit willow step.',
    body: [
      'For three consecutive autumns, one quiet resident bent supple willow boughs above the pond terrace until the entire village had a glowing arch to walk beneath.',
      'Refusing speeches or brass plaques, the builder left only a single carved initial beneath the third bridge plank—and one small lantern lit for travelers arriving after dusk.',
    ],
    editorMargin: 'Historical Cross-Reference: Matches Shibibble’s Cedar Bridge Peg!',
    pinLabel: 'Archive: Shibibble’s First Willow Arch',
    linkedApp: 'residents',
    linkedAppLabel: 'Open Shibibble’s Archive File',
    isSecretArchive: true,
  },
  {
    id: 'gz_arch_02',
    issueNumber: 2,
    section: 'archives',
    kicker: 'Archive Clipping · 6 Years Ago',
    headline: 'Final Forgotten Pond Gathering Closes Beneath Falling Leaves',
    subhead: 'Attendance dips as busy autumn schedules keep frogs indoors.',
    byline: 'From the Dusty Oak Press',
    dateStamp: 'Late Autumn · Vol. II',
    photoAsset: 'sceneHollowTree',
    photoCaption: 'Folded programmes tied neatly in twine and shelved inside the Hollow Tree.',
    body: [
      'Only a handful of lanterns drifted past the wooden pier tonight. No quarrel marred the music; rather, life simply hurried on until chairs around the pond stood empty.',
      'Before locking the chest, Shibibble slipped a final hopeful line into the margin: “All it takes to begin again is one newcomer willing to leave a kettle on.”',
    ],
    pinLabel: 'Archive: Why the Festival Paused',
    linkedApp: 'library',
    linkedAppLabel: 'Explore Chronicle in Library',
    isSecretArchive: true,
  },
];
