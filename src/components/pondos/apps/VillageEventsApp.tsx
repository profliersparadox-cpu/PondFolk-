import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Fish,
  Flame,
  Gift,
  Home,
  Pin,
  Sparkles,
  Sprout,
  Trophy,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { CORE_FRIENDS, HOUSE_CHOICES, HouseChoiceId } from '../../../data/storylineArc';
import { IMAGE_ASSETS, ImageAssetKey, getNpcPortraitAsset } from '../../../data/imageAssets';
import { NpcId } from '../../../data/storyData';
import { OpenAppFn, PondAppId, PondOSPrefs } from '../types';
import { usePondEvidence } from '../PondEvidenceContext';

const HOUSE_IMAGES: Record<HouseChoiceId, string> = {
  willowbank: IMAGE_ASSETS.willowbankCottage,
  mossgate: IMAGE_ASSETS.mossgateStudy,
  starlight: IMAGE_ASSETS.starlightHearth,
};

const BASE_TALLIES: Record<string, number> = {
  npc_yoda: 14,
  npc_shibibble: 11,
  npc_ishnoodle: 9,
  npc_atharbo: 7,
  npc_jasbean: 10,
  npc_shububble: 13,
};

const FISH_LIST = [
  'Golden Pond Carp',
  'Willow Minnow',
  'Lantern Perch',
  'Blue-Back Trout',
  'Pearl Lily Dace',
];

interface CalendarEvent {
  id: string;
  day: number; // 1..28
  weekIndex: number; // 0..3
  title: string;
  category: 'Cricket' | 'Election' | 'Festival' | 'Gathering' | 'Past Result';
  location: string;
  time: string;
  participants: string[];
  description: string;
  resultNote?: string;
  imageAsset: ImageAssetKey;
  relatedApp: PondAppId;
  relatedLabel: string;
  color: string;
}

const VILLAGE_CALENDAR: CalendarEvent[] = [
  {
    id: 'ev_past_cricket',
    day: 3,
    weekIndex: 0,
    title: 'Spring Clover Friendly',
    category: 'Past Result',
    location: 'Wildflower Commons',
    time: '2:00 PM',
    participants: ['Ishnoodle', 'Yoda', 'Atharbo'],
    description: 'Opening match of the season ended in a merry draw after a buttercup shower.',
    resultNote: 'Result: Commons XI 18 — Willowbank 18 (Scones served to all).',
    imageAsset: 'sceneCommonsCricket',
    relatedApp: 'gazette',
    relatedLabel: 'Read Sports Desk',
    color: '#3F6B43',
  },
  {
    id: 'ev_reading_night',
    day: 6,
    weekIndex: 0,
    title: 'Candlelit Verse Evening',
    category: 'Gathering',
    location: "Shibibble's Library",
    time: '7:30 PM',
    participants: ['Shibibble', 'Ashitella', 'Yoda'],
    description: 'Bring one old poem, dry bookmark, or quiet memory from PondFolk’s earlier years.',
    imageAsset: 'sceneHollowTree',
    relatedApp: 'library',
    relatedLabel: 'Open Library',
    color: '#6F4932',
  },
  {
    id: 'ev_election_forum',
    day: 11,
    weekIndex: 1,
    title: 'Committee Chair Ballot Day',
    category: 'Election',
    location: 'Village Square',
    time: 'All Day',
    participants: ['All Six Residents'],
    description: 'Cast your official frog ballot for this season’s Festival Committee Chair!',
    imageAsset: 'moodLilyMarket',
    relatedApp: 'residents',
    relatedLabel: 'Meet Candidates',
    color: '#B07228',
  },
  {
    id: 'ev_cricket_cup',
    day: 14,
    weekIndex: 1,
    title: 'Buttercup Boundary Cup',
    category: 'Cricket',
    location: 'Wildflower Commons',
    time: '3:00 PM',
    participants: ['Ishnoodle', 'Jasbean', 'Atharbo', 'You'],
    description: 'Ishnoodle’s signature 6-ball village over challenge. Step up to the chalk crease!',
    imageAsset: 'sceneCommonsCricket',
    relatedApp: 'events',
    relatedLabel: 'Cricket Pitch',
    color: '#2D6B6A',
  },
  {
    id: 'ev_lantern_test',
    day: 18,
    weekIndex: 2,
    title: 'Dusk Star-Lantern Trial',
    category: 'Gathering',
    location: 'Great Lookout',
    time: '8:00 PM',
    participants: ['Jasbean', 'Yoda', 'Ashitella'],
    description: 'Testing Jasbean’s wind-proof glass lanterns above the pond breeze.',
    imageAsset: 'pondfolkSunsetLookout',
    relatedApp: 'workshop',
    relatedLabel: 'Jasbean Workshop',
    color: '#68598A',
  },
  {
    id: 'ev_past_bake',
    day: 21,
    weekIndex: 2,
    title: 'Bramble’s Blackberry Trial',
    category: 'Past Result',
    location: 'Bakery Courtyard',
    time: '10:00 AM',
    participants: ['Atharbo', 'Shibibble'],
    description: 'Taste-testing mysterious frostings for an “unnamed future occasion”.',
    resultNote: 'Result: Honey-berry glaze unanimously voted #1.',
    imageAsset: 'sceneHiddenGrove',
    relatedApp: 'gazette',
    relatedLabel: 'Check Gossip Column',
    color: '#9A3D2F',
  },
  {
    id: 'ev_forgotten_fest',
    day: 26,
    weekIndex: 3,
    title: 'The Forgotten Lantern Feast',
    category: 'Festival',
    location: 'North-East Clearing',
    time: 'Starlight',
    participants: ['Yoda', 'Shibibble', 'Ishnoodle', 'Atharbo', 'Jasbean', 'Ashitella'],
    description: 'PondFolk’s revived celebration beneath the mended willow arch—rumored to hold a special surprise for the newest frog in town!',
    imageAsset: 'pondfolkBirthdayGlade',
    relatedApp: 'bulletin',
    relatedLabel: 'Check Clues on Board',
    color: '#8B2E22',
  },
];

const EVENTS_STORE_KEY = 'pondos_events_v1';

interface VillageEventsAppProps {
  prefs: PondOSPrefs;
  onUpdatePrefs: (patch: Partial<PondOSPrefs>) => void;
  onOpenApp: OpenAppFn;
}

export const VillageEventsApp: React.FC<VillageEventsAppProps> = ({
  prefs,
  onUpdatePrefs,
  onOpenApp,
}) => {
  const {
    cricketBestScore,
    completeCricketGame,
    chosenHouseId,
    chooseHouse,
    storyBeat,
    discoveredBoats,
    shububbleMemories,
    solvedDeductions,
    triggerBirthdayFinale,
    gardenBeds,
    interactGardenBed,
    fishCaught,
    recordFishCatch,
    bakedCount,
    recordBake,
    pushToast,
  } = useGameState();
  const { pinEvidence, hasEvidence } = usePondEvidence();

  const [tab, setTab] = useState<'calendar' | 'cricket' | 'elections' | 'festivals' | 'activities'>('calendar');
  const [calMode, setCalMode] = useState<'month' | 'week'>('month');
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [activeEvent, setActiveEvent] = useState<CalendarEvent | null>(null);
  const [rsvps, setRsvps] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(EVENTS_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.rsvps)) return parsed.rsvps;
      }
    } catch {
      // Ignore
    }
    return ['ev_cricket_cup', 'ev_forgotten_fest'];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(EVENTS_STORE_KEY, JSON.stringify({ rsvps }));
    } catch {
      // Ignore
    }
  }, [rsvps]);

  const toggleRsvp = (ev: CalendarEvent) => {
    setRsvps((prev) => {
      const joined = prev.includes(ev.id);
      pushToast(
        joined ? 'RSVP Updated' : `See you at ${ev.title}!`,
        joined ? 'Removed from your personal attendance list.' : `Added to your PondOS calendar (${ev.time}).`
      );
      return joined ? prev.filter((x) => x !== ev.id) : [...prev, ev.id];
    });
  };

  // Cricket 6-ball over state
  const [ballsLeft, setBallsLeft] = useState(6);
  const [runs, setRuns] = useState(0);
  const [lastShot, setLastShot] = useState<string>('Ishnoodle tosses a clover-dusted delivery — pick your swing!');

  // Cozy activities state
  const [fishingStatus, setFishingStatus] = useState<'idle' | 'bite'>('idle');
  const [ovenHeat, setOvenHeat] = useState(50);
  const [seedPick, setSeedPick] = useState<'lavender' | 'buttercup' | 'moonpetal'>('lavender');

  const playBall = (style: 'safe' | 'drive' | 'loft') => {
    if (ballsLeft <= 0) return;
    const roll = Math.random();
    let gain = 0;
    let msg = '';
    if (style === 'safe') {
      gain = roll < 0.7 ? 2 : 1;
      msg = gain === 2 ? 'Crisp defensive flick through the daisies (+2 runs)!' : 'Tidy single past the buttercups (+1 run).';
    } else if (style === 'drive') {
      gain = roll < 0.45 ? 4 : roll < 0.8 ? 2 : 0;
      msg = gain === 4 ? 'FOUR! Skims right past the garden fence!' : gain === 2 ? 'Good brisk drive between the willows (+2 runs).' : 'Ooh, grazed the edge — dot ball!';
    } else {
      gain = roll < 0.38 ? 6 : roll < 0.65 ? 4 : 0;
      msg = gain === 6 ? 'SIX! Clears the buttercup hedge! Ishnoodle cheers!' : gain === 4 ? 'Bounced cleanly across the clover boundary (+4)!' : 'Whistled high into a willow frond — dot ball!';
    }
    const nextRuns = runs + gain;
    const nextBalls = ballsLeft - 1;
    setRuns(nextRuns);
    setBallsLeft(nextBalls);
    setLastShot(msg);
    if (nextBalls === 0) {
      completeCricketGame(nextRuns);
      pushToast(`Over Complete: ${nextRuns} runs!`, 'Recorded in The PondFolk Gazette sports desk.');
    }
  };

  const resetOver = () => {
    setBallsLeft(6);
    setRuns(0);
    setLastShot('Fresh wickets chalked! Six new deliveries coming up.');
  };

  const castLine = () => {
    if (fishingStatus === 'idle') {
      setFishingStatus('bite');
    } else {
      const fish = FISH_LIST[Math.floor(Math.random() * FISH_LIST.length)];
      recordFishCatch(fish);
      setFishingStatus('idle');
    }
  };

  const pullTray = () => {
    const perfect = ovenHeat >= 45 && ovenHeat <= 72;
    recordBake(perfect, perfect ? 'Honeyberry Scone' : 'Toasty Cottage Bun');
    setOvenHeat(35 + Math.floor(Math.random() * 50));
  };

  const castVote = (id: NpcId, name: string) => {
    onUpdatePrefs({ electionVote: id });
    pushToast('Ballot Cast!', `Your vote for ${name} is stamped in the PondFolk Village Hall.`);
  };

  const festivalPct = Math.min(
    100,
    Math.round(
      (Math.min(storyBeat, 45) / 45) * 45 +
        (discoveredBoats.length / 9) * 20 +
        (shububbleMemories.length / 4) * 20 +
        (solvedDeductions.length / 4) * 15
    )
  );

  const maxVotes = Math.max(
    ...CORE_FRIENDS.map((f) => (BASE_TALLIES[f.id] || 0) + (prefs.electionVote === f.id ? 1 : 0))
  );

  const weekDays = Array.from({ length: 7 }, (_, i) => selectedWeek * 7 + i + 1);

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#F7F0E1] relative overflow-hidden">
      {/* Community Event Banner Tabs */}
      <div className="shrink-0 px-4 py-2.5 bg-[#EFE0BD] border-b border-[#8A6128]/30 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'calendar' as const, label: 'Community Calendar', icon: CalendarDays },
            { id: 'cricket' as const, label: 'Cricket Pitch', icon: Trophy },
            { id: 'elections' as const, label: 'Village Elections', icon: Vote },
            { id: 'festivals' as const, label: 'Festivals & Estate', icon: Home },
            { id: 'activities' as const, label: 'Fish · Garden · Bake', icon: Sparkles },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1 rounded-md text-xs font-semibold border cursor-pointer inline-flex items-center gap-1.5 ${
                tab === id
                  ? 'bg-[#B07228] border-[#6E4514] text-[#FFF9EB]'
                  : 'bg-[#FFF9EB] border-[#4A3828]/25 text-[#3B2B1E] hover:bg-[#FAF1D8]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        {tab === 'calendar' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#2C2119]">
                  PondFolk Almanac · Autumn Month
                </h2>
                <p className="text-xs text-[#5A4430]">
                  Click any event to view invitations, attendance lists, past results, or pin clues to The Bulletin Board.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCalMode('month')}
                  className={`px-3 py-1 rounded text-xs font-semibold border cursor-pointer ${
                    calMode === 'month'
                      ? 'bg-[#3F6B43] text-[#FFF9EB] border-[#254228]'
                      : 'bg-[#FFF9EB] text-[#3B2B1E] border-[#4A3828]/25'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setCalMode('week')}
                  className={`px-3 py-1 rounded text-xs font-semibold border cursor-pointer ${
                    calMode === 'week'
                      ? 'bg-[#3F6B43] text-[#FFF9EB] border-[#254228]'
                      : 'bg-[#FFF9EB] text-[#3B2B1E] border-[#4A3828]/25'
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>

            {calMode === 'month' ? (
              <div className="space-y-1.5">
                <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-mono uppercase text-[#6A533E]">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: 28 }, (_, idx) => {
                    const day = idx + 1;
                    const ev = VILLAGE_CALENDAR.find((e) => e.day === day);
                    return (
                      <div
                        key={day}
                        className={`min-h-[68px] p-1.5 rounded-lg border flex flex-col gap-1 ${
                          ev
                            ? 'bg-[#FFF9EB] border-[#8A6128]/50 shadow-xs'
                            : 'bg-[#EFE6D2]/65 border-[#4A3828]/15'
                        }`}
                      >
                        <span className="text-[10px] font-mono font-bold text-[#6A533E]">{day}</span>
                        {ev && (
                          <button
                            type="button"
                            onClick={() => setActiveEvent(ev)}
                            style={{ backgroundColor: ev.color }}
                            className="w-full text-left px-1.5 py-1 rounded text-[9px] font-semibold text-[#FFF9EB] leading-tight cursor-pointer hover:opacity-90"
                          >
                            {ev.title}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {[0, 1, 2, 3].map((wk) => (
                    <button
                      key={wk}
                      type="button"
                      onClick={() => setSelectedWeek(wk)}
                      className={`px-3 py-1 rounded text-xs font-mono border cursor-pointer ${
                        selectedWeek === wk
                          ? 'bg-[#B07228] text-[#FFF9EB] border-[#6E4514]'
                          : 'bg-[#FFF9EB] text-[#4A3828] border-[#4A3828]/25'
                      }`}
                    >
                      Week {wk + 1} (Days {wk * 7 + 1}–{wk * 7 + 7})
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {weekDays.map((day) => {
                    const ev = VILLAGE_CALENDAR.find((e) => e.day === day);
                    return (
                      <div
                        key={day}
                        className={`p-3 rounded-xl border min-h-[120px] flex flex-col gap-2 ${
                          ev
                            ? 'bg-[#FFF9EB] border-[#8A6128]/50 shadow-sm'
                            : 'bg-[#EFE6D2]/60 border-[#4A3828]/15'
                        }`}
                      >
                        <div className="text-xs font-mono font-bold text-[#6A533E]">Day {day}</div>
                        {ev ? (
                          <button
                            type="button"
                            onClick={() => setActiveEvent(ev)}
                            className="text-left flex-1 flex flex-col gap-1 cursor-pointer"
                          >
                            <span
                              style={{ backgroundColor: ev.color }}
                              className="inline-block w-fit text-[9px] font-mono uppercase px-1.5 py-0.5 rounded text-[#FFF9EB]"
                            >
                              {ev.category}
                            </span>
                            <div className="font-serif font-bold text-sm text-[#2C2119] leading-snug">
                              {ev.title}
                            </div>
                            <div className="text-[11px] text-[#5A4430]">
                              {ev.time} · {ev.location}
                            </div>
                            {rsvps.includes(ev.id) && (
                              <span className="mt-auto text-[10px] font-mono text-[#3F6B43] font-bold">
                                ✓ Going
                              </span>
                            )}
                          </button>
                        ) : (
                          <span className="text-[11px] italic text-[#8A755E]">
                            Quiet meadow afternoon
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Past Events & Highlights */}
            <section className="space-y-2 pt-2 border-t border-[#4A3828]/15">
              <h3 className="font-serif font-bold text-sm text-[#2C2119]">
                Upcoming & Recent Highlights
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {VILLAGE_CALENDAR.slice(0, 3).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveEvent(ev)}
                    className="text-left rounded-xl overflow-hidden border border-[#4A3828]/25 bg-[#FFF9EB] hover:bg-[#FAF1D8] flex flex-col cursor-pointer"
                  >
                    <img
                      src={IMAGE_ASSETS[ev.imageAsset]}
                      alt={ev.title}
                      className="w-full h-24 object-cover"
                    />
                    <div className="p-2.5">
                      <div className="text-[9px] font-mono uppercase text-[#6A533E]">
                        Day {ev.day} · {ev.category}
                      </div>
                      <div className="font-serif font-bold text-xs text-[#2C2119]">{ev.title}</div>
                      {ev.resultNote && (
                        <div className="text-[10px] text-[#3F6B43] mt-0.5 line-clamp-1">
                          {ev.resultNote}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === 'cricket' && (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="relative rounded-xl overflow-hidden border-2 border-[#4A3828]/45 h-44 bg-[#2C2119]">
              <img
                src={IMAGE_ASSETS.sceneCommonsCricket}
                alt="Wildflower Commons Cricket Pitch"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E160F]/85 via-[#1E160F]/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-[#FFF9EB]">
                <div>
                  <p className="text-[10px] font-mono uppercase text-[#FFD88A]">
                    Ishnoodle’s Wildflower Commons
                  </p>
                  <h2 className="font-serif text-2xl font-bold leading-tight">
                    Six-Ball Village Over
                  </h2>
                </div>
                <div className="text-right font-mono">
                  <div className="text-2xl font-bold tabular-nums">{runs}</div>
                  <div className="text-[10px] text-[#EBD59E]">
                    BEST {cricketBestScore} · {ballsLeft} LEFT
                  </div>
                </div>
              </div>
            </div>

            <div className="pondfolk-parchment-card p-4 rounded-xl text-center space-y-3">
              <p className="font-serif text-sm text-[#2C2119] min-h-[2.5rem] flex items-center justify-center">
                {lastShot}
              </p>

              {ballsLeft > 0 ? (
                <div className="grid grid-cols-3 gap-2.5">
                  <button type="button" onClick={() => playBall('safe')} className="pondfolk-btn-moss py-2.5 text-xs">
                    Steady Tap (1–2)
                  </button>
                  <button type="button" onClick={() => playBall('drive')} className="pondfolk-btn-honey py-2.5 text-xs">
                    Meadow Drive (0–4)
                  </button>
                  <button type="button" onClick={() => playBall('loft')} className="pondfolk-btn-terracotta py-2.5 text-xs">
                    Lofted Six! (0–6)
                  </button>
                </div>
              ) : (
                <button type="button" onClick={resetOver} className="pondfolk-btn-honey px-5 py-2.5 text-xs">
                  Bowl Another Over
                </button>
              )}
            </div>
          </div>
        )}

        {tab === 'elections' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="pondfolk-parchment-card p-4 rounded-xl flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#2C2119]">
                  Festival Committee Chair Election
                </h2>
                <p className="text-xs text-[#5A4430]">
                  Cast your playful village ballot! Tallies update immediately and are saved to PondOS.
                </p>
              </div>
              {prefs.electionVote && (
                <span className="px-2.5 py-1 rounded-full bg-[#DDE8CE] border border-[#3F6B43]/40 text-xs font-semibold text-[#234721]">
                  You voted: {CORE_FRIENDS.find((f) => f.id === prefs.electionVote)?.name}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CORE_FRIENDS.map((c) => {
                const portrait = getNpcPortraitAsset(c.id);
                const votes = (BASE_TALLIES[c.id] || 0) + (prefs.electionVote === c.id ? 1 : 0);
                const pct = Math.round((votes / maxVotes) * 100);
                const voted = prefs.electionVote === c.id;
                const slogans: Record<string, string> = {
                  npc_yoda: '“Hidden shortcuts and warm kettles for every lane.”',
                  npc_shibibble: '“Every bench gets a dry book box and bookmark.”',
                  npc_ishnoodle: '“Two cricket pitches and buttercup boundaries!”',
                  npc_atharbo: '“Double the bunting, half the ladder wobbles.”',
                  npc_jasbean: '“Self-righting paper boats & tiny star-lanterns.”',
                  npc_shububble: '“Keep the old willow arch lit every season.”',
                };
                return (
                  <div
                    key={c.id}
                    className={`p-3 rounded-xl border-2 space-y-2.5 ${
                      voted ? 'bg-[#FDF2D2] border-[#B07228]' : 'bg-[#FFF9EB] border-[#4A3828]/25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#4A3828]/40 shrink-0">
                        <img
                          src={portrait.src}
                          alt={c.name}
                          style={portrait.imgStyle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-serif font-bold text-sm text-[#2C2119]">{c.name}</h3>
                          <span className="font-mono text-xs font-bold text-[#6A533E] tabular-nums">
                            {votes} votes
                          </span>
                        </div>
                        <p className="text-[11px] italic text-[#5A4430] leading-snug">
                          {slogans[c.id]}
                        </p>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[#E8DCC3] overflow-hidden border border-[#4A3828]/15">
                      <div
                        className="h-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: c.accent }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => castVote(c.id, c.name)}
                      className={`w-full py-1.5 text-xs ${
                        voted ? 'pondfolk-btn-moss' : 'pondfolk-btn-parchment'
                      }`}
                    >
                      {voted ? 'Ballot Stamped ✓' : `Vote for ${c.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'festivals' && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#FDF2D2] border border-[#B07228]/55 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif font-bold text-base text-[#2C2119]">
                    Forgotten Pond Festival Revival
                  </h3>
                  <p className="text-xs text-[#5A4430]">
                    Gathering stories, clues, and Ashitella’s cheerful plans brings the celebration back to life.
                  </p>
                </div>
                <span className="font-mono text-xl font-bold text-[#9A6824] tabular-nums">
                  {festivalPct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#EAD9B0] overflow-hidden border border-[#4A3828]/25">
                <div
                  className="h-full bg-[#5F8E49] transition-all duration-500"
                  style={{ width: `${festivalPct}%` }}
                />
              </div>
              {festivalPct >= 80 && (
                <button
                  type="button"
                  onClick={triggerBirthdayFinale}
                  className="pondfolk-btn-honey px-4 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Gift className="w-4 h-4" /> Step Into the Lantern Clearing!
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              <h3 className="font-serif font-bold text-lg text-[#2C2119]">
                PondFolk Estate Office — Choose Your Cottage
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {HOUSE_CHOICES.map((house) => {
                  const chosen = chosenHouseId === house.id;
                  return (
                    <div
                      key={house.id}
                      className={`rounded-xl overflow-hidden border-2 flex flex-col bg-[#FFF9EB] ${
                        chosen ? 'border-[#3F6B43] shadow-md' : 'border-[#4A3828]/30'
                      }`}
                    >
                      <div className="relative h-32 bg-[#2C2119]">
                        <img
                          src={HOUSE_IMAGES[house.id]}
                          alt={house.name}
                          className="w-full h-full object-cover"
                        />
                        {chosen && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#3F6B43] text-[#FFF9EB] text-[10px] font-mono inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> YOUR HOME
                          </span>
                        )}
                      </div>
                      <div className="p-3 flex-1 flex flex-col gap-1.5">
                        <h4 className="font-serif font-bold text-sm text-[#2C2119]">{house.name}</h4>
                        <p className="text-[11px] text-[#5A4430] flex-1">{house.tagline}</p>
                        <p className="text-[10px] italic text-[#7A634C]">{house.styleSummary}</p>
                        <button
                          type="button"
                          onClick={() => chooseHouse(house.id)}
                          className={`mt-1 w-full py-1.5 text-xs ${
                            chosen ? 'pondfolk-btn-moss' : 'pondfolk-btn-honey'
                          }`}
                        >
                          {chosen ? 'Current Deed' : 'Claim This Cottage'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'activities' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#E1ECEB] border border-[#2D6B6A]/35 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-sm text-[#1F4443] inline-flex items-center gap-1.5">
                  <Fish className="w-4 h-4" /> Pond Fishing
                </span>
                <span className="text-[10px] font-mono text-[#2D6B6A]">
                  {fishCaught.length} caught
                </span>
              </div>
              <p className="text-xs text-[#2E4C4B] flex-1">
                {fishingStatus === 'idle'
                  ? 'Cast your willow line off Barnaby’s bridge and wait for a ripple.'
                  : 'Splash! Something shimmering is tugging on the bobber!'}
              </p>
              <button
                type="button"
                onClick={castLine}
                className={fishingStatus === 'bite' ? 'pondfolk-btn-honey py-2 text-xs' : 'pondfolk-btn-teal py-2 text-xs'}
              >
                {fishingStatus === 'idle' ? 'Cast Line' : 'Reel In!'}
              </button>
              {fishCaught.length > 0 && (
                <div className="text-[10px] text-[#2D6B6A] truncate">
                  Last: {fishCaught[fishCaught.length - 1]}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#E4EED6] border border-[#3F6B43]/35 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-sm text-[#244122] inline-flex items-center gap-1.5">
                  <Sprout className="w-4 h-4" /> Greenhouse Beds
                </span>
                <select
                  aria-label="Seed selection"
                  value={seedPick}
                  onChange={(e) => setSeedPick(e.target.value as 'lavender' | 'buttercup' | 'moonpetal')}
                  className="text-[10px] bg-[#FFF9EB] border border-[#3F6B43]/35 rounded px-1.5 py-0.5"
                >
                  <option value="lavender">Lavender</option>
                  <option value="buttercup">Buttercup</option>
                  <option value="moonpetal">Moonpetal</option>
                </select>
              </div>
              <div className="space-y-1.5 flex-1">
                {gardenBeds.map((bed) => (
                  <button
                    key={bed.id}
                    type="button"
                    onClick={() => interactGardenBed(bed.id, seedPick)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-[#FFF9EB] border border-[#3F6B43]/30 text-[11px] hover:bg-[#F5F9EC] cursor-pointer"
                  >
                    <span className="capitalize font-medium text-[#2C2119]">
                      Bed {bed.id + 1}: {bed.crop || 'Empty soil'}
                    </span>
                    <span className="font-mono text-[10px] text-[#3F6B43] uppercase">
                      {bed.stage === 'empty' ? 'Plant' : bed.stage === 'planted' ? 'Water' : bed.stage === 'watered' ? 'Grow' : 'Harvest'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F4E1CE] border border-[#A85B32]/35 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-sm text-[#5A2D18] inline-flex items-center gap-1.5">
                  <Flame className="w-4 h-4" /> Bramble’s Oven
                </span>
                <span className="text-[10px] font-mono text-[#8A4E2E]">
                  {bakedCount} baked
                </span>
              </div>
              <p className="text-xs text-[#5A3A28]">
                Set heat inside the golden sweet spot (<strong>45–72%</strong>) for a prized Honey-Scone Pin.
              </p>
              <div className="space-y-1">
                <input
                  type="range"
                  min={20}
                  max={95}
                  value={ovenHeat}
                  onChange={(e) => setOvenHeat(Number(e.target.value))}
                  aria-label="Oven warmth"
                  className="w-full accent-[#B07228]"
                />
                <div className="text-center font-mono text-xs text-[#6A3B1E]">
                  Heat: {ovenHeat}%
                </div>
              </div>
              <button type="button" onClick={pullTray} className="pondfolk-btn-honey py-2 text-xs mt-auto">
                Pull Baking Tray
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Event Detail Modal */}
      {activeEvent && (
        <div
          className="absolute inset-0 z-40 bg-[#1F160E]/65 flex items-center justify-center p-4"
          onClick={() => setActiveEvent(null)}
        >
          <div
            className="w-full max-w-md rounded-xl overflow-hidden border-2 border-[#4A3828] bg-[#FFFBF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-36 bg-[#2C2119]">
              <img
                src={IMAGE_ASSETS[activeEvent.imageAsset]}
                alt={activeEvent.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Close event"
                onClick={() => setActiveEvent(null)}
                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#FAF1D8]/95 border border-[#2C2119]/30 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <span
                  style={{ backgroundColor: activeEvent.color }}
                  className="inline-block text-[10px] font-mono uppercase px-2 py-0.5 rounded text-[#FFF9EB]"
                >
                  Day {activeEvent.day} · {activeEvent.category}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#2C2119] mt-1">
                  {activeEvent.title}
                </h3>
                <div className="text-[11px] font-mono text-[#6A533E]">
                  {activeEvent.time} · {activeEvent.location}
                </div>
              </div>
              <p className="text-xs text-[#3B2B1E] leading-relaxed">{activeEvent.description}</p>
              {activeEvent.resultNote && (
                <div className="px-3 py-2 rounded-lg bg-[#DDE8CE] border border-[#3F6B43]/30 text-xs text-[#234721] font-medium">
                  {activeEvent.resultNote}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-[11px] text-[#5A4430]">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>{activeEvent.participants.join(', ')}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toggleRsvp(activeEvent)}
                  className={`flex-1 py-1.5 text-xs ${
                    rsvps.includes(activeEvent.id) ? 'pondfolk-btn-moss' : 'pondfolk-btn-honey'
                  }`}
                >
                  {rsvps.includes(activeEvent.id) ? 'Attending ✓' : 'RSVP Now'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    pinEvidence({
                      id: `evt_${activeEvent.id}`,
                      title: `Event: ${activeEvent.title}`,
                      caption: `Day ${activeEvent.day} at ${activeEvent.location}. ${activeEvent.description}`,
                      sourceApp: 'events',
                      sourceLabel: 'Village Events',
                      category: 'Events',
                      investigation: activeEvent.id === 'ev_forgotten_fest' ? 'birthday' : 'celebration',
                      imageAsset: activeEvent.imageAsset,
                    })
                  }
                  className="px-3 py-1.5 rounded pondfolk-btn-parchment text-xs inline-flex items-center gap-1"
                >
                  <Pin className="w-3 h-3" />
                  {hasEvidence(`evt_${activeEvent.id}`) ? 'Pinned' : 'Pin'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = activeEvent.relatedApp;
                    setActiveEvent(null);
                    if (target === 'events') setTab('cricket');
                    else onOpenApp(target);
                  }}
                  className="px-3 py-1.5 rounded bg-[#FAF1D8] border border-[#4A3828]/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" /> {activeEvent.relatedLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
