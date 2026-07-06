import React from 'react';

export default function GradientButton({
  children,
  onClick,
  disabled,
  className = '',
  type = 'button',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`font-semibold text-sm tracking-widest uppercase rounded-2xl px-7 py-3 transition-all duration-200 shadow-[0_12px_40px_rgba(224,162,78,0.18)] text-[#07080b] ${disabled ? 'opacity-40 cursor-not-allowed' : 'bg-gradient-to-r from-amber-500 to-amber-700 hover:brightness-110'} ${className}`}
    >
      {children}
    </button>
  );
}
