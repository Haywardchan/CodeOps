import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Code2,
  Columns2,
  Eye,
  FileText,
  GraduationCap,
  Play,
  Square,
  Swords,
} from 'lucide-react';
import { PROBLEM_BY_SLUG, PROBLEMS } from '../data/problems';
import { CATEGORY_MAP } from '../data/categories';
import { TEMPLATE_MAP } from '../data/templates';
import { getCanonicalSolution, type TraceStep } from '../types/dsa';
import { pythonEngine } from '../services/pythonEngine';
import { useProgressStore } from '../store/useProgressStore';
import { VisualizerCanvas } from '../components/visualizer/VisualizerCanvas';
import { PythonEditor } from '../components/editor/PythonEditor';
import { GuidedBuilderPanel } from '../components/workspace/GuidedBuilderPanel';
import { LivecodingArenaPanel } from '../components/workspace/LivecodingArenaPanel';

type WorkspaceMode = 'watch' | 'guided' | 'arena';
type MobilePane = 'split' | 'brief' | 'visual' | 'code';

export const ProblemWorkspace: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const problem = (slug && PROBLEM_BY_SLUG[slug]) || PROBLEMS[0];
  const problemIdx = PROBLEMS.findIndex((p) => p.slug === problem.slug);
  const prevProblem = problemIdx > 0 ? PROBLEMS[problemIdx - 1] : null;
  const nextProblem = problemIdx < PROBLEMS.length - 1 ? PROBLEMS[problemIdx + 1] : null;

  const { progress, toggleUmpireCheck } = useProgressStore();
  const [mode, setMode] = useState<WorkspaceMode>('watch');
  const [mobilePane, setMobilePane] = useState<MobilePane>('split');
  const [showPatternSpoiler, setShowPatternSpoiler] = useState(false);

  // Visualizer trace state
  const [selectedTestIdx, setSelectedTestIdx] = useState(0);
  const [traceSteps, setTraceSteps] = useState<TraceStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [traceLoading, setTraceLoading] = useState(false);
  const [traceError, setTraceError] = useState<string | null>(null);

  const canonicalCode = getCanonicalSolution(problem);

  const runTrace = async (codeToTrace: string, tcIdx = selectedTestIdx) => {
    const tc = problem.testCases[tcIdx] ?? problem.testCases[0];
    if (!tc) return;
    setTraceLoading(true);
    setTraceError(null);
    try {
      const res = await pythonEngine.traceExecution(
        codeToTrace,
        problem.runnerConfig,
        tc,
        problem.visualConfig
      );
      if (res.error && res.steps.length === 0) {
        setTraceError(res.error);
        setTraceSteps([]);
      } else {
        setTraceSteps(res.steps);
        setCurrentStepIdx(0);
        if (res.error) setTraceError(res.error);
      }
    } catch (err) {
      setTraceError(err instanceof Error ? err.message : String(err));
      setTraceSteps([]);
    } finally {
      setTraceLoading(false);
    }
  };

  useEffect(() => {
    setSelectedTestIdx(0);
    setShowPatternSpoiler(false);
    runTrace(canonicalCode, 0);
  }, [problem.slug]);

  const activeTraceLine = traceSteps[currentStepIdx]?.line ?? null;
  const template = TEMPLATE_MAP[problem.templateId];
  const umpireChecks = progress.umpireChecked[problem.slug] ?? {};

  const UMPIRE_ITEMS = [
    { key: 'u', label: 'U — Understand constraints & edge cases' },
    { key: 'm', label: 'M — Match to DSA pattern & template' },
    { key: 'p', label: 'P — Plan step-by-step algorithm & invariants' },
    { key: 'i', label: 'I — Implement clean Python code' },
    { key: 'r', label: 'R — Review & dry-run edge cases' },
    { key: 'e', label: 'E — Evaluate Time & Space Big-O' },
  ];

  const handleTraceFromCodingPane = (codeToTrace: string) => {
    if (mobilePane === 'code' || mobilePane === 'brief') {
      setMobilePane('split');
    }
    runTrace(codeToTrace, selectedTestIdx);
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-2.5 px-2.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
      {/* Top Workspace Bar */}
      <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-[#0d1320] px-3 py-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Row 1: Back, Title, Difficulty, Prev/Next */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              aria-label="Back to Roadmap"
              className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Roadmap</span>
            </Link>
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span className="shrink-0 font-mono text-xs text-slate-400">
                #{problem.leetcodeId}
              </span>
              <h1 className="truncate text-sm font-bold text-white">{problem.title}</h1>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  problem.difficulty === 'Easy'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : problem.difficulty === 'Medium'
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                {problem.difficulty}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 lg:hidden">
            <button
              type="button"
              disabled={!prevProblem}
              onClick={() => prevProblem && navigate(`/problem/${prevProblem.slug}`)}
              aria-label="Previous problem"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-xs text-slate-300 hover:text-white disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!nextProblem}
              onClick={() => nextProblem && navigate(`/problem/${nextProblem.slug}`)}
              aria-label="Next problem"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-xs text-slate-300 hover:text-white disabled:opacity-40"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid w-full grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1 lg:flex lg:w-auto">
          <button
            type="button"
            onClick={() => {
              setMode('watch');
              runTrace(canonicalCode, selectedTestIdx);
            }}
            className={`flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1 sm:text-xs ${
              mode === 'watch' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Watch</span>
            <span className="hidden sm:inline">1. Watch Walkthrough</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('guided')}
            className={`flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1 sm:text-xs ${
              mode === 'guided' ? 'bg-indigo-500 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Teach &amp; Code</span>
            <span className="hidden sm:inline">2. Teach &amp; Code</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('arena')}
            className={`flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1 sm:text-xs ${
              mode === 'arena' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Swords className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Arena</span>
            <span className="hidden sm:inline">3. Livecoding Arena</span>
          </button>
        </div>

        {/* Desktop Prev / Next Problem */}
        <div className="hidden items-center gap-1.5 lg:flex">
          <button
            type="button"
            disabled={!prevProblem}
            onClick={() => prevProblem && navigate(`/problem/${prevProblem.slug}`)}
            aria-label="Previous problem"
            className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-300 hover:text-white disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!nextProblem}
            onClick={() => nextProblem && navigate(`/problem/${nextProblem.slug}`)}
            aria-label="Next problem"
            className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-300 hover:text-white disabled:opacity-40"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile Sub-Pane Switcher */}
      <div
        aria-label="Workspace view switcher"
        className="grid grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-[#0d1320] p-1 lg:hidden"
      >
        {(
          [
            { id: 'split', label: 'Split', icon: Columns2 },
            { id: 'brief', label: 'Brief', icon: FileText },
            { id: 'visual', label: 'Visual', icon: Eye },
            { id: 'code', label: 'Code', icon: Code2 },
          ] as const
        ).map((tabItem) => {
          const Icon = tabItem.icon;
          const active = mobilePane === tabItem.id;
          return (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => setMobilePane(tabItem.id)}
              className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
                active ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' : 'text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tabItem.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3-Pane Workspace */}
      <div className="grid gap-3 lg:grid-cols-12" style={{ minHeight: 'calc(100vh - 145px)' }}>
        {/* Left Pane: Problem Brief + UMPIRE */}
        <div
          className={`${
            mobilePane === 'brief' ? 'flex' : 'hidden'
          } flex-col gap-3 overflow-y-auto rounded-xl border border-slate-800 bg-[#0d1320] p-3.5 sm:p-4 lg:col-span-3 lg:flex`}
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Problem Statement
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{problem.summary}</p>
          </div>

          <div className="space-y-2">
            {problem.examples.map((ex, i) => (
              <div
                key={i}
                className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 font-mono text-[11px]"
              >
                <div className="text-slate-400">
                  Input: <span className="text-slate-100">{ex.input}</span>
                </div>
                <div className="text-slate-400">
                  Output: <span className="text-emerald-300">{ex.output}</span>
                </div>
                {ex.explanation && <div className="mt-1 text-slate-400">{ex.explanation}</div>}
              </div>
            ))}
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Constraints
            </div>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 font-mono text-[11px] text-slate-400">
              {problem.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          {/* Pattern Spoiler */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
            <button
              type="button"
              onClick={() => setShowPatternSpoiler((s) => !s)}
              className="flex w-full items-center justify-between text-xs font-semibold text-sky-300"
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> Pattern &amp; Template Hint
              </span>
              <span className="text-[11px] text-slate-400">
                {showPatternSpoiler ? 'Hide' : 'Reveal'}
              </span>
            </button>
            {showPatternSpoiler && (
              <div className="mt-2 space-y-1 text-xs text-slate-300">
                <div>
                  <strong>Category:</strong> {CATEGORY_MAP[problem.category].title}
                </div>
                {template && (
                  <div>
                    <strong>Template:</strong>{' '}
                    <Link to="/templates" className="text-sky-300 hover:underline">
                      {template.title}
                    </Link>
                  </div>
                )}
                <div className="text-[11px] text-slate-400">{problem.umpire.match}</div>
              </div>
            )}
          </div>

          {/* UMPIRE Livecoding Checklist */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              UMPIRE Interview Checklist
            </div>
            <div className="space-y-1">
              {UMPIRE_ITEMS.map((item) => {
                const checked = Boolean(umpireChecks[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleUmpireCheck(problem.slug, item.key)}
                    className="flex w-full items-center gap-2 rounded px-1.5 py-1.5 text-left text-[11px] text-slate-300 hover:bg-slate-800/70"
                  >
                    {checked ? (
                      <CheckSquare className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                    )}
                    <span className={checked ? 'line-through text-slate-500' : ''}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center Pane: Interactive Data Structure Visualizer */}
        <div
          className={`${
            mobilePane === 'visual' || mobilePane === 'split' ? 'flex' : 'hidden'
          } min-w-0 flex-col gap-2 lg:col-span-5 lg:flex`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0d1320] px-3 py-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="shrink-0 text-xs font-semibold text-slate-300">Trace:</span>
              <select
                value={selectedTestIdx}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setSelectedTestIdx(idx);
                  runTrace(canonicalCode, idx);
                }}
                className="min-w-0 flex-1 truncate rounded border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-200 sm:flex-initial"
              >
                {problem.testCases.map((tc, idx) => (
                  <option key={tc.id} value={idx}>
                    {tc.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => runTrace(canonicalCode, selectedTestIdx)}
              className="flex shrink-0 items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
            >
              <Play className="h-3 w-3 text-sky-400" /> Re-Trace
            </button>
          </div>

          <div className="min-h-[270px] flex-1 lg:min-h-[420px]">
            <VisualizerCanvas
              steps={traceSteps}
              currentStepIdx={currentStepIdx}
              onStepChange={setCurrentStepIdx}
              loading={traceLoading}
              error={traceError}
            />
          </div>
        </div>

        {/* Right Pane: Mode-Specific Learning / Coding Area */}
        <div
          className={`${
            mobilePane === 'code' || mobilePane === 'split' ? 'flex' : 'hidden'
          } min-w-0 flex-col rounded-xl border border-slate-800 bg-[#0d1320] p-3 sm:p-3.5 lg:col-span-4 lg:flex`}
        >
          {mode === 'watch' && (
            <div className="flex h-full flex-col gap-3 overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <Code2 className="h-4 w-4" /> Synchronized Python Walkthrough
                </span>
                <button
                  type="button"
                  onClick={() => setMode('guided')}
                  className="rounded-lg bg-indigo-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-400"
                >
                  Practice Step-by-Step →
                </button>
              </div>

              <PythonEditor
                value={canonicalCode}
                readOnly
                activeLine={activeTraceLine}
                minHeight="200px"
              />

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  How This Solution Is Built ({problem.guidedSteps.length} Steps)
                </div>
                {problem.guidedSteps.map((st, idx) => (
                  <div
                    key={st.id}
                    className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5"
                  >
                    <div className="text-xs font-semibold text-sky-200">
                      {idx + 1}. {st.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{st.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'guided' && (
            <GuidedBuilderPanel
              problem={problem}
              onCodeTraceReady={handleTraceFromCodingPane}
            />
          )}

          {mode === 'arena' && (
            <LivecodingArenaPanel
              problem={problem}
              activeTraceLine={activeTraceLine}
              onVisualizeUserCode={handleTraceFromCodingPane}
            />
          )}
        </div>
      </div>
    </div>
  );
};
