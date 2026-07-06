import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi, saveAuth } from '../lib/api';
import NexusLogo from '../components/NexusLogo';

type Mode = 'login' | 'signup';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [transitioning, setTransitioning] = useState(false);
  const [transitionPhase, setTransitionPhase] = useState(0);
  const [hasExistingGoal, setHasExistingGoal] = useState(false);

  // Clear any stale errors when switching mode
  useEffect(() => { setError(''); }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');

    try {
      const data = mode === 'login'
        ? await authApi.login(email, password)
        : await authApi.signup(email);

      saveAuth(data.token, data.user);
      setHasExistingGoal(data.hasExistingGoal);

      // Trigger cinematic transition
      setTransitioning(true);
      setTransitionPhase(1);
      setTimeout(() => setTransitionPhase(2), 1200);
      setTimeout(() => setTransitionPhase(3), 2400);
      setTimeout(() => {
        if (data.hasExistingGoal) {
          navigate('/dashboard');
        } else {
          navigate('/onboarding');
        }
      }, 3600);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  const transitionMessages = [
    'INITIALIZING NEXUS',
    hasExistingGoal ? 'RESTORING LEARNER CONTEXT' : 'PREPARING JOURNEY',
    'MAPPING YOUR PATH',
    'READY',
  ];

  if (transitioning) {
    return (
      <div className="fixed inset-0 bg-[#07080b] flex items-center justify-center overflow-hidden">
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(to right,#e0a24e 1px,transparent 1px),linear-gradient(to bottom,#e0a24e 1px,transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        {/* Expanding rings */}
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className="absolute rounded-full border border-amber-500/10"
            style={{
              width: `${i * 200}px`,
              height: `${i * 200}px`,
              animation: `ringExpand ${1 + i * 0.4}s ease-out forwards`,
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}

        {/* SVG connection lines */}
        <svg
          className="absolute inset-0 w-full h-full"
          style={{ opacity: transitionPhase >= 2 ? 0.4 : 0, transition: 'opacity 0.8s ease' }}
        >
          {[[50,30,50,50],[70,40,50,50],[30,60,50,50],[60,70,50,50],[40,25,50,50]].map(([x1,y1,x2,y2], i) => (
            <line
              key={i}
              x1={`${x1}%`} y1={`${y1}%`}
              x2={`${x2}%`} y2={`${y2}%`}
              stroke="#e0a24e" strokeWidth="0.5"
              strokeDasharray="4 6"
              style={{ animation: 'flow 3s linear infinite' }}
            />
          ))}
          {[[50,30],[70,40],[30,60],[60,70],[40,25]].map(([cx,cy], i) => (
            <circle key={i} cx={`${cx}%`} cy={`${cy}%`} r="3" fill="#e0a24e" opacity="0.6" />
          ))}
        </svg>

        {/* Central core */}
        <div className="relative z-10 text-center select-none">
          <div className="w-20 h-20 mx-auto mb-8 relative flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-amber-500/30 animate-ping" style={{ animationDuration: '2s' }} />
            <div className="absolute inset-2 rounded-full border border-amber-500/50" />
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-[0_0_30px_rgba(224,162,78,0.6)]" />
          </div>
          <div className="font-serif text-2xl tracking-[0.25em] text-white mb-6 uppercase">NEXUS</div>
          <div className="h-6">
            {transitionMessages.map((msg, i) => (
              <div
                key={msg}
                className="font-mono text-xs tracking-[0.3em] uppercase transition-all duration-500 absolute inset-x-0"
                style={{
                  opacity: transitionPhase === i + 1 ? 1 : 0,
                  transform: `translateY(${transitionPhase === i + 1 ? 0 : 10}px)`,
                  color: 'rgba(224,162,78,0.7)',
                }}
              >
                {msg}
              </div>
            ))}
          </div>
        </div>

        <style>{`
          @keyframes ringExpand {
            from { transform: scale(0.3); opacity: 0.6; }
            to { transform: scale(1); opacity: 0; }
          }
          @keyframes flow { to { stroke-dashoffset: -100; } }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] starfield flex items-center justify-center px-4">
      {/* Ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-10">
          <NexusLogo />
        </div>

        {/* Mode Toggle */}
        <div className="flex mb-8 bg-[#0b0c0f] rounded-xl p-1 border border-amber-500/10">
          {(['login', 'signup'] as Mode[]).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2.5 rounded-lg text-xs font-mono tracking-widest uppercase transition-all duration-200 ${
                mode === m
                  ? 'bg-amber-500/10 text-white border border-amber-500/20'
                  : 'text-amber-200/40 hover:text-amber-200/70'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="panel p-8 border-amber-500/10">
          {error && (
            <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-xs font-mono">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-mono text-amber-200/40 uppercase tracking-widest mb-2">Email</label>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#0d0e12] border border-amber-500/15 focus:border-amber-500/40 text-white rounded-xl px-4 py-3.5 text-sm outline-none transition-colors placeholder-amber-100/10"
              />
            </div>

            {mode === 'login' && (
              <div>
                <label className="block text-[10px] font-mono text-amber-200/40 uppercase tracking-widest mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0d0e12] border border-amber-500/15 focus:border-amber-500/40 text-white rounded-xl px-4 py-3.5 text-sm outline-none transition-colors"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-700 disabled:opacity-40 text-[#07080b] font-bold py-4 rounded-xl transition-all hover:brightness-110 text-sm tracking-wide shadow-[0_4px_20px_rgba(224,162,78,0.2)] mt-2"
            >
              {loading ? 'Authenticating...' : mode === 'login' ? 'Enter Console' : 'Initialize Account'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-amber-500/5 text-center">
            <p className="text-[10px] font-mono text-amber-200/25 mb-2">DEMO CREDENTIALS</p>
            <button
              onClick={() => { setMode('login'); setEmail('arjun@nexus.dev'); setPassword('nexus'); }}
              className="text-[10px] font-mono text-amber-400/50 hover:text-amber-400 transition-colors"
            >
              arjun@nexus.dev · nexus (returning user with Universe)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
