import React from 'react';

interface LinkedListViewProps {
  name: string;
  nodes: { id: string; val: string }[];
  edges: { from: string; to: string; isCycle?: boolean }[];
  pointers: Record<string, string>;
}

export const LinkedListRenderer: React.FC<LinkedListViewProps> = ({
  name,
  nodes,
  edges,
  pointers,
}) => {
  if (!nodes.length) return null;

  const nodeX: Record<string, number> = {};
  const gap = 86;
  const startX = 48;
  const cy = 62;
  nodes.forEach((n, idx) => {
    nodeX[n.id] = startX + idx * gap;
  });
  const width = Math.max(320, startX + nodes.length * gap + 20);

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-slate-300">{name}</span>
        <span className="font-mono text-[11px] text-slate-500">{nodes.length} nodes</span>
      </div>
      <div className="overflow-x-auto">
        <svg width={width} height={116} className="block">
          <defs>
            <marker id="ll-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#64748b" />
            </marker>
            <marker id="ll-cycle-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#f59e0b" />
            </marker>
          </defs>

          {edges.map((e, i) => {
            const x1 = nodeX[e.from];
            const x2 = nodeX[e.to];
            if (x1 === undefined || x2 === undefined) return null;
            if (e.isCycle || x2 <= x1) {
              const midX = (x1 + x2) / 2;
              return (
                <path
                  key={i}
                  d={`M ${x1} ${cy + 18} Q ${midX} ${cy + 52} ${x2} ${cy + 18}`}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  markerEnd="url(#ll-cycle-arrow)"
                />
              );
            }
            return (
              <line
                key={i}
                x1={x1 + 20}
                y1={cy}
                x2={x2 - 22}
                y2={cy}
                stroke="#64748b"
                strokeWidth={2}
                markerEnd="url(#ll-arrow)"
              />
            );
          })}

          {nodes.map((n) => {
            const x = nodeX[n.id];
            const ptrLabels = Object.entries(pointers)
              .filter(([, targetId]) => targetId === n.id)
              .map(([label]) => label);
            const isHighlighted = ptrLabels.length > 0;
            return (
              <g key={n.id}>
                {ptrLabels.length > 0 && (
                  <text
                    x={x}
                    y={20}
                    textAnchor="middle"
                    className="fill-sky-300 font-mono text-[11px] font-bold"
                  >
                    {ptrLabels.join(',')}
                  </text>
                )}
                <circle
                  cx={x}
                  cy={cy}
                  r={19}
                  fill={isHighlighted ? '#0ea5e9' : '#1e293b'}
                  fillOpacity={isHighlighted ? 0.25 : 1}
                  stroke={isHighlighted ? '#38bdf8' : '#475569'}
                  strokeWidth={isHighlighted ? 2.5 : 1.5}
                />
                <text
                  x={x}
                  y={cy + 4}
                  textAnchor="middle"
                  className="fill-slate-100 font-mono text-xs font-semibold"
                >
                  {n.val}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

interface TreeViewProps {
  name: string;
  nodes: { id: string; val: string; left?: string | null; right?: string | null }[];
  rootId: string;
  pointers: Record<string, string>;
}

export const TreeRenderer: React.FC<TreeViewProps> = ({ name, nodes, rootId, pointers }) => {
  if (!nodes.length) return null;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const positions: Record<string, { x: number; y: number }> = {};

  let cursor = 0;
  const visited = new Set<string>();
  function layout(id: string | null | undefined, depth: number) {
    if (!id || !byId[id] || visited.has(id)) return;
    visited.add(id);
    layout(byId[id].left, depth + 1);
    positions[id] = { x: 40 + cursor * 48, y: 36 + depth * 56 };
    cursor += 1;
    layout(byId[id].right, depth + 1);
  }
  layout(rootId, 0);

  const posValues = Object.values(positions);
  const width = Math.max(300, ...posValues.map((p) => p.x + 48));
  const height = Math.max(140, ...posValues.map((p) => p.y + 44));

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-slate-300">{name}</span>
        <span className="font-mono text-[11px] text-slate-500">{nodes.length} nodes</span>
      </div>
      <div className="overflow-x-auto">
        <svg width={width} height={height} className="mx-auto block">
          {nodes.map((n) => {
            const p = positions[n.id];
            if (!p) return null;
            return (
              <React.Fragment key={`edges-${n.id}`}>
                {n.left && positions[n.left] && (
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={positions[n.left].x}
                    y2={positions[n.left].y}
                    stroke="#475569"
                    strokeWidth={1.8}
                  />
                )}
                {n.right && positions[n.right] && (
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={positions[n.right].x}
                    y2={positions[n.right].y}
                    stroke="#475569"
                    strokeWidth={1.8}
                  />
                )}
              </React.Fragment>
            );
          })}

          {nodes.map((n) => {
            const p = positions[n.id];
            if (!p) return null;
            const ptrLabels = Object.entries(pointers)
              .filter(([, targetId]) => targetId === n.id)
              .map(([label]) => label);
            const active = ptrLabels.length > 0;
            return (
              <g key={n.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={17}
                  fill={active ? '#0284c7' : '#1e293b'}
                  fillOpacity={active ? 0.35 : 1}
                  stroke={active ? '#38bdf8' : '#64748b'}
                  strokeWidth={active ? 2.5 : 1.5}
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  className="fill-slate-100 font-mono text-xs font-semibold"
                >
                  {n.val}
                </text>
                {ptrLabels.length > 0 && (
                  <text
                    x={p.x}
                    y={p.y - 22}
                    textAnchor="middle"
                    className="fill-sky-300 font-mono text-[10px] font-bold"
                  >
                    {ptrLabels.join(',')}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export const HeapRenderer: React.FC<{ name: string; items: unknown[] }> = ({ name, items }) => {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-amber-300">
          Heap: {name} <span className="text-slate-500">[{items.length}]</span>
        </span>
        {items.length > 0 && (
          <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] text-amber-300">
            top: {typeof items[0] === 'object' ? JSON.stringify(items[0]) : String(items[0])}
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <div className="font-mono text-xs text-slate-500">(empty heap)</div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={`rounded border px-2 py-1 font-mono text-xs ${
                idx === 0
                  ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                  : 'border-slate-700 bg-slate-800/80 text-slate-200'
              }`}
            >
              <span className="mr-1 text-[10px] text-slate-500">{idx}:</span>
              {typeof item === 'object' ? JSON.stringify(item) : String(item)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
