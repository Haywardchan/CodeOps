import React, { useEffect, useState } from 'react';
import { Code2, Columns2, Eye, FlaskConical, Play } from 'lucide-react';
import type { TraceStep } from '../types/dsa';
import { pythonEngine } from '../services/pythonEngine';
import { PythonEditor } from '../components/editor/PythonEditor';
import { VisualizerCanvas } from '../components/visualizer/VisualizerCanvas';

const PRESETS: { id: string; label: string; code: string; showBits?: boolean }[] = [
  {
    id: 'sliding-window',
    label: 'Sliding Window (Unique Substring)',
    code: `def longest_unique(s):
    seen = set()
    l = 0
    best = 0
    for r, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[l])
            l += 1
        seen.add(ch)
        best = max(best, r - l + 1)
    return best

print("Answer:", longest_unique("abcabcbb"))`,
  },
  {
    id: 'linked-list',
    label: 'Linked List Reversal',
    code: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

head = build_linked_list([10, 20, 30, 40])
rev = reverse_list(head)
print("Reversed:", serialize_linked_list(rev))`,
  },
  {
    id: 'tree-dfs',
    label: 'Binary Tree DFS',
    code: `def max_depth(root):
    if not root:
        return 0
    left_d = max_depth(root.left)
    right_d = max_depth(root.right)
    return 1 + max(left_d, right_d)

root = build_tree([3, 9, 20, None, None, 15, 7])
print("Depth:", max_depth(root))`,
  },
  {
    id: 'dijkstra',
    label: 'Dijkstra Shortest Path',
    code: `def shortest_paths(n, edges, src):
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = {}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if u in dist:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heapq.heappush(pq, (d + w, v))
    return dist

print(shortest_paths(4, [(1, 2, 2), (1, 3, 5), (2, 3, 1), (3, 4, 3)], 1))`,
  },
  {
    id: 'dp-2d',
    label: '2D DP Table (LCS)',
    code: `def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]

print("LCS:", lcs("abcde", "ace"))`,
  },
  {
    id: 'bits',
    label: 'Bitwise Kernighan Count',
    showBits: true,
    code: `def count_bits(n):
    res = 0
    while n:
        n &= n - 1
        res += 1
    return res

print("1-bits in 29:", count_bits(29))`,
  },
];

export const SandboxPage: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].id);
  const [code, setCode] = useState(PRESETS[0].code);
  const [showBits, setShowBits] = useState(false);
  const [mobileView, setMobileView] = useState<'split' | 'editor' | 'visual'>('split');
  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runTrace = async (src: string, bitsFlag: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const res = await pythonEngine.traceSandbox(src, { showBits: bitsFlag });
      setSteps(res.steps);
      setStepIdx(0);
      if (res.error && res.steps.length === 0) {
        setError(res.error);
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSteps([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runTrace(PRESETS[0].code, false);
  }, []);

  const handlePresetChange = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setSelectedPreset(id);
    setCode(p.code);
    const bits = Boolean(p.showBits);
    setShowBits(bits);
    runTrace(p.code, bits);
  };

  return (
    <div className="mx-auto flex max-w-[1520px] flex-col gap-3 px-2.5 py-3 sm:px-4 sm:py-4">
      <div className="flex flex-col gap-2.5 rounded-xl border border-slate-800 bg-[#0d1320] px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 shrink-0 text-sky-400" />
          <h1 className="text-sm font-bold text-white">Custom Python DSA Visual Sandbox</h1>
          <span className="hidden text-xs text-slate-400 md:inline">
            Paste any LeetCode Python snippet + test call to step-trace its data structures.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedPreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-200 sm:w-auto sm:py-1.5"
          >
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                Preset: {p.label}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1.5 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={showBits}
              onChange={(e) => setShowBits(e.target.checked)}
              className="accent-sky-400"
            />
            Show Bit Registers
          </label>

          <button
            type="button"
            onClick={() => runTrace(code, showBits)}
            disabled={loading}
            className="ml-auto flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-50 sm:ml-0 sm:py-1.5"
          >
            <Play className="h-3.5 w-3.5" />
            {loading ? 'Tracing...' : 'Run & Visualize'}
          </button>
        </div>
      </div>

      {/* Mobile View Switcher */}
      <div
        aria-label="Sandbox view switcher"
        className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-[#0d1320] p-1 lg:hidden"
      >
        {(
          [
            { id: 'split', label: 'Split', icon: Columns2 },
            { id: 'editor', label: 'Code', icon: Code2 },
            { id: 'visual', label: 'Visualizer', icon: Eye },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = mobileView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMobileView(item.id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                active ? 'border border-sky-500/40 bg-sky-500/20 text-sky-300' : 'text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-12" style={{ minHeight: 'calc(100vh - 155px)' }}>
        <div
          className={`${
            mobileView === 'editor' || mobileView === 'split' ? 'block' : 'hidden'
          } min-w-0 lg:col-span-5 lg:block`}
        >
          <PythonEditor
            value={code}
            onChange={setCode}
            activeLine={steps[stepIdx]?.line ?? null}
            minHeight={mobileView === 'split' ? '230px' : '380px'}
          />
        </div>
        <div
          className={`${
            mobileView === 'visual' || mobileView === 'split' ? 'block' : 'hidden'
          } min-h-[280px] min-w-0 lg:col-span-7 lg:block`}
        >
          <VisualizerCanvas
            steps={steps}
            currentStepIdx={stepIdx}
            onStepChange={setStepIdx}
            loading={loading}
            error={error}
          />
        </div>
      </div>
    </div>
  );
};
