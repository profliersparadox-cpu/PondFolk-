import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Feather,
  Lock,
  Pin,
  Search,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import {
  STORY_BEATS,
  STORY_PHASES,
  StoryBeat,
} from '../../../data/storylineArc';
import { PAPER_BOATS } from '../../../data/storyData';
import { IMAGE_ASSETS, ImageAssetKey } from '../../../data/imageAssets';
import { OpenAppFn } from '../types';
import { usePondEvidence } from '../PondEvidenceContext';
import { usePondStory } from '../PondStoryContext';

interface LibraryAppProps {
  onOpenApp: OpenAppFn;
}

type ArchiveKind = 'Book' | 'Poem' | 'Journal' | 'Diary' | 'Photo' | 'Hidden Page';

interface ArchiveEntry {
  id: string;
  title: string;
  kind: ArchiveKind;
  year: string;
  author: string;
  subject: 'Forgotten Celebration' | 'Ashitella' | 'Village Lore' | 'Cricket & Life' | 'Maps & Inventions';
  summary: string;
  imageAsset: ImageAssetKey;
  minBeat: number;
  passages: {
    id: string;
    label: string;
    text: string;
    clueTitle: string;
    clueCaption: string;
    investigation: 'celebration' | 'shububble' | 'suspicious' | 'birthday';
  }[];
  annotation?: string;
}

const ARCHIVE_ENTRIES: ArchiveEntry[] = [
  {
    id: 'lib_forgotten_photo',
    title: 'The Forgotten Photograph (Unexplained Date)',
    kind: 'Photo',
    year: '1906',
    author: 'PondFolk Archive',
    subject: 'Forgotten Celebration',
    summary:
      'Found pressed inside the opening folio: all six residents—Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean, and Ashitella—standing beside a lantern-lit pond. The date at the corner is mysteriously smudged.',
    imageAsset: 'boatSquareGathering',
    minBeat: 1,
    annotation: 'Task 01 Discovery: Pin this photograph to unlock Detective Files — CASE-001: The Forgotten Photograph!',
    passages: [
      {
        id: 'p_forgotten_date',
        label: 'Reverse Inscription · Faded Ink',
        text: '“Beside the old pond — October ?? — Before everyone grew quiet, we promised to relight these lanterns together once more.”',
        clueTitle: 'CASE-001: The Forgotten Photograph',
        clueCaption: 'Shows all six residents beside a lantern-lit pond with an unexplained smudged date.',
        investigation: 'celebration',
      },
    ],
  },
  {
    id: 'lib_forgotten_feast',
    title: 'The Lanterns of Autumn’s Turn',
    kind: 'Book',
    year: '1894',
    author: 'Elder Marsh',
    subject: 'Forgotten Celebration',
    summary:
      'A cloth-bound history of PondFolk’s earliest annual celebration—floating folded paper lamps across the Forgotten Pond while bells rang from the willow arch.',
    imageAsset: 'bgVillageDay',
    minBeat: 1,
    annotation: 'Shibibble penciled in the margin: “Why did the last lantern evening vanish in 1906?”',
    passages: [
      {
        id: 'p_lantern_tradition',
        label: 'Chapter IV · The Last Lighting',
        text: '“Every October eve, each resident folded one cream note and set it afloat past the cedar bridge. Whoever received the smallest folded boat would be surprised by the whole village beneath the north-east ferns.”',
        clueTitle: 'Forgotten Celebration Tradition',
        clueCaption: '1894 volume proves the paper-boat trail originally led to a secret lantern feast.',
        investigation: 'celebration',
      },
    ],
  },
  {
    id: 'lib_shibibble_boats',
    title: 'Paper Boats at Dawn',
    kind: 'Poem',
    year: '1922',
    author: 'Shibibble',
    subject: 'Village Lore',
    summary:
      'Hand-lettered verses bound with sage linen thread, tucked behind the teapot on Shibibble’s lower reading shelf.',
    imageAsset: 'pondfolkPaperBoatPond',
    minBeat: 1,
    passages: [
      {
        id: 'p_boat_poem',
        label: 'Opening Stanza',
        text: '“Fold the cream sheet thrice with care, / Leave one warm wish tucked inside. / Even when the lane feels new, / Lanterns wait across the tide.”',
        clueTitle: 'Verse: Paper Boats at Dawn',
        clueCaption: 'Shibibble’s poem mirrors the exact crease pattern used in Boat #01.',
        investigation: 'celebration',
      },
    ],
  },
  {
    id: 'lib_shu_carpentry',
    title: 'Ledger of Bridges & Pegs',
    kind: 'Journal',
    year: '1908',
    author: 'Shibibble',
    subject: 'Village Lore',
    summary:
      'Quiet penciled measurements of timber rails, willow bends, and stepping-stone repairs signed only with a carved letter “S”.',
    imageAsset: 'starlightHearth',
    minBeat: 1,
    annotation: 'Smells faintly of cedar shavings and rainwater.',
    passages: [
      {
        id: 'p_cedar_pegs',
        label: 'Entry · November 3rd',
        text: '“Set six fresh cedar pegs below the third bridge plank. Carved an S underneath so whoever mends it after me knows it was done with care—not hurry.”',
        clueTitle: 'Shibibble’s Carpentry Ledger',
        clueCaption: 'Handwritten timber log directly matches the hidden cedar peg beneath the bridge.',
        investigation: 'shububble',
      },
    ],
  },
  {
    id: 'lib_meadow_photo',
    title: 'Glass Plate #07: First Cricket XI',
    kind: 'Photo',
    year: '1911',
    author: 'PondFolk Archive',
    subject: 'Cricket & Life',
    summary:
      'A sepia lantern plate showing frogs gathered along the buttercup boundary with straw hats and a steaming copper kettle.',
    imageAsset: 'sceneCommonsCricket',
    minBeat: 1,
    passages: [
      {
        id: 'p_photo_back',
        label: 'Reverse Caption',
        text: '“Bottom corner scribbled in fading ochre: ‘Back row left—quiet builder holding the lemonade pitcher. Refused to stand in front of the lens.’”',
        clueTitle: '1911 Cricket Photograph Note',
        clueCaption: 'Shows Shibibble quietly keeping every bench sturdy at PondFolk’s earliest sports gathering.',
        investigation: 'shububble',
      },
    ],
  },
  {
    id: 'lib_jasbean_sketches',
    title: 'Sketches for a Wind-Proof Lantern',
    kind: 'Journal',
    year: '1924',
    author: 'Jasbean',
    subject: 'Maps & Inventions',
    summary:
      'Ink blueprints covered in gear ratios, brass latch angles, and small doodles of frogs holding umbrellas over paper boats.',
    imageAsset: 'pondfolkSunsetLookout',
    minBeat: 1,
    passages: [
      {
        id: 'p_rune_note',
        label: 'Margin Formula',
        text: '“Hollow Tree lock sequence revised after the spring storm: Falling LEAF first, gentle pond WAVE second, quiet evening STAR third.”',
        clueTitle: 'Hollow Tree Rune Sequence',
        clueCaption: 'Jasbean’s margin formula confirms Leaf · Wave · Star.',
        investigation: 'celebration',
      },
    ],
  },
  {
    id: 'lib_hollow_diary',
    title: 'The Quiet Year Diary (Missing Leaf)',
    kind: 'Diary',
    year: '1906',
    author: 'Unknown Keeper',
    subject: 'Forgotten Celebration',
    summary:
      'A damp, olive-cloth diary found wedged inside the Hollow Tree nook. Its autumn entries were neatly folded inward rather than torn out.',
    imageAsset: 'sceneHollowTree',
    minBeat: 8,
    annotation: 'Click the folded passage inside to reveal what paused the celebration.',
    passages: [
      {
        id: 'p_quiet_year',
        label: 'Folded Entry · October 12',
        text: '“The great storm washed out the willow arch before the Feast could begin. We decided not to forget it—only to keep the lanterns safe until someone new arrived who loved this pond enough to relight them.”',
        clueTitle: 'Why the Celebration Stopped',
        clueCaption: '1906 diary confirms the feast was paused in hope of a newcomer relighting the lanterns.',
        investigation: 'celebration',
      },
    ],
  },
  {
    id: 'lib_hidden_birthday',
    title: 'Tucked Slip: North-East Clearing Plan',
    kind: 'Hidden Page',
    year: '1926',
    author: 'All Six Friends',
    subject: 'Forgotten Celebration',
    summary:
      'A crisp folded sheet hidden between the back cover and endpaper of Elder Marsh’s atlas—freshly inked and still drying.',
    imageAsset: 'sceneHiddenGrove',
    minBeat: 34,
    passages: [
      {
        id: 'p_secret_party',
        label: 'Secret Checklist (Shibibble’s Hand)',
        text: '“1. Yoda—paper boat trail. 2. Ishnoodle—keep Riyan busy at Cricket. 3. Atharbo—marigold bunting. 4. Jasbean—star-lanterns. 5. Shibibble—mend the willow arch & seal invites. 6. Ashitella—daisy crown & tea! 7. Bramble—blackberry cake. Tell nobody!”',
        clueTitle: 'The Six-Friend Surprise List',
        clueCaption: 'Secret checklist reveals every resident’s role preparing the birthday clearing!',
        investigation: 'birthday',
      },
    ],
  },
];

const LIBRARY_STORE_KEY = 'pondos_library_v1';

interface SavedLibraryState {
  bookmarks: string[];
  revealedPages: string[];
}

export const LibraryApp: React.FC<LibraryAppProps> = ({ onOpenApp }) => {
  const {
    storyBeat,
    setStoryBeat,
    advanceStoryBeat,
    discoveredBoats,
    completeBoatDiscovery,
    solvedDeductions,
    triggerBirthdayFinale,
    playerName,
  } = useGameState();
  const { pinEvidence, hasEvidence } = usePondEvidence();
  const { unlockCase, setAct, currentAct } = usePondStory();

  const [tab, setTab] = useState<'catalog' | 'chronicle' | 'folios'>('catalog');
  const [selectedPhase, setSelectedPhase] = useState<number>(
    STORY_PHASES.find((p) => storyBeat >= p.range[0] && storyBeat <= p.range[1])?.phase || 1
  );

  const [search, setSearch] = useState('');
  const [filterYear, setFilterYear] = useState<string>('All');
  const [filterAuthor, setFilterAuthor] = useState<string>('All');
  const [filterSubject, setFilterSubject] = useState<string>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [openEntryId, setOpenEntryId] = useState<string>(ARCHIVE_ENTRIES[0].id);

  const [saved, setSaved] = useState<SavedLibraryState>(() => {
    try {
      const raw = window.localStorage.getItem(LIBRARY_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
          revealedPages: Array.isArray(parsed.revealedPages) ? parsed.revealedPages : [],
        };
      }
    } catch {
      // Ignore storage error
    }
    return { bookmarks: ['lib_forgotten_feast'], revealedPages: [] };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(LIBRARY_STORE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore storage error
    }
  }, [saved]);

  const toggleBookmark = (id: string) => {
    setSaved((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(id)
        ? prev.bookmarks.filter((b) => b !== id)
        : [...prev.bookmarks, id],
    }));
  };

  const years = useMemo(() => ['All', ...Array.from(new Set(ARCHIVE_ENTRIES.map((e) => e.year))).sort()], []);
  const authors = useMemo(() => ['All', ...Array.from(new Set(ARCHIVE_ENTRIES.map((e) => e.author)))], []);
  const subjects = useMemo(() => ['All', ...Array.from(new Set(ARCHIVE_ENTRIES.map((e) => e.subject)))], []);

  const getEntryAct = (entry: ArchiveEntry) => {
    if (entry.id === 'lib_hidden_birthday') return 6;
    if (entry.id === 'lib_hollow_diary') return 2;
    return 1;
  };

  const isUnlocked = (entry: ArchiveEntry) =>
    currentAct >= getEntryAct(entry) || storyBeat >= entry.minBeat;

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARCHIVE_ENTRIES.filter((e) => {
      if (onlyBookmarked && !saved.bookmarks.includes(e.id)) return false;
      if (filterYear !== 'All' && e.year !== filterYear) return false;
      if (filterAuthor !== 'All' && e.author !== filterAuthor) return false;
      if (filterSubject !== 'All' && e.subject !== filterSubject) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.author.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.kind.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q)
      );
    });
  }, [search, filterYear, filterAuthor, filterSubject, onlyBookmarked, saved.bookmarks]);

  const activeEntry =
    ARCHIVE_ENTRIES.find((e) => e.id === openEntryId) || filteredEntries[0] || ARCHIVE_ENTRIES[0];

  const phaseBeats = STORY_BEATS.filter((b) => b.phase === selectedPhase);
  const currentBeatObj = STORY_BEATS.find((b) => b.beat === storyBeat) || STORY_BEATS[0];

  const handleBeatAction = (beat: StoryBeat) => {
    if (beat.actionModal === 'birthday_finale') {
      triggerBirthdayFinale();
    } else if (
      beat.actionModal === 'house_picker' ||
      beat.actionModal === 'cricket_game' ||
      beat.actionModal === 'gardening' ||
      beat.actionModal === 'baking' ||
      beat.actionModal === 'fishing'
    ) {
      onOpenApp('events');
    } else if (beat.actionModal === 'world_map') {
      onOpenApp('pondmap');
    } else if (beat.actionModal === 'mailbox' || beat.actionModal === 'parcel_delivery') {
      onOpenApp('postbox');
    } else if (beat.actionModal === 'detective_board') {
      onOpenApp('bulletin');
    } else if (beat.actionModal === 'cipher_puzzle') {
      onOpenApp('workshop');
    } else if (beat.actionModal === 'album') {
      onOpenApp('album');
    } else if (beat.actionModal === 'lost_atlas') {
      setTab('folios');
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#EFE3CF] overflow-hidden">
      {/* Warm Oak Shelf Header */}
      <div className="shrink-0 px-4 py-2.5 bg-[#463123] text-[#FBF2DE] flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2C1E14]">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'catalog' as const, label: 'Historical Archives', icon: BookOpen },
            { id: 'chronicle' as const, label: '7-Phase Chronicle', icon: Feather },
            { id: 'folios' as const, label: `Boat Folios (${discoveredBoats.length}/9)`, icon: Bookmark },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                tab === id
                  ? 'bg-[#ECD498] text-[#2C2119]'
                  : 'bg-[#5B4130] text-[#F2E3C4] hover:bg-[#6E503C]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenApp('bulletin')}
            className="text-[11px] font-mono text-[#F4D896] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Pin className="w-3 h-3" /> Bulletin Board
          </button>
          <span className="text-[11px] font-serif italic text-[#E7C87E]">
            PondFolk Archives
          </span>
        </div>
      </div>

      {tab === 'catalog' && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Search & Organization Filter Bar */}
          <div className="shrink-0 p-3 bg-[#E5D4BA] border-b border-[#4A3828]/25 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[160px]">
              <Search className="w-3.5 h-3.5 text-[#6A533E] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search books, poems, journals…"
                className="w-full pl-8 pr-3 py-1.5 rounded-md bg-[#FFF9EB] border border-[#4A3828]/30 text-xs text-[#2C2119] outline-none focus:border-[#6F4932]"
              />
            </div>
            <select
              aria-label="Filter by year"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-2 py-1.5 rounded-md bg-[#FFF9EB] border border-[#4A3828]/30 text-[11px] text-[#2C2119]"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  Year: {y}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by author"
              value={filterAuthor}
              onChange={(e) => setFilterAuthor(e.target.value)}
              className="px-2 py-1.5 rounded-md bg-[#FFF9EB] border border-[#4A3828]/30 text-[11px] text-[#2C2119]"
            >
              {authors.map((a) => (
                <option key={a} value={a}>
                  Author: {a}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by subject"
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="px-2 py-1.5 rounded-md bg-[#FFF9EB] border border-[#4A3828]/30 text-[11px] text-[#2C2119]"
            >
              {subjects.map((s) => (
                <option key={s} value={s}>
                  Subject: {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold border inline-flex items-center gap-1 cursor-pointer ${
                onlyBookmarked
                  ? 'bg-[#6F4932] text-[#FFF9EB] border-[#463123]'
                  : 'bg-[#FFF9EB] text-[#4A3828] border-[#4A3828]/30'
              }`}
            >
              <Bookmark className="w-3 h-3" /> Saved ({saved.bookmarks.length})
            </button>
          </div>

          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            {/* Shelf Index */}
            <aside className="w-full md:w-[270px] shrink-0 overflow-y-auto border-b md:border-b-0 md:border-r border-[#4A3828]/25 bg-[#E9DAC3] p-2.5 space-y-1.5 max-h-[180px] md:max-h-none">
              {filteredEntries.length === 0 ? (
                <p className="text-xs italic text-[#6A533E] p-3 text-center">
                  No volumes match your shelf filters.
                </p>
              ) : (
                filteredEntries.map((entry) => {
                  const unlocked = isUnlocked(entry);
                  const active = activeEntry.id === entry.id;
                  const bookmarked = saved.bookmarks.includes(entry.id);
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setOpenEntryId(entry.id)}
                      className={`w-full text-left p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#FFF9EB] border-[#6F4932] shadow-sm'
                          : 'bg-[#F5EBD8]/80 border-[#4A3828]/20 hover:bg-[#FFF9EB]/90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[#4A3828]/10 text-[#6F4932]">
                          {entry.kind} · {entry.year}
                        </span>
                        <span className="flex items-center gap-1">
                          {bookmarked && <Bookmark className="w-3 h-3 fill-[#B07228] text-[#B07228]" />}
                          {!unlocked && <Lock className="w-3 h-3 text-[#7A634C]" />}
                        </span>
                      </div>
                      <div className="font-serif font-bold text-xs text-[#2C2119] mt-1 leading-snug">
                        {entry.title}
                      </div>
                      <div className="text-[10px] text-[#6A533E] truncate">
                        {entry.author} · {entry.subject}
                      </div>
                    </button>
                  );
                })
              )}
            </aside>

            {/* Open Reading Desk */}
            <article className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {activeEntry && (
                <>
                  <div className="rounded-xl overflow-hidden border-2 border-[#6F4932]/40 bg-[#FFFBF2] shadow-sm">
                    <div className="relative h-40 bg-[#2C2119] overflow-hidden">
                      <img
                        src={IMAGE_ASSETS[activeEntry.imageAsset]}
                        alt={activeEntry.title}
                        className={`w-full h-full object-cover ${
                          isUnlocked(activeEntry) ? 'sepia-[0.12]' : 'grayscale opacity-40 blur-[2px]'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#241910]/85 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-end justify-between gap-2 text-[#FFF9EB]">
                        <div>
                          <div className="text-[10px] font-mono uppercase tracking-wider text-[#F4D896]">
                            {activeEntry.kind} · {activeEntry.year} · {activeEntry.subject}
                          </div>
                          <h2 className="font-serif text-xl font-bold leading-tight">
                            {activeEntry.title}
                          </h2>
                          <div className="text-[11px] text-[#EAE0CE]">By {activeEntry.author}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(activeEntry.id)}
                          className="px-2.5 py-1 rounded-md bg-[#FAF1D8]/95 text-[#2C2119] border border-[#2C2119]/30 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${
                              saved.bookmarks.includes(activeEntry.id)
                                ? 'fill-[#B07228] text-[#B07228]'
                                : ''
                            }`}
                          />
                          {saved.bookmarks.includes(activeEntry.id) ? 'Saved' : 'Bookmark'}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      {!isUnlocked(activeEntry) ? (
                        <div className="p-4 rounded-lg bg-[#EFE4CC] border border-dashed border-[#6F4932]/45 text-center space-y-2">
                          <Lock className="w-5 h-5 text-[#6F4932] mx-auto" />
                          <p className="font-serif text-sm text-[#3B2B1E]">
                            Sealed inside the oak archive — unlocks naturally in <strong>TASK 0{getEntryAct(activeEntry)}</strong> as you follow the village story.
                          </p>
                          <p className="text-[11px] font-mono text-[#6A533E]">
                            Currently in TASK 0{currentAct} · Keep exploring!
                          </p>
                        </div>
                      ) : (
                        <>
                          <p className="font-serif text-sm text-[#3B2B1E] leading-relaxed">
                            {activeEntry.summary}
                          </p>

                          {activeEntry.annotation && (
                            <div className="px-3 py-2 rounded-lg bg-[#FDF2D2] border border-[#B07228]/40 text-xs font-serif italic text-[#6E4815]">
                              {activeEntry.annotation}
                            </div>
                          )}

                          <div className="space-y-2.5">
                            {activeEntry.passages.map((p) => {
                              const evId = `lib_${activeEntry.id}_${p.id}`;
                              const pinned = hasEvidence(evId);
                              return (
                                <div
                                  key={p.id}
                                  className="p-3.5 rounded-lg bg-[#F8F1E1] border border-[#6F4932]/30 space-y-2"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-[10px] font-mono uppercase font-bold text-[#6F4932]">
                                      {p.label}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          pinEvidence({
                                            id: evId,
                                            title: p.clueTitle,
                                            caption: p.clueCaption,
                                            sourceApp: 'library',
                                            sourceLabel: "Shibibble's Library",
                                            category: 'Library',
                                            investigation: p.investigation,
                                            imageAsset: activeEntry.imageAsset,
                                          });
                                          if (activeEntry.id === 'lib_forgotten_photo') {
                                            unlockCase('case_001', 'CASE-001: The Forgotten Photograph');
                                            if (currentAct === 1) setAct(2);
                                          }
                                        }}
                                        className={`px-2.5 py-1 rounded text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer border ${
                                          pinned
                                            ? 'bg-[#DDE8CE] border-[#3F6B43]/40 text-[#234721]'
                                            : 'bg-[#FFF9EB] border-[#9A3D2F]/40 text-[#7D2C20] hover:bg-[#FCEBE6]'
                                        }`}
                                      >
                                        <Pin className="w-3 h-3" />
                                        {pinned
                                          ? 'Pinned to Board'
                                          : activeEntry.id === 'lib_forgotten_photo'
                                          ? 'Pin & Unlock CASE-001'
                                          : 'Pin Passage to Board'}
                                      </button>
                                      {pinned && (
                                        <button
                                          type="button"
                                          onClick={() => onOpenApp('bulletin')}
                                          className="text-[10px] font-mono text-[#6F4932] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                                        >
                                          View <ExternalLink className="w-2.5 h-2.5" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <blockquote className="font-serif italic text-xs sm:text-sm text-[#2C2119] leading-relaxed border-l-2 border-[#B07228] pl-3">
                                    {p.text}
                                  </blockquote>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="font-serif italic text-xs text-[#6A533E] text-center">
                    “Reserved at the back of the oak shelf: one blank linen page waiting for <strong>{playerName}</strong>’s favorite memory.”
                  </p>
                </>
              )}
            </article>
          </div>
        </div>
      )}

      {tab === 'chronicle' && (
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          <aside className="w-full md:w-[235px] shrink-0 bg-[#E6D5BC] border-b md:border-b-0 md:border-r border-[#4A3828]/25 p-2.5 overflow-y-auto space-y-1.5 max-h-[160px] md:max-h-none">
            {STORY_PHASES.map((p) => {
              const active = selectedPhase === p.phase;
              const doneCount = STORY_BEATS.filter(
                (b) => b.phase === p.phase && b.beat <= storyBeat
              ).length;
              const totalCount = STORY_BEATS.filter((b) => b.phase === p.phase).length;
              return (
                <button
                  key={p.phase}
                  type="button"
                  onClick={() => setSelectedPhase(p.phase)}
                  className={`w-full text-left p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FFF9EB] border-[#6F4932] shadow-sm'
                      : 'bg-[#F5EBD8]/70 border-[#4A3828]/20 hover:bg-[#FFF8E8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#6F4932]">
                      Phase {p.phase}
                    </span>
                    <span className="text-[10px] font-mono text-[#5A4430] tabular-nums">
                      {doneCount}/{totalCount}
                    </span>
                  </div>
                  <div className="font-serif text-xs font-bold text-[#2C2119] leading-snug mt-0.5">
                    {p.title.replace(/^Phase \d+:\s*/, '')}
                  </div>
                </button>
              );
            })}
          </aside>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            <div className="p-3.5 rounded-xl bg-[#FDF2D2] border border-[#B07D2B]/55 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#8A5A1A]">
                  Current Chapter Bookmark · #{currentBeatObj.beat}
                </div>
                <div className="font-serif font-bold text-sm text-[#2C2119]">
                  {currentBeatObj.title}
                </div>
              </div>
              {storyBeat < 55 ? (
                <button
                  type="button"
                  onClick={() => {
                    const next = storyBeat + 1;
                    advanceStoryBeat();
                    const nextPhase = STORY_PHASES.find((p) => next >= p.range[0] && next <= p.range[1]);
                    if (nextPhase) setSelectedPhase(nextPhase.phase);
                  }}
                  className="pondfolk-btn-honey px-3 py-1.5 text-xs inline-flex items-center gap-1"
                >
                  Next Page <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={triggerBirthdayFinale}
                  className="pondfolk-btn-moss px-3 py-1.5 text-xs inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Birthday Clearing
                </button>
              )}
            </div>

            <div className="space-y-2">
              {phaseBeats.map((b) => {
                const reached = b.beat <= storyBeat;
                const isShububble = b.isShububbleHeart;
                return (
                  <div
                    key={b.beat}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      b.beat === storyBeat
                        ? 'bg-[#FFF9EB] border-[#6F4932] shadow-sm'
                        : isShububble
                        ? 'bg-[#EEE7F6] border-[#68598A]/35'
                        : reached
                        ? 'bg-[#FAF1D8] border-[#4A3828]/25'
                        : 'bg-[#E9DEC8]/60 border-[#4A3828]/15'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#4A3828]/10 text-[#4A3828] tabular-nums">
                          {String(b.beat).padStart(2, '0')}
                        </span>
                        <h4 className="font-serif font-bold text-sm text-[#2C2119]">
                          {b.title}
                        </h4>
                        {isShububble && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#B85D78] text-[#FFF9EB]">
                            Ashitella
                          </span>
                        )}
                      </div>
                      {reached ? (
                        <CheckCircle2 className="w-4 h-4 text-[#3F6B43]" />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setStoryBeat(b.beat)}
                          className="text-[10px] font-mono font-semibold text-[#6F4932] hover:underline cursor-pointer inline-flex items-center gap-1"
                        >
                          <Lock className="w-3 h-3" /> Read Now
                        </button>
                      )}
                    </div>
                    <p className="font-serif text-xs sm:text-sm text-[#3B2B1E] leading-relaxed">
                      {b.text}
                    </p>
                    {b.actionLabel && b.actionModal && (
                      <button
                        type="button"
                        onClick={() => handleBeatAction(b)}
                        className="mt-2 pondfolk-btn-parchment px-3 py-1 text-[11px]"
                      >
                        {b.actionLabel}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'folios' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PAPER_BOATS.map((boat) => {
              const found = discoveredBoats.includes(boat.id);
              const evId = `folio_${boat.id}`;
              const pinned = hasEvidence(evId);
              return (
                <div
                  key={boat.id}
                  className={`rounded-xl overflow-hidden border flex flex-col ${
                    found
                      ? 'bg-[#FFF9EB] border-[#4A3828]/40 shadow-sm'
                      : 'bg-[#E9DEC8]/75 border-[#4A3828]/20'
                  }`}
                >
                  <div className="relative h-28 bg-[#2C2119] overflow-hidden">
                    <img
                      src={IMAGE_ASSETS[boat.content.illustration]}
                      alt={boat.content.title}
                      className={`w-full h-full object-cover ${found ? '' : 'grayscale opacity-50 blur-[1px]'}`}
                    />
                    <span className="absolute top-2 left-2 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#FAF1D8]/95 text-[#2C2119] border border-[#4A3828]/35">
                      0{boat.order}
                    </span>
                  </div>
                  <div className="p-3 flex-1 flex flex-col gap-1.5">
                    <h4 className="font-serif font-bold text-xs text-[#2C2119]">
                      {boat.content.title}
                    </h4>
                    <p className="text-[11px] text-[#5A4430] leading-snug flex-1">
                      {found ? boat.atlasSummary : 'Still folded beside the pond…'}
                    </p>
                    {found ? (
                      <button
                        type="button"
                        onClick={() =>
                          pinEvidence({
                            id: evId,
                            title: `Boat Folio 0${boat.order}: ${boat.content.title}`,
                            caption: boat.atlasSummary,
                            sourceApp: 'library',
                            sourceLabel: "Shibibble's Library",
                            category: 'Library',
                            investigation: 'celebration',
                            imageAsset: boat.content.illustration,
                          })
                        }
                        className={`py-1 px-2 rounded text-[10px] font-semibold inline-flex items-center justify-center gap-1 border cursor-pointer mt-1 ${
                          pinned
                            ? 'bg-[#DDE8CE] border-[#3F6B43]/40 text-[#234721]'
                            : 'bg-[#FFF9EB] border-[#9A3D2F]/40 text-[#7D2C20] hover:bg-[#FCEBE6]'
                        }`}
                      >
                        <Pin className="w-3 h-3" /> {pinned ? 'On Bulletin Board' : 'Pin Folio to Board'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => completeBoatDiscovery(boat.id)}
                        className="pondfolk-btn-honey py-1 text-[11px] mt-1"
                      >
                        Unfold Page
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
