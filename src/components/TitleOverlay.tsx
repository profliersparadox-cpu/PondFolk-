import React, { useEffect } from 'react';
import { Play, X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import { IMAGE_ASSETS } from '../data/imageAssets';
import { StoryImage } from './StoryImage';

export const TitleOverlay: React.FC = () => {
  const {
    showMainMenu,
    closeMainMenu,
    startGame,
    playerName,
    discoveredBoats,
    currentChapter,
    completedStoryScenes,
  } = useGameState();

  useEffect(() => {
    if (!showMainMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMainMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showMainMenu, closeMainMenu]);

  if (!showMainMenu) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startGame('Riyan');
  };

  const hasSavedProgress =
    discoveredBoats.length > 0 ||
    currentChapter > 1 ||
    completedStoryScenes.includes('arrival_intro');

  return (
    <div
      onClick={closeMainMenu}
      className="fixed inset-0 z-50 bg-[#251C14]/55 backdrop-blur-[3px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Pondfolk Title Menu"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl pondfolk-panel rounded-2xl overflow-hidden my-auto"
      >
        <button
          type="button"
          onClick={closeMainMenu}
          aria-label="Close menu and return to game"
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full border border-[#4A3828]/25 bg-[#FBF4E4]/90 hover:bg-[#F2E5C6] flex items-center justify-center text-[#3B2B1E] cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] items-stretch">
          {/* Left Book-Jacket Illustration */}
          <div className="relative bg-[#E6D6B3] md:border-r border-b md:border-b-0 border-[#4A3828]/20 min-h-[210px] md:min-h-[360px]">
            <StoryImage
              src={IMAGE_ASSETS.bgVillageDay}
              alt="Hand-inked watercolour view of Pondfolk Village cottages, arched bridge, and pond"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Right Minimal Editorial Cover */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="space-y-1.5 pr-6">
                <p className="text-xs font-medium text-[#2E6F67]">
                  Pondfolk · Interactive Storybook
                </p>
                <h1 className="font-serif text-3xl sm:text-[2.05rem] font-bold text-[#2C2119] leading-[1.08]">
                  The Missing Chapter
                </h1>
              </div>

              <p className="font-serif text-[14.5px] text-[#4A392B] leading-relaxed">
                Unpack inside your cottage, meet Yoda along the pond path, and discover who has been leaving folded paper boats across the village.
              </p>

              <p className="text-xs text-[#6E5844] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>Chapter {currentChapter}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{discoveredBoats.length}/9 Paper Boats</span>
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t pondfolk-rule">
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#FFFBF0] border border-[#4A3828]/25 rounded-lg">
                <span className="text-xs font-medium text-[#5A4634]">Resident</span>
                <span className="text-sm font-serif font-bold text-[#2C2119]">{playerName}</span>
              </div>

              <button
                type="submit"
                className="pondfolk-btn-honey w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] text-sm whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{hasSavedProgress ? 'Continue' : 'Play'}</span>
              </button>

              <p className="text-[11px] text-center text-[#755F4B]">
                Click to explore · WASD to walk · Space to hop
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

