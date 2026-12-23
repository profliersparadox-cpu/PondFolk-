import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CHAPTER_DEFINITIONS,
  DialogueChoice,
  DialogueNode,
  NpcId,
  PAPER_BOATS,
  PaperBoatId,
  YodaState,
  ZoneId,
} from '../data/storyData';
import { FrogColorId } from '../data/worldConfig';
import {
  ChapterManager,
  CottageArtworkState,
  DEFAULT_GAME_STATE,
  DialogueManager,
  InventoryManager,
  PaperBoatManager,
  PersistentGameState,
  SaveManager,
} from '../managers/gameManagers';
import { playChime, playPlop, playStamp } from '../utils/sound';
import { PipOutfitId } from '../utils/frogCutouts';
import {
  COLLECTIBLES_CATALOG,
  CottageCustomState,
  DETECTIVE_DEDUCTIONS,
  EXTRA_NPC_CHOICES,
  ExtraChoiceOption,
  HIDDEN_SECRETS,
  makeEdgeKey,
  PARCEL_POOL,
  ParcelTask,
  WeatherId,
} from '../data/villageSystems';
import {
  HOUSE_CHOICES,
  HouseChoiceId,
  SHUBUBBLE_MEMORIES,
} from '../data/storylineArc';

export type TimePhase = 'Morning' | 'Afternoon' | 'Dusk' | 'Starlight';
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_STORAGE_KEY = 'pondfolk_season_v1';
const OUTFIT_STORAGE_KEY = 'pondfolk_outfit_v1';
const DEWDROPS_STORAGE_KEY = 'pondfolk_dewdrops_v1';
const SYSTEMS_STORAGE_KEY = 'pondfolk_systems_v1';
const STORYLINE_STORAGE_KEY = 'pondfolk_storyline_v1';
const VALID_OUTFITS: PipOutfitId[] = ['waistcoat', 'raincoat', 'botanist', 'cloak', 'cottage'];

interface StorylineSaveData {
  chosenHouseId: HouseChoiceId | null;
  storyBeat: number;
  shububbleMemories: string[];
}

const DEFAULT_STORYLINE_DATA: StorylineSaveData = {
  chosenHouseId: null,
  storyBeat: 1,
  shububbleMemories: [],
};

export type GardenStage = 'empty' | 'planted' | 'watered' | 'bloom';

export interface GardenBedState {
  id: number;
  crop: 'lavender' | 'buttercup' | 'moonpetal' | null;
  stage: GardenStage;
}

export interface RelationshipRecord {
  hearts: number;
  memory: string;
}

interface SystemsSaveData {
  weather: WeatherId;
  autoWeather: boolean;
  relationships: Record<NpcId, RelationshipRecord>;
  collectedExtras: string[];
  cottageCustom: CottageCustomState;
  detectiveEdges: string[];
  solvedDeductions: string[];
  activeParcel: ParcelTask | null;
  parcelsDelivered: number;
  discoveredSecrets: string[];
  gardenBeds: GardenBedState[];
  fishCaught: string[];
  bakedCount: number;
  puzzleSolved: boolean;
}

const DEFAULT_SYSTEMS_DATA: SystemsSaveData = {
  weather: 'clear',
  autoWeather: true,
  relationships: {
    npc_yoda: { hearts: 3, memory: 'Welcomed you to your new woodland cottage' },
    npc_shibibble: { hearts: 1, memory: 'Keeper of Pondfolk chronicles' },
    npc_ishnoodle: { hearts: 1, memory: 'Loves sunny afternoon cricket' },
    npc_atharbo: { hearts: 1, memory: 'Collects curious brass relics' },
    npc_jasbean: { hearts: 1, memory: 'Notices clues in handwriting' },
    npc_shububble: { hearts: 1, memory: 'Enjoys quiet willow tea' },
    npc_bramble: { hearts: 1, memory: 'Known for warm honey scones' },
    npc_clover: { hearts: 1, memory: 'Tends the old greenhouse beds' },
    npc_pipkin: { hearts: 1, memory: 'Carries Pondfolk’s snail-mail' },
    npc_barnaby: { hearts: 1, memory: 'Watches the wooden bridge' },
    npc_fern: { hearts: 1, memory: 'Weaves ribbons and daisy chains' },
  },
  collectedExtras: [],
  cottageCustom: {
    wallpaper: 'cream_floral',
    rug: 'braided_rose',
    decor: 'window_geraniums',
    roomTier: 1,
  },
  detectiveEdges: [],
  solvedDeductions: [],
  activeParcel: null,
  parcelsDelivered: 0,
  discoveredSecrets: [],
  gardenBeds: [
    { id: 0, crop: 'lavender', stage: 'watered' },
    { id: 1, crop: null, stage: 'empty' },
    { id: 2, crop: null, stage: 'empty' },
  ],
  fishCaught: [],
  bakedCount: 0,
  puzzleSolved: false,
};

export type ActiveModalType =
  | null
  | 'world_map'
  | 'lost_atlas'
  | 'mailbox'
  | 'inventory'
  | 'wardrobe'
  | 'settings'
  | 'cricket_game'
  | 'art_activity'
  | 'detective_board'
  | 'house_custom'
  | 'fishing'
  | 'gardening'
  | 'baking'
  | 'parcel_delivery'
  | 'cipher_puzzle'
  | 'album'
  | 'storyline';

export type ActiveStoryScene = 'lookout_sunset' | 'grove_confession' | null;

export interface ActiveDialogue {
  nodeId: string;
  speakerId: NpcId;
  speakerName: string;
  speakerRole: string;
  text: string;
  choices?: DialogueChoice[];
  extraChoices?: ExtraChoiceOption[];
  nextDialogueId?: string | null;
  completionEvent?: string;
}

export interface GameToast {
  id: number;
  title: string;
  subtitle: string;
}

interface GameStateContextValue extends PersistentGameState {
  hasStarted: boolean;
  showMainMenu: boolean;
  openMainMenu: () => void;
  closeMainMenu: () => void;
  timePhase: TimePhase;
  season: SeasonId;
  setSeason: (s: SeasonId) => void;
  cycleSeason: () => void;
  autoTime: boolean;
  toggleAutoTime: () => void;
  setTimeOfDay: (t: number) => void;
  unreadMailCount: number;
  activeModal: ActiveModalType;
  setActiveModal: (m: ActiveModalType) => void;
  activeBoatId: PaperBoatId | null;
  setActiveBoatId: (b: PaperBoatId | null) => void;
  activeStoryScene: ActiveStoryScene;
  setActiveStoryScene: (s: ActiveStoryScene) => void;
  dialogue: ActiveDialogue | null;
  closeDialogue: () => void;
  advanceDialogue: (choice?: DialogueChoice) => void;
  chooseExtraDialogue: (opt: ExtraChoiceOption) => void;
  finaleActive: boolean;
  setFinaleActive: (v: boolean) => void;
  toasts: GameToast[];
  pushToast: (title: string, subtitle: string) => void;
  dismissToast: (id: number) => void;
  activeReceivedObject: string | null;
  dismissReceivedObject: () => void;

  // Dynamic weather
  weather: WeatherId;
  setWeather: (w: WeatherId) => void;
  autoWeather: boolean;
  toggleAutoWeather: () => void;

  // Relationships, collectibles, customisation, detective board, secrets & mini-games
  relationships: Record<NpcId, RelationshipRecord>;
  adjustFriendship: (npcId: NpcId, delta: number, memory?: string) => void;
  collectedExtras: string[];
  unlockCollectible: (id: string) => void;
  cottageCustom: CottageCustomState;
  updateCottageCustom: (patch: Partial<CottageCustomState>) => void;
  detectiveEdges: string[];
  toggleDetectiveEdge: (a: string, b: string) => void;
  solvedDeductions: string[];
  activeParcel: ParcelTask | null;
  parcelsDelivered: number;
  startParcelDelivery: () => void;
  deliverParcel: (npcId: NpcId) => boolean;
  discoveredSecrets: string[];
  discoverSecret: (secretId: string) => void;
  gardenBeds: GardenBedState[];
  interactGardenBed: (bedId: number, seedChoice?: 'lavender' | 'buttercup' | 'moonpetal') => void;
  fishCaught: string[];
  recordFishCatch: (fishName: string) => void;
  bakedCount: number;
  recordBake: (perfect: boolean, treatName: string) => void;
  puzzleSolved: boolean;
  solvePuzzle: () => void;

  // 7-Phase / 55-Beat Storyline & Estate Agent House Choice
  chosenHouseId: HouseChoiceId | null;
  chooseHouse: (id: HouseChoiceId) => void;
  storyBeat: number;
  setStoryBeat: (beat: number) => void;
  advanceStoryBeat: () => void;
  shububbleMemories: string[];
  unlockShububbleMemory: (id: string) => void;

  startGame: (customName?: string) => void;
  setFrogColor: (c: FrogColorId) => void;
  equippedOutfit: PipOutfitId;
  setEquippedOutfit: (o: PipOutfitId) => void;
  collectedDewdrops: string[];
  collectDewdrop: (id: string) => void;
  toggleSound: () => void;
  advanceTime: (dt: number) => void;
  saveNow: () => void;
  resetSaveFile: () => void;

  moveToZone: (z: ZoneId, x: number, y: number) => void;
  updatePlayerCoordinates: (x: number, y: number) => void;
  interactWithNpc: (npcId: NpcId) => void;
  setYodaCompanionState: (s: YodaState) => void;

  tryOpenPaperBoat: (boatId: PaperBoatId) => void;
  completeBoatDiscovery: (boatId: PaperBoatId) => void;
  inspectCottageKey: () => void;
  recordTourSpot: (spot: 'tour_stop_1' | 'tour_stop_2') => void;
  inspectGreenhouseScraps: () => void;
  inspectParkCuriosity: (curioId: string, label: string) => void;
  completeLookoutSunsetScene: () => void;
  completeGroveConfessionScene: () => void;
  completeCricketGame: (score: number) => void;
  saveCottageArtwork: (art: CottageArtworkState) => void;
  markMailRead: (boatId: string) => void;
  triggerBirthdayFinale: () => void;
  finishBirthdayFinale: () => void;
}

const GameStateContext = createContext<GameStateContextValue | null>(null);

const NPC_LABELS: Record<NpcId, { name: string; role: string }> = {
  npc_yoda: { name: 'Yoda', role: 'Companion & Guide' },
  npc_shibibble: { name: 'Shibibble', role: 'Storyteller & Quiet Builder' },
  npc_ishnoodle: { name: 'Ishnoodle', role: 'Cricket Captain' },
  npc_atharbo: { name: 'Atharbo', role: 'Trading Post Keeper' },
  npc_jasbean: { name: 'Jasbean', role: 'Clue Analyst' },
  npc_shububble: { name: 'Ashitella', role: 'Cheerful Friend & Tea Host' },
  npc_bramble: { name: 'Bramble', role: 'Honey-Scone Baker' },
  npc_clover: { name: 'Clover', role: 'Greenhouse Botanist' },
  npc_pipkin: { name: 'Pipkin', role: 'Snail-Mail Postman' },
  npc_barnaby: { name: 'Barnaby', role: 'Bridge Watcher' },
  npc_fern: { name: 'Fern', role: 'Wildflower Weaver' },
};

export const GameStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PersistentGameState>(DEFAULT_GAME_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [showMainMenu, setShowMainMenu] = useState(true);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [activeBoatId, setActiveBoatId] = useState<PaperBoatId | null>(null);
  const [activeStoryScene, setActiveStoryScene] = useState<ActiveStoryScene>(null);
  const [dialogue, setDialogue] = useState<ActiveDialogue | null>(null);
  const [finaleActive, setFinaleActive] = useState(false);
  const [toasts, setToasts] = useState<GameToast[]>([]);
  const [receivedObjectQueue, setReceivedObjectQueue] = useState<string[]>([]);
  const [season, setSeasonState] = useState<SeasonId>(() => {
    try {
      const saved = window.localStorage.getItem(SEASON_STORAGE_KEY);
      if (saved === 'spring' || saved === 'summer' || saved === 'autumn' || saved === 'winter') {
        return saved;
      }
    } catch {
      // Ignore storage failures
    }
    return 'spring';
  });
  const [autoTime, setAutoTime] = useState(true);
  const [equippedOutfit, setEquippedOutfitState] = useState<PipOutfitId>(() => {
    try {
      const saved = window.localStorage.getItem(OUTFIT_STORAGE_KEY) as PipOutfitId | null;
      if (saved && VALID_OUTFITS.includes(saved)) return saved;
    } catch {
      // Ignore storage failures
    }
    return 'waistcoat';
  });
  const [collectedDewdrops, setCollectedDewdrops] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(DEWDROPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
      }
    } catch {
      // Ignore storage failures
    }
    return [];
  });

  const [systems, setSystems] = useState<SystemsSaveData>(() => {
    try {
      const raw = window.localStorage.getItem(SYSTEMS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_SYSTEMS_DATA,
          ...parsed,
          relationships: {
            ...DEFAULT_SYSTEMS_DATA.relationships,
            ...(parsed.relationships || {}),
          },
          cottageCustom: {
            ...DEFAULT_SYSTEMS_DATA.cottageCustom,
            ...(parsed.cottageCustom || {}),
          },
          gardenBeds: Array.isArray(parsed.gardenBeds)
            ? parsed.gardenBeds
            : DEFAULT_SYSTEMS_DATA.gardenBeds,
        };
      }
    } catch {
      // Ignore storage failures
    }
    return DEFAULT_SYSTEMS_DATA;
  });

  const [storyline, setStoryline] = useState<StorylineSaveData>(() => {
    try {
      const raw = window.localStorage.getItem(STORYLINE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const validHouse =
          parsed.chosenHouseId === 'willowbank' ||
          parsed.chosenHouseId === 'mossgate' ||
          parsed.chosenHouseId === 'starlight'
            ? (parsed.chosenHouseId as HouseChoiceId)
            : null;
        return {
          chosenHouseId: validHouse,
          storyBeat:
            typeof parsed.storyBeat === 'number'
              ? Math.max(1, Math.min(55, Math.round(parsed.storyBeat)))
              : 1,
          shububbleMemories: Array.isArray(parsed.shububbleMemories)
            ? parsed.shububbleMemories.filter((x: unknown) => typeof x === 'string')
            : [],
        };
      }
    } catch {
      // Ignore storage failures
    }
    return DEFAULT_STORYLINE_DATA;
  });

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(SYSTEMS_STORAGE_KEY, JSON.stringify(systems));
    } catch {
      // Ignore storage failures
    }
  }, [systems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORYLINE_STORAGE_KEY, JSON.stringify(storyline));
    } catch {
      // Ignore storage failures
    }
  }, [storyline, hydrated]);

  // Automatic cozy weather shift when day phase rotates
  useEffect(() => {
    if (!systems.autoWeather || !hydrated) return;
    const phase = data.timeOfDay < 0.35 ? 'Morning' : data.timeOfDay < 0.65 ? 'Afternoon' : data.timeOfDay < 0.82 ? 'Dusk' : 'Starlight';
    let target: WeatherId = 'clear';
    if (phase === 'Starlight' && (season === 'spring' || season === 'summer')) target = 'fireflies';
    else if (phase === 'Morning' && season === 'autumn') target = 'fog';
    else if (data.dayNumber % 3 === 0 && phase === 'Afternoon') target = season === 'winter' ? 'clear' : 'drizzle';
    else if (data.dayNumber % 4 === 0 && phase === 'Dusk') target = 'rain';
    setSystems((prev) => (prev.weather === target ? prev : { ...prev, weather: target }));
  }, [data.dayNumber, Math.floor(data.timeOfDay * 4), season, systems.autoWeather, hydrated]);

  const hasStarted = !showMainMenu;
  const activeReceivedObject = receivedObjectQueue[0] || null;

  useEffect(() => {
    if (!activeReceivedObject) return;
    const timer = window.setTimeout(() => {
      setReceivedObjectQueue((prev) => prev.slice(1));
    }, 4400);
    return () => window.clearTimeout(timer);
  }, [activeReceivedObject]);

  useEffect(() => {
    const loaded = ChapterManager.recomputeProgression(SaveManager.load());
    setData(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    SaveManager.save(data);
  }, [data, hydrated]);

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const dismissReceivedObject = () => {
    setReceivedObjectQueue((prev) => prev.slice(1));
  };

  const enqueueReceivedObjects = (ids: string[]) => {
    if (ids.length === 0) return;
    setReceivedObjectQueue((prev) => [...prev, ...ids]);
  };

  const pushToast = (title: string, subtitle: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle }]);
    setTimeout(() => dismissToast(id), 4500);
  };

  const applyAndRecompute = (updater: (prev: PersistentGameState) => PersistentGameState) => {
    setData((prev) => {
      const updated = updater(prev);
      const next = ChapterManager.recomputeProgression(updated);
      if (next.currentChapter > prev.currentChapter) {
        const chap = CHAPTER_DEFINITIONS.find((c) => c.number === next.currentChapter);
        if (chap) {
          setTimeout(() => {
            playChime(next.soundEnabled);
            pushToast(`${chap.title} Unlocked`, chap.subtitle);
          }, 250);
        }
      }
      return next;
    });
  };

  const getTimePhase = (t: number): TimePhase => {
    if (t < 0.35) return 'Morning';
    if (t < 0.65) return 'Afternoon';
    if (t < 0.82) return 'Dusk';
    return 'Starlight';
  };

  const timePhase = getTimePhase(data.timeOfDay);
  const unreadMailCount = data.discoveredBoats.filter(
    (b) => (b === 'boat_03' || b === 'boat_04' || b === 'boat_06' || b === 'boat_07') && !data.readMailIds.includes(b)
  ).length;

  const openDialogueNode = (node: DialogueNode) => {
    const meta = NPC_LABELS[node.speakerId];
    setDialogue({
      nodeId: node.id,
      speakerId: node.speakerId,
      speakerName: meta.name,
      speakerRole: meta.role,
      text: node.text,
      choices: node.choices,
      extraChoices: EXTRA_NPC_CHOICES[node.speakerId],
      nextDialogueId: node.nextDialogueId,
      completionEvent: node.completionEvent,
    });
  };

  const recordTourSpot = (spot: 'tour_stop_1' | 'tour_stop_2') => {
    if (data.completedActivities.includes(spot)) return;
    const other: 'tour_stop_1' | 'tour_stop_2' = spot === 'tour_stop_1' ? 'tour_stop_2' : 'tour_stop_1';
    const otherDone = data.completedActivities.includes(other);
    const hasKey = data.completedStoryScenes.includes('cottage_key_claimed');

    applyAndRecompute((prev) => ({
      ...prev,
      completedActivities: prev.completedActivities.includes(spot)
        ? prev.completedActivities
        : [...prev.completedActivities, spot],
    }));

    if (otherDone && hasKey && !data.discoveredBoats.includes('boat_01')) {
      playChime(data.soundEnabled);
      pushToast(
        'Tour Complete — A Mystery Appears!',
        'Yoda spots a folded paper boat glinting near the Village Entrance signpost! Let’s inspect it together.'
      );
    } else if (spot === 'tour_stop_1') {
      pushToast(
        'Tour Stop 1/2: Village Square',
        'Now let’s walk down to the Pondside Bridge or Atharbo’s Trading Post!'
      );
    } else {
      pushToast(
        'Tour Stop 2/2: Pondside & Trading Post',
        hasKey
          ? 'Stop by Village Square Noticeboard or Shibibble next to finish your tour!'
          : 'Head back inside your cottage for the Brass Key, then check Village Square!'
      );
    }
  };

  const triggerBirthdayFinale = () => {
    playChime(data.soundEnabled);
    const hadGarland = InventoryManager.hasItem(data.inventoryItems, 'item_party_garland');
    applyAndRecompute((prev) => ({
      ...prev,
      currentLocation: 'birthday_clearing',
      playerCoordinates: { x: 460, y: 540 },
      unlockedLocations: prev.unlockedLocations.includes('birthday_clearing')
        ? prev.unlockedLocations
        : [...prev.unlockedLocations, 'birthday_clearing'],
      timeOfDay: 0.86,
      yodaState: 'celebrating',
      inventoryItems: InventoryManager.addItem(prev.inventoryItems, 'item_party_garland', 1),
    }));
    if (!hadGarland) {
      enqueueReceivedObjects(['item_party_garland']);
    }
    setFinaleActive(true);
  };

  const handleCompletionEvent = (evt?: string) => {
    if (!evt) return;
    if (evt === 'complete_arrival_intro') {
      applyAndRecompute((prev) => ({
        ...prev,
        completedStoryScenes: prev.completedStoryScenes.includes('arrival_intro')
          ? prev.completedStoryScenes
          : [...prev.completedStoryScenes, 'arrival_intro'],
        yodaState: 'following',
      }));
      pushToast('Welcome to Your Cottage', 'Pick up the Cottage Brass Key off the welcome table beside you!');
    } else if (evt === 'biscuit_cotton_chat') {
      applyAndRecompute((prev) => ({
        ...prev,
        completedStoryScenes: prev.completedStoryScenes.includes('biscuit_cotton_chat')
          ? prev.completedStoryScenes
          : [...prev.completedStoryScenes, 'biscuit_cotton_chat'],
      }));
    } else if (evt === 'met_shibibble') {
      applyAndRecompute((prev) => ({
        ...prev,
        npcInteractionStates: {
          ...prev.npcInteractionStates,
          npc_shibibble: {
            talkedCount: prev.npcInteractionStates.npc_shibibble.talkedCount + 1,
            lastChapterSeen: prev.currentChapter,
          },
        },
      }));
      recordTourSpot('tour_stop_1');
    } else if (evt === 'visited_pondside_tour') {
      recordTourSpot('tour_stop_2');
    } else if (evt === 'open_cricket_minigame') {
      setActiveModal('cricket_game');
    } else if (evt === 'atharbo_discovery') {
      const alreadyHad = InventoryManager.hasItem(data.inventoryItems, 'item_brass_compass');
      applyAndRecompute((prev) => ({
        ...prev,
        completedActivities: prev.completedActivities.includes('atharbo_discovery')
          ? prev.completedActivities
          : [...prev.completedActivities, 'atharbo_discovery'],
        inventoryItems: InventoryManager.addItem(prev.inventoryItems, 'item_brass_compass', 1),
      }));
      if (!alreadyHad) enqueueReceivedObjects(['item_brass_compass']);
      recordTourSpot('tour_stop_2');
    } else if (evt === 'jasbean_analysis') {
      applyAndRecompute((prev) => ({
        ...prev,
        completedActivities: prev.completedActivities.includes('jasbean_analysis')
          ? prev.completedActivities
          : [...prev.completedActivities, 'jasbean_analysis'],
      }));
      pushToast('Clues Analysed', 'Jasbean noticed the matching ink across the paper boats.');
    } else if (evt === 'shububble_encounter') {
      const alreadyHad = InventoryManager.hasItem(data.inventoryItems, 'item_shububble_tea');
      applyAndRecompute((prev) => ({
        ...prev,
        completedActivities: prev.completedActivities.includes('shububble_encounter')
          ? prev.completedActivities
          : [...prev.completedActivities, 'shububble_encounter'],
        inventoryItems: InventoryManager.addItem(prev.inventoryItems, 'item_shububble_tea', 1),
      }));
      if (!alreadyHad) enqueueReceivedObjects(['item_shububble_tea']);
    } else if (evt === 'unlock_hollow_tree') {
      playChime(data.soundEnabled);
      applyAndRecompute((prev) => ({
        ...prev,
        unlockedLocations: prev.unlockedLocations.includes('hollow_tree')
          ? prev.unlockedLocations
          : [...prev.unlockedLocations, 'hollow_tree'],
        finalBoatUnlocked: true,
      }));
      pushToast('Hollow Tree Unlocked!', 'Enter the Hollow Tree in the Hidden Grove to read the final page.');
    } else if (evt === 'start_birthday_finale') {
      triggerBirthdayFinale();
    }
  };

  const closeMainMenu = () => {
    setShowMainMenu(false);
    if (!storyline.chosenHouseId && !data.completedStoryScenes.includes('arrival_intro')) {
      setTimeout(() => {
        setStoryline((prev) => ({
          ...prev,
          storyBeat: Math.max(prev.storyBeat, 2),
        }));
        setActiveModal('storyline');
      }, 220);
    } else if (!data.completedStoryScenes.includes('arrival_intro')) {
      setTimeout(() => {
        openDialogueNode(DialogueManager.getDialogueForNpc('npc_yoda', data));
      }, 280);
    }
  };

  const openMainMenu = () => {
    setShowMainMenu(true);
  };

  const startGame = (_customName?: string) => {
    playChime(data.soundEnabled);
    setData((prev) => ({ ...prev, playerName: 'Riyan' }));
    closeMainMenu();
  };

  const setFrogColor = (frogColor: FrogColorId) => {
    playPlop(data.soundEnabled);
    setData((prev) => ({ ...prev, frogColor }));
  };

  const setEquippedOutfit = (next: PipOutfitId) => {
    setEquippedOutfitState(next);
    try {
      window.localStorage.setItem(OUTFIT_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
    playPlop(data.soundEnabled);
  };

  const collectDewdrop = (id: string) => {
    setCollectedDewdrops((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(DEWDROPS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures
      }
      if (next.length === 5 || next.length === 12 || next.length === 20 || next.length === 26) {
        playChime(data.soundEnabled);
        pushToast(
          next.length === 26 ? 'All Dewdrops Gathered!' : `${next.length} Golden Dewdrops`,
          next.length === 26
            ? 'Every path in Pondfolk shimmers with your footprints.'
            : 'The pond glows brighter as you explore.'
        );
      } else {
        playChime(data.soundEnabled);
      }
      return next;
    });
  };

  const toggleSound = () => {
    setData((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const setSeason = (nextSeason: SeasonId) => {
    setSeasonState(nextSeason);
    try {
      window.localStorage.setItem(SEASON_STORAGE_KEY, nextSeason);
    } catch {
      // Ignore storage failures
    }
    playPlop(data.soundEnabled);
  };

  const cycleSeason = () => {
    const idx = SEASON_ORDER.indexOf(season);
    setSeason(SEASON_ORDER[(idx + 1) % SEASON_ORDER.length]);
  };

  const toggleAutoTime = () => {
    setAutoTime((prev) => !prev);
  };

  const setTimeOfDay = (t: number) => {
    const clamped = Math.max(0, Math.min(0.99, t));
    setAutoTime(false);
    setData((prev) => ({ ...prev, timeOfDay: clamped }));
  };

  const advanceTime = (dt: number) => {
    if (!autoTime) return;
    setData((prev) => {
      if (prev.currentLocation === 'great_lookout') {
        return prev.timeOfDay === 0.72 ? prev : { ...prev, timeOfDay: 0.72 };
      }
      let nextTime = prev.timeOfDay + dt * 0.0032;
      let nextDay = prev.dayNumber;
      if (nextTime >= 1) {
        nextTime -= 1;
        nextDay += 1;
      }
      return { ...prev, timeOfDay: nextTime, dayNumber: nextDay };
    });
  };

  const saveNow = () => {
    SaveManager.save(data);
    playStamp(data.soundEnabled);
    pushToast('Progress Saved', 'Your Pondfolk journey has been safely tucked into your journal.');
  };

  const setWeather = (weather: WeatherId) => {
    setSystems((prev) => ({ ...prev, weather, autoWeather: false }));
    playPlop(data.soundEnabled);
  };

  const toggleAutoWeather = () => {
    setSystems((prev) => ({ ...prev, autoWeather: !prev.autoWeather }));
  };

  const adjustFriendship = (npcId: NpcId, delta: number, memory?: string) => {
    setSystems((prev) => {
      const cur = prev.relationships[npcId] || { hearts: 1, memory: 'Friendly Pondfolk villager' };
      const nextHearts = Math.max(0, Math.min(5, cur.hearts + delta));
      return {
        ...prev,
        relationships: {
          ...prev.relationships,
          [npcId]: {
            hearts: nextHearts,
            memory: memory || cur.memory,
          },
        },
      };
    });
  };

  const unlockCollectible = (id: string) => {
    const def = COLLECTIBLES_CATALOG.find((c) => c.id === id);
    if (!def) return;
    setSystems((prev) => {
      if (prev.collectedExtras.includes(id)) return prev;
      playChime(data.soundEnabled);
      pushToast(`Collected: ${def.title}`, def.note);
      return { ...prev, collectedExtras: [...prev.collectedExtras, id] };
    });
  };

  const updateCottageCustom = (patch: Partial<CottageCustomState>) => {
    setSystems((prev) => ({
      ...prev,
      cottageCustom: { ...prev.cottageCustom, ...patch },
    }));
    playPlop(data.soundEnabled);
    pushToast('Cottage Updated', 'Your cozy home in Pondfolk reflects your personal touch.');
  };

  const toggleDetectiveEdge = (a: string, b: string) => {
    const key = makeEdgeKey(a, b);
    setSystems((prev) => {
      const exists = prev.detectiveEdges.includes(key);
      const nextEdges = exists
        ? prev.detectiveEdges.filter((e) => e !== key)
        : [...prev.detectiveEdges, key];
      let nextSolved = [...prev.solvedDeductions];
      let nextExtras = [...prev.collectedExtras];

      if (!exists) {
        const hit = DETECTIVE_DEDUCTIONS.find(
          (d) => makeEdgeKey(d.pair[0], d.pair[1]) === key && !prev.solvedDeductions.includes(d.id)
        );
        if (hit) {
          nextSolved.push(hit.id);
          playChime(data.soundEnabled);
          pushToast(`Deduction Solved: ${hit.title}`, hit.reveal);
          if (!nextExtras.includes('stamp_detective')) {
            nextExtras.push('stamp_detective');
          }
        } else {
          playStamp(data.soundEnabled);
        }
      } else {
        playPlop(data.soundEnabled);
      }
      return {
        ...prev,
        detectiveEdges: nextEdges,
        solvedDeductions: nextSolved,
        collectedExtras: nextExtras,
      };
    });
  };

  const startParcelDelivery = () => {
    const pick = PARCEL_POOL[systems.parcelsDelivered % PARCEL_POOL.length];
    setSystems((prev) => ({ ...prev, activeParcel: pick }));
    playStamp(data.soundEnabled);
    pushToast(`Parcel Assigned: ${pick.itemLabel}`, `Hint: ${pick.clue}`);
  };

  const deliverParcel = (npcId: NpcId): boolean => {
    if (!systems.activeParcel || systems.activeParcel.recipientId !== npcId) return false;
    const delivered = systems.activeParcel;
    setSystems((prev) => {
      const nextExtras = prev.collectedExtras.includes('letter_parcel_thanks')
        ? prev.collectedExtras
        : [...prev.collectedExtras, 'letter_parcel_thanks'];
      const curRel = prev.relationships[npcId] || { hearts: 1, memory: '' };
      return {
        ...prev,
        activeParcel: null,
        parcelsDelivered: prev.parcelsDelivered + 1,
        collectedExtras: nextExtras,
        relationships: {
          ...prev.relationships,
          [npcId]: {
            hearts: Math.min(5, curRel.hearts + 1),
            memory: `Delighted to receive ${delivered.itemLabel}`,
          },
        },
      };
    });
    playChime(data.soundEnabled);
    pushToast(`Parcel Delivered to ${delivered.recipientName}!`, `${delivered.recipientName} grinned warmly (+1 Heart & Thank-You Postcard).`);
    return true;
  };

  const discoverSecret = (secretId: string) => {
    const def = HIDDEN_SECRETS.find((s) => s.id === secretId);
    if (!def) return;
    setSystems((prev) => {
      if (prev.discoveredSecrets.includes(secretId)) return prev;
      playChime(data.soundEnabled);
      const nextExtras = prev.collectedExtras.includes(def.collectibleId)
        ? prev.collectedExtras
        : [...prev.collectedExtras, def.collectibleId];
      pushToast(`Secret Found: ${def.label}`, def.rewardText);
      return {
        ...prev,
        discoveredSecrets: [...prev.discoveredSecrets, secretId],
        collectedExtras: nextExtras,
      };
    });
    // Secret Willow Path also unlocks Hidden Grove shortcut!
    if (secretId === 'secret_village_willow') {
      applyAndRecompute((prev) => ({
        ...prev,
        unlockedLocations: prev.unlockedLocations.includes('hidden_grove')
          ? prev.unlockedLocations
          : [...prev.unlockedLocations, 'hidden_grove'],
      }));
    }
  };

  const interactGardenBed = (bedId: number, seedChoice?: 'lavender' | 'buttercup' | 'moonpetal') => {
    setSystems((prev) => {
      const nextBeds = prev.gardenBeds.map((b) => {
        if (b.id !== bedId) return b;
        if (b.stage === 'empty') {
          return { ...b, crop: seedChoice || 'lavender', stage: 'planted' as GardenStage };
        }
        if (b.stage === 'planted') {
          return { ...b, stage: 'watered' as GardenStage };
        }
        if (b.stage === 'watered') {
          return { ...b, stage: 'bloom' as GardenStage };
        }
        return { ...b, crop: null, stage: 'empty' as GardenStage };
      });
      const oldBed = prev.gardenBeds.find((b) => b.id === bedId);
      let nextExtras = prev.collectedExtras;
      if (oldBed?.stage === 'bloom') {
        playChime(data.soundEnabled);
        pushToast(`Harvested ${oldBed.crop || 'Wildflower'} Bouquet!`, 'Tucked freshly into your Keepsakes Album.');
        if (!nextExtras.includes('souvenir_bouquet')) {
          nextExtras = [...nextExtras, 'souvenir_bouquet'];
        }
      } else {
        playPlop(data.soundEnabled);
      }
      return { ...prev, gardenBeds: nextBeds, collectedExtras: nextExtras };
    });
  };

  const recordFishCatch = (fishName: string) => {
    playChime(data.soundEnabled);
    setSystems((prev) => {
      const nextFish = prev.fishCaught.includes(fishName)
        ? prev.fishCaught
        : [...prev.fishCaught, fishName];
      const nextExtras = prev.collectedExtras.includes('souvenir_golden_carp')
        ? prev.collectedExtras
        : [...prev.collectedExtras, 'souvenir_golden_carp'];
      return { ...prev, fishCaught: nextFish, collectedExtras: nextExtras };
    });
    pushToast(`Caught ${fishName}!`, 'A shimmering prize from Pondfolk’s willow shore.');
  };

  const recordBake = (perfect: boolean, treatName: string) => {
    playChime(data.soundEnabled);
    setSystems((prev) => {
      const nextExtras =
        perfect && !prev.collectedExtras.includes('souvenir_honey_scone')
          ? [...prev.collectedExtras, 'souvenir_honey_scone']
          : prev.collectedExtras;
      return { ...prev, bakedCount: prev.bakedCount + 1, collectedExtras: nextExtras };
    });
    pushToast(
      perfect ? `Golden ${treatName}!` : `Fresh ${treatName}`,
      perfect ? 'Bramble beams and awards you the Honey-Scone Pin!' : 'Warm and cozy straight from the cottage oven.'
    );
  };

  const solvePuzzle = () => {
    playChime(data.soundEnabled);
    setSystems((prev) => ({
      ...prev,
      puzzleSolved: true,
      collectedExtras: prev.collectedExtras.includes('stamp_cipher')
        ? prev.collectedExtras
        : [...prev.collectedExtras, 'stamp_cipher'],
    }));
    pushToast('Cipher Unlocked!', 'You uncovered the hidden Hollow Rune Stamp.');
  };

  const unlockLocationsForBeat = (beat: number) => {
    const toUnlock: ZoneId[] = [];
    if (beat >= 8) toUnlock.push('hidden_grove');
    if (beat >= 9) toUnlock.push('hollow_tree');
    if (beat >= 10) toUnlock.push('wildflower_commons');
    if (beat >= 27) toUnlock.push('great_lookout');
    if (beat >= 44) toUnlock.push('birthday_clearing');
    if (toUnlock.length === 0) return;
    applyAndRecompute((prev) => {
      const missing = toUnlock.filter((z) => !prev.unlockedLocations.includes(z));
      if (missing.length === 0) return prev;
      return {
        ...prev,
        unlockedLocations: [...prev.unlockedLocations, ...missing],
      };
    });
  };

  const setStoryBeat = (beat: number) => {
    const clamped = Math.max(1, Math.min(55, Math.round(beat)));
    setStoryline((prev) => ({ ...prev, storyBeat: clamped }));
    unlockLocationsForBeat(clamped);
    playPlop(data.soundEnabled);
  };

  const advanceStoryBeat = () => {
    setStoryline((prev) => {
      const next = Math.min(55, prev.storyBeat + 1);
      unlockLocationsForBeat(next);
      return { ...prev, storyBeat: next };
    });
    playPlop(data.soundEnabled);
  };

  const chooseHouse = (id: HouseChoiceId) => {
    const option = HOUSE_CHOICES.find((h) => h.id === id);
    if (!option) return;
    setStoryline((prev) => ({
      ...prev,
      chosenHouseId: id,
      storyBeat: Math.max(prev.storyBeat, 3),
    }));
    setSystems((prev) => ({
      ...prev,
      cottageCustom: { ...option.customPreset },
    }));
    applyAndRecompute((prev) => ({
      ...prev,
      unlockedLocations: Array.from(new Set([...prev.unlockedLocations, 'player_cottage', 'village'])),
      completedStoryScenes: prev.completedStoryScenes.includes('arrival_intro')
        ? prev.completedStoryScenes
        : [...prev.completedStoryScenes, 'arrival_intro'],
      yodaState: 'following',
    }));
    playChime(data.soundEnabled);
    pushToast(
      `Welcome Home to ${option.name}!`,
      'Your cottage is styled and ready—Yoda is waiting just down the lane.'
    );
  };

  const unlockShububbleMemory = (id: string) => {
    const mem = SHUBUBBLE_MEMORIES.find((m) => m.id === id);
    if (!mem) return;
    if (storyline.shububbleMemories.includes(id)) return;
    setStoryline((prev) => ({
      ...prev,
      shububbleMemories: [...prev.shububbleMemories, id],
    }));
    adjustFriendship('npc_shububble', 1, `Shared memory: ${mem.title}`);
    playChime(data.soundEnabled);
    pushToast(`Memory Uncovered: ${mem.title}`, 'Ashitella cheers happily (+1 Heart).');
  };

  const resetSaveFile = () => {
    const fresh = SaveManager.reset();
    setData(fresh);
    setShowMainMenu(true);
    setActiveModal(null);
    setActiveBoatId(null);
    setActiveStoryScene(null);
    setDialogue(null);
    setFinaleActive(false);
    setReceivedObjectQueue([]);
    setCollectedDewdrops([]);
    setSystems(DEFAULT_SYSTEMS_DATA);
    setStoryline(DEFAULT_STORYLINE_DATA);
    try {
      window.localStorage.removeItem(DEWDROPS_STORAGE_KEY);
      window.localStorage.removeItem(SYSTEMS_STORAGE_KEY);
      window.localStorage.removeItem(STORYLINE_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
  };

  const moveToZone = (z: ZoneId, x: number, y: number) => {
    applyAndRecompute((prev) => ({
      ...prev,
      currentLocation: z,
      playerCoordinates: { x, y },
      completedActivities: prev.completedActivities.includes(`visited_${z}`)
        ? prev.completedActivities
        : [...prev.completedActivities, `visited_${z}`],
    }));
  };

  const updatePlayerCoordinates = (x: number, y: number) => {
    setData((prev) => ({ ...prev, playerCoordinates: { x, y } }));
  };

  const setYodaCompanionState = (s: YodaState) => {
    setData((prev) => (prev.yodaState === s ? prev : { ...prev, yodaState: s }));
  };

  const interactWithNpc = (npcId: NpcId) => {
    // Auto-complete active Snail-Mail parcel delivery if talking to the recipient!
    if (systems.activeParcel && systems.activeParcel.recipientId === npcId) {
      deliverParcel(npcId);
    }
    const node = DialogueManager.getDialogueForNpc(npcId, data);
    applyAndRecompute((prev) => ({
      ...prev,
      npcInteractionStates: {
        ...prev.npcInteractionStates,
        [npcId]: {
          talkedCount: prev.npcInteractionStates[npcId].talkedCount + 1,
          lastChapterSeen: prev.currentChapter,
        },
      },
    }));
    openDialogueNode(node);
  };

  const closeDialogue = () => {
    setDialogue(null);
  };

  const advanceDialogue = (choice?: DialogueChoice) => {
    if (!dialogue) return;
    if (choice) {
      adjustFriendship(dialogue.speakerId, 1, `Chose: “${choice.label}”`);
    }
    const evt = choice?.completionEvent || dialogue.completionEvent;
    const nextId = choice ? choice.nextDialogueId : dialogue.nextDialogueId;
    if (evt) handleCompletionEvent(evt);
    if (nextId) {
      const nextNode = DialogueManager.getNodeById(nextId);
      if (nextNode) {
        openDialogueNode(nextNode);
        return;
      }
    }
    setDialogue(null);
  };

  const chooseExtraDialogue = (opt: ExtraChoiceOption) => {
    if (!dialogue) return;
    adjustFriendship(dialogue.speakerId, opt.friendshipDelta, opt.memoryNote);
    if (opt.unlockCollectibleId) {
      unlockCollectible(opt.unlockCollectibleId);
    } else {
      playPlop(data.soundEnabled);
    }
    setDialogue({
      ...dialogue,
      text: opt.reply,
      choices: undefined,
      extraChoices: undefined,
      nextDialogueId: null,
    });
  };

  const tryOpenPaperBoat = (boatId: PaperBoatId) => {
    const boat = PaperBoatManager.getBoat(boatId);
    if (!boat) return;
    if (data.discoveredBoats.includes(boatId)) {
      setActiveBoatId(boatId);
      return;
    }
    const status = PaperBoatManager.isBoatUnlocked(boatId, data);
    if (!status.unlocked) {
      playStamp(data.soundEnabled);
      pushToast('Paper Boat Not Ready Yet', status.reason || 'Explore a little more first.');
      return;
    }
    playChime(data.soundEnabled);
    setActiveBoatId(boatId);
  };

  const inspectCottageKey = () => {
    if (data.completedStoryScenes.includes('cottage_key_claimed')) {
      playStamp(data.soundEnabled);
      pushToast('Welcome Table', 'Your Cottage Brass Key is already safely tucked into your satchel.');
      return;
    }
    playChime(data.soundEnabled);
    const hadKey = InventoryManager.hasItem(data.inventoryItems, 'item_cottage_key');
    applyAndRecompute((prev) => ({
      ...prev,
      completedStoryScenes: prev.completedStoryScenes.includes('cottage_key_claimed')
        ? prev.completedStoryScenes
        : [...prev.completedStoryScenes, 'cottage_key_claimed'],
      inventoryItems: InventoryManager.addItem(prev.inventoryItems, 'item_cottage_key', 1),
    }));
    if (!hadKey) enqueueReceivedObjects(['item_cottage_key']);
    pushToast('Cottage Brass Key Collected!', 'Step outside with Yoda to begin your two-stop village tour.');
  };

  const completeBoatDiscovery = (boatId: PaperBoatId) => {
    const boat = PaperBoatManager.getBoat(boatId);
    if (!boat) return;
    const alreadyDiscovered = data.discoveredBoats.includes(boatId);
    if (!alreadyDiscovered) {
      playChime(data.soundEnabled);
      const granted: string[] = [];
      if (boatId === 'boat_03' && !InventoryManager.hasItem(data.inventoryItems, 'item_postal_slip')) {
        granted.push('item_postal_slip');
      }
      if (boatId === 'boat_06' && !InventoryManager.hasItem(data.inventoryItems, 'item_pressed_sunset_petal')) {
        granted.push('item_pressed_sunset_petal');
      }
      if (boatId === 'boat_07' && !InventoryManager.hasItem(data.inventoryItems, 'item_grove_blossom')) {
        granted.push('item_grove_blossom');
      }
      applyAndRecompute((prev) => {
        let items = prev.inventoryItems;
        if (boatId === 'boat_03') items = InventoryManager.addItem(items, 'item_postal_slip', 1);
        if (boatId === 'boat_06') items = InventoryManager.addItem(items, 'item_pressed_sunset_petal', 1);
        if (boatId === 'boat_07') items = InventoryManager.addItem(items, 'item_grove_blossom', 1);
        const nextDiscovered = [...prev.discoveredBoats, boatId];
        return {
          ...prev,
          discoveredBoats: nextDiscovered,
          atlasEntries: prev.atlasEntries.includes(boat.atlasEntry)
            ? prev.atlasEntries
            : [...prev.atlasEntries, boat.atlasEntry],
          inventoryItems: items,
        };
      });
      enqueueReceivedObjects(granted);
      pushToast(`Added to Lost Atlas: ${boat.content.title}`, boat.yodaReaction);
    }
    setActiveBoatId(null);
    if (boatId === 'boat_09' && !alreadyDiscovered) {
      setTimeout(() => {
        openDialogueNode(DialogueManager.getNodeById('yoda_finale_invite')!);
      }, 350);
    }
  };

  const inspectGreenhouseScraps = () => {
    if (data.currentChapter < 2) {
      playStamp(data.soundEnabled);
      pushToast('Tiny Torn Scraps', 'There are folded paper corners here—finish Chapter 01 first.');
      return;
    }
    if (!data.greenhouseScrapsFound) {
      playChime(data.soundEnabled);
      const had = InventoryManager.hasItem(data.inventoryItems, 'item_greenhouse_scraps');
      applyAndRecompute((prev) => ({
        ...prev,
        greenhouseScrapsFound: true,
        inventoryItems: InventoryManager.addItem(prev.inventoryItems, 'item_greenhouse_scraps', 1),
      }));
      if (!had) enqueueReceivedObjects(['item_greenhouse_scraps']);
      pushToast('Greenhouse Paper Scraps Found!', 'Paper Boat 03 is now ready just beside the Old Greenhouse.');
    } else {
      tryOpenPaperBoat('boat_03');
    }
  };

  const inspectParkCuriosity = (curioId: string, label: string) => {
    if (data.currentChapter < 3) {
      playStamp(data.soundEnabled);
      pushToast('Wildflower Commons', 'Unlocks in Chapter 03.');
      return;
    }
    if (data.parkCuriositiesFound.includes(curioId)) {
      pushToast(label, 'You already examined this whimsical spot with Yoda!');
      return;
    }
    playPlop(data.soundEnabled);
    const nextList = [...data.parkCuriositiesFound, curioId];
    const granted: string[] = [];
    if (curioId === 'curio_clover' && !InventoryManager.hasItem(data.inventoryItems, 'item_clover_press')) {
      granted.push('item_clover_press');
    }
    if (curioId === 'curio_dandelion' && !InventoryManager.hasItem(data.inventoryItems, 'item_sun_buttercup')) {
      granted.push('item_sun_buttercup');
    }
    applyAndRecompute((prev) => {
      let items = prev.inventoryItems;
      if (curioId === 'curio_clover') items = InventoryManager.addItem(items, 'item_clover_press', 1);
      if (curioId === 'curio_dandelion') items = InventoryManager.addItem(items, 'item_sun_buttercup', 1);
      const done = nextList.length >= 3;
      return {
        ...prev,
        parkCuriositiesFound: nextList,
        completedActivities:
          done && !prev.completedActivities.includes('wildflower_exploration')
            ? [...prev.completedActivities, 'wildflower_exploration']
            : prev.completedActivities,
        inventoryItems: items,
      };
    });
    enqueueReceivedObjects(granted);
    if (nextList.length >= 3) {
      pushToast('All 3 Park Curiosities Explored!', 'Paper Boat 05 has appeared in Wildflower Commons!');
    } else {
      pushToast(`Examined ${label} (${nextList.length}/3)`, 'Yoda laughs at your random detour.');
    }
  };

  const completeLookoutSunsetScene = () => {
    playChime(data.soundEnabled);
    applyAndRecompute((prev) => ({
      ...prev,
      completedStoryScenes: prev.completedStoryScenes.includes('lookout_sunset_scene')
        ? prev.completedStoryScenes
        : [...prev.completedStoryScenes, 'lookout_sunset_scene'],
    }));
    setActiveStoryScene(null);
    setTimeout(() => {
      tryOpenPaperBoat('boat_06');
    }, 200);
  };

  const completeGroveConfessionScene = () => {
    playChime(data.soundEnabled);
    applyAndRecompute((prev) => ({
      ...prev,
      completedStoryScenes: prev.completedStoryScenes.includes('grove_confession_scene')
        ? prev.completedStoryScenes
        : [...prev.completedStoryScenes, 'grove_confession_scene'],
    }));
    setActiveStoryScene(null);
    setTimeout(() => {
      tryOpenPaperBoat('boat_07');
    }, 200);
  };

  const completeCricketGame = (score: number) => {
    playChime(data.soundEnabled);
    const grantBadge = score >= 18 && !InventoryManager.hasItem(data.inventoryItems, 'item_cricket_badge');
    applyAndRecompute((prev) => {
      const nextBest = Math.max(prev.cricketBestScore, score);
      let items = prev.inventoryItems;
      if (score >= 18) {
        items = InventoryManager.addItem(items, 'item_cricket_badge', 1);
      }
      return {
        ...prev,
        cricketBestScore: nextBest,
        completedMiniGames: prev.completedMiniGames.includes('cricket_minigame')
          ? prev.completedMiniGames
          : [...prev.completedMiniGames, 'cricket_minigame'],
        inventoryItems: items,
      };
    });
    if (grantBadge) enqueueReceivedObjects(['item_cricket_badge']);
    pushToast('Over Complete!', `You scored ${score} runs with Ishnoodle!`);
  };

  const saveCottageArtwork = (art: CottageArtworkState) => {
    playChime(data.soundEnabled);
    const granted: string[] = [];
    if (!InventoryManager.hasItem(data.inventoryItems, 'item_sticker_sheet')) granted.push('item_sticker_sheet');
    if (!InventoryManager.hasItem(data.inventoryItems, 'item_paint_set')) granted.push('item_paint_set');
    applyAndRecompute((prev) => {
      let items = InventoryManager.addItem(prev.inventoryItems, 'item_sticker_sheet', 1);
      items = InventoryManager.addItem(items, 'item_paint_set', 1);
      return {
        ...prev,
        savedCottageArt: { ...art, saved: true },
        completedMiniGames: prev.completedMiniGames.includes('cottage_art')
          ? prev.completedMiniGames
          : [...prev.completedMiniGames, 'cottage_art'],
        completedStoryScenes: prev.completedStoryScenes.includes('cottage_art_scene')
          ? prev.completedStoryScenes
          : [...prev.completedStoryScenes, 'cottage_art_scene'],
        inventoryItems: items,
      };
    });
    enqueueReceivedObjects(granted);
    setActiveModal(null);
    setTimeout(() => {
      tryOpenPaperBoat('boat_08');
    }, 200);
  };

  const markMailRead = (boatId: string) => {
    setData((prev) =>
      prev.readMailIds.includes(boatId)
        ? prev
        : { ...prev, readMailIds: [...prev.readMailIds, boatId] }
    );
  };

  const finishBirthdayFinale = () => {
    setFinaleActive(false);
    applyAndRecompute((prev) => ({
      ...prev,
      completedStoryScenes: prev.completedStoryScenes.includes('hollow_tree_reveal')
        ? prev.completedStoryScenes
        : [...prev.completedStoryScenes, 'hollow_tree_reveal'],
      finalAtlasPageUnlocked: true,
      endingCompleted: true,
      yodaState: 'celebrating',
    }));
    pushToast('Happy Birthday!', 'The Final Scrapbook Page is now unlocked inside your Lost Atlas!');
  };

  void PAPER_BOATS;

  return (
    <GameStateContext.Provider
      value={{
        ...data,
        hasStarted,
        showMainMenu,
        openMainMenu,
        closeMainMenu,
        timePhase,
        season,
        setSeason,
        cycleSeason,
        autoTime,
        toggleAutoTime,
        setTimeOfDay,
        unreadMailCount,
        activeModal,
        setActiveModal,
        activeBoatId,
        setActiveBoatId,
        activeStoryScene,
        setActiveStoryScene,
        dialogue,
        closeDialogue,
        advanceDialogue,
        chooseExtraDialogue,
        finaleActive,
        setFinaleActive,
        toasts,
        pushToast,
        dismissToast,
        activeReceivedObject,
        dismissReceivedObject,
        weather: systems.weather,
        setWeather,
        autoWeather: systems.autoWeather,
        toggleAutoWeather,
        relationships: systems.relationships,
        adjustFriendship,
        collectedExtras: systems.collectedExtras,
        unlockCollectible,
        cottageCustom: systems.cottageCustom,
        updateCottageCustom,
        detectiveEdges: systems.detectiveEdges,
        toggleDetectiveEdge,
        solvedDeductions: systems.solvedDeductions,
        activeParcel: systems.activeParcel,
        parcelsDelivered: systems.parcelsDelivered,
        startParcelDelivery,
        deliverParcel,
        discoveredSecrets: systems.discoveredSecrets,
        discoverSecret,
        gardenBeds: systems.gardenBeds,
        interactGardenBed,
        fishCaught: systems.fishCaught,
        recordFishCatch,
        bakedCount: systems.bakedCount,
        recordBake,
        puzzleSolved: systems.puzzleSolved,
        solvePuzzle,
        chosenHouseId: storyline.chosenHouseId,
        chooseHouse,
        storyBeat: storyline.storyBeat,
        setStoryBeat,
        advanceStoryBeat,
        shububbleMemories: storyline.shububbleMemories,
        unlockShububbleMemory,
        startGame,
        setFrogColor,
        equippedOutfit,
        setEquippedOutfit,
        collectedDewdrops,
        collectDewdrop,
        toggleSound,
        advanceTime,
        saveNow,
        resetSaveFile,
        moveToZone,
        updatePlayerCoordinates,
        interactWithNpc,
        setYodaCompanionState,
        tryOpenPaperBoat,
        completeBoatDiscovery,
        inspectCottageKey,
        recordTourSpot,
        inspectGreenhouseScraps,
        inspectParkCuriosity,
        completeLookoutSunsetScene,
        completeGroveConfessionScene,
        completeCricketGame,
        saveCottageArtwork,
        markMailRead,
        triggerBirthdayFinale,
        finishBirthdayFinale,
      }}
    >
      {children}
    </GameStateContext.Provider>
  );
};

export function useGameState() {
  const ctx = useContext(GameStateContext);
  if (!ctx) throw new Error('useGameState must be used within GameStateProvider');
  return ctx;
}
