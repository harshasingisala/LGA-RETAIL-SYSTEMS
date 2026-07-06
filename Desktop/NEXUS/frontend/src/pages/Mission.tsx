import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { missionApi, clearAuth } from '../lib/api';

export default function Mission() {
  const navigate = useNavigate();
  const [mission, setMission] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'content' | 'ready'>('content');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    loadMission();
  }, []);

  async function loadMission() {
    try {
      const res = await missionApi.getCurrent();
      setMission(res.mission);
    } catch (err: any) {
      if (err.status === 401) { clearAuth(); navigate('/login'); return; }
      setError(err.message || 'No active mission found');
    } finally {
      setLoading(false);
    }
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const pct = el.scrollTop / Math.max(el.scrollHeight - el.clientHeight, 1);
    setScrollProgress(Math.round(pct * 100));
    if (pct > 0.5) setPhase('ready');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !mission) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center">
        <div className="text-center space-y-6 max-w-sm">
          <div className="text-5xl">🎯</div>
          <h2 className="font-serif text-2xl text-white">No active mission</h2>
          <p className="text-amber-200/40 text-sm">{error || 'Complete onboarding to generate your first mission.'}</p>
          <button onClick={() => navigate('/dashboard')} className="text-amber-400 border border-amber-500/20 px-6 py-2 rounded-xl text-sm hover:border-amber-500/50 transition-colors">
            ← Return to Universe
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] relative overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: 'linear-gradient(to right,#e0a24e 1px,transparent 1px),linear-gradient(to bottom,#e0a24e 1px,transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#07080b]/90 border-b border-amber-500/5 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Header provided by Navbar */}
          {/* Reading progress */}
          <div className="flex items-center gap-2">
            <div className="h-1 w-24 bg-amber-500/10 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500/60 rounded-full transition-all duration-300" style={{ width: `${scrollProgress}%` }} />
            </div>
            <span className="font-mono text-[9px] text-amber-200/30">{scrollProgress}%</span>
          </div>
        </div>
      </header>

      {/* Scrollable content */}
      <div
        onScroll={handleScroll}
        className="overflow-y-auto h-[calc(100vh-65px)]"
      >
        <div className="max-w-3xl mx-auto px-6 py-10">
          {/* Mission header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[9px] px-2.5 py-1 rounded-full tracking-widest uppercase">
                {mission.type || 'CONCEPT'}
              </span>
              <span className="text-amber-200/30 font-mono text-xs">~{mission.recommendedMinutes || 25} min</span>
            </div>

            <h1 className="font-serif text-3xl md:text-4xl text-white font-medium leading-tight mb-4">
              {mission.title}
            </h1>

            {/* Objective */}
            <div className="bg-gradient-to-r from-amber-500/5 to-transparent border-l-2 border-amber-500/50 pl-5 py-3 mb-6">
              <div className="text-[9px] font-mono text-amber-400/70 tracking-widest uppercase mb-1">Objective</div>
              <p className="text-amber-200/80 text-sm leading-relaxed">{mission.objective}</p>
            </div>

            {/* Why it matters */}
            {mission.why && (
              <div className="bg-[#0d0e12] border border-amber-500/8 rounded-xl p-5 mb-6">
                <div className="text-[9px] font-mono text-amber-200/30 tracking-widest uppercase mb-2">Why This Matters</div>
                <p className="text-white/70 text-sm leading-relaxed">{mission.why}</p>
              </div>
            )}
          </div>

          {/* Explanation */}
          {mission.explanation && (
            <section className="mb-8">
              <h2 className="font-serif text-xl text-white mb-4 font-medium">Understanding the Concept</h2>
              <div className="text-amber-100/70 text-sm leading-[1.9] space-y-4">
                {mission.explanation.split('\n\n').map((para: string, i: number) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {/* Example */}
          {mission.example && (
            <section className="mb-8">
              <h2 className="font-serif text-xl text-white mb-4 font-medium">Worked Example</h2>
              <div className="bg-[#0d0e12] border border-amber-500/8 rounded-xl p-6 font-mono text-sm text-amber-100/60 whitespace-pre-wrap leading-relaxed">
                {mission.example}
              </div>
            </section>
          )}

          {/* Task */}
          {mission.task && (
            <section className="mb-8">
              <h2 className="font-serif text-xl text-white mb-4 font-medium">Your Challenge</h2>
              <div className="bg-gradient-to-br from-[#1a1b23] to-[#111218] border border-amber-500/15 rounded-xl p-6">
                <p className="text-amber-200/80 text-sm leading-relaxed">{mission.task}</p>
              </div>
            </section>
          )}

          {/* Resources */}
          {mission.resources?.length > 0 && (
            <section className="mb-10">
              <h2 className="font-serif text-xl text-white mb-4 font-medium">Resources</h2>
              <div className="space-y-2">
                {mission.resources.map((r: any, i: number) => (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 bg-[#0d0e12] border border-amber-500/8 hover:border-amber-500/25 rounded-xl px-5 py-4 text-sm text-amber-200/60 hover:text-white transition-all"
                  >
                    <span className="text-amber-500/50">↗</span>
                    <span>{r.title || r.url}</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* CTA */}
          <div className={`sticky bottom-0 pb-0 pt-4 transition-all duration-500 ${phase === 'ready' ? 'opacity-100' : 'opacity-40'}`}>
            <div className="bg-[#07080b]/90 backdrop-blur-xl border-t border-amber-500/10 rounded-t-2xl px-6 py-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-mono text-amber-200/40">Mission complete?</div>
                <div className="text-sm text-white font-medium">{mission.focus || mission.concept}</div>
              </div>
              <button
                onClick={() => {
                  sessionStorage.setItem('nexus_active_mission', JSON.stringify(mission));
                  navigate('/checkpoint');
                }}
                className="bg-gradient-to-r from-amber-500 to-amber-700 text-[#07080b] font-bold px-8 py-3.5 rounded-xl hover:brightness-110 transition-all text-sm tracking-widest uppercase shadow-[0_4px_20px_rgba(224,162,78,0.2)]"
              >
                Complete → Checkpoint
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
