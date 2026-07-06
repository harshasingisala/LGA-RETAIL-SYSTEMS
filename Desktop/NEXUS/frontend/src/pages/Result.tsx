import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLastResult } from '../lib/api';

export default function Result() {
  const navigate = useNavigate();
  const [result, setResult] = useState<any>(null);
  const [revealed, setRevealed] = useState(false);
  const [scoreAnim, setScoreAnim] = useState(0);

  useEffect(() => {
    const r = getLastResult();
    if (!r) { navigate('/dashboard'); return; }
    setResult(r);
    // Stagger reveal
    setTimeout(() => setRevealed(true), 300);
    // Animate score counter
    const target = r.score || 0;
    let cur = 0;
    const step = Math.max(1, Math.round(target / 30));
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      setScoreAnim(cur);
      if (cur >= target) clearInterval(t);
    }, 40);
    return () => clearInterval(t);
  }, []);

  if (!result) return null;

  const passed = result.score >= 60;
  const stateDelta = result.stateDelta || {};
  const changedConcepts = Object.entries(stateDelta);
  const hasMisconceptions = result.misconceptions?.length > 0;
  const hasUnlocks = result.newUnlocks?.length > 0;

  const stateLabel = (s: string) => {
    const m: Record<string, string> = {
      STRONG: 'Mastered', IN_PROGRESS: 'Learning', GAP: 'Gap Identified',
      WEAK: 'Weak Signal', LOCKED: 'Locked', UNEXPLORED: 'Unexplored',
    };
    return m[s] || s;
  };

  const stateColor = (s: string) => {
    const m: Record<string, string> = {
      STRONG: '#4ade80', IN_PROGRESS: '#e0a24e', GAP: '#f87171',
      WEAK: '#fb923c', LOCKED: '#6b7280', UNEXPLORED: '#6b7280',
    };
    return m[s] || '#aaa';
  };

  return (
    <div className="min-h-screen bg-[#07080b] flex flex-col relative overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: 'linear-gradient(to right,#e0a24e 1px,transparent 1px),linear-gradient(to bottom,#e0a24e 1px,transparent 1px)',
          backgroundSize: '70px 70px',
        }}
      />
      {/* Ambient */}
      <div className={`absolute top-0 inset-x-0 h-72 transition-all duration-1000 pointer-events-none ${
        passed ? 'bg-gradient-to-b from-green-500/5 to-transparent' : 'bg-gradient-to-b from-amber-500/8 to-transparent'
      }`} />

      {/* Header provided by Navbar */}

      <div className="flex-1 flex items-center justify-center px-4 py-12 relative z-10">
        <div className={`w-full max-w-lg transition-all duration-700 ${revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>

          {/* UNDERSTANDING UPDATED header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 border border-amber-500/20 bg-amber-500/5 rounded-full px-4 py-1.5 mb-5">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-mono text-[10px] text-amber-400/70 tracking-widest uppercase">Understanding Updated</span>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl text-white font-medium">
              {passed ? 'Knowledge Integrated' : 'Gap Mapped'}
            </h1>
            <p className="text-amber-200/40 text-sm mt-2 font-light">
              {passed
                ? 'Your evidence has been recorded. The universe is adapting.'
                : 'Your knowledge map has been updated. A corrective path is now set.'}
            </p>
          </div>

          {/* Score ring */}
          <div className="flex justify-center mb-8">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 absolute inset-0">
                <circle cx="72" cy="72" r="58" fill="none" stroke="rgba(224,162,78,0.06)" strokeWidth="7" />
                <circle
                  cx="72" cy="72" r="58" fill="none"
                  stroke={passed ? '#4ade80' : '#f87171'}
                  strokeWidth="7"
                  strokeDasharray="364"
                  strokeDashoffset={364 - (364 * scoreAnim) / 100}
                  style={{ transition: 'stroke-dashoffset 0.05s linear' }}
                />
              </svg>
              <div className="text-center z-10">
                <div className="font-mono text-3xl font-bold text-white">{scoreAnim}%</div>
                <div className={`text-[9px] font-mono tracking-widest uppercase mt-1 ${passed ? 'text-green-400' : 'text-red-400'}`}>
                  {passed ? 'PASSED' : 'REVIEW'}
                </div>
              </div>
            </div>
          </div>

          {/* State Delta cards */}
          {changedConcepts.length > 0 && (
            <div className="mb-5">
              <div className="text-[9px] font-mono text-amber-200/30 tracking-widest uppercase mb-3">Concept States Updated</div>
              <div className="space-y-2">
                {changedConcepts.map(([conceptId, newState]: [string, any]) => (
                  <div
                    key={conceptId}
                    className="flex items-center justify-between bg-[#0d0e12] border border-amber-500/10 rounded-xl px-5 py-3"
                  >
                    <span className="text-sm text-white font-medium capitalize">{conceptId.replace(/_/g, ' ')}</span>
                    <span
                      className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border"
                      style={{
                        color: stateColor(newState as string),
                        borderColor: stateColor(newState as string) + '40',
                        backgroundColor: stateColor(newState as string) + '15',
                      }}
                    >
                      {stateLabel(newState as string)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* XP Gained */}
          {result.xpGained > 0 && (
            <div className="mb-5 bg-amber-500/5 border border-amber-500/15 rounded-xl px-5 py-3 flex items-center justify-between">
              <span className="text-sm text-amber-200/60 font-light">XP Earned</span>
              <span className="font-mono text-lg text-amber-400 font-bold">+{result.xpGained}</span>
            </div>
          )}

          {/* Misconceptions */}
          {hasMisconceptions && (
            <div className="mb-5 bg-purple-500/5 border border-purple-500/20 rounded-xl px-5 py-4">
              <div className="text-[9px] font-mono text-purple-400 tracking-widest uppercase mb-2">Misconception Detected</div>
              <ul className="space-y-1">
                {result.misconceptions.map((m: string, i: number) => (
                  <li key={i} className="text-xs text-purple-200/70 font-light leading-relaxed flex gap-2">
                    <span className="text-purple-500/60 shrink-0 mt-0.5">◆</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* New unlocks */}
          {hasUnlocks && (
            <div className="mb-5 bg-green-500/5 border border-green-500/15 rounded-xl px-5 py-4">
              <div className="text-[9px] font-mono text-green-400 tracking-widest uppercase mb-2">New Path Unlocked</div>
              <div className="space-y-1">
                {result.newUnlocks.map((u: string, i: number) => (
                  <div key={i} className="text-xs text-green-200/70 font-light flex gap-2">
                    <span className="text-green-500/60">→</span>
                    <span>{u}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next action hint */}
          <div className="mb-8 text-center">
            <p className="text-xs text-amber-200/30 font-light">
              {passed
                ? 'Your next mission has been recalculated based on this performance.'
                : 'A targeted corrective mission has been prepared for the identified gaps.'}
            </p>
          </div>

          {/* CTA */}
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-700 text-[#07080b] font-bold py-5 rounded-xl hover:brightness-110 transition-all text-sm tracking-widest uppercase shadow-[0_4px_30px_rgba(224,162,78,0.25)]"
          >
            Return to My Universe →
          </button>

          <button
            onClick={() => navigate('/mission')}
            className="w-full mt-3 border border-amber-500/15 text-amber-200/50 hover:text-white hover:border-amber-500/40 py-3 rounded-xl transition-all text-xs font-mono tracking-widest uppercase"
          >
            Continue to Next Mission
          </button>
        </div>
      </div>
    </div>
  );
}
