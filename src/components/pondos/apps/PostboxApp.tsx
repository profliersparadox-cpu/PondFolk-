import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Feather,
  Gift,
  Inbox,
  Mail,
  MailOpen,
  Package,
  Paperclip,
  PenLine,
  Pin,
  Reply,
  RotateCcw,
  Send,
  Star,
  ArrowUpRight,
  BookmarkCheck,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { IMAGE_ASSETS, getNpcPortraitAsset } from '../../../data/imageAssets';
import { INVENTORY_CATALOG, NpcId } from '../../../data/storyData';
import { COLLECTIBLES_CATALOG } from '../../../data/villageSystems';
import { OpenAppFn, PondOSPrefs } from '../types';
import { usePondEvidence } from '../PondEvidenceContext';
import { usePondStory } from '../PondStoryContext';
import {
  PEN_PALS,
  STATIONERY_THEMES,
  SentLetter,
  StationeryId,
  usePondMailAch,
} from '../PondMailAchContext';
import {
  MailAttachment,
  MailPresetReply,
  POSTBOX_LETTERS,
  PostboxLetterDef,
} from './postboxData';

const POSTBOX_META_KEY = 'pondos_postbox_meta_v1';

interface PostboxMetaState {
  starredIds: string[];
  archivedIds: string[];
  repliesSent: Record<string, { label: string; author: string; text: string }[]>;
}

interface PostboxAppProps {
  prefs: PondOSPrefs;
  onUpdatePrefs: (patch: Partial<PondOSPrefs>) => void;
  onOpenApp: OpenAppFn;
  composeRequest?: { toId?: NpcId; attachmentLabel?: string; nonce: number } | null;
}

type FolderType = 'inbox' | 'unread' | 'important' | 'sent' | 'archived' | 'compose' | 'parcels';

const QUICK_TOPICS: { label: string; subject: string; starter: string }[] = [
  {
    label: 'Ask for advice',
    subject: 'A cozy question over tea',
    starter: 'Hi! I’ve been settling into PondFolk and wanted to hear your best piece of cozy advice for enjoying village life.',
  },
  {
    label: 'Old pond lore',
    subject: 'About the old lantern celebration',
    starter: 'I keep finding little echoes of the old pond celebration. What do you remember most about how everyone gathered together?',
  },
  {
    label: 'Thank you note',
    subject: 'Just wanted to say thank you!',
    starter: 'Thank you for making PondFolk feel like home right from the start. I’m really glad we’re neighbors!',
  },
  {
    label: 'Compare clues',
    subject: 'Something curious is happening…',
    starter: 'Have you noticed how everyone gets quiet whenever I walk past the clearing? Tell me what you know—no frog-shaped cloud excuses!',
  },
  {
    label: 'Tea & chat',
    subject: 'Fancy meeting for tea soon?',
    starter: 'The weather looks lovely by the pond! Would you like to meet up by the willow lane for tea and a good catch-up?',
  },
];

export const PostboxApp: React.FC<PostboxAppProps> = ({
  prefs,
  onUpdatePrefs,
  onOpenApp,
  composeRequest,
}) => {
  const {
    playerName,
    storyBeat,
    inventoryItems,
    collectedExtras,
    completeBoatDiscovery,
    markMailRead,
    adjustFriendship,
    unlockCollectible,
    activeParcel,
    parcelsDelivered,
    startParcelDelivery,
    triggerBirthdayFinale,
    pushToast,
  } = useGameState();
  const { pinEvidence, hasEvidence } = usePondEvidence();
  const { actDef } = usePondStory();
  const { sentLetters, unreadSentReplies, sendLetter, markReplyRead } = usePondMailAch();

  const [meta, setMeta] = useState<PostboxMetaState>(() => {
    try {
      const raw = window.localStorage.getItem(POSTBOX_META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          starredIds: Array.isArray(parsed.starredIds) ? parsed.starredIds : [],
          archivedIds: Array.isArray(parsed.archivedIds) ? parsed.archivedIds : [],
          repliesSent:
            parsed.repliesSent && typeof parsed.repliesSent === 'object' ? parsed.repliesSent : {},
        };
      }
    } catch {
      // Ignore storage errors
    }
    return { starredIds: [], archivedIds: [], repliesSent: {} };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(POSTBOX_META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage errors
    }
  }, [meta]);

  const isPinned = (id: string) => hasEvidence(id);

  const [folder, setFolder] = useState<FolderType>('inbox');
  const [selectedId, setSelectedId] = useState<string>('mail_yoda_welcome');
  const [selectedSentId, setSelectedSentId] = useState<string | null>(null);
  const [openingLetterId, setOpeningLetterId] = useState<string | null>(null);
  const [viewerAttachment, setViewerAttachment] = useState<{
    letter: PostboxLetterDef;
    att: MailAttachment;
  } | null>(null);

  // Compose letter state
  const [composeTo, setComposeTo] = useState<NpcId>('npc_yoda');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeStationery, setComposeStationery] = useState<StationeryId>('sage');
  const [composeAttachment, setComposeAttachment] = useState<string>('');
  const [sealingSent, setSealingSent] = useState(false);

  // Handle cross-app "Write Letter" jumps
  useEffect(() => {
    if (!composeRequest) return;
    if (composeRequest.toId) {
      const pal = PEN_PALS.find((p) => p.id === composeRequest.toId);
      setComposeTo(composeRequest.toId);
      if (pal) setComposeStationery(pal.defaultStationery);
    }
    if (composeRequest.attachmentLabel) {
      setComposeAttachment(composeRequest.attachmentLabel);
    }
    setFolder('compose');
  }, [composeRequest]);

  // Real attachable objects obtained by Riyan
  const attachableOptions = useMemo(() => {
    const opts: { value: string; label: string }[] = [
      { value: 'Pressed Daisy Sprig', label: 'Pressed Daisy Sprig (Keepsake)' },
      { value: 'Folded Paper Boat Sketch', label: 'Folded Paper Boat Sketch (Note)' },
    ];
    inventoryItems.forEach((entry) => {
      if (entry.quantity > 0 && INVENTORY_CATALOG[entry.id]) {
        opts.push({
          value: INVENTORY_CATALOG[entry.id].name,
          label: `${INVENTORY_CATALOG[entry.id].name} (Item)`,
        });
      }
    });
    collectedExtras.forEach((cid) => {
      const def = COLLECTIBLES_CATALOG.find((c) => c.id === cid);
      if (def) {
        opts.push({
          value: def.title,
          label: `${def.title} (${def.kind})`,
        });
      }
    });
    // Dedup by label value
    const seen = new Set<string>();
    return opts.filter((o) => {
      if (seen.has(o.value)) return false;
      seen.add(o.value);
      return true;
    });
  }, [inventoryItems, collectedExtras]);

  const unlockedLetters = useMemo(() => {
    return POSTBOX_LETTERS.filter((l) => {
      if (l.isFinalInvite) return actDef.act >= 7 || storyBeat >= 44;
      return actDef.act >= (l.minAct ?? 1);
    });
  }, [actDef.act, storyBeat]);
  const sealedCount = POSTBOX_LETTERS.length - unlockedLetters.length;

  const folderLetters = useMemo(() => {
    return unlockedLetters.filter((l) => {
      const archived = meta.archivedIds.includes(l.id);
      const isRead = prefs.readPostboxIds.includes(l.id);
      const starred = meta.starredIds.includes(l.id);
      if (folder === 'archived') return archived;
      if (folder === 'important') return starred && !archived;
      if (folder === 'unread') return !isRead && !archived;
      return !archived; // inbox
    });
  }, [unlockedLetters, meta, prefs.readPostboxIds, folder]);

  const activeLetter = useMemo(() => {
    const hit = folderLetters.find((l) => l.id === selectedId);
    return hit || folderLetters[0] || null;
  }, [folderLetters, selectedId]);

  const activeSentLetter: SentLetter | null = useMemo(() => {
    if (!sentLetters.length) return null;
    return sentLetters.find((l) => l.id === selectedSentId) || sentLetters[0];
  }, [sentLetters, selectedSentId]);

  const unreadTotal = unlockedLetters.filter(
    (l) => !prefs.readPostboxIds.includes(l.id) && !meta.archivedIds.includes(l.id)
  ).length;
  const starredTotal = unlockedLetters.filter(
    (l) => meta.starredIds.includes(l.id) && !meta.archivedIds.includes(l.id)
  ).length;

  const openEnvelope = (letter: PostboxLetterDef) => {
    setSelectedId(letter.id);
    const wasRead = prefs.readPostboxIds.includes(letter.id);
    if (!wasRead) {
      setOpeningLetterId(letter.id);
      window.setTimeout(() => {
        setOpeningLetterId((cur) => (cur === letter.id ? null : cur));
      }, 420);
      onUpdatePrefs({ readPostboxIds: [...prefs.readPostboxIds, letter.id] });
    } else {
      setOpeningLetterId(null);
    }
    if (letter.boatId) {
      completeBoatDiscovery(letter.boatId);
      markMailRead(letter.boatId);
    }
  };

  const openSentEnvelope = (letter: SentLetter) => {
    setSelectedSentId(letter.id);
    if (!letter.replyRead) {
      markReplyRead(letter.id);
    }
  };

  const startReplyToLetter = (letter: PostboxLetterDef) => {
    const recipient = PEN_PALS.find((p) => p.id === letter.senderId)?.id || 'npc_yoda';
    const pal = PEN_PALS.find((p) => p.id === recipient)!;
    setComposeTo(recipient);
    setComposeStationery(pal.defaultStationery);
    setComposeSubject(`Re: ${letter.subject}`);
    setComposeBody('');
    setComposeAttachment('');
    setFolder('compose');
  };

  const handleSendComposed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeBody.trim()) {
      pushToast('Write a quick note first', 'Type a few warm lines before sealing your envelope.');
      return;
    }
    setSealingSent(true);
    const created = sendLetter({
      toId: composeTo,
      subject: composeSubject,
      body: composeBody,
      stationery: composeStationery,
      attachmentLabel: composeAttachment || undefined,
    });
    window.setTimeout(() => {
      setSealingSent(false);
      setComposeSubject('');
      setComposeBody('');
      setComposeAttachment('');
      setSelectedSentId(created.id);
      markReplyRead(created.id);
      setFolder('sent');
    }, 360);
  };

  const toggleStar = (id: string) => {
    setMeta((prev) => ({
      ...prev,
      starredIds: prev.starredIds.includes(id)
        ? prev.starredIds.filter((x) => x !== id)
        : [...prev.starredIds, id],
    }));
  };

  const toggleArchive = (id: string) => {
    setMeta((prev) => {
      const exists = prev.archivedIds.includes(id);
      return {
        ...prev,
        archivedIds: exists
          ? prev.archivedIds.filter((x) => x !== id)
          : [...prev.archivedIds, id],
      };
    });
    pushToast(
      meta.archivedIds.includes(id) ? 'Returned to Inbox' : 'Tucked Into Archive',
      'Your mail folders stay neat and saved.'
    );
  };

  const sendPresetReply = (letter: PostboxLetterDef, reply: MailPresetReply) => {
    if ((meta.repliesSent[letter.id] || []).some((r) => r.label === reply.label)) return;
    setMeta((prev) => ({
      ...prev,
      repliesSent: {
        ...prev.repliesSent,
        [letter.id]: [
          ...(prev.repliesSent[letter.id] || []),
          { label: reply.label, author: reply.responseAuthor, text: reply.responseText },
        ],
      },
    }));
    if (letter.senderId !== 'estate' && letter.senderId !== 'unknown') {
      adjustFriendship(letter.senderId as NpcId, reply.friendshipDelta, reply.memoryNote);
    }
    pushToast(`Reply From ${reply.responseAuthor}!`, reply.memoryNote);
  };

  const pinToBulletinBoard = (letter: PostboxLetterDef, att?: MailAttachment) => {
    const pinId = att ? att.id : `pin_${letter.id}`;
    pinEvidence({
      id: pinId,
      title: att ? att.pinLabel : letter.subject,
      caption: att ? att.caption : letter.body.slice(0, 120),
      sourceApp: 'postbox',
      sourceLabel: `Postbox · ${letter.senderName}`,
      category: 'Postbox',
      investigation: letter.isFinalInvite ? 'birthday' : 'celebration',
      imageAsset: att?.imageAsset,
    });
    if (att?.collectibleId) {
      unlockCollectible(att.collectibleId);
    }
  };

  const selectedPal = PEN_PALS.find((p) => p.id === composeTo) || PEN_PALS[0];
  const activeStationery =
    STATIONERY_THEMES.find((s) => s.id === composeStationery) || STATIONERY_THEMES[0];

  return (
    <div className="relative flex flex-col md:flex-row h-full min-h-0 bg-[#EFE5CE] overflow-hidden">
      {/* Left Vintage Post-Office Folder Rail */}
      <aside className="w-full md:w-[182px] shrink-0 bg-[#265250] text-[#F2EEE1] border-b md:border-b-0 md:border-r-2 border-[#183836] p-3 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
        <div className="hidden md:block pb-2 border-b border-[#FFF9EB]/15 mb-0.5">
          <div className="font-serif font-bold text-base text-[#FBF2DC] flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[#E9C46A]" />
            Postbox
          </div>
          <div className="text-[10px] font-mono text-[#B7D5D2]">
            Pipkin Snail-Mail
          </div>
        </div>

        {/* Compose Button */}
        <button
          type="button"
          onClick={() => setFolder('compose')}
          className={`shrink-0 md:w-full px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
            folder === 'compose'
              ? 'bg-[#F4D078] border-[#7A510F] text-[#221A12] shadow-sm'
              : 'bg-[#C96B49] border-[#7A341C] text-[#FFF9EB] hover:bg-[#B85E3D]'
          }`}
        >
          <PenLine className="w-3.5 h-3.5" />
          Write Letter
        </button>

        {[
          {
            id: 'inbox' as const,
            label: 'Inbox',
            icon: Inbox,
            count: Math.max(0, unlockedLetters.length - meta.archivedIds.length),
          },
          { id: 'unread' as const, label: 'Unread', icon: Mail, count: unreadTotal },
          { id: 'important' as const, label: 'Important', icon: Star, count: starredTotal },
          {
            id: 'sent' as const,
            label: 'Sent Mail',
            icon: Send,
            count: unreadSentReplies > 0 ? unreadSentReplies : sentLetters.length,
          },
          { id: 'archived' as const, label: 'Archived', icon: Archive, count: meta.archivedIds.length },
          { id: 'parcels' as const, label: 'Parcels', icon: Package, count: activeParcel ? 1 : 0 },
        ].map(({ id, label, icon: Icon, count }) => {
          const active = folder === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setFolder(id)}
              className={`shrink-0 md:w-full px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#ECD498] text-[#221A12]'
                  : 'bg-[#316360]/65 text-[#EAF3F1] hover:bg-[#3A7572]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" />
                {label}
              </span>
              {count > 0 && (
                <span
                  className={`text-[10px] font-mono px-1.5 rounded-full ${
                    id === 'sent' && unreadSentReplies > 0 && !active
                      ? 'bg-[#D96948] text-[#FFF9EB]'
                      : active
                      ? 'bg-[#2C2119]/15 text-[#221A12]'
                      : 'bg-[#183836] text-[#F2D591]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}

        <div className="hidden md:block mt-auto pt-3 border-t border-[#FFF9EB]/15 text-[10px] font-mono text-[#B7D5D2] space-y-0.5">
          <div>Sent: {sentLetters.length}</div>
          <div>Parcels: {parcelsDelivered}</div>
        </div>
      </aside>

      {folder === 'compose' ? (
        /* Cozy Writing Desk — Send Letters to Any PondFolk Resident */
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#E6DAC0]">
          {sealingSent ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center gap-4">
              <div
                style={{
                  backgroundColor: activeStationery.paperBg,
                  borderColor: activeStationery.border,
                }}
                className="w-72 h-44 rounded-xl border-2 shadow-xl flex flex-col items-center justify-center gap-2 scale-105 transition-transform"
              >
                <div
                  style={{ backgroundColor: activeStationery.seal }}
                  className="w-12 h-12 rounded-full border-2 border-[#FFF9EB] shadow-md flex items-center justify-center text-[#FFF9EB] font-serif font-bold text-base animate-pulse"
                >
                  R
                </div>
                <p className="font-serif italic text-xs text-[#4A3828]">
                  Sealing & handing to Pipkin for {selectedPal.name}…
                </p>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSendComposed}
              style={{
                backgroundColor: activeStationery.paperBg,
                borderColor: `${activeStationery.border}B0`,
                color: activeStationery.ink,
              }}
              className="max-w-2xl mx-auto rounded-xl border-2 shadow-[0_12px_30px_rgba(32,22,12,0.18)] p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#4A3828]/20">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-lg overflow-hidden border-2 bg-[#FFF9EB] shrink-0"
                    style={{ borderColor: selectedPal.color }}
                  >
                    <img
                      src={getNpcPortraitAsset(selectedPal.id).src}
                      alt={selectedPal.name}
                      style={getNpcPortraitAsset(selectedPal.id).imgStyle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#6A533E]">
                      From {playerName} · Village Snail-Mail
                    </div>
                    <h2 className="font-serif font-bold text-lg text-[#2C2119]">
                      Write to {selectedPal.name}
                    </h2>
                    <p className="text-[11px] text-[#5A4430]">{selectedPal.greetingHint}</p>
                  </div>
                </div>
                <span
                  style={{ borderColor: selectedPal.color, color: selectedPal.color }}
                  className="text-[10px] font-mono font-bold px-2 py-1 border border-dashed rounded bg-[#FFFDF8]"
                >
                  {selectedPal.stampCode}
                </span>
              </div>

              {/* Recipient Picker */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono uppercase font-bold text-[#6A533E]">
                  Choose Neighbor
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PEN_PALS.map((p) => {
                    const active = composeTo === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setComposeTo(p.id);
                          setComposeStationery(p.defaultStationery);
                        }}
                        className={`px-2.5 py-1 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#2C2119] border-[#2C2119] text-[#FAF1D8]'
                            : 'bg-[#FFF9EB] border-[#4A3828]/25 text-[#3B2B1E] hover:bg-[#ECD498]/70'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: p.color }}
                        />
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stationery + Attachment Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono uppercase font-bold text-[#6A533E]">
                    Paper & Wax Seal
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {STATIONERY_THEMES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setComposeStationery(st.id)}
                        title={st.label}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          composeStationery === st.id
                            ? 'scale-110 ring-2 ring-[#2C2119]/40'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: st.paperBg, borderColor: st.seal }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="compose-attach"
                    className="block text-[10px] font-mono uppercase font-bold text-[#6A533E]"
                  >
                    Tuck a Keepsake Inside (Optional)
                  </label>
                  <select
                    id="compose-attach"
                    value={composeAttachment}
                    onChange={(e) => setComposeAttachment(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#4A3828]/30 text-xs text-[#2C2119]"
                  >
                    <option value="">No enclosure</option>
                    {attachableOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subject */}
              <div className="space-y-1">
                <label
                  htmlFor="compose-subject"
                  className="block text-[10px] font-mono uppercase font-bold text-[#6A533E]"
                >
                  Subject
                </label>
                <input
                  id="compose-subject"
                  type="text"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  maxLength={70}
                  placeholder={`Hello ${selectedPal.name}!`}
                  className="w-full px-3 py-2 rounded-lg bg-[#FFFDF8] border border-[#4A3828]/30 text-sm font-serif text-[#2C2119]"
                />
              </div>

              {/* Cozy Quick-Starter Chips */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => {
                      setComposeSubject(t.subject);
                      setComposeBody(t.starter);
                    }}
                    className="px-2.5 py-1 rounded-md bg-[#EFE3C8]/80 border border-[#4A3828]/20 hover:bg-[#ECD498] text-[10px] font-semibold text-[#3B2B1E] cursor-pointer"
                  >
                    + {t.label}
                  </button>
                ))}
              </div>

              {/* Letter Textarea */}
              <div className="space-y-1">
                <p className="font-hand text-2xl text-[#6A533E]">Dear {selectedPal.name},</p>
                <textarea
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  rows={5}
                  placeholder="Write whatever you’d love to share…"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFDF8]/90 border border-[#4A3828]/30 font-hand text-xl leading-snug text-[#2C2119] resize-y"
                />
                <p className="font-hand text-xl text-right text-[#6A533E] pr-1">
                  Warmly, {playerName}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#4A3828]/15">
                <button
                  type="button"
                  onClick={() => setFolder('inbox')}
                  className="pondfolk-btn-parchment px-3.5 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pondfolk-btn-moss px-5 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Seal & Send to {selectedPal.name}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : folder === 'sent' ? (
        /* Sent Mail & Friend Replies */
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          <div className="w-full md:w-[275px] shrink-0 bg-[#EFE4CC] border-b md:border-b-0 md:border-r border-[#4A3828]/25 overflow-y-auto p-2.5 space-y-2 max-h-[210px] md:max-h-none">
            {sentLetters.length === 0 ? (
              <div className="p-5 text-center space-y-3">
                <p className="text-xs font-serif italic text-[#7A634C]">
                  You haven’t posted any letters yet. Send a cozy note to a friend!
                </p>
                <button
                  type="button"
                  onClick={() => setFolder('compose')}
                  className="pondfolk-btn-honey px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                >
                  <PenLine className="w-3.5 h-3.5" /> Write First Letter
                </button>
              </div>
            ) : (
              sentLetters.map((sl) => {
                const pal = PEN_PALS.find((p) => p.id === sl.toId) || PEN_PALS[0];
                const st = STATIONERY_THEMES.find((s) => s.id === sl.stationery) || STATIONERY_THEMES[0];
                const active = activeSentLetter?.id === sl.id;
                return (
                  <button
                    key={sl.id}
                    type="button"
                    onClick={() => openSentEnvelope(sl)}
                    style={{
                      backgroundColor: active ? '#FFF9EC' : st.paperBg,
                      borderColor: active ? pal.color : 'rgba(74,56,40,0.28)',
                    }}
                    className={`relative w-full text-left p-2.5 rounded-lg border-2 cursor-pointer transition-all ${
                      active ? 'shadow-md' : 'hover:shadow'
                    }`}
                  >
                    <span
                      style={{ borderColor: pal.color, color: pal.color }}
                      className="absolute top-2 right-2 text-[8px] font-mono font-bold px-1 py-0.5 border border-dashed rounded-xs bg-[#FFFDF7]"
                    >
                      {sl.stampCode}
                    </span>
                    <div className="flex items-center gap-1.5 pr-11 mb-0.5">
                      {!sl.replyRead && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#C95C3A] shrink-0" />
                      )}
                      <span className="text-[11px] font-bold truncate" style={{ color: pal.color }}>
                        To {sl.toName}
                      </span>
                    </div>
                    <div className="font-serif text-xs font-semibold text-[#2C2119] truncate">
                      {sl.subject}
                    </div>
                    <div className="flex items-center justify-between text-[9px] font-mono text-[#7A634C] mt-1">
                      <span>{sl.sentAtLabel}</span>
                      <span>{sl.attachmentLabel ? '📎 Kept' : 'Replied'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#E6DAC0] space-y-4">
            {!activeSentLetter ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
                <Mail className="w-9 h-9 text-[#7A634C]/60" />
                <p className="font-serif italic text-sm text-[#6A533E]">
                  Pick a sent letter or write a fresh note to any neighbor.
                </p>
                <button
                  type="button"
                  onClick={() => setFolder('compose')}
                  className="pondfolk-btn-moss px-4 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <PenLine className="w-3.5 h-3.5" /> Write Letter
                </button>
              </div>
            ) : (
              (() => {
                const pal = PEN_PALS.find((p) => p.id === activeSentLetter.toId) || PEN_PALS[0];
                const st =
                  STATIONERY_THEMES.find((s) => s.id === activeSentLetter.stationery) ||
                  STATIONERY_THEMES[0];
                return (
                  <div className="max-w-2xl mx-auto space-y-4">
                    {/* Riyan's Outgoing Letter */}
                    <article
                      style={{
                        backgroundColor: st.paperBg,
                        borderColor: `${st.border}95`,
                        color: st.ink,
                      }}
                      className="rounded-xl border-2 p-5 shadow-md space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#4A3828]/15">
                        <div>
                          <div className="text-[10px] font-mono uppercase text-[#6A533E]">
                            Sent from {playerName} to {activeSentLetter.toName} · {activeSentLetter.sentAtLabel}
                          </div>
                          <h3 className="font-serif font-bold text-lg">{activeSentLetter.subject}</h3>
                        </div>
                        {activeSentLetter.attachmentLabel && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FFFDF8] border border-[#4A3828]/25 text-[10px] font-mono">
                            <Paperclip className="w-3 h-3" /> {activeSentLetter.attachmentLabel}
                          </span>
                        )}
                      </div>
                      <p className="font-hand text-xl leading-snug whitespace-pre-line">
                        {activeSentLetter.body}
                      </p>
                      <div className="font-hand text-lg text-right text-[#6A533E]">
                        — {playerName}
                      </div>
                    </article>

                    {/* Character's Reply */}
                    <article className="rounded-xl border-2 border-[#2D6B6A]/45 bg-[#FFFDF8] p-5 shadow-md space-y-3">
                      <div className="flex items-center gap-3 pb-2 border-b border-[#4A3828]/15">
                        <img
                          src={getNpcPortraitAsset(activeSentLetter.toId).src}
                          alt={activeSentLetter.toName}
                          style={getNpcPortraitAsset(activeSentLetter.toId).imgStyle}
                          className="w-11 h-11 rounded-lg object-cover border-2 bg-[#FFF9EB]"
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono uppercase font-bold text-[#2D6B6A]">
                            Reply from {activeSentLetter.toName}
                          </div>
                          <h4 className="font-serif font-bold text-base text-[#2C2119]">
                            {activeSentLetter.replyTitle}
                          </h4>
                        </div>
                      </div>
                      <p className="font-hand text-2xl leading-snug text-[#2C2119]">
                        {activeSentLetter.replyText}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setComposeTo(activeSentLetter.toId);
                            setComposeStationery(pal.defaultStationery);
                            setComposeSubject(`Re: ${activeSentLetter.subject}`);
                            setComposeBody('');
                            setFolder('compose');
                          }}
                          className="pondfolk-btn-teal px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                        >
                          <Reply className="w-3.5 h-3.5" /> Write Back to {activeSentLetter.toName}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenApp('achievements')}
                          className="pondfolk-btn-parchment px-3.5 py-1.5 text-xs"
                        >
                          Check Awards
                        </button>
                      </div>
                    </article>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      ) : folder === 'parcels' ? (
        /* Snail-Mail Parcels Courier */
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F7F0E1]">
          <div className="pondfolk-parchment-card p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#2C2119]">
                Pipkin’s Snail-Mail Courier Desk
              </h3>
              <p className="text-xs text-[#5A4430]">
                Pick up a wrapped parcel, follow the scent or wax seal clue, then hand it to the right friend inside <strong>Residents</strong>!
              </p>
            </div>
            <span className="font-mono text-2xl font-bold text-[#2D6B6A] tabular-nums">
              {parcelsDelivered}
            </span>
          </div>

          {activeParcel ? (
            <div className="p-4 rounded-xl bg-[#FDF2D2] border-2 border-[#B07228] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase text-[#8A5A1A] font-bold">
                  Active Satchel Parcel
                </span>
                <span className="font-serif font-bold text-sm text-[#4A3010]">
                  {activeParcel.itemLabel}
                </span>
              </div>
              <p className="font-serif italic text-sm text-[#3B2B1E]">
                “{activeParcel.clue}”
              </p>
              <button
                type="button"
                onClick={() => onOpenApp('residents')}
                className="pondfolk-btn-moss px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                Open Residents to Deliver <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-[#FFF9EB] border-2 border-dashed border-[#4A3828]/30 text-center space-y-3">
              <Package className="w-9 h-9 mx-auto text-[#2D6B6A]" />
              <p className="text-xs text-[#5A4430]">Your courier satchel is ready for the next village parcel.</p>
              <button type="button" onClick={startParcelDelivery} className="pondfolk-btn-honey px-4 py-2 text-xs">
                Pick Up Next Parcel
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Split-Pane Illustrated Envelopes + Stationery Letter Desk */
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* Illustrated Envelopes Column */}
          <div className="w-full md:w-[275px] shrink-0 bg-[#EFE4CC] border-b md:border-b-0 md:border-r border-[#4A3828]/25 overflow-y-auto p-2.5 space-y-2 max-h-[210px] md:max-h-none">
            {folderLetters.length === 0 ? (
              <div className="p-5 text-center text-xs font-serif italic text-[#7A634C]">
                This mailbox folder is peacefully empty.
              </div>
            ) : (
              folderLetters.map((l) => {
                const isRead = prefs.readPostboxIds.includes(l.id);
                const starred = meta.starredIds.includes(l.id);
                const active = activeLetter?.id === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => openEnvelope(l)}
                    style={{
                      backgroundColor: active ? '#FFF9EC' : l.paperBg,
                      borderColor: active ? l.paperBorder : 'rgba(74,56,40,0.28)',
                    }}
                    className={`relative w-full text-left p-2.5 rounded-lg border-2 transition-all cursor-pointer shadow-xs ${
                      active ? 'shadow-md -translate-y-px' : 'hover:shadow'
                    }`}
                  >
                    <span
                      style={{
                        borderColor: l.stampColor,
                        color: l.stampColor,
                      }}
                      className="absolute top-2 right-2 text-[8px] font-mono font-bold px-1 py-0.5 border border-dashed rounded-xs bg-[#FFFDF7]"
                    >
                      {l.stampCode}
                    </span>

                    <div className="flex items-center gap-1.5 pr-11 mb-0.5">
                      {!isRead ? (
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#FFF9EB]"
                          style={{ backgroundColor: l.waxSeal }}
                        />
                      ) : (
                        <MailOpen className="w-3 h-3 text-[#8C7A63] shrink-0" />
                      )}
                      <span
                        className="text-[11px] font-bold truncate"
                        style={{ color: l.stampColor }}
                      >
                        {l.senderName}
                      </span>
                    </div>

                    <div
                      className={`font-serif text-xs truncate pr-2 ${
                        !isRead ? 'font-bold text-[#2C2119]' : 'font-semibold text-[#4A3828]'
                      }`}
                    >
                      {l.subject}
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-1.5 text-[9px] font-mono text-[#7A634C]">
                      <span>{l.category}</span>
                      <span className="inline-flex items-center gap-1">
                        {l.attachment && <Paperclip className="w-3 h-3 text-[#5A4430]" />}
                        {starred && <Star className="w-3 h-3 fill-[#D49B2A] text-[#9A6824]" />}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
            {sealedCount > 0 && (
              <div className="mt-2 p-2.5 rounded-lg border border-dashed border-[#4A3828]/30 bg-[#E6D7BA]/70 text-center text-[10px] font-serif italic text-[#6A533E]">
                More post arrives as your village days unfold.
              </div>
            )}
          </div>

          {/* Stationery Reading Desk */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#E6DAC0] space-y-3">
            <div className="max-w-2xl mx-auto px-3.5 py-2 rounded-lg bg-[#FDF2D2] border border-[#B07228]/45 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="font-mono text-[10px] font-bold text-[#8B2E22] mr-1.5">
                  {actDef.code} · {actDef.title}:
                </span>
                <span className="font-serif text-[#3B2B1E]">{actDef.objective}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenApp(actDef.targetApp)}
                className="shrink-0 text-[10px] font-mono font-bold text-[#2D6B6A] hover:underline cursor-pointer"
              >
                {actDef.targetAppLabel} →
              </button>
            </div>

            {!activeLetter ? (
              <div className="h-full flex items-center justify-center text-sm font-serif italic text-[#7A634C]">
                Select an envelope from your mailbox to break the seal.
              </div>
            ) : openingLetterId === activeLetter.id ? (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center gap-4">
                <div
                  style={{
                    backgroundColor: activeLetter.paperBg,
                    borderColor: activeLetter.paperBorder,
                  }}
                  className="relative w-72 h-44 rounded-lg border-2 shadow-xl flex flex-col items-center justify-center transition-all duration-300 scale-105"
                >
                  <div
                    style={{ backgroundColor: activeLetter.waxSeal }}
                    className="w-11 h-11 rounded-full border-2 border-[#FFF9EB] shadow-md flex items-center justify-center text-[#FFF9EB] font-serif font-bold text-sm animate-pulse"
                  >
                    {activeLetter.stampCode[0]}
                  </div>
                  <p className="font-serif italic text-xs text-[#4A3828] mt-3">
                    Unfolding {activeLetter.senderName}’s letter…
                  </p>
                </div>
              </div>
            ) : (
              <article
                style={{
                  backgroundColor: activeLetter.paperBg,
                  borderColor: `${activeLetter.paperBorder}90`,
                  color: activeLetter.inkColor,
                }}
                className="max-w-2xl mx-auto rounded-xl border-2 shadow-[0_10px_28px_rgba(32,22,12,0.18)] p-5 sm:p-6 space-y-4 relative overflow-hidden"
              >
                {/* Stationery header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#4A3828]/20 pb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {activeLetter.senderId !== 'estate' && activeLetter.senderId !== 'unknown' ? (
                      <div
                        className="w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 bg-[#FFF9EB]"
                        style={{ borderColor: activeLetter.paperBorder }}
                      >
                        <img
                          src={getNpcPortraitAsset(activeLetter.senderId).src}
                          alt={activeLetter.senderName}
                          style={getNpcPortraitAsset(activeLetter.senderId).imgStyle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        style={{ backgroundColor: activeLetter.waxSeal }}
                        className="w-12 h-12 rounded-lg border-2 border-[#FFF9EB] flex items-center justify-center text-[#FFF9EB] font-mono text-xs font-bold shrink-0"
                      >
                        {activeLetter.stampCode}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border"
                          style={{
                            borderColor: `${activeLetter.stampColor}60`,
                            color: activeLetter.stampColor,
                          }}
                        >
                          {activeLetter.category}
                        </span>
                        <span className="text-[10px] font-mono text-[#6A533E]">
                          {activeLetter.dateLabel}
                        </span>
                      </div>
                      <h2 className="font-serif font-bold text-lg sm:text-xl leading-snug mt-0.5">
                        {activeLetter.subject}
                      </h2>
                      <p className="text-xs text-[#6A533E]">
                        From {activeLetter.senderName} · {activeLetter.senderRole}
                      </p>
                    </div>
                  </div>

                  {/* Quick Folder Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startReplyToLetter(activeLetter)}
                      title={`Write a full letter back to ${activeLetter.senderName}`}
                      className="px-2.5 h-8 rounded-md bg-[#E4ECEA] border border-[#2D6B6A]/35 hover:bg-[#CEE0DC] text-[#1D4A48] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <PenLine className="w-3.5 h-3.5" /> Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStar(activeLetter.id)}
                      title="Mark important"
                      className="w-8 h-8 rounded-md bg-[#FFF9EB] border border-[#4A3828]/25 hover:bg-[#FDF2D2] flex items-center justify-center cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          meta.starredIds.includes(activeLetter.id)
                            ? 'fill-[#D49B2A] text-[#9A6824]'
                            : 'text-[#6A533E]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => pinToBulletinBoard(activeLetter)}
                      title="Pin letter to Detective Board"
                      className="w-8 h-8 rounded-md bg-[#FFF9EB] border border-[#4A3828]/25 hover:bg-[#F3E2DF] flex items-center justify-center cursor-pointer"
                    >
                      {isPinned(`pin_${activeLetter.id}`) ? (
                        <BookmarkCheck className="w-4 h-4 text-[#3F6B43]" />
                      ) : (
                        <Pin className="w-4 h-4 text-[#9A3D2F]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleArchive(activeLetter.id)}
                      title={
                        meta.archivedIds.includes(activeLetter.id)
                          ? 'Restore to Inbox'
                          : 'Archive letter'
                      }
                      className="w-8 h-8 rounded-md bg-[#FFF9EB] border border-[#4A3828]/25 hover:bg-[#EDE4D2] flex items-center justify-center cursor-pointer"
                    >
                      {meta.archivedIds.includes(activeLetter.id) ? (
                        <RotateCcw className="w-3.5 h-3.5 text-[#3B2B1E]" />
                      ) : (
                        <Archive className="w-3.5 h-3.5 text-[#3B2B1E]" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Letter Body */}
                <div className="space-y-3 py-1">
                  <p className="font-hand text-2xl text-[#6A533E]">Dear {playerName},</p>
                  <p className="font-hand text-xl sm:text-[23px] leading-snug whitespace-pre-line">
                    {activeLetter.body}
                  </p>
                  {activeLetter.postscript && (
                    <p className="font-hand text-lg text-[#5A4430] flex items-start gap-1.5 pt-2 border-t border-dashed border-[#4A3828]/20">
                      <Feather
                        className="w-3.5 h-3.5 shrink-0 mt-1"
                        style={{ color: activeLetter.stampColor }}
                      />
                      <span>{activeLetter.postscript}</span>
                    </p>
                  )}
                </div>

                {/* Attachment */}
                {activeLetter.attachment && (
                  <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#4A3828]/30 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    {activeLetter.attachment.imageAsset && (
                      <button
                        type="button"
                        onClick={() =>
                          setViewerAttachment({ letter: activeLetter, att: activeLetter.attachment! })
                        }
                        className="w-full sm:w-28 h-20 rounded-lg overflow-hidden border border-[#4A3828]/35 shrink-0 cursor-pointer hover:opacity-90"
                      >
                        <img
                          src={IMAGE_ASSETS[activeLetter.attachment.imageAsset]}
                          alt={activeLetter.attachment.title}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="text-[10px] font-mono uppercase text-[#6A533E] inline-flex items-center gap-1">
                        <Paperclip className="w-3 h-3" /> {activeLetter.attachment.kind} Attachment
                      </div>
                      <div className="font-serif font-bold text-sm text-[#2C2119]">
                        {activeLetter.attachment.title}
                      </div>
                      <p className="text-[11px] text-[#5A4430] leading-snug">
                        {activeLetter.attachment.caption}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setViewerAttachment({
                              letter: activeLetter,
                              att: activeLetter.attachment!,
                            })
                          }
                          className="pondfolk-btn-parchment px-2.5 py-1 text-[11px]"
                        >
                          Inspect Inside Postbox
                        </button>
                        <button
                          type="button"
                          onClick={() => pinToBulletinBoard(activeLetter, activeLetter.attachment)}
                          className={`px-2.5 py-1 text-[11px] inline-flex items-center gap-1 ${
                            isPinned(activeLetter.attachment.id)
                              ? 'pondfolk-btn-moss'
                              : 'pondfolk-btn-honey'
                          }`}
                        >
                          {isPinned(activeLetter.attachment.id) ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Pinned to Board
                            </>
                          ) : (
                            <>
                              <Pin className="w-3 h-3" /> Pin to Detective Board
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Birthday Reveal Button or Cross-App Link */}
                {activeLetter.isFinalInvite ? (
                  <button
                    type="button"
                    onClick={triggerBirthdayFinale}
                    className="pondfolk-btn-honey w-full py-3 text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Gift className="w-4 h-4" /> Step Into the Birthday Clearing!
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {activeLetter.targetApp && (
                      <button
                        type="button"
                        onClick={() => onOpenApp(activeLetter.targetApp!)}
                        className="pondfolk-btn-teal px-4 py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        {activeLetter.targetAppLabel || 'Open Related App'}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => startReplyToLetter(activeLetter)}
                      className="pondfolk-btn-parchment px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      <PenLine className="w-3.5 h-3.5" /> Write Full Letter Back
                    </button>
                  </div>
                )}

                {/* Sent Preset Replies */}
                {(meta.repliesSent[activeLetter.id] || []).length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#4A3828]/15">
                    {(meta.repliesSent[activeLetter.id] || []).map((r, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg bg-[#E4ECEA] border border-[#2D6B6A]/25 space-y-1 text-xs"
                      >
                        <div className="text-[#235453] font-semibold">
                          You replied: “{r.label}”
                        </div>
                        <div className="font-serif italic text-[#2C2119]">
                          <strong>{r.author}:</strong> {r.text}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Preset Reply Buttons */}
                {activeLetter.presetReplies && activeLetter.presetReplies.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-[#4A3828]/15">
                    <div className="text-[10px] font-mono uppercase text-[#6A533E] inline-flex items-center gap-1">
                      <Reply className="w-3 h-3" /> Send a Quick Reply
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeLetter.presetReplies.map((r) => {
                        const already = (meta.repliesSent[activeLetter.id] || []).some(
                          (x) => x.label === r.label
                        );
                        return (
                          <button
                            key={r.id}
                            type="button"
                            disabled={already}
                            onClick={() => sendPresetReply(activeLetter, r)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                              already
                                ? 'bg-[#E5DDD0] border-[#4A3828]/15 text-[#7A654E] cursor-default'
                                : 'bg-[#FFF9EB] border-[#4A3828]/35 text-[#2C2119] hover:bg-[#ECD498]'
                            }`}
                          >
                            {already ? `Sent: ${r.label}` : `“${r.label}”`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            )}
          </div>
        </div>
      )}

      {/* Full Attachment Viewer Modal inside Postbox */}
      {viewerAttachment && (
        <div
          className="absolute inset-0 z-50 bg-[#1F160E]/75 flex items-center justify-center p-4"
          onClick={() => setViewerAttachment(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg w-full rounded-xl bg-[#FFFBF2] border-2 border-[#2C2119] p-4 shadow-2xl space-y-3"
          >
            <button
              type="button"
              onClick={() => setViewerAttachment(null)}
              aria-label="Close attachment viewer"
              className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#FAF1D8] border border-[#2C2119]/35 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-[10px] font-mono uppercase text-[#6A533E]">
              {viewerAttachment.att.kind} from {viewerAttachment.letter.senderName}
            </div>
            {viewerAttachment.att.imageAsset && (
              <img
                src={IMAGE_ASSETS[viewerAttachment.att.imageAsset]}
                alt={viewerAttachment.att.title}
                className="w-full h-60 object-cover rounded-lg border border-[#4A3828]/35"
              />
            )}
            <h4 className="font-serif font-bold text-lg text-[#2C2119]">
              {viewerAttachment.att.title}
            </h4>
            <p className="text-xs text-[#4A3828] leading-relaxed">
              {viewerAttachment.att.caption}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  pinToBulletinBoard(viewerAttachment.letter, viewerAttachment.att);
                  setViewerAttachment(null);
                }}
                className="pondfolk-btn-honey px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <Pin className="w-3.5 h-3.5" /> Pin Directly to Detective Board
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenApp('bulletin');
                  setViewerAttachment(null);
                }}
                className="pondfolk-btn-parchment px-3 py-2 text-xs"
              >
                Open Bulletin Board
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
