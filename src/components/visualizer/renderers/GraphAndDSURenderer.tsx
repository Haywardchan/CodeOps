import React from 'react';

interface GraphRendererProps {
  name: string;
  vertices: string[];
  edges: { from: string; to: string; weight?: string; directed?: boolean }[];
  visited: string[];
  active?: string | null;
  badges?: Record<string, string>;
  groups?: Record<string, number>;
}

const GROUP_COLORS = ['#38bdf8', '#34d399', '#f59e0b', '#a78bfa', '#f472b6', '#fb7185'];

export const GraphAndDSURenderer: React.FC<GraphRendererProps> = ({
  name,
  vertices,
  edges,
  visited,
  active,
  badges,
  groups,
}) => {
  if (!vertices.length) return null;

  const width = 380;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(82, 42 + vertices.length * 6);

  const pos: Record<string, { x: number; y: number }> = {};
  vertices.forEach((v, idx) => {
    const angle = (2 * Math.PI * idx) / vertices.length - Math.PI / 2;
    pos[v] = {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });

  const visitedSet = new Set(visited);

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-slate-300">{name}</span>
        <span className="font-mono text-[11px] text-slate-500">
          {vertices.length}V · {edges.length}E
        </span>
      </div>
      <div className="overflow-x-auto">
        <svg width={width} height={height} className="mx-auto block">
          <defs>
            <marker id="graph-arrow" markerWidth="8" markerHeight="6" refX="19" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#64748b" />
            </marker>
          </defs>

          {edges.map((e, idx) => {
            const p1 = pos[e.from];
            const p2 = pos[e.to];
            if (!p1 || !p2) return null;
            return (
              <g key={idx}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#475569"
                  strokeWidth={1.6}
                  markerEnd={e.directed ? 'url(#graph-arrow)' : undefined}
                />
                {e.weight && (
                  <text
                    x={(p1.x + p2.x) / 2}
                    y={(p1.y + p2.y) / 2 - 4}
                    textAnchor="middle"
                    className="fill-amber-300 font-mono text-[10px]"
                  >
                    {e.weight}
                  </text>
                )}
              </g>
            );
          })}

          {vertices.map((v) => {
            const p = pos[v];
            const isActive = active === v;
            const isVisited = visitedSet.has(v);
            const grp = groups?.[v];
            const strokeColor = isActive
              ? '#38bdf8'
              : grp !== undefined
              ? GROUP_COLORS[grp % GROUP_COLORS.length]
              : isVisited
              ? '#34d399'
              : '#64748b';
            return (
              <g key={v}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={16}
                  fill={isActive ? '#0284c7' : isVisited ? '#065f46' : '#1e293b'}
                  fillOpacity={isActive || isVisited ? 0.55 : 1}
                  stroke={strokeColor}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  className="fill-slate-100 font-mono text-xs font-semibold"
                >
                  {v}
                </text>
                {badges?.[v] && (
                  <text
                    x={p.x}
                    y={p.y - 20}
                    textAnchor="middle"
                    className="fill-amber-300 font-mono text-[10px]"
                  >
                    {badges[v]}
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
