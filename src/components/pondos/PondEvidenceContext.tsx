import React, { createContext, useContext, useEffect, useState } from 'react';
import { ImageAssetKey } from '../../data/imageAssets';
import { useGameState } from '../../context/GameStateContext';
import { PondAppId } from './types';
import { PINNED_BOARD_KEY, PinnedMailItem } from './apps/postboxData';

export type EvidenceCategory =
  | 'PondMap'
  | 'Postbox'
  | 'Gazette'
  | 'Library'
  | 'Detective'
  | 'Workshop'
  | 'Residents'
  | 'Events';

export type InvestigationGroup =
  | 'celebration'
  | 'shububble'
  | 'suspicious'
  | 'birthday';

export interface BoardEvidenceCard {
  id: string;
  title: string;
  caption: string;
  sourceApp: PondAppId;
  sourceLabel: string;
  category: EvidenceCategory;
  investigation: InvestigationGroup;
  imageAsset?: ImageAssetKey;
  x: number;
  y: number;
  pinnedAt: string;
}

export interface BoardStringLink {
  id: string;
  a: string;
  b: string;
  solved?: boolean;
  label?: string;
}

export interface BoardStickyNote {
  id: string;
  text: string;
  x: number;
  y: number;
  color: '#FDF2A8' | '#F7D8CE' | '#D8EBCD' | '#D5E8ED';
  status: 'unresolved' | 'confirmed' | 'disproved';
  investigation: InvestigationGroup;
}

export interface CanonicalTheory {
  id: string;
  title: string;
  pair: [string, string];
  reveal: string;
}

export const BOARD_CANONICAL_THEORIES: CanonicalTheory[] = [
  {
    id: 'th_ink_boat',
    title: 'The Paper-Boat Author',
    pair: ['ev_teal_ink', 'ev_yoda_boat'],
    reveal: 'The blue-green ink matches Yoda’s fountain bottle—every paper boat was carefully folded as a breadcrumb for you.',
  },
  {
    id: 'th_arch_shu',
    title: 'The Quiet Builder',
    pair: ['ev_bridge_peg', 'ev_willow_arch'],
    reveal: 'Shibibble personally built PondFolk’s original lantern arch and quietly mended every bridge plank.',
  },
  {
    id: 'th_ribbon_glade',
    title: 'The North-East Clearing',
    pair: ['ev_gold_bunting', 'ev_cake_flour'],
    reveal: 'Marigold bunting and blackberry cake flour lead straight past the Forgotten Pond to a secret celebration.',
  },
];

const STARTER_EVIDENCE: BoardEvidenceCard[] = [
  {
    id: 'ev_yoda_boat',
    title: 'Boat #01 · Biscuit Cotton Note',
    caption: 'Folded cream paper boat waiting beside your cottage lane—asking how Biscuit Cotton was!',
    sourceApp: 'postbox',
    sourceLabel: 'Postbox',
    category: 'Postbox',
    investigation: 'celebration',
    imageAsset: 'pondfolkPaperBoatPond',
    x: 110,
    y: 95,
    pinnedAt: 'Task 01',
  },
  {
    id: 'ev_teal_ink',
    title: 'Blue-Green Ink Sample',
    caption: 'Slanted teal nib writing found on the unmarked envelope in Postbox.',
    sourceApp: 'postbox',
    sourceLabel: 'Postbox',
    category: 'Postbox',
    investigation: 'celebration',
    imageAsset: 'pondfolkSunsetLookout',
    x: 340,
    y: 95,
    pinnedAt: 'Task 01',
  },
];

const STARTER_NOTES: BoardStickyNote[] = [
  {
    id: 'note_welcome',
    text: 'Start with Boat #01 + Blue-Green Ink! Pin more clues as each Task unfolds.',
    x: 80,
    y: 340,
    color: '#FDF2A8',
    status: 'unresolved',
    investigation: 'celebration',
  },
];

const STORAGE_KEY = 'pondos_board_v2';

interface SavedBoardData {
  evidence: BoardEvidenceCard[];
  strings: BoardStringLink[];
  stickyNotes: BoardStickyNote[];
  solvedTheories: string[];
}

interface PondEvidenceContextValue extends SavedBoardData {
  pinEvidence: (
    item: Omit<BoardEvidenceCard, 'x' | 'y' | 'pinnedAt'> & { x?: number; y?: number }
  ) => boolean;
  hasEvidence: (id: string) => boolean;
  moveEvidence: (id: string, x: number, y: number) => void;
  removeEvidence: (id: string) => void;
  toggleString: (a: string, b: string) => void;
  addStickyNote: (text: string, color: BoardStickyNote['color'], investigation: InvestigationGroup) => void;
  updateStickyStatus: (id: string, status: BoardStickyNote['status']) => void;
  moveStickyNote: (id: string, x: number, y: number) => void;
  deleteStickyNote: (id: string) => void;
}

const PondEvidenceContext = createContext<PondEvidenceContextValue | null>(null);

const makeLinkId = (a: string, b: string) => [a, b].sort().join('__');

export const PondEvidenceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pushToast, unlockCollectible } = useGameState();

  const [state, setState] = useState<SavedBoardData>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.evidence)) {
          return {
            evidence: parsed.evidence,
            strings: Array.isArray(parsed.strings) ? parsed.strings : [],
            stickyNotes: Array.isArray(parsed.stickyNotes) ? parsed.stickyNotes : STARTER_NOTES,
            solvedTheories: Array.isArray(parsed.solvedTheories) ? parsed.solvedTheories : [],
          };
        }
      }
      // Migrate any previously pinned items from Postbox/Gazette
      const legacyRaw = window.localStorage.getItem(PINNED_BOARD_KEY);
      const legacy: PinnedMailItem[] = legacyRaw ? JSON.parse(legacyRaw) : [];
      const migrated: BoardEvidenceCard[] = Array.isArray(legacy)
        ? legacy.map((p, idx) => ({
            id: p.id,
            title: p.title,
            caption: p.caption,
            sourceApp: p.senderName.includes('Gazette') ? 'gazette' : 'postbox',
            sourceLabel: p.senderName,
            category: p.senderName.includes('Gazette') ? 'Gazette' : 'Postbox',
            investigation: 'celebration',
            imageAsset: p.imageAsset,
            x: 130 + (idx % 4) * 190,
            y: 190 + Math.floor(idx / 4) * 140,
            pinnedAt: p.pinnedAt,
          }))
        : [];
      return {
        evidence: [...STARTER_EVIDENCE, ...migrated],
        strings: [],
        stickyNotes: STARTER_NOTES,
        solvedTheories: [],
      };
    } catch {
      return {
        evidence: STARTER_EVIDENCE,
        strings: [],
        stickyNotes: STARTER_NOTES,
        solvedTheories: [],
      };
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const pinEvidence: PondEvidenceContextValue['pinEvidence'] = (item) => {
    let added = false;
    setState((prev) => {
      if (prev.evidence.some((e) => e.id === item.id)) return prev;
      added = true;
      const idx = prev.evidence.length;
      const nx = item.x ?? 100 + ((idx * 175) % 680);
      const ny = item.y ?? 100 + ((Math.floor(idx / 4) * 145) % 340);
      const card: BoardEvidenceCard = {
        ...item,
        x: nx,
        y: ny,
        pinnedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      return {
        ...prev,
        evidence: [...prev.evidence, card],
      };
    });
    if (added) {
      pushToast('Pinned to Bulletin Board!', `“${item.title}” added from ${item.sourceLabel}.`);
    }
    // Keep legacy key mirrored for any older view
    try {
      const raw = window.localStorage.getItem(PINNED_BOARD_KEY);
      const arr: PinnedMailItem[] = raw ? JSON.parse(raw) : [];
      if (!arr.some((x) => x.id === item.id)) {
        window.localStorage.setItem(
          PINNED_BOARD_KEY,
          JSON.stringify([
            {
              id: item.id,
              letterId: item.id,
              senderName: item.sourceLabel,
              title: item.title,
              caption: item.caption,
              imageAsset: item.imageAsset,
              pinnedAt: new Date().toLocaleDateString(),
            },
            ...arr,
          ])
        );
      }
    } catch {
      // Ignore
    }
    return added;
  };

  const hasEvidence = (id: string) => state.evidence.some((e) => e.id === id);

  const moveEvidence = (id: string, x: number, y: number) => {
    setState((prev) => ({
      ...prev,
      evidence: prev.evidence.map((e) =>
        e.id === id ? { ...e, x: Math.max(12, x), y: Math.max(12, y) } : e
      ),
    }));
  };

  const removeEvidence = (id: string) => {
    setState((prev) => ({
      ...prev,
      evidence: prev.evidence.filter((e) => e.id !== id),
      strings: prev.strings.filter((s) => s.a !== id && s.b !== id),
    }));
  };

  const toggleString = (a: string, b: string) => {
    if (a === b) return;
    const id = makeLinkId(a, b);
    setState((prev) => {
      const exists = prev.strings.some((s) => s.id === id);
      if (exists) {
        return { ...prev, strings: prev.strings.filter((s) => s.id !== id) };
      }
      const match = BOARD_CANONICAL_THEORIES.find((t) => makeLinkId(t.pair[0], t.pair[1]) === id);
      const nextSolved =
        match && !prev.solvedTheories.includes(match.id)
          ? [...prev.solvedTheories, match.id]
          : prev.solvedTheories;
      if (match && !prev.solvedTheories.includes(match.id)) {
        pushToast(`Theory Confirmed: ${match.title}!`, match.reveal);
        unlockCollectible('stamp_detective');
      }
      return {
        ...prev,
        strings: [...prev.strings, { id, a, b, solved: Boolean(match), label: match?.title }],
        solvedTheories: nextSolved,
      };
    });
  };

  const addStickyNote = (
    text: string,
    color: BoardStickyNote['color'],
    investigation: InvestigationGroup
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      stickyNotes: [
        ...prev.stickyNotes,
        {
          id: `note_${Date.now()}`,
          text: trimmed,
          x: 120 + ((prev.stickyNotes.length * 70) % 440),
          y: 380 + ((prev.stickyNotes.length * 35) % 120),
          color,
          status: 'unresolved',
          investigation,
        },
      ],
    }));
    pushToast('Sticky Note Pinned', 'Added to your Bulletin Board theories.');
  };

  const updateStickyStatus = (id: string, status: BoardStickyNote['status']) => {
    setState((prev) => ({
      ...prev,
      stickyNotes: prev.stickyNotes.map((n) => (n.id === id ? { ...n, status } : n)),
    }));
  };

  const moveStickyNote = (id: string, x: number, y: number) => {
    setState((prev) => ({
      ...prev,
      stickyNotes: prev.stickyNotes.map((n) =>
        n.id === id ? { ...n, x: Math.max(12, x), y: Math.max(12, y) } : n
      ),
    }));
  };

  const deleteStickyNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      stickyNotes: prev.stickyNotes.filter((n) => n.id !== id),
    }));
  };

  return (
    <PondEvidenceContext.Provider
      value={{
        ...state,
        pinEvidence,
        hasEvidence,
        moveEvidence,
        removeEvidence,
        toggleString,
        addStickyNote,
        updateStickyStatus,
        moveStickyNote,
        deleteStickyNote,
      }}
    >
      {children}
    </PondEvidenceContext.Provider>
  );
};

export function usePondEvidence(): PondEvidenceContextValue {
  const ctx = useContext(PondEvidenceContext);
  if (!ctx) throw new Error('usePondEvidence must be used inside PondEvidenceProvider');
  return ctx;
}
