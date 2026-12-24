import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  CloudRain,
  ExternalLink,
  FolderOpen,
  Gift,
  Lock,
  Mail,
  Package,
  Pin,
  RotateCcw,
  Search,
  Star,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SeasonId, useGameState } from '../../context/GameStateContext';
import { IMAGE_ASSETS, ImageAssetKey } from '../../data/imageAssets';
import { INVENTORY_CATALOG } from '../../data/storyData';
import { COLLECTIBLES_CATALOG, WEATHER_OPTIONS } from '../../data/villageSystems';
import { OpenAppFn, PONDOS_WALLPAPERS, PondAppId, PondOSPrefs } from './types';
import { usePondStory } from './PondStoryContext';
import { usePondEvidence } from './PondEvidenceContext';
import { ACHIEVEMENTS_CATALOG, usePondMailAch } from './PondMailAchContext';

interface FolderCommonProps {
  prefs: PondOSPrefs;
  onUpdatePrefs: (patch: Partial<PondOSPrefs>) => void;
  onOpenApp: OpenAppFn;
  onResetIcons?: () => void;
  onOpenMenu?: () => void;
  onAttachToLetter?: (label: string) => void;
}

type KeepsakeKind = 'photo' | 'note' | 'album' | 'map' | 'item' | 'letter' | 'award';

interface KeepsakeFile {
  id: string;
  filename: string;
  title: string;
  kind: KeepsakeKind;
  author: string;
  minTask: number;
  summary: string;
  body: string;
  imageAsset: ImageAssetKey;
  relatedApp: PondAppId;
  relatedAppLabel: string;
  secretId?: string;
  canPin?: boolean;
  canAttach?: boolean;
  investigation?: 'celebration' | 'shububble' | 'suspicious' | 'birthday';
  addedOrder: number;
  accentColor?: string;
}

const KEEPSAKES_META_KEY = 'pondos_keepsake_meta_v1';

interface KeepsakeMeta {
  priorityIds: string[];
  openedIds: string[];
}

function loadKeepsakeMeta(): KeepsakeMeta {
  try {
    const raw = window.localStorage.getItem(KEEPSAKES_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        priorityIds: Array.isArray(parsed.priorityIds) ? parsed.priorityIds : ['ks_boat_01', 'ks_robin_photo'],
        openedIds: Array.isArray(parsed.openedIds) ? parsed.openedIds : [],
      };
    }
  } catch {
    // Ignore storage issues
  }
  return {
    priorityIds: ['ks_boat_01', 'ks_robin_photo'],
    openedIds: [],
  };
}

export const KeepsakesFolderApp: React.FC<FolderCommonProps> = ({
  prefs,
  onUpdatePrefs,
  onOpenApp,
  onAttachToLetter,
}) => {
  const { discoverSecret, discoveredSecrets, inventoryItems, collectedExtras, playerName, pushToast } =
    useGameState();
  const { currentAct } = usePondStory();
  const { pinEvidence, hasEvidence } = usePondEvidence();
  const { sentLetters, unlockedAchievementIds, recordFileOpened, recordPriorityCount } =
    usePondMailAch();

  const [meta, setMeta] = useState<KeepsakeMeta>(loadKeepsakeMeta);
  const [filter, setFilter] = useState<'all' | 'priority' | 'photo' | 'note' | 'item' | 'letter' | 'award'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'newest' | 'name'>('priority');
  const [query, setQuery] = useState('');
  const [openFileId, setOpenFileId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(KEEPSAKES_META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage issues
    }
  }, [meta]);

  const allFiles: KeepsakeFile[] = useMemo(() => {
    const base: KeepsakeFile[] = [
      {
        id: 'ks_robin_photo',
        filename: 'chimney_robin.jpg',
        title: 'Chimney Robin Snapshot',
        kind: 'photo',
        author: 'Yoda',
        minTask: 1,
        summary: 'A sunlit cottage window where a bright robin tapped twice this morning.',
        body: `Caught right outside ${playerName}’s windowsill! Yoda swears robins only tap twice when good news is floating downstream. Opening this snapshot keeps it saved in your Memory Album too.`,
        imageAsset: 'pondfolkCottageInterior',
        relatedApp: 'album',
        relatedAppLabel: 'Open Memory Album',
        secretId: 'secret_cottage_robin',
        canPin: true,
        investigation: 'celebration',
        addedOrder: 2,
      },
      {
        id: 'ks_willow_note',
        filename: 'willow_shortcut.txt',
        title: 'Willow Shortcut Note',
        kind: 'note',
        author: 'Yoda',
        minTask: 1,
        summary: 'Folded trail scrap revealing the quiet footpath past the weeping willow.',
        body: `“Duck beneath the low willow bough east of the bridge — three mossy stepping stones lead straight to the Hidden Grove! Nobody checks that shortcut before tea.”`,
        imageAsset: 'sceneHiddenGrove',
        relatedApp: 'pondmap',
        relatedAppLabel: 'Open on PondMap',
        secretId: 'secret_village_willow',
        canPin: true,
        investigation: 'celebration',
        addedOrder: 3,
      },
      {
        id: 'ks_boat_01',
        filename: 'paper_boat_01.jpg',
        title: 'Paper Boat #01 Sketch',
        kind: 'photo',
        author: 'Unknown',
        minTask: 1,
        summary: 'First folded cream boat asking “So… how was Biscuit Cotton?”',
        body: 'Creased thrice with crisp precision and faint blue-green fountain ink peeking from the inner fold. Whoever left it knew the exact morning you locked the iron gate of Biscuit Cotton behind you.',
        imageAsset: 'pondfolkPaperBoatPond',
        relatedApp: 'bulletin',
        relatedAppLabel: 'Inspect on Bulletin Board',
        canPin: true,
        investigation: 'celebration',
        addedOrder: 1,
      },
      {
        id: 'ks_lookout_card',
        filename: 'lookout_postcard.jpg',
        title: 'Sunset Lookout Postcard',
        kind: 'photo',
        author: 'Shibibble',
        minTask: 2,
        summary: 'Faded postcard showing PondFolk glowing golden beneath evening clouds.',
        body: 'On the back in neat sepia ink: “Every lantern we floated in 1906 started from this ridge. Look how close the Forgotten Pond sits behind the ferns.”',
        imageAsset: 'pondfolkSunsetLookout',
        relatedApp: 'library',
        relatedAppLabel: 'Check Library',
        canPin: true,
        investigation: 'shububble',
        addedOrder: 4,
      },
      {
        id: 'ks_tea_memo',
        filename: 'tea_table_gossip.txt',
        title: 'Tea-House Whisper Slip',
        kind: 'note',
        author: 'Atharbo',
        minTask: 3,
        summary: 'Hasty napkin note scribbled between two scones at the riverside cafe.',
        body: '“Heard Shibibble humming near the cedar bridge while Ashitella handed out iced peach tea! Also Bramble ordered THREE bags of wild blackberry flour. Suspicious? Very. Delicious? Undeniably.”',
        imageAsset: 'moodTeaHouse',
        relatedApp: 'residents',
        relatedAppLabel: 'Visit Residents',
        canPin: true,
        investigation: 'suspicious',
        addedOrder: 5,
      },
      {
        id: 'ks_arch_sketch',
        filename: 'hollow_tree_rubbing.jpg',
        title: 'Oak Archive Rubbing',
        kind: 'map',
        author: 'Jasbean',
        minTask: 4,
        summary: 'Charcoal rubbing of the tiny brass star carved onto the willow arch.',
        body: 'Jasbean matched the hinge pitch to an old 1894 festival drawing — six miniature lantern hooks spaced evenly around the clearing!',
        imageAsset: 'sceneHollowTree',
        relatedApp: 'workshop',
        relatedAppLabel: 'Open Workshop',
        canPin: true,
        investigation: 'shububble',
        addedOrder: 6,
      },
      {
        id: 'ks_gathering_photo',
        filename: 'forgotten_lantern_eve.jpg',
        title: 'Restored Gathering Photo',
        kind: 'photo',
        author: 'Shibibble',
        minTask: 5,
        summary: 'All six friends photographed beneath the old marigold bunting arch.',
        body: 'Someone carefully dusted the glass frame this week. Behind the smudge it reads: “Never forget to light the pond for someone new.”',
        imageAsset: 'boatSquareGathering',
        relatedApp: 'detective',
        relatedAppLabel: 'Open Detective Files',
        canPin: true,
        investigation: 'birthday',
        addedOrder: 7,
      },
      {
        id: 'ks_album_box',
        filename: 'memory_album.app',
        title: 'Memory Album Box',
        kind: 'album',
        author: 'PondOS',
        minTask: 1,
        summary: `Full village scrapbook holding your collected photos & keepsakes.`,
        body: 'Open the full Memory Album to browse Polaroid chapters, saved photographs, and keepsakes gathered throughout your stay in PondFolk.',
        imageAsset: 'iconAlbum',
        relatedApp: 'album',
        relatedAppLabel: 'Launch Memory Album',
        canPin: false,
        addedOrder: 0,
      },
    ];

    // Add real obtained inventory objects as .item files
    let dynamicOrder = 20;
    inventoryItems.forEach((entry) => {
      const def = INVENTORY_CATALOG[entry.id];
      if (!def || entry.quantity <= 0) return;
      base.push({
        id: `inv_${entry.id}`,
        filename: `${entry.id.replace(/^item_/, '')}.item`,
        title: def.name,
        kind: 'item',
        author: def.isQuestItem ? 'Key Item' : 'Village Find',
        minTask: 1,
        summary: def.description,
        body: `${def.description}\n\nStored neatly in ${playerName}’s cottage desk drawer (Qty: ${entry.quantity}).`,
        imageAsset:
          def.category === 'flower'
            ? 'sceneHiddenGrove'
            : def.category === 'craft'
            ? 'iconWorkshop'
            : 'iconFolder',
        relatedApp: 'album',
        relatedAppLabel: 'View in Album',
        canPin: true,
        canAttach: true,
        investigation: 'celebration',
        addedOrder: dynamicOrder++,
        accentColor: '#4C6E44',
      });
    });

    // Add collected stamps/photos/souvenirs as OS files
    collectedExtras.forEach((cid) => {
      const def = COLLECTIBLES_CATALOG.find((c) => c.id === cid);
      if (!def) return;
      base.push({
        id: `col_${cid}`,
        filename: `${cid}.${def.kind === 'photo' ? 'jpg' : def.kind}`,
        title: def.title,
        kind: def.kind === 'photo' ? 'photo' : 'item',
        author: def.kind.charAt(0).toUpperCase() + def.kind.slice(1),
        minTask: 1,
        summary: def.note,
        body: `${def.note}\n\nEarned: ${def.howToFind}`,
        imageAsset: def.kind === 'photo' ? 'pondfolkSunsetLookout' : 'iconAlbum',
        relatedApp: 'album',
        relatedAppLabel: 'Open Album',
        canPin: true,
        canAttach: true,
        investigation: 'celebration',
        addedOrder: dynamicOrder++,
        accentColor: def.color,
      });
    });

    // Add sent letters as .letter files
    sentLetters.forEach((sl) => {
      base.push({
        id: `ltr_${sl.id}`,
        filename: `to_${sl.toName.toLowerCase()}.letter`,
        title: `Letter to ${sl.toName}: ${sl.subject}`,
        kind: 'letter',
        author: playerName,
        minTask: 1,
        summary: sl.body.slice(0, 80),
        body: `Sent to ${sl.toName}:\n“${sl.body}”\n\n${sl.toName} replied:\n“${sl.replyText}”`,
        imageAsset: 'iconPostbox',
        relatedApp: 'postbox',
        relatedAppLabel: 'Open Postbox',
        canPin: false,
        addedOrder: dynamicOrder++,
        accentColor: '#2D6B6A',
      });
    });

    // Add earned achievements as .award certificate files
    unlockedAchievementIds.forEach((aid) => {
      const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === aid);
      if (!def) return;
      base.push({
        id: `awd_${aid}`,
        filename: def.filename,
        title: def.title,
        kind: 'award',
        author: 'PondOS Award',
        minTask: 1,
        summary: def.learned,
        body: def.learned,
        imageAsset: 'iconAchievements',
        relatedApp: 'achievements',
        relatedAppLabel: 'Open Awards',
        canPin: false,
        addedOrder: dynamicOrder++,
        accentColor: def.accent,
      });
    });

    return base;
  }, [playerName, inventoryItems, collectedExtras, sentLetters, unlockedAchievementIds]);

  const unlockedFiles = useMemo(
    () => allFiles.filter((f) => currentAct >= f.minTask),
    [allFiles, currentAct]
  );

  const visibleFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = unlockedFiles.filter((f) => {
      if (filter === 'priority' && !meta.priorityIds.includes(f.id)) return false;
      if (filter === 'photo' && f.kind !== 'photo' && f.kind !== 'map') return false;
      if (filter === 'note' && f.kind !== 'note') return false;
      if (filter === 'item' && f.kind !== 'item') return false;
      if (filter === 'letter' && f.kind !== 'letter') return false;
      if (filter === 'award' && f.kind !== 'award') return false;
      if (q) {
        return (
          f.title.toLowerCase().includes(q) ||
          f.filename.toLowerCase().includes(q) ||
          f.author.toLowerCase().includes(q) ||
          f.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        const pa = meta.priorityIds.includes(a.id) ? 1 : 0;
        const pb = meta.priorityIds.includes(b.id) ? 1 : 0;
        if (pa !== pb) return pb - pa;
        return b.addedOrder - a.addedOrder;
      }
      if (sortBy === 'newest') return b.addedOrder - a.addedOrder;
      return a.title.localeCompare(b.title);
    });
  }, [unlockedFiles, filter, query, sortBy, meta.priorityIds]);

  const openFile = unlockedFiles.find((f) => f.id === openFileId) || null;
  const openIndex = openFile ? visibleFiles.findIndex((f) => f.id === openFile.id) : -1;

  const handleOpenFile = (file: KeepsakeFile) => {
    setOpenFileId(file.id);
    recordFileOpened(file.id);
    if (!meta.openedIds.includes(file.id)) {
      setMeta((prev) => ({
        ...prev,
        openedIds: [...prev.openedIds, file.id],
      }));
    }
    if (file.secretId === 'secret_cottage_robin' && !prefs.folderRobinFound) {
      discoverSecret('secret_cottage_robin');
      onUpdatePrefs({ folderRobinFound: true });
    }
    if (file.secretId === 'secret_village_willow' && !prefs.folderWillowFound) {
      discoverSecret('secret_village_willow');
      onUpdatePrefs({ folderWillowFound: true });
    }
  };

  useEffect(() => {
    recordPriorityCount(meta.priorityIds.length);
  }, [meta.priorityIds.length, recordPriorityCount]);

  const togglePriority = (id: string) => {
    setMeta((prev) => {
      const exists = prev.priorityIds.includes(id);
      const next = exists
        ? prev.priorityIds.filter((x) => x !== id)
        : [id, ...prev.priorityIds];
      pushToast(
        exists ? 'Priority Removed' : 'Marked as Priority',
        exists ? 'File moved back into regular order.' : 'Pinned to the top of My Keepsakes!'
      );
      return { ...prev, priorityIds: next };
    });
  };

  const priorityCount = unlockedFiles.filter((f) => meta.priorityIds.includes(f.id)).length;

  return (
    <div className="relative h-full min-h-0 flex flex-col bg-[#F8F1E1] overflow-hidden">
      {/* Breadcrumb & Quick Counts */}
      <div className="shrink-0 px-3.5 py-2 bg-[#EFE2C0] border-b border-[#4A3828]/25 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 font-mono text-[#5A4430]">
          <FolderOpen className="w-3.5 h-3.5 text-[#9B7531]" />
          <span className="font-bold text-[#2C2119]">My Keepsakes</span>
          <span>· {unlockedFiles.length} files</span>
          {priorityCount > 0 && (
            <span className="text-[#8F5A0B] font-bold">· {priorityCount} priority</span>
          )}
        </div>
        <span className="text-[10px] font-serif italic text-[#6A533E]">
          Objects, letters & awards save here automatically
        </span>
      </div>

      {/* Filter, Search & Sort Toolbar */}
      <div className="shrink-0 px-3.5 py-2 bg-[#F4EAD2] border-b border-[#4A3828]/15 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'all' as const, label: 'All' },
            { id: 'priority' as const, label: `Priority (${priorityCount})` },
            { id: 'item' as const, label: 'Objects' },
            { id: 'photo' as const, label: 'Photos' },
            { id: 'note' as const, label: 'Notes' },
            { id: 'letter' as const, label: 'Letters' },
            { id: 'award' as const, label: 'Awards' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-2 py-1 rounded-md text-[10px] font-semibold cursor-pointer transition-colors ${
                filter === t.id
                  ? 'bg-[#3F6B43] text-[#FFF9EB]'
                  : 'bg-[#FFF9EB]/80 text-[#4A3828] border border-[#4A3828]/20 hover:bg-[#ECD498]/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative">
            <Search className="w-3 h-3 text-[#7A634C] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find file…"
              className="pl-6 pr-2 py-1 w-[126px] sm:w-[150px] rounded-md bg-[#FFFBF2] border border-[#4A3828]/25 text-[11px] text-[#2C2119] placeholder:text-[#8E7A64]"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'priority' | 'newest' | 'name')}
            aria-label="Sort keepsakes"
            className="px-2 py-1 rounded-md bg-[#FFFBF2] border border-[#4A3828]/25 text-[11px] text-[#2C2119] font-medium cursor-pointer"
          >
            <option value="priority">Priority first</option>
            <option value="newest">Newest</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {/* Real Illustrated File Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5">
        {visibleFiles.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
            <p className="font-serif text-sm text-[#5A4430]">
              No keepsake files match that filter right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setQuery('');
              }}
              className="pondfolk-btn-parchment px-3 py-1 text-xs"
            >
              Show All Files
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {visibleFiles.map((file) => {
              const isPriority = meta.priorityIds.includes(file.id);
              const isNew = !meta.openedIds.includes(file.id);
              const isPinned = hasEvidence(`ks_${file.id}`);
              const isCollectedSecret =
                file.secretId ? discoveredSecrets.includes(file.secretId) : false;

              return (
                <div
                  key={file.id}
                  onClick={() => handleOpenFile(file)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenFile(file);
                    }
                  }}
                  className={`group relative rounded-xl overflow-hidden border-2 bg-[#FFFBF0] text-left cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(36,24,12,0.16)] ${
                    isPriority
                      ? 'border-[#C58A28]'
                      : 'border-[#4A3828]/25 hover:border-[#4A3828]/55'
                  }`}
                >
                  {/* Visual Thumbnail Showing What the File Actually Is */}
                  <div className="relative h-[106px] bg-[#E8DAC0] overflow-hidden border-b border-[#4A3828]/20">
                    {file.kind === 'note' || file.kind === 'letter' ? (
                      <div className="relative w-full h-full">
                        <img
                          src={IMAGE_ASSETS[file.imageAsset]}
                          alt=""
                          className="w-full h-full object-cover opacity-30"
                        />
                        <div className="absolute inset-2 rounded-md bg-[#FFFDF5]/95 border border-[#4A3828]/25 p-2 shadow-xs flex flex-col justify-between overflow-hidden">
                          <span className="text-[8px] font-mono uppercase text-[#8B2E22] font-bold inline-flex items-center gap-1">
                            {file.kind === 'letter' ? <Mail className="w-2.5 h-2.5" /> : null}
                            {file.kind === 'letter' ? 'Sent Letter' : 'Handwritten Note'}
                          </span>
                          <p className="font-hand text-[14px] leading-[1.08] text-[#2C2119] line-clamp-3">
                            {file.summary}
                          </p>
                        </div>
                      </div>
                    ) : file.kind === 'award' ? (
                      <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#FDF4DB] p-2">
                        <div
                          style={{ backgroundColor: file.accentColor || '#9C7324' }}
                          className="w-12 h-12 rounded-full border-2 border-[#FFF9EB] shadow-md flex items-center justify-center text-[#FFF9EB]"
                        >
                          <Award className="w-6 h-6" />
                        </div>
                        <span className="text-[9px] font-mono uppercase font-bold text-[#7A5416] mt-1.5">
                          Award Seal
                        </span>
                      </div>
                    ) : file.kind === 'item' ? (
                      <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#F1ECE0] p-2">
                        <div
                          style={{ backgroundColor: file.accentColor || '#4C6E44' }}
                          className="w-11 h-11 rounded-xl border-2 border-[#FFF9EB] shadow flex items-center justify-center text-[#FFF9EB]"
                        >
                          <Package className="w-5 h-5" />
                        </div>
                        <span className="text-[9px] font-mono uppercase font-bold text-[#4A3828] mt-1.5 truncate max-w-full px-1">
                          {file.author}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={IMAGE_ASSETS[file.imageAsset]}
                        alt={file.title}
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    )}

                    {/* Top-left crisp file type tag */}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#2C2119]/82 text-[#FAF1D8] text-[9px] font-mono uppercase">
                      {file.kind === 'album' ? 'APP' : file.filename.split('.').pop()}
                    </span>

                    {/* Priority Star Toggle (works right from grid!) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePriority(file.id);
                      }}
                      title={isPriority ? 'Remove Priority' : 'Mark as Priority'}
                      aria-label={isPriority ? `Unmark ${file.title} as priority` : `Mark ${file.title} as priority`}
                      className={`absolute top-1.5 right-1.5 w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                        isPriority
                          ? 'bg-[#F4C44E] border-[#7A510F] text-[#3B2506]'
                          : 'bg-[#FFF9EB]/90 border-[#4A3828]/30 text-[#7A634C] hover:bg-[#F8DFA0]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isPriority ? 'fill-current' : ''}`} />
                    </button>

                    {isNew && (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#A83A28] text-[#FFF9EB] text-[8px] font-mono font-bold uppercase">
                        New
                      </span>
                    )}
                    {(isPinned || isCollectedSecret) && (
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#3F6B43] text-[#FFF9EB] text-[8px] font-mono font-bold uppercase">
                        {isPinned ? 'Pinned' : 'Saved'}
                      </span>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="p-2.5 space-y-0.5">
                    <div className="font-serif font-bold text-xs text-[#2C2119] truncate">
                      {file.title}
                    </div>
                    <div className="text-[10px] font-mono text-[#6A533E] truncate">
                      {file.author} · {file.filename}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Actual Pop-Up File Viewer Modal */}
      {openFile && (
        <div
          onClick={() => setOpenFileId(null)}
          className="absolute inset-0 z-30 bg-[#251C14]/55 backdrop-blur-[2px] p-3 sm:p-5 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pondos-bubble-pop relative w-full max-w-[560px] max-h-full flex flex-col rounded-xl overflow-hidden bg-[#FAF3E2] border-2 border-[#3C2B1C]/80 shadow-[0_22px_50px_rgba(20,14,8,0.45)]"
          >
            {/* Pop-Up Title Bar */}
            <div className="shrink-0 px-3.5 py-2.5 bg-[#EAD7B1] border-b border-[#4A3828]/25 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase text-[#7A3528] font-bold">
                  {openFile.filename} · From {openFile.author}
                </div>
                <h3 className="font-serif font-bold text-sm sm:text-base text-[#2C2119] truncate">
                  {openFile.title}
                </h3>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {visibleFiles.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prev = visibleFiles[(openIndex - 1 + visibleFiles.length) % visibleFiles.length];
                        handleOpenFile(prev);
                      }}
                      aria-label="Previous file"
                      className="w-7 h-7 rounded-md bg-[#FFF9EB] border border-[#4A3828]/30 flex items-center justify-center text-[#3B2B1E] hover:bg-[#F5E6C4] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = visibleFiles[(openIndex + 1) % visibleFiles.length];
                        handleOpenFile(next);
                      }}
                      aria-label="Next file"
                      className="w-7 h-7 rounded-md bg-[#FFF9EB] border border-[#4A3828]/30 flex items-center justify-center text-[#3B2B1E] hover:bg-[#F5E6C4] cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setOpenFileId(null)}
                  aria-label="Close file viewer"
                  className="w-7 h-7 rounded-md bg-[#F2CEC4] border border-[#8A3B2F]/35 flex items-center justify-center text-[#5A2018] hover:bg-[#E2A898] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Pop-Up Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
              {openFile.kind === 'note' || openFile.kind === 'letter' ? (
                <div className="relative rounded-lg overflow-hidden border border-[#4A3828]/30 bg-[#FFFDF4] p-5 shadow-inner space-y-2">
                  <div className="text-[10px] font-mono uppercase text-[#8B2E22] font-bold">
                    {openFile.kind === 'letter' ? 'Saved Correspondence' : 'Handwritten Keepsake'}
                  </div>
                  <p className="font-hand text-2xl sm:text-[24px] leading-snug text-[#2C2119] whitespace-pre-line">
                    {openFile.body}
                  </p>
                </div>
              ) : openFile.kind === 'award' ? (
                <div className="rounded-xl p-5 bg-[#FDF4DB] border-2 border-[#B4822B]/50 flex items-center gap-4">
                  <div
                    style={{ backgroundColor: openFile.accentColor || '#9C7324' }}
                    className="w-16 h-16 rounded-full border-2 border-[#FFF9EB] shadow-md flex items-center justify-center text-[#FFF9EB] shrink-0"
                  >
                    <Award className="w-8 h-8" />
                  </div>
                  <p className="font-serif text-sm text-[#2C2119] leading-relaxed">{openFile.body}</p>
                </div>
              ) : (
                <div className="rounded-lg overflow-hidden border-2 border-[#4A3828]/30 bg-[#2C2119] max-h-[240px]">
                  <img
                    src={IMAGE_ASSETS[openFile.imageAsset]}
                    alt={openFile.title}
                    className="w-full h-[210px] sm:h-[235px] object-cover"
                  />
                </div>
              )}

              {openFile.kind !== 'note' && openFile.kind !== 'letter' && openFile.kind !== 'award' && (
                <p className="font-serif text-sm text-[#3B2B1E] leading-relaxed whitespace-pre-line">
                  {openFile.body}
                </p>
              )}

              {/* Computer File Properties Strip */}
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[#EFE4CC]/75 border border-[#4A3828]/15 text-[10px] font-mono">
                <div className="min-w-0">
                  <div className="text-[#7A634C] uppercase">File</div>
                  <div className="font-bold text-[#2C2119] truncate">{openFile.filename}</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[#7A634C] uppercase">Kind</div>
                  <div className="font-bold text-[#2C2119] capitalize">{openFile.kind}</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[#7A634C] uppercase">Origin</div>
                  <div className="font-bold text-[#2C2119] truncate">{openFile.author}</div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#4A3828]/15">
                <button
                  type="button"
                  onClick={() => togglePriority(openFile.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                    meta.priorityIds.includes(openFile.id)
                      ? 'bg-[#F4C44E] border-[#7A510F] text-[#3B2506]'
                      : 'bg-[#FFF9EB] border-[#4A3828]/30 text-[#3B2B1E] hover:bg-[#F5E6C4]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${meta.priorityIds.includes(openFile.id) ? 'fill-current' : ''}`} />
                  {meta.priorityIds.includes(openFile.id) ? 'Priority File' : 'Mark Priority'}
                </button>

                {openFile.canAttach && onAttachToLetter && (
                  <button
                    type="button"
                    onClick={() => {
                      const label = openFile.title;
                      setOpenFileId(null);
                      onAttachToLetter(label);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#E4ECEA] border border-[#2D6B6A]/35 text-[#1D4A48] hover:bg-[#CFE0DC] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" /> Send With Letter
                  </button>
                )}

                {openFile.canPin && (
                  <button
                    type="button"
                    onClick={() =>
                      pinEvidence({
                        id: `ks_${openFile.id}`,
                        title: `Keepsake: ${openFile.title}`,
                        caption: openFile.summary,
                        sourceApp: 'folder_keepsakes',
                        sourceLabel: 'My Keepsakes',
                        category: 'Residents',
                        investigation: openFile.investigation || 'celebration',
                        imageAsset: openFile.imageAsset,
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                      hasEvidence(`ks_${openFile.id}`)
                        ? 'bg-[#DDE8CE] border-[#3F6B43]/40 text-[#234721]'
                        : 'bg-[#F4E3DE] border-[#8B2E22]/35 text-[#7A261B] hover:bg-[#ECCFC7]'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                    {hasEvidence(`ks_${openFile.id}`) ? 'Pinned to Board' : 'Pin to Board'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setOpenFileId(null);
                    onOpenApp(openFile.relatedApp);
                  }}
                  className="ml-auto px-3 py-1.5 rounded-lg bg-[#3F6B43] hover:bg-[#315434] text-[#FFF9EB] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {openFile.relatedAppLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const SecretFilesFolderApp: React.FC<FolderCommonProps> = () => {
  const { storyBeat, triggerBirthdayFinale, playerName } = useGameState();
  const { currentAct } = usePondStory();
  const [openMemo, setOpenMemo] = useState<'excuses' | 'banner' | null>(null);

  const unlocked = currentAct >= 7 || storyBeat >= 44;

  return (
    <div className="relative h-full min-h-0 flex flex-col bg-[#F6EAE5] overflow-hidden">
      <div className="shrink-0 px-4 py-2 bg-[#E9D1C9] border-b border-[#7A3E36]/25 text-[11px] font-mono text-[#5E2D26] flex items-center gap-1.5">
        <Lock className="w-3.5 h-3.5" />
        PondOS / Desktop / Secret Files (Do Not Peek!)
      </div>

      <div className="flex-1 min-h-0 p-4 overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => setOpenMemo('excuses')}
            className="rounded-xl overflow-hidden bg-[#FFFBF2] border-2 border-[#7A3E36]/35 hover:border-[#7A3E36]/70 text-left cursor-pointer transition-all hover:-translate-y-0.5 shadow-sm"
          >
            <div className="relative h-24 bg-[#EFE0D7] p-3 border-b border-[#7A3E36]/20 flex flex-col justify-between">
              <span className="text-[9px] font-mono uppercase font-bold text-[#7A3E36]">
                Memo · Unlocked
              </span>
              <p className="font-hand text-lg leading-tight text-[#2C2119] line-clamp-2">
                “(1) Look! A frog-shaped cloud! (2) Urgent kettle emergency...”
              </p>
            </div>
            <div className="p-3">
              <div className="font-serif font-bold text-sm text-[#2C2119]">
                yoda_cloud_excuses.txt
              </div>
              <div className="text-[10px] font-mono text-[#7A3E36]">Click to open full memo</div>
            </div>
          </button>

          <button
            type="button"
            disabled={!unlocked}
            onClick={() => setOpenMemo('banner')}
            className={`rounded-xl overflow-hidden border-2 text-left transition-all ${
              unlocked
                ? 'bg-[#FDF2D2] border-[#B07228] cursor-pointer hover:-translate-y-0.5 shadow-sm'
                : 'bg-[#E5D6D0] border-dashed border-[#7A3E36]/35 opacity-85 cursor-not-allowed'
            }`}
          >
            <div className="relative h-24 overflow-hidden border-b border-[#7A3E36]/20 bg-[#D8C5BC]">
              <img
                src={IMAGE_ASSETS.pondfolkBirthdayGlade}
                alt=""
                className={`w-full h-full object-cover ${unlocked ? '' : 'blur-[5px] grayscale opacity-60'}`}
              />
              <span
                className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-mono font-bold inline-flex items-center gap-1 ${
                  unlocked ? 'bg-[#3F6B43] text-[#FFF9EB]' : 'bg-[#5E2D26] text-[#FFF9EB]'
                }`}
              >
                {unlocked ? <CheckCircle2 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                {unlocked ? 'UNSEALED' : 'TASK 07'}
              </span>
            </div>
            <div className="p-3">
              <div className="font-serif font-bold text-sm text-[#2C2119]">
                birthday_banner_final.doc
              </div>
              <div className="text-[10px] font-mono text-[#5A4430]">
                {unlocked ? 'Click to read & celebrate!' : 'Sealed until Task 07'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {openMemo && (
        <div
          onClick={() => setOpenMemo(null)}
          className="absolute inset-0 z-20 bg-[#251C14]/55 p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pondos-bubble-pop w-full max-w-[460px] rounded-xl overflow-hidden bg-[#FFF9EB] border-2 border-[#5E2D26]/60 shadow-2xl"
          >
            <div className="px-4 py-2.5 bg-[#E9D1C9] border-b border-[#7A3E36]/25 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#5E2D26]">
                {openMemo === 'excuses' ? 'yoda_cloud_excuses.txt' : 'birthday_banner_final.doc'}
              </span>
              <button
                type="button"
                onClick={() => setOpenMemo(null)}
                aria-label="Close memo"
                className="w-6 h-6 rounded bg-[#F2CEC4] flex items-center justify-center text-[#5A2018] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {openMemo === 'excuses' ? (
                <p className="font-hand text-2xl text-[#2C2119] leading-snug">
                  “Draft excuses if {playerName} walks near the north-east clearing too early: (1) Look! A frog-shaped cloud! (2) Urgent kettle emergency. (3) Free scones the opposite way.”
                </p>
              ) : (
                <>
                  <img
                    src={IMAGE_ASSETS.pondfolkBirthdayGlade}
                    alt="Surprise clearing banner"
                    className="w-full h-40 object-cover rounded-lg border border-[#4A3828]/30"
                  />
                  <p className="font-serif text-sm text-[#2C2119] leading-relaxed">
                    “Banner lettering confirmed in gold gouache: <strong>HAPPY BIRTHDAY, RIYAN!</strong> Bramble confirms three blackberry cake tiers, Shibibble polished the founding candle, and Ashitella braided a fresh daisy crown!”
                  </p>
                  <button
                    type="button"
                    onClick={triggerBirthdayFinale}
                    className="pondfolk-btn-honey w-full py-2 text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Gift className="w-4 h-4" /> Step Into the Surprise Clearing!
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CottageDeskFolderApp: React.FC<FolderCommonProps> = ({
  prefs,
  onUpdatePrefs,
  onResetIcons,
  onOpenMenu,
}) => {
  const {
    playerName,
    season,
    setSeason,
    timePhase,
    setTimeOfDay,
    weather,
    setWeather,
    soundEnabled,
    toggleSound,
    resetSaveFile,
    pushToast,
  } = useGameState();

  const [confirmReset, setConfirmReset] = useState(false);

  const timePresets = [
    { label: 'Morning', value: 0.2 },
    { label: 'Afternoon', value: 0.5 },
    { label: 'Dusk', value: 0.72 },
    { label: 'Starlight', value: 0.9 },
  ];

  const seasons: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

  return (
    <div className="h-full overflow-y-auto bg-[#F5F2E8] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#4A3828]/20">
        <div>
          <h3 className="font-serif font-bold text-base text-[#2C2119]">
            PondOS Preferences — {playerName}’s Desk
          </h3>
          <p className="text-[11px] text-[#6A533E]">
            Personalize your illustrated wallpaper, lighting, weather, and audio.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              className="pondfolk-btn-honey px-3 py-1.5 text-xs"
            >
              Open Menu
            </button>
          )}
          <button
            type="button"
            onClick={toggleSound}
            className="pondfolk-btn-parchment px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Sound {soundEnabled ? 'On' : 'Muted'}
          </button>
        </div>
      </div>

      {/* Wallpaper Picker — OS Themes & Village Scenes */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#8B2E22] font-bold">
            Desktop Wallpaper Themes
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PONDOS_WALLPAPERS.filter((w) => w.theme).map((wp) => {
              const active = prefs.wallpaper === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => {
                    onUpdatePrefs({ wallpaper: wp.id });
                  }}
                  className={`relative rounded-lg overflow-hidden border-2 text-left cursor-pointer transition-transform ${
                    active ? 'border-[#8B2E22] scale-[1.02] shadow-md' : 'border-[#4A3828]/25 hover:border-[#4A3828]/55'
                  }`}
                >
                  <span className="absolute top-1 left-1 z-10 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#2C2119]/85 text-[#FAF1D8]">
                    {wp.theme}
                  </span>
                  <img
                    src={IMAGE_ASSETS[wp.id]}
                    alt={wp.label}
                    className="w-full h-20 object-cover scale-[1.08]"
                  />
                  <div className="p-1.5 bg-[#FFF9EB]">
                    <div className="font-serif font-bold text-[10px] text-[#2C2119] truncate">
                      {wp.label}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#5A4430]">
            Village Scenes
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PONDOS_WALLPAPERS.filter((w) => !w.theme).map((wp) => {
              const active = prefs.wallpaper === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => {
                    onUpdatePrefs({ wallpaper: wp.id });
                    pushToast('Wallpaper Changed', wp.label);
                  }}
                  className={`rounded-lg overflow-hidden border-2 text-left cursor-pointer transition-transform ${
                    active ? 'border-[#3F6B43] scale-[1.02]' : 'border-[#4A3828]/25 hover:border-[#4A3828]/55'
                  }`}
                >
                  <img
                    src={IMAGE_ASSETS[wp.id]}
                    alt={wp.label}
                    className="w-full h-14 object-cover"
                  />
                  <div className="p-1.5 bg-[#FFF9EB]">
                    <div className="font-serif font-bold text-[10px] text-[#2C2119] truncate">
                      {wp.label}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Time, Season & Weather */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/20 space-y-2">
          <div className="text-[10px] font-mono uppercase text-[#6A533E] flex items-center gap-1">
            <Sun className="w-3.5 h-3.5" /> Time of Day ({timePhase})
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {timePresets.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() => setTimeOfDay(t.value)}
                className={`py-1.5 rounded border text-xs cursor-pointer ${
                  timePhase === t.label
                    ? 'bg-[#ECD498] border-[#2C2119] font-bold'
                    : 'bg-[#FAF1D8] border-[#4A3828]/20'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/20 space-y-2">
          <div className="text-[10px] font-mono uppercase text-[#6A533E] flex items-center gap-1">
            <CloudRain className="w-3.5 h-3.5" /> Season & Weather
          </div>
          <div className="flex flex-wrap gap-1">
            {seasons.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeason(s)}
                className={`px-2 py-1 rounded border text-[11px] capitalize cursor-pointer ${
                  season === s
                    ? 'bg-[#CFE0BE] border-[#3F6B43] font-bold'
                    : 'bg-[#FAF1D8] border-[#4A3828]/20'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {WEATHER_OPTIONS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWeather(w.id)}
                className={`px-2 py-1 rounded border text-[10px] cursor-pointer ${
                  weather === w.id
                    ? 'bg-[#D4E9E6] border-[#2D6B6A] font-bold'
                    : 'bg-[#FAF1D8] border-[#4A3828]/20'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reset options */}
      <div className="pt-2 border-t border-[#4A3828]/15 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-[#6A533E]">
            Saves automatically to your browser.
          </span>
          {onResetIcons && (
            <button
              type="button"
              onClick={() => {
                onResetIcons();
                pushToast('Icons Reset', 'Desktop apps arranged neatly back along the left side.');
              }}
              className="pondfolk-btn-parchment px-2.5 py-1 text-[11px] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset Icons
            </button>
          )}
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="pondfolk-btn-terracotta px-3 py-1 text-[11px] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset Save
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem('pondos_prefs_v1');
                window.localStorage.removeItem(KEEPSAKES_META_KEY);
                resetSaveFile();
                setConfirmReset(false);
              }}
              className="px-2.5 py-1 rounded bg-[#9E2B20] text-[#FFF9EB] text-[11px] font-semibold cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="pondfolk-btn-parchment px-2.5 py-1 text-[11px]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
