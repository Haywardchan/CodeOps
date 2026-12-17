import React from 'react';

export const HashMapRenderer: React.FC<{
  name: string;
  entries: { key: string; value: string }[];
}> = ({ name, entries }) => (
  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
    <div className="mb-2 font-mono text-xs font-semibold text-emerald-300">
      dict: {name} <span className="text-slate-500">({entries.length})</span>
    </div>
    {entries.length === 0 ? (
      <div className="font-mono text-xs text-slate-500">{'{}'}</div>
    ) : (
      <div className="flex flex-wrap gap-1.5">
        {entries.map((e, i) => (
          <div
            key={i}
            className="flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-950/30 px-2 py-1 font-mono text-xs"
          >
            <span className="text-emerald-300">{e.key}</span>
            <span className="text-slate-500">→</span>
            <span className="text-slate-100">{e.value}</span>
          </div>
        ))}
      </div>
    )}
  </div>
);

export const HashSetRenderer: React.FC<{ name: string; items: string[] }> = ({ name, items }) => (
  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
    <div className="mb-2 font-mono text-xs font-semibold text-cyan-300">
      set: {name} <span className="text-slate-500">({items.length})</span>
    </div>
    {items.length === 0 ? (
      <div className="font-mono text-xs text-slate-500">set()</div>
    ) : (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, i) => (
          <span
            key={i}
            className="rounded-full border border-cyan-500/30 bg-cyan-950/30 px-2.5 py-0.5 font-mono text-xs text-cyan-200"
          >
            {item}
          </span>
        ))}
      </div>
    )}
  </div>
);

export const StackDequeRenderer: React.FC<{
  kind: 'stack' | 'deque';
  name: string;
  items: string[];
}> = ({ kind, name, items }) => (
  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
    <div className="mb-2 font-mono text-xs font-semibold text-violet-300">
      {kind}: {name} <span className="text-slate-500">[{items.length}]</span>
    </div>
    {items.length === 0 ? (
      <div className="font-mono text-xs text-slate-500">(empty)</div>
    ) : (
      <div className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <span
            key={i}
            className={`rounded border px-2 py-1 font-mono text-xs ${
              (kind === 'stack' && i === items.length - 1) || (kind === 'deque' && i === 0)
                ? 'border-violet-400 bg-violet-500/20 text-violet-100'
                : 'border-slate-700 bg-slate-800/80 text-slate-200'
            }`}
          >
            {item}
          </span>
        ))}
      </div>
    )}
  </div>
);

export const BitsRenderer: React.FC<{
  registers: { name: string; intVal: number; binary: string }[];
}> = ({ registers }) => (
  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
    <div className="mb-2 font-mono text-xs font-semibold text-amber-300">Bitwise Registers (16-bit)</div>
    <div className="space-y-2">
      {registers.map((reg) => (
        <div key={reg.name} className="flex flex-wrap items-center gap-2">
          <span className="w-16 font-mono text-xs text-slate-300">
            {reg.name}={reg.intVal}
          </span>
          <div className="no-scrollbar flex max-w-full gap-0.5 overflow-x-auto">
            {reg.binary.split('').map((bit, idx) => (
              <span
                key={idx}
                className={`flex h-6 w-5 items-center justify-center rounded font-mono text-[11px] font-bold ${
                  bit === '1'
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50'
                    : 'bg-slate-800/80 text-slate-500 border border-slate-700/60'
                }`}
              >
                {bit}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const ScalarsRenderer: React.FC<{ entries: { name: string; value: string }[] }> = ({
  entries,
}) => (
  <div className="rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2">
    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
      Variables
    </div>
    <div className="flex flex-wrap gap-2">
      {entries.map((e) => (
        <div
          key={e.name}
          className="rounded border border-slate-700/80 bg-slate-800/80 px-2 py-0.5 font-mono text-xs"
        >
          <span className="text-sky-300">{e.name}</span>
          <span className="text-slate-500"> = </span>
          <span className="text-slate-100">{e.value}</span>
        </div>
      ))}
    </div>
  </div>
);
