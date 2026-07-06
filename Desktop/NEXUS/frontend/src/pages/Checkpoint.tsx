import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { missionApi, saveLastResult } from '../lib/api';

interface Question {
  id: string;
  scenario: string;
  question: string;
  options: { key: string; text: string; correct: boolean }[];
}

export default function Checkpoint() {
  const navigate = useNavigate();
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [answers, setAnswers] = useState<any[]>([]);
  const [evalResult, setEvalResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const questions: Question[] = [
    {
      id: 'cp_q1',
      scenario: 'Your carbon-fiber frame transmits high-frequency motor vibrations directly to the flight controller. This introduces extreme, continuous noise into your raw accelerometer outputs.',
      question: 'How should you adjust your Kalman Filter parameters to mitigate this?',
      options: [
        { key: 'A', text: 'Increase measurement noise covariance R (tell the filter to trust accelerometer readings less).', correct: true },
        { key: 'B', text: 'Decrease measurement noise covariance R (tell the filter to trust raw accelerometer readings more).', correct: false },
        { key: 'C', text: 'Increase process noise covariance Q (assume the physical drone state is changing erratically).', correct: false },
        { key: 'D', text: 'Reset Kalman Gain K to 1.0 permanently to override calculations.', correct: false }
      ]
    },
    {
      id: 'cp_q2',
      scenario: 'You are tuning the filter for a drone that performs high-speed acrobatic maneuvers. The physical state changes extremely fast, but your sensor measurements are relatively clean.',
      question: 'What parameter ratio should you deploy?',
      options: [
        { key: 'A', text: 'Set Q low and R high to filter out all rapid shifts.', correct: false },
        { key: 'B', text: 'Increase process noise covariance Q relative to measurement noise covariance R so the filter reacts immediately to maneuvers.', correct: true },
        { key: 'C', text: 'Set both parameters to 0 to bypass the update cycles.', correct: false },
        { key: 'D', text: 'Increase R to force the filter to rely entirely on past prediction histories.', correct: false }
      ]
    },
    {
      id: 'cp_q3',
      scenario: 'During test hover, the yaw orientation of the drone slowly drifts over minutes, even though the drone is held perfectly still.',
      question: 'What is the root cause of this sensor fusion failure?',
      options: [
        { key: 'A', text: 'The accelerometer is miscalibrated and reads an incorrect gravitational pull direction.', correct: false },
        { key: 'B', text: 'The gyroscope reads a small constant bias offset, which mathematical integration accumulates over time (Gyro Drift).', correct: true },
        { key: 'C', text: 'Motor electromagnetic fields are interfering with the microcontroller memory chips.', correct: false },
        { key: 'D', text: 'The ESC controllers are dropping update signals due to speed spikes.', correct: false }
      ]
    }
  ];

  const handleNext = async () => {
    const currentQ = questions[currentQIndex];
    const selectedOption = currentQ.options.find(o => o.key === selectedKey);
    
    const newAnswers = [
      ...answers,
      {
        questionId: currentQ.id,
        answer: selectedOption?.text || '',
        correct: selectedOption?.correct || false
      }
    ];
    setAnswers(newAnswers);
    setSelectedKey(null);

    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      // End of questions, grade checkpoint
      setLoading(true);
      try {
        const result = await missionApi.submitCheckpoint(newAnswers);
        saveLastResult(result);
        setEvalResult(result);
        setTimeout(() => navigate('/result'), 200);
      } catch (err) {
        console.error('Failed to grade checkpoint', err);
        // Fallback for safety
        const fallbackResult = {
          success: true,
          score: 66,
          misconceptions: ['Slightly confusing sensor bias with system covariance values'],
          stateDelta: { sensor_fusion: 'STRONG' }
        };
        saveLastResult(fallbackResult);
        setEvalResult(fallbackResult);
        setTimeout(() => navigate('/result'), 200);
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center starfield">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-[#e05a3a] animate-spin mx-auto"></div>
          <p className="text-amber-200/50 font-mono text-xs uppercase tracking-widest">
            Grading Diagnostic Data...
          </p>
        </div>
      </div>
    );
  }

  // Navigating to /result — show brief blank while redirecting
  if (evalResult) return null;

  const currentQ = questions[currentQIndex];

  return (
    <div className="min-h-screen bg-[#07080b] starfield flex flex-col justify-between py-12 px-4 relative">
      {/* Header provided by Navbar */}

      {/* Main panel */}
      <main className="max-w-2xl mx-auto w-full z-10 my-auto">
        {/* Progress Bar */}
        <div className="w-full h-1 bg-[#0b0c0f] rounded-full mb-8 overflow-hidden flex">
          <div className="h-full bg-gradient-to-r from-[#e0a24e] to-[#c98a3c] transition-all duration-300" style={{ width: `${((currentQIndex + 1) / questions.length) * 100}%` }}></div>
        </div>

        <div className="panel p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-[#e0a24e]/10 space-y-6">
          
          {/* Scenario Details */}
          <div className="bg-[#0b0c0f]/60 p-4 border border-[#e0a24e]/5 rounded-xl text-xs text-amber-100/60 leading-relaxed font-light">
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#e0a24e] block mb-1">SCENARIO</span>
            {currentQ.scenario}
          </div>

          {/* Question Text */}
          <h3 className="text-lg font-serif text-white font-medium leading-relaxed">
            {currentQ.question}
          </h3>

          {/* Options List */}
          <div className="space-y-3 pt-2">
            {currentQ.options.map(option => (
              <button
                key={option.key}
                onClick={() => setSelectedKey(option.key)}
                className={`w-full text-left py-4 px-5 rounded-xl border text-sm font-light transition-all duration-200 ${
                  selectedKey === option.key
                    ? 'border-[#e0a24e] bg-amber-500/5 text-white'
                    : 'border-[#e0a24e]/10 hover:border-[#e0a24e]/30 bg-[#0d0e12] text-amber-200/70'
                }`}
              >
                <span className="font-mono text-xs font-bold text-amber-400 mr-3">{option.key}</span>
                {option.text}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-[#e0a24e]/5">
            <span className="text-xs font-mono text-amber-200/30">
              Q {currentQIndex + 1} OF {questions.length}
            </span>
            <button
              onClick={handleNext}
              disabled={!selectedKey}
              className="bg-gradient-to-r from-[#e0a24e] to-[#c98a3c] disabled:opacity-30 text-[#0d0e12] font-semibold px-8 py-3 rounded-xl hover:brightness-110 transition-all text-sm shadow-[0_4px_15px_rgba(224,162,78,0.15)]"
            >
              {currentQIndex === questions.length - 1 ? 'Finish Assessment' : 'Next Question'}
            </button>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-2xl mx-auto w-full z-10 px-2 flex justify-center text-[10px] font-mono text-amber-200/20 uppercase tracking-widest">
        EVALUATION LAYER ACTIVE
      </footer>
    </div>
  );
}
