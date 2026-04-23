'use client';

import React from 'react';

interface GameCardProps {
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
  disabled?: boolean;
  reveal?: boolean;
}

export function GameCard({
  selected = false,
  onClick,
  className = '',
  children,
  disabled = false,
  reveal = false,
}: GameCardProps) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={[
        'rounded-xl border-2 transition-all duration-200 select-none',
        'bg-white shadow-sm',
        !disabled && onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-md active:scale-95' : '',
        selected
          ? 'border-indigo-500 shadow-indigo-100 shadow-lg -translate-y-1'
          : 'border-stone-200',
        disabled ? 'opacity-60 cursor-not-allowed' : '',
        reveal ? 'animate-card-reveal' : '',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}

interface PhaseHeaderProps {
  phase: string;
  title: string;
  description?: string;
  roundInfo?: string;
}

export function PhaseHeader({ phase, title, description, roundInfo }: PhaseHeaderProps) {
  return (
    <div className="mb-6 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-semibold tracking-wider text-indigo-500 uppercase bg-indigo-50 px-2 py-1 rounded-full">
          {phase}
        </span>
        {roundInfo && (
          <span className="text-xs text-stone-500 bg-stone-100 px-2 py-1 rounded-full">
            {roundInfo}
          </span>
        )}
      </div>
      <h1 className="text-2xl font-bold text-stone-800 leading-tight">{title}</h1>
      {description && (
        <p className="mt-2 text-sm text-stone-500 leading-relaxed">{description}</p>
      )}
    </div>
  );
}

interface ActionGuideProps {
  text: string;
  icon?: string;
}

export function ActionGuide({ text, icon = '👆' }: ActionGuideProps) {
  return (
    <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 mb-6">
      <span className="text-lg">{icon}</span>
      <p className="text-sm font-medium text-indigo-700">{text}</p>
    </div>
  );
}

interface PrimaryButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function PrimaryButton({
  onClick,
  children,
  disabled = false,
  className = '',
  size = 'md',
  variant = 'primary',
}: PrimaryButtonProps) {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const variantClasses = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800 shadow-sm shadow-indigo-200',
    secondary: 'bg-white text-indigo-600 border-2 border-indigo-200 hover:bg-indigo-50 active:bg-indigo-100',
    ghost: 'text-stone-600 hover:bg-stone-100 active:bg-stone-200',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        'rounded-xl font-semibold transition-all duration-150 active:scale-95',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        sizeClasses[size],
        variantClasses[variant],
        className,
      ].join(' ')}
    >
      {children}
    </button>
  );
}

interface SoilBadgeProps {
  low: number;
  high: number;
  showLabel?: boolean;
}

export function SoilBadge({ low, high, showLabel = true }: SoilBadgeProps) {
  return (
    <div className="flex gap-2">
      <div className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-semibold">
        <span>🟡</span>
        {showLabel && <span>低濃度</span>}
        <span>{low}</span>
      </div>
      <div className="flex items-center gap-1 bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs font-semibold">
        <span>🔴</span>
        {showLabel && <span>高濃度</span>}
        <span>{high}</span>
      </div>
    </div>
  );
}

interface ProgressBarProps {
  value: number;
  max: number;
  color?: 'indigo' | 'green' | 'amber' | 'red';
  label?: string;
}

export function ProgressBar({ value, max, color = 'indigo', label }: ProgressBarProps) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const colorClass = {
    indigo: 'bg-indigo-500',
    green: 'bg-green-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
  }[color];

  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs text-stone-500 mb-1">
          <span>{label}</span>
          <span>{value}/{max}</span>
        </div>
      )}
      <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClass} rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

interface InfoBoxProps {
  title: string;
  children: React.ReactNode;
  variant?: 'info' | 'warning' | 'success' | 'neutral';
}

export function InfoBox({ title, children, variant = 'info' }: InfoBoxProps) {
  const styles = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    neutral: 'bg-stone-50 border-stone-200 text-stone-700',
  };

  return (
    <div className={`border rounded-xl p-4 ${styles[variant]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-70">{title}</p>
      <div className="text-sm">{children}</div>
    </div>
  );
}
