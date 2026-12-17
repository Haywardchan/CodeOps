import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from './store/useProgressStore';
import { Navbar } from './components/layout/Navbar';
import { RoadmapDashboard } from './pages/RoadmapDashboard';
import { ProblemWorkspace } from './pages/ProblemWorkspace';
import { TemplatesPage } from './pages/TemplatesPage';
import { SandboxPage } from './pages/SandboxPage';

export const App: React.FC = () => {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#090d16] text-slate-100">
          <Navbar />
          <main className="pb-20 md:pb-4">
            <Routes>
              <Route path="/" element={<RoadmapDashboard />} />
              <Route path="/problem/:slug" element={<ProblemWorkspace />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/sandbox" element={<SandboxPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ProgressProvider>
  );
};

export default App;
