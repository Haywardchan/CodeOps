import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Cpu, FlaskConical, Layers, Trophy } from 'lucide-react';
import { pythonEngine, type EngineStatus } from '../../services/pythonEngine';
import { useProgressStore } from '../../store/useProgressStore';
import { PROBLEMS } from '../../data/problems';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [engineStatus, setEngineStatus] = useState<EngineStatus>(pythonEngine.getStatus());
  const [statusDetail, setStatusDetail] = useState('Initializing Python 3.12...');
  const { progress } = useProgressStore();

  useEffect(() => {
    return pythonEngine.subscribe((st, detail) => {
      setEngineStatus(st);
      if (detail) setStatusDetail(detail);
    });
  }, []);

  const solvedCount = new Set([
    ...Object.keys(progress.guidedSolved).filter((k) => progress.guidedSolved[k]),
    ...Object.keys(progress.arenaSolved),
  ]).size;

  const isRoadmapActive =
    location.pathname === '/' || location.pathname.startsWith('/problem');
  const isTemplatesActive = location.pathname.startsWith('/templates');
  const isSandboxActive = location.pathname.startsWith('/sandbox');

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
      active
        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  const mobileTabClass = (active: boolean) =>
    `flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
      active ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#090d16]/95 backdrop-blur">
        <div className="mx-auto flex h-13 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-4 lg:gap-6">
            <Link to="/" className="flex shrink-0 items-center gap-2 font-bold tracking-tight text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-black text-slate-950">
                CO
              </span>
              <span className="text-sm">CodeOps</span>
              <span className="hidden rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
                Python DSA
              </span>
            </Link>

            <nav className="hidden items-center gap-1.5 md:flex">
              <Link to="/" className={navLinkClass(isRoadmapActive)}>
                <Layers className="h-3.5 w-3.5" />
                Roadmap &amp; 75 Problems
              </Link>
              <Link to="/templates" className={navLinkClass(isTemplatesActive)}>
                <BookOpen className="h-3.5 w-3.5" />
                Templates &amp; Drills
              </Link>
              <Link to="/sandbox" className={navLinkClass(isSandboxActive)}>
                <FlaskConical className="h-3.5 w-3.5" />
                Visual Sandbox
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-slate-800 bg-slate-900/80 px-2 py-1 text-[11px] text-slate-300 sm:gap-1.5 sm:px-2.5 sm:text-xs">
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono font-semibold text-white">{solvedCount}</span>
              <span className="font-mono text-slate-500 sm:hidden">/{PROBLEMS.length}</span>
              <span className="hidden text-slate-500 sm:inline">/ {PROBLEMS.length} mastered</span>
            </div>

            <div
              title={statusDetail}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-1 font-mono text-[11px] sm:gap-1.5 sm:px-2.5 ${
                engineStatus === 'ready'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : engineStatus === 'running'
                  ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                  : engineStatus === 'error'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              <Cpu
                className={`h-3 w-3 ${
                  engineStatus === 'loading' || engineStatus === 'running' ? 'animate-pulse' : ''
                }`}
              />
              <span className="sm:hidden">
                {engineStatus === 'ready'
                  ? 'Py 3.12'
                  : engineStatus === 'running'
                  ? 'Running'
                  : engineStatus === 'error'
                  ? 'Error'
                  : 'Loading...'}
              </span>
              <span className="hidden sm:inline">
                {engineStatus === 'ready'
                  ? 'Python 3.12 Ready'
                  : engineStatus === 'running'
                  ? 'Running...'
                  : engineStatus === 'error'
                  ? 'Engine Error'
                  : 'Loading Pyodide...'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-[#090d16]/95 backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-3">
          <Link to="/" className={mobileTabClass(isRoadmapActive)}>
            <Layers className="h-4 w-4" />
            <span>Roadmap</span>
          </Link>
          <Link to="/templates" className={mobileTabClass(isTemplatesActive)}>
            <BookOpen className="h-4 w-4" />
            <span>Templates</span>
          </Link>
          <Link to="/sandbox" className={mobileTabClass(isSandboxActive)}>
            <FlaskConical className="h-4 w-4" />
            <span>Sandbox</span>
          </Link>
        </div>
      </nav>
    </>
  );
};
