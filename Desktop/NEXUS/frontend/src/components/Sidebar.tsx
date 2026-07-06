import React from 'react';
import { useNavigate } from 'react-router-dom';
import NexusLogo from './NexusLogo';

const items = [
  { label: 'Universe', path: '/dashboard' },
  { label: 'Journey', path: '/dashboard' },
  { label: 'Library', path: '/dashboard' },
  { label: 'Challenges', path: '/dashboard' },
  { label: 'Insights', path: '/dashboard' },
  { label: 'History', path: '/dashboard' },
  { label: 'Settings', path: '/dashboard' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  return (
    <aside className="w-72 shrink-0 border-r border-amber-500/5 bg-[#080910] flex flex-col justify-between py-7 px-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <NexusLogo small />
        </div>
        <nav className="space-y-1">
          {items.map(item => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className="w-full text-left px-4 py-3 rounded-2xl text-sm text-amber-200/40 hover:text-white hover:bg-amber-500/10 transition-all"
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="text-[10px] text-amber-200/30 font-mono uppercase tracking-[0.3em]">NEXUS v1.0</div>
    </aside>
  );
}
