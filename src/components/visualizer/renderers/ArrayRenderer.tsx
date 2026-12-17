import React from 'react';

interface ArrayRendererProps {
  name: string;
  items: unknown[];
  asBars?: boolean;
  pointers: Record<string, number>;
}

const POINTER_COLORS: Record<string, string> = {
  l: 'bg-sky-500/20 text-sky-300 border-sky-500/50',
  left: 'bg-sky-500/20 text-sky-300 border-sky-500/50',
  low: 'bg-sky-500/20 text-sky-300 border-sky-500/50',
  r: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  right: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  high: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  mid: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
  i: 'bg-violet-500/20 text-violet-300 border-violet-500/50',
  j: 'bg-pink-500/20 text-pink-300 border-pink-500/50',
  k: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50',
};

export const ArrayRenderer: React.FC<ArrayRendererProps> = ({
  name,
  items,
  asBars = false,
  pointers,
}) => {
  const numericVals = items.map((v) => (typeof v === 'number' ? v : 0));
  const maxVal = Math.max(1, ...numericVals.map((v) => Math.abs(v)));

  const leftBound = pointers.l ?? pointers.left ?? pointers.low ?? null;
  const rightBound = pointers.r ?? pointers.right ?? pointers.high ?? null;
  const hasWindow =
    typeof leftBound === 'number' &&
    typeof rightBound === 'number' &&
    leftBound >= 0 &&
    rightBound < items.length &&
    leftBound <= rightBound;

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-slate-300">
          {name} <span className="text-slate-500">[{items.length}]</span>
        </span>
        {hasWindow && (
          <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] text-sky-300">
            window [{leftBound}..{rightBound}]
          </span>
        )}
      </div>

      {asBars ? (
        <div className="flex items-end gap-1.5 overflow-x-auto pt-4 pb-1" style={{ minHeight: '130px' }}>
          {items.map((item, idx) => {
            const num = typeof item === 'number' ? item : 0;
            const heightPct = Math.max(12, Math.round((Math.abs(num) / maxVal) * 95));
            const matchingPtrs = Object.entries(pointers).filter(([, pVal]) => pVal === idx);
            const inWindow = hasWindow && idx >= leftBound! && idx <= rightBound!;
            return (
              <div key={idx} className="flex min-w-[34px] flex-col items-center">
                <span className="mb-1 font-mono text-[11px] text-slate-300">{String(item)}</span>
                <div
                  style={{ height: `${heightPct}px` }}
                  className={`w-7 rounded-t transition-all duration-200 ${
                    matchingPtrs.length > 0
                      ? 'bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                      : inWindow
                      ? 'bg-sky-500/50'
                      : 'bg-slate-600/80'
                  }`}
                />
                <span className="mt-1 font-mono text-[10px] text-slate-500">{idx}</span>
                <div className="mt-1 flex min-h-[18px] flex-wrap justify-center gap-0.5">
                  {matchingPtrs.map(([pk]) => (
                    <span
                      key={pk}
                      className={`rounded border px-1 font-mono text-[10px] font-bold ${
                        POINTER_COLORS[pk] ?? 'bg-slate-700 text-slate-200 border-slate-600'
                      }`}
                    >
                      {pk}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => {
            const matchingPtrs = Object.entries(pointers).filter(([, pVal]) => pVal === idx);
            const inWindow = hasWindow && idx >= leftBound! && idx <= rightBound!;
            return (
              <div key={idx} className="flex flex-col items-center">
                <div
                  className={`flex h-9 min-w-[38px] items-center justify-center rounded border px-2 font-mono text-xs font-semibold transition-all duration-150 ${
                    matchingPtrs.length > 0
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100 shadow-[0_0_10px_rgba(56,189,248,0.25)]'
                      : inWindow
                      ? 'border-sky-700/70 bg-sky-950/50 text-sky-200'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200'
                  }`}
                >
                  {typeof item === 'object' ? JSON.stringify(item) : String(item)}
                </div>
                <span className="mt-0.5 font-mono text-[10px] text-slate-500">{idx}</span>
                {matchingPtrs.length > 0 && (
                  <div className="mt-0.5 flex flex-wrap justify-center gap-0.5">
                    {matchingPtrs.map(([pk]) => (
                      <span
                        key={pk}
                        className={`rounded border px-1 font-mono text-[10px] font-bold ${
                          POINTER_COLORS[pk] ?? 'bg-slate-700 text-slate-200 border-slate-600'
                        }`}
                      >
                        {pk}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
