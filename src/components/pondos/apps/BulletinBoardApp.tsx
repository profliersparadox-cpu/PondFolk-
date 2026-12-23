import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Gift,
  Link2,
  Minus,
  Pin,
  Plus,
  RotateCcw,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { IMAGE_ASSETS } from '../../../data/imageAssets';
import { OpenAppFn } from '../types';
import {
  BOARD_CANONICAL_THEORIES,
  BoardEvidenceCard,
  BoardStickyNote,
  EvidenceCategory,
  InvestigationGroup,
  usePondEvidence,
} from '../PondEvidenceContext';
import { usePondStory } from '../PondStoryContext';

interface BulletinBoardAppProps {
  onOpenApp: OpenAppFn;
}

const PIN_COLORS: Record<EvidenceCategory, string> = {
  PondMap: '#3F6B43',
  Postbox: '#2D6B6A',
  Gazette: '#4A3828',
  Library: '#6F4932',
  Detective: '#8B2E22',
  Workshop: '#204D57',
  Residents: '#68598A',
  Events: '#B07228',
};

const STICKY_COLORS: BoardStickyNote['color'][] = ['#FDF2A8', '#F7D8CE', '#D8EBCD', '#D5E8ED'];

const INVESTIGATION_TABS: { id: 'all' | InvestigationGroup; label: string }[] = [
  { id: 'all', label: 'All Evidence' },
  { id: 'celebration', label: 'Forgotten Celebration' },
  { id: 'shububble', label: 'Ashitella' },
  { id: 'suspicious', label: 'Suspicious Activity' },
  { id: 'birthday', label: 'Birthday Secret' },
];

export const BulletinBoardApp: React.FC<BulletinBoardAppProps> = ({ onOpenApp }) => {
  const { triggerBirthdayFinale, storyBeat, discoveredBoats } = useGameState();
  const {
    evidence,
    strings,
    stickyNotes,
    solvedTheories,
    moveEvidence,
    removeEvidence,
    toggleString,
    addStickyNote,
    updateStickyStatus,
    moveStickyNote,
    deleteStickyNote,
  } = usePondEvidence();
  const { actDef, currentAct, setAct } = usePondStory();

  const [folder, setFolder] = useState<'all' | InvestigationGroup>('all');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [stringSourceId, setStringSourceId] = useState<string | null>(null);
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteColor, setNewNoteColor] = useState<BoardStickyNote['color']>('#FDF2A8');
  const [newNoteGroup, setNewNoteGroup] = useState<InvestigationGroup>('celebration');
  const [showNoteForm, setShowNoteForm] = useState(false);

  const dragRef = useRef<{
    type: 'card' | 'note' | 'pan';
    id?: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const visibleEvidence = useMemo(
    () => (folder === 'all' ? evidence : evidence.filter((e) => e.investigation === folder)),
    [evidence, folder]
  );
  const visibleNotes = useMemo(
    () => (folder === 'all' ? stickyNotes : stickyNotes.filter((n) => n.investigation === folder)),
    [stickyNotes, folder]
  );
  const visibleIds = useMemo(() => new Set(visibleEvidence.map((e) => e.id)), [visibleEvidence]);

  const beginCardDrag = (e: React.PointerEvent, card: BoardEvidenceCard) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type: 'card',
      id: card.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: card.x,
      origY: card.y,
    };
  };

  const beginNoteDrag = (e: React.PointerEvent, note: BoardStickyNote) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type: 'note',
      id: note.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: note.x,
      origY: note.y,
    };
  };

  const beginPan = (e: React.PointerEvent) => {
    if (e.target !== e.currentTarget) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const onBoardMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startClientX;
    const dy = e.clientY - d.startClientY;
    if (d.type === 'pan') {
      setPan({ x: d.origX + dx, y: d.origY + dy });
    } else if (d.type === 'card' && d.id) {
      moveEvidence(d.id, d.origX + dx / zoom, d.origY + dy / zoom);
    } else if (d.type === 'note' && d.id) {
      moveStickyNote(d.id, d.origX + dx / zoom, d.origY + dy / zoom);
    }
  };

  const onBoardUp = () => {
    dragRef.current = null;
  };

  const handleStringClick = (id: string) => {
    if (!stringSourceId) {
      setStringSourceId(id);
      return;
    }
    if (stringSourceId === id) {
      setStringSourceId(null);
      return;
    }
    toggleString(stringSourceId, id);
    setStringSourceId(null);
  };

  const submitSticky = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    addStickyNote(newNoteText, newNoteColor, newNoteGroup);
    setNewNoteText('');
    setShowNoteForm(false);
  };

  const deductionPct = Math.min(
    100,
    Math.round((solvedTheories.length / BOARD_CANONICAL_THEORIES.length) * 70 + Math.min(30, evidence.length * 3))
  );
  const birthdayReady =
    currentAct >= 7 || solvedTheories.length >= 3 || storyBeat >= 44;

  const categoryCounts = useMemo(() => {
    const map: Partial<Record<EvidenceCategory, number>> = {};
    evidence.forEach((ev) => {
      map[ev.category] = (map[ev.category] || 0) + 1;
    });
    return map;
  }, [evidence]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#3B2618] overflow-hidden">
      {/* Master Corkboard Toolbar */}
      <div className="shrink-0 px-3.5 py-2 bg-[#5A251D] text-[#FFF4DE] border-b-2 border-[#2E140E] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {INVESTIGATION_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFolder(t.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                folder === t.id
                  ? 'bg-[#ECD498] text-[#2C2119]'
                  : 'bg-[#733228] text-[#F5E3C8] hover:bg-[#853D32]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowNoteForm((v) => !v)}
            className="px-2.5 py-1 rounded bg-[#FDF2A8] text-[#2C2119] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-[#FCE878]"
          >
            <StickyNote className="w-3.5 h-3.5" /> Add Note
          </button>
          <div className="flex items-center bg-[#3C1A14] rounded border border-[#FFF4DE]/20">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 hover:bg-white/10 cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-1.5 text-[10px] font-mono tabular-nums">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 hover:bg-white/10 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              type="button"
              aria-label="Reset view"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="p-1.5 hover:bg-white/10 border-l border-white/15 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Corkboard Surface + Deduction Drawer */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <div
          className="relative flex-1 overflow-hidden cursor-grab active:cursor-grabbing select-none min-h-[340px]"
          style={{
            backgroundColor: '#B88B5D',
            backgroundImage:
              'radial-gradient(rgba(74,46,20,0.22) 1px, transparent 0), radial-gradient(rgba(255,236,204,0.18) 1px, transparent 0)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 10px 10px',
          }}
          onPointerDown={beginPan}
          onPointerMove={onBoardMove}
          onPointerUp={onBoardUp}
          onPointerCancel={onBoardUp}
        >
          {/* Floating String Mode Tip */}
          {stringSourceId && (
            <div className="absolute top-3 left-3 z-40 px-3 py-1.5 rounded-lg bg-[#2C1810]/90 text-[#FBF2DE] text-xs inline-flex items-center gap-2 shadow-lg">
              <Link2 className="w-3.5 h-3.5 text-[#F4C44E]" />
              Click another card’s Tie button to stretch crimson twine!
              <button
                type="button"
                onClick={() => setStringSourceId(null)}
                className="underline text-[#F4C44E] cursor-pointer ml-1"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Add Sticky Note Form */}
          {showNoteForm && (
            <form
              onSubmit={submitSticky}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-3 right-3 z-40 w-[260px] p-3 rounded-xl bg-[#FFFBF0] border-2 border-[#4A3828] shadow-2xl space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-serif font-bold text-[#2C2119]">
                <span>Pin a Handwritten Note</span>
                <button
                  type="button"
                  onClick={() => setShowNoteForm(false)}
                  className="cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                rows={3}
                placeholder="Write a hunch, question, or theory…"
                className="w-full p-2 rounded border border-[#4A3828]/30 bg-[#FFF9EB] text-xs font-serif"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {STICKY_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewNoteColor(c)}
                      style={{ backgroundColor: c }}
                      className={`w-5 h-5 rounded border cursor-pointer ${
                        newNoteColor === c ? 'border-[#2C2119] scale-110' : 'border-[#4A3828]/30'
                      }`}
                    />
                  ))}
                </div>
                <select
                  aria-label="Investigation folder"
                  value={newNoteGroup}
                  onChange={(e) => setNewNoteGroup(e.target.value as InvestigationGroup)}
                  className="text-[10px] rounded border border-[#4A3828]/30 px-1 py-0.5 bg-[#FFF9EB]"
                >
                  <option value="celebration">Celebration</option>
                  <option value="shububble">Ashitella</option>
                  <option value="suspicious">Suspicious</option>
                  <option value="birthday">Birthday</option>
                </select>
              </div>
              <button type="submit" className="pondfolk-btn-honey w-full py-1.5 text-xs">
                Pin Note to Board
              </button>
            </form>
          )}

          {/* Transformed Infinite Board Canvas */}
          <div
            className="absolute inset-0 origin-top-left"
            style={{
              width: 1120,
              height: 680,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            {/* SVG Connecting Strings */}
            <svg className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible">
              {strings.map((s) => {
                if (!visibleIds.has(s.a) || !visibleIds.has(s.b)) return null;
                const a = evidence.find((e) => e.id === s.a);
                const b = evidence.find((e) => e.id === s.b);
                if (!a || !b) return null;
                const ax = a.x + 92;
                const ay = a.y + 8;
                const bx = b.x + 92;
                const by = b.y + 8;
                const mx = (ax + bx) / 2;
                const my = (ay + by) / 2 + 26;
                return (
                  <g key={s.id}>
                    <path
                      d={`M ${ax} ${ay} Q ${mx} ${my} ${bx} ${by}`}
                      fill="none"
                      stroke={s.solved ? '#F4C44E' : '#8B2219'}
                      strokeWidth={s.solved ? 3.5 : 2.5}
                      strokeLinecap="round"
                      opacity={0.92}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Draggable Evidence Cards */}
            {visibleEvidence.map((card) => {
              const pinColor = PIN_COLORS[card.category] || '#8B2E22';
              const isSource = stringSourceId === card.id;
              return (
                <div
                  key={card.id}
                  onPointerDown={(e) => beginCardDrag(e, card)}
                  style={{ left: card.x, top: card.y }}
                  className={`absolute w-[184px] rounded-md bg-[#FFFBF0] border-2 shadow-[0_6px_16px_rgba(32,18,8,0.34)] p-2 z-20 cursor-move select-none ${
                    isSource ? 'border-[#F4C44E] ring-2 ring-[#F4C44E]/70' : 'border-[#4A3828]/45'
                  }`}
                >
                  {/* Color-coded Pushpin */}
                  <span
                    style={{ backgroundColor: pinColor }}
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-[#FFF9EB] shadow"
                  />
                  {card.imageAsset && (
                    <img
                      src={IMAGE_ASSETS[card.imageAsset]}
                      alt={card.title}
                      draggable={false}
                      className="w-full h-20 object-cover rounded-xs border border-[#4A3828]/25 mb-1.5"
                    />
                  )}
                  <div className="flex items-center justify-between gap-1">
                    <span
                      style={{ color: pinColor }}
                      className="text-[9px] font-mono font-bold uppercase truncate"
                    >
                      {card.category}
                    </span>
                    <button
                      type="button"
                      title="Unpin card"
                      onClick={() => removeEvidence(card.id)}
                      className="text-[#8C7A63] hover:text-[#8B2E22] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <h4 className="font-serif font-bold text-xs text-[#2C2119] leading-snug">
                    {card.title}
                  </h4>
                  <p className="text-[10px] text-[#5A4430] line-clamp-2 leading-snug mt-0.5">
                    {card.caption}
                  </p>
                  <div className="flex items-center gap-1 mt-2 pt-1.5 border-t border-[#4A3828]/15">
                    <button
                      type="button"
                      onClick={() => handleStringClick(card.id)}
                      className={`flex-1 py-0.5 rounded text-[9px] font-mono font-bold border inline-flex items-center justify-center gap-0.5 cursor-pointer ${
                        isSource
                          ? 'bg-[#F4C44E] border-[#8A5A1A] text-[#2C2119]'
                          : 'bg-[#FAF1D8] border-[#4A3828]/25 text-[#5A251D] hover:bg-[#F3DDD6]'
                      }`}
                    >
                      <Link2 className="w-2.5 h-2.5" /> {isSource ? 'Pick...' : 'Tie'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenApp(card.sourceApp)}
                      title={`Open ${card.sourceLabel}`}
                      className="flex-1 py-0.5 rounded text-[9px] font-mono font-bold bg-[#E6EFEA] border border-[#2D6B6A]/30 text-[#1F4A48] hover:bg-[#D5E6DC] inline-flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <ExternalLink className="w-2.5 h-2.5" /> Open
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Draggable Sticky Notes */}
            {visibleNotes.map((note) => (
              <div
                key={note.id}
                onPointerDown={(e) => beginNoteDrag(e, note)}
                style={{ left: note.x, top: note.y, backgroundColor: note.color }}
                className="absolute w-[170px] p-2.5 rounded-xs border border-[#4A3828]/30 shadow-[0_5px_14px_rgba(32,18,8,0.28)] z-20 cursor-move select-none space-y-1.5 -rotate-[1deg]"
              >
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next: Record<BoardStickyNote['status'], BoardStickyNote['status']> = {
                        unresolved: 'confirmed',
                        confirmed: 'disproved',
                        disproved: 'unresolved',
                      };
                      updateStickyStatus(note.id, next[note.status]);
                    }}
                    className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-black/10 text-[#2C2119] cursor-pointer"
                  >
                    {note.status}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete note"
                    onClick={() => deleteStickyNote(note.id)}
                    className="text-[#5A4430] hover:text-[#8B2E22] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <p className="font-hand text-lg text-[#2C2119] leading-tight">
                  {note.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side Master Deduction Drawer */}
        <aside className="w-full lg:w-[270px] shrink-0 bg-[#F5ECDA] border-t lg:border-t-0 lg:border-l-2 border-[#4A3828]/35 p-3.5 overflow-y-auto space-y-3.5">
          <div className="p-2.5 rounded-lg bg-[#FDF2D2] border border-[#B07228]/45 space-y-1">
            <div className="text-[10px] font-mono font-bold text-[#8B2E22]">
              {actDef.code}: {actDef.title}
            </div>
            <p className="text-[10px] font-serif text-[#3B2B1E] leading-snug">
              {actDef.objective}
            </p>
            {actDef.characterBeats && (
              <div className="text-[9px] text-[#6A533E] pt-0.5">
                {actDef.characterBeats.length} resident clues active this task.
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-serif font-bold text-sm text-[#2C2119] inline-flex items-center gap-1.5">
                <Pin className="w-4 h-4 text-[#8B2E22]" /> Mystery Meter
              </span>
              <span className="font-mono text-xs font-bold text-[#8B2E22] tabular-nums">
                {deductionPct}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#E3D4B8] overflow-hidden border border-[#4A3828]/20">
              <div
                className="h-full bg-[#8B2E22] transition-all duration-500"
                style={{ width: `${deductionPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase font-bold text-[#6A533E]">
              Core Theories ({solvedTheories.length}/{BOARD_CANONICAL_THEORIES.length})
            </div>
            {BOARD_CANONICAL_THEORIES.map((t) => {
              const solved = solvedTheories.includes(t.id);
              const first = evidence.find((e) => e.id === t.pair[0])?.title || t.pair[0];
              const second = evidence.find((e) => e.id === t.pair[1])?.title || t.pair[1];
              return (
                <div
                  key={t.id}
                  className={`p-2.5 rounded-lg border text-xs ${
                    solved ? 'bg-[#DDE8CE] border-[#3F6B43]/45' : 'bg-[#FFF9EB] border-[#4A3828]/20'
                  }`}
                >
                  <div className="flex items-center justify-between font-serif font-bold text-[#2C2119]">
                    <span>{t.title}</span>
                    {solved && <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6B43]" />}
                  </div>
                  <p className="text-[10px] text-[#5A4430] mt-1 leading-snug">
                    {solved ? t.reveal : `Tie string: “${first}” ↔ “${second}”`}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase font-bold text-[#6A533E]">
              Evidence By App ({evidence.length})
            </div>
            <div className="flex flex-wrap gap-1">
              {(Object.keys(PIN_COLORS) as EvidenceCategory[]).map((cat) => (
                <span
                  key={cat}
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#FFF9EB] border border-[#4A3828]/20 text-[#3B2B1E]"
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full mr-1"
                    style={{ backgroundColor: PIN_COLORS[cat] }}
                  />
                  {cat}: {categoryCounts[cat] || 0}
                </span>
              ))}
            </div>
          </div>

          <div
            className={`p-3 rounded-xl border-2 space-y-2 ${
              birthdayReady ? 'bg-[#FDF2D2] border-[#B07228]' : 'bg-[#ECE0C8] border-[#4A3828]/20'
            }`}
          >
            <div className="font-serif font-bold text-xs text-[#2C2119] inline-flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[#B07228]" /> Birthday Clearing
            </div>
            <p className="text-[11px] text-[#4A3828] leading-snug">
              {birthdayReady
                ? 'All strings converge north-east past the Forgotten Pond! Open the celebration whenever you are ready.'
                : 'Tie 2 theories (or pin 9 pieces of evidence from across PondOS) to reveal the clearing.'}
            </p>
            {birthdayReady && (
              <button
                type="button"
                onClick={() => {
                  if (currentAct < 8) setAct(8);
                  triggerBirthdayFinale();
                }}
                className="pondfolk-btn-honey w-full py-2 text-xs"
              >
                Open Birthday Clearing!
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
