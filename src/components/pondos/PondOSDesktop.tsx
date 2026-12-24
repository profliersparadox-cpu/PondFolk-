import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  CloudSun,
  Gift,
  Luggage,
  MailOpen,
  Menu,
  Palette,
  Pin,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NpcId } from '../../data/storyData';
import { useGameState } from '../../context/GameStateContext';
import { getNpcPortraitAsset, IMAGE_ASSETS } from '../../data/imageAssets';
import {
  DEFAULT_PONDOS_PREFS,
  PONDOS_APPS,
  PONDOS_PREFS_KEY,
  PONDOS_THEME_WALLPAPERS,
  PONDOS_WALLPAPERS,
  PondAppId,
  PondOSPrefs,
  WindowState,
} from './types';
import { PondWindow } from './PondWindow';
import { PondAppIcon } from './PondIcon';
import { PondOSMenuModal } from './PondOSMenuModal';
import { PondMapApp } from './apps/PondMapApp';
import { ResidentsApp } from './apps/ResidentsApp';
import { PostboxApp } from './apps/PostboxApp';
import { POSTBOX_LETTERS } from './apps/postboxData';
import { PondGazetteApp } from './apps/PondGazetteApp';
import { LibraryApp } from './apps/LibraryApp';
import { DetectiveFilesApp } from './apps/DetectiveFilesApp';
import { VillageEventsApp } from './apps/VillageEventsApp';
import { MemoryAlbumApp } from './apps/MemoryAlbumApp';
import { JasbeanWorkshopApp } from './apps/JasbeanWorkshopApp';
import { BulletinBoardApp } from './apps/BulletinBoardApp';
import { AchievementsApp } from './apps/AchievementsApp';
import { usePondEvidence } from './PondEvidenceContext';
import { usePondStory } from './PondStoryContext';
import { ACHIEVEMENTS_CATALOG, usePondMailAch } from './PondMailAchContext';
import { STORYLINE_ACTS } from './storylineActs';
import {
  CottageDeskFolderApp,
  KeepsakesFolderApp,
  SecretFilesFolderApp,
} from './FolderApps';
import { RecycleBinApp, SuspiciousDraftsFolderApp } from './RecycleBinApp';

function createInitialWindows(): Record<PondAppId, WindowState> {
  const rec = {} as Record<PondAppId, WindowState>;
  PONDOS_APPS.forEach((app, idx) => {
    rec[app.id] = {
      id: app.id,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 10 + idx,
      x: app.defaultPos.x,
      y: app.defaultPos.y,
      w: app.defaultSize.w,
      h: app.defaultSize.h,
    };
  });
  return rec;
}

export const PondOSDesktop: React.FC = () => {
  const {
    playerName,
    season,
    timePhase,
    weather,
    dayNumber,
    storyBeat,
    soundEnabled,
    toggleSound,
    discoveredBoats,
    solvedDeductions,
    collectedExtras,
    activeModal,
    setActiveModal,
    triggerBirthdayFinale,
    pushToast,
    showMainMenu,
    closeMainMenu,
  } = useGameState();
  const { evidence, solvedTheories } = usePondEvidence();
  const { currentAct, actDef, setAct, advanceAct } = usePondStory();
  const { unlockedAchievementIds, unseenAwardCount, unreadSentReplies } = usePondMailAch();
  const [composeRequest, setComposeRequest] = useState<{
    toId?: NpcId;
    attachmentLabel?: string;
    nonce: number;
  } | null>(null);

  const [prefs, setPrefs] = useState<PondOSPrefs>(() => {
    try {
      const raw = window.localStorage.getItem(PONDOS_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_PONDOS_PREFS,
          ...parsed,
          contraptions: {
            ...DEFAULT_PONDOS_PREFS.contraptions,
            ...(parsed.contraptions || {}),
          },
        };
      }
    } catch {
      // Ignore storage failures
    }
    return DEFAULT_PONDOS_PREFS;
  });

  const [windows, setWindows] = useState<Record<PondAppId, WindowState>>(createInitialWindows);
  const [selectedIcon, setSelectedIcon] = useState<PondAppId | null>(null);
  const [iconPositions, setIconPositions] = useState<Partial<Record<PondAppId, { x: number; y: number }>>>(() => {
    try {
      const raw = window.localStorage.getItem('pondos_icon_pos_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // Ignore storage failures
    }
    return {};
  });
  const iconDragRef = useRef<{
    id: PondAppId;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [buddyOpen, setBuddyOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const topZRef = useRef(30);
  const welcomedRef = useRef(false);

  // Persist draggable desktop icon positions
  useEffect(() => {
    try {
      window.localStorage.setItem('pondos_icon_pos_v1', JSON.stringify(iconPositions));
    } catch {
      // Ignore storage failures
    }
  }, [iconPositions]);

  // Persist PondOS prefs
  useEffect(() => {
    try {
      window.localStorage.setItem(PONDOS_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage failures
    }
  }, [prefs]);

  // Live taskbar clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Preload all village scene wallpapers gently in the background so switching is instant
  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    const timer = window.setTimeout(() => {
      PONDOS_WALLPAPERS.forEach((wp) => {
        if (!PONDOS_THEME_WALLPAPERS.includes(wp.id)) {
          const im = new Image();
          im.decoding = 'async';
          im.src = IMAGE_ASSETS[wp.id];
          imgs.push(im);
        }
      });
    }, 300);
    return () => {
      window.clearTimeout(timer);
      imgs.length = 0;
    };
  }, []);

  // Ensure game session starts directly on PondOS desktop; open Menu if requested
  useEffect(() => {
    if (showMainMenu) {
      closeMainMenu();
      setActiveModal(null);
      setMenuOpen(true);
    }
  }, [showMainMenu, closeMainMenu, setActiveModal]);

  // Gentle welcome desktop notification once arrival card is dismissed
  useEffect(() => {
    if (!prefs.welcomeDismissed || welcomedRef.current) return;
    welcomedRef.current = true;
    const t = window.setTimeout(() => {
      pushToast(
        `Welcome from Biscuit Cotton, ${playerName}!`,
        'Yoda left a welcome note and one mysterious envelope in your Postbox.'
      );
    }, 450);
    return () => window.clearTimeout(t);
  }, [prefs.welcomeDismissed, playerName, pushToast]);

  // Allow dismissing the arrival welcome card with Escape
  useEffect(() => {
    if (prefs.welcomeDismissed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPrefs((prev) => ({ ...prev, welcomeDismissed: true }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prefs.welcomeDismissed]);

  const updatePrefs = (patch: Partial<PondOSPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const openApp = (id: PondAppId) => {
    setStartOpen(false);
    setNotifOpen(false);
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setWindows((prev) => {
      const cur = prev[id];
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
      const w = Math.min(cur.w, Math.max(360, vw - 16));
      const h = Math.min(cur.h, Math.max(260, vh - 66));
      const safeX = Math.max(8, Math.min(Math.max(8, vw - w - 8), cur.x));
      const safeY = Math.max(8, Math.min(Math.max(8, vh - h - 56), cur.y));
      return {
        ...prev,
        [id]: {
          ...cur,
          isOpen: true,
          isMinimized: false,
          zIndex: nextZ,
          x: safeX,
          y: safeY,
          w,
          h,
        },
      };
    });
  };

  const resetIconPositions = () => {
    setIconPositions({});
    try {
      window.localStorage.removeItem('pondos_icon_pos_v1');
    } catch {
      // Ignore
    }
  };

  const cycleThemeWallpaper = () => {
    const idx = PONDOS_THEME_WALLPAPERS.indexOf(prefs.wallpaper);
    const nextId = PONDOS_THEME_WALLPAPERS[(idx + 1) % PONDOS_THEME_WALLPAPERS.length];
    updatePrefs({ wallpaper: nextId });
  };

  // Bridge modal requests (e.g., from BirthdayCinematic "Open Memory Scrapbook")
  useEffect(() => {
    if (!activeModal) return;
    if (activeModal === 'lost_atlas' || activeModal === 'album') {
      openApp('album');
      setActiveModal(null);
    } else if (activeModal === 'storyline') {
      setActiveModal(null);
    } else if (activeModal === 'world_map') {
      openApp('pondmap');
      setActiveModal(null);
    } else if (activeModal === 'detective_board') {
      openApp('detective');
      setActiveModal(null);
    } else if (activeModal === 'mailbox') {
      openApp('postbox');
      setActiveModal(null);
    } else if (activeModal === 'cricket_game' || activeModal === 'gardening' || activeModal === 'baking' || activeModal === 'fishing') {
      openApp('events');
      setActiveModal(null);
    } else if (activeModal === 'cipher_puzzle' || activeModal === 'house_custom') {
      openApp('workshop');
      setActiveModal(null);
    }
  }, [activeModal, setActiveModal]);

  const focusWindow = (id: PondAppId) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], zIndex: nextZ },
    }));
  };

  const closeWindow = (id: PondAppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false, isMaximized: false },
    }));
  };

  const minimizeWindow = (id: PondAppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
  };

  const toggleMaximize = (id: PondAppId) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized, zIndex: nextZ },
    }));
  };

  const moveWindow = (id: PondAppId, x: number, y: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], x, y },
    }));
  };

  const resizeWindow = (id: PondAppId, w: number, h: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], w, h },
    }));
  };

  const openList = useMemo(
    () => PONDOS_APPS.filter((a) => windows[a.id].isOpen),
    [windows]
  );

  const activeWindowId = useMemo(() => {
    const visible = openList.filter((a) => !windows[a.id].isMinimized);
    if (visible.length === 0) return null;
    return visible.reduce((best, cur) =>
      windows[cur.id].zIndex > windows[best.id].zIndex ? cur : best
    ).id;
  }, [openList, windows]);

  const unreadPostbox = useMemo(() => {
    return POSTBOX_LETTERS.filter((l) => {
      const unlocked = l.isFinalInvite
        ? currentAct >= 7 || storyBeat >= 44
        : currentAct >= (l.minAct ?? 1);
      return unlocked && !prefs.readPostboxIds.includes(l.id);
    }).length;
  }, [prefs.readPostboxIds, currentAct, storyBeat]);

  const birthdayUnlocked =
    currentAct >= 7 ||
    solvedTheories.length >= 3 ||
    storyBeat >= 44;

  const currentThemeLabel = useMemo(() => {
    const found = PONDOS_WALLPAPERS.find((w) => w.id === prefs.wallpaper);
    return found?.theme || 'Theme';
  }, [prefs.wallpaper]);

  const atmosphericTint =
    timePhase === 'Starlight'
      ? 'bg-[#13202D]/46'
      : timePhase === 'Dusk'
      ? 'bg-[#7A4424]/22'
      : timePhase === 'Morning'
      ? 'bg-[#F5E1B8]/12'
      : 'bg-transparent';

  const openComposeTo = (toId?: NpcId, attachmentLabel?: string) => {
    setComposeRequest({ toId, attachmentLabel, nonce: Date.now() });
    openApp('postbox');
  };

  const renderAppBody = (id: PondAppId) => {
    switch (id) {
      case 'pondmap':
        return <PondMapApp onOpenApp={openApp} />;
      case 'residents':
        return <ResidentsApp onComposeTo={(npcId) => openComposeTo(npcId)} />;
      case 'postbox':
        return (
          <PostboxApp
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onOpenApp={openApp}
            composeRequest={composeRequest}
          />
        );
      case 'gazette':
        return (
          <PondGazetteApp
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onOpenApp={openApp}
          />
        );
      case 'library':
        return <LibraryApp onOpenApp={openApp} />;
      case 'detective':
        return <DetectiveFilesApp onOpenApp={openApp} />;
      case 'events':
        return <VillageEventsApp prefs={prefs} onUpdatePrefs={updatePrefs} onOpenApp={openApp} />;
      case 'album':
        return <MemoryAlbumApp onOpenApp={openApp} />;
      case 'workshop':
        return <JasbeanWorkshopApp prefs={prefs} onUpdatePrefs={updatePrefs} onOpenApp={openApp} />;
      case 'bulletin':
        return <BulletinBoardApp onOpenApp={openApp} />;
      case 'achievements':
        return (
          <AchievementsApp
            onOpenApp={openApp}
            onComposeTo={(npcId) => openComposeTo(npcId)}
          />
        );
      case 'folder_keepsakes':
        return (
          <KeepsakesFolderApp
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onOpenApp={openApp}
            onAttachToLetter={(label) => openComposeTo(undefined, label)}
          />
        );
      case 'folder_secrets':
        return (
          <SecretFilesFolderApp
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onOpenApp={openApp}
          />
        );
      case 'folder_cottage':
        return (
          <CottageDeskFolderApp
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onOpenApp={openApp}
            onResetIcons={resetIconPositions}
            onOpenMenu={() => setMenuOpen(true)}
          />
        );
      case 'folder_act6_secrets':
        return <SuspiciousDraftsFolderApp onOpenApp={openApp} />;
      case 'recycle_bin':
        return <RecycleBinApp onOpenApp={openApp} />;
      default:
        return null;
    }
  };

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none bg-[#2C2119]"
      onPointerDown={() => {
        setStartOpen(false);
        setNotifOpen(false);
        setBuddyOpen(false);
      }}
    >
      {/* Pre-decoded Stacked Wallpaper Theme Layers (Instant 0ms Theme Switching!) */}
      {PONDOS_THEME_WALLPAPERS.map((wpId) => {
        const isCurrent = prefs.wallpaper === wpId;
        return (
          <img
            key={wpId}
            src={IMAGE_ASSETS[wpId]}
            alt=""
            decoding="sync"
            draggable={false}
            style={{
              opacity: isCurrent ? 1 : 0,
              zIndex: isCurrent ? 1 : 0,
              transform: `translateZ(0) scale(${wpId !== 'bgVillageDay' ? 1.08 : 1.02})`,
            }}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
          />
        );
      })}
      {!PONDOS_THEME_WALLPAPERS.includes(prefs.wallpaper) && (
        <img
          src={IMAGE_ASSETS[prefs.wallpaper]}
          alt="PondOS desktop wallpaper"
          decoding="sync"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-[1] w-full h-full object-cover scale-[1.02]"
        />
      )}
      <div className={`pointer-events-none absolute inset-0 z-[1] transition-colors duration-200 ${atmosphericTint}`} />
      <div className="pointer-events-none absolute inset-0 z-[1] pondfolk-paper-grain" />
      <div className="pointer-events-none absolute inset-0 z-[1] pondfolk-bookplate-edge" />

      {/* Drifting Soft Storybook Clouds */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-44 overflow-hidden opacity-45">
        <div
          style={{ '--cloud-dur': '76s', '--cloud-delay': '-12s', top: '16px' } as React.CSSProperties}
          className="pondos-cloud absolute left-0 w-44 h-12 rounded-full bg-[#FFF9EB]/65 blur-[2px]"
        />
        <div
          style={{ '--cloud-dur': '96s', '--cloud-delay': '-44s', top: '62px' } as React.CSSProperties}
          className="pondos-cloud absolute left-0 w-56 h-10 rounded-full bg-[#FAF1D8]/55 blur-[3px]"
        />
      </div>

      {/* Gently Floating Watercolor Leaves */}
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {[
          { left: '14%', dur: '19s', delay: '-3s', color: '#86B067' },
          { left: '38%', dur: '23s', delay: '-11s', color: '#D9A84E' },
          { left: '66%', dur: '21s', delay: '-7s', color: '#C97B55' },
          { left: '84%', dur: '25s', delay: '-15s', color: '#7FA86A' },
        ].map((lf, i) => (
          <svg
            key={i}
            viewBox="0 0 20 20"
            style={
              {
                left: lf.left,
                '--leaf-dur': lf.dur,
                '--leaf-delay': lf.delay,
              } as React.CSSProperties
            }
            className="pondos-leaf absolute top-0 w-4 h-4"
          >
            <path
              d="M3 16C3 9 8 4 17 3C16 12 11 17 3 16Z"
              fill={lf.color}
              stroke="#3B2B1E"
              strokeWidth="0.9"
              opacity="0.82"
            />
          </svg>
        ))}
      </div>

      {/* Soft Rain Streaks When Weather Is Rain */}
      {weather === 'rain' && (
        <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden opacity-45">
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              style={
                {
                  left: `${(i * 4.7) % 100}%`,
                  '--rain-dur': `${0.85 + (i % 4) * 0.16}s`,
                  '--rain-delay': `${-(i * 0.19)}s`,
                } as React.CSSProperties
              }
              className="pondos-raindrop absolute -top-10 w-[1.5px] h-8 bg-[#DAE8EC]/80 rounded-full rotate-[10deg]"
            />
          ))}
        </div>
      )}

      {/* Subtle Ambient Firefly Particles (Starlight or Glasshouse Glow theme) */}
      {(weather === 'fireflies' ||
        prefs.contraptions.fireflyJar ||
        timePhase === 'Starlight' ||
        prefs.wallpaper === 'eraFutureBotanical') && (
        <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 19 + 7) % 94}%`,
                top: `${(i * 29 + 11) % 82}%`,
                animationDelay: `${i * 0.45}s`,
              }}
              className="absolute w-2 h-2 rounded-full bg-[#FFE89C] shadow-[0_0_12px_4px_rgba(255,222,120,0.65)] animate-pulse"
            />
          ))}
        </div>
      )}

      {/* PondOS Teacup Desk Buddy (Integrated Cozy Story Companion) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed bottom-[56px] right-4 z-[6] hidden sm:flex flex-col items-end gap-2"
      >
        {buddyOpen && (
          <div className="pondos-bubble-pop relative w-[244px] rounded-2xl bg-[#FFF8E8]/97 border-2 border-[#4A3828]/50 p-3 shadow-[0_12px_28px_rgba(24,16,8,0.28),inset_0_0_0_2px_rgba(255,252,244,0.85)] space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase font-bold text-[#3F6B43] tracking-wide">
                  Pip · Desk Buddy
                </div>
                <div className="font-serif font-bold text-xs text-[#2C2119] leading-tight">
                  {actDef.code}: {actDef.title}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close buddy tip"
                onClick={() => setBuddyOpen(false)}
                className="w-5 h-5 rounded-full bg-[#EFE2C4] hover:bg-[#E1CFA8] flex items-center justify-center text-[#4A3828] shrink-0 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <p className="font-serif text-[11px] text-[#3B2B1E] leading-snug">
              {actDef.objective}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setBuddyOpen(false);
                  openApp(actDef.targetApp);
                }}
                className="flex-1 py-1 px-2 rounded-lg bg-[#3F6B43] hover:bg-[#315434] text-[#FFF9EB] text-[10px] font-semibold cursor-pointer truncate"
              >
                Open {actDef.targetAppLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBuddyOpen(false);
                  openApp('bulletin');
                }}
                className="px-2 py-1 rounded-lg bg-[#F4E3DE] border border-[#8B2E22]/30 text-[10px] font-semibold text-[#7A261B] hover:bg-[#ECCFC7] cursor-pointer"
              >
                Board
              </button>
            </div>
            <span className="absolute -bottom-2 right-7 w-4 h-4 rotate-45 bg-[#FFF8E8] border-r-2 border-b-2 border-[#4A3828]/50" />
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setBuddyOpen((v) => !v);
            setStartOpen(false);
            setNotifOpen(false);
          }}
          title="Ask Pip your PondOS Desk Buddy for a cozy Task hint!"
          className="group relative w-[74px] h-[74px] rounded-full bg-[#FAF3E3]/95 border-2 border-[#4A3828]/50 shadow-[0_8px_22px_rgba(24,16,8,0.3),inset_0_0_0_3px_rgba(255,252,244,0.85)] overflow-hidden flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
        >
          <img
            src={IMAGE_ASSETS.pondDeskBuddy}
            alt="Pip the teacup frog PondOS Desk Buddy"
            draggable={false}
            className="pondos-buddy-breathe w-[68px] h-[68px] object-contain mix-blend-multiply contrast-[1.04] scale-[1.06]"
          />
          {!buddyOpen && (
            <span className="absolute top-1.5 right-1.5 w-3 h-3 rounded-full bg-[#E9A83B] border-2 border-[#FFF9EB] shadow-sm" />
          )}
        </button>
      </div>

      {/* Top-Right OS Objective & Storyline Desk Widget (Desktop only) */}
      <div className="hidden lg:flex flex-col gap-2 absolute top-4 right-4 z-[2] w-[262px] pointer-events-auto">
        <div className="relative pondfolk-hud-bar rounded-xl p-3 space-y-2">
          {/* Decorative corner ribbons appearing gradually as memories are collected */}
          {collectedExtras.length > 0 && (
            <span className="pondfolk-tape-sage w-12 h-3 -rotate-6 absolute -top-1.5 left-4 pointer-events-none rounded-xs" />
          )}
          {(currentAct >= 4 || discoveredBoats.length >= 2) && (
            <span className="pondfolk-tape-gold w-12 h-3 rotate-6 absolute -top-1.5 right-4 pointer-events-none rounded-xs" />
          )}
          <div className="flex items-center justify-between text-[10px] font-mono uppercase text-[#6A533E]">
            <span className="font-bold text-[#8B2E22]">{actDef.code} · {actDef.title}</span>
            <button
              type="button"
              onClick={() => openApp('achievements')}
              className="inline-flex items-center gap-0.5 tabular-nums text-[#7A5416] hover:underline cursor-pointer font-bold"
              title="Open Achievements"
            >
              <Award className="w-3 h-3" />
              {unlockedAchievementIds.length}/{ACHIEVEMENTS_CATALOG.length}
            </button>
          </div>
          <div className="h-1.5 rounded-full bg-[#E5D7BC] overflow-hidden">
            <div
              className="h-full bg-[#3F6B43] transition-all duration-300"
              style={{ width: `${Math.max(12, Math.round(((currentAct - 1) / 7) * 100))}%` }}
            />
          </div>
          <p className="text-[11px] font-serif text-[#2C2119] leading-snug">
            {actDef.objective}
          </p>
          <div className="space-y-1">
            {actDef.quickSteps.map((step, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => openApp(step.app)}
                className="w-full text-left px-2 py-1 rounded bg-[#FFF9EB]/90 border border-[#4A3828]/20 hover:bg-[#ECD498]/70 text-[10px] font-serif text-[#2C2119] flex items-center justify-between gap-1 cursor-pointer"
              >
                <span className="truncate">{idx + 1}. {step.label}</span>
                <span className="text-[#3F6B43] font-mono shrink-0">→</span>
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => openApp(actDef.targetApp)}
              className="flex-1 py-1.5 px-2 rounded-md bg-[#3F6B43] hover:bg-[#325735] text-[#FFF9EB] text-[10px] font-semibold cursor-pointer truncate"
            >
              {actDef.targetAppLabel} →
            </button>
            {currentAct < 8 && (
              <button
                type="button"
                onClick={advanceAct}
                title="Advance to next Task"
                className="px-2 py-1.5 rounded-md bg-[#FAF1D8] border border-[#4A3828]/30 text-[10px] font-mono font-bold text-[#4A3828] hover:bg-[#ECD498] cursor-pointer"
              >
                Next
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => openApp('bulletin')}
              className="py-1 px-2 rounded-md bg-[#F4E3DE] border border-[#8B2E22]/35 text-[10px] font-mono font-bold text-[#7A261B] hover:bg-[#EDD0C8] inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Pin className="w-3 h-3" /> Board ({evidence.length})
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="py-1 px-2 rounded-md bg-[#FAF1D8] border border-[#4A3828]/30 text-[10px] font-mono font-bold text-[#3B2B1E] hover:bg-[#ECD498]/70 inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Menu className="w-3 h-3" /> Menu
            </button>
          </div>
          {(birthdayUnlocked || currentAct >= 8) && (
            <button
              type="button"
              onClick={triggerBirthdayFinale}
              className="pondfolk-btn-honey w-full py-1.5 text-[11px] inline-flex items-center justify-center gap-1.5"
            >
              <Gift className="w-3.5 h-3.5" /> Attend Birthday Clearing!
            </button>
          )}
        </div>
      </div>

      {/* Freely Draggable Whimsical Desktop Icons */}
      <div
        className="relative z-[3] w-full h-[calc(100vh-50px)] overflow-hidden"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) setSelectedIcon(null);
        }}
      >
        {PONDOS_APPS.filter((app) => {
          if (app.id === 'folder_act6_secrets') {
            return currentAct >= 6 || storyBeat >= 34;
          }
          return true;
        }).map((app, index) => {
          const isSelected = selectedIcon === app.id;
          const badge =
            app.id === 'postbox' && unreadPostbox + unreadSentReplies > 0
              ? unreadPostbox + unreadSentReplies
              : app.id === 'achievements' && unseenAwardCount > 0
              ? unseenAwardCount
              : app.id === 'detective' && currentAct >= 2 && solvedDeductions.length < 4
              ? 4 - solvedDeductions.length
              : app.id === 'bulletin' && evidence.length > 0
              ? evidence.length
              : 0;

          const col = Math.floor(index / 5);
          const row = index % 5;
          const pos = iconPositions[app.id] ?? {
            x: 18 + col * 98,
            y: 16 + row * 98,
          };

          return (
            <button
              key={app.id}
              type="button"
              style={{ left: pos.x, top: pos.y }}
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelectedIcon(app.id);
                iconDragRef.current = {
                  id: app.id,
                  pointerId: e.pointerId,
                  startX: e.clientX,
                  startY: e.clientY,
                  originX: pos.x,
                  originY: pos.y,
                  moved: false,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const d = iconDragRef.current;
                if (!d || d.id !== app.id || d.pointerId !== e.pointerId) return;
                const dx = e.clientX - d.startX;
                const dy = e.clientY - d.startY;
                if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                  d.moved = true;
                }
                if (!d.moved) return;
                const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
                const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
                const nx = Math.max(8, Math.min(vw - 98, d.originX + dx));
                const ny = Math.max(8, Math.min(vh - 144, d.originY + dy));
                setIconPositions((prev) => ({ ...prev, [app.id]: { x: nx, y: ny } }));
              }}
              onPointerUp={(e) => {
                const d = iconDragRef.current;
                if (!d || d.id !== app.id || d.pointerId !== e.pointerId) return;
                const wasDrag = d.moved;
                iconDragRef.current = null;
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                } catch {
                  // Ignore
                }
                if (!wasDrag && typeof window !== 'undefined' && window.innerWidth < 768) {
                  openApp(app.id);
                }
              }}
              onDoubleClick={() => openApp(app.id)}
              className={`group absolute w-[90px] py-2 px-1.5 rounded-xl flex flex-col items-center gap-1.5 cursor-grab active:cursor-grabbing border touch-none ${
                isSelected
                  ? 'bg-[#FAF1D8]/85 border-[#FFF9EB] shadow-[0_6px_16px_rgba(24,16,8,0.28)] z-[4]'
                  : 'bg-transparent border-transparent hover:bg-[#FAF1D8]/45 hover:border-[#FFF9EB]/65'
              }`}
              title={`Drag to arrange · Double-click to open ${app.title}`}
            >
              {badge > 0 && (
                <span className="absolute top-0.5 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A83A28] text-[#FFF9EB] text-[10px] font-mono font-bold border border-[#FFF9EB] flex items-center justify-center shadow z-10">
                  {badge}
                </span>
              )}
              <span className="pondos-stamp-icon relative w-[60px] h-[60px] rounded-2xl overflow-hidden bg-[#FAF3E3] border-2 border-[#3A2B1D]/70 transition-transform group-hover:-translate-y-1 group-hover:scale-[1.04]">
                <PondAppIcon id={app.id} alt={app.title} zoom={1.18} />
                <span className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_0_1px_rgba(255,252,244,0.65)]" />
              </span>
              <span className="text-[11px] font-serif font-bold leading-tight text-center text-[#2C2119] bg-[#FAF1D8]/94 border border-[#4A3828]/40 px-2 py-0.5 rounded-md shadow-[0_2px_6px_rgba(24,16,8,0.28)] max-w-full truncate">
                {app.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hint badge bottom-left above taskbar when no windows open */}
      {openList.length === 0 && (
        <div className="pointer-events-none fixed bottom-16 left-4 z-[4] hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2C2119]/80 text-[#FAF1D8] text-[11px] border border-[#FFF9EB]/25 shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-[#F4D078]" />
          Drag apps to rearrange · Double-click to open!
        </div>
      )}

      {/* Floating Draggable Windows */}
      {PONDOS_APPS.map((app) => {
        const win = windows[app.id];
        const badgeText =
          app.id === 'achievements'
            ? `${unlockedAchievementIds.length}/${ACHIEVEMENTS_CATALOG.length} Earned`
            : app.id === 'detective'
            ? `${solvedDeductions.length}/4 Solved`
            : app.id === 'bulletin'
            ? `${evidence.length} Pinned`
            : app.id === 'postbox' && unreadPostbox + unreadSentReplies > 0
            ? `${unreadPostbox + unreadSentReplies} New`
            : undefined;
        return (
          <PondWindow
            key={app.id}
            meta={app}
            win={win}
            icon={<PondAppIcon id={app.id} zoom={1.22} />}
            isActive={activeWindowId === app.id}
            onFocus={() => focusWindow(app.id)}
            onClose={() => closeWindow(app.id)}
            onMinimize={() => minimizeWindow(app.id)}
            onToggleMaximize={() => toggleMaximize(app.id)}
            onMove={(x, y) => moveWindow(app.id, x, y)}
            onResize={(w, h) => resizeWindow(app.id, w, h)}
            badgeText={badgeText}
          >
            {renderAppBody(app.id)}
          </PondWindow>
        );
      })}

      {/* Start / Pond Launcher Menu */}
      {startOpen && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed bottom-14 left-2.5 z-[9995] w-[300px] sm:w-[340px] rounded-xl pondfolk-panel p-3 space-y-2.5"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[#4A3828]/20">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#FAF3E3] border-2 border-[#4A3828]/40 shrink-0 flex items-center justify-center shadow-xs">
                <img
                  src={IMAGE_ASSETS.pondDeskBuddy}
                  alt="PondOS"
                  className="w-9 h-9 object-contain mix-blend-multiply scale-[1.08]"
                />
              </div>
              <div className="min-w-0">
                <div className="font-serif font-bold text-sm text-[#2C2119] truncate">
                  Welcome home, {playerName}
                </div>
                <div className="text-[10px] font-mono text-[#6A533E] truncate">
                  {actDef.code} · Day {dayNumber} · {season}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setStartOpen(false);
                  setMenuOpen(true);
                }}
                className="pondfolk-btn-honey px-2 py-1 text-[11px] inline-flex items-center gap-1 shrink-0"
              >
                <Menu className="w-3 h-3" /> Menu
              </button>
              <button
                type="button"
                onClick={() => openApp('folder_cottage')}
                className="pondfolk-btn-parchment px-2 py-1 text-[11px] inline-flex items-center gap-1 shrink-0"
              >
                <Settings className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 max-h-[320px] overflow-y-auto pr-0.5">
            {PONDOS_APPS.filter((app) =>
              app.id === 'folder_act6_secrets' ? currentAct >= 6 || storyBeat >= 34 : true
            ).map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => openApp(app.id)}
                className="flex items-center gap-2 p-1.5 rounded-lg bg-[#FFF9EB]/85 border border-[#4A3828]/20 hover:bg-[#ECD498]/70 text-left cursor-pointer transition-colors"
              >
                <span className="w-9 h-9 rounded-lg overflow-hidden bg-[#FAF3E3] border border-[#3A2B1D]/35 shrink-0 shadow-xs">
                  <PondAppIcon id={app.id} zoom={1.2} />
                </span>
                <span className="font-serif text-xs font-bold text-[#2C2119] truncate">
                  {app.shortLabel}
                </span>
              </button>
            ))}
          </div>

          {birthdayUnlocked && (
            <button
              type="button"
              onClick={() => {
                setStartOpen(false);
                triggerBirthdayFinale();
              }}
              className="pondfolk-btn-honey w-full py-2 text-xs inline-flex items-center justify-center gap-1.5"
            >
              <Gift className="w-4 h-4" /> Step Into the Birthday Clearing!
            </button>
          )}
        </div>
      )}

      {/* Notification Center & 8-Task Story Guide Popover */}
      {notifOpen && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed bottom-14 right-2.5 z-[9995] w-[305px] max-h-[75vh] overflow-y-auto rounded-xl pondfolk-panel p-3 space-y-2"
        >
          <div className="flex items-center justify-between border-b border-[#4A3828]/20 pb-1.5">
            <span className="font-serif font-bold text-sm text-[#2C2119]">
              Story Journal · {actDef.code}
            </span>
            <span className="text-[10px] font-mono text-[#6A533E]">{currentAct}/8 Tasks</span>
          </div>
          <div className="space-y-1">
            {STORYLINE_ACTS.map((a) => {
              const active = a.act === currentAct;
              const done = a.act < currentAct;
              return (
                <button
                  key={a.act}
                  type="button"
                  onClick={() => setAct(a.act)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FDF2D2] border-[#B07228]'
                      : done
                      ? 'bg-[#E6EFE0] border-[#3F6B43]/30'
                      : 'bg-[#FFF9EB] border-[#4A3828]/15 hover:bg-[#F5EBD6]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                    <span className={active ? 'text-[#8B2E22]' : done ? 'text-[#2E5E33]' : 'text-[#6A533E]'}>
                      {a.code}: {a.title}
                    </span>
                    {done && <span>✓</span>}
                  </div>
                  {active && (
                    <p className="text-[10px] font-serif text-[#3B2B1E] mt-0.5 leading-snug">
                      {a.objective}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#4A3828]/15">
            <button
              type="button"
              onClick={() => openApp('postbox')}
              className="p-2 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20 text-left hover:bg-[#F3E7CB] cursor-pointer"
            >
              <div className="text-[10px] font-bold text-[#2D6B6A]">Postbox</div>
              <div className="text-[10px] text-[#4A3828]">
                {unreadPostbox > 0 ? `${unreadPostbox} unread` : 'All read'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => openApp('bulletin')}
              className="p-2 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20 text-left hover:bg-[#F3E7CB] cursor-pointer"
            >
              <div className="text-[10px] font-bold text-[#8B2E22]">Bulletin Board</div>
              <div className="text-[10px] text-[#4A3828]">{evidence.length} pins</div>
            </button>
          </div>
        </div>
      )}

      {/* Bottom OS Taskbar */}
      <footer
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed bottom-0 inset-x-0 h-[50px] z-[9990] bg-[#EFE4CC]/97 border-t-2 border-[#4A3828]/50 px-2.5 flex items-center justify-between gap-2 shadow-[0_-4px_16px_rgba(24,16,8,0.22)]"
      >
        {/* Left: Start Menu Button + Open Window Tabs */}
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setStartOpen((v) => !v);
              setNotifOpen(false);
            }}
            className={`shrink-0 h-9 pl-2 pr-3 rounded-lg border font-serif font-bold text-sm flex items-center gap-1.5 cursor-pointer transition-colors ${
              startOpen
                ? 'bg-[#3F6B43] border-[#233F25] text-[#FFF9EB]'
                : 'bg-[#DCE7CD] border-[#3F6B43]/55 text-[#223B22] hover:bg-[#C9DCB2]'
            }`}
          >
            <span className="w-6 h-6 rounded-full overflow-hidden bg-[#FAF3E3] border border-[#3A2B1D]/35 flex items-center justify-center shrink-0">
              <img
                src={IMAGE_ASSETS.pondDeskBuddy}
                alt=""
                draggable={false}
                className="w-5 h-5 object-contain mix-blend-multiply scale-[1.12]"
              />
            </span>
            <span>PondOS</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(true);
              setStartOpen(false);
              setNotifOpen(false);
              setBuddyOpen(false);
            }}
            title="Open PondOS Village Menu"
            className="shrink-0 h-9 px-2.5 rounded-lg border bg-[#FAF1D8] border-[#4A3828]/40 text-[#2C2119] hover:bg-[#ECD498] font-serif font-bold text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Menu className="w-3.5 h-3.5 text-[#8B2E22]" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <div className="h-6 w-px bg-[#4A3828]/20 shrink-0" />

          <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto py-0.5">
            {openList.map((app) => {
              const win = windows[app.id];
              const active = activeWindowId === app.id && !win.isMinimized;
              if (win.isMinimized) {
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => openApp(app.id)}
                    title={`${app.title} (Minimized — click to restore)`}
                    aria-label={`Restore ${app.title}`}
                    className="group relative shrink-0 w-9 h-9 p-0.5 rounded-lg bg-[#E5D7BC]/90 hover:bg-[#FFF6E0] border border-[#4A3828]/40 flex items-center justify-center cursor-pointer transition-all hover:-translate-y-0.5 shadow-xs"
                  >
                    <span className="w-full h-full rounded-md overflow-hidden bg-[#FAF3E3] border border-[#3A2B1D]/25 block">
                      <PondAppIcon id={app.id} zoom={1.2} />
                    </span>
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-2.5 h-[3px] rounded-full bg-[#B07228]" />
                  </button>
                );
              }
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    if (active) {
                      minimizeWindow(app.id);
                    } else {
                      focusWindow(app.id);
                    }
                  }}
                  title={active ? `Minimize ${app.title}` : `Focus ${app.title}`}
                  className={`shrink-0 h-8 pl-1.5 pr-2.5 rounded-md border text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FFF9EB] border-[#2C2119]/65 text-[#2C2119] shadow-xs'
                      : 'bg-[#F5EBD4] border-[#4A3828]/30 text-[#3B2B1E] hover:bg-[#FFF9EB]'
                  }`}
                >
                  <span className="w-5 h-5 rounded overflow-hidden bg-[#FAF3E3] border border-[#3A2B1D]/25 shrink-0 block">
                    <PondAppIcon id={app.id} zoom={1.2} />
                  </span>
                  <span className="max-w-[92px] truncate">{app.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: System Tray */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleThemeWallpaper}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#F6E4C8] border border-[#8B2E22]/35 text-[11px] font-mono font-bold text-[#6E261B] cursor-pointer hover:bg-[#ECD2AA]"
            title="Switch PondOS desktop wallpaper theme"
          >
            <Palette className="w-3.5 h-3.5 text-[#8B2E22]" />
            <span>{currentThemeLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => openApp('folder_cottage')}
            className="hidden sm:inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#FAF1D8] border border-[#4A3828]/25 text-[11px] font-medium text-[#3B2B1E] capitalize cursor-pointer hover:bg-[#FFF9EB]"
            title="Change wallpaper, time or weather"
          >
            <CloudSun className="w-3.5 h-3.5 text-[#B07228]" />
            {weather}
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="w-8 h-8 rounded-md bg-[#FAF1D8] border border-[#4A3828]/25 flex items-center justify-center text-[#3B2B1E] cursor-pointer hover:bg-[#FFF9EB]"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setStartOpen(false);
            }}
            aria-label="Open notifications"
            className="relative w-8 h-8 rounded-md bg-[#FAF1D8] border border-[#4A3828]/25 flex items-center justify-center text-[#3B2B1E] cursor-pointer hover:bg-[#FFF9EB]"
          >
            <Bell className="w-3.5 h-3.5" />
            {(unreadPostbox > 0 || birthdayUnlocked) && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#B84632] border border-[#FFF9EB]" />
            )}
          </button>

          <div className="h-8 px-2.5 rounded-md bg-[#FFF9EB]/90 border border-[#4A3828]/25 flex flex-col justify-center leading-none text-right">
            <span className="font-mono text-[11px] font-bold text-[#2C2119] tabular-nums">
              {clockText}
            </span>
            <span className="font-mono text-[9px] text-[#6A533E] uppercase">
              Day {dayNumber} · {timePhase.slice(0, 4)}
            </span>
          </div>
        </div>
      </footer>

      {/* First-Boot Arrival Overlay: Fresh from Biscuit Cotton */}
      {!prefs.welcomeDismissed && (() => {
        const yodaPortrait = getNpcPortraitAsset('npc_yoda');
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Arrival in PondFolk"
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[10005] bg-[#1F160E]/68 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <div className="pondos-bubble-pop relative w-full max-w-xl rounded-2xl overflow-hidden pondfolk-panel">
              {/* Illustrated Arrival Banner */}
              <div className="relative h-36 sm:h-40 overflow-hidden border-b-2 border-[#4A3828]/40 bg-[#2C2119]">
                <img
                  src={IMAGE_ASSETS.bgVillageDay}
                  alt="PondFolk Village Square on arrival morning"
                  className="w-full h-full object-cover scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#221810]/92 via-[#221810]/48 to-[#221810]/20" />
                <button
                  type="button"
                  onClick={() => updatePrefs({ welcomeDismissed: true })}
                  aria-label="Enter PondOS desktop"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF1D8]/95 border border-[#4A3828]/45 flex items-center justify-center text-[#2C2119] hover:bg-[#FFF9EB] cursor-pointer shadow"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-[#FAF3E3] border-2 border-[#F4D078] shadow-md shrink-0 relative">
                    <img
                      src={yodaPortrait.src}
                      alt={yodaPortrait.alt}
                      style={yodaPortrait.imgStyle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold text-[#F4D078]">
                      <Luggage className="w-3.5 h-3.5" />
                      <span>Arrived from Biscuit Cotton · Day 01</span>
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#FFF9EB] leading-tight">
                      You’re new here, {playerName}
                    </h2>
                  </div>
                </div>
              </div>

              {/* Storybook Arrival Letter Body */}
              <div className="p-5 sm:p-6 space-y-4 bg-[#FAF3E3] text-[#2C2119]">
                <div className="space-y-2.5 font-serif text-sm sm:text-[15px] leading-relaxed text-[#342619]">
                  <p>
                    You packed one overstuffed leather suitcase, latched the iron gate of{' '}
                    <strong className="text-[#6E261B]">Biscuit Cotton</strong> behind you, and
                    walked the reed road until the lanterns of{' '}
                    <strong className="text-[#2E5E33]">PondFolk</strong> came into view. You’ve
                    barely opened your new cottage windows—and already half the village seems to
                    be peering out from behind their teacups.
                  </p>
                  <p>
                    Your frayed{' '}
                    <strong className="text-[#8B5E22]">Biscuit Cotton Luggage Tag</strong> is
                    tucked safely inside <strong>My Keepsakes</strong>. Down in{' '}
                    <strong>Postbox</strong>, <strong>Yoda</strong> left a warm kettle note—right
                    next to an unmarked paper-boat envelope asking:{' '}
                    <em className="text-[#7A2D22] font-semibold">
                      “So… how was Biscuit Cotton?”
                    </em>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#4A3828]/20">
                  <button
                    type="button"
                    onClick={() => {
                      updatePrefs({ welcomeDismissed: true });
                      openApp('postbox');
                    }}
                    className="pondfolk-btn-honey px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <MailOpen className="w-4 h-4" /> Open Yoda’s Welcome Mail
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePrefs({ welcomeDismissed: true })}
                    className="pondfolk-btn-parchment px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Explore PondOS Desk
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <PondOSMenuModal
        open={menuOpen}
        prefs={prefs}
        onClose={() => setMenuOpen(false)}
        onOpenApp={openApp}
        onUpdatePrefs={updatePrefs}
        onResetIcons={resetIconPositions}
      />
    </div>
  );
};
