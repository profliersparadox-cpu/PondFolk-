import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  FileCode2,
  KeyRound,
  Lock,
  Palette,
  Pin,
  Sparkles,
  Wrench,
  BookOpen,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import {
  COTTAGE_DECORS,
  COTTAGE_RUGS,
  COTTAGE_WALLPAPERS,
  ROOM_TIERS,
} from '../../../data/villageSystems';
import { IMAGE_ASSETS, ImageAssetKey } from '../../../data/imageAssets';
import { CottageDecorArt, CottageRugArt } from '../../CottageDecorArt';
import { OpenAppFn, PondOSPrefs } from '../types';
import { usePondEvidence } from '../PondEvidenceContext';

const RUNES = ['Leaf', 'Star', 'Wave', 'Acorn'] as const;
const TARGET_CODE = [0, 2, 1]; // Leaf · Wave · Star

// Encoded with +3 Caesar shift: "MEET BY WILLOW ARCH" -> "PHHW EB ZLOORZ DUFK"
const CIPHER_TEXT = 'PHHW EB ZLOORZ DUFK';

const MAP_FRAGMENTS_TARGET = ['frag_bridge', 'frag_pond', 'frag_ferns', 'frag_arch'];
const MAP_FRAGMENTS = [
  { id: 'frag_ferns', label: 'III · North-East Fern Trail', hint: 'Marigold ribbon snags' },
  { id: 'frag_bridge', label: 'I · Cedar Arch Bridge', hint: 'Carved “S” peg underneath' },
  { id: 'frag_arch', label: 'IV · Mended Willow Arch', hint: 'Lantern clearing glow' },
  { id: 'frag_pond', label: 'II · Forgotten Pond Bank', hint: 'Where paper boats drift' },
];

interface InventionDef {
  id: string;
  code: string;
  title: string;
  status: string;
  minBeat: number;
  imageAsset: ImageAssetKey;
  summary: string;
  notes: string;
}

const INVENTIONS: InventionDef[] = [
  {
    id: 'inv_boat_keel',
    code: 'BP-01',
    title: 'Self-Righting Paper-Boat Keel',
    status: 'Field-Tested',
    minBeat: 1,
    imageAsset: 'pondfolkPaperBoatPond',
    summary: 'Uses a tiny beeswax drop inside the lower fold so cream messages never capsize in willow gusts.',
    notes: '“Note to self: Yoda used my blueprint three times already—and keeps borrowing my blue-green ink bottle.”',
  },
  {
    id: 'inv_star_lantern',
    code: 'BP-02',
    title: 'Clockwork Star-Lantern',
    status: 'Prototype Ready',
    minBeat: 1,
    imageAsset: 'pondfolkSunsetLookout',
    summary: 'Brass-ribbed lantern projecting gentle constellations across mossy clearings without scaring fireflies.',
    notes: '“Keep this drawer shut when the newcomer visits! All twelve lanterns must match the willow arch.”',
  },
  {
    id: 'inv_wind_vane',
    code: 'BP-03',
    title: 'Pond-Breeze Weather Chime',
    status: 'Installed',
    minBeat: 4,
    imageAsset: 'bgVillageDay',
    summary: 'Tuned reed chimes that hum softly before rain rolls across Wildflower Commons.',
    notes: '“Shibibble kindly oiled the upper hinge during the midnight drizzle.”',
  },
  {
    id: 'inv_arch_pulley',
    code: 'BP-04',
    title: 'Quiet Bunting Pulley Rig',
    status: 'Classified',
    minBeat: 12,
    imageAsset: 'pondfolkBirthdayGlade',
    summary: 'Silent cedar pulleys allowing six friends to hoist marigold bunting effortlessly in a single pull.',
    notes: '“STRICTLY DO NOT SHOW ATHARBO UNTIL THE LADDER IS TIED DOWN.”',
  },
];

interface JasbeanWorkshopAppProps {
  prefs: PondOSPrefs;
  onUpdatePrefs: (patch: Partial<PondOSPrefs>) => void;
  onOpenApp: OpenAppFn;
}

export const JasbeanWorkshopApp: React.FC<JasbeanWorkshopAppProps> = ({
  prefs,
  onUpdatePrefs,
  onOpenApp,
}) => {
  const {
    puzzleSolved,
    solvePuzzle,
    cottageCustom,
    updateCottageCustom,
    timePhase,
    setWeather,
    storyBeat,
    pushToast,
    unlockCollectible,
  } = useGameState();
  const { pinEvidence, hasEvidence } = usePondEvidence();

  const [tab, setTab] = useState<'puzzles' | 'inventions' | 'contraptions' | 'cottage'>('puzzles');

  // 1) Hollow Tree 3-Rune Dial
  const [dials, setDials] = useState<[number, number, number]>([0, 0, 0]);
  const [hint, setHint] = useState('“Look to the pond: first a falling Leaf, then a gentle Wave, then one quiet Star.”');

  // 2) Caesar Ink-Shift Decoder
  const [shift, setShift] = useState(0);
  const decodedText = useMemo(() => {
    return CIPHER_TEXT.split('')
      .map((ch) => {
        const code = ch.charCodeAt(0);
        if (code < 65 || code > 90) return ch;
        return String.fromCharCode(((code - 65 - shift + 26) % 26) + 65);
      })
      .join('');
  }, [shift]);
  const cipherSolved = shift === 3;

  // 3) Map Fragment Order Puzzle
  const [fragOrder, setFragOrder] = useState<string[]>(MAP_FRAGMENTS.map((f) => f.id));
  const mapSolved = fragOrder.every((id, i) => id === MAP_FRAGMENTS_TARGET[i]);

  const swapFrag = (idx: number, dir: -1 | 1) => {
    const next = [...fragOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFragOrder(next);
    if (next.every((id, i) => id === MAP_FRAGMENTS_TARGET[i])) {
      unlockCollectible('stamp_explorer');
      pushToast('Map Route Reconstructed!', 'Bridge → Forgotten Pond → Fern Trail → Willow Arch.');
    }
  };

  const twistDial = (idx: 0 | 1 | 2) => {
    setDials((prev) => {
      const next: [number, number, number] = [...prev];
      next[idx] = (next[idx] + 1) % RUNES.length;
      return next;
    });
  };

  const checkCode = () => {
    if (dials[0] === TARGET_CODE[0] && dials[1] === TARGET_CODE[1] && dials[2] === TARGET_CODE[2]) {
      solvePuzzle();
      setHint('Click! The oak runes align smoothly and release the Hollow Rune Stamp.');
    } else {
      setHint('Hmm, the brass teeth hesitate. Try: Leaf · Wave · Star.');
      pushToast('Not quite yet!', 'Match the clue carved inside Jasbean’s blueprint note.');
    }
  };

  const currentWall =
    COTTAGE_WALLPAPERS.find((w) => w.id === cottageCustom.wallpaper) || COTTAGE_WALLPAPERS[0];

  const toggleContraption = (key: keyof PondOSPrefs['contraptions'], label: string) => {
    const nextVal = !prefs.contraptions[key];
    onUpdatePrefs({
      contraptions: {
        ...prefs.contraptions,
        [key]: nextVal,
      },
    });
    if (key === 'fireflyJar' && nextVal) {
      setWeather('fireflies');
    } else if (key === 'windMeter' && nextVal) {
      setWeather('clear');
    }
    pushToast(
      `${label} ${nextVal ? 'Activated' : 'Resting'}`,
      key === 'fireflyJar' && nextVal
        ? 'Golden fireflies now drift across your PondOS desktop!'
        : 'Jasbean’s brass gears hum cheerfully on the shelf.'
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#E3ECF0] overflow-hidden">
      {/* Blueprint Header Strip */}
      <div className="shrink-0 px-4 py-2.5 bg-[#204D57] text-[#F4F9FA] border-b-2 border-[#133238] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'puzzles' as const, label: 'Ciphers & Puzzles', icon: KeyRound },
            { id: 'inventions' as const, label: 'Blueprints & Notes', icon: FileCode2 },
            { id: 'contraptions' as const, label: 'Contraptions', icon: Wrench },
            { id: 'cottage' as const, label: 'Cottage Studio', icon: Palette },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                tab === id
                  ? 'bg-[#ECD498] text-[#1D2B2E]'
                  : 'bg-[#2D6672] text-[#E6F3F5] hover:bg-[#387A88]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onOpenApp('bulletin')}
          className="text-[11px] font-mono text-[#ECD498] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <Pin className="w-3 h-3" /> Pin Bench
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        {tab === 'puzzles' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 1. Hollow Tree 3-Rune Dial */}
            <div
              className="p-4 rounded-xl border-2 border-[#204D57]/45 text-[#173A42] space-y-3"
              style={{
                backgroundColor: '#EEF5F7',
                backgroundImage:
                  'linear-gradient(rgba(40,95,104,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(40,95,104,0.08) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold">Hollow Tree 3-Rune Dial</h2>
                {puzzleSolved && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#2F6A34]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> UNLOCKED
                  </span>
                )}
              </div>
              <p className="font-serif italic text-xs text-[#27515A] bg-white/75 p-2.5 rounded-lg border border-[#204D57]/20">
                {hint}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([0, 1, 2] as const).map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => twistDial(idx)}
                    className="p-3 rounded-xl bg-[#F6EFE0] border-2 border-[#4A3828]/55 shadow hover:bg-[#FFF9EB] cursor-pointer text-center active:scale-95 transition-transform"
                  >
                    <div className="text-[9px] font-mono uppercase text-[#6A533E]">Dial {idx + 1}</div>
                    <div className="font-serif font-bold text-lg text-[#2C2119]">{RUNES[dials[idx]]}</div>
                  </button>
                ))}
              </div>
              <button type="button" onClick={checkCode} className="pondfolk-btn-honey w-full py-2 text-xs">
                {puzzleSolved ? 'Re-Test Brass Latch' : 'Turn Brass Latch'}
              </button>
            </div>

            {/* 2. Caesar Ink-Shift Decoder */}
            <div className="p-4 rounded-xl border-2 border-[#204D57]/45 bg-[#EEF5F7] text-[#173A42] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold">Caesar Ink-Shift Decoder</h2>
                {cipherSolved && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#2F6A34]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> DECODED
                  </span>
                )}
              </div>
              <p className="text-xs text-[#2D5059]">
                Slide Jasbean’s brass alphabet wheel until the scrambled margin note reads plainly.
              </p>
              <div className="p-3 rounded-lg bg-[#204D57] text-[#FBF2DC] font-mono text-sm tracking-[0.18em] text-center border border-[#133238]">
                {decodedText}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono shrink-0">Shift: -{shift}</span>
                <input
                  type="range"
                  min={0}
                  max={6}
                  value={shift}
                  onChange={(e) => setShift(Number(e.target.value))}
                  aria-label="Cipher letter shift"
                  className="flex-1 accent-[#204D57]"
                />
              </div>
              {cipherSolved && (
                <button
                  type="button"
                  onClick={() =>
                    pinEvidence({
                      id: 'ws_caesar_note',
                      title: 'Decoded Note: Willow Arch',
                      caption: 'Caesar cipher decoded in Jasbean’s Workshop: “MEET BY WILLOW ARCH”.',
                      sourceApp: 'workshop',
                      sourceLabel: "Jasbean's Workshop",
                      category: 'Workshop',
                      investigation: 'birthday',
                      imageAsset: 'pondfolkBirthdayGlade',
                    })
                  }
                  className="pondfolk-btn-moss w-full py-2 text-xs inline-flex items-center justify-center gap-1.5"
                >
                  <Pin className="w-3.5 h-3.5" />
                  {hasEvidence('ws_caesar_note') ? 'Pinned to Bulletin Board' : 'Pin Decoded Clue to Board'}
                </button>
              )}
            </div>

            {/* 3. Map Fragment Reordering Puzzle */}
            <div className="lg:col-span-2 p-4 rounded-xl border-2 border-[#204D57]/45 bg-[#F4F8F9] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#173A42]">
                    Map Fragment Trail Sequence
                  </h2>
                  <p className="text-xs text-[#2D5059]">
                    Arrange the four torn map strips in walking order from the village bridge (I) to the glowing arch (IV).
                  </p>
                </div>
                {mapSolved && (
                  <span className="px-2.5 py-1 rounded bg-[#DDE8CE] border border-[#3F6B43]/40 text-[11px] font-mono font-bold text-[#234721]">
                    Trail Aligned! ✓
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {fragOrder.map((fid, idx) => {
                  const f = MAP_FRAGMENTS.find((x) => x.id === fid)!;
                  const rightSpot = fid === MAP_FRAGMENTS_TARGET[idx];
                  return (
                    <div
                      key={fid}
                      className={`p-3 rounded-lg border-2 flex flex-col gap-2 ${
                        rightSpot ? 'bg-[#E4EED6] border-[#3F6B43]/55' : 'bg-[#FFF9EB] border-[#4A3828]/25'
                      }`}
                    >
                      <div className="text-[10px] font-mono text-[#6A533E]">Slot {idx + 1}</div>
                      <div className="font-serif font-bold text-xs text-[#2C2119]">{f.label}</div>
                      <div className="text-[10px] italic text-[#5A4430] flex-1">{f.hint}</div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => swapFrag(idx, -1)}
                          className="flex-1 py-1 rounded bg-[#E6EFEF] border border-[#204D57]/25 text-[10px] font-mono cursor-pointer disabled:opacity-40"
                        >
                          ← Move
                        </button>
                        <button
                          type="button"
                          disabled={idx === fragOrder.length - 1}
                          onClick={() => swapFrag(idx, 1)}
                          className="flex-1 py-1 rounded bg-[#E6EFEF] border border-[#204D57]/25 text-[10px] font-mono cursor-pointer disabled:opacity-40"
                        >
                          Move →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {mapSolved && (
                <button
                  type="button"
                  onClick={() =>
                    pinEvidence({
                      id: 'ws_map_trail',
                      title: 'Assembled Map Trail',
                      caption: 'Bridge → Forgotten Pond → North-East Ferns → Mended Willow Arch.',
                      sourceApp: 'workshop',
                      sourceLabel: "Jasbean's Workshop",
                      category: 'Workshop',
                      investigation: 'celebration',
                      imageAsset: 'pondfolkWorldMap',
                    })
                  }
                  className="pondfolk-btn-honey px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
                >
                  <Pin className="w-3.5 h-3.5" />
                  {hasEvidence('ws_map_trail') ? 'On Bulletin Board' : 'Pin Trail to Bulletin Board'}
                </button>
              )}
            </div>
          </div>
        )}

        {tab === 'inventions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INVENTIONS.map((inv) => {
              const unlocked = storyBeat >= inv.minBeat || puzzleSolved;
              const evId = `inv_${inv.id}`;
              return (
                <div
                  key={inv.id}
                  className="rounded-xl overflow-hidden border-2 border-[#204D57]/35 bg-[#F7F9FA] flex flex-col"
                >
                  <div className="relative h-36 bg-[#173A42]">
                    <img
                      src={IMAGE_ASSETS[inv.imageAsset]}
                      alt={inv.title}
                      className={`w-full h-full object-cover ${
                        unlocked ? '' : 'grayscale opacity-35 blur-[2px]'
                      }`}
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#204D57]/90 text-[#ECD498] text-[10px] font-mono font-bold">
                      {inv.code} · {inv.status}
                    </span>
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="px-2.5 py-1 rounded bg-[#FAF1D8] text-[10px] font-mono font-bold text-[#2C2119] inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Unlocks Beat {inv.minBeat}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col gap-2">
                    <h3 className="font-serif font-bold text-sm text-[#173A42]">{inv.title}</h3>
                    <p className="text-xs text-[#2D5059] leading-relaxed">{inv.summary}</p>
                    <div className="p-2.5 rounded-lg bg-[#FDF2D2] border border-[#B07228]/30 text-[11px] font-serif italic text-[#4A3828] flex gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8A5A1A]" />
                      <span>{inv.notes}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        pinEvidence({
                          id: evId,
                          title: `Blueprint: ${inv.title}`,
                          caption: inv.summary,
                          sourceApp: 'workshop',
                          sourceLabel: "Jasbean's Workshop",
                          category: 'Workshop',
                          investigation: inv.id === 'inv_arch_pulley' ? 'birthday' : 'suspicious',
                          imageAsset: inv.imageAsset,
                        })
                      }
                      className={`mt-auto py-1.5 text-xs inline-flex items-center justify-center gap-1 ${
                        hasEvidence(evId) ? 'pondfolk-btn-moss' : 'pondfolk-btn-teal'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                      {hasEvidence(evId) ? 'Pinned to Bulletin Board' : 'Pin Blueprint to Board'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'contraptions' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                key: 'fireflyJar' as const,
                title: 'Firefly Glass Jar',
                note: 'Releases gentle golden fireflies floating right across your PondOS desktop wallpaper.',
              },
              {
                key: 'starProjector' as const,
                title: 'Clockwork Star-Lantern',
                note: 'Jasbean’s birthday prototype — casts soft constellation warmth across dusk windows.',
              },
              {
                key: 'windMeter' as const,
                title: 'Paper-Boat Wind Gauge',
                note: 'Tracks gentle pond breezes so morning paper boats always steer toward the bridge.',
              },
              {
                key: 'teaKettleHum' as const,
                title: 'Brass Kettle Timer',
                note: 'Keeps a cozy virtual whistle ready whenever friends stop by Residents for tea.',
              },
            ].map((item) => {
              const on = prefs.contraptions[item.key];
              return (
                <div
                  key={item.key}
                  className={`p-4 rounded-xl border-2 flex flex-col gap-2.5 ${
                    on ? 'bg-[#FFF9EB] border-[#285F68]' : 'bg-[#F0F4F6] border-[#285F68]/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-sm text-[#1E3B42] inline-flex items-center gap-1.5">
                      {on ? (
                        <Sparkles className="w-4 h-4 text-[#B07228]" />
                      ) : (
                        <Compass className="w-4 h-4 text-[#5D7B82]" />
                      )}
                      {item.title}
                    </h3>
                    <span
                      className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                        on ? 'bg-[#CFE0BE] text-[#22411F]' : 'bg-[#DAE4E8] text-[#4C656C]'
                      }`}
                    >
                      {on ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <p className="text-xs text-[#3C5860] leading-relaxed flex-1">{item.note}</p>
                  <button
                    type="button"
                    onClick={() => toggleContraption(item.key, item.title)}
                    className={on ? 'pondfolk-btn-moss py-1.5 text-xs' : 'pondfolk-btn-teal py-1.5 text-xs'}
                  >
                    {on ? 'Rest Contraption' : 'Switch On'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'cottage' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 space-y-2">
              <div className="relative rounded-xl overflow-hidden border-2 border-[#4A3828]/50 aspect-[16/10] bg-[#2C2119] shadow">
                <img
                  src={IMAGE_ASSETS.bgPlayerCottage}
                  alt="Your customizable PondFolk cottage interior"
                  className="w-full h-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 transition-colors duration-300"
                  style={{ backgroundColor: currentWall.overlayTint }}
                />
                <CottageRugArt rugId={cottageCustom.rug} />
                <CottageDecorArt decorId={cottageCustom.decor} timePhase={timePhase} />
              </div>
              <p className="text-[11px] font-serif italic text-[#2D5059]">
                Live cottage model rendered using your selected rug, wall wash, and window accent.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3 bg-[#F7F0E1] p-3.5 rounded-xl border border-[#4A3828]/25">
              <div>
                <h4 className="text-[10px] font-mono uppercase text-[#5A4430] mb-1.5">Wallpaper Wash</h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {COTTAGE_WALLPAPERS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => updateCottageCustom({ wallpaper: w.id })}
                      className={`p-1.5 rounded-lg border text-[11px] flex items-center gap-2 cursor-pointer ${
                        cottageCustom.wallpaper === w.id
                          ? 'bg-[#FFF9EB] border-[#2C2119] font-bold'
                          : 'bg-[#FAF1D8]/70 border-[#4A3828]/25'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-sm border border-[#2C2119]/40 shrink-0"
                        style={{ backgroundColor: w.swatch }}
                      />
                      <span className="truncate">{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-mono uppercase text-[#5A4430] mb-1.5">Braided Floor Rug</h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {COTTAGE_RUGS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => updateCottageCustom({ rug: r.id })}
                      className={`p-1.5 rounded-lg border text-[11px] flex items-center gap-2 cursor-pointer ${
                        cottageCustom.rug === r.id
                          ? 'bg-[#FFF9EB] border-[#2C2119] font-bold'
                          : 'bg-[#FAF1D8]/70 border-[#4A3828]/25'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border shrink-0"
                        style={{ backgroundColor: r.swatch, borderColor: r.border }}
                      />
                      <span className="truncate">{r.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-mono uppercase text-[#5A4430] mb-1.5">Window & Canopy Decor</h4>
                <div className="flex flex-wrap gap-1.5">
                  {COTTAGE_DECORS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => updateCottageCustom({ decor: d.id })}
                      className={`px-2 py-1 rounded border text-[11px] cursor-pointer ${
                        cottageCustom.decor === d.id
                          ? 'bg-[#ECD498] border-[#2C2119] font-bold'
                          : 'bg-[#FAF1D8] border-[#4A3828]/25'
                      }`}
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-mono uppercase text-[#5A4430] mb-1.5">Room Tier</h4>
                <div className="grid grid-cols-3 gap-1.5">
                  {ROOM_TIERS.map((t) => (
                    <button
                      key={t.tier}
                      type="button"
                      onClick={() => updateCottageCustom({ roomTier: t.tier })}
                      className={`px-2 py-1.5 rounded border text-[10px] cursor-pointer ${
                        cottageCustom.roomTier === t.tier
                          ? 'bg-[#CFE0BE] border-[#3F6B43] font-bold'
                          : 'bg-[#FAF1D8] border-[#4A3828]/25'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
