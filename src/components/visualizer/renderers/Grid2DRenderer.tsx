import React from 'react';

interface Grid2DRendererProps {
  name: string;
  rows: unknown[][];
  activeCell?: [number, number];
}

export const Grid2DRenderer: React.FC<Grid2DRendererProps> = ({ name, rows, activeCell }) => {
  if (!rows.length) return null;

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-slate-300">
          {name} <span className="text-slate-500">({rows.length} × {rows[0]?.length ?? 0})</span>
        </span>
        {activeCell && (
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
            cursor ({activeCell[0]}, {activeCell[1]})
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                <td className="pr-2 font-mono text-[10px] text-slate-500">{r}</td>
                {row.map((cell, c) => {
                  const isActive = activeCell && activeCell[0] === r && activeCell[1] === c;
                  const valStr = String(cell);
                  const isOne = valStr === '1' || valStr === '2' || valStr === 'True';
                  return (
                    <td
                      key={c}
                      className={`h-8 min-w-[32px] border border-slate-700/80 px-1.5 text-center font-mono text-xs font-medium transition-colors ${
                        isActive
                          ? 'border-sky-400 bg-sky-500/35 text-white ring-1 ring-sky-400'
                          : valStr === '2'
                          ? 'bg-rose-500/25 text-rose-200'
                          : isOne
                          ? 'bg-emerald-500/15 text-emerald-200'
                          : 'bg-slate-800/70 text-slate-300'
                      }`}
                    >
                      {valStr}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
