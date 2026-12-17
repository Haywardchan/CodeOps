import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  HelpCircle,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { Problem, ValidateStepResponse } from '../../types/dsa';
import { getCanonicalSolution } from '../../types/dsa';
import { PythonEditor } from '../editor/PythonEditor';
import { pythonEngine } from '../../services/pythonEngine';
import { useProgressStore } from '../../store/useProgressStore';

interface GuidedBuilderPanelProps {
  problem: Problem;
  onCodeTraceReady: (code: string) => void;
}

export const GuidedBuilderPanel: React.FC<GuidedBuilderPanelProps> = ({
  problem,
  onCodeTraceReady,
}) => {
  const { progress, markGuidedStepCompleted, resetGuidedProgress } = useProgressStore();
  const totalSteps = problem.guidedSteps.length;
  const unlockedCount = Math.min(
    progress.guidedStepsCompleted[problem.slug] ?? 0,
    totalSteps
  );
  const allCompleted = unlockedCount >= totalSteps;

  const activeStepIdx = allCompleted ? totalSteps - 1 : unlockedCount;
  const activeStep = problem.guidedSteps[activeStepIdx];

  const [stepInput, setStepInput] = useState('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<ValidateStepResponse | null>(null);

  useEffect(() => {
    setStepInput('');
    setHintLevel(0);
    setFeedback(null);
  }, [problem.slug, activeStepIdx]);

  const indentMatch = activeStep?.canonicalCode.match(/^(\s+)/);
  const targetIndentSpaces = indentMatch ? indentMatch[1].length : 8;

  const handleCheckStep = async () => {
    if (!activeStep) return;
    setChecking(true);
    setFeedback(null);
    try {
      const prevCodes = problem.guidedSteps.slice(0, activeStepIdx).map((s) => s.canonicalCode);
      const remCodes = problem.guidedSteps.slice(activeStepIdx + 1).map((s) => s.canonicalCode);
      const res = await pythonEngine.validateStep({
        functionHeader: problem.functionHeader,
        previousStepsCodes: prevCodes,
        userStepCode: stepInput,
        remainingStepsCodes: remCodes,
        targetIndentSpaces,
        canonicalStepCode: activeStep.canonicalCode,
        runnerConfig: problem.runnerConfig,
        testCases: problem.testCases,
      });
      setFeedback(res);
      if (res.passed) {
        markGuidedStepCompleted(problem.slug, activeStepIdx + 1, totalSteps);
        onCodeTraceReady(res.assembledCode);
      }
    } catch (err) {
      setFeedback({
        passed: false,
        assembledCode: '',
        results: [],
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setChecking(false);
    }
  };

  const handleRevealStep = () => {
    if (!activeStep) return;
    const dedented = activeStep.canonicalCode
      .split('\n')
      .map((ln) => (ln.startsWith(' '.repeat(targetIndentSpaces)) ? ln.slice(targetIndentSpaces) : ln.trimStart()))
      .join('\n');
    setStepInput(dedented);
  };

  const handleLoadSkeleton = () => {
    if (!activeStep) return;
    setHintLevel(2);
    setStepInput(activeStep.skeletonCode);
  };

  const lockedPrefixCode = [
    problem.functionHeader,
    ...problem.guidedSteps.slice(0, unlockedCount).map((s) => s.canonicalCode),
  ].join('\n');

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      {/* Step Progress Header */}
      <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-semibold text-slate-200">
            Step {Math.min(unlockedCount + 1, totalSteps)} of {totalSteps}
          </span>
          <div className="flex gap-1">
            {problem.guidedSteps.map((s, idx) => (
              <span
                key={s.id}
                className={`h-2 w-6 rounded-full ${
                  idx < unlockedCount
                    ? 'bg-emerald-400'
                    : idx === activeStepIdx && !allCompleted
                    ? 'bg-sky-400'
                    : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => resetGuidedProgress(problem.slug)}
          className="flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Assembled Code So Far */}
      <div className="rounded-lg border border-slate-800 bg-[#0b101b]">
        <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5 font-mono">
            <Lock className="h-3 w-3 text-emerald-400" />
            Completed Solution Blocks ({unlockedCount}/{totalSteps})
          </span>
          {allCompleted && (
            <button
              type="button"
              onClick={() => onCodeTraceReady(getCanonicalSolution(problem))}
              className="flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300 hover:bg-emerald-500/30"
            >
              <Play className="h-3 w-3" /> Trace Full Solution
            </button>
          )}
        </div>
        <PythonEditor value={lockedPrefixCode} readOnly minHeight="80px" />
      </div>

      {/* Completion Banner OR Active Teach & Ask Card */}
      {allCompleted ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            All {totalSteps} steps mastered!
          </div>
          <p className="mt-1 text-xs text-slate-300">
            You built the complete Python solution step-by-step. Switch to{' '}
            <strong className="text-white">Livecoding Arena</strong> to code it from scratch under
            an interview timer!
          </p>
        </div>
      ) : activeStep ? (
        <div className="flex flex-col gap-3 rounded-xl border border-sky-500/35 bg-slate-900/75 p-3.5">
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                Step {activeStepIdx + 1}: {activeStep.title}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{activeStep.explanation}</p>
          </div>

          <div className="rounded-lg border border-indigo-500/30 bg-indigo-950/25 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-300">
              <HelpCircle className="h-3.5 w-3.5" />
              Your Turn — How do we code this step?
            </div>
            <p className="mt-1 text-xs font-medium text-white">{activeStep.askPrompt}</p>
          </div>

          <PythonEditor
            value={stepInput}
            onChange={setStepInput}
            minHeight="110px"
            className="border-sky-500/30"
          />

          {/* Hints */}
          {hintLevel >= 1 && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
              <strong className="text-amber-300">Hint:</strong> {activeStep.hintNudge}
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHintLevel(1)}
                className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-amber-300 hover:bg-slate-700 sm:px-2.5 sm:py-1.5"
              >
                <Lightbulb className="h-3.5 w-3.5" /> Hint
              </button>
              <button
                type="button"
                onClick={handleLoadSkeleton}
                className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700 sm:px-2.5 sm:py-1.5"
              >
                Skeleton
              </button>
              <button
                type="button"
                onClick={handleRevealStep}
                className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700 sm:px-2.5 sm:py-1.5"
              >
                <Eye className="h-3.5 w-3.5" /> Reveal
              </button>
            </div>

            <button
              type="button"
              onClick={handleCheckStep}
              disabled={checking}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-50 sm:w-auto sm:py-1.5"
            >
              {checking ? 'Validating in Python...' : 'Check Step'}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Feedback */}
          {feedback && !feedback.passed && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-2.5 text-xs text-rose-200">
              <div className="font-semibold text-rose-300">Not quite yet:</div>
              {feedback.error && (
                <pre className="mt-1 whitespace-pre-wrap font-mono text-[11px]">{feedback.error}</pre>
              )}
              {feedback.results
                .filter((r) => !r.passed)
                .slice(0, 2)
                .map((r) => (
                  <div key={r.id} className="mt-1 font-mono text-[11px]">
                    {r.label}: {r.error ? r.error : `got ${JSON.stringify(r.actual)}, expected ${JSON.stringify(r.expected)}`}
                  </div>
                ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
