import {
  BirthdayPreparationState,
  CHAPTER_DEFINITIONS,
  DIALOGUE_NODES,
  DialogueNode,
  INVENTORY_CATALOG,
  NpcId,
  PAPER_BOATS,
  PaperBoatData,
  PaperBoatId,
  QUEST_DEFINITIONS,
  QuestDefinition,
  YodaState,
  ZoneId,
} from '../data/storyData';
import { FrogColorId } from '../data/worldConfig';

export interface SavedSticker {
  id: string;
  label: string;
  color: string;
  xPct: number;
  yPct: number;
}

export interface CottageArtworkState {
  coatColor: string;
  nailColors: [string, string, string, string];
  stickers: SavedSticker[];
  saved: boolean;
}

export interface InventoryEntry {
  id: string;
  quantity: number;
}

export interface PersistentGameState {
  playerName: string;
  frogColor: FrogColorId;
  currentChapter: number;
  currentLocation: ZoneId;
  playerCoordinates: { x: number; y: number };
  unlockedLocations: ZoneId[];
  discoveredBoats: PaperBoatId[];
  completedStoryScenes: string[];
  completedActivities: string[];
  completedQuests: string[];
  inventoryItems: InventoryEntry[];
  npcInteractionStates: Record<NpcId, { talkedCount: number; lastChapterSeen: number }>;
  yodaState: YodaState;
  completedMiniGames: string[];
  cricketBestScore: number;
  savedCottageArt: CottageArtworkState;
  atlasEntries: string[];
  birthdayPreparationState: BirthdayPreparationState;
  finalBoatUnlocked: boolean;
  birthdayEventUnlocked: boolean;
  finalAtlasPageUnlocked: boolean;
  endingCompleted: boolean;
  readMailIds: string[];
  parkCuriositiesFound: string[];
  greenhouseScrapsFound: boolean;
  soundEnabled: boolean;
  dayNumber: number;
  timeOfDay: number;
}

export const SAVE_STORAGE_KEY = 'pondfolk_missing_chapter_save_v1';

export const DEFAULT_GAME_STATE: PersistentGameState = {
  playerName: 'Riyan',
  frogColor: 'moss',
  currentChapter: 1,
  currentLocation: 'player_cottage',
  playerCoordinates: { x: 360, y: 315 },
  unlockedLocations: ['player_cottage', 'village'],
  discoveredBoats: [],
  completedStoryScenes: [],
  completedActivities: [],
  completedQuests: [],
  inventoryItems: [{ id: 'item_suitcase_tag', quantity: 1 }],
  npcInteractionStates: {
    npc_yoda: { talkedCount: 0, lastChapterSeen: 1 },
    npc_shibibble: { talkedCount: 0, lastChapterSeen: 1 },
    npc_ishnoodle: { talkedCount: 0, lastChapterSeen: 1 },
    npc_atharbo: { talkedCount: 0, lastChapterSeen: 1 },
    npc_jasbean: { talkedCount: 0, lastChapterSeen: 1 },
    npc_shububble: { talkedCount: 0, lastChapterSeen: 1 },
    npc_bramble: { talkedCount: 0, lastChapterSeen: 1 },
    npc_clover: { talkedCount: 0, lastChapterSeen: 1 },
    npc_pipkin: { talkedCount: 0, lastChapterSeen: 1 },
    npc_barnaby: { talkedCount: 0, lastChapterSeen: 1 },
    npc_fern: { talkedCount: 0, lastChapterSeen: 1 },
  },
  yodaState: 'idle',
  completedMiniGames: [],
  cricketBestScore: 0,
  savedCottageArt: {
    coatColor: '#6A8A4F',
    nailColors: ['#E9B44C', '#7BA7A0', '#B66248', '#ABC686'],
    stickers: [],
    saved: false,
  },
  atlasEntries: [],
  birthdayPreparationState: {
    decorationsPrepared: false,
    entertainmentPrepared: false,
    specialCreationCompleted: false,
    dedicationWritten: false,
    thoughtfulDetailAdded: false,
    celebrationLocationUnlocked: false,
  },
  finalBoatUnlocked: false,
  birthdayEventUnlocked: false,
  finalAtlasPageUnlocked: false,
  endingCompleted: false,
  readMailIds: [],
  parkCuriositiesFound: [],
  greenhouseScrapsFound: false,
  soundEnabled: true,
  dayNumber: 1,
  timeOfDay: 0.28,
};

export const SaveManager = {
  load(): PersistentGameState {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return DEFAULT_GAME_STATE;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_GAME_STATE,
        ...parsed,
        playerName: 'Riyan',
        birthdayPreparationState: {
          ...DEFAULT_GAME_STATE.birthdayPreparationState,
          ...(parsed.birthdayPreparationState || {}),
        },
        npcInteractionStates: {
          ...DEFAULT_GAME_STATE.npcInteractionStates,
          ...(parsed.npcInteractionStates || {}),
        },
        savedCottageArt: {
          ...DEFAULT_GAME_STATE.savedCottageArt,
          ...(parsed.savedCottageArt || {}),
        },
      };
    } catch {
      return DEFAULT_GAME_STATE;
    }
  },
  save(state: PersistentGameState) {
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify({ ...state, playerName: 'Riyan' }));
    } catch {
      // Ignore storage quota restrictions
    }
  },
  reset(): PersistentGameState {
    try {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // Ignore
    }
    return DEFAULT_GAME_STATE;
  },
};

export const PaperBoatManager = {
  getBoat(boatId: PaperBoatId): PaperBoatData | undefined {
    return PAPER_BOATS.find((b) => b.id === boatId);
  },

  isBoatUnlocked(boatId: PaperBoatId, state: PersistentGameState): { unlocked: boolean; reason?: string } {
    if (state.discoveredBoats.includes(boatId)) {
      return { unlocked: false, reason: 'Already added to the Lost Atlas.' };
    }
    switch (boatId) {
      case 'boat_01': {
        const hasKey = state.completedStoryScenes.includes('cottage_key_claimed');
        const tourDone =
          state.completedActivities.includes('tour_stop_1') &&
          state.completedActivities.includes('tour_stop_2');
        if (!hasKey) {
          return {
            unlocked: false,
            reason: 'Pick up your Cottage Brass Key inside Your New Cottage first.',
          };
        }
        if (!tourDone) {
          return {
            unlocked: false,
            reason: 'Finish Yoda’s two-stop tour (Village Square & Pondside/Trading Post) first!',
          };
        }
        return { unlocked: true };
      }
      case 'boat_02':
        return state.discoveredBoats.includes('boat_01')
          ? { unlocked: true }
          : { unlocked: false, reason: 'Investigate Boat 01 at the Village Entrance with Yoda first.' };
      case 'boat_03':
        if (state.currentChapter < 2) {
          return { unlocked: false, reason: 'Unlocks in Chapter 02 after discovering Boats 01 & 02.' };
        }
        return state.greenhouseScrapsFound
          ? { unlocked: true }
          : { unlocked: false, reason: 'Inspect the scattered paper scraps near the Old Greenhouse first.' };
      case 'boat_04':
        return state.discoveredBoats.includes('boat_03')
          ? { unlocked: true }
          : { unlocked: false, reason: 'Uncover Boat 03 near the Old Greenhouse first.' };
      case 'boat_05':
        if (state.currentChapter < 3) {
          return { unlocked: false, reason: 'Unlocks in Chapter 03 at Wildflower Commons.' };
        }
        return state.completedActivities.includes('wildflower_exploration')
          ? { unlocked: true }
          : { unlocked: false, reason: 'Explore the 3 curiosities across Wildflower Commons first.' };
      case 'boat_06':
        return state.completedStoryScenes.includes('lookout_sunset_scene')
          ? { unlocked: true }
          : { unlocked: false, reason: 'Sit at the Sunset Garden Bench with Yoda first.' };
      case 'boat_07':
        return state.completedStoryScenes.includes('grove_confession_scene')
          ? { unlocked: true }
          : { unlocked: false, reason: 'Inspect the luminous blossoms in the Hidden Grove first.' };
      case 'boat_08':
        return state.completedMiniGames.includes('cottage_art')
          ? { unlocked: true }
          : { unlocked: false, reason: 'Complete the Sticker & Nail-Paint Art Project at the craft table first.' };
      case 'boat_09':
        return state.finalBoatUnlocked
          ? { unlocked: true }
          : { unlocked: false, reason: 'Discover all eight boats and speak with Shibibble first.' };
      default:
        return { unlocked: false };
    }
  },
};

export const InventoryManager = {
  addItem(items: InventoryEntry[], itemId: string, qty = 1): InventoryEntry[] {
    if (!INVENTORY_CATALOG[itemId]) return items;
    const existing = items.find((i) => i.id === itemId);
    if (existing) {
      return items.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + qty } : i));
    }
    return [...items, { id: itemId, quantity: qty }];
  },
  hasItem(items: InventoryEntry[], itemId: string): boolean {
    return items.some((i) => i.id === itemId && i.quantity > 0);
  },
};

export const QuestManager = {
  isObjectiveComplete(objTargetId: string, state: PersistentGameState): boolean {
    if (objTargetId === 'cottage_key') {
      return state.completedStoryScenes.includes('cottage_key_claimed');
    }
    if (objTargetId === 'tour_stop_1') {
      return state.completedActivities.includes('tour_stop_1');
    }
    if (objTargetId === 'tour_stop_2') {
      return state.completedActivities.includes('tour_stop_2');
    }
    if (objTargetId === 'npc_yoda') {
      if (state.currentChapter === 1) return state.completedStoryScenes.includes('arrival_intro');
      if (state.currentChapter === 2) return state.completedStoryScenes.includes('biscuit_cotton_chat') || state.discoveredBoats.includes('boat_04');
      return state.npcInteractionStates.npc_yoda.talkedCount > 0;
    }
    if (objTargetId === 'npc_shibibble') {
      if (state.currentChapter >= 5) return state.unlockedLocations.includes('hollow_tree');
      return state.npcInteractionStates.npc_shibibble.talkedCount > 0 || state.npcInteractionStates.npc_atharbo.talkedCount > 0;
    }
    if (objTargetId === 'npc_atharbo') return state.completedActivities.includes('atharbo_discovery');
    if (objTargetId === 'npc_jasbean') return state.completedActivities.includes('jasbean_analysis');
    if (objTargetId === 'npc_shububble') return state.completedActivities.includes('shububble_encounter');
    if (objTargetId.startsWith('boat_')) return state.discoveredBoats.includes(objTargetId as PaperBoatId);
    if (objTargetId === 'greenhouse_scraps') return state.greenhouseScrapsFound;
    if (objTargetId === 'wildflower_exploration') return state.completedActivities.includes('wildflower_exploration');
    if (objTargetId === 'cricket_minigame') return state.completedMiniGames.includes('cricket_minigame');
    if (objTargetId === 'cricket_high_score') return state.cricketBestScore >= 18;
    if (objTargetId === 'cottage_art') return state.completedMiniGames.includes('cottage_art');
    if (objTargetId === 'lookout_bench') return state.completedStoryScenes.includes('lookout_sunset_scene');
    if (objTargetId === 'grove_petal_clue') return state.completedStoryScenes.includes('grove_confession_scene');
    if (
      objTargetId === 'wildflower_commons' ||
      objTargetId === 'great_lookout' ||
      objTargetId === 'hidden_grove' ||
      objTargetId === 'yoda_cottage'
    ) {
      return state.unlockedLocations.includes(objTargetId) && state.completedActivities.includes(`visited_${objTargetId}`);
    }
    return false;
  },

  getActiveMainQuest(state: PersistentGameState): QuestDefinition {
    return (
      QUEST_DEFINITIONS.find((q) => !q.optional && q.chapter === state.currentChapter) ||
      QUEST_DEFINITIONS[0]
    );
  },

  getAvailableQuests(state: PersistentGameState): QuestDefinition[] {
    return QUEST_DEFINITIONS.filter((q) => q.chapter <= state.currentChapter);
  },
};

export const ChapterManager = {
  recomputeProgression(state: PersistentGameState): PersistentGameState {
    let nextChapter = state.currentChapter;
    const unlocked = new Set<ZoneId>(state.unlockedLocations);
    unlocked.add('player_cottage');
    unlocked.add('village');

    const has = (id: PaperBoatId) => state.discoveredBoats.includes(id);
    const scene = (id: string) => state.completedStoryScenes.includes(id);
    const act = (id: string) => state.completedActivities.includes(id);

    const ch1Done =
      has('boat_01') &&
      has('boat_02') &&
      (scene('cottage_key_claimed') || nextChapter > 1) &&
      ((act('tour_stop_1') && act('tour_stop_2')) || nextChapter > 1);

    if (ch1Done && nextChapter < 2) {
      nextChapter = 2;
    }

    const ch2Done = has('boat_03') && has('boat_04');
    if (ch2Done && nextChapter < 3) {
      nextChapter = 3;
    }
    if (nextChapter >= 3) {
      unlocked.add('wildflower_commons');
    }

    const ch3Done =
      has('boat_05') &&
      state.completedMiniGames.includes('cricket_minigame') &&
      act('atharbo_discovery') &&
      act('jasbean_analysis');
    if (ch3Done && nextChapter < 4) {
      nextChapter = 4;
    }
    if (nextChapter >= 4) {
      unlocked.add('great_lookout');
      unlocked.add('hidden_grove');
    }

    const ch4Done =
      has('boat_06') &&
      has('boat_07') &&
      scene('lookout_sunset_scene') &&
      scene('grove_confession_scene');
    if (ch4Done && nextChapter < 5) {
      nextChapter = 5;
    }
    if (nextChapter >= 5) {
      unlocked.add('yoda_cottage');
    }

    const allEightBoats =
      has('boat_01') &&
      has('boat_02') &&
      has('boat_03') &&
      has('boat_04') &&
      has('boat_05') &&
      has('boat_06') &&
      has('boat_07') &&
      has('boat_08');

    const prep: BirthdayPreparationState = {
      decorationsPrepared: act('atharbo_discovery') || nextChapter >= 4,
      entertainmentPrepared: state.completedMiniGames.includes('cricket_minigame'),
      specialCreationCompleted: act('jasbean_analysis'),
      dedicationWritten: unlocked.has('hollow_tree') || has('boat_09'),
      thoughtfulDetailAdded: act('shububble_encounter') || nextChapter >= 5,
      celebrationLocationUnlocked: has('boat_09'),
    };

    if (has('boat_09')) {
      unlocked.add('birthday_clearing');
    }

    // Update completed quests
    const completedQuests = new Set<string>(state.completedQuests);
    if (ch1Done) completedQuests.add('quest_arrival_village');
    if (ch2Done) completedQuests.add('quest_first_connection');
    if (ch3Done) completedQuests.add('quest_shared_adventures');
    if (ch4Done) completedQuests.add('quest_lookout_and_letter');
    if (has('boat_09')) completedQuests.add('quest_final_chapter');
    if (act('shububble_encounter')) completedQuests.add('quest_optional_shububble');
    if (state.cricketBestScore >= 18) completedQuests.add('quest_optional_cricket_champ');

    // Compute companion Yoda state
    let yodaState: YodaState = state.yodaState;
    if (state.endingCompleted) {
      yodaState = 'celebrating';
    } else if (state.currentLocation === 'great_lookout' || state.currentLocation === 'yoda_cottage') {
      yodaState = 'observing';
    } else if (state.currentChapter >= 1 && scene('arrival_intro')) {
      yodaState = 'following';
    }

    return {
      ...state,
      currentChapter: nextChapter,
      unlockedLocations: Array.from(unlocked),
      completedQuests: Array.from(completedQuests),
      birthdayPreparationState: prep,
      finalBoatUnlocked: allEightBoats && unlocked.has('hollow_tree'),
      birthdayEventUnlocked: has('boat_09'),
      yodaState,
    };
  },

  getCurrentChapterInfo(chapter: number) {
    return CHAPTER_DEFINITIONS.find((c) => c.number === chapter) || CHAPTER_DEFINITIONS[0];
  },
};

export const DialogueManager = {
  getDialogueForNpc(npcId: NpcId, state: PersistentGameState): DialogueNode {
    if (npcId === 'npc_yoda') {
      if (state.discoveredBoats.includes('boat_09')) return DIALOGUE_NODES.yoda_finale_invite;
      if (!state.completedStoryScenes.includes('arrival_intro')) return DIALOGUE_NODES.yoda_arrival_01;
      if (state.currentChapter === 1) {
        if (!state.completedStoryScenes.includes('cottage_key_claimed')) {
          return DIALOGUE_NODES.yoda_ch1_need_key;
        }
        const tourDone =
          state.completedActivities.includes('tour_stop_1') &&
          state.completedActivities.includes('tour_stop_2');
        if (!tourDone) return DIALOGUE_NODES.yoda_ch1_tour_progress;
        if (!state.discoveredBoats.includes('boat_01')) return DIALOGUE_NODES.yoda_ch1_tour_complete_mystery;
        return DIALOGUE_NODES.yoda_ch1_progress;
      }
      if (state.currentChapter === 2) return DIALOGUE_NODES.yoda_ch2_start;
      if (state.currentChapter === 3) return DIALOGUE_NODES.yoda_ch3_active;
      if (state.currentChapter === 4) return DIALOGUE_NODES.yoda_ch4_active;
      if (!state.discoveredBoats.includes('boat_08')) return DIALOGUE_NODES.yoda_ch5_cottage;
      return DIALOGUE_NODES.yoda_ch5_after_art;
    }
    if (npcId === 'npc_shibibble') {
      if (state.discoveredBoats.includes('boat_09')) return DIALOGUE_NODES.shibibble_after_09;
      if (state.discoveredBoats.includes('boat_08')) return DIALOGUE_NODES.shibibble_ch5_reveal;
      return DIALOGUE_NODES.shibibble_ch1;
    }
    if (npcId === 'npc_ishnoodle') return DIALOGUE_NODES.ishnoodle_intro;
    if (npcId === 'npc_atharbo') return DIALOGUE_NODES.atharbo_trade;
    if (npcId === 'npc_jasbean') return DIALOGUE_NODES.jasbean_clue;
    if (npcId === 'npc_shububble') return DIALOGUE_NODES.shububble_lore;
    if (npcId === 'npc_bramble') return DIALOGUE_NODES.bramble_banter;
    if (npcId === 'npc_clover') return DIALOGUE_NODES.clover_banter;
    if (npcId === 'npc_pipkin') return DIALOGUE_NODES.pipkin_banter;
    if (npcId === 'npc_barnaby') return DIALOGUE_NODES.barnaby_banter;
    return DIALOGUE_NODES.fern_banter;
  },

  getNodeById(id: string): DialogueNode | undefined {
    return DIALOGUE_NODES[id];
  },
};

export const AtlasManager = {
  getOrderedDiscoveredBoats(discovered: PaperBoatId[]): PaperBoatData[] {
    return PAPER_BOATS.filter((b) => discovered.includes(b.id)).sort((a, b) => a.order - b.order);
  },
};
