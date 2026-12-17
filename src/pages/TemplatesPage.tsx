import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Copy,
  Dumbbell,
  Lightbulb,
  Play,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { TEMPLATES } from '../data/templates';
import { getProblemsByCategory } from '../data/problems';
import type { DSACategoryId } from '../types/dsa';
import { PythonEditor } from '../components/editor/PythonEditor';
import { pythonEngine } from '../services/pythonEngine';
import { useProgressStore } from '../store/useProgressStore';

export const TemplatesPage: React.FC = () => {
  const { progress, incrementTemplateDrill } = useProgressStore();
  const [selectedCat, setSelectedCat] = useState<DSACategoryId | 'all'>('all');
  const [activeTemplateId, setActiveTemplateId] = useState(TEMPLATES[0].id);
  const [tab, setTab] = useState<'reference' | 'drill'>('reference');
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Drill state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState(false);
  const [checking, setChecking] = useState(false);
  const [drillResult, setDrillResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const visibleTemplates = useMemo(
    () =>
      selectedCat === 'all'
        ? TEMPLATES
        : TEMPLATES.filter((t) => t.category === selectedCat),
    [selectedCat]
  );

  const activeTemplate =
    TEMPLATES.find((t) => t.id === activeTemplateId) ?? visibleTemplates[0] ?? TEMPLATES[0];

  const selectTemplate = (id: string) => {
    setActiveTemplateId(id);
    setAnswers({});
    setShowHints(false);
    setDrillResult(null);
    setMobileListOpen(false);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeTemplate.fullCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleCheckDrill = async () => {
    setChecking(true);
    setDrillResult(null);
    let assembled = activeTemplate.drillCodeWithPlaceholders;
    for (const blank of activeTemplate.drillBlanks) {
      const val = (answers[blank.token] ?? '').trim();
      if (!val) {
        setChecking(false);
        setDrillResult({ ok: false, msg: `Please fill in blank ${blank.token} first.` });
        return;
      }
      assembled = assembled.replace(blank.token, val);
    }

    try {
      const res = await pythonEngine.runRaw(`${assembled}\n${activeTemplate.verificationSnippet}`);
      if (res.ok) {
        incrementTemplateDrill(activeTemplate.id);
        setDrillResult({
          ok: true,
          msg: 'All Python template assertions passed! Muscle memory reinforced.',
        });
      } else {
        setDrillResult({ ok: false, msg: res.error ?? 'Assertion failed.' });
      }
    } catch (err) {
      setDrillResult({
        ok: false,
        msg: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setChecking(false);
    }
  };

  const handleFillAnswers = () => {
    const filled: Record<string, string> = {};
    for (const b of activeTemplate.drillBlanks) {
      filled[b.token] = b.answer;
    }
    setAnswers(filled);
  };

  const relatedProblems = getProblemsByCategory(activeTemplate.category).slice(0, 4);

  return (
    <div className="mx-auto grid max-w-[1440px] gap-3 px-3 py-4 sm:gap-4 sm:px-4 sm:py-5 lg:grid-cols-12">
      {/* Left Sidebar: 18 Categories + Templates */}
      <aside className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-[#0d1320] p-3.5 lg:col-span-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="flex items-center gap-2 text-sm font-bold text-white">
              <BookOpen className="h-4 w-4 text-sky-400" />
              Python Pattern Templates ({TEMPLATES.length})
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Canonical building blocks across all 18 DSA categories.
            </p>
          </div>
        </div>

        {/* Mobile Collapsible Template Picker Button */}
        <button
          type="button"
          onClick={() => setMobileListOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-left text-xs font-semibold text-sky-200 lg:hidden"
        >
          <span className="truncate">
            Template: {activeTemplate.title} ({visibleTemplates.length})
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform ${mobileListOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <div className={`${mobileListOpen ? 'block' : 'hidden'} space-y-2.5 lg:block`}>
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value as any)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-200 sm:py-1.5"
          >
            <option value="all">All 18 DSA Categories ({TEMPLATES.length})</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <div className="max-h-[45vh] space-y-1.5 overflow-y-auto pr-1 lg:max-h-[65vh]">
            {visibleTemplates.map((t) => {
              const drilled = progress.templatesDrilled[t.id] ?? 0;
              const isSelected = t.id === activeTemplate.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTemplate(t.id)}
                  className={`w-full rounded-xl border p-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-sky-400 bg-sky-500/15 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{t.title}</span>
                    {drilled > 0 && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        {drilled}x
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                    {CATEGORY_MAP[t.category].shortTitle} · {t.timeComplexity}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Template View */}
      <section className="min-w-0 space-y-4 rounded-2xl border border-slate-800 bg-[#0d1320] p-3.5 sm:p-5 lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
              {CATEGORY_MAP[activeTemplate.category].title}
            </span>
            <h2 className="mt-1.5 text-xl font-bold text-white">{activeTemplate.title}</h2>
            <p className="mt-1 text-sm text-slate-300">{activeTemplate.summary}</p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setTab('reference')}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                tab === 'reference' ? 'bg-sky-500 text-slate-950' : 'text-slate-300'
              }`}
            >
              Reference
            </button>
            <button
              type="button"
              onClick={() => setTab('drill')}
              className={`flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold ${
                tab === 'drill' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <Dumbbell className="h-3.5 w-3.5" /> Drill From Memory
            </button>
          </div>
        </div>

        {/* Recognition Signals & Pitfalls */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              When To Use
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
              {activeTemplate.whenToUse.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Common Pitfalls
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
              {activeTemplate.pitfalls.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        </div>

        {tab === 'reference' ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-slate-400">
                Time: <strong className="text-slate-200">{activeTemplate.timeComplexity}</strong> ·
                Space: <strong className="text-slate-200">{activeTemplate.spaceComplexity}</strong>
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
              >
                <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied!' : 'Copy Python'}
              </button>
            </div>
            <PythonEditor value={activeTemplate.fullCode} readOnly minHeight="240px" />
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-950/10 p-3 sm:p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Fill in the key invariant blanks, then verify in live Python:</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHints((s) => !s)}
                  className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-amber-300"
                >
                  <Lightbulb className="h-3 w-3" /> {showHints ? 'Hide Hints' : 'Show Hints'}
                </button>
                <button
                  type="button"
                  onClick={handleFillAnswers}
                  className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300"
                >
                  Fill Answers
                </button>
              </div>
            </div>

            <pre className="max-w-full overflow-x-auto rounded-lg border border-slate-800 bg-[#0b101b] p-3 font-mono text-xs text-slate-200">
              {activeTemplate.drillCodeWithPlaceholders}
            </pre>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {activeTemplate.drillBlanks.map((b) => (
                <div key={b.token} className="space-y-1">
                  <label className="block font-mono text-[11px] font-semibold text-amber-300">
                    {b.token}
                  </label>
                  <input
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={answers[b.token] ?? ''}
                    onChange={(e) => setAnswers({ ...answers, [b.token]: e.target.value })}
                    placeholder="Type Python expression..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 font-mono text-base text-white focus:border-amber-400 focus:outline-none sm:py-1.5 sm:text-xs"
                  />
                  {showHints && <p className="text-[11px] text-slate-400">{b.hint}</p>}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={handleCheckDrill}
                disabled={checking}
                className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                {checking ? 'Testing in Python...' : 'Verify Template'}
              </button>
            </div>

            {drillResult && (
              <div
                className={`flex items-center gap-2 rounded-lg border p-2.5 text-xs ${
                  drillResult.ok
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                }`}
              >
                {drillResult.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                )}
                <span className="font-mono">{drillResult.msg}</span>
              </div>
            )}
          </div>
        )}

        {/* Linked Flagship Problems */}
        <div className="border-t border-slate-800 pt-3">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Practice With Related Flagship Problems
          </div>
          <div className="flex flex-wrap gap-2">
            {relatedProblems.map((p) => (
              <Link
                key={p.slug}
                to={`/problem/${p.slug}`}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:border-sky-400 hover:text-sky-300"
              >
                #{p.leetcodeId} {p.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
