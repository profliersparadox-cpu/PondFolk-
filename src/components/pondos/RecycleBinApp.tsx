import React, { useState } from 'react';
import { Trash2, Pin, RotateCcw, Sparkles, Lock } from 'lucide-react';
import { OpenAppFn } from './types';
import { usePondEvidence } from './PondEvidenceContext';
import { usePondMailAch } from './PondMailAchContext';
import { useGameState } from '../../context/GameStateContext';

interface TrashNote {
  id: string;
  title: string;
  author: string;
  date: string;
  body: string;
  canPin?: boolean;
}

const CRUMPLED_NOTES: TrashNote[] = [
  {
    id: 'trash_cake_draft',
    title: 'Crossed-Out Cake Sketch',
    author: 'Bramble',
    date: 'Tossed Tuesday',
    body: '“Attempt #1: Turnip & Moss Frosting — vetoed immediately by Shibibble. Attempt #2: Three-tier Blackberry & Honey! Hide this slip before they check the bin!”',
    canPin: true,
  },
  {
    id: 'trash_atharbo_speech',
    title: 'Atharbo’s Practice Toast',
    author: 'Atharbo',
    date: 'Tossed Wednesday',
    body: '“Welcome to a completely ordinary, definitely-not-a-birthday gathering! Please ignore the confetti in my sleeve.”',
    canPin: true,
  },
  {
    id: 'trash_ishnoodle_score',
    title: 'Damp Cricket Doodle',
    author: 'Ishnoodle',
    date: 'Tossed Yesterday',
    body: 'A rough sketch of a buttercup hedge with six arrows pointing over the top and the word “SIX!!” underlined four times.',
  },
  {
    id: 'trash_yoda_map',
    title: 'Ripped Corner of Old Trail Note',
    author: 'Yoda',
    date: 'Tossed Day 01',
    body: '“Remind everyone: leave the key under the geranium, fold Boat #01 neatly, and smile like nothing secret is happening.”',
    canPin: true,
  },
];

export const RecycleBinApp: React.FC<{ onOpenApp: OpenAppFn }> = ({ onOpenApp }) => {
  const { pinEvidence, hasEvidence } = usePondEvidence();
  const { pushToast } = useGameState();
  const [selected, setSelected] = useState<TrashNote>(CRUMPLED_NOTES[0]);
  const [cleared, setCleared] = useState(false);

  return (
    <div className="flex flex-col h-full min-h-[360px] bg-[#EFE6D4]">
      <div className="shrink-0 px-4 py-2.5 bg-[#5A4938] text-[#FAF1D8] border-b border-[#382C21] flex items-center justify-between gap-2">
        <span className="font-serif font-bold text-sm inline-flex items-center gap-1.5">
          <Trash2 className="w-4 h-4 text-[#E7C87E]" />
          Wastepaper Basket · {cleared ? 0 : CRUMPLED_NOTES.length} crumpled slip(s)
        </span>
        <button
          type="button"
          onClick={() => {
            setCleared((v) => !v);
            pushToast(
              cleared ? 'Basket Restored!' : 'Tidied Up',
              cleared ? 'Those suspicious doodles slipped right back inside.' : 'Click again anytime to rummage back through.'
            );
          }}
          className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#705B46] hover:bg-[#826A52] inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> {cleared ? 'Restore Slips' : 'Empty Basket'}
        </button>
      </div>

      {cleared ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
          <Trash2 className="w-8 h-8 text-[#8C7A63]" />
          <p className="font-serif italic text-sm text-[#5A4430]">
            The wicker basket is spotless… though faint glitter lingers at the bottom.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col sm:flex-row min-h-0">
          <aside className="w-full sm:w-[210px] shrink-0 bg-[#E6DAC2] border-b sm:border-b-0 sm:border-r border-[#4A3828]/20 p-2.5 space-y-1.5 overflow-y-auto">
            {CRUMPLED_NOTES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelected(n)}
                className={`w-full text-left p-2.5 rounded-lg border cursor-pointer transition-colors ${
                  selected.id === n.id
                    ? 'bg-[#FFFBF0] border-[#6B5844] shadow-xs'
                    : 'bg-[#F5EBD8]/75 border-[#4A3828]/15 hover:bg-[#FFF9EB]'
                }`}
              >
                <div className="font-serif font-bold text-xs text-[#2C2119] truncate">{n.title}</div>
                <div className="text-[10px] font-mono text-[#6A533E]">{n.author} · {n.date}</div>
              </button>
            ))}
          </aside>

          <div className="flex-1 p-5 flex flex-col gap-4 overflow-y-auto">
            <div className="p-5 rounded-lg bg-[#FFFBF2] border border-dashed border-[#6B5844]/45 shadow-sm space-y-2 -rotate-[0.4deg]">
              <div className="text-[10px] font-mono uppercase text-[#7A634C]">
                Discarded Note · {selected.author}
              </div>
              <h3 className="font-serif font-bold text-lg text-[#2C2119]">{selected.title}</h3>
              <p className="font-hand text-2xl text-[#3B2B1E] leading-snug">{selected.body}</p>
            </div>

            {selected.canPin && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    pinEvidence({
                      id: `bin_${selected.id}`,
                      title: `Trash Slip: ${selected.title}`,
                      caption: selected.body,
                      sourceApp: 'recycle_bin',
                      sourceLabel: 'Wastepaper Basket',
                      category: 'Detective',
                      investigation: 'birthday',
                    })
                  }
                  className="pondfolk-btn-honey px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                >
                  <Pin className="w-3.5 h-3.5" />
                  {hasEvidence(`bin_${selected.id}`) ? 'Pinned to Board!' : 'Rescue & Pin to Board'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenApp('bulletin')}
                  className="pondfolk-btn-parchment px-3 py-1.5 text-xs"
                >
                  Open Bulletin Board
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const SuspiciousDraftsFolderApp: React.FC<{ onOpenApp: OpenAppFn }> = ({ onOpenApp }) => {
  const { pinEvidence, hasEvidence } = usePondEvidence();
  const { recordDraftsOpened } = usePondMailAch();

  React.useEffect(() => {
    recordDraftsOpened();
  }, [recordDraftsOpened]);

  return (
    <div className="h-full overflow-y-auto p-5 bg-[#F5E9E0] space-y-4">
      <div className="p-3.5 rounded-xl bg-[#FDF2D2] border border-[#B07228]/45 flex items-center gap-2.5">
        <Sparkles className="w-5 h-5 text-[#9A3D2F] shrink-0" />
        <div>
          <h3 className="font-serif font-bold text-sm text-[#2C2119]">
            Newly Unlocked Folder · Late-Night Drafts
          </h3>
          <p className="text-[11px] text-[#5A4430]">
            Appeared automatically as your investigation heated up across PondFolk.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            id: 'draft_bunting_count',
            title: 'Bunting Measurements.txt',
            body: '“Need 48 yards of gold marigold ribbon between the willow arch and the fern thicket. Keep Atharbo off the top rung!”',
          },
          {
            id: 'draft_guest_roll',
            title: 'Secret_Guest_Roll.doc',
            body: '“Yoda ✓, Shibibble ✓, Ishnoodle ✓, Atharbo ✓, Jasbean ✓, Ashitella ✓ — nobody breathe a word until Starlight!”',
          },
        ].map((d) => (
          <div key={d.id} className="p-4 rounded-xl bg-[#FFFBF2] border border-[#8B3E30]/35 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-[#8B3E30]">
              <span className="inline-flex items-center gap-1"><Lock className="w-3 h-3" /> {d.title}</span>
            </div>
            <p className="font-hand text-xl text-[#2C2119] leading-snug">{d.body}</p>
            <button
              type="button"
              onClick={() =>
                pinEvidence({
                  id: `draft_${d.id}`,
                  title: `Late Draft: ${d.title}`,
                  caption: d.body,
                  sourceApp: 'folder_act6_secrets',
                  sourceLabel: 'Suspicious Drafts',
                  category: 'Detective',
                  investigation: 'suspicious',
                })
              }
              className="pondfolk-btn-honey px-3 py-1 text-[11px] inline-flex items-center gap-1"
            >
              <Pin className="w-3 h-3" /> {hasEvidence(`draft_${d.id}`) ? 'Pinned ✓' : 'Pin to Board'}
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onOpenApp('bulletin')}
        className="pondfolk-btn-moss px-4 py-2 text-xs"
      >
        Connect Inside The Bulletin Board →
      </button>
    </div>
  );
};
