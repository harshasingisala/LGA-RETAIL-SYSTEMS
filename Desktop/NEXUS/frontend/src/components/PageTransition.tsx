import React from 'react';

export default function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <div className="transition-all duration-500 ease-out opacity-100 animate-fade-in-up">{children}</div>
  );
}
