import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { goalApi, missionApi } from '../lib/api';

type Phase = 'compiling' | 'calibration' | 'finalizing';

const COMPILE_MESSAGES = [
  'Understanding your goal',
  'Mapping prerequisite concepts',
  'Analyzing knowledge gaps',
  'Detecting misconception signals',
  'Building your Knowledge Universe',
  'Preparing your first mission',
];

export default function Compiling() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('compiling');
  const [msgIdx, setMsgIdx] = useState(0);
  const [questions, setQuestions] = useState<any[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(3);
  const [answers, setAnswers] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [finalMsgIdx, setFinalMsgIdx] = useState(0);
  const hasCompiled = useRef(false);

  useEffect(() => {
    if (hasCompiled.current) return;
    hasCompiled.current = true;
    runCompile();
  }, []);

  // Rotate message text every 1.8s during compiling
  useEffect(() => {
    if (phase !== 'compiling') return;
    const t = setInterval(() => {
      setMsgIdx(i => (i + 1) % COMPILE_MESSAGES.length);
    }, 1800);
    return () => clearInterval(t);
  }, [phase]);

  async function runCompile() {
    const goalText = sessionStorage.getItem('nexus_goal') || 'Learn something new';
    const onboarding = (() => {
      try { return JSON.parse(sessionStorage.getItem('nexus_onboarding') || '{}'); }
      catch { return {}; }
    })();

    try {
      const res = await goalApi.compile(goalText, onboarding);
      if (res.success) {
        sessionStorage.setItem('nexus_graph', JSON.stringify(res.graph));
        sessionStorage.setItem('nexus_goal_meta', JSON.stringify(res.goal));
        if (res.questions && res.questions.length > 0) {
          setQuestions(res.questions);
          setPhase('calibration');
        } else {
          goFinalize([]);
        }
      } else {
        setError('Compilation failed — please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error during compilation');
    }
  }

  function goFinalize(finalAnswers: any[]) {
    setPhase('finalizing');
    let i = 0;
    const msgs = [
      'Configuring mastery states',
      'Routing your knowledge path',
      'Universe ready',
    ];
    const t = setInterval(() => {
      i++;
      setFinalMsgIdx(i);
      if (i >= msgs.length) {
        clearInterval(t);
        setTimeout(() => navigate('/dashboard'), 800);
      }
    }, 900);
  }

  const handleAnswer = async () => {
    const q = questions[qIdx];
    let newAnswers: any[];

    if (q.type === 'confidence') {
      newAnswers = [...answers, { questionId: q.id, answer: `Confidence: ${confidence}/5`, correct: confidence >= 3 }];
    } else {
      newAnswers = [...answers, { questionId: q.id, answer: selectedOption || '', correct: false }];
    }
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (qIdx < questions.length - 1) {
      setQIdx(qIdx + 1);
    } else {
      // Submit calibration answers
      try {
        await missionApi.submitCheckpoint(newAnswers);
      } catch { /* non-fatal */ }
      goFinalize(newAnswers);
    }
  };

  const finalMessages = ['Configuring mastery states', 'Routing your knowledge path', 'Universe ready'];

  return (
    <div className="min-h-screen bg-[#07080b] flex items-center justify-center relative overflow-hidden px-4">
      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(to right,#e0a24e 1px,transparent 1px),linear-gradient(to bottom,#e0a24e 1px,transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-amber-500/8 blur-[160px] rounded-full pointer-events-none" />

      {/* COMPILING phase */}
      {phase === 'compiling' && (
        <div className="text-center relative z-10 select-none">
          {/* Animated core */}
          <div className="w-32 h-32 mx-auto mb-10 relative flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-amber-500/10 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-4 rounded-full border border-amber-500/20 animate-spin" style={{ animationDuration: '8s' }} />
            <div className="absolute inset-8 rounded-full border border-dashed border-amber-500/30 animate-spin" style={{ animationDuration: '5s', animationDirection: 'reverse' }} />
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 shadow-[0_0_30px_rgba(224,162,78,0.5)]" />
          </div>

          <div className="font-mono text-[10px] text-amber-400/50 tracking-[0.5em] uppercase mb-4">
            UNIVERSE COMPILER
          </div>
          <div className="h-8 overflow-hidden relative">
            <p key={msgIdx} className="text-white text-lg font-serif font-light animate-fade-in-up">
              {COMPILE_MESSAGES[msgIdx]}
            </p>
          </div>

          {error && (
            <div className="mt-8 text-red-400 text-sm font-mono bg-red-500/10 border border-red-500/20 rounded-xl px-6 py-4">
              {error}
              <button onClick={() => { hasCompiled.current = false; runCompile(); }} className="ml-4 text-amber-400 underline">Retry</button>
            </div>
          )}
        </div>
      )}

      {/* CALIBRATION phase */}
      {phase === 'calibration' && questions[qIdx] && (
        <div className="w-full max-w-xl relative z-10">
          {/* Progress */}
          <div className="flex items-center justify-between mb-6">
            <span className="font-mono text-[10px] text-amber-400/60 tracking-[0.3em] uppercase">Adaptive Calibration</span>
            <span className="font-mono text-xs text-amber-200/50">{qIdx + 1} / {questions.length}</span>
          </div>
          <div className="h-[2px] bg-amber-500/5 mb-8 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500/40 transition-all duration-500" style={{ width: `${((qIdx + 1) / questions.length) * 100}%` }} />
          </div>

          <div className="panel p-8 border-amber-500/10">
            <h3 className="font-serif text-xl text-white font-medium leading-relaxed mb-8">
              {questions[qIdx].text}
            </h3>

            {questions[qIdx].type === 'confidence' ? (
              <div className="space-y-6">
                <div className="flex justify-between text-[10px] font-mono text-amber-200/40">
                  <span>No experience</span>
                  <span>Expert level</span>
                </div>
                <input
                  type="range" min={1} max={5} value={confidence}
                  onChange={e => setConfidence(+e.target.value)}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="text-center font-mono text-2xl text-amber-400 font-bold">{confidence} / 5</div>
              </div>
            ) : (
              <div className="space-y-3">
                {questions[qIdx].options?.map((opt: string) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedOption(opt)}
                    className={`w-full text-left px-5 py-4 rounded-xl border text-sm transition-all ${
                      selectedOption === opt
                        ? 'border-amber-500/60 bg-amber-500/8 text-white'
                        : 'border-amber-500/10 bg-[#0d0e12] text-amber-200/70 hover:border-amber-500/30 hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedOption("I don't know")}
                  className={`w-full text-left px-5 py-3 rounded-xl border border-dashed text-xs font-mono transition-all ${
                    selectedOption === "I don't know"
                      ? 'border-amber-500/40 text-amber-400'
                      : 'border-amber-500/10 text-amber-200/30 hover:border-amber-500/20'
                  }`}
                >
                  I don't know / Skip
                </button>
              </div>
            )}

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleAnswer}
                disabled={questions[qIdx].type !== 'confidence' && !selectedOption}
                className="bg-gradient-to-r from-amber-500 to-amber-700 disabled:opacity-30 text-[#07080b] font-bold px-8 py-3 rounded-xl hover:brightness-110 transition-all text-sm"
              >
                {qIdx === questions.length - 1 ? 'Analyze & Build →' : 'Next →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FINALIZING phase */}
      {phase === 'finalizing' && (
        <div className="text-center relative z-10 select-none">
          <div className="w-24 h-24 mx-auto mb-8 relative flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-amber-500/30 animate-ping" style={{ animationDuration: '1.5s' }} />
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 shadow-[0_0_40px_rgba(224,162,78,0.6)]" />
          </div>
          <div className="font-mono text-[10px] text-amber-400/50 tracking-[0.5em] uppercase mb-4">MANIFESTING</div>
          <p className="text-white text-lg font-serif">
            {finalMessages[Math.min(finalMsgIdx, finalMessages.length - 1)]}
          </p>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fadeInUp 0.5s ease forwards; }
      `}</style>
    </div>
  );
}
