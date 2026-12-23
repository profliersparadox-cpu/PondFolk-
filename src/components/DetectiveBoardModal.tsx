import React, { useState } from 'react';
import { CheckCircle2, Pin, Sparkles, X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import {
  DETECTIVE_DEDUCTIONS,
  DETECTIVE_NODES,
  makeEdgeKey,
} from '../data/villageSystems';

export const DetectiveBoardModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    detectiveEdges,
    toggleDetectiveEdge,
    solvedDeductions,
  } = useGameState();

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  if (activeModal !== 'detective_board') return null;

  const handleNodeClick = (id: string) => {
    if (!selectedNodeId) {
      setSelectedNodeId(id);
      return;
    }
    if (selectedNodeId === id) {
      setSelectedNodeId(null);
      return;
    }
    toggleDetectiveEdge(selectedNodeId, id);
    setSelectedNodeId(null);
  };

  const selectedNode = DETECTIVE_NODES.find((n) => n.id === selectedNodeId);

  const kindColor = (kind: 'clue' | 'character' | 'event') => {
    if (kind === 'clue') return 'bg-[#F8ECD0] border-[#8A5A2B]/65 text-[#4A2E14]';
    if (kind === 'character') return 'bg-[#DCE8D1] border-[#426630]/65 text-[#233A19]';
    return 'bg-[#F3DDD4] border-[#96422C]/65 text-[#4D1E13]';
  };

  return (
    <div
      onClick={() => setActiveModal(null)}
      className="fixed inset-0 z-50 bg-[#251C14]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Detective Mystery Board"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col pondfolk-panel rounded-2xl p-5 sm:p-6 space-y-4 overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 pb-3 border-b pondfolk-rule">
          <div>
            <p className="text-xs font-medium text-[#9D4A32]">
              Jasbean’s Mystery Corkboard · {solvedDeductions.length}/{DETECTIVE_DEDUCTIONS.length} Deductions Solved
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#2C2119]">
              Detective Board
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close detective board"
            className="w-8 h-8 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#2C2119] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#5A4634]">
          {selectedNode
            ? `String pinned on “${selectedNode.label}” — click another card to tie or untie red twine.`
            : 'Click any two cards to pin red twine between clues, characters, and suspicious village events.'}
        </p>

        {/* Interactive Corkboard with Curved SVG Twine Strings */}
        <div className="relative w-full h-[310px] sm:h-[340px] rounded-xl border-2 border-[#4A3828]/55 bg-[radial-gradient(circle_at_30%_25%,#B58C5A,#8E683E_75%,#6D4D2B)] shadow-inner overflow-hidden select-none">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {detectiveEdges.map((key) => {
              const [aId, bId] = key.split('::');
              const a = DETECTIVE_NODES.find((n) => n.id === aId);
              const b = DETECTIVE_NODES.find((n) => n.id === bId);
              if (!a || !b) return null;
              const isSolvedEdge = DETECTIVE_DEDUCTIONS.some(
                (d) => makeEdgeKey(d.pair[0], d.pair[1]) === key
              );
              const midX = (a.xPct + b.xPct) / 2;
              const midY = (a.yPct + b.yPct) / 2 + 5;
              return (
                <path
                  key={key}
                  d={`M ${a.xPct} ${a.yPct} Q ${midX} ${midY} ${b.xPct} ${b.yPct}`}
                  fill="none"
                  stroke={isSolvedEdge ? '#F4C95D' : '#C93A2B'}
                  strokeWidth={isSolvedEdge ? '1.1' : '0.8'}
                  strokeLinecap="round"
                  opacity="0.92"
                />
              );
            })}
          </svg>

          {DETECTIVE_NODES.map((node) => {
            const isSelected = selectedNodeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleNodeClick(node.id)}
                style={{ left: `${node.xPct}%`, top: `${node.yPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-28 sm:w-32 p-2 rounded-lg border-2 text-left cursor-pointer transition-all shadow-md ${kindColor(
                  node.kind
                )} ${
                  isSelected
                    ? 'scale-110 ring-2 ring-[#FFE082] z-20'
                    : 'hover:scale-105 z-10'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-[9px] uppercase tracking-wide opacity-70 font-semibold">
                    {node.kind}
                  </span>
                  <Pin className="w-3 h-3 text-[#B63A2B] shrink-0" />
                </div>
                <div className="font-serif text-[11px] sm:text-xs font-bold leading-tight">
                  {node.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Card Note or Solved Deductions Ledger */}
        {selectedNode && (
          <div className="p-3 rounded-xl pondfolk-parchment-card flex items-center gap-2.5 text-xs text-[#3F2F21]">
            <Sparkles className="w-4 h-4 text-[#C28A22] shrink-0" />
            <span>
              <strong>{selectedNode.label}:</strong> {selectedNode.note}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DETECTIVE_DEDUCTIONS.map((ded) => {
            const solved = solvedDeductions.includes(ded.id);
            return (
              <div
                key={ded.id}
                className={`p-3 rounded-xl border text-xs transition-colors ${
                  solved
                    ? 'bg-[#DCE8CE]/80 border-[#4E7532]/45 text-[#233A19]'
                    : 'bg-[#FAF3E3]/75 border-[#4A3828]/18 text-[#6A533E]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-serif font-bold text-[13px]">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      solved ? 'text-[#4E7532]' : 'text-[#A08A72]'
                    }`}
                  />
                  <span>{solved ? ded.title : 'Unsolved Connection'}</span>
                </div>
                <p className="mt-1 leading-snug">
                  {solved ? ded.reveal : 'Try linking clues, frogs, and events with red twine.'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
