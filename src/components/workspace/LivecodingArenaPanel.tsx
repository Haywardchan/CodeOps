import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileCode2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { Problem, RunTestsResponse } from '../../types/dsa';
import { TEMPLATE_MAP } from '../../data/templates';
import { PythonEditor } from '../editor/PythonEditor';
import { pythonEngine } from '../../services/pythonEngine';
import { useProgressStore } from '../../store/useProgressStore';

interface LivecodingArenaPanelProps {
  problem: Problem;
  activeTraceLine: number | null;
  onVisualizeUserCode: (code: string) => void;
}

const DEFAULT_TIMERS: Record<Problem['difficulty'], number> = {
  Easy: 15 * 60,
  Medium: 25 * 60,
  Hard: 40 * 60,
};

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const LivecodingArenaPanel: React.FC<LivecodingArenaPanelProps> = ({
  problem,
  activeTraceLine,
  onVisualizeUserCode,
}) => {
  const { progress, saveUserDraft, markArenaSolved, markBigOPassed } = useProgressStore();
  const [code, setCode] = useState(progress.userDrafts[problem.slug] ?? problem.starterCode);
  const [running, setRunning] = useState(false);
  const [testResp, setTestResp] = useState<RunTestsResponse | null>(null);

  // Mock Interview Timer
  const initialLimit = DEFAULT_TIMERS[problem.difficulty];
  const [secondsLeft, setSecondsLeft] = useState(initialLimit);
  const [timerRunning, setTimerRunning] = useState(false);

  // Big-O Quiz
  const [selectedComplexity, setSelectedComplexity] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setCode(progress.userDrafts[problem.slug] ?? problem.starterCode);
    setTestResp(null);
    setSecondsLeft(DEFAULT_TIMERS[problem.difficulty]);
    setTimerRunning(false);
    setSelectedComplexity(null);
    setQuizSubmitted(false);
  }, [problem.slug]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    saveUserDraft(problem.slug, next);
  };

  const handleRunTests = async () => {
    setRunning(true);
    setTestResp(null);
    try {
      const res = await pythonEngine.runTests(code, problem.runnerConfig, problem.testCases);
      setTestResp(res);
      if (res.allPassed) {
        const elapsed = timerRunning ? initialLimit - secondsLeft : undefined;
        setTimerRunning(false);
        markArenaSolved(problem.slug, elapsed);
      }
    } catch (err) {
      setTestResp({
        allPassed: false,
        results: [],
        compileError: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setRunning(false);
    }
  };

  const handleInsertTemplate = () => {
    const tpl = TEMPLATE_MAP[problem.templateId];
    if (!tpl) return;
    const commentBlock = tpl.fullCode
      .split('\n')
      .map((ln) => `# ${ln}`)
      .join('\n');
    handleCodeChange(`${commentBlock}\n\n${code}`);
  };

  const correctChoice = problem.umpire.complexityQuizChoices[0];
  const arenaRecord = progress.arenaSolved[problem.slug];

  return (
    <div className="flex h-full flex-col gap-2.5 overflow-y-auto pr-1">
      {/* Arena Header: Timer + Template Helper */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
        <div className="flex items-center gap-2">
          <Clock className={`h-4 w-4 ${secondsLeft < 180 ? 'text-rose-400' : 'text-sky-400'}`} />
          <span className="font-mono text-sm font-bold text-white">{formatTime(secondsLeft)}</span>
          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            {timerRunning ? <Pause className="inline h-3 w-3" /> : <Play className="inline h-3 w-3" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(initialLimit);
            }}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs text-slate-400 hover:text-white"
            title="Reset timer"
          >
            <RotateCcw className="inline h-3 w-3" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleInsertTemplate}
            className="flex items-center gap-1 rounded border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            Insert Template Hint
          </button>
          <button
            type="button"
            onClick={() => handleCodeChange(problem.starterCode)}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-400 hover:text-white"
          >
            Reset Code
          </button>
        </div>
      </div>

      {/* Python Editor */}
      <PythonEditor
        value={code}
        onChange={handleCodeChange}
        activeLine={activeTraceLine}
        minHeight="250px"
      />

      {/* Run & Visualize Buttons */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => onVisualizeUserCode(code)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 sm:py-1.5"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Visualize My Code</span>
        </button>

        <button
          type="button"
          onClick={handleRunTests}
          disabled={running}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 sm:px-4 sm:py-1.5"
        >
          <Play className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {running ? 'Running...' : `Run Tests (${problem.testCases.length})`}
          </span>
        </button>
      </div>

      {/* Test Results */}
      {testResp && (
        <div
          className={`rounded-xl border p-3 ${
            testResp.allPassed
              ? 'border-emerald-500/40 bg-emerald-950/25'
              : 'border-rose-500/40 bg-rose-950/20'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span
              className={`flex items-center gap-1.5 text-xs font-bold ${
                testResp.allPassed ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {testResp.allPassed ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> All Test Cases Passed!
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" /> Some Checks Failed
                </>
              )}
            </span>
            {arenaRecord?.bestTimeSec !== undefined && (
              <span className="font-mono text-[11px] text-slate-400">
                Best: {formatTime(arenaRecord.bestTimeSec)}
              </span>
            )}
          </div>

          {testResp.compileError && (
            <pre className="mb-2 whitespace-pre-wrap rounded bg-black/40 p-2 font-mono text-[11px] text-rose-200">
              {testResp.compileError}
            </pre>
          )}

          <div className="space-y-1.5">
            {testResp.results.map((r) => (
              <div
                key={r.id}
                className="rounded border border-slate-800/80 bg-slate-950/50 px-2.5 py-1.5 font-mono text-[11px]"
              >
                <div className="flex items-center justify-between">
                  <span className={r.passed ? 'text-emerald-300' : 'text-rose-300'}>
                    {r.passed ? '✓' : '✗'} {r.label}
                  </span>
                </div>
                {!r.passed && (
                  <div className="mt-1 text-slate-400">
                    {r.error ? (
                      <span className="text-rose-300">{r.error}</span>
                    ) : (
                      <>
                        actual: <span className="text-rose-200">{JSON.stringify(r.actual)}</span> ·
                        expected:{' '}
                        <span className="text-emerald-200">{JSON.stringify(r.expected)}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Big-O Complexity Quiz (Shown on Solve or Always Expandable) */}
      {(testResp?.allPassed || arenaRecord) && (
        <div className="rounded-xl border border-indigo-500/35 bg-indigo-950/20 p-3">
          <div className="text-xs font-bold text-indigo-200">
            Interview Check: What is the optimal Time &amp; Space Complexity?
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1.5">
            {problem.umpire.complexityQuizChoices.map((choice) => {
              const isSelected = selectedComplexity === choice;
              const isCorrect = choice === correctChoice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => {
                    setSelectedComplexity(choice);
                    setQuizSubmitted(true);
                    if (isCorrect) markBigOPassed(problem.slug);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-left font-mono text-xs transition-colors ${
                    quizSubmitted && isCorrect
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : quizSubmitted && isSelected && !isCorrect
                      ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
          {quizSubmitted && (
            <p className="mt-2 text-xs text-slate-300">{problem.umpire.complexityExplanation}</p>
          )}
        </div>
      )}
    </div>
  );
};
