import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useGameState } from '../../context/GameStateContext';
import { NpcId } from '../../data/storyData';
import { PondAppId } from './types';
import { usePondStory } from './PondStoryContext';
import { usePondEvidence } from './PondEvidenceContext';

export type StationeryId = 'cream' | 'sage' | 'honey' | 'rose' | 'willow';

export interface StationeryTheme {
  id: StationeryId;
  label: string;
  paperBg: string;
  border: string;
  ink: string;
  seal: string;
}

export const STATIONERY_THEMES: StationeryTheme[] = [
  { id: 'cream', label: 'Cream Linen', paperBg: '#FFFBF0', border: '#8C704D', ink: '#2C2119', seal: '#9A4834' },
  { id: 'sage', label: 'Sage Meadow', paperBg: '#F1F6EC', border: '#4C734B', ink: '#223322', seal: '#3F6B43' },
  { id: 'honey', label: 'Honey Sun', paperBg: '#FFF6DE', border: '#B4822B', ink: '#3B280D', seal: '#C48322' },
  { id: 'rose', label: 'Dusty Rose', paperBg: '#FFF4F7', border: '#B85D78', ink: '#3E1F2D', seal: '#C46480' },
  { id: 'willow', label: 'Willow Mist', paperBg: '#EFF5F4', border: '#386C6A', ink: '#1D3332', seal: '#2D6B6A' },
];

export interface PenPalOption {
  id: NpcId;
  name: string;
  role: string;
  stampCode: string;
  color: string;
  defaultStationery: StationeryId;
  greetingHint: string;
}

export const PEN_PALS: PenPalOption[] = [
  { id: 'npc_yoda', name: 'Yoda', role: 'Explorer & Guide', stampCode: 'YODA', color: '#3F6B43', defaultStationery: 'sage', greetingHint: 'Ask about hidden paths or thank him for the welcome trail.' },
  { id: 'npc_shibibble', name: 'Shibibble', role: 'Storyteller & Builder', stampCode: 'SHIB', color: '#6F4932', defaultStationery: 'cream', greetingHint: 'Ask about the old books, willow arch, or bridge pegs.' },
  { id: 'npc_ishnoodle', name: 'Ishnoodle', role: 'Cricket Captain', stampCode: 'ISHN', color: '#B07228', defaultStationery: 'honey', greetingHint: 'Ask about the cricket trophy or the next meadow match.' },
  { id: 'npc_atharbo', name: 'Atharbo', role: 'Curios & Gossip', stampCode: 'ATHA', color: '#9A3D2F', defaultStationery: 'cream', greetingHint: 'Ask about mysterious parcels or village tea-table rumors.' },
  { id: 'npc_jasbean', name: 'Jasbean', role: 'Inventor & Analyst', stampCode: 'JASB', color: '#285F68', defaultStationery: 'willow', greetingHint: 'Share a clue, cipher note, or ask about the glowing bench.' },
  { id: 'npc_shububble', name: 'Ashitella', role: 'Sunshine Friend & Tea Host', stampCode: 'DAIS', color: '#B85D78', defaultStationery: 'rose', greetingHint: 'Ask for cozy advice, swap giggles, or talk honey-peach tea.' },
  { id: 'npc_pipkin', name: 'Pipkin', role: 'Snail-Mail Postman', stampCode: 'POST', color: '#2D6B6A', defaultStationery: 'willow', greetingHint: 'Thank Pipkin for keeping every envelope crisp and dry!' },
];

export const CORE_SIX_IDS: NpcId[] = [
  'npc_yoda',
  'npc_shibibble',
  'npc_ishnoodle',
  'npc_atharbo',
  'npc_jasbean',
  'npc_shububble',
];

export interface SentLetter {
  id: string;
  toId: NpcId;
  toName: string;
  subject: string;
  body: string;
  stationery: StationeryId;
  stampCode: string;
  attachmentId?: string;
  attachmentLabel?: string;
  sentAtLabel: string;
  replyTitle: string;
  replyText: string;
  replyRead: boolean;
}

export type AchievementCategory = 'people' | 'letters' | 'objects' | 'story';

export interface AchievementDef {
  id: string;
  title: string;
  category: AchievementCategory;
  hint: string;
  learned: string;
  accent: string;
  targetApp: PondAppId;
  targetAppLabel: string;
  subjectNpcId?: NpcId;
  filename: string;
}

export const ACHIEVEMENTS_CATALOG: AchievementDef[] = [
  // People
  {
    id: 'ach_yoda_guide',
    title: 'Lantern Companion',
    category: 'people',
    hint: 'Spend time reading Yoda’s trail notes or writing him back.',
    learned: 'Yoda tucked every paper boat along the mossy lanes so Riyan would never walk into PondFolk feeling alone.',
    accent: '#3F6B43',
    targetApp: 'residents',
    targetAppLabel: 'Visit Residents',
    subjectNpcId: 'npc_yoda',
    filename: 'yoda_companion.award',
  },
  {
    id: 'ach_shibibble_builder',
    title: 'Keeper of the Arch',
    category: 'people',
    hint: 'Read closely inside the Library or connect clues about the wooden bridge.',
    learned: 'Shibibble not only keeps PondFolk’s oldest chronicles—they personally bent the willow lantern arch and carved the cedar bridge pegs signed “S”.',
    accent: '#6F4932',
    targetApp: 'library',
    targetAppLabel: 'Open Library',
    subjectNpcId: 'npc_shibibble',
    filename: 'shibibble_arch.award',
  },
  {
    id: 'ach_ishnoodle_pitch',
    title: 'Beyond the Boundary',
    category: 'people',
    hint: 'Stop by Ishnoodle’s dossier or send a note about the meadow pitch.',
    learned: 'Ishnoodle secretly saved the chipped festival trophy and keeps fresh chalk ready so every neighbor always has a turn at bat.',
    accent: '#B07228',
    targetApp: 'events',
    targetAppLabel: 'Open Events',
    subjectNpcId: 'npc_ishnoodle',
    filename: 'ishnoodle_pitch.award',
  },
  {
    id: 'ach_atharbo_chest',
    title: 'Brass & Bunting',
    category: 'people',
    hint: 'Keep an ear on Atharbo’s gossip, tea notes, or Postbox correspondence.',
    learned: 'Beneath the tall tales and wobbly ladders, Atharbo safeguarded a cedar chest of marigold festival bunting and secretly coordinated parcels.',
    accent: '#9A3D2F',
    targetApp: 'gazette',
    targetAppLabel: 'Read Gazette',
    subjectNpcId: 'npc_atharbo',
    filename: 'atharbo_bunting.award',
  },
  {
    id: 'ach_jasbean_clockwork',
    title: 'Maker of Starlight',
    category: 'people',
    hint: 'Inspect the blueprints in Jasbean’s Workshop or exchange a note with him.',
    learned: 'Jasbean’s humming workbench hides a delicate clockwork star-lantern built to paint gentle constellation ripples across the clearing.',
    accent: '#285F68',
    targetApp: 'workshop',
    targetAppLabel: 'Open Workshop',
    subjectNpcId: 'npc_jasbean',
    filename: 'jasbean_starlight.award',
  },
  {
    id: 'ach_ashitella_bestie',
    title: 'Kindred Spirits',
    category: 'people',
    hint: 'Drop by Ashitella’s flower porch profile or swap a cozy note over tea.',
    learned: 'Ashitella treats Riyan like a lifelong best friend—pouring iced honey-peach tea, offering heartfelt advice, and braiding daisies for the willow arch.',
    accent: '#B85D78',
    targetApp: 'residents',
    targetAppLabel: 'Visit Ashitella',
    subjectNpcId: 'npc_shububble',
    filename: 'ashitella_tea.award',
  },

  // Correspondence
  {
    id: 'ach_first_reply',
    title: 'Sealed With Wax',
    category: 'letters',
    hint: 'Compose and send your very first letter through Postbox.',
    learned: 'Pipkin proudly stamped your first outward envelope and tucked it safely inside the village mailbag.',
    accent: '#2D6B6A',
    targetApp: 'postbox',
    targetAppLabel: 'Open Postbox',
    filename: 'sealed_with_wax.award',
  },
  {
    id: 'ach_pen_pal',
    title: 'PondFolk Pen Pal',
    category: 'letters',
    hint: 'Write letters to three different friends around the village.',
    learned: 'Word spreads sweetly along the cobbled lane: Riyan writes the kindest letters by pondlight.',
    accent: '#4C734B',
    targetApp: 'postbox',
    targetAppLabel: 'Write a Letter',
    filename: 'pondfolk_penpal.award',
  },
  {
    id: 'ach_circle_letters',
    title: 'Every Chair Open',
    category: 'letters',
    hint: 'Exchange letters with all six core residents of PondFolk.',
    learned: 'Every cottage window around the pond now has a freshly replied letter from Riyan tucked beside its teapot.',
    accent: '#B85D78',
    targetApp: 'postbox',
    targetAppLabel: 'Open Sent Mail',
    filename: 'every_chair_open.award',
  },
  {
    id: 'ach_gift_attachment',
    title: 'Thoughtful Parcel',
    category: 'letters',
    hint: 'Attach a keepsake or object to an outgoing letter in Postbox.',
    learned: 'Sharing a small treasure inside an envelope turns an ordinary afternoon note into a village heirloom.',
    accent: '#9C7324',
    targetApp: 'postbox',
    targetAppLabel: 'Open Postbox',
    filename: 'thoughtful_parcel.award',
  },

  // Objects & Files
  {
    id: 'ach_first_object',
    title: 'Pocket Treasure',
    category: 'objects',
    hint: 'Open any photo, note, or collected object inside My Keepsakes.',
    learned: 'Every memory, scrap of paper, and curiosity collected in PondFolk lives neatly as an openable file on your desk.',
    accent: '#9B7531',
    targetApp: 'folder_keepsakes',
    targetAppLabel: 'Open Keepsakes',
    filename: 'pocket_treasure.award',
  },
  {
    id: 'ach_priority_curator',
    title: 'Desk Curator',
    category: 'objects',
    hint: 'Star three files as Priority inside My Keepsakes.',
    learned: 'Riyan keeps PondFolk’s most meaningful clues, letters, and photos neatly pinned right at the top of the folder.',
    accent: '#C58A28',
    targetApp: 'folder_keepsakes',
    targetAppLabel: 'Open Keepsakes',
    filename: 'desk_curator.award',
  },
  {
    id: 'ach_collector_5',
    title: 'Satchel of Wonders',
    category: 'objects',
    hint: 'Gather five keepsakes, stamps, photos, or village items.',
    learned: 'Between pressed blossoms, brass tokens, and postal stamps, your cottage desk feels thoroughly lived-in.',
    accent: '#5A7B48',
    targetApp: 'folder_keepsakes',
    targetAppLabel: 'Inspect Objects',
    filename: 'satchel_wonders.award',
  },
  {
    id: 'ach_archive_sleuth',
    title: 'Library Whisperer',
    category: 'objects',
    hint: 'Pin a clue or photograph from the village archives onto your Board.',
    learned: 'Old photographs remember what hurried villagers forget—pinning clues brings hidden stories right back to light.',
    accent: '#6F4932',
    targetApp: 'bulletin',
    targetAppLabel: 'Open Board',
    filename: 'library_whisperer.award',
  },

  // Storyline & Discovery
  {
    id: 'ach_gazette_reader',
    title: 'Morning Broadsheet',
    category: 'story',
    hint: 'Read an edition of The Pond Gazette.',
    learned: 'Between tea-table debates and Atharbo’s delightfully tangled scoops, the Gazette keeps the whole village smiling.',
    accent: '#4A3A2C',
    targetApp: 'gazette',
    targetAppLabel: 'Open Gazette',
    filename: 'morning_broadsheet.award',
  },
  {
    id: 'ach_first_theory',
    title: 'Crimson String',
    category: 'story',
    hint: 'Link a matching pair of clues on The Bulletin Board.',
    learned: 'Tying two quiet clues together revealed a truth hiding in plain sight beside the pond.',
    accent: '#8B2E22',
    targetApp: 'bulletin',
    targetAppLabel: 'Open Board',
    filename: 'crimson_string.award',
  },
  {
    id: 'ach_late_drafts',
    title: 'Caught Whistling',
    category: 'story',
    hint: 'Peek inside the Late Drafts folder once whispers begin around dusk.',
    learned: 'No wonder everyone started humming suspiciously—six friends were scrambling behind the ferns to pull off a huge surprise!',
    accent: '#8B3E30',
    targetApp: 'folder_act6_secrets',
    targetAppLabel: 'Open Late Drafts',
    filename: 'caught_whistling.award',
  },
  {
    id: 'ach_birthday_heart',
    title: 'Heart of the Pond',
    category: 'story',
    hint: 'Follow the lanterns all the way to the glowing pond clearing.',
    learned: 'A little village, six familiar faces, and a whole lot of love—every willow lantern was lit just for Riyan.',
    accent: '#C48322',
    targetApp: 'album',
    targetAppLabel: 'Open Album',
    filename: 'heart_of_the_pond.award',
  },
];

const MAIL_ACH_STORAGE_KEY = 'pondos_mail_ach_v1';

interface SavedMailAchState {
  sentLetters: SentLetter[];
  unlockedAchievementIds: string[];
  viewedDossierIds: string[];
  openedFileIds: string[];
  priorityFileCount: number;
  viewedGazette: boolean;
  openedDrafts: boolean;
  seenAwardIds: string[];
}

const DEFAULT_STATE: SavedMailAchState = {
  sentLetters: [],
  unlockedAchievementIds: [],
  viewedDossierIds: [],
  openedFileIds: [],
  priorityFileCount: 0,
  viewedGazette: false,
  openedDrafts: false,
  seenAwardIds: [],
};

function generateCharacterReply(
  toId: NpcId,
  subject: string,
  body: string,
  attachmentLabel?: string
): { title: string; text: string } {
  const combined = `${subject} ${body}`.toLowerCase();
  const hasAttach = attachmentLabel
    ? ` Oh—and thank you so much for enclosing the ${attachmentLabel}! I’ll keep it somewhere very special.`
    : '';

  if (toId === 'npc_yoda') {
    if (combined.includes('boat') || combined.includes('trail') || combined.includes('map') || combined.includes('path')) {
      return {
        title: 'Re: Paths around the pond',
        text: `Riyan, you noticed the willow curve! I tucked those trail notes where only careful walkers spot them. Meet me down by the glowing shore whenever you’re ready—the map is always prettier with company.${hasAttach}`,
      };
    }
    if (combined.includes('secret') || combined.includes('birthday') || combined.includes('surprise')) {
      return {
        title: 'Re: Totally ordinary clouds!',
        text: `Ahem! I have no idea what you could possibly mean, Riyan. Look—what a remarkably frog-shaped cloud drifting away from the north-east clearing! (Wait till tonight… you’re going to beam ear to ear.)${hasAttach}`,
      };
    }
    return {
      title: 'Re: A warm note from down the lane',
      text: `Reading your letter brightened my whole afternoon, Riyan! From the moment your key turned in the oak door, PondFolk felt twice as cozy. Keep exploring—the pond has saved its best memories for you.${hasAttach}`,
    };
  }

  if (toId === 'npc_shibibble') {
    if (combined.includes('arch') || combined.includes('bridge') || combined.includes('peg') || combined.includes('build') || combined.includes('wood')) {
      return {
        title: 'Re: Beneath the third plank',
        text: `You found the carved “S” didn’t you, Riyan? I never meant to boast about bending those willow branches or mending the winter planks—I just wanted every frog crossing home to feel looked after. Your note made my old heart glow warmer than any lantern.${hasAttach}`,
      };
    }
    if (combined.includes('book') || combined.includes('poem') || combined.includes('photo') || combined.includes('library')) {
      return {
        title: 'Re: Shelves & quiet stories',
        text: `I always keep a bookmark waiting for you beside the chamomile tin, Riyan. Old photographs lose their dates, never their warmth. I’ve tucked a fresh cream ribbon inside a blank page at the back of the shelf just for you.${hasAttach}`,
      };
    }
    return {
      title: 'Re: Ink & warm wishes',
      text: `What a thoughtful letter to slip between my ledgers, Riyan! Between folding lantern verses and oiling the cedar bridge pegs, hearing from a kind neighbor is the very best chapter of my day.${hasAttach}`,
    };
  }

  if (toId === 'npc_ishnoodle') {
    if (combined.includes('cricket') || combined.includes('match') || combined.includes('trophy') || combined.includes('bat')) {
      return {
        title: 'Re: Wickets at golden hour!',
        text: `HA! That’s the spirit, Riyan! I’ve polished the chipped festival trophy and chalked fresh lines across the clover. Whenever you want a spirited six-ball over, the willow bat with the lucky green grip has your name on it!${hasAttach}`,
      };
    }
    return {
      title: 'Re: Cheering from the meadow!',
      text: `Brilliant hearing from you, Riyan! Just dashed in off the outfield to grab this pen—truth be told, the meadow pitch hasn’t felt this lively in ages. Save some energy for the lantern evening!${hasAttach}`,
    };
  }

  if (toId === 'npc_atharbo') {
    if (combined.includes('parcel') || combined.includes('flour') || combined.includes('ribbon') || combined.includes('gossip') || combined.includes('bunting')) {
      return {
        title: 'Re: Purely decorative coincidences!',
        text: `Flour on my sleeves? Marigold bunting tucked under a cedar chest? Riyan, I am a frog of impeccable mystery—certainly NOT coordinating anything behind the ferns! (Though between us, my ladder only wobbled twice today.)${hasAttach}`,
      };
    }
    return {
      title: 'Re: Straight from the Trading Post',
      text: `Delightful correspondence, Riyan! I’m pinning your letter right behind the shiny brass buttons—far above the biscuit crumbs. Keep an eye on The Pond Gazette; I have a hunch our best headline hasn’t even printed yet!${hasAttach}`,
    };
  }

  if (toId === 'npc_jasbean') {
    if (combined.includes('lantern') || combined.includes('cipher') || combined.includes('rune') || combined.includes('workshop') || combined.includes('clock') || combined.includes('clue')) {
      return {
        title: 'Re: Field notes & brass gears',
        text: `Sharp observations as always, Riyan! The humming workbench is strictly *hush-hush* calibration—little revolving panes designed to project pond ripples overhead. Tie your clues on the Bulletin Board and everything snaps cleanly into place!${hasAttach}`,
      };
    }
    return {
      title: 'Re: Ink & curiosity',
      text: `Magnificent letter, Riyan! I measured your penmanship with my brass calipers and confirmed it is 100% genuine warm friendship. My porch light stays flickering late whenever you want to compare notes!${hasAttach}`,
    };
  }

  if (toId === 'npc_shububble') {
    if (combined.includes('advice') || combined.includes('help') || combined.includes('worry') || combined.includes('feel')) {
      return {
        title: 'Re: Cozy advice over peach tea!!',
        text: `Oh sweet Riyan, take one deep breath and let your shoulders drop! You never have to rush a single thing—good friendships, bright ideas, and warm evenings unfold right at their own cozy pace. Come sit on my flower porch anytime you need a cheerleader and extra honey in your cup!${hasAttach}`,
      };
    }
    if (combined.includes('tea') || combined.includes('flower') || combined.includes('daisy') || combined.includes('porch')) {
      return {
        title: 'Re: Saving your seat right now!!',
        text: `Riyan!! I literally gasped so loud I dropped three buttercups! Iced honey-peach tea is chilling, fairy ribbons are swaying, and I braided an extra-sunny daisy garland just for us. Besties forever, seriously!${hasAttach}`,
      };
    }
    return {
      title: 'Re: Eeeek, you wrote me!!',
      text: `Riyan, stop it, I’m grinning SO wide right now!! Getting mail from you honestly feels like getting a postcard from my oldest best friend in the whole world. Drop by my porch whenever you want giggles, wildflowers, or a pep talk!${hasAttach}`,
    };
  }

  return {
    title: 'Re: Snail-Mail Express Stamp!',
    text: `Delivered crisp, dry, and ahead of the drizzle, Riyan! Thanks for thinking of the post office—I’ve tucked your kind note beside the spare sealing wax so every route starts with a smile.${hasAttach}`,
  };
}

interface PondMailAchContextValue {
  sentLetters: SentLetter[];
  unlockedAchievementIds: string[];
  seenAwardIds: string[];
  unreadSentReplies: number;
  unseenAwardCount: number;
  sendLetter: (input: {
    toId: NpcId;
    subject: string;
    body: string;
    stationery: StationeryId;
    attachmentId?: string;
    attachmentLabel?: string;
  }) => SentLetter;
  markReplyRead: (letterId: string) => void;
  markAwardsSeen: () => void;
  recordDossierViewed: (npcId: NpcId) => void;
  recordFileOpened: (fileId: string) => void;
  recordPriorityCount: (count: number) => void;
  recordGazetteViewed: () => void;
  recordDraftsOpened: () => void;
  grantAchievement: (id: string) => void;
  isUnlocked: (id: string) => boolean;
}

const PondMailAchContext = createContext<PondMailAchContextValue | null>(null);

export const PondMailAchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    adjustFriendship,
    pushToast,
    discoveredSecrets,
    collectedExtras,
    inventoryItems,
    storyBeat,
    finaleActive,
    relationships,
    unlockCollectible,
  } = useGameState();
  const { currentAct } = usePondStory();
  const { evidence, solvedTheories } = usePondEvidence();

  const [state, setState] = useState<SavedMailAchState>(() => {
    try {
      const raw = window.localStorage.getItem(MAIL_ACH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          sentLetters: Array.isArray(parsed.sentLetters) ? parsed.sentLetters : [],
          unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
            ? parsed.unlockedAchievementIds
            : [],
          viewedDossierIds: Array.isArray(parsed.viewedDossierIds) ? parsed.viewedDossierIds : [],
          openedFileIds: Array.isArray(parsed.openedFileIds) ? parsed.openedFileIds : [],
          priorityFileCount: typeof parsed.priorityFileCount === 'number' ? parsed.priorityFileCount : 0,
          viewedGazette: Boolean(parsed.viewedGazette),
          openedDrafts: Boolean(parsed.openedDrafts),
          seenAwardIds: Array.isArray(parsed.seenAwardIds) ? parsed.seenAwardIds : [],
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_STATE;
  });

  const unlockedRef = useRef<string[]>(state.unlockedAchievementIds);
  useEffect(() => {
    unlockedRef.current = state.unlockedAchievementIds;
  }, [state.unlockedAchievementIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MAIL_ACH_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const grantAchievement = useCallback(
    (id: string) => {
      if (unlockedRef.current.includes(id)) return;
      const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
      if (!def) return;
      unlockedRef.current = [...unlockedRef.current, id];
      setState((prev) => {
        if (prev.unlockedAchievementIds.includes(id)) return prev;
        return {
          ...prev,
          unlockedAchievementIds: [...prev.unlockedAchievementIds, id],
        };
      });
      pushToast(`★ Achievement Unlocked: ${def.title}`, def.learned);
    },
    [pushToast]
  );

  const sendLetter: PondMailAchContextValue['sendLetter'] = (input) => {
    const pal = PEN_PALS.find((p) => p.id === input.toId) || PEN_PALS[0];
    const subject = input.subject.trim() || `Hello from Riyan!`;
    const body = input.body.trim();
    const reply = generateCharacterReply(input.toId, subject, body, input.attachmentLabel);
    const letter: SentLetter = {
      id: `sent_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      toId: input.toId,
      toName: pal.name,
      subject,
      body,
      stationery: input.stationery,
      stampCode: pal.stampCode,
      attachmentId: input.attachmentId,
      attachmentLabel: input.attachmentLabel,
      sentAtLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      replyTitle: reply.title,
      replyText: reply.text,
      replyRead: false,
    };

    setState((prev) => ({
      ...prev,
      sentLetters: [letter, ...prev.sentLetters],
    }));

    adjustFriendship(input.toId, 1, `Exchanged a heartfelt letter with ${pal.name}`);
    unlockCollectible('stamp_snail');
    pushToast(`Letter Sent to ${pal.name}!`, `Pipkin delivered your envelope — a warm reply just arrived back in Sent Mail.`);
    return letter;
  };

  const markReplyRead = useCallback((letterId: string) => {
    setState((prev) => ({
      ...prev,
      sentLetters: prev.sentLetters.map((l) => (l.id === letterId ? { ...l, replyRead: true } : l)),
    }));
  }, []);

  const markAwardsSeen = useCallback(() => {
    setState((prev) => ({
      ...prev,
      seenAwardIds: Array.from(new Set([...prev.seenAwardIds, ...prev.unlockedAchievementIds])),
    }));
  }, []);

  const recordDossierViewed = useCallback((npcId: NpcId) => {
    setState((prev) => {
      if (prev.viewedDossierIds.includes(npcId)) return prev;
      return { ...prev, viewedDossierIds: [...prev.viewedDossierIds, npcId] };
    });
  }, []);

  const recordFileOpened = useCallback((fileId: string) => {
    setState((prev) => {
      if (prev.openedFileIds.includes(fileId)) return prev;
      return { ...prev, openedFileIds: [...prev.openedFileIds, fileId] };
    });
  }, []);

  const recordPriorityCount = useCallback((count: number) => {
    setState((prev) => {
      if (prev.priorityFileCount === count) return prev;
      return { ...prev, priorityFileCount: Math.max(prev.priorityFileCount, count) };
    });
  }, []);

  const recordGazetteViewed = useCallback(() => {
    setState((prev) => (prev.viewedGazette ? prev : { ...prev, viewedGazette: true }));
  }, []);

  const recordDraftsOpened = useCallback(() => {
    setState((prev) => (prev.openedDrafts ? prev : { ...prev, openedDrafts: true }));
  }, []);

  // Automatically evaluate achievements whenever player state evolves
  useEffect(() => {
    const sentToSet = new Set(state.sentLetters.map((l) => l.toId));
    const coreWrittenCount = CORE_SIX_IDS.filter((id) => sentToSet.has(id)).length;
    const totalObjects =
      inventoryItems.filter((entry) => entry.quantity > 0).length +
      collectedExtras.length +
      discoveredSecrets.length;

    // People
    if (
      state.viewedDossierIds.includes('npc_yoda') ||
      sentToSet.has('npc_yoda') ||
      (relationships.npc_yoda?.hearts ?? 0) >= 3
    ) {
      grantAchievement('ach_yoda_guide');
    }
    if (
      state.viewedDossierIds.includes('npc_shibibble') ||
      sentToSet.has('npc_shibibble') ||
      solvedTheories.includes('th_arch_shu') ||
      currentAct >= 3
    ) {
      grantAchievement('ach_shibibble_builder');
    }
    if (
      state.viewedDossierIds.includes('npc_ishnoodle') ||
      sentToSet.has('npc_ishnoodle') ||
      currentAct >= 5
    ) {
      grantAchievement('ach_ishnoodle_pitch');
    }
    if (
      state.viewedDossierIds.includes('npc_atharbo') ||
      sentToSet.has('npc_atharbo') ||
      state.viewedGazette
    ) {
      grantAchievement('ach_atharbo_chest');
    }
    if (
      state.viewedDossierIds.includes('npc_jasbean') ||
      sentToSet.has('npc_jasbean') ||
      currentAct >= 6
    ) {
      grantAchievement('ach_jasbean_clockwork');
    }
    if (
      state.viewedDossierIds.includes('npc_shububble') ||
      sentToSet.has('npc_shububble') ||
      (relationships.npc_shububble?.hearts ?? 0) >= 2
    ) {
      grantAchievement('ach_ashitella_bestie');
    }

    // Letters
    if (state.sentLetters.length >= 1) grantAchievement('ach_first_reply');
    if (sentToSet.size >= 3) grantAchievement('ach_pen_pal');
    if (coreWrittenCount >= 6) grantAchievement('ach_circle_letters');
    if (state.sentLetters.some((l) => Boolean(l.attachmentLabel))) {
      grantAchievement('ach_gift_attachment');
    }

    // Objects & Files
    if (state.openedFileIds.length >= 1) grantAchievement('ach_first_object');
    if (state.priorityFileCount >= 3) grantAchievement('ach_priority_curator');
    if (totalObjects >= 5) grantAchievement('ach_collector_5');
    if (evidence.length >= 3) grantAchievement('ach_archive_sleuth');

    // Storyline
    if (state.viewedGazette) grantAchievement('ach_gazette_reader');
    if (solvedTheories.length >= 1) grantAchievement('ach_first_theory');
    if (state.openedDrafts || currentAct >= 6) grantAchievement('ach_late_drafts');
    if (finaleActive || currentAct >= 8 || storyBeat >= 54) grantAchievement('ach_birthday_heart');
  }, [
    state.sentLetters,
    state.viewedDossierIds,
    state.openedFileIds,
    state.priorityFileCount,
    state.viewedGazette,
    state.openedDrafts,
    inventoryItems,
    collectedExtras,
    discoveredSecrets,
    relationships,
    evidence.length,
    solvedTheories,
    currentAct,
    storyBeat,
    finaleActive,
    grantAchievement,
  ]);

  const unreadSentReplies = useMemo(
    () => state.sentLetters.filter((l) => !l.replyRead).length,
    [state.sentLetters]
  );

  const unseenAwardCount = useMemo(
    () => state.unlockedAchievementIds.filter((id) => !state.seenAwardIds.includes(id)).length,
    [state.unlockedAchievementIds, state.seenAwardIds]
  );

  const isUnlocked = useCallback(
    (id: string) => state.unlockedAchievementIds.includes(id),
    [state.unlockedAchievementIds]
  );

  return (
    <PondMailAchContext.Provider
      value={{
        sentLetters: state.sentLetters,
        unlockedAchievementIds: state.unlockedAchievementIds,
        seenAwardIds: state.seenAwardIds,
        unreadSentReplies,
        unseenAwardCount,
        sendLetter,
        markReplyRead,
        markAwardsSeen,
        recordDossierViewed,
        recordFileOpened,
        recordPriorityCount,
        recordGazetteViewed,
        recordDraftsOpened,
        grantAchievement,
        isUnlocked,
      }}
    >
      {children}
    </PondMailAchContext.Provider>
  );
};

export function usePondMailAch(): PondMailAchContextValue {
  const ctx = useContext(PondMailAchContext);
  if (!ctx) throw new Error('usePondMailAch must be used inside PondMailAchProvider');
  return ctx;
}
