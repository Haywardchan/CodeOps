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

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
      active
        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#090d16]/95 backdrop-blur">
      <div className="mx-auto flex h-13 max-w-[1600px] items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold tracking-tight text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-black text-slate-950">
              AF
            </span>
            <span className="text-sm">AlgoForge</span>
            <span className="hidden rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
              Python DSA
            </span>
          </Link>

          <nav className="flex items-center gap-1.5">
            <Link to="/" className={navLinkClass(location.pathname === '/')}>
              <Layers className="h-3.5 w-3.5" />
              Roadmap &amp; 75 Problems
            </Link>
            <Link to="/templates" className={navLinkClass(location.pathname.startsWith('/templates'))}>
              <BookOpen className="h-3.5 w-3.5" />
              Templates &amp; Drills
            </Link>
            <Link to="/sandbox" className={navLinkClass(location.pathname.startsWith('/sandbox'))}>
              <FlaskConical className="h-3.5 w-3.5" />
              Visual Sandbox
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs text-slate-300 md:flex">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono font-semibold text-white">{solvedCount}</span>
            <span className="text-slate-500">/ {PROBLEMS.length} mastered</span>
          </div>

          <div
            title={statusDetail}
            className={`flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${
              engineStatus === 'ready'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : engineStatus === 'running'
                ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                : engineStatus === 'error'
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            <Cpu className={`h-3 w-3 ${engineStatus === 'loading' || engineStatus === 'running' ? 'animate-pulse' : ''}`} />
            <span>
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
  );
};
