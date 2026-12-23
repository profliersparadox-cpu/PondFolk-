import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardList,
  CloudRain,
  Eye,
  EyeOff,
  Fish,
  Flame,
  Flower2,
  Home,
  KeyRound,
  Keyboard,
  Leaf,
  Mail,
  Map as MapIcon,
  Menu,
  Moon,
  Package,
  Pin,
  RotateCcw,
  Settings,
  Shirt,
  Snowflake,
  Sparkles,
  Stamp,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ZONE_MAPS } from '../data/worldConfig';
import { CHAPTER_DEFINITIONS } from '../data/storyData';
import { WEATHER_OPTIONS } from '../data/villageSystems';
import { QuestManager } from '../managers/gameManagers';
import { SeasonId, TimePhase, useGameState } from '../context/GameStateContext';
import { VirtualInputRef } from './GameCanvas';
import { NearestInteractable } from '../game/pondfolkTypes';

const SEASON_OPTIONS: {
  id: SeasonId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'spring', label: 'Spring', Icon: Flower2 },
  { id: 'summer', label: 'Summer', Icon: Sun },
  { id: 'autumn', label: 'Autumn', Icon: Leaf },
  { id: 'winter', label: 'Winter', Icon: Snowflake },
];

const TIME_OPTIONS: {
  phase: TimePhase;
  value: number;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { phase: 'Morning', value: 0.2, label: 'Dawn', Icon: Sunrise },
  { phase: 'Afternoon', value: 0.48, label: 'Day', Icon: Sun },
  { phase: 'Dusk', value: 0.72, label: 'Dusk', Icon: Sunset },
  { phase: 'Starlight', value: 0.9, label: 'Night', Icon: Moon },
];

const SHORTCUTS: { key: string; action: string }[] = [
  { key: 'Click', action: 'Walk or interact' },
  { key: 'WASD / Arrows', action: 'Move' },
  { key: 'Space', action: 'Hop' },
  { key: 'E', action: 'Interact' },
  { key: 'R', action: 'Ribbit' },
  { key: 'J', action: 'Lost Atlas' },
  { key: 'M', action: 'World Map' },
  { key: 'Wheel / V', action: 'Zoom / Reset view' },
  { key: 'H', action: 'Hide or show HUD' },
];

type OpenPopover = 'atmosphere' | 'quest' | 'menu' | 'keys' | null;

interface GameHUDProps {
  inputBridgeRef: React.MutableRefObject<VirtualInputRef>;
  nearest: NearestInteractable | null;
}

export const GameHUD: React.FC<GameHUDProps> = ({ inputBridgeRef, nearest }) => {
  const state = useGameState();
  const {
    currentLocation,
    currentChapter,
    dayNumber,
    timePhase,
    season,
    setSeason,
    weather,
    setWeather,
    autoWeather,
    toggleAutoWeather,
    autoTime,
    toggleAutoTime,
    setTimeOfDay,
    discoveredBoats,
    collectedDewdrops,
    unreadMailCount,
    activeParcel,
    soundEnabled,
    toggleSound,
    setActiveModal,
    openMainMenu,
    endingCompleted,
    storyBeat,
  } = state;

  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });
  const [openPopover, setOpenPopover] = useState<OpenPopover>(null);
  const [hudHidden, setHudHidden] = useState(false);
  const stickOriginRef = useRef<{ x: number; y: number } | null>(null);
  const hudRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyH') setHudHidden((prev) => !prev);
      if (e.code === 'Escape') setOpenPopover(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!openPopover) return;
    const onPointerDown = (e: PointerEvent) => {
      if (hudRootRef.current && !hudRootRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [openPopover]);

  const zone = ZONE_MAPS[currentLocation];
  const chapterDef =
    CHAPTER_DEFINITIONS.find((c) => c.number === currentChapter) || CHAPTER_DEFINITIONS[0];
  const activeQuest = QuestManager.getActiveMainQuest(state);
  const completedObjCount = endingCompleted
    ? activeQuest.objectives.length
    : activeQuest.objectives.filter((obj) => QuestManager.isObjectiveComplete(obj.targetId, state))
        .length;

  const SeasonIcon = SEASON_OPTIONS.find((s) => s.id === season)?.Icon || Flower2;

  const togglePopover = (target: OpenPopover) => {
    setOpenPopover((prev) => (prev === target ? null : target));
  };

  const handleStickStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    stickOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateStick(e.clientX, e.clientY);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stickOriginRef.current) return;
    updateStick(e.clientX, e.clientY);
  };

  const handleStickEnd = () => {
    stickOriginRef.current = null;
    setStickOffset({ x: 0, y: 0 });
    inputBridgeRef.current.moveX = 0;
    inputBridgeRef.current.moveY = 0;
  };

  const updateStick = (cx: number, cy: number) => {
    if (!stickOriginRef.current) return;
    const dx = cx - stickOriginRef.current.x;
    const dy = cy - stickOriginRef.current.y;
    const maxR = 36;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxR, dist);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    setStickOffset({ x: ox, y: oy });
    inputBridgeRef.current.moveX = dist > 6 ? ox / maxR : 0;
    inputBridgeRef.current.moveY = dist > 6 ? oy / maxR : 0;
  };

  if (hudHidden) {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex items-end justify-end p-4">
        <button
          type="button"
          onClick={() => setHudHidden(false)}
          className="pointer-events-auto pondfolk-hud-bar px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F8F1E2] transition-colors"
          title="Show HUD (H)"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Show HUD</span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={hudRootRef}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4"
    >
      {/* Top Row: Slim Location Bar (left) + Compact Dock (right) */}
      <div className="flex items-start justify-between gap-2.5">
        {/* Top-Left: Compact Location + Collapsible Popovers */}
        <div className="relative flex flex-col items-start gap-2">
          <div className="pointer-events-auto pondfolk-hud-bar rounded-xl px-3.5 py-2 flex items-center gap-2.5 sm:gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-serif text-[13.5px] sm:text-sm font-semibold text-[#2E2216] whitespace-nowrap truncate max-w-[155px] sm:max-w-none">
                  {zone.name}
                </span>
                <span className="hidden sm:inline text-[#4A3828]/30" aria-hidden="true">
                  ·
                </span>
                <span className="hidden sm:inline text-[11px] font-medium tabular-nums text-[#6B543F] whitespace-nowrap">
                  Day {dayNumber} · {discoveredBoats.length}/9
                </span>
                <span className="hidden md:inline text-[#4A3828]/30" aria-hidden="true">
                  ·
                </span>
                <span
                  className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium tabular-nums text-[#8F651D] whitespace-nowrap"
                  title="Golden Dewdrops gathered along paths"
                >
                  <Sparkles className="w-3 h-3 text-[#C28A22]" />
                  {collectedDewdrops.length}
                </span>
              </div>
            </div>

            <div className="h-4 w-px bg-[#4A3828]/18 shrink-0" aria-hidden="true" />

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('storyline');
                }}
                aria-label="Open 7-phase storyline chronicle"
                title="Story Chronicle"
                className="inline-flex items-center gap-1 px-2 h-7 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap text-[#5C3A21] hover:bg-[#EBD59E]/75"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#8A5632]" />
                <span className="hidden sm:inline tabular-nums">Story {storyBeat}/55</span>
              </button>

              <button
                type="button"
                onClick={() => togglePopover('quest')}
                aria-expanded={openPopover === 'quest'}
                aria-label="Chapter objectives"
                title="Objectives"
                className={`inline-flex items-center gap-1 px-2 h-7 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  openPopover === 'quest'
                    ? 'bg-[#EBD59E] text-[#2F2115]'
                    : 'text-[#4A3828] hover:bg-[#4A3828]/10'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 text-[#A85332]" />
                <span className="hidden sm:inline tabular-nums">
                  {endingCompleted ? 'Done' : `${completedObjCount}/${activeQuest.objectives.length}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => togglePopover('atmosphere')}
                aria-expanded={openPopover === 'atmosphere'}
                aria-label="Season and time of day"
                title="Season & Time"
                className={`inline-flex items-center gap-1 px-2 h-7 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  openPopover === 'atmosphere'
                    ? 'bg-[#C7DCD6] text-[#1F3733]'
                    : 'text-[#4A3828] hover:bg-[#4A3828]/10'
                }`}
              >
                <SeasonIcon className="w-3.5 h-3.5 text-[#35746C]" />
                <span className="hidden md:inline">{timePhase}</span>
              </button>

              {currentLocation !== 'village' && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenPopover(null);
                    inputBridgeRef.current.teleportToVillage();
                  }}
                  title="Return to Village Square"
                  className="ml-0.5 px-2.5 h-7 rounded-md bg-[#CFDDB8]/85 hover:bg-[#CFDDB8] border border-[#4A3828]/25 text-[11px] font-medium text-[#26351B] cursor-pointer whitespace-nowrap transition-colors"
                >
                  Village
                </button>
              )}
            </div>
          </div>

          {/* Collapsible Objectives Popover */}
          {openPopover === 'quest' && (
            <div className="pointer-events-auto pondfolk-panel rounded-xl p-4 w-72 sm:w-80 space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-2 border-b pondfolk-rule">
                <span className="text-xs font-medium text-[#A85332]">
                  {endingCompleted ? 'Epilogue' : chapterDef.title}
                </span>
                <button
                  type="button"
                  onClick={() => setOpenPopover(null)}
                  aria-label="Close objectives"
                  className="w-6 h-6 rounded-md hover:bg-[#4A3828]/10 flex items-center justify-center text-[#4A3828] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="font-serif text-sm font-semibold text-[#2E2216] leading-snug">
                {endingCompleted ? 'Revisit Pondfolk Keepsakes' : activeQuest.title}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#6A533E] tabular-nums">
                  <span>Paper Boats: {discoveredBoats.length}/9</span>
                  <span className="inline-flex items-center gap-1 text-[#8F651D]">
                    <Sparkles className="w-3 h-3 text-[#C28A22]" />
                    {collectedDewdrops.length}/26 Dewdrops
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E6DAC0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C9942A] transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round((collectedDewdrops.length / 26) * 100))}%` }}
                  />
                </div>
              </div>
              {!endingCompleted && (
                <ul className="space-y-1.5 pt-1">
                  {activeQuest.objectives.map((obj) => {
                    const done = QuestManager.isObjectiveComplete(obj.targetId, state);
                    return (
                      <li
                        key={obj.id}
                        className={`flex items-start gap-2 text-xs leading-snug ${
                          done ? 'text-[#527A34] line-through opacity-80' : 'text-[#3F2F21]'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#527A34] shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-[#B8613E] shrink-0 mt-0.5" />
                        )}
                        <span>{obj.label}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('storyline');
                }}
                className="w-full mt-1 py-1.5 rounded-lg bg-[#EBD59E]/80 hover:bg-[#EBD59E] border border-[#8A5632]/30 text-[11px] font-semibold text-[#2E2216] cursor-pointer transition-colors"
              >
                Open 7-Phase Story ({storyBeat}/55)
              </button>
            </div>
          )}

          {/* Collapsible Season & Time Popover */}
          {openPopover === 'atmosphere' && (
            <div className="pointer-events-auto pondfolk-panel rounded-xl p-3.5 space-y-3 w-[252px]">
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#6A533E]">Season</div>
                <div className="grid grid-cols-4 gap-1 pondfolk-dial-tray p-1" role="group" aria-label="Season selector">
                  {SEASON_OPTIONS.map(({ id, label, Icon }) => {
                    const active = season === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSeason(id)}
                        title={label}
                        aria-pressed={active}
                        className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#F8F1E2] text-[#2E2216] shadow-sm border border-[#4A3828]/25'
                            : 'text-[#6A533E] hover:bg-[#F8F1E2]/50'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#6A533E]">Time of Day</span>
                  <button
                    type="button"
                    onClick={toggleAutoTime}
                    aria-pressed={autoTime}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium border cursor-pointer transition-colors ${
                      autoTime
                        ? 'bg-[#CFDDB8] border-[#4A3828]/35 text-[#26351B]'
                        : 'bg-[#F8F1E2]/70 border-[#4A3828]/18 text-[#6A533E] hover:bg-[#F8F1E2]'
                    }`}
                  >
                    {autoTime ? 'Auto On' : 'Auto Off'}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1 pondfolk-dial-tray p-1" role="group" aria-label="Time of day selector">
                  {TIME_OPTIONS.map(({ phase, value, label, Icon }) => {
                    const active = timePhase === phase && !autoTime;
                    return (
                      <button
                        key={phase}
                        type="button"
                        onClick={() => setTimeOfDay(value)}
                        title={label}
                        aria-pressed={active}
                        className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#F8F1E2] text-[#1F3733] shadow-sm border border-[#4A3828]/25'
                            : 'text-[#6A533E] hover:bg-[#F8F1E2]/50'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5 pt-1 border-t pondfolk-rule">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#6A533E] inline-flex items-center gap-1">
                    <CloudRain className="w-3 h-3 text-[#35746C]" />
                    <span>Weather</span>
                  </span>
                  <button
                    type="button"
                    onClick={toggleAutoWeather}
                    aria-pressed={autoWeather}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium border cursor-pointer transition-colors ${
                      autoWeather
                        ? 'bg-[#CFDDB8] border-[#4A3828]/35 text-[#26351B]'
                        : 'bg-[#F8F1E2]/70 border-[#4A3828]/18 text-[#6A533E] hover:bg-[#F8F1E2]'
                    }`}
                  >
                    {autoWeather ? 'Auto On' : 'Auto Off'}
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-1 pondfolk-dial-tray p-1" role="group" aria-label="Weather selector">
                  {WEATHER_OPTIONS.map((w) => {
                    const active = weather === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setWeather(w.id)}
                        title={w.description}
                        aria-pressed={active}
                        className={`py-1 rounded-md text-[9px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#F8F1E2] text-[#1F3733] shadow-sm border border-[#4A3828]/25'
                            : 'text-[#6A533E] hover:bg-[#F8F1E2]/50'
                        }`}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Streamlined Navigation & Utility Dock */}
        <div className="relative flex flex-col items-end gap-2">
          <div className="pointer-events-auto pondfolk-hud-bar rounded-xl p-1 flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                setActiveModal('world_map');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#E6C1AE]/55 cursor-pointer transition-colors whitespace-nowrap"
              title="World Map (M)"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#8A462C]" />
              <span className="hidden sm:inline">Map</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                setActiveModal('lost_atlas');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#C7DCD6]/65 cursor-pointer transition-colors whitespace-nowrap"
              title="Lost Atlas (J)"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#2E625B]" />
              <span className="hidden sm:inline">Atlas</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                setActiveModal('mailbox');
              }}
              className="relative inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#EBD59E]/55 cursor-pointer transition-colors whitespace-nowrap"
              title="Postbox"
            >
              <Mail className="w-3.5 h-3.5 text-[#A85332]" />
              <span className="hidden sm:inline">Post</span>
              {unreadMailCount > 0 && (
                <span className="text-[11px] font-semibold text-[#A85332] tabular-nums">
                  {unreadMailCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                setActiveModal('inventory');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#CFDDB8]/60 cursor-pointer transition-colors whitespace-nowrap"
              title="Satchel"
            >
              <Package className="w-3.5 h-3.5 text-[#4E7532]" />
              <span className="hidden md:inline">Bag</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                setActiveModal('detective_board');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#E6C1AE]/55 cursor-pointer transition-colors whitespace-nowrap"
              title="Detective Board"
            >
              <Pin className="w-3.5 h-3.5 text-[#A84A3A]" />
              <span className="hidden lg:inline">Board</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                setActiveModal('wardrobe');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#EBD59E]/60 cursor-pointer transition-colors whitespace-nowrap"
              title="Outfits"
            >
              <Shirt className="w-3.5 h-3.5 text-[#8A6128]" />
              <span className="hidden xl:inline">Outfits</span>
            </button>

            <div className="h-4 w-px bg-[#4A3828]/18 mx-0.5 shrink-0" aria-hidden="true" />

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
              title={soundEnabled ? 'Mute sound' : 'Enable sound'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#4A3828] hover:bg-[#4A3828]/10 cursor-pointer transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#A85332]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#755F4B]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => togglePopover('menu')}
              aria-expanded={openPopover === 'menu'}
              aria-label="More options"
              title="Menu"
              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg cursor-pointer transition-colors ${
                openPopover === 'menu' || openPopover === 'keys'
                  ? 'bg-[#EBD59E] text-[#2F2115]'
                  : 'text-[#3B2B1E] hover:bg-[#4A3828]/10'
              }`}
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Sleek Consolidated Menu Dropdown */}
          {openPopover === 'menu' && (
            <div className="pointer-events-auto pondfolk-panel rounded-xl p-1.5 w-52 max-h-[75vh] overflow-y-auto flex flex-col gap-0.5">
              <div className="px-3 pt-1.5 pb-0.5 font-serif text-[11px] font-semibold italic text-[#7A6148]">
                Village Life
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('storyline');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#8A5632]" />
                <span>Story Chronicle ({storyBeat}/55)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('album');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Stamp className="w-3.5 h-3.5 text-[#9D562C]" />
                <span>Album & Friends</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('detective_board');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Pin className="w-3.5 h-3.5 text-[#A84A3A]" />
                <span>Detective Board</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('house_custom');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Home className="w-3.5 h-3.5 text-[#4E7532]" />
                <span>Decorate Cottage</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('wardrobe');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Shirt className="w-3.5 h-3.5 text-[#8A6128]" />
                <span>Outfits</span>
              </button>

              <div className="my-1 border-t pondfolk-rule" />
              <div className="px-3 pt-1 pb-0.5 font-serif text-[11px] font-semibold italic text-[#7A6148]">
                Mini-Games
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('fishing');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Fish className="w-3.5 h-3.5 text-[#2E6F67]" />
                <span>Pond Fishing</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('gardening');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Flower2 className="w-3.5 h-3.5 text-[#4E7532]" />
                <span>Gardening</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('baking');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Flame className="w-3.5 h-3.5 text-[#C26234]" />
                <span>Bramble’s Bakery</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('parcel_delivery');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#A85332]" />
                <span>{activeParcel ? 'Active Parcel!' : 'Parcel Delivery'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('cipher_puzzle');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#5A7B48]" />
                <span>Cipher Puzzle</span>
              </button>

              <div className="my-1 border-t pondfolk-rule" />
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  inputBridgeRef.current.resetCameraView?.();
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#35746C]" />
                <span>Reset View</span>
              </button>
              <button
                type="button"
                onClick={() => setOpenPopover('keys')}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Keyboard className="w-3.5 h-3.5 text-[#6A533E]" />
                <span>Controls</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setHudHidden(true);
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <EyeOff className="w-3.5 h-3.5 text-[#6A533E]" />
                <span>Hide HUD</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setActiveModal('settings');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-[#6A533E]" />
                <span>Settings & Save</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  openMainMenu();
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/8 cursor-pointer text-left transition-colors"
              >
                <Home className="w-3.5 h-3.5 text-[#A85332]" />
                <span>Title Screen</span>
              </button>
            </div>
          )}

          {/* Optional Compact Controls Guide */}
          {openPopover === 'keys' && (
            <div className="pointer-events-auto pondfolk-panel rounded-xl p-3.5 w-60 space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b pondfolk-rule">
                <span className="text-xs font-semibold text-[#2E2216]">Controls</span>
                <button
                  type="button"
                  onClick={() => setOpenPopover(null)}
                  aria-label="Close controls guide"
                  className="w-6 h-6 rounded-md hover:bg-[#4A3828]/10 flex items-center justify-center text-[#4A3828] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <dl className="space-y-1.5 text-[11px]">
                {SHORTCUTS.map((s) => (
                  <div key={s.key} className="flex items-center justify-between gap-2">
                    <dt className="text-[#6A533E]">{s.action}</dt>
                    <dd className="font-mono text-[10px] font-medium text-[#2E2216] bg-[#EAE0C8] px-1.5 py-0.5 rounded whitespace-nowrap">
                      {s.key}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Mobile Thumbstick + Minimal Action Cluster */}
      <div className="flex items-end justify-between gap-3">
        <div
          onPointerDown={handleStickStart}
          onPointerMove={handleStickMove}
          onPointerUp={handleStickEnd}
          onPointerCancel={handleStickEnd}
          role="application"
          aria-label="Movement thumbstick"
          className="pointer-events-auto lg:hidden w-24 h-24 rounded-full pondfolk-joystick-well flex items-center justify-center touch-none"
        >
          <div
            className="w-10 h-10 rounded-full bg-[#CFDDB8] border border-[#4A3828]/60 shadow-[inset_0_1px_0_rgba(255,250,238,0.6),0_2px_4px_rgba(44,30,18,0.2)] transition-transform duration-75"
            style={{ transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)` }}
          />
        </div>

        <div className="pointer-events-auto ml-auto flex items-center gap-2">
          {nearest && (
            <button
              type="button"
              onClick={() => inputBridgeRef.current.triggerInteract()}
              className="pondfolk-btn-honey px-4 h-10 text-xs sm:text-[13px] whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <span>{nearest.label}</span>
              <span className="hidden sm:inline text-[10px] opacity-65 font-mono">E</span>
            </button>
          )}

          <div className="pondfolk-hud-bar rounded-xl p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => inputBridgeRef.current.triggerRibbit()}
              className="px-3 h-8 rounded-lg text-xs font-medium text-[#1F3733] hover:bg-[#C7DCD6]/80 cursor-pointer transition-colors whitespace-nowrap"
            >
              Ribbit
            </button>
            <button
              type="button"
              onClick={() => inputBridgeRef.current.triggerHop()}
              className="px-3.5 h-8 rounded-lg text-xs font-semibold bg-[#CFDDB8]/90 hover:bg-[#CFDDB8] text-[#26351B] cursor-pointer transition-colors whitespace-nowrap"
            >
              Hop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
