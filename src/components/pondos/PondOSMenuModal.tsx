import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Gift,
  Palette,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useGameState } from '../../context/GameStateContext';
import { IMAGE_ASSETS } from '../../data/imageAssets';
import {
  PONDOS_APPS,
  PONDOS_THEME_WALLPAPERS,
  PONDOS_WALLPAPERS,
  PondAppId,
  PondOSPrefs,
} from './types';
import { PondAppIcon } from './PondIcon';
import { STORYLINE_ACTS } from './storylineActs';
import { usePondStory } from './PondStoryContext';
import { ACHIEVEMENTS_CATALOG, usePondMailAch } from './PondMailAchContext';

interface PondOSMenuModalProps {
  open: boolean;
  prefs: PondOSPrefs;
  onClose: () => void;
  onOpenApp: (id: PondAppId) => void;
  onUpdatePrefs: (patch: Partial<PondOSPrefs>) => void;
  onResetIcons: () => void;
}

export const PondOSMenuModal: React.FC<PondOSMenuModalProps> = ({
  open,
  prefs,
  onClose,
  onOpenApp,
  onUpdatePrefs,
  onResetIcons,
}) => {
  const {
    playerName,
    startGame,
    soundEnabled,
    toggleSound,
    resetSaveFile,
    triggerBirthdayFinale,
    pushToast,
  } = useGameState();
  const { currentAct, actDef, setAct } = usePondStory();
  const { unlockedAchievementIds, sentLetters } = usePondMailAch();
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pct = Math.round(((currentAct - 1) / 7) * 100);
  const coreApps = PONDOS_APPS.filter((a) => a.kind === 'app');
  const themeOptions = PONDOS_WALLPAPERS.filter((w) =>
    PONDOS_THEME_WALLPAPERS.includes(w.id)
  );

  const handleSaveName = () => {
    startGame('Riyan');
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="PondOS Menu"
      className="fixed inset-0 z-[10010] bg-[#211810]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="pondos-bubble-pop relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl overflow-hidden pondfolk-panel"
      >
        {/* Top Banner */}
        <div className="relative h-28 sm:h-32 shrink-0 overflow-hidden border-b-2 border-[#4A3828]/35 bg-[#2C2119]">
          <img
            src={IMAGE_ASSETS[prefs.wallpaper]}
            alt="PondFolk Village"
            className="w-full h-full object-cover scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#241A12]/88 via-[#241A12]/62 to-[#241A12]/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF1D8]/95 border border-[#4A3828]/40 flex items-center justify-center text-[#2C2119] hover:bg-[#FFF9EB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 h-full px-5 sm:px-6 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#FAF3E3] border-2 border-[#F4D078] shadow-lg overflow-hidden shrink-0 hidden sm:flex items-center justify-center">
              <img
                src={IMAGE_ASSETS.pondDeskBuddy}
                alt="Pip Desk Buddy"
                className="w-14 h-14 object-contain mix-blend-multiply scale-[1.08]"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#F4D078] font-bold">
                <span>PondOS · Village Menu</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Award className="w-3 h-3" /> {unlockedAchievementIds.length}/{ACHIEVEMENTS_CATALOG.length} Awards
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFF9EB] leading-none">
                PondFolk
              </h2>
              <p className="text-xs text-[#F2E5C9] font-serif truncate">
                {actDef.code}: {actDef.title} · {sentLetters.length} letter{sentLetters.length === 1 ? '' : 's'} sent
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Row 1: Quick Continue + Name + Instant Wallpaper Theme */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 p-3.5 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/25 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase font-bold text-[#8B2E22]">
                  Current Task · {actDef.code}
                </span>
                <span className="text-[10px] font-mono text-[#6A533E]">{currentAct}/8</span>
              </div>
              <p className="font-serif text-xs sm:text-sm text-[#2C2119] leading-snug">
                {actDef.objective}
              </p>
              <div className="h-2 rounded-full bg-[#E6DAC0] overflow-hidden">
                <div
                  className="h-full bg-[#3F6B43] transition-all duration-300"
                  style={{ width: `${Math.max(12, pct)}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    handleSaveName();
                    onClose();
                    onOpenApp(actDef.targetApp);
                  }}
                  className="pondfolk-btn-honey px-4 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Continue: {actDef.targetAppLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSaveName();
                    onClose();
                  }}
                  className="pondfolk-btn-parchment px-3.5 py-2 text-xs"
                >
                  Back to Desktop
                </button>
                {currentAct >= 7 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      triggerBirthdayFinale();
                    }}
                    className="pondfolk-btn-moss px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                  >
                    <Gift className="w-3.5 h-3.5" /> Birthday Clearing!
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-5 p-3.5 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/25 space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#4A3828]/15">
                <div>
                  <div className="text-[10px] font-mono uppercase font-bold text-[#6A533E]">
                    Resident
                  </div>
                  <div className="font-serif text-base font-bold text-[#2C2119]">
                    {playerName}
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E6EFE0] border border-[#3F6B43]/30 text-[#2E5E33] font-bold">
                  PondFolk Guest
                </span>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="text-[10px] font-mono uppercase font-bold text-[#6A533E] flex items-center gap-1">
                  <Palette className="w-3 h-3" /> Desktop Theme
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {themeOptions.map((wp) => {
                    const active = prefs.wallpaper === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => onUpdatePrefs({ wallpaper: wp.id })}
                        className={`px-2 py-1.5 rounded-md border text-[11px] font-semibold cursor-pointer truncate ${
                          active
                            ? 'bg-[#3F6B43] border-[#264228] text-[#FFF9EB]'
                            : 'bg-[#F6EEDB] border-[#4A3828]/25 text-[#3B2B1E] hover:bg-[#ECD498]/70'
                        }`}
                      >
                        {wp.theme}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Quick Jump to All 10 Apps */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase font-bold text-[#6A533E]">
              Quick Launch Apps
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {coreApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenApp(app.id);
                  }}
                  className="flex items-center gap-2 p-1.5 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/22 hover:bg-[#ECD498]/65 text-left cursor-pointer transition-colors"
                >
                  <span className="w-8 h-8 rounded-md overflow-hidden bg-[#FAF3E3] border border-[#3A2B1D]/30 shrink-0">
                    <PondAppIcon id={app.id} zoom={1.2} />
                  </span>
                  <span className="font-serif font-bold text-[11px] text-[#2C2119] truncate">
                    {app.shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Row 3: Story Journal Roadmap */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase font-bold text-[#6A533E]">
              <span>Story Journal · Eight Village Chapters</span>
              <span>Jump to chapter</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {STORYLINE_ACTS.map((task) => {
                const active = task.act === currentAct;
                const done = task.act < currentAct;
                return (
                  <button
                    key={task.act}
                    type="button"
                    onClick={() => {
                      setAct(task.act);
                      onClose();
                      onOpenApp(task.targetApp);
                    }}
                    className={`text-left px-3 py-2 rounded-lg border cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#FDF2D2] border-[#B07228]'
                        : done
                        ? 'bg-[#E6EFE0] border-[#3F6B43]/35 hover:bg-[#DAE8CE]'
                        : 'bg-[#FFF9EB] border-[#4A3828]/18 hover:bg-[#F5EBD6]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold">
                        <span
                          className={
                            active ? 'text-[#8B2E22]' : done ? 'text-[#2E5E33]' : 'text-[#6A533E]'
                          }
                        >
                          {task.code}
                        </span>
                        <span className="font-serif text-xs text-[#2C2119] truncate">
                          {task.title}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#6A533E] truncate">
                        {task.targetAppLabel}
                      </div>
                    </div>
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#3F6B43] shrink-0" />
                    ) : (
                      <span className="text-[10px] font-mono text-[#7A634C] shrink-0">→</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Utility Bar */}
        <div className="shrink-0 px-4 sm:px-5 py-2.5 bg-[#EFE2C4] border-t border-[#4A3828]/25 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              className="pondfolk-btn-parchment px-2.5 py-1 text-[11px] inline-flex items-center gap-1.5"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              Sound {soundEnabled ? 'On' : 'Muted'}
            </button>
            <button
              type="button"
              onClick={() => {
                onResetIcons();
                pushToast('Icons Reset', 'Desktop apps arranged neatly back along the left side.');
              }}
              className="pondfolk-btn-parchment px-2.5 py-1 text-[11px] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Arrange Icons
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdatePrefs({ welcomeDismissed: false });
                onClose();
              }}
              className="pondfolk-btn-parchment px-2.5 py-1 text-[11px] inline-flex items-center gap-1"
            >
              <Play className="w-3 h-3" /> Arrival Intro
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="pondfolk-btn-terracotta px-3 py-1 text-[11px] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Start Fresh
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  window.localStorage.removeItem('pondos_prefs_v1');
                  window.localStorage.removeItem('pondos_keepsake_meta_v1');
                  resetSaveFile();
                  onUpdatePrefs({ welcomeDismissed: false });
                  setAct(1);
                  setConfirmReset(false);
                  onClose();
                }}
                className="px-2.5 py-1 rounded bg-[#9E2B20] text-[#FFF9EB] text-[11px] font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="pondfolk-btn-parchment px-2.5 py-1 text-[11px]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
