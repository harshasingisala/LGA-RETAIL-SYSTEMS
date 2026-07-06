import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GradientButton from '../components/GradientButton';
import NexusLogo from '../components/NexusLogo';

export default function Landing() {
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(true);
  const hasToken = !!localStorage.getItem('nexus_token');

  useEffect(() => {
    // Auto-transition from cinematic intro after 12s if not skipped
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 12000);
    return () => clearTimeout(timer);
  }, []);

  if (showIntro) {
    return (
      <div className="fixed inset-0 bg-[#07080b] starfield flex flex-col items-center justify-center z-50 px-4 overflow-hidden select-none">
        {/* Animated Grid Backdrops */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#e0a24e_1px,transparent_1px),linear-gradient(to_bottom,#e0a24e_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        {/* Nebulas */}
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-amber-500/10 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-yellow-600/5 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>

        {/* Cinematic content */}
        <div className="text-center z-10 max-w-xl">
          <div className="mb-4 overflow-hidden">
            <h1 className="font-serif text-5xl md:text-7xl tracking-[0.2em] font-light text-white animate-fade-in-up uppercase">
              N E X U S
            </h1>
          </div>
          <p className="text-amber-200/60 font-mono text-sm uppercase tracking-[0.4em] mb-12 animate-fade-in-delayed">
            Your Knowledge Universe
          </p>
          <div className="h-[2px] w-24 bg-gradient-to-r from-transparent via-[#e0a24e] to-transparent mx-auto mb-8 animate-width-grow"></div>
          <p className="text-amber-100/40 text-base italic tracking-wide max-w-sm mx-auto leading-relaxed animate-fade-in-delayed-more">
            "Knowledge is not a directory. It is an evolving, living constellation."
          </p>
        </div>

        {/* Skip button */}
        <button
          onClick={() => setShowIntro(false)}
          className="absolute bottom-12 border border-[#e0a24e]/30 hover:border-[#e0a24e] hover:bg-[#e0a24e]/10 text-amber-200/70 hover:text-white px-6 py-2.5 rounded-full text-xs font-mono tracking-widest transition-all duration-300 backdrop-blur-md"
        >
          SKIP INTRO
        </button>

        {/* Animation Styles */}
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(30px); filter: blur(10px); }
            to { opacity: 1; transform: translateY(0); filter: blur(0); }
          }
          @keyframes widthGrow {
            from { width: 0; }
            to { width: 96px; }
          }
          .animate-fade-in-up {
            animation: fadeInUp 2.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .animate-fade-in-delayed {
            opacity: 0;
            animation: fadeInUp 2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            animation-delay: 1.5s;
          }
          .animate-fade-in-delayed-more {
            opacity: 0;
            animation: fadeInUp 2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            animation-delay: 3s;
          }
          .animate-width-grow {
            animation: widthGrow 3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            animation-delay: 1s;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] starfield flex flex-col justify-between overflow-x-hidden relative">
      {/* Mesh gradients */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-amber-500/5 to-transparent blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-yellow-700/5 to-transparent blur-[120px] rounded-full pointer-events-none"></div>

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-8 flex justify-between items-center z-10">
        <div className="flex items-center space-x-2">
          <NexusLogo small />
          <button
            onClick={() => navigate('/login')}
            className="text-amber-200/80 hover:text-white px-5 py-2 text-sm transition-colors duration-200"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Hero content */}
      <main className="max-w-4xl mx-auto px-6 py-12 text-center flex-1 flex flex-col justify-center items-center z-10">
        <div className="inline-flex items-center space-x-2 border border-[#e0a24e]/20 px-3 py-1 rounded-full bg-amber-500/5 backdrop-blur-md mb-6">
          <div className="w-1.5 h-1.5 rounded-full bg-[#e0a24e] animate-pulse"></div>
          <span className="text-amber-200/70 text-xs font-mono tracking-wider uppercase">Adaptive Learning Universe</span>
        </div>

        <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
          Map and Master your <br />
          <span className="gold-gradient">Knowledge Constellations</span>
        </h1>

        <p className="text-amber-100/60 text-lg md:text-xl max-w-2xl leading-relaxed mb-12 font-light">
          NEXUS automatically builds a live, evolving 3D semantic map of what you know, targets your misconceptions, and paths you directly to your goals.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <GradientButton onClick={() => navigate('/login')} className="w-full sm:w-auto">
            Start Your Journey
          </GradientButton>
          
          {hasToken && (
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto border border-[#e0a24e]/30 hover:border-[#e0a24e] hover:bg-[#e0a24e]/10 text-amber-200/90 hover:text-white font-medium px-8 py-4 rounded-xl transition-all duration-300 backdrop-blur-md"
            >
              Continue Journey
            </button>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-8 border-t border-[#e0a24e]/5 flex flex-col md:flex-row justify-between items-center text-xs text-amber-200/30 tracking-widest font-mono z-10 gap-4">
        <div>NEXUS ACADEMY © 2026</div>
        <div className="flex space-x-6">
          <a href="#" className="hover:text-amber-200/60 transition-colors">STRUCTURED LLM</a>
          <a href="#" className="hover:text-amber-200/60 transition-colors">ADAPTIVE GRAPH</a>
          <a href="#" className="hover:text-amber-200/60 transition-colors">MISCONCEPTION ENGINE</a>
        </div>
      </footer>
    </div>
  );
}
