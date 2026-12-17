import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Code2,
  Filter,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { PROBLEMS } from '../data/problems';
import { TEMPLATES } from '../data/templates';
import type { DSACategoryId } from '../types/dsa';
import { useProgressStore } from '../store/useProgressStore';

const DIFF_BADGE: Record<string, string> = {
  Easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Hard: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

export const RoadmapDashboard: React.FC = () => {
  const { progress } = useProgressStore();
  const [selectedCat, setSelectedCat] = useState<DSACategoryId | 'all'>('all');
  const [difficulty, setDifficulty] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsolved' | 'guided' | 'arena'>('all');
  const [search, setSearch] = useState('');

  const tiers = useMemo(() => {
    const grouped: Record<number, typeof CATEGORIES> = {};
    for (const c of CATEGORIES) {
      if (!grouped[c.tier]) grouped[c.tier] = [];
      grouped[c.tier].push(c);
    }
    return Object.entries(grouped)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([tier, cats]) => ({ tier: Number(tier), cats }));
  }, []);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROBLEMS.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      const gDone = Boolean(progress.guidedSolved[p.slug]);
      const aDone = Boolean(progress.arenaSolved[p.slug]);
      if (statusFilter === 'unsolved' && (gDone || aDone)) return false;
      if (statusFilter === 'guided' && !gDone) return false;
      if (statusFilter === 'arena' && !aDone) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !String(p.leetcodeId).includes(q) &&
        !CATEGORY_MAP[p.category].title.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCat, difficulty, statusFilter, search, progress]);

  const guidedTotal = Object.values(progress.guidedSolved).filter(Boolean).length;
  const arenaTotal = Object.keys(progress.arenaSolved).length;
  const drilledTemplates = Object.keys(progress.templatesDrilled).length;
  const activeCategoryObj = selectedCat !== 'all' ? CATEGORY_MAP[selectedCat] : null;

  return (
    <div className="mx-auto max-w-[1440px] space-y-4 px-3 py-4 sm:space-y-6 sm:px-4 sm:py-6">
      {/* Hero Summary */}
      <section className="grid gap-3 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900/90 via-[#0d1320] to-sky-950/30 p-4 sm:gap-4 sm:p-5 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
            <Sparkles className="h-3 w-3" /> CodeOps Interactive Python DSA
          </div>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
            Master All 18 LeetCode DSA Patterns Visually
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Watch step-by-step data structure animations, build each Python solution block when
            prompted, drill canonical templates, and conquer livecoding interviews.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
          <div className="text-xs text-slate-400">Guided Step-by-Step</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-sky-300">{guidedTotal}</span>
            <span className="font-mono text-xs text-slate-500">/ {PROBLEMS.length}</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-sky-400 transition-all"
              style={{ width: `${(guidedTotal / PROBLEMS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
          <div className="text-xs text-slate-400">Livecoding &amp; Templates</div>
          <div className="mt-1 flex items-baseline gap-3">
            <div>
              <span className="font-mono text-2xl font-bold text-emerald-300">{arenaTotal}</span>
              <span className="ml-1 text-xs text-slate-500">livecoded</span>
            </div>
            <div>
              <span className="font-mono text-lg font-bold text-amber-300">{drilledTemplates}</span>
              <span className="ml-1 text-xs text-slate-500">/ {TEMPLATES.length} drilled</span>
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <Link
              to="/templates"
              className="text-xs font-medium text-sky-300 hover:underline"
            >
              Drill Templates →
            </Link>
          </div>
        </div>
      </section>

      {/* 18-Category Prerequisite Roadmap */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d1320] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-white">
              18-Category DSA Prerequisite Roadmap
            </h2>
            <p className="text-xs text-slate-400">
              Click any pattern node to filter its problems and inspect its mental model.
            </p>
          </div>
          {selectedCat !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedCat('all')}
              className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
            >
              Show All 18 Categories
            </button>
          )}
        </div>

        <div className="space-y-3">
          {tiers.map(({ tier, cats }) => (
            <div key={tier} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
              <span className="w-14 shrink-0 font-mono text-[11px] font-semibold uppercase text-slate-500">
                Tier {tier}
              </span>
              <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {cats.map((cat) => {
                  const catProbs = PROBLEMS.filter((p) => p.category === cat.id);
                  const catSolved = catProbs.filter(
                    (p) => progress.guidedSolved[p.slug] || progress.arenaSolved[p.slug]
                  ).length;
                  const isSelected = selectedCat === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCat(isSelected ? 'all' : cat.id)}
                      className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                        isSelected
                          ? 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800/80'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold">{cat.shortTitle}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {catSolved}/{catProbs.length} done
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {activeCategoryObj && (
          <div className="mt-4 rounded-xl border border-sky-500/30 bg-sky-950/20 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-sky-200">{activeCategoryObj.title}</div>
              <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                {activeCategoryObj.typicalComplexity}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">{activeCategoryObj.summary}</p>
            <p className="mt-1.5 text-xs text-sky-200">
              <strong>Mental Model:</strong> {activeCategoryObj.keyMentalModel}
            </p>
          </div>
        )}
      </section>

      {/* Filter Bar & 75-Problem Table */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d1320] p-4">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md sm:flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem title, #ID, or pattern..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-500" />
            {(['all', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  difficulty === d
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {d === 'all' ? 'All Diff' : d}
              </button>
            ))}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300"
            >
              <option value="all">All Status</option>
              <option value="unsolved">Unsolved</option>
              <option value="guided">Guided Mastered</option>
              <option value="arena">Livecoded</option>
            </select>
          </div>
        </div>

        {/* Mobile Problem Cards */}
        <div className="space-y-2 md:hidden">
          {filteredProblems.map((p) => {
            const gDone = Boolean(progress.guidedSolved[p.slug]);
            const aDone = Boolean(progress.arenaSolved[p.slug]);
            return (
              <Link
                key={p.slug}
                to={`/problem/${p.slug}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 active:bg-slate-800"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {aDone ? (
                      <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
                    ) : gDone ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-700" />
                    )}
                    <span className="font-mono text-xs text-slate-400">#{p.leetcodeId}</span>
                    <span className="truncate text-sm font-semibold text-slate-100">{p.title}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${DIFF_BADGE[p.difficulty]}`}>
                      {p.difficulty}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {CATEGORY_MAP[p.category].shortTitle}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {p.guidedSteps.length} steps
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-sky-400" />
              </Link>
            );
          })}
          {filteredProblems.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-500">
              No problems match your current filters.
            </div>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 pr-3">#</th>
                <th className="py-2.5 pr-3">Problem</th>
                <th className="py-2.5 pr-3">Category</th>
                <th className="py-2.5 pr-3">Difficulty</th>
                <th className="py-2.5 pr-3">Steps</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredProblems.map((p) => {
                const gDone = Boolean(progress.guidedSolved[p.slug]);
                const aDone = Boolean(progress.arenaSolved[p.slug]);
                return (
                  <tr key={p.slug} className="group hover:bg-slate-900/60">
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-1.5">
                        {aDone ? (
                          <span title="Livecoded">
                            <Trophy className="h-4 w-4 text-amber-400" />
                          </span>
                        ) : gDone ? (
                          <span title="Guided Complete">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          </span>
                        ) : (
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-400">{p.leetcodeId}</td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-100">
                      <Link to={`/problem/${p.slug}`} className="hover:text-sky-300">
                        {p.title}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                        {CATEGORY_MAP[p.category].shortTitle}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={`rounded border px-2 py-0.5 text-[11px] font-medium ${DIFF_BADGE[p.difficulty]}`}>
                        {p.difficulty}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-400">
                      {p.guidedSteps.length} steps
                    </td>
                    <td className="py-2.5 text-right">
                      <Link
                        to={`/problem/${p.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500 hover:text-slate-950"
                      >
                        <Code2 className="h-3 w-3" /> Practice <ChevronRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredProblems.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-500">
              No problems match your current filters.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
