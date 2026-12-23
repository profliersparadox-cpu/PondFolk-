import React from 'react';
import { Check, Home, Lock, Sparkles, X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import {
  COTTAGE_DECORS,
  COTTAGE_RUGS,
  COTTAGE_WALLPAPERS,
  ROOM_TIERS,
} from '../data/villageSystems';
import { getZoneIllustrationAsset } from '../data/imageAssets';

export const HouseCustomModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    cottageCustom,
    updateCottageCustom,
    collectedDewdrops,
  } = useGameState();

  if (activeModal !== 'house_custom') return null;

  const dewdrops = collectedDewdrops.length;
  const wallObj = COTTAGE_WALLPAPERS.find((w) => w.id === cottageCustom.wallpaper) || COTTAGE_WALLPAPERS[0];
  const rugObj = COTTAGE_RUGS.find((r) => r.id === cottageCustom.rug) || COTTAGE_RUGS[0];
  const art = getZoneIllustrationAsset('player_cottage');

  return (
    <div
      onClick={() => setActiveModal(null)}
      className="fixed inset-0 z-50 bg-[#251C14]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Cottage Customisation"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col pondfolk-panel rounded-2xl p-5 sm:p-6 overflow-y-auto space-y-4"
      >
        <div className="flex items-start justify-between gap-4 pb-3 border-b pondfolk-rule">
          <div>
            <p className="text-xs font-medium text-[#4E7532] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C28A22]" />
              <span>{dewdrops} Golden Dewdrops gathered to unlock upgrades</span>
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#2C2119] flex items-center gap-2">
              <Home className="w-5 h-5 text-[#A85332]" />
              <span>Decorate Your Cottage</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close cottage customisation"
            className="w-8 h-8 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#2C2119] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Miniature Room Preview */}
        <div className="relative w-full h-44 sm:h-52 rounded-xl overflow-hidden border-2 border-[#4A3828]/45 shadow-inner">
          <img
            src={art.src}
            alt="Cottage interior preview"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 transition-colors duration-300 pointer-events-none"
            style={{ backgroundColor: wallObj.overlayTint }}
          />
          <div
            className="absolute bottom-3 left-1/2 -translate-x-1/2 w-40 h-9 rounded-full border-2 shadow-md transition-all duration-300 pointer-events-none opacity-85"
            style={{ backgroundColor: rugObj.swatch, borderColor: rugObj.border }}
          />
          {cottageCustom.decor === 'window_geraniums' && (
            <div className="absolute top-[41%] left-1/2 -translate-x-1/2 flex gap-3 pointer-events-none">
              <span className="w-3.5 h-3.5 rounded-full bg-[#D15548] border border-[#FFF5E2] shadow" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#E06D56] border border-[#FFF5E2] shadow" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#D15548] border border-[#FFF5E2] shadow" />
            </div>
          )}
          {cottageCustom.decor === 'lantern_garland' && (
            <div className="absolute top-6 inset-x-12 flex justify-between pointer-events-none">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="w-3.5 h-3.5 rounded-full bg-[#FFE288] shadow-[0_0_10px_#FFC94B]"
                />
              ))}
            </div>
          )}
          {cottageCustom.decor === 'hanging_ivy' && (
            <div className="absolute top-0 inset-x-10 flex justify-between pointer-events-none">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="w-3 h-10 rounded-b-full bg-[#4F7D3E]/85" />
              ))}
            </div>
          )}
          {cottageCustom.decor === 'brass_chimes' && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 flex gap-2 pointer-events-none">
              {[0, 1, 2].map((i) => (
                <span key={i} className="w-1.5 h-11 rounded-b bg-[#E6C062] shadow-[0_0_8px_#FFE082]" />
              ))}
            </div>
          )}
          <div className="absolute bottom-2 left-3 px-2.5 py-0.5 rounded-full pondfolk-hud-bar text-[11px] font-medium text-[#2E2216]">
            Tier {cottageCustom.roomTier} · {ROOM_TIERS.find((t) => t.tier === cottageCustom.roomTier)?.name}
          </div>
        </div>

        {/* Wallpapers */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#6A533E]">Wallpaper Tone</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {COTTAGE_WALLPAPERS.map((wp) => {
              const unlocked = dewdrops >= wp.costDewdrops;
              const active = cottageCustom.wallpaper === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => updateCottageCustom({ wallpaper: wp.id })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#F3E5BE] border-[#4A3828]/70 shadow-sm'
                      : unlocked
                      ? 'bg-[#FAF3E3] border-[#4A3828]/20 hover:bg-[#F3E8D0] cursor-pointer'
                      : 'bg-[#EDE5D4]/60 border-[#4A3828]/12 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className="w-5 h-5 rounded-md border border-[#4A3828]/35"
                      style={{ backgroundColor: wp.swatch }}
                    />
                    {active ? (
                      <Check className="w-3.5 h-3.5 text-[#4E7532]" />
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-[#8F651D]">
                        <Lock className="w-3 h-3" /> {wp.costDewdrops}
                      </span>
                    ) : null}
                  </div>
                  <div className="font-serif text-xs font-semibold text-[#2E2216]">{wp.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Woven Rugs */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#6A533E]">Braided Rug</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {COTTAGE_RUGS.map((r) => {
              const unlocked = dewdrops >= r.costDewdrops;
              const active = cottageCustom.rug === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => updateCottageCustom({ rug: r.id })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#F3E5BE] border-[#4A3828]/70 shadow-sm'
                      : unlocked
                      ? 'bg-[#FAF3E3] border-[#4A3828]/20 hover:bg-[#F3E8D0] cursor-pointer'
                      : 'bg-[#EDE5D4]/60 border-[#4A3828]/12 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className="w-7 h-3.5 rounded-full border-2"
                      style={{ backgroundColor: r.swatch, borderColor: r.border }}
                    />
                    {active ? (
                      <Check className="w-3.5 h-3.5 text-[#4E7532]" />
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-[#8F651D]">
                        <Lock className="w-3 h-3" /> {r.costDewdrops}
                      </span>
                    ) : null}
                  </div>
                  <div className="font-serif text-xs font-semibold text-[#2E2216]">{r.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Garden / Window Decor */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#6A533E]">Window & Garden Decor</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {COTTAGE_DECORS.map((d) => {
              const unlocked = dewdrops >= d.costDewdrops;
              const active = cottageCustom.decor === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => updateCottageCustom({ decor: d.id })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#F3E5BE] border-[#4A3828]/70 shadow-sm'
                      : unlocked
                      ? 'bg-[#FAF3E3] border-[#4A3828]/20 hover:bg-[#F3E8D0] cursor-pointer'
                      : 'bg-[#EDE5D4]/60 border-[#4A3828]/12 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-serif text-[11px] font-semibold text-[#2E2216] leading-tight">
                      {d.name}
                    </span>
                    {active ? (
                      <Check className="w-3 h-3 text-[#4E7532] shrink-0" />
                    ) : !unlocked ? (
                      <span className="text-[10px] text-[#8F651D] shrink-0">{d.costDewdrops}</span>
                    ) : null}
                  </div>
                  <div className="text-[10px] text-[#6A533E] leading-snug">{d.note}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Room Upgrade Tier */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#6A533E]">Room Upgrade</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {ROOM_TIERS.map((rt) => {
              const unlocked = dewdrops >= rt.costDewdrops;
              const active = cottageCustom.roomTier === rt.tier;
              return (
                <button
                  key={rt.tier}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => updateCottageCustom({ roomTier: rt.tier })}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#DCE8CE] border-[#4E7532]/65 shadow-sm'
                      : unlocked
                      ? 'bg-[#FAF3E3] border-[#4A3828]/20 hover:bg-[#F3E8D0] cursor-pointer'
                      : 'bg-[#EDE5D4]/60 border-[#4A3828]/12 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between font-serif text-xs font-bold text-[#2C2119]">
                    <span>
                      Tier {rt.tier} · {rt.name}
                    </span>
                    {!unlocked && (
                      <span className="text-[10px] text-[#8F651D] inline-flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> {rt.costDewdrops}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#5A4634] mt-0.5">{rt.note}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
