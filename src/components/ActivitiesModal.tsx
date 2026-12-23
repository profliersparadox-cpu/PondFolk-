import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Fish,
  Flame,
  Flower2,
  Heart,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import {
  COLLECTIBLES_CATALOG,
  CollectibleKind,
  getNpcCurrentSlot,
} from '../data/villageSystems';
import { NpcId } from '../data/storyData';
import { ZONE_MAPS } from '../data/worldConfig';
import { playPlop } from '../utils/sound';

const FISH_POOL = [
  'Golden Willow Carp',
  'Speckled Reed Minnow',
  'Silver Lily Perch',
  'Pebble-Back Dace',
  'Amber Pond Loach',
];

const NPC_DIRECTORY: { id: NpcId; name: string; role: string }[] = [
  { id: 'npc_yoda', name: 'Yoda', role: 'Companion & Guide' },
  { id: 'npc_shibibble', name: 'Shibibble', role: 'Literary Archivist' },
  { id: 'npc_ishnoodle', name: 'Ishnoodle', role: 'Cricket Captain' },
  { id: 'npc_atharbo', name: 'Atharbo', role: 'Trading Post Keeper' },
  { id: 'npc_jasbean', name: 'Jasbean', role: 'Clue Analyst' },
  { id: 'npc_shububble', name: 'Ashitella', role: 'Cheerful Friend & Tea Host' },
  { id: 'npc_bramble', name: 'Bramble', role: 'Honey-Scone Baker' },
  { id: 'npc_clover', name: 'Clover', role: 'Greenhouse Botanist' },
  { id: 'npc_pipkin', name: 'Pipkin', role: 'Snail-Mail Postman' },
  { id: 'npc_barnaby', name: 'Barnaby', role: 'Bridge Watcher' },
  { id: 'npc_fern', name: 'Fern', role: 'Wildflower Weaver' },
];

const RUNES = ['☽', '✿', '⛵', '✦'];
const TARGET_CIPHER = [1, 2, 0]; // Daisy, Boat, Crescent Moon

export const ActivitiesModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    fishCaught,
    recordFishCatch,
    gardenBeds,
    interactGardenBed,
    bakedCount,
    recordBake,
    activeParcel,
    parcelsDelivered,
    startParcelDelivery,
    puzzleSolved,
    solvePuzzle,
    collectedExtras,
    relationships,
    discoveredSecrets,
    timePhase,
    soundEnabled,
  } = useGameState();

  // Fishing state
  const [fishPhase, setFishPhase] = useState<'idle' | 'waiting' | 'bite'>('idle');
  const [lastCatch, setLastCatch] = useState<string>('');
  const fishTimerRef = useRef<number | null>(null);

  // Gardening seed selector
  const [seed, setSeed] = useState<'lavender' | 'buttercup' | 'moonpetal'>('lavender');

  // Baking oven dial state
  const [ovenPos, setOvenPos] = useState(15);
  const ovenDirRef = useRef(1);
  const [bakeMsg, setBakeMsg] = useState('Stop the golden oven dial inside the honey crust zone!');
  const [selectedTreat, setSelectedTreat] = useState('Honey Scone');

  // Cipher puzzle dials
  const [dials, setDials] = useState<[number, number, number]>([0, 0, 2]);

  // Album tab
  const [albumTab, setAlbumTab] = useState<'collectibles' | 'friends'>('collectibles');
  const [kindFilter, setKindFilter] = useState<'all' | CollectibleKind>('all');

  useEffect(() => {
    return () => {
      if (fishTimerRef.current) window.clearTimeout(fishTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (activeModal !== 'baking') return;
    const id = window.setInterval(() => {
      setOvenPos((prev) => {
        let next = prev + ovenDirRef.current * 3.1;
        if (next >= 96) {
          next = 96;
          ovenDirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          ovenDirRef.current = 1;
        }
        return next;
      });
    }, 30);
    return () => window.clearInterval(id);
  }, [activeModal]);

  const shell = (subtitle: string, title: string, icon: React.ReactNode, body: React.ReactNode) => (
    <div
      onClick={() => setActiveModal(null)}
      className="fixed inset-0 z-50 bg-[#251C14]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[88vh] flex flex-col pondfolk-panel rounded-2xl p-5 sm:p-6 overflow-y-auto space-y-4"
      >
        <div className="flex items-start justify-between gap-4 pb-3 border-b pondfolk-rule">
          <div>
            <p className="text-xs font-medium text-[#35746C]">{subtitle}</p>
            <h2 className="font-serif text-2xl font-bold text-[#2C2119] flex items-center gap-2">
              {icon}
              <span>{title}</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label={`Close ${title}`}
            className="w-8 h-8 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#2C2119] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {body}
      </div>
    </div>
  );

  // 1. Pond Fishing
  if (activeModal === 'fishing') {
    const castLine = () => {
      if (fishTimerRef.current) window.clearTimeout(fishTimerRef.current);
      setFishPhase('waiting');
      setLastCatch('');
      playPlop(soundEnabled);
      fishTimerRef.current = window.setTimeout(() => {
        setFishPhase('bite');
        playPlop(soundEnabled);
      }, 1500 + Math.random() * 1400);
    };

    const reelIn = () => {
      if (fishPhase !== 'bite') {
        if (fishTimerRef.current) window.clearTimeout(fishTimerRef.current);
        setFishPhase('idle');
        setLastCatch('Too soon—cast gently and wait for the golden ripple!');
        return;
      }
      const caught = FISH_POOL[Math.floor(Math.random() * FISH_POOL.length)];
      setLastCatch(caught);
      setFishPhase('idle');
      recordFishCatch(caught);
    };

    return shell(
      `Pondside Wooden Pier · ${fishCaught.length}/${FISH_POOL.length} Species Caught`,
      'Pond Fishing',
      <Fish className="w-5 h-5 text-[#2E6F67]" />,
      <div className="space-y-4">
        <div className="relative h-48 rounded-xl border-2 border-[#4A3828]/45 bg-[radial-gradient(circle_at_50%_40%,#6DB2AC,#3D7D7B_70%,#295556)] flex flex-col items-center justify-center overflow-hidden">
          <div
            className={`w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all ${
              fishPhase === 'bite'
                ? 'border-[#FFE27D] scale-125 bg-[#FFE27D]/25 animate-ping'
                : fishPhase === 'waiting'
                ? 'border-[#FFF6DC]/55 scale-105'
                : 'border-transparent'
            }`}
          />
          <div
            className={`absolute w-5 h-5 rounded-full border-2 border-[#36281A] shadow-md transition-transform duration-200 ${
              fishPhase === 'bite'
                ? 'bg-[#FFE066] translate-y-2 scale-115'
                : fishPhase === 'waiting'
                ? 'bg-[#D95D43] animate-bounce'
                : 'bg-[#FAF1D8] -translate-y-4'
            }`}
          />
          <p className="absolute bottom-3 px-3 py-1 rounded-full pondfolk-hud-bar text-xs font-medium text-[#2E2216]">
            {fishPhase === 'bite'
              ? 'A nibble! Reel in now!'
              : fishPhase === 'waiting'
              ? 'Waiting quietly for ripples...'
              : lastCatch
              ? `Last: ${lastCatch}`
              : 'Cast your line into the willow pond'}
          </p>
        </div>
        <div className="flex justify-center gap-3">
          {fishPhase === 'idle' ? (
            <button type="button" onClick={castLine} className="pondfolk-btn-honey px-6 py-2.5 text-sm">
              Cast Bobber
            </button>
          ) : (
            <button
              type="button"
              onClick={reelIn}
              className={
                fishPhase === 'bite'
                  ? 'pondfolk-btn-honey px-7 py-2.5 text-sm animate-pulse'
                  : 'pondfolk-btn-parchment px-6 py-2.5 text-sm'
              }
            >
              {fishPhase === 'bite' ? 'Reel In!' : 'Wait for Bite...'}
            </button>
          )}
        </div>
        {fishCaught.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t pondfolk-rule">
            {fishCaught.map((f) => (
              <span
                key={f}
                className="px-2.5 py-1 rounded-full bg-[#DCE8CE] border border-[#4E7532]/30 text-[11px] font-medium text-[#233A19]"
              >
                {f}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 2. Greenhouse Gardening
  if (activeModal === 'gardening') {
    const cropSwatch = (crop: string | null) =>
      crop === 'lavender' ? '#9C7DB8' : crop === 'buttercup' ? '#E8BD46' : '#85C4BC';
    return shell(
      'Clover’s Greenhouse Beds',
      'Gardening',
      <Flower2 className="w-5 h-5 text-[#4E7532]" />,
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs text-[#5A4634]">Choose seed packet:</span>
          <div className="flex gap-1.5">
            {(['lavender', 'buttercup', 'moonpetal'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeed(s)}
                className={`px-3 py-1 rounded-lg text-xs capitalize border cursor-pointer ${
                  seed === s
                    ? 'bg-[#EBD59E] border-[#4A3828]/60 font-semibold text-[#2C2119]'
                    : 'bg-[#FAF3E3] border-[#4A3828]/20 text-[#5A4634]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {gardenBeds.map((bed) => (
            <button
              key={bed.id}
              type="button"
              onClick={() => interactGardenBed(bed.id, seed)}
              className="p-4 rounded-xl border-2 border-[#5D432C]/55 bg-[#7B5A3C]/22 hover:bg-[#7B5A3C]/30 flex flex-col items-center justify-between gap-3 h-40 cursor-pointer transition-all"
            >
              <div className="text-[11px] font-medium text-[#4A3828] capitalize">
                Bed {bed.id + 1} · {bed.stage === 'empty' ? 'Empty' : bed.crop}
              </div>
              <div className="flex items-center justify-center h-14">
                {bed.stage === 'empty' && (
                  <div className="w-12 h-3 rounded-full bg-[#6B4A2F]/55" />
                )}
                {bed.stage === 'planted' && (
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5D432C]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5D432C]" />
                  </div>
                )}
                {bed.stage === 'watered' && (
                  <div className="w-4 h-7 rounded-t-full bg-[#5A8D47] border border-[#2C4722]" />
                )}
                {bed.stage === 'bloom' && (
                  <div
                    className="w-12 h-12 rounded-full border-2 border-[#FFF8E4] shadow-md flex items-center justify-center text-lg text-[#FFFDF5] animate-pulse"
                    style={{ backgroundColor: cropSwatch(bed.crop) }}
                  >
                    ✿
                  </div>
                )}
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3E3] border border-[#4A3828]/25 text-[10px] font-semibold text-[#2E2216]">
                {bed.stage === 'empty'
                  ? `Plant ${seed}`
                  : bed.stage === 'planted'
                  ? 'Water Soil'
                  : bed.stage === 'watered'
                  ? 'Tend Sunlight'
                  : 'Harvest Bouquet'}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 3. Bramble's Bakery
  if (activeModal === 'baking') {
    const pullFromOven = () => {
      const dist = Math.abs(ovenPos - 50);
      const perfect = dist < 12;
      recordBake(perfect, selectedTreat);
      setBakeMsg(
        perfect
          ? `Golden crust perfection! Your ${selectedTreat} smells heavenly.`
          : `Cozy ${selectedTreat} baked! Aim inside the warm center for a golden pin.`
      );
    };

    return shell(
      `Bramble’s Cottage Oven · ${bakedCount} Batches Baked`,
      'Bramble’s Bakery',
      <Flame className="w-5 h-5 text-[#C26234]" />,
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {['Honey Scone', 'Berry Tart', 'Acorn Biscuit'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTreat(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                selectedTreat === t
                  ? 'bg-[#EBD59E] border-[#4A3828]/60 font-semibold text-[#2C2119]'
                  : 'bg-[#FAF3E3] border-[#4A3828]/20 text-[#5A4634]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="p-5 rounded-xl pondfolk-parchment-card space-y-3">
          <div className="relative h-8 rounded-full bg-[#EADBB7] border-2 border-[#4A3828]/65 overflow-hidden">
            <div className="absolute top-0 bottom-0 left-[38%] w-[24%] bg-[#E9A83B]/75 border-x-2 border-[#4A3828]/55" />
            <div
              className="absolute top-0.5 bottom-0.5 w-3.5 -ml-1.5 rounded-full bg-[#C24B34] border border-[#2C2119]"
              style={{ left: `${ovenPos}%` }}
            />
          </div>
          <p className="font-serif italic text-xs text-center text-[#5A4432]">{bakeMsg}</p>
        </div>
        <div className="flex justify-center">
          <button type="button" onClick={pullFromOven} className="pondfolk-btn-honey px-6 py-2.5 text-sm">
            Pull {selectedTreat} from Oven
          </button>
        </div>
      </div>
    );
  }

  // 4. Snail-Mail Parcel Delivery
  if (activeModal === 'parcel_delivery') {
    const destSlot = activeParcel
      ? getNpcCurrentSlot(activeParcel.recipientId, timePhase, 'village')
      : null;

    return shell(
      `Pipkin’s Snail-Mail Counter · ${parcelsDelivered} Delivered`,
      'Parcel Delivery',
      <Mail className="w-5 h-5 text-[#A85332]" />,
      <div className="space-y-4">
        {activeParcel ? (
          <div className="p-4 rounded-xl pondfolk-parchment-card space-y-2">
            <div className="text-xs font-medium text-[#9D562C]">Active Parcel</div>
            <h3 className="font-serif text-lg font-bold text-[#2C2119]">
              {activeParcel.itemLabel}
            </h3>
            <p className="text-xs text-[#4A3829]">Clue: {activeParcel.clue}</p>
            <p className="text-xs font-medium text-[#2E6F67] pt-1">
              Right now ({timePhase}), {activeParcel.recipientName} is at{' '}
              <strong>{ZONE_MAPS[destSlot!.zone].name}</strong> — {destSlot!.activity.toLowerCase()}.
            </p>
            <p className="text-[11px] text-[#6A533E]">
              Walk up and speak to {activeParcel.recipientName} to hand over the parcel (+1 Heart & Thank-You Postcard).
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-xl pondfolk-parchment-card text-center space-y-3">
            <p className="font-serif text-sm text-[#3F2F21]">
              Pipkin has fresh twine-wrapped parcels waiting to reach your neighbors across Pondfolk!
            </p>
            <button
              type="button"
              onClick={startParcelDelivery}
              className="pondfolk-btn-honey px-5 py-2.5 text-sm"
            >
              Accept Next Parcel
            </button>
          </div>
        )}
      </div>
    );
  }

  // 5. Hollow Tree Cipher Puzzle
  if (activeModal === 'cipher_puzzle') {
    const rotate = (idx: number) => {
      if (puzzleSolved) return;
      playPlop(soundEnabled);
      const next = [...dials] as [number, number, number];
      next[idx] = (next[idx] + 1) % RUNES.length;
      setDials(next);
      if (
        next[0] === TARGET_CIPHER[0] &&
        next[1] === TARGET_CIPHER[1] &&
        next[2] === TARGET_CIPHER[2]
      ) {
        solvePuzzle();
      }
    };

    return shell(
      'Ancient Oak Archive Lock',
      'Hollow Tree Cipher',
      <KeyRound className="w-5 h-5 text-[#5A7B48]" />,
      <div className="space-y-4 text-center">
        <p className="font-serif italic text-sm text-[#4A3829]">
          “First blooms the <strong>Daisy</strong>, then sails the <strong>Boat</strong>, beneath the rising <strong>Moon</strong>.”
        </p>
        <div className="flex items-center justify-center gap-4 py-2">
          {dials.map((val, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => rotate(idx)}
              className={`w-20 h-24 rounded-xl border-2 text-4xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all shadow ${
                puzzleSolved
                  ? 'bg-[#DCE8CE] border-[#4E7532] text-[#263C1A]'
                  : 'bg-[#F5E9CC] border-[#4A3828]/60 hover:bg-[#EBDCB8] text-[#3B2816]'
              }`}
            >
              <span>{RUNES[val]}</span>
              <span className="text-[10px] font-sans opacity-60">Turn</span>
            </button>
          ))}
        </div>
        {puzzleSolved && (
          <div className="p-3 rounded-xl bg-[#DCE8CE] border border-[#4E7532]/45 text-xs font-medium text-[#233A19] inline-flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Unlocked! Hollow Rune Stamp added to your Album.</span>
          </div>
        )}
      </div>
    );
  }

  // 6. Unified Collectibles (Stamps, Photos, Souvenirs, Letters) & Friends Album
  if (activeModal === 'album') {
    const filtered = COLLECTIBLES_CATALOG.filter((c) => kindFilter === 'all' || c.kind === kindFilter);
    return shell(
      `${collectedExtras.length}/${COLLECTIBLES_CATALOG.length} Collectibles · ${discoveredSecrets.length}/4 Secrets`,
      'Album & Friends',
      <Stamp className="w-5 h-5 text-[#9D562C]" />,
      <div className="space-y-4">
        <div className="inline-flex gap-1 p-1 pondfolk-dial-tray">
          <button
            type="button"
            onClick={() => setAlbumTab('collectibles')}
            className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
              albumTab === 'collectibles'
                ? 'bg-[#FAF3E3] text-[#2C2119] shadow-sm border border-[#4A3828]/20'
                : 'text-[#6A533E]'
            }`}
          >
            Stamps & Photos
          </button>
          <button
            type="button"
            onClick={() => setAlbumTab('friends')}
            className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
              albumTab === 'friends'
                ? 'bg-[#FAF3E3] text-[#2C2119] shadow-sm border border-[#4A3828]/20'
                : 'text-[#6A533E]'
            }`}
          >
            Friends & Schedules
          </button>
        </div>

        {albumTab === 'collectibles' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'stamp', 'photo', 'souvenir', 'letter'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`px-2.5 py-1 rounded-md text-[11px] capitalize border cursor-pointer ${
                    kindFilter === k
                      ? 'bg-[#EBD59E] border-[#4A3828]/55 font-semibold text-[#2C2119]'
                      : 'bg-[#FAF3E3] border-[#4A3828]/20 text-[#6A533E]'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filtered.map((c) => {
                const owned = collectedExtras.includes(c.id);
                return (
                  <div
                    key={c.id}
                    className={`p-3 rounded-xl border flex items-start gap-3 ${
                      owned
                        ? 'bg-[#FAF3E3] border-[#4A3828]/35'
                        : 'bg-[#EAE1CE]/55 border-[#4A3828]/12 opacity-75'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-lg border border-[#4A3828]/35 flex items-center justify-center text-lg text-[#FFFDF5] shrink-0"
                      style={{ backgroundColor: owned ? c.color : '#B8AC97' }}
                    >
                      {owned ? c.icon : <Lock className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif text-xs font-bold text-[#2C2119]">
                        {owned ? c.title : 'Undiscovered'}
                      </div>
                      <p className="text-[11px] text-[#5A4634] leading-snug mt-0.5">
                        {owned ? c.note : c.howToFind}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {NPC_DIRECTORY.map((npc) => {
              const rel = relationships[npc.id] || { hearts: 1, memory: '' };
              const slot = getNpcCurrentSlot(npc.id, timePhase, 'village');
              return (
                <div
                  key={npc.id}
                  className="p-3 rounded-xl pondfolk-parchment-card space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-serif text-sm font-bold text-[#2C2119]">{npc.name}</div>
                      <div className="text-[10px] text-[#35746C]">{npc.role}</div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Heart
                          key={n}
                          className={`w-3 h-3 ${
                            n <= rel.hearts
                              ? 'fill-[#C85442] text-[#C85442]'
                              : 'text-[#C4B59E]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#4A3829] leading-snug">
                    <Sparkles className="w-3 h-3 inline text-[#C28A22] mr-1" />
                    {rel.memory}
                  </div>
                  <div className="text-[10px] text-[#6A533E]">
                    {timePhase}: <strong>{ZONE_MAPS[slot.zone].name}</strong> · {slot.activity}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return null;
};
