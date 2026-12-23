import React, { useEffect, useRef, useState } from 'react';
import { Award, Check, Feather, Heart, Paintbrush, Trophy, X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import { IMAGE_ASSETS } from '../data/imageAssets';
import { SavedSticker } from '../managers/gameManagers';
import { playChime, playPlop } from '../utils/sound';
import { StoryImage } from './StoryImage';

const STICKER_STAMPS = [
  { label: '★', name: 'Gold Star', color: '#E9B44C' },
  { label: '✿', name: 'Daisy', color: '#F29FB1' },
  { label: '♣', name: 'Clover', color: '#88AA68' },
  { label: '♥', name: 'Heart', color: '#DE6E7D' },
  { label: '⛵', name: 'Boat', color: '#F5EEDD' },
  { label: '✦', name: 'Sparkle', color: '#7DE8DE' },
];

const NAIL_VARNISHES = ['#E9B44C', '#7BA7A0', '#B66248', '#6A8A4F', '#F29FB1', '#B388EB'];
const COAT_SHADES = ['#6A8A4F', '#88AA68', '#5C8F87', '#C79B44', '#B46F5A'];

export const MiniGamesModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    activeStoryScene,
    setActiveStoryScene,
    cricketBestScore,
    completeCricketGame,
    savedCottageArt,
    saveCottageArtwork,
    completeLookoutSunsetScene,
    completeGroveConfessionScene,
    soundEnabled,
  } = useGameState();

  // Cricket Mini-Game State
  const [ballsLeft, setBallsLeft] = useState(6);
  const [runs, setRuns] = useState(0);
  const [lastShot, setLastShot] = useState('Line up the moving pitch marker and hit Swing Bat!');
  const [cricketDone, setCricketDone] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  const sliderDirRef = useRef(1);

  // Cottage Art Activity State
  const [coatColor, setCoatColor] = useState(savedCottageArt.coatColor);
  const [nailColors, setNailColors] = useState<[string, string, string, string]>(
    savedCottageArt.nailColors
  );
  const [activeVarnish, setActiveVarnish] = useState(NAIL_VARNISHES[0]);
  const [activeSticker, setActiveSticker] = useState(STICKER_STAMPS[0]);
  const [stickers, setStickers] = useState<SavedSticker[]>(savedCottageArt.stickers);

  // Scripted Narrative Scene Steps
  const [sceneStep, setSceneStep] = useState(0);

  useEffect(() => {
    if (activeModal === 'cricket_game') {
      setBallsLeft(6);
      setRuns(0);
      setLastShot('Ishnoodle bowls toward your crease—time your swing!');
      setCricketDone(false);
    } else if (activeModal === 'art_activity') {
      setCoatColor(savedCottageArt.coatColor);
      setNailColors(savedCottageArt.nailColors);
      setStickers(savedCottageArt.stickers);
    }
  }, [activeModal, savedCottageArt]);

  useEffect(() => {
    if (activeStoryScene) {
      setSceneStep(0);
    }
  }, [activeStoryScene]);

  useEffect(() => {
    if (activeModal !== 'cricket_game' || cricketDone) return;
    const id = window.setInterval(() => {
      setSliderPos((prev) => {
        let next = prev + sliderDirRef.current * 4.2;
        if (next >= 96) {
          next = 96;
          sliderDirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          sliderDirRef.current = 1;
        }
        return next;
      });
    }, 30);
    return () => window.clearInterval(id);
  }, [activeModal, cricketDone]);

  const handleCricketSwing = () => {
    if (cricketDone || ballsLeft <= 0) return;
    const distFromCenter = Math.abs(sliderPos - 50);
    let scored = 0;
    let msg = '';
    if (distFromCenter < 7) {
      scored = 6;
      msg = 'SIX! Clean over the wildflower hedge! Ishnoodle cheers!';
      playChime(soundEnabled);
    } else if (distFromCenter < 15) {
      scored = 4;
      msg = 'FOUR! Crisp boundary past the buttercup patch!';
      playChime(soundEnabled);
    } else if (distFromCenter < 26) {
      scored = 2;
      msg = 'Two swift runs between the wooden wickets!';
      playPlop(soundEnabled);
    } else if (distFromCenter < 35) {
      scored = 1;
      msg = 'Gentle tap into the clover for 1 run.';
      playPlop(soundEnabled);
    } else {
      scored = 0;
      msg = 'Whiffed past the outside edge—dot ball!';
      playPlop(soundEnabled);
    }
    const nextRuns = runs + scored;
    const nextBalls = ballsLeft - 1;
    setRuns(nextRuns);
    setBallsLeft(nextBalls);
    setLastShot(msg);
    if (nextBalls === 0) {
      setCricketDone(true);
      completeCricketGame(nextRuns);
    }
  };

  // 1. Dedicated Quiet Great Lookout Sunset Narrative Scene
  if (activeStoryScene === 'lookout_sunset') {
    const beats = [
      {
        tag: 'The Great Lookout · Sunset Terrace',
        text: 'Up here on the high garden terrace, the whole village shrinks to warm amber rooftops and lantern dots. A gentle wind moves through the potted roses while the horizon turns deep gold.',
        btn: 'Sit Beside Yoda',
      },
      {
        tag: 'Quiet Honest Words',
        text: 'Neither of you rushes to fill the silence. You talk through the things that felt difficult to say down in the busy Square—and Yoda listens, never glancing away or looking at the clock.',
        btn: 'Share a Quiet Hug',
      },
      {
        tag: 'Above the Lily Pads',
        text: 'For a long, warm moment, you lean into your first hug high above the sleeping pond. When you sit back down along the wooden bench, your hands rest folded gently together as dusk settles over Pondfolk.',
        btn: 'Unfold Boat 06 Beside the Bench',
      },
    ];
    const current = beats[Math.min(sceneStep, beats.length - 1)];

    return (
      <div
        onClick={() => setActiveStoryScene(null)}
        className="fixed inset-0 z-50 bg-[#2C2119]/65 flex items-center justify-center p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Sunset at the Great Lookout"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl pondfolk-panel rounded-2xl overflow-hidden"
        >
          <div className="relative aspect-[16/9] max-h-72 w-full bg-[#5E2E14] border-b-2 border-[#2C2119] overflow-hidden">
            <StoryImage
              src={IMAGE_ASSETS.pondfolkSunsetLookout}
              alt="The Great Lookout garden terrace at sunset"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2C2119]/85 via-[#5E2E14]/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5">
              <div className="text-xs font-medium text-[#FFD88A]">
                {current.tag} · Scene {sceneStep + 1} of {beats.length}
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFF9EB]">
                Above the Quiet Village
              </h2>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <p className="font-serif text-base sm:text-lg text-[#2C2119] leading-relaxed">
              {current.text}
            </p>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStoryScene(null)}
                className="text-xs font-semibold text-[#6F543D] hover:text-[#2C2119] cursor-pointer"
              >
                Step back for a moment
              </button>
              <button
                type="button"
                onClick={() => {
                  playPlop(soundEnabled);
                  if (sceneStep < beats.length - 1) {
                    setSceneStep((s) => s + 1);
                  } else {
                    completeLookoutSunsetScene();
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#E9A83B] hover:bg-[#DC9928] text-[#2C2119] border-2 border-[#2C2119] rounded-xl shadow-[0_2px_0_#2C2119] cursor-pointer"
              >
                <Heart className="w-4 h-4" />
                <span>{current.btn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Hidden Grove Unsigned Letter & Confession Scene
  if (activeStoryScene === 'grove_confession') {
    const beats = [
      {
        tag: 'Hidden Grove · Luminous Blossoms',
        text: 'Beneath the glowing petals beside the dark emerald pond lies a small folded poem. Along the corner margin, someone sketched two tiny frogs standing side by side.',
        btn: 'Examine the Ink & Handwriting',
      },
      {
        tag: 'Jasbean’s Clue Confirmed',
        text: 'The same neat nib stroke you noticed on the paper boats—and the same quiet fondness tucked between every word. Yoda watches the ripples nervously, waiting for you to look up.',
        btn: 'Say What You’ve Been Keeping Quiet',
      },
      {
        tag: 'An Honest Confession',
        text: 'You admit what you have been holding onto ever since those three-hour talks by the riverbank. Yoda smiles softly, steps closer beneath the glowing petals, and shares a sweet, quiet first kiss.',
        btn: 'Pick Up Boat 07',
      },
    ];
    const current = beats[Math.min(sceneStep, beats.length - 1)];

    return (
      <div
        onClick={() => setActiveStoryScene(null)}
        className="fixed inset-0 z-50 bg-[#2C2119]/65 flex items-center justify-center p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Hidden Grove Unsigned Poem"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl pondfolk-panel rounded-2xl overflow-hidden"
        >
          <div className="relative aspect-[16/9] max-h-72 w-full bg-[#19332D] border-b-2 border-[#2C2119] overflow-hidden">
            <StoryImage
              src={IMAGE_ASSETS.sceneHiddenGrove}
              alt="Luminous flowers in the Hidden Grove"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#19332D]/85 via-[#19332D]/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5">
              <div className="text-xs font-medium text-[#9CF2E8]">
                {current.tag} · Scene {sceneStep + 1} of {beats.length}
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFF9EB]">
                The Unsigned Poem
              </h2>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <p className="font-serif text-base sm:text-lg text-[#2C2119] leading-relaxed">
              {current.text}
            </p>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStoryScene(null)}
                className="text-xs font-semibold text-[#6F543D] hover:text-[#2C2119] cursor-pointer"
              >
                Pause
              </button>
              <button
                type="button"
                onClick={() => {
                  playChime(soundEnabled);
                  if (sceneStep < beats.length - 1) {
                    setSceneStep((s) => s + 1);
                  } else {
                    completeGroveConfessionScene();
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#3FA89E] hover:bg-[#32938A] text-[#FFFDF7] border-2 border-[#2C2119] rounded-xl shadow-[0_2px_0_#2C2119] cursor-pointer"
              >
                <Feather className="w-4 h-4" />
                <span>{current.btn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Ishnoodle's Cricket Mini-Game
  if (activeModal === 'cricket_game') {
    return (
      <div
        onClick={() => setActiveModal(null)}
        className="fixed inset-0 z-50 bg-[#2C2119]/60 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Village Cricket Field"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg pondfolk-panel rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-4 border-b pondfolk-rule pb-3">
            <div>
              <p className="text-xs font-medium text-[#9D562C]">
                Wildflower Commons · With Ishnoodle
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#2C2119]">
                Village Cricket Over
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close cricket game"
              className="w-9 h-9 rounded-lg border-2 border-[#2C2119] bg-[#FFF9EB] hover:bg-[#F2E3BF] flex items-center justify-center text-[#2C2119] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl pondfolk-parchment-card">
              <div className="text-[10px] font-mono font-semibold text-[#6F543D]">SCORE</div>
              <div className="font-serif text-2xl font-bold tabular-nums text-[#9D562C]">{runs}</div>
            </div>
            <div className="p-2.5 rounded-xl pondfolk-parchment-card">
              <div className="text-[10px] font-mono font-semibold text-[#6F543D]">BALLS LEFT</div>
              <div className="font-serif text-2xl font-bold tabular-nums text-[#2C2119]">{ballsLeft}</div>
            </div>
            <div className="p-2.5 rounded-xl pondfolk-parchment-card">
              <div className="text-[10px] font-mono font-semibold text-[#6F543D]">BEST OVER</div>
              <div className="font-serif text-2xl font-bold tabular-nums text-[#3E6B32]">{cricketBestScore}</div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FFF9EB] border-2 border-[#2C2119] space-y-3">
            <div className="relative h-7 rounded-full bg-[#EADBB7] border-2 border-[#2C2119] overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-[43%] w-[14%] bg-[#E9A83B]/75 border-x-2 border-[#2C2119]"
              />
              <div
                aria-hidden="true"
                className="absolute top-0.5 bottom-0.5 w-3.5 -ml-1.5 rounded-full bg-[#C96B4F] border border-[#2C2119] shadow"
                style={{ left: `${sliderPos}%` }}
              />
            </div>
            <p className="text-xs font-serif italic text-center text-[#5A4432]">{lastShot}</p>
          </div>

          {!cricketDone ? (
            <button
              type="button"
              onClick={handleCricketSwing}
              className="w-full py-3 text-sm font-bold bg-[#E9A83B] hover:bg-[#DC9928] text-[#2C2119] border-2 border-[#2C2119] rounded-xl shadow-[0_2px_0_#2C2119] cursor-pointer"
            >
              Swing Bat!
            </button>
          ) : (
            <div className="p-4 rounded-xl bg-[#D9E8CB] border-2 border-[#2C2119] space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 font-serif text-lg font-bold text-[#2C2119]">
                {runs >= 18 ? <Trophy className="w-5 h-5 text-[#9D562C]" /> : <Award className="w-5 h-5 text-[#3E6B32]" />}
                <span>Over Complete — {runs} Runs!</span>
              </div>
              <p className="text-xs text-[#4A3828]">
                {runs >= 18
                  ? 'Splendid batting! Ishnoodle pinned the Village Cricket Crest onto your coat!'
                  : 'Great match! Score 18+ runs anytime for Ishnoodle’s Cricket Crest.'}
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setBallsLeft(6);
                    setRuns(0);
                    setCricketDone(false);
                    setLastShot('Fresh over! Line up the pitch marker!');
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-[#FFF9EB] hover:bg-[#F2E3BF] border-2 border-[#2C2119] rounded-lg text-[#2C2119] cursor-pointer"
                >
                  Play Another Over
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-5 py-2 text-xs font-bold bg-[#E9A83B] hover:bg-[#DC9928] text-[#2C2119] border-2 border-[#2C2119] rounded-lg cursor-pointer"
                >
                  Return to Commons
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. Yoda's Cottage Sticker & Nail-Paint Art Project
  if (activeModal === 'art_activity') {
    const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
      const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
      playPlop(soundEnabled);
      setStickers((prev) => [
        ...prev.slice(-11),
        {
          id: `st_${Date.now()}_${Math.random()}`,
          label: activeSticker.label,
          color: activeSticker.color,
          xPct,
          yPct,
        },
      ]);
    };

    return (
      <div
        onClick={() => setActiveModal(null)}
        className="fixed inset-0 z-50 bg-[#2C2119]/60 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="An Extremely Serious Art Project"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl pondfolk-panel rounded-2xl p-5 sm:p-6 space-y-4 my-auto"
        >
          <div className="flex items-start justify-between gap-4 border-b pondfolk-rule pb-3">
            <div>
              <p className="text-xs font-medium text-[#9D562C]">
                Yoda’s Cottage · Craft Table
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#2C2119]">
                An Extremely Serious Art Project
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close craft activity"
              className="w-9 h-9 rounded-lg border-2 border-[#2C2119] bg-[#FFF9EB] hover:bg-[#F2E3BF] flex items-center justify-center text-[#2C2119] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Interactive Sticker Canvas */}
            <div className="space-y-2 text-center">
              <div className="text-xs font-mono font-semibold text-[#5A4432]">
                Tap frog face to place “{activeSticker.name}” stickers ({stickers.length} placed)
              </div>
              <div
                onClick={handleCanvasClick}
                className="relative mx-auto w-56 h-56 rounded-full border-4 border-[#2C2119] shadow-inner cursor-crosshair select-none overflow-hidden"
                style={{ backgroundColor: coatColor }}
              >
                {/* Frog Eyes & Smile */}
                <div className="absolute top-12 left-12 w-9 h-9 rounded-full bg-[#FFF9EB] border-2 border-[#2C2119] flex items-center justify-center pointer-events-none">
                  <div className="w-4 h-4 rounded-full bg-[#2C2119]" />
                </div>
                <div className="absolute top-12 right-12 w-9 h-9 rounded-full bg-[#FFF9EB] border-2 border-[#2C2119] flex items-center justify-center pointer-events-none">
                  <div className="w-4 h-4 rounded-full bg-[#2C2119]" />
                </div>
                <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-24 h-6 border-b-4 border-[#2C2119] rounded-b-full pointer-events-none" />

                {stickers.map((st) => (
                  <span
                    key={st.id}
                    style={{ left: `${st.xPct}%`, top: `${st.yPct}%`, color: st.color }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl font-bold drop-shadow pointer-events-none"
                  >
                    {st.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Nail Painting & Sticker Controls */}
            <div className="space-y-3">
              <div className="p-3 rounded-xl pondfolk-parchment-card space-y-2">
                <div className="text-xs font-mono font-semibold text-[#9D562C]">1. Pick Sticker Stamp</div>
                <div className="flex flex-wrap gap-1.5">
                  {STICKER_STAMPS.map((st) => (
                    <button
                      key={st.name}
                      type="button"
                      onClick={() => setActiveSticker(st)}
                      className={`px-2.5 py-1.5 rounded-lg text-sm font-semibold border-2 cursor-pointer ${
                        activeSticker.name === st.name
                          ? 'bg-[#E9A83B] text-[#2C2119] border-[#2C2119]'
                          : 'bg-[#FFF9EB] text-[#2C2119] border-[#2C2119]/30 hover:border-[#2C2119]'
                      }`}
                    >
                      {st.label} {st.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl pondfolk-parchment-card space-y-2">
                <div className="text-xs font-mono font-semibold text-[#9D562C] flex items-center gap-1.5">
                  <Paintbrush className="w-3.5 h-3.5" />
                  <span>2. Pick Varnish & Tap Fingernails</span>
                </div>
                <div className="flex gap-1.5">
                  {NAIL_VARNISHES.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setActiveVarnish(col)}
                      aria-label={`Select polish ${col}`}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                        activeVarnish === col ? 'border-[#2C2119] scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-center gap-3 pt-1">
                  {nailColors.map((col, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        playPlop(soundEnabled);
                        setNailColors((prev) => {
                          const next = [...prev] as [string, string, string, string];
                          next[idx] = activeVarnish;
                          return next;
                        });
                      }}
                      className="w-8 h-12 rounded-t-full border-2 border-[#2C2119] cursor-pointer transition-transform hover:scale-105 shadow"
                      style={{ backgroundColor: col }}
                      title={`Paint Nail ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl pondfolk-parchment-card flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#5A4432]">Canvas Tone</span>
                <div className="flex gap-1.5">
                  {COAT_SHADES.map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => setCoatColor(sh)}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        coatColor === sh ? 'border-[#2C2119]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: sh }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#2C2119]/20">
            <button
              type="button"
              onClick={() => setStickers([])}
              className="pondfolk-btn-parchment px-3.5 py-2 text-xs"
            >
              Clear Stickers
            </button>
            <button
              type="button"
              onClick={() =>
                saveCottageArtwork({
                  coatColor,
                  nailColors,
                  stickers,
                  saved: true,
                })
              }
              className="pondfolk-btn-honey inline-flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <Check className="w-4 h-4" />
              <span>Save Artwork to Lost Atlas & Read Boat 08</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
