import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function GoalEntry() {
  const navigate = useNavigate();
  const [goal, setGoal] = useState('');
  const [focused, setFocused] = useState(false);

  const examples = [
    'Build a drone from scratch with autonomous flight',
    'Learn Python backend development and REST APIs',
    'Master digital marketing and paid advertising',
    'Understand music production and sound design',
    'Learn financial accounting from fundamentals',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;
    sessionStorage.setItem('nexus_goal', goal.trim());
    navigate('/compiling');
  };

  return (
    <div className="min-h-screen bg-[#07080b] flex flex-col relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(to right,#e0a24e 1px,transparent 1px),linear-gradient(to bottom,#e0a24e 1px,transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 blur-[180px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-amber-500/5">
        <span className="font-serif text-lg tracking-[0.2em] text-white">NEXUS</span>
        <span className="font-mono text-xs text-amber-200/30 tracking-widest">MISSION OBJECTIVE</span>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-16 relative z-10">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 border border-amber-500/20 bg-amber-500/5 rounded-full px-4 py-1.5 mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-mono text-[10px] text-amber-400/70 tracking-widest uppercase">Universe Compiler Ready</span>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl text-white font-medium leading-tight mb-4">
              Tell NEXUS where you want to go.
            </h1>
            <p className="text-amber-200/40 text-base font-light max-w-lg mx-auto leading-relaxed">
              Your goal will be analyzed, decomposed into a knowledge graph, and calibrated to your current understanding.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className={`relative rounded-2xl border transition-all duration-300 ${
              focused ? 'border-amber-500/40 shadow-[0_0_40px_rgba(224,162,78,0.08)]' : 'border-amber-500/10'
            } bg-[#0d0e12]`}>
              <textarea
                autoFocus
                rows={5}
                value={goal}
                onChange={e => setGoal(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="I want to..."
                className="w-full bg-transparent text-white text-lg px-6 pt-6 pb-4 outline-none resize-none placeholder-amber-100/10 leading-relaxed"
              />
              <div className="px-6 pb-5 flex items-center justify-between">
                <span className="text-[10px] font-mono text-amber-200/20">Be as specific as possible</span>
                <span className={`text-[10px] font-mono transition-colors ${goal.length > 10 ? 'text-amber-400/50' : 'text-amber-200/20'}`}>
                  {goal.length} chars
                </span>
              </div>
            </div>

            {/* Examples */}
            {!goal && (
              <div className="mt-4 space-y-2">
                <p className="text-[10px] font-mono text-amber-200/20 tracking-widest uppercase">Example goals</p>
                <div className="flex flex-wrap gap-2">
                  {examples.map(ex => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setGoal(ex)}
                      className="text-xs text-amber-200/40 hover:text-amber-200/70 border border-amber-500/10 hover:border-amber-500/25 px-3 py-1.5 rounded-lg transition-all"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={goal.trim().length < 5}
              className="mt-8 w-full bg-gradient-to-r from-amber-500 to-amber-700 disabled:opacity-30 text-[#07080b] font-bold py-5 rounded-xl hover:brightness-110 transition-all text-base tracking-widest uppercase shadow-[0_4px_30px_rgba(224,162,78,0.2)]"
            >
              Build My Knowledge Universe
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
