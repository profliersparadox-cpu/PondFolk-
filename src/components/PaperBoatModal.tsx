import React, { useEffect, useState } from 'react';
import { Check, Feather, FileText, Mail, RotateCcw, X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../data/imageAssets';
import { PaperBoatManager } from '../managers/gameManagers';
import { playChime, playPlop } from '../utils/sound';
import { StoryImage } from './StoryImage';

export const PaperBoatModal: React.FC = () => {
  const {
    activeBoatId,
    setActiveBoatId,
    discoveredBoats,
    completeBoatDiscovery,
    soundEnabled,
  } = useGameState();

  const boat = activeBoatId ? PaperBoatManager.getBoat(activeBoatId) : undefined;
  const alreadyDiscovered = boat ? discoveredBoats.includes(boat.id) : false;

  // Boat 03 2-step postal reveal state
  const [postalOpened, setPostalOpened] = useState(false);

  // Boat 04 interactive 4-fragment ordering puzzle
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [puzzleError, setPuzzleError] = useState('');

  useEffect(() => {
    setPostalOpened(alreadyDiscovered);
    setSelectedOrder([]);
    setPuzzleSolved(alreadyDiscovered);
    setPuzzleError('');
  }, [activeBoatId, alreadyDiscovered]);

  if (!boat) return null;

  const isBlank = boat.contentType === 'blank_page';
  const isPostal = boat.contentType === 'notes_and_postal';
  const isPuzzle = boat.contentType === 'reconstructed_letter';

  // Deterministic shuffled order for Boat 04 scraps
  const fragments = boat.content.fragments || [];
  const shuffledFragments =
    fragments.length === 4
      ? [fragments[2], fragments[0], fragments[3], fragments[1]]
      : fragments;

  const handleFragmentClick = (fragId: string) => {
    if (puzzleSolved) return;
    if (selectedOrder.includes(fragId)) return;
    playPlop(soundEnabled);
    const next = [...selectedOrder, fragId];
    setSelectedOrder(next);
    setPuzzleError('');

    if (next.length === fragments.length) {
      const correct = next.every((id, idx) => {
        const f = fragments.find((item) => item.id === id);
        return f && f.order === idx + 1;
      });
      if (correct) {
        playChime(soundEnabled);
        setPuzzleSolved(true);
      } else {
        setPuzzleError('Not quite the order the conversation happened—tap Reset to try again!');
      }
    }
  };

  const canClaim =
    alreadyDiscovered ||
    (!isPostal && !isPuzzle) ||
    (isPostal && postalOpened) ||
    (isPuzzle && puzzleSolved);

  return (
    <div
      onClick={() => setActiveBoatId(null)}
      className="fixed inset-0 z-50 bg-[#2C2119]/62 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={boat.content.title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl pondfolk-panel rounded-2xl p-5 sm:p-7 my-auto"
      >
        <div className="pondfolk-tape-gold w-16 h-4 -rotate-3 absolute -top-2 left-8 pointer-events-none" />
        <div className="pondfolk-tape-sage w-16 h-4 rotate-4 absolute -top-2 right-12 pointer-events-none" />

        <div className="flex items-start justify-between gap-4 pb-3.5 border-b pondfolk-rule mb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#9D562C]">
              <span>Chapter {boat.chapter}</span>
              <span aria-hidden="true">·</span>
              <span>{boat.locationLabel}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C2119] mt-0.5">
              {boat.content.title}
            </h2>
            <p className="font-serif italic text-xs font-semibold text-[#236B64] mt-0.5">
              {boat.content.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveBoatId(null)}
            aria-label="Close paper boat"
            className="w-9 h-9 rounded-lg border-2 border-[#2C2119] bg-[#F2E3BF] hover:bg-[#E7D4A7] flex items-center justify-center text-[#2C2119] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Illustrated Storybook Art Frame */}
        <div className="relative rounded-xl overflow-hidden border-2 border-[#2C2119] bg-[#FFF9EB] mb-4">
          <div className="aspect-[16/9] w-full overflow-hidden">
            <StoryImage
              src={IMAGE_ASSETS[boat.content.illustration]}
              alt={boat.content.illustrationCaption}
              className={`w-full h-full object-cover ${isBlank ? 'opacity-60 sepia-[0.12]' : ''}`}
            />
          </div>
          <div className="px-3.5 py-2 bg-[#F2E3BF] border-t border-[#2C2119]/20 text-[11px] font-serif italic font-medium text-[#4A3829]">
            {boat.content.illustrationCaption}
          </div>
        </div>

        {/* Boat Narrative Body */}
        {isBlank ? (
          <div className="p-6 rounded-xl bg-[#FFFDF5] text-[#2C2119] border-2 border-[#2C2119]/40 text-center space-y-2 mb-4 shadow-inner">
            <Feather className="w-6 h-6 text-[#C96B4F] mx-auto" />
            <p className="font-serif text-lg font-bold">
              An Unwritten Linen Page
            </p>
            <p className="font-serif italic text-sm text-[#5A4634]">
              {boat.content.secondaryText}
            </p>
          </div>
        ) : (
          <div className="p-4 sm:p-5 rounded-xl pondfolk-parchment-card space-y-3 mb-4">
            <p className="font-serif text-sm sm:text-base text-[#2C2119] leading-relaxed">
              {boat.content.text}
            </p>

            {/* Boat 03: Two-step Village Post Slip */}
            {isPostal && (
              <div className="pt-2 border-t border-[#2C2119]/15">
                {!postalOpened ? (
                  <button
                    type="button"
                    onClick={() => {
                      playChime(soundEnabled);
                      setPostalOpened(true);
                    }}
                    className="pondfolk-btn-honey inline-flex items-center gap-2 px-4 py-2 text-xs"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Unfold Attached Village Post Slip</span>
                  </button>
                ) : (
                  <div className="relative p-4 rounded-lg bg-[#FFFDF5] text-[#2C2119] border-2 border-[#C96B4F] space-y-1 shadow-sm">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-[#9D562C]">
                      <span
                        aria-hidden="true"
                        className="inline-block w-2.5 h-2.5 rounded-full bg-[#C96B4F] border border-[#2C2119]/40"
                      />
                      <span>{boat.content.postalSender}</span>
                    </div>
                    <p className="font-serif italic text-base font-semibold">
                      {boat.content.postalMessage}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Boat 04: Reconstruct the 4 Scattered Pages */}
            {isPuzzle && (
              <div className="pt-2 border-t border-[#2C2119]/15 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[#9D562C] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {puzzleSolved
                        ? 'Conversation Reconstructed in Order!'
                        : `Tap the 4 torn slips in order (${selectedOrder.length}/4)`}
                    </span>
                  </span>
                  {!puzzleSolved && selectedOrder.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrder([]);
                        setPuzzleError('');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-[#FFF9EB] hover:bg-[#F5E6C8] border border-[#2C2119]/40 rounded text-[#2C2119] font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(puzzleSolved ? fragments : shuffledFragments).map((frag) => {
                    const pickedIndex = selectedOrder.indexOf(frag.id);
                    const picked = pickedIndex >= 0 || puzzleSolved;
                    return (
                      <button
                        key={frag.id}
                        type="button"
                        disabled={puzzleSolved || picked}
                        onClick={() => handleFragmentClick(frag.id)}
                        className={`text-left p-2.5 rounded-lg border text-xs font-serif italic transition-colors ${
                          puzzleSolved
                            ? 'bg-[#DDF0D2] border-[#5C8E4B] text-[#2C2119]'
                            : picked
                            ? 'bg-[#FCE3A6] border-[#2C2119] text-[#2C2119]'
                            : 'bg-[#FFF9EB] hover:bg-[#F5E6C8] border-[#2C2119]/35 text-[#2C2119] cursor-pointer'
                        }`}
                      >
                        <span className="font-mono font-bold text-[10px] mr-1.5 text-[#9D562C]">
                          {puzzleSolved ? `#${frag.order}` : picked ? `#${pickedIndex + 1}` : '·'}
                        </span>
                        {frag.text}
                      </button>
                    );
                  })}
                </div>
                {puzzleError && (
                  <p className="text-xs text-[#B44632] font-semibold">{puzzleError}</p>
                )}
              </div>
            )}

            {/* Marginal Doodles */}
            {boat.content.doodles && boat.content.doodles.length > 0 && (
              <p className="pt-2 border-t pondfolk-rule text-[11px] font-serif italic text-[#5A4634]">
                Sketches in the margin: {boat.content.doodles.join(' · ')}
              </p>
            )}
          </div>
        )}

        {/* Yoda's Reaction & Atlas Save Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFF9EB] border-2 border-[#2C2119]/30 rounded-xl p-3.5">
          <div className="flex items-start gap-2.5">
            {(() => {
              const yodaPortrait = getNpcPortraitAsset('npc_yoda');
              return (
                <div className="w-10 h-10 rounded-lg border-2 border-[#2C2119]/55 shrink-0 overflow-hidden bg-[#FAF1D8]">
                  <StoryImage
                    src={yodaPortrait.src}
                    alt="Yoda"
                    style={yodaPortrait.imgStyle}
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            })()}
            <div>
              <div className="text-[11px] font-medium text-[#3B6D36]">
                Yoda beside you
              </div>
              <p className="font-serif italic text-xs sm:text-sm text-[#2C2119]">
                {boat.yodaReaction}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!canClaim}
            onClick={() => completeBoatDiscovery(boat.id)}
            className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap min-h-[42px] border-2 ${
              canClaim
                ? 'bg-[#E9A83B] hover:bg-[#DE9B2A] text-[#2C2119] border-[#2C2119] shadow-[0_2px_0_#2C2119] cursor-pointer'
                : 'bg-[#DFD2B3] text-[#7D6A56] border-[#2C2119]/30 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>{alreadyDiscovered ? 'Close Boat' : 'Record in Lost Atlas'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
