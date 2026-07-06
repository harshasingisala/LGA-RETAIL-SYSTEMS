import React from 'react';
import { useNavigate } from 'react-router-dom';
import { buildDomainList, nexusStore } from '../lib/nexusStore';
import GradientButton from '../components/GradientButton';
import NexusLogo from '../components/NexusLogo';

export default function DomainSelection() {
  const navigate = useNavigate();
  const domains = buildDomainList();

  const selectDomain = (key: string) => {
    nexusStore.saveSelectedDomain(key as any);
    nexusStore.saveGoalText(domains.find(d => d.key === key as any)?.title || 'Master a domain');
    navigate('/compiling');
  };

  return (
    <div className="min-h-screen bg-[#07080b] starfield flex flex-col overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#e0a24e_1px,transparent_1px),linear-gradient(to_bottom,#e0a24e_1px,transparent_1px)] bg-[size:80px_80px]" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <header className="mb-10 flex flex-col items-start gap-4">
          <NexusLogo />
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.4em] text-amber-200/40">What Do You Want to Master?</p>
            <h1 className="mt-2 font-serif text-5xl text-white max-w-3xl">Choose a Knowledge Universe to begin your journey.</h1>
          </div>
          <p className="text-amber-200/60 max-w-2xl text-sm leading-relaxed">Select one of five premium learning paths designed to build your skill map with adaptive calibration and mission-driven progress.</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          {domains.map(domain => (
            <div key={domain.key} className="panel p-6 border-amber-500/10 hover:border-amber-500/30 transition-all duration-300">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-amber-400 text-xs uppercase tracking-[0.3em] font-mono mb-3">{domain.title}</p>
                  <h2 className="text-2xl font-serif text-white mb-4">{domain.description}</h2>
                  <div className="grid gap-2 text-sm text-amber-200/70">
                    <span>{domain.journeySize} • {domain.conceptCount} concepts</span>
                    <span>Difficulty: {domain.difficulty}</span>
                  </div>
                </div>
                <div className="rounded-full border border-amber-500/10 bg-[#0d0e12] px-4 py-3 text-xs font-mono uppercase text-amber-200/40">Path</div>
              </div>
              <GradientButton onClick={() => selectDomain(domain.key)} className="mt-6 w-full">
                Enter {domain.title}
              </GradientButton>
            </div>
          ))}
        </div>

        <div className="mt-10 panel p-6 border-amber-500/10">
          <div className="text-white text-sm font-semibold mb-3">Custom Goal</div>
          <p className="text-amber-200/40 text-sm mb-5">If you already have a specific learning objective, set it up directly without delaying the curated universes.</p>
          <GradientButton onClick={() => navigate('/goal-entry')} className="w-full">Use Custom Goal</GradientButton>
        </div>
      </div>
    </div>
  );
}
