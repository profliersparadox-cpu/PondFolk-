import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Compass,
  Eye,
  Flower2,
  KeyRound,
  Lamp,
  Lock,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ScrollText,
  Sparkles,
  Star,
  ArrowUpRight,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Image as ImageIcon,
  History,
  CheckCircle2,
  Feather,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../../../data/imageAssets';
import { NPC_PROFILES, NpcId } from '../../../data/storyData';
import { getNpcCurrentSlot } from '../../../data/villageSystems';
import { OpenAppFn } from '../types';
import { usePondStory } from '../PondStoryContext';
import {
  PONDMAP_HIDDEN_OBJECTS,
  PONDMAP_LOCATIONS,
  PONDMAP_PATHS,
  PondMapHiddenObject,
  PondMapLocation,
} from './pondMapData';

const MAP_STORAGE_KEY = 'pondos_map_state_v1';

interface SavedMapState {
  discoveredIds: string[];
  foundObjectIds: string[];
  bookmarkedIds: string[];
  annotations: Record<string, string>;
}

const DEFAULT_MAP_STATE: SavedMapState = {
  discoveredIds: ['village_square', 'yodas_cottage'],
  foundObjectIds: [],
  bookmarkedIds: [],
  annotations: {},
};

const ALL_RESIDENT_IDS: NpcId[] = [
  'npc_yoda',
  'npc_shibibble',
  'npc_ishnoodle',
  'npc_atharbo',
  'npc_jasbean',
  'npc_shububble',
];

const HIDDEN_ICON_MAP = {
  compass: Compass,
  lantern: Lamp,
  scroll: ScrollText,
  key: KeyRound,
  flower: Flower2,
};

interface PondMapAppProps {
  onOpenApp: OpenAppFn;
}

export const PondMapApp: React.FC<PondMapAppProps> = ({ onOpenApp }) => {
  const {
    storyBeat,
    timePhase,
    season,
    weather,
    discoverSecret,
    discoveredSecrets,
    pushToast,
  } = useGameState();
  const { currentAct, actDef, isLocationHighlighted } = usePondStory();

  const [mapState, setMapState] = useState<SavedMapState>(() => {
    try {
      const raw = window.localStorage.getItem(MAP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          discoveredIds: Array.isArray(parsed.discoveredIds)
            ? Array.from(new Set(['village_square', 'yodas_cottage', ...parsed.discoveredIds]))
            : DEFAULT_MAP_STATE.discoveredIds,
          foundObjectIds: Array.isArray(parsed.foundObjectIds) ? parsed.foundObjectIds : [],
          bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
          annotations: parsed.annotations && typeof parsed.annotations === 'object' ? parsed.annotations : {},
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_MAP_STATE;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(MAP_STORAGE_KEY, JSON.stringify(mapState));
    } catch {
      // Ignore storage errors
    }
  }, [mapState]);

  // Camera pan & zoom state
  const [zoom, setZoom] = useState(1.12);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // UI state
  const [navOpen, setNavOpen] = useState(true);
  const [navTab, setNavTab] = useState<'places' | 'clues' | 'saved'>('places');
  const [hoveredLocId, setHoveredLocId] = useState<string | null>(null);
  const [activeLocId, setActiveLocId] = useState<string | null>(null);
  const [locTab, setLocTab] = useState<'overview' | 'history' | 'finds'>('overview');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [noteDraft, setNoteDraft] = useState('');
  const [activeHiddenObj, setActiveHiddenObj] = useState<PondMapHiddenObject | null>(null);

  const MAP_UNLOCK_ACT: Record<string, number> = {
    village_square: 1,
    yodas_cottage: 1,
    shibibbles_library: 1,
    cricket_grounds: 2,
    atharbos_house: 2,
    jasbeans_workshop: 3,
    shububbles_cottage: 4,
    forgotten_pond: 5,
  };

  // Compute unlocked locations strictly from currentAct, storyBeat, or explicit hidden trail discoveries
  const unlockedSet = useMemo(() => {
    const set = new Set<string>(mapState.discoveredIds);
    PONDMAP_LOCATIONS.forEach((loc) => {
      const reqAct = MAP_UNLOCK_ACT[loc.id] ?? 1;
      if (currentAct >= reqAct || storyBeat >= loc.unlockBeat) set.add(loc.id);
    });
    return set;
  }, [mapState.discoveredIds, currentAct, storyBeat]);

  const unlockedCount = unlockedSet.size;
  const currentStage =
    unlockedCount >= 8 ? 5 :
    unlockedSet.has('forgotten_pond') ? 5 :
    unlockedSet.has('shububbles_cottage') ? 4 :
    mapState.foundObjectIds.length >= 2 || unlockedCount >= 6 ? 3 :
    unlockedCount >= 3 ? 2 : 1;

  const activeLoc: PondMapLocation | null = useMemo(
    () => PONDMAP_LOCATIONS.find((l) => l.id === activeLocId) || null,
    [activeLocId]
  );

  // Assign each of the 6 core friends to a real map location based on timePhase
  const characterMarkers = useMemo(() => {
    const homeFallback: Record<NpcId, string> = {
      npc_yoda: 'yodas_cottage',
      npc_shibibble: 'shibibbles_library',
      npc_ishnoodle: 'cricket_grounds',
      npc_atharbo: 'atharbos_house',
      npc_jasbean: 'jasbeans_workshop',
      npc_shububble: 'shububbles_cottage',
      npc_bramble: 'village_square',
      npc_clover: 'village_square',
      npc_pipkin: 'village_square',
      npc_barnaby: 'village_square',
      npc_fern: 'cricket_grounds',
    };
    const byLoc: Record<string, { npcId: NpcId; activity: string }[]> = {};
    ALL_RESIDENT_IDS.forEach((id) => {
      const slot = getNpcCurrentSlot(id, timePhase, 'village');
      if (currentAct >= 7) {
        if (!byLoc.forgotten_pond) byLoc.forgotten_pond = [];
        byLoc.forgotten_pond.push({
          npcId: id,
          activity: currentAct === 8 ? 'Celebrating beneath the willow arch!' : 'Quietly preparing the clearing…',
        });
        return;
      }
      let targetLoc = homeFallback[id];
      if (slot.zone === 'village') {
        targetLoc = id === 'npc_atharbo' ? 'atharbos_house' : id === 'npc_shububble' ? 'shububbles_cottage' : 'village_square';
      } else if (slot.zone === 'hollow_tree') {
        targetLoc = 'shibibbles_library';
      } else if (slot.zone === 'wildflower_commons') {
        targetLoc = 'cricket_grounds';
      } else if (slot.zone === 'great_lookout') {
        targetLoc = 'jasbeans_workshop';
      } else if (slot.zone === 'hidden_grove') {
        targetLoc = 'forgotten_pond';
      }
      if (!unlockedSet.has(targetLoc)) targetLoc = 'village_square';
      if (!byLoc[targetLoc]) byLoc[targetLoc] = [];
      byLoc[targetLoc].push({ npcId: id, activity: slot.activity });
    });
    return byLoc;
  }, [timePhase, unlockedSet, currentAct]);

  const clampPan = (nx: number, ny: number, z = zoom) => {
    const maxPan = Math.max(40, (z - 1) * 340 + 60);
    return {
      x: Math.max(-maxPan, Math.min(maxPan, nx)),
      y: Math.max(-maxPan * 0.72, Math.min(maxPan * 0.72, ny)),
    };
  };

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(0.95, Math.min(2.15, Number((prev + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const resetView = () => {
    setZoom(1.12);
    setPan({ x: 0, y: 0 });
  };

  const focusLocationOnMap = (loc: PondMapLocation) => {
    const z = Math.max(zoom, 1.38);
    setZoom(z);
    // Offset map center toward the pin
    const dx = (50 - loc.xPct) * 6.5 * (z * 0.7);
    const dy = (50 - loc.yPct) * 4.2 * (z * 0.7);
    setPan(clampPan(dx, dy, z));
  };

  const openLocationWindow = (loc: PondMapLocation) => {
    if (!unlockedSet.has(loc.id)) {
      const reqAct = MAP_UNLOCK_ACT[loc.id] ?? 2;
      pushToast(
        `${loc.name} is Sealed`,
        `Advance to TASK 0${reqAct} (or find a glowing trail clue on PondMap) to unlock!`
      );
      return;
    }
    setActiveHiddenObj(null);
    setActiveLocId(loc.id);
    setLocTab('overview');
    setActivePhotoIdx(0);
    setNoteDraft(mapState.annotations[loc.id] || '');
    focusLocationOnMap(loc);
  };

  const toggleBookmark = (locId: string) => {
    setMapState((prev) => {
      const exists = prev.bookmarkedIds.includes(locId);
      const next = exists
        ? prev.bookmarkedIds.filter((x) => x !== locId)
        : [...prev.bookmarkedIds, locId];
      return { ...prev, bookmarkedIds: next };
    });
  };

  const saveAnnotation = (locId: string) => {
    setMapState((prev) => ({
      ...prev,
      annotations: {
        ...prev.annotations,
        [locId]: noteDraft.trim(),
      },
    }));
    pushToast('Map Note Saved', 'Your brass ribbon annotation is pinned to PondMap.');
  };

  const inspectHiddenObject = (obj: PondMapHiddenObject) => {
    setActiveLocId(null);
    setActiveHiddenObj(obj);
    setMapState((prev) => {
      const nextFound = prev.foundObjectIds.includes(obj.id)
        ? prev.foundObjectIds
        : [...prev.foundObjectIds, obj.id];
      const nextDisc =
        obj.unlocksLocationId && !prev.discoveredIds.includes(obj.unlocksLocationId)
          ? [...prev.discoveredIds, obj.unlocksLocationId]
          : prev.discoveredIds;
      return { ...prev, foundObjectIds: nextFound, discoveredIds: nextDisc };
    });
    if (obj.secretId && !discoveredSecrets.includes(obj.secretId)) {
      discoverSecret(obj.secretId);
    } else if (!mapState.foundObjectIds.includes(obj.id)) {
      pushToast(`Discovered: ${obj.label}`, obj.clueTag);
    }
  };

  // Drag handlers on viewport
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan(clampPan(dragRef.current.originX + dx, dragRef.current.originY + dy));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    adjustZoom(e.deltaY < 0 ? 0.14 : -0.14);
  };

  const stageLabel = [
    '',
    'Main Village',
    'Homes Unfolding',
    'Hidden Trails',
    'Past Echoes',
    'Forgotten Pond Open',
  ][currentStage];

  return (
    <div className="relative flex h-full min-h-0 bg-[#E8D9B9] overflow-hidden">
      {/* Collapsible Left Navigation Drawer */}
      {navOpen && (
        <aside className="w-[235px] shrink-0 bg-[#F6EFE0] border-r border-[#4A3828]/30 flex flex-col z-20 shadow-[4px_0_14px_rgba(34,24,14,0.08)]">
          <div className="px-3 py-2.5 border-b border-[#4A3828]/20 bg-[#EFE2C4] flex items-center justify-between">
            <div>
              <div className="font-serif font-bold text-sm text-[#2C2119] leading-tight">
                Village Explorer
              </div>
              <div className="text-[10px] font-mono text-[#6A533E]">
                {unlockedCount}/{PONDMAP_LOCATIONS.length} mapped · {stageLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNavOpen(false)}
              aria-label="Hide explorer panel"
              className="w-6 h-6 rounded hover:bg-[#E1D0AC] flex items-center justify-center text-[#4A3828] cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Tabs */}
          <div className="grid grid-cols-3 border-b border-[#4A3828]/20 text-[10px] font-semibold">
            {[
              { id: 'places' as const, label: 'Places' },
              { id: 'clues' as const, label: `Clues (${mapState.foundObjectIds.length}/5)` },
              { id: 'saved' as const, label: `Pins (${mapState.bookmarkedIds.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setNavTab(t.id)}
                className={`py-2 cursor-pointer transition-colors ${
                  navTab === t.id
                    ? 'bg-[#FFF9EB] text-[#2C2119] border-b-2 border-[#3F6B43]'
                    : 'text-[#6A533E] hover:bg-[#F3E9D2]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {navTab === 'places' &&
              PONDMAP_LOCATIONS.map((loc) => {
                const open = unlockedSet.has(loc.id);
                const selected = activeLocId === loc.id;
                const starred = mapState.bookmarkedIds.includes(loc.id);
                const note = mapState.annotations[loc.id];
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => openLocationWindow(loc)}
                    className={`w-full text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#ECD498] border-[#2C2119]'
                        : open
                        ? 'bg-[#FFF9EB] border-[#4A3828]/22 hover:border-[#4A3828]/55'
                        : 'bg-[#E9DEC8]/80 border-dashed border-[#4A3828]/25 hover:bg-[#F3E9D4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-serif font-bold text-xs text-[#2C2119] truncate inline-flex items-center gap-1">
                        {open ? (
                          <MapPin className="w-3 h-3 shrink-0" style={{ color: loc.accent }} />
                        ) : (
                          <Lock className="w-3 h-3 shrink-0 text-[#7A654E]" />
                        )}
                        {loc.shortName}
                      </span>
                      {starred && <Star className="w-3 h-3 fill-[#D49B2A] text-[#9A6824] shrink-0" />}
                    </div>
                    <div className="text-[10px] text-[#6A533E] truncate mt-0.5">
                      {open ? loc.category : `Sealed · TASK 0${MAP_UNLOCK_ACT[loc.id] ?? 2}`}
                    </div>
                    {note && (
                      <div className="text-[9px] font-serif italic text-[#3F6B43] truncate mt-0.5">
                        “{note}”
                      </div>
                    )}
                  </button>
                );
              })}

            {navTab === 'clues' &&
              PONDMAP_HIDDEN_OBJECTS.map((obj) => {
                const found = mapState.foundObjectIds.includes(obj.id);
                const Icon = HIDDEN_ICON_MAP[obj.icon];
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => inspectHiddenObject(obj)}
                    className={`w-full text-left p-2 rounded-lg border cursor-pointer ${
                      found
                        ? 'bg-[#E4EED6] border-[#3F6B43]/40'
                        : 'bg-[#FFF9EB] border-dashed border-[#9A6824]/45 hover:bg-[#FDF2D2]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-serif font-bold text-xs text-[#2C2119]">
                      <Icon className="w-3.5 h-3.5 shrink-0 text-[#8A5632]" />
                      <span className="truncate">{found ? obj.label : 'Hidden Landmark'}</span>
                    </div>
                    <div className="text-[10px] text-[#6A533E] mt-0.5">
                      {found ? obj.clueTag : 'Click to examine on map'}
                    </div>
                  </button>
                );
              })}

            {navTab === 'saved' && (
              <>
                {mapState.bookmarkedIds.length === 0 ? (
                  <div className="p-3 text-center text-[11px] font-serif italic text-[#7A654E]">
                    Star any location window to pin your favorite PondFolk spots here.
                  </div>
                ) : (
                  PONDMAP_LOCATIONS.filter((l) => mapState.bookmarkedIds.includes(l.id)).map(
                    (loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => openLocationWindow(loc)}
                        className="w-full text-left p-2 rounded-lg bg-[#FDF2D2] border border-[#B07228]/50 cursor-pointer hover:bg-[#FCE8B2]"
                      >
                        <div className="font-serif font-bold text-xs text-[#2C2119] flex items-center gap-1">
                          <Bookmark className="w-3 h-3 fill-[#B07228] text-[#B07228]" />
                          {loc.name}
                        </div>
                        {mapState.annotations[loc.id] && (
                          <p className="text-[10px] italic text-[#5A4430] mt-0.5 line-clamp-2">
                            “{mapState.annotations[loc.id]}”
                          </p>
                        )}
                      </button>
                    )
                  )
                )}
              </>
            )}
          </div>

          <div className="p-2.5 border-t border-[#4A3828]/20 bg-[#EFE2C4]/70 text-[10px] font-mono text-[#5A4430] flex items-center justify-between">
            <span className="capitalize">
              {season} · {timePhase}
            </span>
            <span className="capitalize">{weather}</span>
          </div>
        </aside>
      )}

      {/* Main Pan & Zoom Illustrated Map Viewport */}
      <div
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onWheel={onWheel}
        className={`relative flex-1 overflow-hidden bg-[#CBB994] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Top Floating Toolbar */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {!navOpen && (
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                className="pondfolk-hud-bar h-8 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <PanelLeftOpen className="w-3.5 h-3.5" />
                Places
              </button>
            )}
            <div className="pondfolk-hud-bar h-8 px-3 rounded-lg inline-flex items-center gap-2 text-xs">
              <Compass className="w-3.5 h-3.5 text-[#3F6B43]" />
              <span className="font-serif font-bold text-[#2C2119]">PondFolk Atlas</span>
              <span className="hidden sm:inline text-[10px] font-mono text-[#6A533E]">
                Drag to roam · Scroll to zoom
              </span>
            </div>
          </div>

          <div className="pondfolk-hud-bar h-8 px-1.5 rounded-lg inline-flex items-center gap-1 pointer-events-auto">
            <button
              type="button"
              onClick={() => adjustZoom(-0.2)}
              aria-label="Zoom out"
              className="w-6 h-6 rounded hover:bg-[#E7D8B6] flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono font-bold px-1 tabular-nums text-[#3B2B1E]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => adjustZoom(0.2)}
              aria-label="Zoom in"
              className="w-6 h-6 rounded hover:bg-[#E7D8B6] flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="Reset map view"
              title="Reset view"
              className="w-6 h-6 rounded hover:bg-[#E7D8B6] flex items-center justify-center cursor-pointer ml-0.5 border-l border-[#4A3828]/20 pl-1"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Transformable Illustrated World Canvas */}
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 220ms ease-out',
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="relative w-full h-full min-w-[680px] min-h-[460px]">
            <img
              src={IMAGE_ASSETS.pondfolkWorldMap}
              alt="Illustrated PondFolk village map"
              draggable={false}
              className="w-full h-full object-cover select-none"
            />
            {/* Warm time-of-day wash */}
            <div
              className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${
                timePhase === 'Starlight'
                  ? 'bg-[#13202D]/34'
                  : timePhase === 'Dusk'
                  ? 'bg-[#A65928]/16'
                  : 'bg-transparent'
              }`}
            />
            <div className="pointer-events-none absolute inset-0 pondfolk-paper-grain opacity-[0.14]" />

            {/* Animated Hand-Inked Paths + Pond Ripples */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {PONDMAP_PATHS.map((p) => {
                const a = PONDMAP_LOCATIONS.find((l) => l.id === p.from);
                const b = PONDMAP_LOCATIONS.find((l) => l.id === p.to);
                if (!a || !b) return null;
                const bothOpen = unlockedSet.has(a.id) && unlockedSet.has(b.id);
                if (p.isHidden && !bothOpen && mapState.foundObjectIds.length === 0) return null;
                return (
                  <path
                    key={p.id}
                    d={`M ${a.xPct} ${a.yPct} Q ${p.cx} ${p.cy} ${b.xPct} ${b.yPct}`}
                    fill="none"
                    stroke={bothOpen ? '#5C4128' : '#7A634C'}
                    strokeWidth={bothOpen ? '0.42' : '0.3'}
                    strokeDasharray={p.isHidden ? '1.2 1.2' : '0.8 0.9'}
                    opacity={bothOpen ? 0.72 : 0.38}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Subtle animated pond ripple near The Forgotten Pond */}
              <circle
                cx="68"
                cy="83"
                r="2.6"
                fill="none"
                stroke="#FFF7DC"
                strokeWidth="0.25"
                opacity="0.55"
              >
                <animate attributeName="r" values="1.6;4.2;1.6" dur="5.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.65;0;0.65" dur="5.2s" repeatCount="indefinite" />
              </circle>
              {/* Soft village pond ripple */}
              <circle
                cx="47"
                cy="58"
                r="2"
                fill="none"
                stroke="#FFF9E6"
                strokeWidth="0.2"
                opacity="0.45"
              >
                <animate attributeName="r" values="1.2;3.2;1.2" dur="4.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.55;0;0.55" dur="4.4s" repeatCount="indefinite" />
              </circle>
            </svg>

            {/* Hidden Interactive Map Landmarks / Clues */}
            {PONDMAP_HIDDEN_OBJECTS.map((obj) => {
              const found = mapState.foundObjectIds.includes(obj.id);
              const Icon = HIDDEN_ICON_MAP[obj.icon];
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    inspectHiddenObject(obj);
                  }}
                  style={{ left: `${obj.xPct}%`, top: `${obj.yPct}%` }}
                  title={found ? obj.label : 'Examine something gleaming here…'}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-transform hover:scale-125 ${
                    found
                      ? 'bg-[#DDE8CE]/95 border-[#3F6B43] text-[#284D26] shadow-sm'
                      : 'bg-[#FFF5CC]/92 border-[#B07228] text-[#9A6824] shadow-[0_0_12px_rgba(233,168,59,0.75)] animate-pulse'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}

            {/* Clickable Location Pins + Live Resident Portrait Markers */}
            {PONDMAP_LOCATIONS.map((loc) => {
              const open = unlockedSet.has(loc.id);
              const isHover = hoveredLocId === loc.id;
              const isSelected = activeLocId === loc.id;
              const starred = mapState.bookmarkedIds.includes(loc.id);
              const hasNote = Boolean(mapState.annotations[loc.id]);
              const residentsHere = characterMarkers[loc.id] || [];
              const highlighted = isLocationHighlighted(loc.id);
              const transformed = loc.id === 'forgotten_pond' && currentAct >= 8;

              return (
                <div
                  key={loc.id}
                  style={{ left: `${loc.xPct}%`, top: `${loc.yPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                    isHover || isSelected ? 'z-30' : 'z-20'
                  }`}
                >
                  {/* Hover Nameplate Tooltip */}
                  {(isHover || isSelected) && (
                    <div className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap pondfolk-nameplate px-2.5 py-1 text-center">
                      <div className="font-serif font-bold text-xs text-[#2C2119]">
                        {loc.name}
                      </div>
                      <div className="text-[9px] text-[#6A533E]">
                        {open ? loc.category : `Sealed · TASK 0${MAP_UNLOCK_ACT[loc.id] ?? 2}`}
                      </div>
                    </div>
                  )}

                  {/* Main Wax/Illustrated Building Pin */}
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredLocId(loc.id)}
                    onMouseLeave={() => setHoveredLocId((prev) => (prev === loc.id ? null : prev))}
                    onClick={(e) => {
                      e.stopPropagation();
                      openLocationWindow(loc);
                    }}
                    className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border-2 shadow-[0_4px_12px_rgba(30,20,10,0.3)] cursor-pointer transition-transform ${
                      isSelected
                        ? 'scale-110 bg-[#ECD498] border-[#2C2119] text-[#2C2119]'
                        : transformed
                        ? 'bg-[#FDF2D2] border-[#B07228] text-[#4A2E0B] ring-4 ring-[#F4C44E]/60 animate-pulse'
                        : highlighted
                        ? 'bg-[#FFF9E8] border-[#B07228] text-[#2C2119] ring-4 ring-[#F4C44E]/45 hover:scale-105'
                        : open
                        ? 'bg-[#FAF1D8]/95 border-[#4A3828]/80 text-[#2C2119] hover:scale-105 hover:bg-[#FFF9E8]'
                        : 'bg-[#DDD0B6]/92 border-dashed border-[#5E4A36]/70 text-[#5C4936] hover:scale-105'
                    }`}
                  >
                    {open || transformed ? (
                      <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: transformed ? '#B07228' : loc.accent }} />
                    ) : (
                      <Lock className="w-3 h-3 shrink-0 text-[#6A533E]" />
                    )}
                    <span className="font-serif font-bold text-[11px] whitespace-nowrap">
                      {transformed ? 'Birthday Pond ✨' : loc.shortName}
                    </span>
                    {highlighted && !transformed && (
                      <span className="text-[8px] font-mono font-bold px-1 py-0.2 rounded bg-[#B07228] text-[#FFF9EB]">
                        {actDef.code.replace('TASK ', 'T')}
                      </span>
                    )}
                    {starred && (
                      <Star className="w-3 h-3 fill-[#D49B2A] text-[#8F5E15] shrink-0" />
                    )}
                    {hasNote && !starred && (
                      <Feather className="w-3 h-3 text-[#3F6B43] shrink-0" />
                    )}
                  </button>

                  {/* Small Floating Character Portrait Markers */}
                  {residentsHere.length > 0 && (
                    <div className="pointer-events-none flex items-center justify-center -space-x-1.5 mt-1">
                      {residentsHere.map(({ npcId, activity }) => {
                        const p = getNpcPortraitAsset(npcId);
                        const prof = NPC_PROFILES[npcId];
                        return (
                          <div
                            key={npcId}
                            title={`${prof.name} — ${activity}`}
                            className="w-6 h-6 rounded-full border-2 border-[#FFF9EB] shadow-md overflow-hidden bg-[#FAF1D8]"
                          >
                            <img
                              src={p.src}
                              alt={prof.name}
                              style={p.imgStyle}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Subtle Legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-20 hidden sm:flex items-center gap-3 px-2.5 py-1 rounded-lg pondfolk-hud-bar text-[10px] text-[#4A3828]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#B07228]" /> Glowing icons = hidden clues
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3F6B43] inline-block" /> Portraits = live resident spots
          </span>
        </div>

        {/* Hidden Object Mini Pop-up Card */}
        {activeHiddenObj && (
          <div className="absolute bottom-4 right-4 z-40 w-[290px] max-w-[calc(100%-2rem)] rounded-xl pondfolk-panel p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono uppercase text-[#9A6824] font-bold">
                  {activeHiddenObj.clueTag}
                </div>
                <h4 className="font-serif font-bold text-sm text-[#2C2119]">
                  {activeHiddenObj.label}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveHiddenObj(null)}
                aria-label="Close clue note"
                className="w-6 h-6 rounded border border-[#4A3828]/25 bg-[#FFF9EB] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="font-serif text-xs text-[#3B2B1E] leading-relaxed">
              {activeHiddenObj.note}
            </p>
            {activeHiddenObj.unlocksLocationId && (
              <button
                type="button"
                onClick={() => {
                  const target = PONDMAP_LOCATIONS.find(
                    (l) => l.id === activeHiddenObj.unlocksLocationId
                  );
                  if (target) openLocationWindow(target);
                }}
                className="pondfolk-btn-honey w-full py-1.5 text-xs inline-flex items-center justify-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Visit Unlocked Location
              </button>
            )}
          </div>
        )}

        {/* Proper In-App Location Mini-Window */}
        {activeLoc && (
          <div
            role="dialog"
            aria-label={activeLoc.name}
            className="absolute top-14 right-3 bottom-3 z-40 w-[340px] max-w-[calc(100%-1.5rem)] rounded-xl bg-[#F7F0E1] border-2 border-[#3C2B1C]/70 shadow-[0_18px_44px_rgba(24,16,8,0.42)] flex flex-col overflow-hidden"
          >
            {/* Mini-Window Title Bar */}
            <div
              className="shrink-0 px-3 py-2 border-b border-[#4A3828]/25 flex items-center justify-between gap-2"
              style={{
                background: `linear-gradient(180deg, #FBF4E3 0%, ${activeLoc.accent}26 100%)`,
              }}
            >
              <div className="min-w-0 flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0" style={{ color: activeLoc.accent }} />
                <span className="font-serif font-bold text-sm text-[#2C2119] truncate">
                  {activeLoc.name}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeLoc.id)}
                  aria-label="Bookmark location"
                  title="Bookmark on map"
                  className="w-6 h-6 rounded border border-[#4A3828]/25 bg-[#FFF9EB] hover:bg-[#FDF2D2] flex items-center justify-center cursor-pointer"
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      mapState.bookmarkedIds.includes(activeLoc.id)
                        ? 'fill-[#D49B2A] text-[#9A6824]'
                        : 'text-[#6A533E]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLocId(null)}
                  aria-label="Close location window"
                  className="w-6 h-6 rounded border border-[#8A3B2F]/35 bg-[#F2CEC4] hover:bg-[#E2A898] flex items-center justify-center text-[#5A2018] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Photo Carousel */}
            <div className="relative h-36 shrink-0 bg-[#2C2119] border-b border-[#4A3828]/25 overflow-hidden">
              <img
                src={IMAGE_ASSETS[activeLoc.photos[activePhotoIdx]?.asset || activeLoc.photos[0].asset]}
                alt={activeLoc.photos[activePhotoIdx]?.caption || activeLoc.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E160F]/80 via-transparent to-transparent" />
              <p className="absolute bottom-2 left-3 right-3 text-[10px] font-serif italic text-[#FAF1D8] leading-snug">
                {activeLoc.photos[activePhotoIdx]?.caption}
              </p>
              {activeLoc.photos.length > 1 && (
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  {activeLoc.photos.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`w-5 h-5 rounded-full text-[9px] font-mono font-bold border cursor-pointer ${
                        activePhotoIdx === idx
                          ? 'bg-[#ECD498] border-[#2C2119] text-[#2C2119]'
                          : 'bg-[#2C2119]/65 border-[#FFF9EB]/50 text-[#FFF9EB]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mini-Window Tabs */}
            <div className="grid grid-cols-3 border-b border-[#4A3828]/20 bg-[#EFE4CC]/80 text-[11px] font-semibold shrink-0">
              {[
                { id: 'overview' as const, label: 'Overview', icon: ImageIcon },
                { id: 'history' as const, label: 'History', icon: History },
                { id: 'finds' as const, label: `Finds (${activeLoc.finds.length})`, icon: Sparkles },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLocTab(id)}
                  className={`py-2 inline-flex items-center justify-center gap-1 cursor-pointer ${
                    locTab === id
                      ? 'bg-[#FFF9EB] text-[#2C2119] border-b-2 border-[#3F6B43]'
                      : 'text-[#6A533E] hover:bg-[#F5EBD4]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {label}
                </button>
              ))}
            </div>

            {/* Mini-Window Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {locTab === 'overview' && (
                <>
                  <p className="font-serif text-xs text-[#2C2119] leading-relaxed">
                    {activeLoc.summary}
                  </p>

                  {/* Resident(s) currently here */}
                  {(characterMarkers[activeLoc.id] || []).length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-mono uppercase text-[#6A533E]">
                        Here During {timePhase}
                      </div>
                      {(characterMarkers[activeLoc.id] || []).map(({ npcId, activity }) => {
                        const p = getNpcPortraitAsset(npcId);
                        const prof = NPC_PROFILES[npcId];
                        return (
                          <div
                            key={npcId}
                            className="flex items-center gap-2 p-2 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20"
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-[#4A3828]/35 shrink-0">
                              <img
                                src={p.src}
                                alt={prof.name}
                                style={p.imgStyle}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-serif font-bold text-xs text-[#2C2119]">
                                {prof.name}
                              </div>
                              <div className="text-[10px] text-[#6A533E] truncate">
                                {activity}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Map Annotation Box */}
                  <div className="p-2.5 rounded-lg bg-[#EFE4CC]/75 border border-[#4A3828]/20 space-y-1.5">
                    <label className="text-[10px] font-mono uppercase text-[#5A4430] flex items-center gap-1">
                      <Feather className="w-3 h-3 text-[#3F6B43]" />
                      Personal Map Annotation
                    </label>
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Jot a reminder or clue about this place…"
                      className="w-full px-2.5 py-1.5 rounded bg-[#FFF9EB] border border-[#4A3828]/25 text-xs text-[#2C2119]"
                    />
                    <button
                      type="button"
                      onClick={() => saveAnnotation(activeLoc.id)}
                      className="pondfolk-btn-parchment w-full py-1 text-[11px]"
                    >
                      Save Pin Note
                    </button>
                  </div>
                </>
              )}

              {locTab === 'history' && (
                <div className="space-y-2.5">
                  {activeLoc.history.map((para, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20 font-serif text-xs text-[#3B2B1E] leading-relaxed"
                    >
                      {para}
                    </div>
                  ))}
                </div>
              )}

              {locTab === 'finds' && (
                <div className="space-y-2">
                  {activeLoc.finds.map((f) => (
                    <div
                      key={f.id}
                      className="p-2.5 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/25 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif font-bold text-xs text-[#2C2119]">
                          {f.title}
                        </span>
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#EFE2C4] text-[#5A4430]">
                          {f.kind}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4A3828] leading-snug">{f.detail}</p>
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#3F6B43] pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Logged in your Village Explorer notes
                  </div>
                </div>
              )}
            </div>

            {/* Footer Action to Open Matching PondOS App */}
            {activeLoc.linkedApp && (
              <div className="shrink-0 p-2.5 border-t border-[#4A3828]/20 bg-[#EFE2C4]/80">
                <button
                  type="button"
                  onClick={() => onOpenApp(activeLoc.linkedApp!)}
                  className="pondfolk-btn-honey w-full py-2 text-xs inline-flex items-center justify-center gap-1.5"
                >
                  {activeLoc.linkedAppLabel || 'Open App'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
