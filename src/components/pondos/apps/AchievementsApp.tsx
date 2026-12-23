import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Lock, Mail, Sparkles, X, ArrowUpRight, Heart } from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../../../data/imageAssets';
import { NpcId } from '../../../data/storyData';
import { OpenAppFn } from '../types';
import {
  ACHIEVEMENTS_CATALOG,
  AchievementCategory,
  AchievementDef,
  CORE_SIX_IDS,
  PEN_PALS,
  usePondMailAch,
} from '../PondMailAchContext';

interface AchievementsAppProps {
  onOpenApp: OpenAppFn;
  onComposeTo: (npcId: NpcId) => void;
}

const CATEGORIES: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: 'All Awards' },
  { id: 'people', label: 'People' },
  { id: 'letters', label: 'Letters' },
  { id: 'objects', label: 'Objects & Files' },
  { id: 'story', label: 'Village Tale' },
];

export const AchievementsApp: React.FC<AchievementsAppProps> = ({
  onOpenApp,
  onComposeTo,
}) => {
  const { playerName, relationships } = useGameState();
  const { unlockedAchievementIds, sentLetters, markAwardsSeen, isUnlocked } = usePondMailAch();

  const [category, setCategory] = useState<'all' | AchievementCategory>('all');
  const [selectedAward, setSelectedAward] = useState<AchievementDef | null>(null);

  useEffect(() => {
    markAwardsSeen();
  }, [markAwardsSeen, unlockedAchievementIds.length]);

  const filtered = useMemo(() => {
    return ACHIEVEMENTS_CATALOG.filter((a) => category === 'all' || a.category === category);
  }, [category]);

  const earnedCount = unlockedAchievementIds.length;
  const totalCount = ACHIEVEMENTS_CATALOG.length;
  const pct = Math.round((earnedCount / totalCount) * 100);

  return (
    <div className="relative h-full min-h-0 flex flex-col bg-[#F7F0E0] overflow-hidden">
      {/* Top Rosette Header */}
      <div className="shrink-0 p-4 bg-[#EFE2C2] border-b-2 border-[#4A3828]/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-[#9C7324] bg-[#FAF3E3] shrink-0 shadow-xs">
            <img
              src={IMAGE_ASSETS.iconAchievements}
              alt="Achievements"
              className="w-full h-full object-cover scale-[1.16]"
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-lg text-[#2C2119] leading-tight">
              {playerName}’s PondFolk Achievements
            </h2>
            <p className="text-[11px] text-[#5A4430]">
              Stories learned about your neighbors, letters exchanged, and treasures discovered.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="font-mono text-sm font-bold text-[#7A5416] tabular-nums">
              {earnedCount} / {totalCount} Earned
            </div>
            <div className="w-28 h-2 rounded-full bg-[#DFCEAA] overflow-hidden mt-1 border border-[#4A3828]/15">
              <div
                className="h-full bg-[#3F6B43] transition-all duration-300"
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="shrink-0 px-4 py-2 bg-[#F4EAD2] border-b border-[#4A3828]/15 flex items-center gap-1.5 overflow-x-auto">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`shrink-0 px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#8B2E22] text-[#FFF9EB]'
                  : 'bg-[#FFF9EB]/85 text-[#4A3828] border border-[#4A3828]/20 hover:bg-[#ECD498]/70'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-5">
        {/* Friends Learned Summary Strip */}
        {(category === 'all' || category === 'people') && (
          <section className="space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#6A533E]">
              Friends & Letters Learned
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {CORE_SIX_IDS.map((npcId) => {
                const pal = PEN_PALS.find((p) => p.id === npcId)!;
                const lettersTo = sentLetters.filter((l) => l.toId === npcId).length;
                const hearts = relationships[npcId]?.hearts ?? 1;
                const awardId =
                  npcId === 'npc_yoda'
                    ? 'ach_yoda_guide'
                    : npcId === 'npc_shibibble'
                    ? 'ach_shibibble_builder'
                    : npcId === 'npc_ishnoodle'
                    ? 'ach_ishnoodle_pitch'
                    : npcId === 'npc_atharbo'
                    ? 'ach_atharbo_chest'
                    : npcId === 'npc_jasbean'
                    ? 'ach_jasbean_clockwork'
                    : 'ach_ashitella_bestie';
                const learned = isUnlocked(awardId);

                return (
                  <div
                    key={npcId}
                    className={`rounded-xl p-2 border flex flex-col items-center text-center gap-1.5 transition-colors ${
                      learned
                        ? 'bg-[#FFFBF0] border-[#C48E30]/60 shadow-xs'
                        : 'bg-[#EFE6D2]/70 border-[#4A3828]/15'
                    }`}
                  >
                    <div
                      className="relative w-11 h-11 rounded-full overflow-hidden border-2 bg-[#FFF9EB]"
                      style={{ borderColor: pal.color }}
                    >
                      <img
                        src={getNpcPortraitAsset(npcId).src}
                        alt={pal.name}
                        style={getNpcPortraitAsset(npcId).imgStyle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="font-serif font-bold text-xs text-[#2C2119] leading-none">
                      {pal.name}
                    </div>
                    <div className="flex items-center gap-0.5 text-[9px] text-[#B84A39]">
                      <Heart className="w-2.5 h-2.5 fill-current" /> {hearts}
                      <span className="text-[#8A765F] mx-0.5">·</span>
                      <Mail className="w-2.5 h-2.5 text-[#2D6B6A]" /> {lettersTo}
                    </div>
                    <button
                      type="button"
                      onClick={() => onComposeTo(npcId)}
                      className="w-full py-1 px-1.5 rounded bg-[#E4ECEA] hover:bg-[#CDE0DC] text-[#1F4A49] text-[10px] font-semibold cursor-pointer"
                    >
                      Write
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Achievement Certificate Grid */}
        <section className="space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#6A533E]">
            Award Seals ({filtered.filter((a) => isUnlocked(a.id)).length}/{filtered.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((ach) => {
              const earned = isUnlocked(ach.id);
              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedAward(ach)}
                  className={`group text-left rounded-xl p-3.5 border-2 transition-all cursor-pointer flex gap-3 items-start ${
                    earned
                      ? 'bg-[#FFFBF0] border-[#B4822B]/65 hover:-translate-y-0.5 hover:shadow-md'
                      : 'bg-[#EDE4CF]/80 border-[#4A3828]/20 hover:bg-[#F3EBDA]'
                  }`}
                >
                  <div
                    style={{
                      backgroundColor: earned ? ach.accent : '#CFC3AB',
                    }}
                    className="w-10 h-10 rounded-full border-2 border-[#FFF9EB] shadow-xs flex items-center justify-center shrink-0 text-[#FFF9EB]"
                  >
                    {earned ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4 opacity-80" />}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-serif font-bold text-sm text-[#2C2119] truncate">
                        {ach.title}
                      </span>
                      {earned && <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6B43] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[#5A4430] leading-snug line-clamp-2">
                      {earned ? ach.learned : ach.hint}
                    </p>
                    <div className="text-[9px] font-mono text-[#7A634C] uppercase pt-0.5">
                      {ach.filename}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Award Pop-Up Certificate Modal */}
      {selectedAward && (
        <div
          onClick={() => setSelectedAward(null)}
          className="absolute inset-0 z-40 bg-[#251C14]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pondos-bubble-pop relative w-full max-w-md rounded-2xl bg-[#FFFBF2] border-2 border-[#3C2B1C] shadow-2xl overflow-hidden"
          >
            <div
              style={{
                backgroundColor: isUnlocked(selectedAward.id) ? selectedAward.accent : '#6B5D4A',
              }}
              className="px-5 py-4 text-[#FFF9EB] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#FFF9EB]/20 border-2 border-[#FFF9EB]/70 flex items-center justify-center shrink-0">
                  {isUnlocked(selectedAward.id) ? (
                    <Sparkles className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase opacity-85">
                    {isUnlocked(selectedAward.id) ? 'Award Earned' : 'Still Undiscovered'} · {selectedAward.filename}
                  </div>
                  <h3 className="font-serif font-bold text-lg leading-tight truncate">
                    {selectedAward.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAward(null)}
                aria-label="Close certificate"
                className="w-7 h-7 rounded-full bg-[#FFF9EB]/20 hover:bg-[#FFF9EB]/35 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {selectedAward.subjectNpcId && (
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F6EEDB] border border-[#4A3828]/15">
                  <img
                    src={getNpcPortraitAsset(selectedAward.subjectNpcId).src}
                    alt=""
                    style={getNpcPortraitAsset(selectedAward.subjectNpcId).imgStyle}
                    className="w-12 h-12 rounded-lg object-cover border border-[#4A3828]/30 bg-[#FFF9EB]"
                  />
                  <div className="text-xs text-[#4A3828] font-serif">
                    Filed in <strong>{playerName}’s</strong> Keepsakes under <code>{selectedAward.filename}</code>
                  </div>
                </div>
              )}

              <p className="font-serif text-sm text-[#2C2119] leading-relaxed">
                {isUnlocked(selectedAward.id) ? selectedAward.learned : selectedAward.hint}
              </p>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#4A3828]/15">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedAward.targetApp;
                    setSelectedAward(null);
                    onOpenApp(target);
                  }}
                  className="pondfolk-btn-honey px-4 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  {selectedAward.targetAppLabel} <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                {selectedAward.subjectNpcId && (
                  <button
                    type="button"
                    onClick={() => {
                      const npc = selectedAward.subjectNpcId!;
                      setSelectedAward(null);
                      onComposeTo(npc);
                    }}
                    className="pondfolk-btn-teal px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" /> Write a Letter
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAward(null);
                    onOpenApp('folder_keepsakes');
                  }}
                  className="pondfolk-btn-parchment px-3.5 py-2 text-xs"
                >
                  View in Keepsakes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
