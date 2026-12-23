import React, { useState } from 'react';
import {
  Anchor,
  BookOpen,
  Compass,
  Feather,
  Gift,
  Lock,
  MapPin,
  Package,
  Users,
  X,
} from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import {
  INVENTORY_CATALOG,
  NPC_PROFILES,
  NpcId,
  PAPER_BOATS,
} from '../data/storyData';
import { MAP_LOCATIONS } from '../data/worldConfig';
import {
  IMAGE_ASSETS,
  getNpcPortraitAsset,
  getZoneIllustrationAsset,
} from '../data/imageAssets';
import { AtlasManager } from '../managers/gameManagers';
import { ObjectVisual } from './ObjectShowcase';
import { StoryImage } from './StoryImage';

type AtlasTab =
  | 'boats'
  | 'locations'
  | 'characters'
  | 'objects'
  | 'fragments'
  | 'birthday_page';

export const LostAtlasModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    setActiveBoatId,
    discoveredBoats,
    unlockedLocations,
    inventoryItems,
    savedCottageArt,
    completedStoryScenes,
    npcInteractionStates,
    finalAtlasPageUnlocked,
    playerName,
  } = useGameState();

  const [tab, setTab] = useState<AtlasTab>('boats');

  if (activeModal !== 'lost_atlas') return null;

  const orderedBoats = AtlasManager.getOrderedDiscoveredBoats(discoveredBoats);
  const allBoatsFound = discoveredBoats.includes('boat_09');

  const tabs: { id: AtlasTab; label: string; icon: React.ReactNode }[] = [
    { id: 'boats', label: `Paper Boats (${orderedBoats.length}/9)`, icon: <Anchor className="w-3.5 h-3.5" /> },
    { id: 'locations', label: 'Locations', icon: <MapPin className="w-3.5 h-3.5" /> },
    { id: 'characters', label: 'Characters', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'objects', label: 'Objects', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'fragments', label: 'Keepsakes & Art', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'birthday_page', label: 'Final Page', icon: <Gift className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      onClick={() => setActiveModal(null)}
      className="fixed inset-0 z-50 bg-[#2C2119]/62 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="The Lost Atlas"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col pondfolk-panel rounded-2xl p-5 sm:p-7"
      >
        <div className="pondfolk-tape-tan w-16 h-4 -rotate-3 absolute -top-2 left-6 pointer-events-none" />
        <div className="pondfolk-tape-gold w-16 h-4 rotate-4 absolute -top-2 right-12 pointer-events-none" />

        <div className="flex items-start justify-between gap-4 pb-3 border-b pondfolk-rule mb-4">
          <div>
            <p className="text-xs font-medium text-[#9D562C]">
              Pondfolk Chronicle · {playerName}’s Keepsake Ledger
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C2119]">
              The Lost Atlas
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close Lost Atlas"
            className="w-9 h-9 rounded-lg border-2 border-[#2C2119] bg-[#F2E3BF] hover:bg-[#E7D4A7] flex items-center justify-center text-[#2C2119] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1.5 mb-4 pb-2.5 border-b border-[#2C2119]/15">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0 border ${
                tab === t.id
                  ? 'bg-[#E9A83B] text-[#2C2119] border-[#2C2119] font-bold shadow-[0_2px_0_#2C2119]'
                  : 'bg-[#FFF9EB] hover:bg-[#F2E3BF] text-[#3D2E22] border-[#2C2119]/30 font-medium'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-1 space-y-4 flex-1">
          {tab === 'boats' && (
            <div className="space-y-3">
              {allBoatsFound ? (
                <div className="p-3.5 rounded-xl bg-[#DDF0D2] border-2 border-[#5C8E4B] flex items-center gap-3">
                  <Feather className="w-5 h-5 text-[#9D562C] shrink-0" />
                  <p className="text-xs sm:text-sm font-serif text-[#2C2119]">
                    All eight chapters are arranged chronologically—from leaving Biscuit Cotton to an afternoon of paint and stickers—leading straight to <strong className="text-[#9D562C]">The Next Chapter</strong>.
                  </p>
                </div>
              ) : (
                <p className="text-xs font-serif italic text-[#5A4634]">
                  Each folded paper boat discovered across Pondfolk preserves a chapter of the missing story. Tap any unlocked boat to read it again.
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PAPER_BOATS.map((boat) => {
                  const found = discoveredBoats.includes(boat.id);
                  return (
                    <div
                      key={boat.id}
                      className={`p-3.5 rounded-xl border flex gap-3 items-start ${
                        found
                          ? 'pondfolk-parchment-card border-[#2C2119]/40'
                          : 'bg-[#EADBB7]/65 border-[#2C2119]/20 opacity-80'
                      }`}
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden border-2 border-[#2C2119]/35 bg-[#FFF9EB] shrink-0 flex items-center justify-center">
                        {found ? (
                          <StoryImage
                            src={IMAGE_ASSETS[boat.content.illustration]}
                            alt={boat.content.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Lock className="w-5 h-5 text-[#6A533E]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium text-[#9D562C]">
                          Boat {boat.order} · Chapter {boat.chapter}
                        </div>
                        <h3 className="font-serif text-sm font-bold text-[#2C2119] truncate">
                          {found ? boat.content.title : 'Undiscovered Paper Boat'}
                        </h3>
                        <p className="text-xs text-[#4A3829] mt-1 line-clamp-2">
                          {found ? boat.atlasSummary : `Explore ${boat.locationLabel} to uncover this fragment.`}
                        </p>
                        {found && (
                          <button
                            type="button"
                            onClick={() => setActiveBoatId(boat.id)}
                            className="mt-2 text-[11px] font-bold text-[#236B64] hover:underline cursor-pointer"
                          >
                            Read Paper Boat →
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'locations' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MAP_LOCATIONS.map((loc) => {
                const isUnlocked = unlockedLocations.includes(loc.zoneId);
                const art = getZoneIllustrationAsset(loc.zoneId);
                return (
                  <div
                    key={loc.id}
                    className={`rounded-xl overflow-hidden border ${
                      isUnlocked
                        ? 'pondfolk-parchment-card border-[#2C2119]/40'
                        : 'bg-[#EADBB7]/70 border-[#2C2119]/20 opacity-80'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full relative bg-[#E3D1A8] overflow-hidden">
                      <StoryImage
                        src={art.src}
                        alt={isUnlocked ? art.alt : 'Locked Pondfolk area'}
                        className={`w-full h-full object-cover ${isUnlocked ? '' : 'brightness-50 blur-[2px]'}`}
                      />
                    </div>
                    <div className="p-3.5">
                      <div className="text-[11px] font-medium text-[#236B64]">
                        {isUnlocked ? 'Discovered' : loc.unlockRequirementText || 'Locked'}
                      </div>
                      <h3 className="font-serif text-base font-bold text-[#2C2119] mt-0.5">
                        {isUnlocked ? loc.title : 'Uncharted Place'}
                      </h3>
                      <p className="text-xs text-[#4A3829] mt-1">
                        {isUnlocked ? loc.description : 'Progress through Pondfolk’s chapters to reveal this location.'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'characters' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(NPC_PROFILES) as NpcId[]).map((npcId) => {
                const prof = NPC_PROFILES[npcId];
                const portrait = getNpcPortraitAsset(npcId);
                const talked = npcInteractionStates[npcId]?.talkedCount || 0;
                return (
                  <div
                    key={npcId}
                    className="p-3.5 rounded-xl pondfolk-parchment-card flex gap-3 items-start"
                  >
                    <div className="w-16 h-16 rounded-xl border-2 border-[#2C2119]/50 shrink-0 overflow-hidden bg-[#FFF9EB]">
                      <StoryImage
                        src={portrait.src}
                        alt={portrait.alt}
                        style={portrait.imgStyle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-base font-bold text-[#2C2119]">
                          {prof.name}
                        </h3>
                        <span className="text-[11px] font-medium text-[#3B6D36] whitespace-nowrap">
                          {talked > 0 ? `Met · ${talked}` : 'Unmet'}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-[#236B64]">{prof.role}</div>
                      <p className="text-xs text-[#4A3829] mt-1 leading-relaxed">
                        {prof.atlasBio}
                      </p>
                      {finalAtlasPageUnlocked && (
                        <p className="text-[11px] font-serif italic font-semibold text-[#9D562C] mt-1.5">
                          Secret Role: {prof.signatureContribution}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'objects' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {inventoryItems.map((entry) => {
                const item = INVENTORY_CATALOG[entry.id];
                if (!item) return null;
                return (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-xl pondfolk-parchment-card flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <ObjectVisual itemId={entry.id} size="sm" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-[#9D562C] capitalize">
                          {item.category} · {item.isQuestItem ? 'Story Item' : 'Keepsake'}
                        </div>
                        <h4 className="font-serif text-sm font-bold text-[#2C2119]">
                          {item.name}
                        </h4>
                        <p className="text-xs text-[#4A3829] mt-0.5">{item.description}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-semibold text-[#6A533E] shrink-0 tabular-nums">
                      ×{entry.quantity}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'fragments' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl pondfolk-parchment-card space-y-2">
                <h3 className="font-serif text-lg font-bold text-[#2C2119] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#236B64]" />
                  <span>Remembered Moments</span>
                </h3>
                <ul className="space-y-1.5 text-xs text-[#3D2E22]">
                  <li>
                    {completedStoryScenes.includes('arrival_intro') ? '✓' : '○'} Arrived from Biscuit Cotton with an oversized suitcase.
                  </li>
                  <li>
                    {completedStoryScenes.includes('lookout_sunset_scene') ? '✓' : '○'} Quiet sunset conversation, first hug, and held hands at the Great Lookout.
                  </li>
                  <li>
                    {completedStoryScenes.includes('grove_confession_scene') ? '✓' : '○'} Unsigned poem beneath the luminous blossoms & honest confession in Hidden Grove.
                  </li>
                  <li>
                    {completedStoryScenes.includes('cottage_art_scene') ? '✓' : '○'} Stickers & nail-paint afternoon inside Yoda’s Cottage.
                  </li>
                </ul>
              </div>

              {savedCottageArt.saved && (
                <div className="p-4 rounded-xl pondfolk-parchment-card space-y-3">
                  <h3 className="font-serif text-lg font-bold text-[#2C2119]">
                    Saved Cottage Artwork — “An Extremely Serious Art Project”
                  </h3>
                  <div className="flex flex-wrap items-center gap-5">
                    <div
                      className="relative w-32 h-32 rounded-full border-4 border-[#2C2119] shadow-inner flex items-center justify-center"
                      style={{ backgroundColor: savedCottageArt.coatColor }}
                    >
                      <div className="flex gap-5 -mt-6">
                        <span className="w-3.5 h-3.5 rounded-full bg-[#2C2119] border-2 border-[#FFF9EB]" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#2C2119] border-2 border-[#FFF9EB]" />
                      </div>
                      {savedCottageArt.stickers.map((st) => (
                        <span
                          key={st.id}
                          style={{ left: `${st.xPct}%`, top: `${st.yPct}%`, color: st.color }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 text-xs font-bold drop-shadow"
                        >
                          {st.label}
                        </span>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs font-mono font-bold text-[#5A4634]">
                        Painted Fingernail Palette:
                      </div>
                      <div className="flex items-center gap-2">
                        {savedCottageArt.nailColors.map((col, idx) => (
                          <div
                            key={idx}
                            className="w-6 h-8 rounded-t-full border-2 border-[#2C2119]"
                            style={{ backgroundColor: col }}
                            title={`Nail ${idx + 1}`}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-serif italic font-semibold text-[#3B6D36]">
                        {savedCottageArt.stickers.length} sticker(s) placed with care in Yoda’s Cottage.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'birthday_page' && (
            <div>
              {!finalAtlasPageUnlocked ? (
                <div className="p-8 rounded-xl bg-[#EADBB7]/85 border-2 border-[#2C2119]/25 text-center space-y-2">
                  <Lock className="w-7 h-7 text-[#6A533E] mx-auto" />
                  <h3 className="font-serif text-xl font-bold text-[#2C2119]">
                    A Reserved Blank Spread
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A3829] max-w-md mx-auto">
                    This final scrapbook page remains sealed until every paper boat has been uncovered and the final chapter reveals itself.
                  </p>
                </div>
              ) : (
                <div className="p-5 sm:p-6 rounded-xl bg-[#FFF9EB] border-2 border-[#2C2119] space-y-4">
                  <div className="text-center space-y-1">
                    <div className="text-xs font-medium text-[#9D562C]">
                      Final Scrapbook Keepsake · Happy Birthday, {playerName}
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C2119]">
                      Our Missing Chapter, Written Together
                    </h3>
                  </div>

                  <div className="aspect-[16/9] rounded-xl overflow-hidden border-2 border-[#2C2119]">
                    <StoryImage
                      src={IMAGE_ASSETS.pondfolkBirthdayGlade}
                      alt="Pondfolk Birthday Celebration"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <p className="font-serif text-sm sm:text-base text-[#2C2119] leading-relaxed">
                    “Every paper boat from Biscuit Cotton to the Hollow Tree was a piece of the road that brought you here. Thank you for every three-hour conversation, every spontaneous walk through Wildflower Commons, every quiet sunset above the lily pads, and every colourful afternoon.”
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#2C2119]/15">
                    {(Object.keys(NPC_PROFILES) as NpcId[]).map((id) => {
                      const p = NPC_PROFILES[id];
                      return (
                        <div key={id} className="p-2.5 rounded-lg bg-[#F2E3BF] border border-[#2C2119]/25 text-xs">
                          <span className="font-serif font-bold text-[#9D562C]">{p.name}:</span>{' '}
                          <span className="text-[#2C2119]">{p.signatureContribution}</span>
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
};
