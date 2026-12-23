import React, { useState } from 'react';
import { Compass, Feather, Lock, Mail, MapPin, Navigation, Sparkles, X } from 'lucide-react';
import { MAP_LOCATIONS, MapLocationMeta, ZONE_MAPS } from '../data/worldConfig';
import { IMAGE_ASSETS, getZoneIllustrationAsset } from '../data/imageAssets';
import { useGameState } from '../context/GameStateContext';
import { NpcId, ZoneId } from '../data/storyData';
import { NPC_SCHEDULES } from '../data/villageSystems';
import { VirtualInputRef } from './GameCanvas';
import { StoryImage } from './StoryImage';

const NPC_SHORT_NAME: Record<Exclude<NpcId, 'npc_yoda'>, string> = {
  npc_shibibble: 'Shibibble',
  npc_ishnoodle: 'Ishnoodle',
  npc_atharbo: 'Atharbo',
  npc_jasbean: 'Jasbean',
  npc_shububble: 'Ashitella',
  npc_bramble: 'Bramble',
  npc_clover: 'Clover',
  npc_pipkin: 'Pipkin',
  npc_barnaby: 'Barnaby',
  npc_fern: 'Fern',
};

interface WorldMapModalProps {
  inputBridgeRef: React.MutableRefObject<VirtualInputRef>;
}

const QUICK_SPAWN: Record<ZoneId, { x: number; y: number }> = {
  player_cottage: { x: 360, y: 315 },
  village: { x: 735, y: 560 },
  wildflower_commons: { x: 140, y: 420 },
  great_lookout: { x: 430, y: 460 },
  hidden_grove: { x: 170, y: 420 },
  yoda_cottage: { x: 360, y: 410 },
  hollow_tree: { x: 360, y: 410 },
  birthday_clearing: { x: 460, y: 530 },
};

export const WorldMapModal: React.FC<WorldMapModalProps> = ({ inputBridgeRef }) => {
  const {
    activeModal,
    setActiveModal,
    currentLocation,
    unlockedLocations,
    currentChapter,
    discoveredBoats,
    timePhase,
    activeParcel,
    discoveredSecrets,
  } = useGameState();

  const [selectedLoc, setSelectedLoc] = useState<MapLocationMeta>(
    () => MAP_LOCATIONS.find((l) => l.zoneId === currentLocation) || MAP_LOCATIONS[0]
  );

  if (activeModal !== 'world_map') return null;

  const activePinZone: ZoneId =
    currentChapter === 1 || currentChapter === 2
      ? 'village'
      : currentChapter === 3
      ? 'wildflower_commons'
      : currentChapter === 4
      ? !discoveredBoats.includes('boat_06')
        ? 'great_lookout'
        : 'hidden_grove'
      : !discoveredBoats.includes('boat_08')
      ? 'yoda_cottage'
      : unlockedLocations.includes('birthday_clearing')
      ? 'birthday_clearing'
      : 'hollow_tree';

  const isSelectedUnlocked = unlockedLocations.includes(selectedLoc.zoneId);
  const previewArt = getZoneIllustrationAsset(selectedLoc.zoneId);
  const canTravelHere = isSelectedUnlocked && selectedLoc.zoneId !== currentLocation;
  const visitorsHere = (Object.keys(NPC_SCHEDULES) as Exclude<NpcId, 'npc_yoda'>[])
    .filter((id) => NPC_SCHEDULES[id][timePhase].zone === selectedLoc.zoneId)
    .map((id) => ({ id, name: NPC_SHORT_NAME[id], activity: NPC_SCHEDULES[id][timePhase].activity }));
  const parcelZone = activeParcel ? NPC_SCHEDULES[activeParcel.recipientId][timePhase].zone : null;

  return (
    <div
      onClick={() => setActiveModal(null)}
      className="fixed inset-0 z-50 bg-[#2C2119]/62 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Illustrated Pondfolk Map"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto pondfolk-panel rounded-2xl p-5 sm:p-7"
      >
        <div className="pondfolk-tape-tan w-16 h-4 -rotate-3 absolute top-2 left-6 pointer-events-none" />
        <div className="pondfolk-tape-gold w-14 h-3.5 rotate-6 absolute top-2 right-14 pointer-events-none" />

        <div className="flex items-start justify-between gap-4 pb-4 border-b pondfolk-rule mb-5 pt-2">
          <div>
            <p className="text-xs font-medium text-[#236B64]">
              Cartography of Pondfolk · {unlockedLocations.length}/{MAP_LOCATIONS.length} Locations Unlocked
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C2119]">
              Interactive Village Map
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close map"
            className="w-9 h-9 rounded-lg border-2 border-[#2C2119] bg-[#F2E3BF] hover:bg-[#E7D4A7] flex items-center justify-center text-[#2C2119] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Illustrated Map Canvas */}
        <div className="relative w-full aspect-[16/10] rounded-xl border-2 border-[#2C2119] bg-[#EFE2C4] overflow-hidden shadow-inner">
          <StoryImage
            src={IMAGE_ASSETS.pondfolkWorldMap}
            alt="Illustrated Pondfolk Village Map"
            className="w-full h-full object-cover"
          />

          <div className="absolute left-3 bottom-3 px-2.5 py-1 rounded-lg border-2 border-[#2C2119] bg-[#FAF1D8]/95 font-serif text-[11px] font-bold text-[#2C2119] pointer-events-none">
            N · Pondfolk Shire
          </div>

          {MAP_LOCATIONS.map((loc) => {
            const unlocked = unlockedLocations.includes(loc.zoneId);
            const isHere = loc.zoneId === currentLocation;
            const isQuest = loc.zoneId === activePinZone;
            const isSelected = selectedLoc.id === loc.id;
            const hideSpoilerName = loc.zoneId === 'birthday_clearing' && !unlocked;

            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => setSelectedLoc(loc)}
                style={{ left: `${loc.xPct}%`, top: `${loc.yPct}%` }}
                aria-label={unlocked ? loc.title : 'Unexplored Area'}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
                  isSelected ? 'scale-115 z-20' : 'hover:scale-110 z-10'
                }`}
              >
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border-2 text-[11px] font-bold shadow-md whitespace-nowrap ${
                    isHere
                      ? 'bg-[#E9A83B] text-[#2C2119] border-[#2C2119]'
                      : isSelected
                      ? 'bg-[#3FA89E] text-[#FFF9EB] border-[#2C2119]'
                      : unlocked
                      ? 'bg-[#FAF1D8]/95 text-[#2C2119] border-[#2C2119]'
                      : 'bg-[#E7D7B2]/92 text-[#6A533E] border-[#2C2119]/50'
                  }`}
                >
                  {isHere ? (
                    <MapPin className="w-3 h-3 text-[#2C2119]" />
                  ) : isQuest && unlocked ? (
                    <Feather className="w-3 h-3 text-[#C96B4F]" />
                  ) : !unlocked ? (
                    <Lock className="w-3 h-3 text-[#6A533E]" />
                  ) : (
                    <Compass className="w-3 h-3 text-[#5C8E4B]" />
                  )}
                  <span className="hidden sm:inline">
                    {unlocked && !hideSpoilerName ? loc.title : 'Locked Area'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Location Card + Quick-Travel */}
        <div className="mt-4 p-4 rounded-xl pondfolk-parchment-card flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-full sm:w-44 aspect-[16/10] rounded-lg overflow-hidden border-2 border-[#2C2119]/40 bg-[#FFF9EB] shrink-0">
            <StoryImage
              src={isSelectedUnlocked ? previewArt.src : IMAGE_ASSETS.sceneHiddenGrove}
              alt={isSelectedUnlocked ? previewArt.alt : 'Locked Pondfolk path'}
              className={`w-full h-full object-cover ${isSelectedUnlocked ? '' : 'brightness-55 blur-[2px]'}`}
            />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-lg font-bold text-[#2C2119]">
                {isSelectedUnlocked ? selectedLoc.title : 'Locked Pondfolk Trail'}
              </h3>
              {selectedLoc.zoneId === currentLocation && (
                <span className="text-xs font-medium text-[#9D562C]">· You are here</span>
              )}
              {selectedLoc.zoneId === activePinZone && isSelectedUnlocked && (
                <span className="text-xs font-medium text-[#236B64]">· Current Chapter Stop</span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#4A3829] mt-1">
              {isSelectedUnlocked
                ? selectedLoc.description
                : selectedLoc.zoneId === 'birthday_clearing'
                ? 'A cordoned forest glade north-east of the Village Square.'
                : selectedLoc.unlockRequirementText || 'Continue exploring to unlock this location.'}
            </p>
            {isSelectedUnlocked && (
              <p className="text-xs font-serif italic font-semibold text-[#3B6D36] mt-1.5">
                {selectedLoc.activityHint}
              </p>
            )}
            {isSelectedUnlocked && visitorsHere.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {visitorsHere.map((v) => (
                  <span
                    key={v.id}
                    title={v.activity}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                      activeParcel?.recipientId === v.id
                        ? 'bg-[#F5D6B8] border-[#9D562C]/55 text-[#612C14]'
                        : 'bg-[#FAF3E3] border-[#4A3828]/20 text-[#4A3828]'
                    }`}
                  >
                    {activeParcel?.recipientId === v.id && <Mail className="w-2.5 h-2.5 inline mr-1" />}
                    {v.name} · {v.activity}
                  </span>
                ))}
              </div>
            )}
            {selectedLoc.zoneId === 'hidden_grove' && discoveredSecrets.includes('secret_village_willow') && (
              <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#2E6F67]">
                <Sparkles className="w-3 h-3" />
                <span>Secret Willow Path unlocked</span>
              </div>
            )}
            {parcelZone && parcelZone === selectedLoc.zoneId && (
              <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#A85332]">
                <Mail className="w-3 h-3" />
                <span>Parcel delivery destination!</span>
              </div>
            )}
          </div>

          {canTravelHere && (
            <button
              type="button"
              onClick={() => {
                const target = QUICK_SPAWN[selectedLoc.zoneId] || {
                  x: ZONE_MAPS[selectedLoc.zoneId].width / 2,
                  y: ZONE_MAPS[selectedLoc.zoneId].height * 0.72,
                };
                setActiveModal(null);
                inputBridgeRef.current.teleportToLocation(selectedLoc.zoneId, target.x, target.y);
              }}
              className="pondfolk-btn-honey inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs shrink-0 whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Travel Here</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
