import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useGameState } from '../../context/GameStateContext';
import { STORYLINE_ACTS, StoryActDef } from './storylineActs';

const STORY_KEY = 'pondos_story_acts_v1';

interface SavedStoryState {
  currentAct: number; // 1..8
  completedSteps: string[];
  unlockedCaseIds: string[];
}

interface PondStoryContextValue extends SavedStoryState {
  actDef: StoryActDef;
  setAct: (actNum: number) => void;
  advanceAct: () => void;
  completeStep: (stepId: string, title?: string, detail?: string) => void;
  unlockCase: (caseId: string, title?: string) => void;
  isCaseUnlocked: (caseId: string) => boolean;
  isLocationHighlighted: (locId: string) => boolean;
}

const PondStoryContext = createContext<PondStoryContextValue | null>(null);

export const PondStoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { storyBeat, setStoryBeat, pushToast } = useGameState();

  const [state, setState] = useState<SavedStoryState>(() => {
    try {
      const raw = window.localStorage.getItem(STORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          currentAct: typeof parsed.currentAct === 'number' ? Math.max(1, Math.min(8, parsed.currentAct)) : 1,
          completedSteps: Array.isArray(parsed.completedSteps) ? parsed.completedSteps : [],
          unlockedCaseIds: Array.isArray(parsed.unlockedCaseIds)
            ? parsed.unlockedCaseIds
            : ['case_001'],
        };
      }
    } catch {
      // Ignore storage error
    }
    return {
      currentAct: 1,
      completedSteps: [],
      unlockedCaseIds: ['case_001'],
    };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORY_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage error
    }
  }, [state]);

  const actDef = useMemo(
    () => STORYLINE_ACTS.find((a) => a.act === state.currentAct) || STORYLINE_ACTS[0],
    [state.currentAct]
  );

  const setAct = (actNum: number) => {
    const clamped = Math.max(1, Math.min(8, actNum));
    const target = STORYLINE_ACTS.find((a) => a.act === clamped) || STORYLINE_ACTS[0];
    setState((prev) => ({
      ...prev,
      currentAct: clamped,
      unlockedCaseIds: target.caseUnlock
        ? Array.from(new Set([...prev.unlockedCaseIds, target.caseUnlock]))
        : prev.unlockedCaseIds,
    }));
    if (storyBeat < target.minStoryBeat) {
      setStoryBeat(target.minStoryBeat);
    }
    pushToast(`${target.code}: ${target.title}`, target.objective);
  };

  const advanceAct = () => {
    if (state.currentAct < 8) {
      setAct(state.currentAct + 1);
    }
  };

  const completeStep = (stepId: string, title?: string, detail?: string) => {
    let added = false;
    setState((prev) => {
      if (prev.completedSteps.includes(stepId)) return prev;
      added = true;
      return { ...prev, completedSteps: [...prev.completedSteps, stepId] };
    });
    if (added && title) {
      pushToast(title, detail || 'Storyline updated across PondOS.');
    }
  };

  const unlockCase = (caseId: string, title?: string) => {
    let added = false;
    setState((prev) => {
      if (prev.unlockedCaseIds.includes(caseId)) return prev;
      added = true;
      return { ...prev, unlockedCaseIds: [...prev.unlockedCaseIds, caseId] };
    });
    if (added && title) {
      pushToast('New Detective File Unlocked!', title);
    }
  };

  const isCaseUnlocked = (caseId: string) =>
    state.unlockedCaseIds.includes(caseId) ||
    (caseId === 'case_007' && state.currentAct >= 7);

  const isLocationHighlighted = (locId: string) =>
    actDef.highlightLocationIds.includes(locId);

  return (
    <PondStoryContext.Provider
      value={{
        ...state,
        actDef,
        setAct,
        advanceAct,
        completeStep,
        unlockCase,
        isCaseUnlocked,
        isLocationHighlighted,
      }}
    >
      {children}
    </PondStoryContext.Provider>
  );
};

export function usePondStory(): PondStoryContextValue {
  const ctx = useContext(PondStoryContext);
  if (!ctx) throw new Error('usePondStory must be used inside PondStoryProvider');
  return ctx;
}
