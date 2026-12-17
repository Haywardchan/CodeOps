import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface ArenaSolveRecord {
  solvedAt: number;
  bestTimeSec?: number;
  bigOPassed?: boolean;
}

export interface ProgressState {
  guidedStepsCompleted: Record<string, number>;
  guidedSolved: Record<string, boolean>;
  arenaSolved: Record<string, ArenaSolveRecord>;
  userDrafts: Record<string, string>;
  umpireChecked: Record<string, Record<string, boolean>>;
  templatesDrilled: Record<string, number>;
}

const STORAGE_KEY = 'codeops_progress_v1';
const LEGACY_STORAGE_KEY = 'algoforge_progress_v1';

const DEFAULT_PROGRESS: ProgressState = {
  guidedStepsCompleted: {},
  guidedSolved: {},
  arenaSolved: {},
  userDrafts: {},
  umpireChecked: {},
  templatesDrilled: {},
};

function loadProgress(): ProgressState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      guidedStepsCompleted: parsed.guidedStepsCompleted ?? {},
      guidedSolved: parsed.guidedSolved ?? {},
      arenaSolved: parsed.arenaSolved ?? {},
      userDrafts: parsed.userDrafts ?? {},
      umpireChecked: parsed.umpireChecked ?? {},
      templatesDrilled: parsed.templatesDrilled ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

interface ProgressContextValue {
  progress: ProgressState;
  markGuidedStepCompleted: (slug: string, stepCountUnlocked: number, totalSteps: number) => void;
  resetGuidedProgress: (slug: string) => void;
  markArenaSolved: (slug: string, elapsedSec?: number) => void;
  markBigOPassed: (slug: string) => void;
  saveUserDraft: (slug: string, code: string) => void;
  toggleUmpireCheck: (slug: string, itemKey: string) => void;
  incrementTemplateDrill: (templateId: string) => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => boolean;
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }, [progress]);

  const markGuidedStepCompleted = useCallback(
    (slug: string, stepCountUnlocked: number, totalSteps: number) => {
      setProgress((prev) => {
        const current = prev.guidedStepsCompleted[slug] ?? 0;
        const nextVal = Math.max(current, stepCountUnlocked);
        const isDone = nextVal >= totalSteps;
        return {
          ...prev,
          guidedStepsCompleted: { ...prev.guidedStepsCompleted, [slug]: nextVal },
          guidedSolved: isDone ? { ...prev.guidedSolved, [slug]: true } : prev.guidedSolved,
        };
      });
    },
    []
  );

  const resetGuidedProgress = useCallback((slug: string) => {
    setProgress((prev) => {
      const nextSteps = { ...prev.guidedStepsCompleted };
      const nextSolved = { ...prev.guidedSolved };
      delete nextSteps[slug];
      delete nextSolved[slug];
      return { ...prev, guidedStepsCompleted: nextSteps, guidedSolved: nextSolved };
    });
  }, []);

  const markArenaSolved = useCallback((slug: string, elapsedSec?: number) => {
    setProgress((prev) => {
      const existing = prev.arenaSolved[slug];
      const bestTimeSec =
        elapsedSec !== undefined
          ? existing?.bestTimeSec !== undefined
            ? Math.min(existing.bestTimeSec, elapsedSec)
            : elapsedSec
          : existing?.bestTimeSec;
      return {
        ...prev,
        arenaSolved: {
          ...prev.arenaSolved,
          [slug]: {
            solvedAt: Date.now(),
            bestTimeSec,
            bigOPassed: existing?.bigOPassed ?? false,
          },
        },
      };
    });
  }, []);

  const markBigOPassed = useCallback((slug: string) => {
    setProgress((prev) => {
      const existing = prev.arenaSolved[slug];
      return {
        ...prev,
        arenaSolved: {
          ...prev.arenaSolved,
          [slug]: {
            solvedAt: existing?.solvedAt ?? Date.now(),
            bestTimeSec: existing?.bestTimeSec,
            bigOPassed: true,
          },
        },
      };
    });
  }, []);

  const saveUserDraft = useCallback((slug: string, code: string) => {
    setProgress((prev) => ({
      ...prev,
      userDrafts: { ...prev.userDrafts, [slug]: code },
    }));
  }, []);

  const toggleUmpireCheck = useCallback((slug: string, itemKey: string) => {
    setProgress((prev) => {
      const existing = prev.umpireChecked[slug] ?? {};
      return {
        ...prev,
        umpireChecked: {
          ...prev.umpireChecked,
          [slug]: { ...existing, [itemKey]: !existing[itemKey] },
        },
      };
    });
  }, []);

  const incrementTemplateDrill = useCallback((templateId: string) => {
    setProgress((prev) => ({
      ...prev,
      templatesDrilled: {
        ...prev.templatesDrilled,
        [templateId]: (prev.templatesDrilled[templateId] ?? 0) + 1,
      },
    }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importProgressJson = useCallback((raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      if (!parsed || typeof parsed !== 'object') return false;
      setProgress({
        guidedStepsCompleted: parsed.guidedStepsCompleted ?? {},
        guidedSolved: parsed.guidedSolved ?? {},
        arenaSolved: parsed.arenaSolved ?? {},
        userDrafts: parsed.userDrafts ?? {},
        umpireChecked: parsed.umpireChecked ?? {},
        templatesDrilled: parsed.templatesDrilled ?? {},
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return React.createElement(
    ProgressContext.Provider,
    {
      value: {
        progress,
        markGuidedStepCompleted,
        resetGuidedProgress,
        markArenaSolved,
        markBigOPassed,
        saveUserDraft,
        toggleUmpireCheck,
        incrementTemplateDrill,
        exportProgressJson,
        importProgressJson,
        resetAllProgress,
      },
    },
    children
  );
};

export function useProgressStore(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgressStore must be used inside ProgressProvider');
  return ctx;
}
