import React from 'react';

export default function GlassPanel({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`bg-[rgba(12,14,18,0.72)] border border-[rgba(224,162,78,0.1)] backdrop-blur-xl rounded-[24px] shadow-[0_20px_80px_rgba(0,0,0,0.35)] ${className}`}>
      {children}
    </div>
  );
}
