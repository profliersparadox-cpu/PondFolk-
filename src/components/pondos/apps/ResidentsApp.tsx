import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Heart,
  Clock,
  Sparkles,
  BookOpen,
  MessageCircle,
  Users,
  Briefcase,
  Camera,
  X,
  CheckCircle2,
  Lock,
  Feather,
  ArrowUpRight,
  Gift,
  Send,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../../../data/imageAssets';
import { NPC_PROFILES, NpcId } from '../../../data/storyData';
import { CoreFriendId, SHUBUBBLE_MEMORIES } from '../../../data/storylineArc';
import { EXTRA_NPC_CHOICES, getNpcCurrentSlot } from '../../../data/villageSystems';
import { usePondMailAch } from '../PondMailAchContext';
import {
  RESIDENT_DOSSIERS,
  ResidentBelonging,
  ResidentDossier,
  SUPPORTING_RESIDENT_IDS,
} from './residentsData';

const RESIDENTS_STORAGE_KEY = 'pondos_residents_v1';

interface SavedResidentsState {
  inspectedBelongings: string[];
  playerNotes: Record<string, string[]>;
}

interface ResidentsAppProps {
  onComposeTo?: (npcId: NpcId) => void;
}

export const ResidentsApp: React.FC<ResidentsAppProps> = ({ onComposeTo }) => {
  const { recordDossierViewed } = usePondMailAch();
  const {
    relationships,
    adjustFriendship,
    unlockCollectible,
    timePhase,
    storyBeat,
    shububbleMemories,
    unlockShububbleMemory,
    activeParcel,
    deliverParcel,
    cricketBestScore,
    pushToast,
  } = useGameState();

  const [saved, setSaved] = useState<SavedResidentsState>(() => {
    try {
      const raw = window.localStorage.getItem(RESIDENTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          inspectedBelongings: Array.isArray(parsed.inspectedBelongings) ? parsed.inspectedBelongings : [],
          playerNotes: parsed.playerNotes && typeof parsed.playerNotes === 'object' ? parsed.playerNotes : {},
        };
      }
    } catch {
      // Ignore storage errors
    }
    return { inspectedBelongings: [], playerNotes: {} };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(RESIDENTS_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore storage errors
    }
  }, [saved]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'core' | 'updated' | 'neighbors'>('core');
  const [openDossierId, setOpenDossierId] = useState<CoreFriendId | null>(null);
  const [dossierTab, setDossierTab] = useState<'scrapbook' | 'belongings' | 'messages' | 'relations' | 'collection'>('scrapbook');
  const [selectedBelonging, setSelectedBelonging] = useState<ResidentBelonging | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [chatReply, setChatReply] = useState<Record<string, string>>({});

  const filteredDossiers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESIDENT_DOSSIERS.filter((d) => {
      if (filterMode === 'neighbors') return false;
      if (filterMode === 'updated') {
        const hasNew = d.updates.some((u) => u.minBeat > 1 && storyBeat >= u.minBeat);
        if (!hasNew && d.id !== 'npc_shububble') return false;
      }
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.bio.toLowerCase().includes(q) ||
        d.favoriteTea.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, filterMode, storyBeat]);

  const filteredNeighbors = useMemo(() => {
    if (filterMode === 'core' || filterMode === 'updated') return [];
    const q = searchQuery.trim().toLowerCase();
    return SUPPORTING_RESIDENT_IDS.filter((id) => {
      if (!q) return true;
      const prof = NPC_PROFILES[id];
      return prof.name.toLowerCase().includes(q) || prof.role.toLowerCase().includes(q);
    });
  }, [searchQuery, filterMode]);

  const activeDossier: ResidentDossier | null = useMemo(
    () => RESIDENT_DOSSIERS.find((d) => d.id === openDossierId) || null,
    [openDossierId]
  );

  const openProfile = (id: CoreFriendId) => {
    setOpenDossierId(id);
    setDossierTab('scrapbook');
    setSelectedBelonging(null);
    setNoteDraft('');
    recordDossierViewed(id);
  };

  const getCompletenessPct = (d: ResidentDossier): number => {
    if (d.id === 'npc_shububble') {
      const memPart = (shububbleMemories.length / SHUBUBBLE_MEMORIES.length) * 65;
      const beatPart = Math.min(1, storyBeat / 45) * 35;
      return Math.min(100, Math.round(memPart + beatPart));
    }
    const unlockedUpdates = d.updates.filter((u) => storyBeat >= u.minBeat).length;
    const foundB = d.belongings.filter((b) => saved.inspectedBelongings.includes(b.id)).length;
    return Math.min(100, Math.round(35 + (unlockedUpdates / d.updates.length) * 40 + (foundB / d.belongings.length) * 25));
  };

  const handleInspectBelonging = (item: ResidentBelonging) => {
    setSelectedBelonging(item);
    if (!saved.inspectedBelongings.includes(item.id)) {
      setSaved((prev) => ({
        ...prev,
        inspectedBelongings: [...prev.inspectedBelongings, item.id],
      }));
      if (item.unlockCollectibleId) {
        unlockCollectible(item.unlockCollectibleId);
      } else {
        pushToast(`Examined: ${item.name}`, item.clueNote || 'Added to your resident file notes.');
      }
    }
  };

  const handleSendNote = (e: React.FormEvent, resident: ResidentDossier) => {
    e.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    setSaved((prev) => ({
      ...prev,
      playerNotes: {
        ...prev.playerNotes,
        [resident.id]: [...(prev.playerNotes[resident.id] || []), trimmed],
      },
    }));
    adjustFriendship(resident.id, 1, `Left a warm note: “${trimmed}”`);
    setNoteDraft('');
    pushToast(`Note Tucked Into ${resident.name}’s File`, 'Friendship warmed (+1 Heart).');
  };

  const shububbleRestored = true;

  return (
    <div className="relative h-full min-h-0 flex flex-col bg-[#F4ECE0] overflow-hidden">
      {/* Directory Header Bar */}
      <div className="shrink-0 px-4 py-3 bg-[#EFE2CA] border-b border-[#4A3828]/25 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#8C4E32] text-[#FFF9EB] flex items-center justify-center border border-[#2C2119]/40 shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-base text-[#2C2119] leading-tight">
              PondFolk Village Directory
            </h2>
            <p className="text-[11px] text-[#6A533E] truncate">
              Six core files · Click any card to open their personal scrapbook dossier
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7A634C] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search residents…"
              className="w-40 sm:w-48 pl-8 pr-2.5 py-1.5 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/30 text-xs text-[#2C2119] placeholder:text-[#8A765F]"
            />
          </div>
        </div>
      </div>

      {/* Filter Chips Strip */}
      <div className="shrink-0 px-4 py-2 bg-[#F8F1E3] border-b border-[#4A3828]/15 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'core' as const, label: 'Core Six (6)' },
            { id: 'updated' as const, label: 'Story Updates' },
            { id: 'all' as const, label: 'Everyone (11)' },
            { id: 'neighbors' as const, label: 'Village Neighbors' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                filterMode === f.id
                  ? 'bg-[#8C4E32] border-[#592E1B] text-[#FFF9EB]'
                  : 'bg-[#FFF9EB] border-[#4A3828]/25 text-[#4A3828] hover:bg-[#F1E5C8]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-[10px] font-mono text-[#6A533E] uppercase">
          Live Status: {timePhase}
        </span>
      </div>

      {/* Scrollable Directory Cards */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        {filteredDossiers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDossiers.map((d, idx) => {
              const portrait = getNpcPortraitAsset(d.id);
              const rel = relationships[d.id] || { hearts: 1, memory: '' };
              const slot = getNpcCurrentSlot(d.id, timePhase, 'village');
              const pct = getCompletenessPct(d);
              const isShububbleIncomplete = d.id === 'npc_shububble' && !shububbleRestored;
              const hasBirthdayUpdate = storyBeat >= 45;
              const hasParcelHere = activeParcel && activeParcel.recipientId === d.id;

              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => openProfile(d.id)}
                  style={{
                    backgroundColor: d.palette.paper,
                    borderColor: isShububbleIncomplete ? 'rgba(104,89,138,0.45)' : `${d.palette.border}70`,
                  }}
                  className={`group relative text-left rounded-xl border-2 p-4 shadow-[0_6px_16px_rgba(36,24,14,0.1)] hover:shadow-[0_12px_24px_rgba(36,24,14,0.18)] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col gap-3 ${
                    isShububbleIncomplete ? 'border-dashed' : ''
                  }`}
                >
                  {/* Decorative Washi Tape Strip */}
                  <span
                    style={{ backgroundColor: d.palette.tape }}
                    className={`pointer-events-none absolute -top-2 w-14 h-3.5 border border-[#2C2119]/15 ${
                      idx % 2 === 0 ? 'left-6 -rotate-3' : 'right-6 rotate-2'
                    }`}
                  />

                  {/* Top Portrait + Title */}
                  <div className="flex items-start gap-3">
                    <div
                      className="w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 bg-[#FFF9EB] shadow-sm relative"
                      style={{ borderColor: d.palette.border }}
                    >
                      <img
                        src={portrait.src}
                        alt={d.name}
                        style={portrait.imgStyle}
                        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                          isShububbleIncomplete ? 'sepia-[0.28] contrast-[0.94]' : ''
                        }`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <h3
                            className="font-serif font-bold text-lg leading-tight"
                            style={{ color: d.palette.ink }}
                          >
                            {d.name}
                          </h3>
                          <p
                            className="text-[11px] font-semibold"
                            style={{ color: d.palette.primary }}
                          >
                            {d.title}
                          </p>
                        </div>
                        {hasBirthdayUpdate && (
                          <Gift className="w-4 h-4 text-[#B07228] shrink-0" />
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 mt-1.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Heart
                            key={i}
                            className={`w-3 h-3 ${
                              i < rel.hearts
                                ? 'fill-[#C25E44] text-[#C25E44]'
                                : 'text-[#CBBBA3]'
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-[10px] font-mono text-[#6A533E]">
                          {rel.hearts}/5
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tagline / Incomplete indicator */}
                  <p className="font-serif text-xs text-[#3B2B1E] leading-snug line-clamp-2 flex-1">
                    {isShububbleIncomplete ? d.redactedBio : d.tagline}
                  </p>

                  {/* Live Activity Badge */}
                  <div
                    className="px-2.5 py-1.5 rounded-lg text-[10px] flex items-center gap-1.5 border border-[#4A3828]/15"
                    style={{ backgroundColor: `${d.palette.soft}CC` }}
                  >
                    <Clock className="w-3 h-3 shrink-0" style={{ color: d.palette.primary }} />
                    <span className="truncate font-medium text-[#2C2119]">
                      {slot.activity}
                    </span>
                  </div>

                  {/* Parcel indicator or Archive Completeness */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#6A533E]">
                      <span>
                        {isShububbleIncomplete ? 'Incomplete Archive' : 'File Complete'}
                      </span>
                      <span className="tabular-nums font-bold">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E5D8C0] overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: d.palette.primary }}
                      />
                    </div>
                  </div>

                  {hasParcelHere && (
                    <div className="text-[10px] font-mono font-bold text-[#9A5B14] bg-[#FDF2D2] border border-[#B07228]/50 rounded px-2 py-1 text-center">
                      Snail-Mail Parcel Waiting!
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Supporting Neighbors Section */}
        {filteredNeighbors.length > 0 && (
          <section className="space-y-2.5 pt-2 border-t border-[#4A3828]/20">
            <h3 className="font-serif font-bold text-sm text-[#4A3828]">
              More PondFolk Neighbors
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredNeighbors.map((id) => {
                const prof = NPC_PROFILES[id];
                const p = getNpcPortraitAsset(id);
                const slot = getNpcCurrentSlot(id, timePhase, 'village');
                const rel = relationships[id] || { hearts: 1, memory: '' };
                const parcelHere = activeParcel && activeParcel.recipientId === id;
                return (
                  <div
                    key={id}
                    className="p-3 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/25 flex items-center gap-3"
                  >
                    <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#4A3828]/35 shrink-0">
                      <img
                        src={p.src}
                        alt={prof.name}
                        style={p.imgStyle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-serif font-bold text-xs text-[#2C2119]">
                        {prof.name}
                      </div>
                      <div className="text-[10px] text-[#6A533E] truncate">{prof.role}</div>
                      <div className="text-[9px] text-[#3F6B43] truncate mt-0.5">
                        {slot.activity} · {rel.hearts}♥
                      </div>
                    </div>
                    {parcelHere ? (
                      <button
                        type="button"
                        onClick={() => deliverParcel(id)}
                        className="pondfolk-btn-honey px-2.5 py-1 text-[10px] shrink-0"
                      >
                        Deliver
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          adjustFriendship(id, 1, `Greeted ${prof.name} in the directory`);
                          pushToast(`Said hello to ${prof.name}`, prof.signatureContribution);
                        }}
                        className="pondfolk-btn-parchment px-2 py-1 text-[10px] shrink-0"
                      >
                        Wave
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {filteredDossiers.length === 0 && filteredNeighbors.length === 0 && (
          <div className="p-8 text-center text-sm font-serif italic text-[#7A634C]">
            No PondFolk resident matched “{searchQuery}”. Try searching for Explorer, Cricket, or Ashitella.
          </div>
        )}
      </div>

      {/* Individual Resident Personal File Window (In-App Modal Window) */}
      {activeDossier && (
        <div
          className="absolute inset-0 z-40 bg-[#2C2119]/42 backdrop-blur-[1px] flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => setOpenDossierId(null)}
        >
          <div
            role="dialog"
            aria-label={`${activeDossier.name}'s personal file`}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: activeDossier.palette.paper,
              borderColor: activeDossier.palette.border,
            }}
            className="w-full max-w-3xl h-full max-h-[540px] rounded-xl border-2 shadow-[0_24px_60px_rgba(24,14,8,0.48)] flex flex-col overflow-hidden"
          >
            {/* File Window Chrome */}
            <div
              style={{
                background: `linear-gradient(180deg, #FBF6EA 0%, ${activeDossier.palette.soft} 100%)`,
              }}
              className="shrink-0 px-4 py-2.5 border-b border-[#4A3828]/25 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#FFF9EB] border"
                  style={{
                    color: activeDossier.palette.primary,
                    borderColor: `${activeDossier.palette.border}55`,
                  }}
                >
                  Personal File
                </span>
                <span
                  className="font-serif font-bold text-base truncate"
                  style={{ color: activeDossier.palette.ink }}
                >
                  {activeDossier.name} — {activeDossier.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpenDossierId(null)}
                aria-label="Close resident profile"
                className="w-7 h-6 rounded border border-[#8A3B2F]/35 bg-[#F2CEC4] hover:bg-[#E2A898] flex items-center justify-center text-[#5A2018] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Profile Header Hero */}
            <div className="shrink-0 px-4 py-3 border-b border-[#4A3828]/15 flex flex-wrap items-center gap-3.5 bg-[#FFF9EB]/65">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 bg-[#FFF9EB] shadow-sm"
                style={{ borderColor: activeDossier.palette.border }}
              >
                <img
                  src={getNpcPortraitAsset(activeDossier.id).src}
                  alt={activeDossier.name}
                  style={getNpcPortraitAsset(activeDossier.id).imgStyle}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-[200px] space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="font-serif font-bold text-xl leading-none"
                    style={{ color: activeDossier.palette.ink }}
                  >
                    {activeDossier.name}
                  </span>
                  <span
                    className="text-[11px] font-medium"
                    style={{ color: activeDossier.palette.primary }}
                  >
                    · {activeDossier.epithet}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#5A4430]">
                  <span>{activeDossier.homeLabel}</span>
                  <span>Tea: {activeDossier.favoriteTea}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold"
                    style={{
                      backgroundColor: activeDossier.palette.soft,
                      color: activeDossier.palette.ink,
                    }}
                  >
                    <Clock className="w-3 h-3" />
                    {getNpcCurrentSlot(activeDossier.id, timePhase, 'village').activity}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#6A533E]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Heart
                        key={i}
                        className={`w-3 h-3 ${
                          i < (relationships[activeDossier.id]?.hearts || 1)
                            ? 'fill-[#C25E44] text-[#C25E44]'
                            : 'text-[#CBBBA3]'
                        }`}
                      />
                    ))}
                  </span>
                  {onComposeTo && (
                    <button
                      type="button"
                      onClick={() => onComposeTo(activeDossier.id)}
                      className="px-2.5 py-0.5 rounded-md bg-[#E4ECEA] border border-[#2D6B6A]/35 hover:bg-[#CDE0DC] text-[#1D4A48] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-2.5 h-2.5" /> Write Letter
                    </button>
                  )}
                  {activeParcel && activeParcel.recipientId === activeDossier.id && (
                    <button
                      type="button"
                      onClick={() => deliverParcel(activeDossier.id)}
                      className="pondfolk-btn-honey px-2.5 py-0.5 text-[10px]"
                    >
                      Hand Over Parcel!
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* File Folder Tabs */}
            <div className="shrink-0 px-3 pt-2 border-b border-[#4A3828]/20 flex items-center gap-1 overflow-x-auto bg-[#EFE6D2]/60">
              {[
                { id: 'scrapbook' as const, label: 'Scrapbook', icon: BookOpen },
                { id: 'belongings' as const, label: 'Belongings', icon: Briefcase },
                { id: 'messages' as const, label: 'Messages', icon: MessageCircle },
                { id: 'relations' as const, label: 'Relationships', icon: Users },
                { id: 'collection' as const, label: 'Collection', icon: Camera },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDossierTab(id)}
                  className={`shrink-0 px-3 py-1.5 rounded-t-lg border border-b-0 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    dossierTab === id
                      ? 'bg-[#FFF9EB] border-[#4A3828]/30 text-[#2C2119]'
                      : 'bg-transparent border-transparent text-[#6A533E] hover:bg-[#FAF1D8]/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {dossierTab === 'scrapbook' && (
                <>
                  {/* Bio / Redacted Bio for Shububble */}
                  <div className="p-3.5 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/25 space-y-2">
                    <p className="font-serif text-xs sm:text-sm text-[#2C2119] leading-relaxed">
                      {activeDossier.id === 'npc_shububble' && !shububbleRestored
                        ? activeDossier.redactedBio
                        : activeDossier.bio}
                    </p>
                    <p
                      className="font-serif italic text-xs border-t border-[#4A3828]/15 pt-2"
                      style={{ color: activeDossier.palette.primary }}
                    >
                      {activeDossier.handwrittenQuote}
                    </p>
                  </div>

                  {/* Signature Feature Card (Unique per resident!) */}
                  <div
                    className="p-3.5 rounded-xl border space-y-2"
                    style={{
                      backgroundColor: `${activeDossier.palette.soft}99`,
                      borderColor: `${activeDossier.palette.border}45`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <h4
                        className="font-serif font-bold text-sm"
                        style={{ color: activeDossier.palette.ink }}
                      >
                        {activeDossier.featureTitle}
                      </h4>
                      {activeDossier.id === 'npc_ishnoodle' && (
                        <span className="text-[10px] font-mono bg-[#FFF9EB] border border-[#B07228]/40 rounded px-2 py-0.5">
                          Your Best: {cricketBestScore} runs
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeDossier.featureItems.map((item) => (
                        <div
                          key={item.label}
                          className="p-2.5 rounded-lg bg-[#FFF9EB]/92 border border-[#4A3828]/15"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif font-bold text-xs text-[#2C2119]">
                              {item.label}
                            </span>
                            <span
                              className="text-[10px] font-mono font-bold"
                              style={{ color: activeDossier.palette.primary }}
                            >
                              {item.value}
                            </span>
                          </div>
                          {item.note && (
                            <p className="text-[10px] text-[#5A4430] mt-0.5 leading-snug">
                              {item.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dedicated Ashitella & Lantern Circle Moments Panel */}
                  {activeDossier.id === 'npc_shububble' && (
                    <div className="p-3.5 rounded-xl bg-[#FDF1F5] border border-[#B85D78]/40 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-serif font-bold text-sm text-[#4D2434]">
                          Ashitella’s Porch Moments & Lantern Lore ({shububbleMemories.length}/4)
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {SHUBUBBLE_MEMORIES.map((mem) => {
                          const unlocked = shububbleMemories.includes(mem.id);
                          return (
                            <div
                              key={mem.id}
                              className="p-2.5 rounded-lg bg-[#FFF9EB] border border-[#B85D78]/30 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-serif font-bold text-xs text-[#4D2434]">
                                  {mem.title}
                                </span>
                                {unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6B43]" />}
                              </div>
                              {unlocked ? (
                                <p className="text-[11px] text-[#3B2B1E] leading-snug">{mem.reveal}</p>
                              ) : (
                                <>
                                  <p className="text-[10px] italic text-[#8A445C]">{mem.whisper}</p>
                                  <button
                                    type="button"
                                    onClick={() => unlockShububbleMemory(mem.id)}
                                    className="pondfolk-btn-teal w-full py-1 text-[10px]"
                                  >
                                    Uncover Moment
                                  </button>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Evolving Story Updates Timeline */}
                  <div className="space-y-1.5">
                    <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#6A533E]">
                      Evolving Profile Updates
                    </h4>
                    <div className="space-y-1.5">
                      {activeDossier.updates.map((u) => {
                        const unlocked = storyBeat >= u.minBeat;
                        return (
                          <div
                            key={u.id}
                            className={`p-2.5 rounded-lg border flex items-start justify-between gap-2 text-xs ${
                              u.isBirthday && unlocked
                                ? 'bg-[#FDF2D2] border-[#B07228]'
                                : unlocked
                                ? 'bg-[#FFF9EB] border-[#4A3828]/25'
                                : 'bg-[#EAE0CF]/70 border-dashed border-[#4A3828]/20 text-[#7A654E]'
                            }`}
                          >
                            <div>
                              <span className="font-mono text-[10px] font-bold uppercase mr-2 text-[#6A533E]">
                                {u.phaseLabel}:
                              </span>
                              <span className="font-serif">
                                {unlocked ? u.text : 'Keep exploring PondFolk to unlock this profile update.'}
                              </span>
                            </div>
                            {unlocked ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6B43] shrink-0 mt-0.5" />
                            ) : (
                              <Lock className="w-3 h-3 shrink-0 mt-0.5" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {dossierTab === 'belongings' && (
                <div className="space-y-3">
                  <p className="text-xs text-[#5A4430]">
                    Click any personal belonging on {activeDossier.name}’s desk to uncover why it matters.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeDossier.belongings.map((item) => {
                      const found = saved.inspectedBelongings.includes(item.id);
                      const active = selectedBelonging?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleInspectBelonging(item)}
                          className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors space-y-1.5 ${
                            active
                              ? 'bg-[#FDF2D2] border-[#2C2119]'
                              : found
                              ? 'bg-[#FFF9EB] border-[#4A3828]/35'
                              : 'bg-[#FAF1D8] border-dashed border-[#4A3828]/35 hover:bg-[#FFF9EB]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif font-bold text-sm text-[#2C2119]">
                              {item.name}
                            </span>
                            <span
                              className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded"
                              style={{
                                backgroundColor: activeDossier.palette.soft,
                                color: activeDossier.palette.ink,
                              }}
                            >
                              {item.label}
                            </span>
                          </div>
                          {found || active ? (
                            <>
                              <p className="text-xs text-[#3B2B1E] leading-snug">
                                {item.significance}
                              </p>
                              {item.clueNote && (
                                <p className="text-[11px] font-serif italic text-[#8A4E2E]">
                                  {item.clueNote}
                                </p>
                              )}
                            </>
                          ) : (
                            <p className="text-[11px] italic text-[#7A634C]">
                              Tap to pick up and examine…
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {dossierTab === 'messages' && (
                <div className="space-y-3">
                  {/* Dialogue quick prompts */}
                  <div className="flex flex-wrap gap-1.5">
                    {(EXTRA_NPC_CHOICES[activeDossier.id] || []).map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          adjustFriendship(activeDossier.id, opt.friendshipDelta, opt.memoryNote);
                          if (opt.unlockCollectibleId) unlockCollectible(opt.unlockCollectibleId);
                          setChatReply((prev) => ({
                            ...prev,
                            [activeDossier.id]: opt.reply,
                          }));
                        }}
                        className="pondfolk-btn-parchment px-2.5 py-1 text-[11px] inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3 text-[#B07228]" />
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {chatReply[activeDossier.id] && (
                    <div
                      className="p-3 rounded-xl border text-xs sm:text-sm font-serif text-[#2C2119]"
                      style={{
                        backgroundColor: activeDossier.palette.soft,
                        borderColor: `${activeDossier.palette.border}50`,
                      }}
                    >
                      {chatReply[activeDossier.id]}
                    </div>
                  )}

                  {/* Handwritten notes list */}
                  <div className="space-y-2">
                    {activeDossier.messages
                      .filter((m) => storyBeat >= m.minBeat || m.minBeat <= 1)
                      .map((m) => (
                        <div
                          key={m.id}
                          className="p-3 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/25 space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono text-[#6A533E]">
                            <span>{m.dateTag}</span>
                            <span>{m.mood}</span>
                          </div>
                          <p className="font-serif text-xs sm:text-sm text-[#2C2119] leading-relaxed">
                            {m.text}
                          </p>
                        </div>
                      ))}

                    {(saved.playerNotes[activeDossier.id] || []).map((note, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-[#E4ECEA] border border-[#2D6B6A]/30 text-xs text-[#1F3F3E] flex items-center gap-2"
                      >
                        <Feather className="w-3.5 h-3.5 shrink-0" />
                        <span>You wrote: “{note}”</span>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => handleSendNote(e, activeDossier)}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder={`Leave a quick note for ${activeDossier.name}…`}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/30 text-xs text-[#2C2119]"
                    />
                    <button
                      type="submit"
                      className="pondfolk-btn-honey px-3 py-2 text-xs inline-flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Leave Note
                    </button>
                  </form>
                </div>
              )}

              {dossierTab === 'relations' && (
                <div className="space-y-3">
                  <p className="text-xs text-[#5A4430]">
                    How {activeDossier.name} knows the rest of PondFolk’s inner circle — click any friend to open their file.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeDossier.relations.map((rel) => {
                      const target = RESIDENT_DOSSIERS.find((x) => x.id === rel.targetId);
                      if (!target) return null;
                      const p = getNpcPortraitAsset(target.id);
                      return (
                        <button
                          key={rel.targetId}
                          type="button"
                          onClick={() => openProfile(target.id)}
                          className="p-3 rounded-xl bg-[#FFF9EB] border border-[#4A3828]/25 hover:border-[#4A3828]/60 text-left flex gap-3 items-start cursor-pointer transition-colors"
                        >
                          <div
                            className="w-11 h-11 rounded-lg overflow-hidden border-2 shrink-0"
                            style={{ borderColor: target.palette.border }}
                          >
                            <img
                              src={p.src}
                              alt={target.name}
                              style={p.imgStyle}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-serif font-bold text-xs text-[#2C2119]">
                                {target.name}
                              </span>
                              <ArrowUpRight className="w-3 h-3 text-[#7A634C]" />
                            </div>
                            <div
                              className="text-[10px] font-semibold"
                              style={{ color: target.palette.primary }}
                            >
                              {rel.bond}
                            </div>
                            <p className="text-[11px] font-serif italic text-[#4A3828] mt-0.5 leading-snug">
                              {rel.quote}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activeDossier.referencesFromFriends && (
                    <div className="p-3 rounded-xl bg-[#EDE6F5] border border-[#68598A]/35 space-y-2">
                      <div className="text-[10px] font-mono uppercase text-[#4B3D6B] font-bold">
                        What Other Residents Remember
                      </div>
                      {activeDossier.referencesFromFriends.map((r) => (
                        <p key={r.fromId} className="text-xs font-serif text-[#2E2644]">
                          <strong>{NPC_PROFILES[r.fromId].name}:</strong> {r.note}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {dossierTab === 'collection' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {activeDossier.collection.map((item) => {
                    const unlocked =
                      (!item.minBeat || storyBeat >= item.minBeat) &&
                      (!item.shububbleMemId || shububbleMemories.includes(item.shububbleMemId));
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl overflow-hidden border flex flex-col ${
                          unlocked
                            ? 'bg-[#FFF9EB] border-[#4A3828]/35 shadow-sm'
                            : 'bg-[#E9DFCE]/70 border-dashed border-[#4A3828]/25'
                        }`}
                      >
                        {item.photoAsset && (
                          <div className="h-24 bg-[#2C2119] overflow-hidden">
                            <img
                              src={IMAGE_ASSETS[item.photoAsset]}
                              alt={item.title}
                              className={`w-full h-full object-cover ${
                                unlocked ? '' : 'grayscale opacity-35 blur-[1px]'
                              }`}
                            />
                          </div>
                        )}
                        <div className="p-3 space-y-1 flex-1">
                          <span className="text-[9px] font-mono uppercase text-[#6A533E]">
                            {item.kind}
                          </span>
                          <div className="font-serif font-bold text-xs text-[#2C2119]">
                            {unlocked ? item.title : 'Locked Keepsake'}
                          </div>
                          <p className="text-[11px] text-[#4A3828] leading-snug">
                            {unlocked
                              ? item.detail
                              : item.shububbleMemId
                              ? 'Unlock Ashitella’s porch moment to reveal.'
                              : 'Reveals as the story unfolds.'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
