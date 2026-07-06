import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import NexusLogo from './NexusLogo';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('nexus_user') || '{}');
  const lastResult = JSON.parse(localStorage.getItem('nexus_last_result') || 'null');
  
  const handleSignOut = () => {
    localStorage.removeItem('nexus_token');
    localStorage.removeItem('nexus_user');
    localStorage.removeItem('nexus_last_result');
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-30 w-full bg-[#07080b]/80 border-b border-amber-500/10 backdrop-blur-md flex items-center justify-between px-8 py-3.5 select-none transition-all duration-300">
      {/* Left: Logo & Level badge */}
      <div className="flex items-center gap-6">
        <NexusLogo small />
        <div className="hidden sm:flex items-center gap-2 border border-amber-500/15 bg-amber-500/5 px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider text-amber-400">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          LV {user?.level || 1}
        </div>
      </div>

      {/* Center: Navigation Links */}
      <nav className="flex items-center gap-1 bg-[#0d0e12]/60 border border-amber-500/5 p-1 rounded-xl">
        <button
          onClick={() => navigate('/dashboard')}
          className={`px-4 py-2 text-xs font-mono tracking-widest uppercase rounded-lg transition-all duration-200 ${
            isActive('/dashboard')
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              : 'text-amber-200/50 hover:text-white'
          }`}
        >
          Universe
        </button>
        <button
          onClick={() => navigate('/mission')}
          className={`px-4 py-2 text-xs font-mono tracking-widest uppercase rounded-lg transition-all duration-200 ${
            isActive('/mission')
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              : 'text-amber-200/50 hover:text-white'
          }`}
        >
          Mission
        </button>
        {lastResult && (
          <button
            onClick={() => navigate('/result')}
            className={`px-4 py-2 text-xs font-mono tracking-widest uppercase rounded-lg transition-all duration-200 ${
              isActive('/result')
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                : 'text-amber-200/50 hover:text-white'
            }`}
          >
            Report
          </button>
        )}
      </nav>

      {/* Right: Streak & User profile chip / Signout */}
      <div className="flex items-center gap-4">
        {user?.streak && (
          <div className="hidden md:flex items-center gap-1.5 border border-orange-500/15 bg-orange-500/5 px-3 py-1 rounded-lg text-[10px] font-mono text-orange-400">
            🔥 {user.streak} DAY STREAK
          </div>
        )}
        <div className="flex items-center gap-3">
          <div className="text-right hidden lg:block">
            <div className="text-xs font-medium text-white">{user?.name || 'Explorer'}</div>
            <div className="text-[9px] font-mono text-amber-200/40 uppercase tracking-widest">{user?.xp || 0} XP</div>
          </div>
          <div className="w-px h-6 bg-amber-500/10 hidden lg:block" />
          <button
            onClick={handleSignOut}
            className="border border-amber-500/10 hover:border-red-500/30 text-amber-200/40 hover:text-red-400 transition-all duration-200 text-[10px] font-mono tracking-wider px-3 py-1.5 rounded-lg"
          >
            SIGN OUT
          </button>
        </div>
      </div>
    </header>
  );
}
