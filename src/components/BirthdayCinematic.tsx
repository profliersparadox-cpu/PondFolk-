import React, { useEffect, useState } from 'react';
import { BookOpen, Feather, Gift, X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import { NPC_PROFILES, NpcId } from '../data/storyData';
import { CORE_FRIENDS } from '../data/storylineArc';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../data/imageAssets';
import { StoryImage } from './StoryImage';

interface ConfettiPiece {
  id: number;
  leftPct: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
}

const CONFETTI: ConfettiPiece[] = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  leftPct: (i * 29 + 7) % 98,
  delay: (i % 8) * 0.35,
  duration: 3.4 + (i % 5) * 0.55,
  color: ['#E9B44C', '#ABC686', '#7BA7A0', '#B66248', '#F5EEDD'][i % 5],
  size: 6 + (i % 5),
}));

const SUPPORTING_NEIGHBORS: { id: NpcId; greeting: string }[] = [
  { id: 'npc_bramble', greeting: '“Warm honeyberry scones and three tiers of blackberry cake—fresh off the tray!”' },
  { id: 'npc_clover', greeting: '“I wove a lucky four-leaf garland for every seat around the clearing!”' },
  { id: 'npc_pipkin', greeting: '“Delivered every last invitation on tiptoe—not a single squeak!”' },
  { id: 'npc_barnaby', greeting: '“Lit the golden reeds all the way from your cottage bridge!”' },
  { id: 'npc_fern', greeting: '“Saved the brightest wildflower crowns and softest river moss for tonight.”' },
];

export const BirthdayCinematic: React.FC = () => {
  const { finaleActive, finishBirthdayFinale, setActiveModal, playerName } = useGameState();
  const [step, setStep] = useState<'reveal' | 'speech'>('reveal');

  useEffect(() => {
    if (finaleActive) {
      setStep('reveal');
    }
  }, [finaleActive]);

  if (!finaleActive) return null;

  return (
    <div
      className="fixed inset-0 z-[10020] bg-[#2C2119]/68 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Surprise Birthday Celebration in the Clearing"
    >
      <div className="pointer-events-none fixed inset-0 overflow-hidden motion-reduce:hidden">
        {CONFETTI.map((c) => (
          <span
            key={c.id}
            style={
              {
                left: `${c.leftPct}%`,
                width: `${c.size}px`,
                height: `${c.size * 1.4}px`,
                backgroundColor: c.color,
                '--fall-dur': `${c.duration}s`,
                '--fall-delay': `${c.delay}s`,
              } as React.CSSProperties
            }
            className="pondfolk-confetti absolute -top-6 rounded-xs opacity-85"
          />
        ))}
      </div>

      <div className="relative w-full max-w-4xl pondfolk-panel rounded-2xl p-6 sm:p-8 text-center my-auto">
        <div className="pondfolk-tape-gold w-20 h-4 -rotate-3 absolute -top-2 left-8 pointer-events-none" />
        <div className="pondfolk-tape-sage w-20 h-4 rotate-3 absolute -top-2 right-12 pointer-events-none" />
        <button
          type="button"
          onClick={finishBirthdayFinale}
          aria-label="Close celebration overlay"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-lg border-2 border-[#2C2119] bg-[#FFF9EB] hover:bg-[#F2E3BF] flex items-center justify-center text-[#2C2119] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative rounded-2xl bg-[#1A2922] border-2 border-[#2C2119] p-5 sm:p-6 mb-5 overflow-hidden">
          <StoryImage
            src={IMAGE_ASSETS.pondfolkBirthdayGlade}
            alt="Birthday Clearing illuminated by festival lanterns"
            className="absolute inset-0 w-full h-full object-cover opacity-70 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17231E]/65 via-[#17231E]/35 to-[#17231E]/75 pointer-events-none" />

          <div className="relative z-10">
            <div className="flex justify-between items-center px-2 mb-4">
              {['#E9A83B', '#C96B4F', '#3FA89E', '#8FC973', '#E9A83B', '#C96B4F'].map((col, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className="w-px h-3 bg-[#FFF9EB]/65" />
                  <div
                    className="w-4 h-4 rounded-full border border-[#2C2119] shadow-lg"
                    style={{
                      backgroundColor: col,
                      boxShadow: `0 0 14px ${col}`,
                    }}
                  />
                </div>
              ))}
            </div>

            <p className="text-xs font-medium text-[#FFD88A] mb-1">
              The Birthday Clearing · Starlight
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFF9EB] drop-shadow">
              Surprise! Happy Birthday, {playerName}!
            </h2>

            <div className="mt-5 space-y-3 text-left max-h-80 overflow-y-auto pr-1">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#FFD88A] px-1">
                Your Six Core Friends & Birthday Gifts
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {CORE_FRIENDS.map((friend, i) => {
                  const portrait = getNpcPortraitAsset(friend.id);
                  return (
                    <div
                      key={friend.id}
                      className="p-2.5 rounded-xl bg-[#FAF1D8]/95 border-2 flex gap-2.5 items-start shadow-sm"
                      style={{ borderColor: friend.accent }}
                    >
                      <div className="relative shrink-0">
                        <div
                          className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[12px] mx-auto -mb-1"
                          style={{ borderBottomColor: i % 2 === 0 ? friend.accent : '#E9A83B' }}
                        />
                        <div className="w-12 h-12 rounded-lg border-2 border-[#2C2119] overflow-hidden bg-[#FFF9EB]">
                          <StoryImage
                            src={portrait.src}
                            alt={friend.name}
                            style={portrait.imgStyle}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div
                          className="font-serif text-xs font-bold"
                          style={{ color: friend.accent }}
                        >
                          {friend.name}
                        </div>
                        <p className="text-[11px] text-[#2C2119] leading-snug">
                          {friend.birthdayRole}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="text-[10px] font-semibold uppercase tracking-wide text-[#EBD59E]/85 px-1 pt-1">
                More PondFolk Neighbors
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {SUPPORTING_NEIGHBORS.map((guest) => {
                  const prof = NPC_PROFILES[guest.id];
                  const portrait = getNpcPortraitAsset(guest.id);
                  return (
                    <div
                      key={guest.id}
                      className="p-2 rounded-lg bg-[#FAF1D8]/85 border border-[#2C2119]/60 flex gap-2 items-start"
                    >
                      <div className="w-9 h-9 shrink-0 rounded-md border border-[#2C2119] overflow-hidden bg-[#FFF9EB]">
                        <StoryImage
                          src={portrait.src}
                          alt={prof.name}
                          style={portrait.imgStyle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-serif text-[11px] font-bold text-[#9D562C]">
                          {prof.name}
                        </div>
                        <p className="text-[10px] text-[#2C2119] leading-snug">
                          {guest.greeting}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-4">
              <Gift className="w-6 h-6 text-[#9CF2E8] drop-shadow" />
              <div className="px-5 py-2.5 rounded-xl bg-[#FAF1D8] border-2 border-[#2C2119] shadow">
                <div className="flex justify-center gap-2 mb-1">
                  <span className="w-1.5 h-3 rounded-full bg-[#E9A83B] border border-[#2C2119] inline-block" />
                  <span className="w-1.5 h-3 rounded-full bg-[#E9A83B] border border-[#2C2119] inline-block" />
                  <span className="w-1.5 h-3 rounded-full bg-[#E9A83B] border border-[#2C2119] inline-block" />
                </div>
                <div className="text-xs font-serif font-semibold italic text-[#2C2119]">
                  Three-Tier Wildflower Cake, Lanterns & Wrapped Gifts
                </div>
              </div>
              <Gift className="w-6 h-6 text-[#FFD88A] drop-shadow" />
            </div>
          </div>
        </div>

        {step === 'reveal' ? (
          <div className="space-y-4">
            <p className="font-serif text-base sm:text-lg text-[#2C2119] leading-relaxed">
              Every villager—Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean, Ashitella, Bramble, Clover, Pipkin, Barnaby, and Fern—spent all week secretly baking scones, braiding daisy garlands, folding lanterns, and preparing the clearing just for you.
            </p>
            <button
              type="button"
              onClick={() => setStep('speech')}
              className="pondfolk-btn-honey inline-flex items-center gap-2 px-6 py-3 text-sm"
            >
              <Feather className="w-4 h-4" />
              <span>Read Yoda’s Closing Note</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-left pondfolk-parchment-card p-5 rounded-xl">
            <p className="font-serif font-semibold italic text-base text-[#9D562C]">
              Dear {playerName},
            </p>
            <p className="font-serif text-sm sm:text-base text-[#2C2119] leading-relaxed">
              “From the day you arrived in PondFolk, to every clue tucked inside a paper boat, every quiet story beside the library hearth, every cricket boundary, and the secret lantern arch built just for tonight—all six of us planned this together from the very beginning.”
            </p>
            <p className="font-serif font-bold italic text-base sm:text-lg text-[#8B2E22] text-center py-2 px-3 rounded-lg bg-[#FDF2D2] border border-[#B07228]/40">
              “A little village, six familiar faces, and a whole lot of love. Happy Birthday, Riyan!”
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="font-serif font-semibold italic text-sm text-[#3E6B32]">
                — Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean & Ashitella
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    finishBirthdayFinale();
                    setActiveModal('lost_atlas');
                  }}
                  className="pondfolk-btn-honey inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open Memory Scrapbook</span>
                </button>
                <button
                  type="button"
                  onClick={finishBirthdayFinale}
                  className="pondfolk-btn-moss px-5 py-2.5 text-xs sm:text-sm"
                >
                  Celebrate & Keep Exploring
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
