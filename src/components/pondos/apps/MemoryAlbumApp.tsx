import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Gift,
  Heart,
  Pin,
  Sparkles,
  X,
  BookMarked,
  Pencil,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { COLLECTIBLES_CATALOG, CollectibleKind, HIDDEN_SECRETS } from '../../../data/villageSystems';
import { CORE_FRIENDS } from '../../../data/storylineArc';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../../../data/imageAssets';
import { PAPER_BOATS } from '../../../data/storyData';
import { OpenAppFn } from '../types';

interface MemoryAlbumAppProps {
  onOpenApp: OpenAppFn;
}

interface ScrapbookCard {
  id: string;
  chapter: string;
  title: string;
  src: string;
  defaultNote: string;
  sticker: string;
  tapeColor: string;
}

const SCRAPBOOK_PAGES: ScrapbookCard[] = [
  {
    id: 'ch1_morning',
    chapter: 'Chapter 1 · Arrival',
    title: 'Morning Over PondFolk',
    src: IMAGE_ASSETS.bgVillageDay,
    defaultNote: 'Teal gables, willow ripples, and the very first smell of rain on cedar.',
    sticker: 'First Day',
    tapeColor: '#E5CFA0',
  },
  {
    id: 'ch2_boats',
    chapter: 'Chapter 2 · Trail Notes',
    title: 'First Paper Boat',
    src: IMAGE_ASSETS.pondfolkPaperBoatPond,
    defaultNote: 'Folded neatly in cream linen paper beside the bridge.',
    sticker: 'Mystery Clue',
    tapeColor: '#BDD6CC',
  },
  {
    id: 'ch3_commons',
    chapter: 'Chapter 3 · Friends',
    title: 'Wildflower Cricket Pitch',
    src: IMAGE_ASSETS.sceneCommonsCricket,
    defaultNote: 'Buttercup boundaries on a crisp afternoon with Ishnoodle cheering.',
    sticker: 'Six Runs!',
    tapeColor: '#D6E4BD',
  },
  {
    id: 'ch4_archive',
    chapter: 'Chapter 4 · Archives',
    title: 'Hollow Tree Reading Room',
    src: IMAGE_ASSETS.sceneHollowTree,
    defaultNote: 'Warm shelves holding PondFolk’s oldest forgotten stories.',
    sticker: 'Quiet Find',
    tapeColor: '#DEC8B0',
  },
  {
    id: 'ch5_grove',
    chapter: 'Chapter 5 · Secret Path',
    title: 'Hidden Grove Blossoms',
    src: IMAGE_ASSETS.sceneHiddenGrove,
    defaultNote: 'Softly glowing moss beside the old hollow oak at dusk.',
    sticker: 'Secret Spot',
    tapeColor: '#D7CFE4',
  },
  {
    id: 'ch6_lookout',
    chapter: 'Chapter 6 · Dusk View',
    title: 'Sunset at Great Lookout',
    src: IMAGE_ASSETS.pondfolkSunsetLookout,
    defaultNote: 'A quiet pause above the lantern roofs before the big surprise.',
    sticker: 'Golden Hour',
    tapeColor: '#F3D2BE',
  },
  {
    id: 'ch7_glade',
    chapter: 'Chapter 7 · The Surprise',
    title: 'The Lantern Clearing',
    src: IMAGE_ASSETS.pondfolkBirthdayGlade,
    defaultNote: 'Lanterns strung through the ferns for a birthday nobody will forget.',
    sticker: 'Celebrate!',
    tapeColor: '#F2DE9B',
  },
];

const BIRTHDAY_SIGNATURES: Record<string, string> = {
  npc_yoda: '“May your trails stay mossy and your kettle stay warm! — Yoda”',
  npc_shibibble: '“Here is to a hundred more chapters in our favorite village. — Shibibble”',
  npc_ishnoodle: '“You’re officially first pick on my clover cricket XI! — Ishnoodle”',
  npc_atharbo: '“I promise I only dropped the bunting twice this year! — Atharbo”',
  npc_jasbean: '“Twelve brass star-lanterns calibrated just for your night. — Jasbean”',
  npc_shububble: '“Riyan, you literally feel like sunshine I’ve known forever! Save me the first dance by the lanterns! — Ashitella”',
};

const ALBUM_STORE_KEY = 'pondos_album_v1';

export const MemoryAlbumApp: React.FC<MemoryAlbumAppProps> = ({ onOpenApp }) => {
  const {
    collectedExtras,
    collectedDewdrops,
    discoveredSecrets,
    discoveredBoats,
    playerName,
    triggerBirthdayFinale,
    pushToast,
  } = useGameState();

  const [tab, setTab] = useState<'chapters' | 'keepsakes' | 'birthday'>('chapters');
  const [filter, setFilter] = useState<'all' | CollectibleKind>('all');
  const [lightbox, setLightbox] = useState<{ title: string; src: string; note: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState('');

  const [captions, setCaptions] = useState<Record<string, string>>(() => {
    try {
      const raw = window.localStorage.getItem(ALBUM_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed.captions && typeof parsed.captions === 'object' ? parsed.captions : {};
      }
    } catch {
      // Ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(ALBUM_STORE_KEY, JSON.stringify({ captions }));
    } catch {
      // Ignore
    }
  }, [captions]);

  const startEdit = (card: ScrapbookCard) => {
    setEditingId(card.id);
    setDraftCaption(captions[card.id] || card.defaultNote);
  };

  const saveEdit = (id: string) => {
    setCaptions((prev) => ({ ...prev, [id]: draftCaption.trim() }));
    setEditingId(null);
    pushToast('Scrapbook Note Saved', 'Tucked neatly under your Polaroid photo.');
  };

  const visibleCollectibles =
    filter === 'all' ? COLLECTIBLES_CATALOG : COLLECTIBLES_CATALOG.filter((c) => c.kind === filter);

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#F0E6D8] overflow-hidden">
      {/* Album Header Ribbon */}
      <div className="shrink-0 px-4 py-2.5 bg-[#53406A] text-[#FAF3E6] border-b-2 border-[#362847] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'chapters' as const, label: 'Scrapbook Chapters', icon: BookMarked },
            { id: 'keepsakes' as const, label: 'Stamps & Keepsakes', icon: Sparkles },
            { id: 'birthday' as const, label: 'Birthday Page', icon: Gift },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                tab === id
                  ? 'bg-[#ECD498] text-[#2C2119]'
                  : 'bg-[#685284] text-[#F2EAF7] hover:bg-[#775E96]'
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
          <Pin className="w-3 h-3" /> Bulletin Board
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        {/* Scrapbook Cover Stats Strip */}
        <div className="p-3.5 rounded-xl bg-[#FAF3E6] border-2 border-[#685284]/35 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#685284]">
              {playerName}’s PondFolk Scrapbook
            </p>
            <h2 className="font-serif text-xl font-bold text-[#2C2119]">
              Memory Album & Keepsakes
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 text-center font-mono">
            <div className="px-2.5 py-1 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20">
              <div className="text-xs font-bold text-[#685284] tabular-nums">
                {collectedExtras.length}/{COLLECTIBLES_CATALOG.length}
              </div>
              <div className="text-[8px] uppercase text-[#6A533E]">Items</div>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20">
              <div className="text-xs font-bold text-[#3F6B43] tabular-nums">
                {discoveredSecrets.length}/{HIDDEN_SECRETS.length}
              </div>
              <div className="text-[8px] uppercase text-[#6A533E]">Secrets</div>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20">
              <div className="text-xs font-bold text-[#B07228] tabular-nums">
                {discoveredBoats.length}/{PAPER_BOATS.length}
              </div>
              <div className="text-[8px] uppercase text-[#6A533E]">Boats</div>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20">
              <div className="text-xs font-bold text-[#9A6824] tabular-nums">
                {collectedDewdrops.length}
              </div>
              <div className="text-[8px] uppercase text-[#6A533E]">Dewdrops</div>
            </div>
          </div>
        </div>

        {tab === 'chapters' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {SCRAPBOOK_PAGES.map((card, i) => {
              const note = captions[card.id] || card.defaultNote;
              return (
                <div
                  key={card.id}
                  className={`relative p-3 pb-4 rounded bg-[#FFFDF8] border border-[#4A3828]/30 shadow-md flex flex-col gap-2 transition-transform hover:scale-[1.01] ${
                    i % 2 === 0 ? '-rotate-[0.8deg]' : 'rotate-[0.8deg]'
                  }`}
                >
                  {/* Washi Tape Accent */}
                  <span
                    style={{ backgroundColor: card.tapeColor }}
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 opacity-90 border border-[#4A3828]/15 rotate-[1deg] rounded-xs"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[9px] font-mono uppercase text-[#685284] font-bold">
                      {card.chapter}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#FAF1D8] border border-[#B07228]/35 text-[#7A4E16]">
                      {card.sticker}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightbox({ title: card.title, src: card.src, note })}
                    className="h-32 overflow-hidden bg-[#2C2119] rounded-xs cursor-pointer group"
                  >
                    <img
                      src={card.src}
                      alt={card.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                  <div className="font-serif font-bold text-sm text-[#2C2119]">{card.title}</div>
                  {editingId === card.id ? (
                    <div className="space-y-1.5">
                      <textarea
                        value={draftCaption}
                        onChange={(e) => setDraftCaption(e.target.value)}
                        rows={2}
                        className="w-full p-1.5 rounded border border-[#685284]/40 bg-[#FFF9EB] text-[11px] font-serif"
                      />
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => saveEdit(card.id)}
                          className="pondfolk-btn-moss px-2.5 py-1 text-[10px]"
                        >
                          Save Note
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2 py-1 rounded bg-[#E7DDD0] text-[10px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-serif italic text-[11px] text-[#5A4430] leading-snug flex-1">
                        “{note}”
                      </p>
                      <button
                        type="button"
                        onClick={() => startEdit(card)}
                        title="Edit caption"
                        className="p-1 rounded hover:bg-[#EFE4CC] text-[#6A533E] cursor-pointer shrink-0"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === 'keepsakes' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: 'Everything' },
                { id: 'stamp' as const, label: 'Stamps' },
                { id: 'souvenir' as const, label: 'Souvenirs' },
                { id: 'photo' as const, label: 'Prints' },
                { id: 'letter' as const, label: 'Letters' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                    filter === f.id
                      ? 'bg-[#685284] border-[#43335A] text-[#FFF9EB]'
                      : 'bg-[#FFF9EB] border-[#4A3828]/25 text-[#3B2B1E]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {visibleCollectibles.map((item) => {
                const owned = collectedExtras.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border flex gap-3 items-start ${
                      owned
                        ? 'bg-[#FFF9EB] border-[#4A3828]/35 shadow-sm'
                        : 'bg-[#E7DDD0]/75 border-dashed border-[#4A3828]/25'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-lg border border-[#2C2119]/30 flex items-center justify-center text-lg shrink-0"
                      style={{
                        backgroundColor: owned ? `${item.color}28` : '#D8CEBF',
                        color: owned ? item.color : '#8C7E6C',
                      }}
                    >
                      {owned ? item.icon : '?'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif font-bold text-xs text-[#2C2119] truncate">
                          {item.title}
                        </span>
                        {owned && <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6B43] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-[#5A4430] leading-snug mt-0.5">
                        {owned ? item.note : item.howToFind}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'birthday' && (
          <div className="max-w-3xl mx-auto rounded-2xl overflow-hidden border-2 border-[#B07228] bg-[#FFFBF0] shadow-lg">
            <div className="relative h-52 bg-[#2C2119]">
              <img
                src={IMAGE_ASSETS.pondfolkBirthdayGlade}
                alt="PondFolk Birthday Clearing"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#24180F]/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-[#FFF9EB]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#F4D896] inline-flex items-center gap-1">
                    <Heart className="w-3 h-3 fill-[#F4D896]" /> Final Keepsake Page
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
                    Happy Birthday, {playerName}!
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={triggerBirthdayFinale}
                  className="pondfolk-btn-honey px-4 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Gift className="w-4 h-4" /> Replay Lantern Reveal
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <p className="font-serif italic text-sm text-[#4A3828] text-center">
                Signed beneath the mended willow arch by every friend in PondFolk:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CORE_FRIENDS.map((f) => {
                  const portrait = getNpcPortraitAsset(f.id);
                  return (
                    <div
                      key={f.id}
                      className="p-3 rounded-xl border border-[#4A3828]/20 bg-[#FAF2DC] flex items-start gap-3"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#4A3828]/35 shrink-0">
                        <img
                          src={portrait.src}
                          alt={f.name}
                          style={portrait.imgStyle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-serif font-bold text-xs text-[#2C2119]">{f.name}</div>
                        <p className="font-serif italic text-[11px] text-[#4A3828] leading-snug mt-0.5">
                          {BIRTHDAY_SIGNATURES[f.id]}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[10000] bg-[#1E160F]/80 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-xl w-full bg-[#FFFBF2] p-4 rounded-xl border-2 border-[#2C2119] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close photo"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF1D8] border border-[#2C2119]/40 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="w-full h-72 object-cover rounded-lg border border-[#4A3828]/35"
            />
            <h4 className="font-serif font-bold text-lg text-[#2C2119] mt-3 inline-flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#685284]" /> {lightbox.title}
            </h4>
            <p className="font-serif italic text-xs text-[#5A4430] mt-0.5">“{lightbox.note}”</p>
          </div>
        </div>
      )}
    </div>
  );
};
