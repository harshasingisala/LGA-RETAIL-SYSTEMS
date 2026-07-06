import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  {
    id: 'intent',
    label: '01 / 04',
    question: 'What do you want to become better at?',
    hint: 'Be specific. NEXUS will map a personalized knowledge universe around your exact goal.',
    type: 'text',
    placeholder: 'e.g. Machine learning, drone engineering, digital marketing...',
  },
  {
    id: 'weeklyTime',
    label: '02 / 04',
    question: 'How much time can you realistically commit each week?',
    hint: 'This shapes your mission pacing and session structure.',
    type: 'choice',
    options: [
      { value: '1-2 hours/week', label: '1–2 hrs / week', sub: 'Light track' },
      { value: '3-5 hours/week', label: '3–5 hrs / week', sub: 'Consistent track' },
      { value: '5-8 hours/week', label: '5–8 hrs / week', sub: 'Structured track' },
      { value: '10+ hours/week', label: '10+ hrs / week', sub: 'Intensive track' },
    ],
  },
  {
    id: 'experienceLevel',
    label: '03 / 04',
    question: 'How familiar are you with this domain?',
    hint: 'Honest self-assessment helps calibrate your Knowledge Universe accurately.',
    type: 'choice',
    options: [
      { value: 'Complete Beginner', label: 'Complete Beginner', sub: 'Starting from zero' },
      { value: 'Some Exposure', label: 'Some Exposure', sub: 'I know the basics' },
      { value: 'Intermediate', label: 'Intermediate', sub: 'Comfortable with concepts' },
      { value: 'Advanced', label: 'Advanced', sub: 'Looking to specialize' },
      { value: "I'm not sure", label: "I'm not sure", sub: 'Let NEXUS calibrate me' },
    ],
  },
  {
    id: 'learningStyle',
    label: '04 / 04',
    question: 'How do you learn best?',
    hint: 'NEXUS adapts your missions to your preferred learning mode.',
    type: 'choice',
    options: [
      { value: 'Hands-on practice', label: 'Hands-on practice', sub: 'Build and experiment' },
      { value: 'Reading and theory', label: 'Reading & theory', sub: 'Understand deeply first' },
      { value: 'Visual explanations', label: 'Visual explanations', sub: 'Diagrams and examples' },
      { value: 'Mixed approach', label: 'Mixed approach', sub: 'Varies by topic' },
    ],
  },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({
    intent: '',
    weeklyTime: '5-8 hours/week',
    experienceLevel: 'Some Exposure',
    learningStyle: 'Mixed approach',
  });
  const [textInput, setTextInput] = useState('');

  const step = STEPS[stepIdx];
  const progress = ((stepIdx + 1) / STEPS.length) * 100;

  const currentValue = step.type === 'text' ? textInput : answers[step.id];
  const canAdvance = step.type === 'text' ? textInput.trim().length > 2 : !!currentValue;

  const advance = () => {
    const updated = { ...answers };
    if (step.type === 'text') {
      updated[step.id] = textInput.trim();
    }
    setAnswers(updated);

    if (stepIdx < STEPS.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      sessionStorage.setItem('nexus_onboarding', JSON.stringify(updated));
      navigate('/goal-entry');
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canAdvance) advance();
  };

  return (
    <div className="min-h-screen bg-[#07080b] flex flex-col relative overflow-hidden">
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(to right,#e0a24e 1px,transparent 1px),linear-gradient(to bottom,#e0a24e 1px,transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/5 blur-[150px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-amber-500/5">
        <span className="font-serif text-lg tracking-[0.2em] text-white">NEXUS</span>
        <span className="font-mono text-xs text-amber-200/30 tracking-widest">{step.label}</span>
      </header>

      {/* Progress bar */}
      <div className="h-[2px] bg-amber-500/5 relative z-10">
        <div
          className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-lg">
          {/* Question */}
          <div className="mb-10">
            <div className="font-mono text-[10px] text-amber-400/60 tracking-[0.4em] uppercase mb-4">
              {step.label}
            </div>
            <h2 className="font-serif text-3xl md:text-4xl text-white font-medium leading-tight mb-3">
              {step.question}
            </h2>
            <p className="text-amber-200/40 text-sm font-light leading-relaxed">{step.hint}</p>
          </div>

          {/* Input */}
          {step.type === 'text' ? (
            <div className="mb-8">
              <textarea
                autoFocus
                rows={3}
                value={textInput}
                onChange={e => setTextInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={step.placeholder}
                className="w-full bg-[#0d0e12] border border-amber-500/15 focus:border-amber-500/40 text-white rounded-xl px-5 py-4 text-base outline-none transition-colors resize-none placeholder-amber-100/10 leading-relaxed"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 mb-8">
              {step.options?.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setAnswers({ ...answers, [step.id]: opt.value })}
                  className={`w-full flex items-center justify-between text-left py-4 px-5 rounded-xl border transition-all duration-150 ${
                    answers[step.id] === opt.value
                      ? 'border-amber-500/60 bg-amber-500/8 text-white'
                      : 'border-amber-500/10 hover:border-amber-500/30 bg-[#0d0e12] text-amber-200/70 hover:text-white'
                  }`}
                >
                  <span className="font-medium text-sm">{opt.label}</span>
                  <span className={`text-xs font-mono ${answers[step.id] === opt.value ? 'text-amber-400/70' : 'text-amber-200/25'}`}>
                    {opt.sub}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => stepIdx > 0 ? setStepIdx(stepIdx - 1) : navigate('/login')}
              className="text-amber-200/30 hover:text-amber-200/70 font-mono text-xs tracking-widest uppercase transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={advance}
              disabled={!canAdvance}
              className="bg-gradient-to-r from-amber-500 to-amber-700 disabled:opacity-30 text-[#07080b] font-bold px-8 py-3 rounded-xl hover:brightness-110 transition-all text-sm tracking-wide"
            >
              {stepIdx === STEPS.length - 1 ? 'Set My Goal →' : 'Continue →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
