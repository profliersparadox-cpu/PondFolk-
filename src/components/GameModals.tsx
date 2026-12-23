import React, { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  Mail,
  Package,
  RotateCcw,
  Save,
  Settings,
  Shirt,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import { INVENTORY_CATALOG, PAPER_BOATS } from '../data/storyData';
import { FROG_COLORS } from '../data/worldConfig';
import { getNpcPortraitAsset } from '../data/imageAssets';
import {
  getCachedPipOutfitUrl,
  loadPipOutfitUrl,
  PIP_OUTFITS,
  PipOutfitId,
} from '../utils/frogCutouts';
import { ObjectVisual } from './ObjectShowcase';
import { StoryImage } from './StoryImage';

const WardrobePanel: React.FC<{
  equippedOutfit: PipOutfitId;
  onSelect: (id: PipOutfitId) => void;
}> = ({ equippedOutfit, onSelect }) => {
  const [urls, setUrls] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    PIP_OUTFITS.forEach((o) => {
      const c = getCachedPipOutfitUrl(o.id);
      if (c) init[o.id] = c;
    });
    return init;
  });

  useEffect(() => {
    let active = true;
    Promise.all(
      PIP_OUTFITS.map(async (o) => [o.id, await loadPipOutfitUrl(o.id)] as const)
    ).then((entries) => {
      if (!active) return;
      const next: Record<string, string> = {};
      entries.forEach(([id, url]) => {
        next[id] = url;
      });
      setUrls(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {PIP_OUTFITS.map((outfit) => {
        const active = equippedOutfit === outfit.id;
        const preview = urls[outfit.id];
        return (
          <button
            key={outfit.id}
            type="button"
            onClick={() => onSelect(outfit.id)}
            className={`group relative rounded-xl p-3 flex flex-col items-center text-center gap-2 border cursor-pointer transition-all ${
              active
                ? 'bg-[#F3E5BE] border-[#4A3828]/65 shadow-[0_2px_10px_rgba(44,30,18,0.14)]'
                : 'bg-[#FAF3E3] border-[#4A3828]/20 hover:bg-[#F5EBD4] hover:border-[#4A3828]/40'
            }`}
          >
            {active && (
              <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#4E7532] text-[#FFFBF0] flex items-center justify-center">
                <Check className="w-3 h-3" />
              </span>
            )}
            <div className="h-28 w-full flex items-end justify-center pt-1">
              {preview ? (
                <img
                  src={preview}
                  alt={outfit.name}
                  draggable={false}
                  className="max-h-full w-auto object-contain object-bottom drop-shadow-[0_3px_5px_rgba(44,30,18,0.2)] transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="w-12 h-20 rounded-lg bg-[#E8DEC6] animate-pulse" />
              )}
            </div>
            <div className="space-y-0.5">
              <div className="font-serif text-[13px] font-semibold text-[#2E2216] leading-tight">
                {outfit.name}
              </div>
              <div className="text-[11px] text-[#6A533E] leading-snug">
                {active ? 'Wearing' : outfit.note}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export const GameModals: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    dialogue,
    advanceDialogue,
    chooseExtraDialogue,
    closeDialogue,
    relationships,
    discoveredBoats,
    readMailIds,
    markMailRead,
    setActiveBoatId,
    inventoryItems,
    frogColor,
    setFrogColor,
    equippedOutfit,
    setEquippedOutfit,
    soundEnabled,
    toggleSound,
    saveNow,
    resetSaveFile,
    playerName,
  } = useGameState();

  // 1. Active NPC Dialogue Box
  if (dialogue) {
    const portrait = getNpcPortraitAsset(dialogue.speakerId);
    const rel = relationships[dialogue.speakerId] || { hearts: 1, memory: '' };
    return (
      <div className="fixed inset-x-0 bottom-4 z-40 px-3 sm:px-6 flex justify-center pointer-events-none">
        <div
          className="pointer-events-auto relative w-full max-w-2xl pondfolk-panel rounded-2xl p-4 sm:p-5 flex gap-4 items-start"
          role="dialog"
          aria-label={`Conversation with ${dialogue.speakerName}`}
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border border-[#4A3828]/35 shrink-0 overflow-hidden bg-[#FAF3E3]">
            <StoryImage
              src={portrait.src}
              alt={portrait.alt}
              style={portrait.imgStyle}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#36281A] leading-tight">
                    {dialogue.speakerName}
                  </h3>
                  <div className="inline-flex items-center gap-0.5" title={`Friendship: ${rel.hearts}/5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Heart
                        key={n}
                        className={`w-3 h-3 ${
                          n <= rel.hearts ? 'fill-[#C85442] text-[#C85442]' : 'text-[#C4B59E]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs font-medium text-[#35746C]">
                  {dialogue.speakerRole}
                  {rel.memory ? <span className="text-[#7B6249] italic"> · “{rel.memory}”</span> : null}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDialogue}
                aria-label="Close dialogue"
                className="w-7 h-7 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#36281A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="font-serif text-sm sm:text-[15px] text-[#36281A] leading-relaxed">
              {dialogue.text}
            </p>

            {dialogue.choices && dialogue.choices.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {dialogue.choices.map((ch) => (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => advanceDialogue(ch)}
                    className="pondfolk-btn-honey px-3.5 py-1.5 text-xs"
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {dialogue.extraChoices?.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => chooseExtraDialogue(opt)}
                      className="pondfolk-btn-parchment px-3 py-1.5 text-[11px]"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => advanceDialogue()}
                  className="pondfolk-btn-moss px-4 py-1.5 text-xs ml-auto"
                >
                  Continue
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!activeModal) return null;

  // 2. Village Post / Mailbox Modal
  if (activeModal === 'mailbox') {
    const postalBoats = PAPER_BOATS.filter((b) => discoveredBoats.includes(b.id));
    return (
      <div
        onClick={() => setActiveModal(null)}
        className="fixed inset-0 z-50 bg-[#251C14]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="Village Postbox"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl max-h-[88vh] flex flex-col pondfolk-panel rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4 pb-3 border-b pondfolk-rule mb-4">
            <div>
              <p className="text-xs font-medium text-[#9D562C]">Pondfolk Post</p>
              <h2 className="font-serif text-2xl font-bold text-[#2C2119]">
                Letters & Boat Slips
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close postbox"
              className="w-8 h-8 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#2C2119] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto space-y-3 pr-1">
            <div className="p-3.5 rounded-xl pondfolk-parchment-card space-y-1">
              <div className="text-[11px] font-medium text-[#2E6F67]">Welcome Slip</div>
              <p className="font-serif italic text-sm text-[#2C2119]">
                “Dear {playerName}, glad you finally left Biscuit Cotton behind! Keep an eye on the paths for folded paper boats.”
              </p>
            </div>

            {postalBoats.length === 0 ? (
              <p className="text-xs font-serif italic text-[#5A4634] p-3">
                No folded post slips collected yet—explore Pondfolk to uncover paper boats.
              </p>
            ) : (
              postalBoats.map((boat) => {
                const isRead = readMailIds.includes(boat.id);
                return (
                  <div
                    key={boat.id}
                    className="p-3.5 rounded-xl pondfolk-parchment-card flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#9D562C]">
                        <Mail className="w-3 h-3" />
                        <span>{boat.content.postalSender || boat.locationLabel}</span>
                        {!isRead && <span className="font-semibold text-[#B44632]">· New</span>}
                      </div>
                      <h4 className="font-serif text-sm font-bold text-[#2C2119] mt-0.5">
                        {boat.content.title}
                      </h4>
                      <p className="text-xs text-[#4A3829] mt-0.5">
                        {boat.content.postalMessage || boat.atlasSummary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        markMailRead(boat.id);
                        setActiveModal(null);
                        setActiveBoatId(boat.id);
                      }}
                      className="pondfolk-btn-honey px-3 py-1.5 text-xs shrink-0"
                    >
                      Open
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Unified Satchel & Outfits Modal (real painted collectables + live wearable wardrobe!)
  if (activeModal === 'inventory' || activeModal === 'wardrobe') {
    const isWardrobe = activeModal === 'wardrobe';
    const questItems = inventoryItems.filter((e) => INVENTORY_CATALOG[e.id]?.isQuestItem);
    const otherItems = inventoryItems.filter((e) => !INVENTORY_CATALOG[e.id]?.isQuestItem);

    return (
      <div
        onClick={() => setActiveModal(null)}
        className="fixed inset-0 z-50 bg-[#251C14]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={isWardrobe ? 'Outfits Wardrobe' : 'Traveler Satchel'}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl max-h-[88vh] flex flex-col pondfolk-panel rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4 pb-3 border-b pondfolk-rule mb-4">
            <div className="space-y-2.5">
              <h2 className="font-serif text-2xl font-bold text-[#2C2119]">
                {isWardrobe ? 'Wardrobe' : 'Satchel'}
              </h2>
              <div className="inline-flex items-center gap-1 p-1 pondfolk-dial-tray">
                <button
                  type="button"
                  onClick={() => setActiveModal('inventory')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    !isWardrobe
                      ? 'bg-[#FAF3E3] text-[#2C2119] shadow-sm border border-[#4A3828]/20'
                      : 'text-[#6A533E] hover:text-[#2C2119]'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Collectables ({inventoryItems.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('wardrobe')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    isWardrobe
                      ? 'bg-[#FAF3E3] text-[#2C2119] shadow-sm border border-[#4A3828]/20'
                      : 'text-[#6A533E] hover:text-[#2C2119]'
                  }`}
                >
                  <Shirt className="w-3.5 h-3.5" />
                  <span>Outfits ({PIP_OUTFITS.length})</span>
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close satchel"
              className="w-8 h-8 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#2C2119] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto pr-1">
            {isWardrobe ? (
              <WardrobePanel equippedOutfit={equippedOutfit} onSelect={setEquippedOutfit} />
            ) : (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xs font-medium text-[#9D562C] mb-2.5">
                    Clues & Keepsakes ({questItems.length})
                  </h3>
                  {questItems.length === 0 ? (
                    <p className="text-xs font-serif italic text-[#6A533E]">
                      Explore cottages and pond paths to gather your first story keepsakes.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {questItems.map((entry) => {
                        const def = INVENTORY_CATALOG[entry.id];
                        if (!def) return null;
                        return (
                          <div
                            key={entry.id}
                            className="p-2.5 rounded-xl pondfolk-parchment-card flex items-center gap-3"
                          >
                            <ObjectVisual itemId={entry.id} size="md" />
                            <div className="min-w-0 flex-1">
                              <div className="font-serif text-sm font-semibold text-[#2C2119]">
                                {def.name}
                              </div>
                              <p className="text-xs text-[#5A4634] mt-0.5 leading-snug">
                                {def.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {otherItems.length > 0 && (
                  <div>
                    <h3 className="text-xs font-medium text-[#2E6F67] mb-2.5">
                      Found Along the Way ({otherItems.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {otherItems.map((entry) => {
                        const def = INVENTORY_CATALOG[entry.id];
                        if (!def) return null;
                        return (
                          <div
                            key={entry.id}
                            className="p-2.5 rounded-xl pondfolk-parchment-card flex items-center gap-3"
                          >
                            <ObjectVisual itemId={entry.id} size="md" />
                            <div className="min-w-0 flex-1">
                              <div className="font-serif text-sm font-semibold text-[#2C2119]">
                                {def.name}
                              </div>
                              <p className="text-xs text-[#5A4634] mt-0.5 leading-snug">
                                {def.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. Settings & Save Manager Modal
  if (activeModal === 'settings') {
    return (
      <div
        onClick={() => setActiveModal(null)}
        className="fixed inset-0 z-50 bg-[#251C14]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="Settings and Save"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg pondfolk-panel rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-4 pb-3 border-b pondfolk-rule">
            <div>
              <p className="text-xs font-medium text-[#9D562C]">Preferences</p>
              <h2 className="font-serif text-2xl font-bold text-[#2C2119] flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#2E6F67]" />
                <span>Settings & Save</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close settings"
              className="w-8 h-8 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#2C2119] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 rounded-xl pondfolk-parchment-card flex items-center justify-between gap-3">
            <div>
              <div className="font-serif text-sm font-semibold text-[#2C2119]">Outfits</div>
              <div className="text-xs text-[#5A4634]">Swap Pip’s clothes anytime</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal('wardrobe')}
              className="pondfolk-btn-honey inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Shirt className="w-3.5 h-3.5" />
              <span>Open Wardrobe</span>
            </button>
          </div>

          <div className="p-3.5 rounded-xl pondfolk-parchment-card space-y-2">
            <div className="text-xs font-medium text-[#6A533E]">Journal Marker Tint</div>
            <div className="flex flex-wrap gap-2">
              {FROG_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFrogColor(c.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer transition-colors ${
                    frogColor === c.id
                      ? 'bg-[#EBD59E] text-[#2C2119] border-[#4A3828]/60 font-semibold'
                      : 'bg-[#FAF3E3] text-[#2C2119] border-[#4A3828]/20 hover:border-[#4A3828]/45'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-[#2C2119]/40"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl pondfolk-parchment-card flex items-center justify-between">
            <div>
              <div className="font-serif text-sm font-semibold text-[#2C2119]">Pond Ambience</div>
              <div className="text-xs text-[#5A4634]">Footsteps, birdsong, hearth & chimes</div>
            </div>
            <button
              type="button"
              onClick={toggleSound}
              className="pondfolk-btn-parchment inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#2E6F67]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#6A533E]" />
              )}
              <span>{soundEnabled ? 'On' : 'Muted'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2 border-t pondfolk-rule">
            <button
              type="button"
              onClick={saveNow}
              className="pondfolk-btn-moss flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
            >
              <Save className="w-4 h-4" />
              <span>Save Progress</span>
            </button>
            <button
              type="button"
              onClick={resetSaveFile}
              className="pondfolk-btn-terracotta inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Save</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
