import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Heart,
  Home,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ActiveModalType, useGameState } from '../context/GameStateContext';
import {
  CORE_FRIENDS,
  HOUSE_CHOICES,
  SHUBUBBLE_MEMORIES,
  STORY_BEATS,
  STORY_PHASES,
  StoryBeat,
} from '../data/storylineArc';
import { ZONE_MAPS } from '../data/worldConfig';
import { ZoneId } from '../data/storyData';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../data/imageAssets';
import { StoryImage } from './StoryImage';
import { VirtualInputRef } from './GameCanvas';

const HOUSE_ILLUSTRATIONS: Record<string, string> = {
  willowbank: IMAGE_ASSETS.willowbankCottage,
  mossgate: IMAGE_ASSETS.mossgateStudy,
  starlight: IMAGE_ASSETS.starlightHearth,
};

const ZONE_SPAWN: Record<ZoneId, { x: number; y: number }> = {
  player_cottage: { x: 360, y: 315 },
  village: { x: 735, y: 560 },
  wildflower_commons: { x: 140, y: 420 },
  great_lookout: { x: 430, y: 460 },
  hidden_grove: { x: 170, y: 420 },
  yoda_cottage: { x: 360, y: 410 },
  hollow_tree: { x: 360, y: 410 },
  birthday_clearing: { x: 460, y: 530 },
};

type StoryTab = 'journey' | 'friends' | 'shububble';

interface StorylineModalProps {
  inputBridgeRef: React.MutableRefObject<VirtualInputRef>;
}

export const StorylineModal: React.FC<StorylineModalProps> = ({ inputBridgeRef }) => {
  const {
    activeModal,
    setActiveModal,
    chosenHouseId,
    chooseHouse,
    storyBeat,
    setStoryBeat,
    advanceStoryBeat,
    shububbleMemories,
    unlockShububbleMemory,
    relationships,
    triggerBirthdayFinale,
  } = useGameState();

  const [tab, setTab] = useState<StoryTab>('journey');
  const [showHousePicker, setShowHousePicker] = useState(false);
  const [expandedPhase, setExpandedPhase] = useState<number | null>(null);

  const currentBeat: StoryBeat = useMemo(
    () => STORY_BEATS.find((b) => b.beat === storyBeat) || STORY_BEATS[0],
    [storyBeat]
  );

  if (activeModal !== 'storyline') return null;

  const activePhaseMeta =
    STORY_PHASES.find((p) => p.phase === currentBeat.phase) || STORY_PHASES[0];
  const openPhaseNum = expandedPhase ?? currentBeat.phase;
  const chosenHouse = HOUSE_CHOICES.find((h) => h.id === chosenHouseId) || null;
  const speakerPortrait = getNpcPortraitAsset(currentBeat.speakerId);
  const coreMeta = CORE_FRIENDS.find((f) => f.id === currentBeat.speakerId);
  const isHousePickerVisible =
    showHousePicker || (currentBeat.beat === 2 && !chosenHouseId);

  const handleClose = () => {
    setShowHousePicker(false);
    setActiveModal(null);
  };

  const handleBeatAction = (beat: StoryBeat) => {
    const action = beat.actionModal;
    if (!action) return;
    if (action === 'house_picker') {
      setShowHousePicker(true);
      return;
    }
    if (action === 'birthday_finale') {
      setActiveModal(null);
      triggerBirthdayFinale();
      return;
    }
    setActiveModal(action as ActiveModalType);
  };

  const handleVisitZone = (zoneId?: StoryBeat['zone']) => {
    if (!zoneId) return;
    const target = ZONE_SPAWN[zoneId] || {
      x: ZONE_MAPS[zoneId].width / 2,
      y: ZONE_MAPS[zoneId].height * 0.72,
    };
    setActiveModal(null);
    inputBridgeRef.current.teleportToLocation(zoneId, target.x, target.y);
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-[#2C2119]/60 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="PondFolk Storyline Chronicle"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col pondfolk-panel rounded-2xl overflow-hidden my-auto">
        <div className="pondfolk-tape-gold w-20 h-4 -rotate-2 absolute -top-2 left-8 pointer-events-none" />
        <div className="pondfolk-tape-sage w-20 h-4 rotate-2 absolute -top-2 right-14 pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 border-b pondfolk-rule">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#8A5632]">
              <BookOpen className="w-3.5 h-3.5 text-[#A85332]" />
              <span>PondFolk Chronicle</span>
              <span className="text-[#4A3828]/35">·</span>
              <span className="tabular-nums">
                Phase {currentBeat.phase}/7 · Beat {currentBeat.beat}/55
              </span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2E2216] mt-0.5 truncate">
              {activePhaseMeta.title}
            </h2>
            <p className="text-xs text-[#6A533E]">{activePhaseMeta.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close chronicle"
            className="shrink-0 w-9 h-9 rounded-lg border-2 border-[#2C2119] bg-[#FFF9EB] hover:bg-[#F2E3BF] flex items-center justify-center text-[#2C2119] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-5 sm:px-6 py-2.5 bg-[#EFE2C4]/65 border-b pondfolk-rule overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setTab('journey');
              setShowHousePicker(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              tab === 'journey'
                ? 'bg-[#FFF9EB] text-[#2E2216] border border-[#4A3828]/35 shadow-sm'
                : 'text-[#5C4735] hover:bg-[#FFF9EB]/55'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#A85332]" />
            <span>Chapter Journey</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('friends');
              setShowHousePicker(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              tab === 'friends'
                ? 'bg-[#FFF9EB] text-[#2E2216] border border-[#4A3828]/35 shadow-sm'
                : 'text-[#5C4735] hover:bg-[#FFF9EB]/55'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-[#35746C]" />
            <span>Six Friends</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('shububble');
              setShowHousePicker(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              tab === 'shububble'
                ? 'bg-[#FFF9EB] text-[#2E2216] border border-[#4A3828]/35 shadow-sm'
                : 'text-[#5C4735] hover:bg-[#FFF9EB]/55'
            }`}
          >
            <Heart className="w-3.5 h-3.5 text-[#B85D78]" />
            <span>Ashitella’s Porch</span>
            <span className="text-[10px] tabular-nums opacity-75">
              {shububbleMemories.length}/{SHUBUBBLE_MEMORIES.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('journey');
              setShowHousePicker((prev) => !prev);
            }}
            className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              isHousePickerVisible
                ? 'bg-[#CFDDB8] text-[#26351B] border border-[#4A3828]/35'
                : 'text-[#4E7532] hover:bg-[#CFDDB8]/60'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>{chosenHouse ? chosenHouse.name : 'Choose House'}</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {tab === 'journey' && (
            <>
              {/* Estate Agent House Picker */}
              {isHousePickerVisible && (
                <section className="pondfolk-parchment-card rounded-2xl p-4 sm:p-5 space-y-4 border-2 border-[#4E7532]/40">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-[#4E7532]">
                        Phase 1 · Village Estate Agent
                      </div>
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2E2216]">
                        Choose Your Cottage in PondFolk
                      </h3>
                      <p className="text-xs text-[#6A533E]">
                        Each home immediately styles your cottage interior with its own wallpaper, rug, and window charm.
                      </p>
                    </div>
                    {chosenHouseId && (
                      <button
                        type="button"
                        onClick={() => setShowHousePicker(false)}
                        className="text-xs font-medium text-[#6A533E] hover:text-[#2E2216] cursor-pointer px-2 py-1"
                      >
                        Hide
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                    {HOUSE_CHOICES.map((house) => {
                      const selected = chosenHouseId === house.id;
                      const artSrc = HOUSE_ILLUSTRATIONS[house.id] || IMAGE_ASSETS.willowbankCottage;
                      return (
                        <div
                          key={house.id}
                          className={`rounded-xl border overflow-hidden flex flex-col bg-[#FFF9EB] transition-all ${
                            selected
                              ? 'border-[#4E7532] shadow-md'
                              : 'border-[#4A3828]/28 hover:border-[#8A5632]/55'
                          }`}
                        >
                          <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE5CE] border-b border-[#4A3828]/18">
                            <StoryImage
                              src={artSrc}
                              alt={house.name}
                              className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                            />
                          </div>
                          <div className="p-4 flex-1 flex flex-col gap-2">
                            <div>
                              <div className="text-[11px] font-medium text-[#6A533E] mb-0.5">
                                {selected ? 'Selected Home' : 'Available Cottage'}
                              </div>
                              <h4 className="font-serif text-base font-bold text-[#2E2216]">
                                {house.name}
                              </h4>
                              <p className="text-xs text-[#5C4735] leading-snug mt-0.5">
                                {house.tagline}
                              </p>
                            </div>
                            <p className="text-[11px] font-medium text-[#4E7532]">
                              {house.styleSummary}
                            </p>
                            <p className="text-[11px] italic text-[#7B624B]">
                              {house.priceNote}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                chooseHouse(house.id);
                                setShowHousePicker(false);
                              }}
                              className={`mt-auto w-full py-2 px-4 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                selected
                                  ? 'bg-[#CFDDB8] text-[#26351B] border border-[#4E7532]/50'
                                  : 'pondfolk-btn-honey'
                              }`}
                            >
                              {selected ? 'Currently Chosen' : 'Choose Cottage'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Current Beat Spotlight */}
              <section
                className="pondfolk-parchment-card rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="shrink-0 flex sm:flex-col items-center gap-2.5">
                    <div
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border border-[#4A3828]/45 overflow-hidden bg-[#FFF9EB] shadow-sm"
                    >
                      <StoryImage
                        src={speakerPortrait.src}
                        alt={currentBeat.speakerLabel}
                        style={speakerPortrait.imgStyle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-left sm:text-center">
                      <div className="text-[11px] font-semibold text-[#8A5632]">
                        {currentBeat.speakerLabel}
                      </div>
                      {coreMeta && (
                        <div className="text-[10px] text-[#6A533E] max-w-[124px] leading-tight">
                          {coreMeta.specialty.split('&')[0].trim()}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#6A533E]">
                      <span className="font-semibold text-[#8A5632] tabular-nums">
                        Beat {currentBeat.beat} of 55
                      </span>
                      {currentBeat.isShububbleHeart && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B85D78] font-medium">Ashitella’s Porch</span>
                        </>
                      )}
                      {currentBeat.zone && ZONE_MAPS[currentBeat.zone] && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{ZONE_MAPS[currentBeat.zone].name}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2E2216]">
                      {currentBeat.title}
                    </h3>
                    <p className="font-serif text-sm sm:text-base text-[#3B2B1E] leading-relaxed">
                      {currentBeat.text}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {currentBeat.actionLabel && currentBeat.actionModal && (
                        <button
                          type="button"
                          onClick={() => handleBeatAction(currentBeat)}
                          className="pondfolk-btn-honey px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{currentBeat.actionLabel}</span>
                        </button>
                      )}
                      {currentBeat.zone && ZONE_MAPS[currentBeat.zone] && (
                        <button
                          type="button"
                          onClick={() => handleVisitZone(currentBeat.zone)}
                          className="pondfolk-btn-moss px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>Visit {ZONE_MAPS[currentBeat.zone].name}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Beat Navigation Bar */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t pondfolk-rule">
                  <button
                    type="button"
                    disabled={currentBeat.beat <= 1}
                    onClick={() => {
                      setStoryBeat(currentBeat.beat - 1);
                      setExpandedPhase(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3B2B1E] hover:bg-[#4A3828]/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous Beat</span>
                  </button>

                  <div className="flex-1 max-w-xs h-1.5 rounded-full bg-[#E5D7B8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#A85332] transition-all duration-300"
                      style={{ width: `${Math.round((currentBeat.beat / 55) * 100)}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={currentBeat.beat >= 55}
                    onClick={() => {
                      advanceStoryBeat();
                      setExpandedPhase(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#CFDDB8] hover:bg-[#BFCF9F] text-[#26351B] border border-[#4A3828]/25 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>{currentBeat.beat >= 55 ? 'Story Complete' : 'Next Beat'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>

              {/* 7-Phase Accordion List */}
              <section className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h4 className="font-serif text-sm font-bold text-[#2E2216]">
                    All 7 Phases & 55 Story Beats
                  </h4>
                  <span className="text-[11px] text-[#6A533E] tabular-nums">
                    Progress: {Math.round((currentBeat.beat / 55) * 100)}%
                  </span>
                </div>

                {STORY_PHASES.map((phase) => {
                  const isOpen = openPhaseNum === phase.phase;
                  const phaseBeats = STORY_BEATS.filter((b) => b.phase === phase.phase);
                  const completedCount = phaseBeats.filter((b) => b.beat < currentBeat.beat).length;
                  const phaseDone = currentBeat.beat > phase.range[1];
                  return (
                    <div
                      key={phase.phase}
                      className="rounded-xl border border-[#4A3828]/22 bg-[#FFF9EB]/80 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedPhase(isOpen ? null : phase.phase)}
                        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-[#F5EBD2] cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-[#8A5632] shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#8A5632] shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="font-serif text-sm font-bold text-[#2E2216] truncate">
                              {phase.title}
                            </div>
                            <div className="text-[11px] text-[#6A533E] truncate">
                              {phase.subtitle}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-[11px] font-medium tabular-nums inline-flex items-center gap-1 ${
                            phaseDone ? 'text-[#4E7532]' : 'text-[#7B624B]'
                          }`}
                        >
                          {phaseDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {phase.range[0]}–{phase.range[1]} ({completedCount}/{phaseBeats.length})
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-3 pb-3 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5 border-t pondfolk-rule bg-[#FAF3E2]/70">
                          {phaseBeats.map((b) => {
                            const active = b.beat === currentBeat.beat;
                            const done = b.beat < currentBeat.beat;
                            return (
                              <button
                                key={b.beat}
                                type="button"
                                onClick={() => setStoryBeat(b.beat)}
                                className={`flex items-start gap-2 p-2 rounded-lg text-left text-xs cursor-pointer transition-colors border ${
                                  active
                                    ? 'bg-[#EBD59E]/80 border-[#8A5632]/50 text-[#2E2216] font-semibold'
                                    : done
                                    ? 'bg-[#EDF3E4]/80 border-[#4E7532]/20 text-[#3E5C2A]'
                                    : 'bg-[#FFF9EB] border-transparent hover:border-[#4A3828]/20 text-[#4A3828]'
                                }`}
                              >
                                <span className="shrink-0 w-5 text-[11px] font-mono opacity-75">
                                  {b.beat}.
                                </span>
                                <span className="flex-1 leading-snug">{b.title}</span>
                                {b.isShububbleHeart && (
                                  <Heart className="w-3 h-3 text-[#68598A] shrink-0 mt-0.5" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            </>
          )}

          {tab === 'friends' && (
            <section className="space-y-4">
              <div className="text-center max-w-xl mx-auto">
                <h3 className="font-serif text-xl font-bold text-[#2E2216]">
                  Six Friends, One Village
                </h3>
                <p className="text-xs sm:text-sm text-[#6A533E] mt-1">
                  Yoda guides your journey from day one, while every friend brings their own skill to the mystery—and their own heartfelt surprise for your birthday.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {CORE_FRIENDS.map((friend) => {
                  const portrait = getNpcPortraitAsset(friend.id);
                  const rel = relationships[friend.id] || { hearts: 1, memory: '' };
                  return (
                    <div
                      key={friend.id}
                      className="pondfolk-parchment-card rounded-xl p-4 flex gap-3.5 items-start"
                    >
                      <div
                        className="w-16 h-16 shrink-0 rounded-xl border-2 overflow-hidden bg-[#FFF9EB]"
                        style={{ borderColor: friend.accent }}
                      >
                        <StoryImage
                          src={portrait.src}
                          alt={friend.name}
                          style={portrait.imgStyle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-serif text-base font-bold text-[#2E2216]">
                            {friend.name}
                          </h4>
                          <div className="flex items-center gap-0.5" aria-label={`${rel.hearts} of 5 hearts`}>
                            {Array.from({ length: 5 }, (_, idx) => (
                              <Heart
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < rel.hearts
                                    ? 'fill-[#C85A4B] text-[#C85A4B]'
                                    : 'text-[#4A3828]/25'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div
                          className="text-[11px] font-semibold leading-snug"
                          style={{ color: friend.accent }}
                        >
                          {friend.specialty}
                        </div>
                        <p className="text-xs text-[#3B2B1E] leading-snug">{friend.bondLine}</p>
                        <div className="text-[11px] italic text-[#6A533E] pt-1 border-t pondfolk-rule">
                          Birthday role: {friend.birthdayRole}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {tab === 'shububble' && (
            <section className="space-y-4">
              <div className="pondfolk-parchment-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-center border-2 border-[#B85D78]/35">
                <div className="w-20 h-20 shrink-0 rounded-2xl border-2 border-[#B85D78] overflow-hidden bg-[#FFF9EB]">
                  <StoryImage
                    src={getNpcPortraitAsset('npc_shububble').src}
                    alt="Ashitella"
                    style={getNpcPortraitAsset('npc_shububble').imgStyle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1 text-center sm:text-left">
                  <div className="text-xs font-semibold text-[#B85D78]">
                    Heartwarming Side Story · Phase 5
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#2E2216]">
                    Ashitella’s Flower Porch & Lantern Lore
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A3828] leading-relaxed">
                    Over iced honey-peach tea and fresh daisies, Ashitella treats Riyan like a lifelong best friend—sharing warm advice and celebrating the willow arch & bridge pegs Shibibble crafted years ago.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {SHUBUBBLE_MEMORIES.map((mem, idx) => {
                  const unlocked = shububbleMemories.includes(mem.id);
                  return (
                    <div
                      key={mem.id}
                      className={`rounded-xl p-4 border-2 flex flex-col gap-2.5 transition-colors ${
                        unlocked
                          ? 'bg-[#FDF1F5] border-[#B85D78]/45'
                          : 'bg-[#FFF9EB] border-[#4A3828]/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#B85D78]">
                          Moment {idx + 1} of {SHUBUBBLE_MEMORIES.length}
                        </span>
                        {unlocked && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4E7532]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Remembered</span>
                          </span>
                        )}
                      </div>
                      <h4 className="font-serif text-base font-bold text-[#2E2216]">
                        {mem.title}
                      </h4>
                      <p className="text-xs italic text-[#6A533E]">“{mem.whisper}”</p>
                      {unlocked ? (
                        <p className="font-serif text-xs sm:text-sm text-[#3B2B1E] leading-relaxed pt-1 border-t border-[#68598A]/20">
                          {mem.reveal}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => unlockShububbleMemory(mem.id)}
                          className="mt-auto pondfolk-btn-honey py-2 px-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span>Uncover Memory (+1 Heart)</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
