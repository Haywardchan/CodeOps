import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { TraceStep } from '../../types/dsa';
import { ArrayRenderer } from './renderers/ArrayRenderer';
import { Grid2DRenderer } from './renderers/Grid2DRenderer';
import {
  HeapRenderer,
  LinkedListRenderer,
  TreeRenderer,
} from './renderers/LinkedStructureRenderer';
import { GraphAndDSURenderer } from './renderers/GraphAndDSURenderer';
import {
  BitsRenderer,
  HashMapRenderer,
  HashSetRenderer,
  ScalarsRenderer,
  StackDequeRenderer,
} from './renderers/CollectionsAndBitsRenderer';

interface VisualizerCanvasProps {
  steps: TraceStep[];
  currentStepIdx: number;
  onStepChange: (idx: number) => void;
  loading?: boolean;
  error?: string | null;
  emptyHint?: string;
}

export const VisualizerCanvas: React.FC<VisualizerCanvasProps> = ({
  steps,
  currentStepIdx,
  onStepChange,
  loading = false,
  error = null,
  emptyHint = 'Run or select a step to inspect live Python data structures.',
}) => {
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(550);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    if (currentStepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      onStepChange(Math.min(steps.length - 1, currentStepIdx + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [playing, currentStepIdx, steps.length, speedMs, onStepChange]);

  useEffect(() => {
    setPlaying(false);
  }, [steps]);

  const step = steps[currentStepIdx] ?? null;

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-800 bg-[#0d1320]">
      {/* Playback Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              onStepChange(0);
            }}
            disabled={!steps.length}
            title="First step"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              onStepChange(Math.max(0, currentStepIdx - 1));
            }}
            disabled={!steps.length || currentStepIdx <= 0}
            title="Previous step"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (currentStepIdx >= steps.length - 1) onStepChange(0);
              setPlaying((p) => !p);
            }}
            disabled={!steps.length}
            className="flex min-h-[36px] items-center gap-1 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              onStepChange(Math.min(steps.length - 1, currentStepIdx + 1));
            }}
            disabled={!steps.length || currentStepIdx >= steps.length - 1}
            title="Next step"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              onStepChange(Math.max(0, steps.length - 1));
            }}
            disabled={!steps.length}
            title="Last step"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-400">
            {steps.length ? `Step ${currentStepIdx + 1} / ${steps.length}` : 'No trace'}
          </span>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            aria-label="Playback speed"
            className="rounded border border-slate-700 bg-slate-900 px-1.5 py-1 font-mono text-xs text-slate-300"
          >
            <option value={1000}>0.5x</option>
            <option value={550}>1x</option>
            <option value={250}>2x</option>
            <option value={100}>4x</option>
          </select>
        </div>
      </div>

      {/* Scrubber */}
      {steps.length > 1 && (
        <div className="border-b border-slate-800/70 px-3 py-1.5">
          <input
            type="range"
            min={0}
            max={steps.length - 1}
            value={currentStepIdx}
            onChange={(e) => {
              setPlaying(false);
              onStepChange(Number(e.target.value));
            }}
            className="h-1.5 w-full cursor-pointer accent-sky-400"
          />
        </div>
      )}

      {/* Narration Banner */}
      {step && (
        <div className="flex items-start gap-2 border-b border-slate-800 bg-sky-950/25 px-3 py-2 text-xs text-sky-100">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
          <span className="min-w-0 break-words font-mono">{step.narration}</span>
        </div>
      )}

      {/* Main Visual Structures */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {loading ? (
          <div className="flex h-40 items-center justify-center gap-2 text-sm text-slate-400">
            <RotateCcw className="h-4 w-4 animate-spin text-sky-400" />
            Tracing Python execution...
          </div>
        ) : error ? (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 font-mono text-xs text-rose-200 whitespace-pre-wrap">
            {error}
          </div>
        ) : !step ? (
          <div className="flex h-40 items-center justify-center text-center text-sm text-slate-500">
            {emptyHint}
          </div>
        ) : (
          <>
            {/* Call Stack */}
            {step.callStack.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-1.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Call Stack:
                </span>
                {step.callStack.map((frame, i) => (
                  <span
                    key={i}
                    className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
                      i === step.callStack.length - 1
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {frame.func}({frame.args.slice(0, 22)})
                  </span>
                ))}
              </div>
            )}

            {step.structures.map((s, idx) => {
              if (s.kind === 'array') {
                return (
                  <ArrayRenderer
                    key={`${s.name}-${idx}`}
                    name={s.name}
                    items={s.items}
                    asBars={s.asBars}
                    pointers={step.pointers}
                  />
                );
              }
              if (s.kind === 'grid-2d') {
                return (
                  <Grid2DRenderer
                    key={`${s.name}-${idx}`}
                    name={s.name}
                    rows={s.rows}
                    activeCell={s.activeCell}
                  />
                );
              }
              if (s.kind === 'linked-list') {
                return (
                  <LinkedListRenderer
                    key={`${s.name}-${idx}`}
                    name={s.name}
                    nodes={s.nodes}
                    edges={s.edges}
                    pointers={s.pointers}
                  />
                );
              }
              if (s.kind === 'tree') {
                return (
                  <TreeRenderer
                    key={`${s.name}-${idx}`}
                    name={s.name}
                    nodes={s.nodes}
                    rootId={s.rootId}
                    pointers={s.pointers}
                  />
                );
              }
              if (s.kind === 'heap') {
                return <HeapRenderer key={`${s.name}-${idx}`} name={s.name} items={s.items} />;
              }
              if (s.kind === 'graph') {
                return (
                  <GraphAndDSURenderer
                    key={`${s.name}-${idx}`}
                    name={s.name}
                    vertices={s.vertices}
                    edges={s.edges}
                    visited={s.visited}
                    active={s.active}
                    badges={s.badges}
                    groups={s.groups}
                  />
                );
              }
              if (s.kind === 'hashmap') {
                return <HashMapRenderer key={`${s.name}-${idx}`} name={s.name} entries={s.entries} />;
              }
              if (s.kind === 'hashset') {
                return <HashSetRenderer key={`${s.name}-${idx}`} name={s.name} items={s.items} />;
              }
              if (s.kind === 'stack' || s.kind === 'deque') {
                return (
                  <StackDequeRenderer
                    key={`${s.name}-${idx}`}
                    kind={s.kind}
                    name={s.name}
                    items={s.items}
                  />
                );
              }
              if (s.kind === 'bits') {
                return <BitsRenderer key={`bits-${idx}`} registers={s.registers} />;
              }
              if (s.kind === 'scalars') {
                return <ScalarsRenderer key={`scalars-${idx}`} entries={s.entries} />;
              }
              return null;
            })}

            {step.stdout && (
              <div className="rounded-lg border border-slate-800 bg-black/50 p-2.5 font-mono text-xs text-emerald-300">
                <div className="mb-1 flex items-center gap-1 text-[10px] uppercase text-slate-500">
                  <Terminal className="h-3 w-3" /> stdout
                </div>
                <pre className="whitespace-pre-wrap">{step.stdout}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
