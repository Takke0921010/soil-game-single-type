'use client';

import React from 'react';
import type { ProcessingMethod, Satisfaction } from '@/lib/types';
import { PROCESSING_METHODS } from '@/lib/data';

// ===== 処理方法バッジ =====

interface ProcessingBadgeProps {
  method: ProcessingMethod;
  size?: 'sm' | 'md' | 'lg';
  showCost?: boolean;
}

export function ProcessingBadge({ method, size = 'md', showCost = false }: ProcessingBadgeProps) {
  const info = PROCESSING_METHODS[method];
  const icons: Record<ProcessingMethod, string> = {
    reuse: '♻',
    direct: '⬛',
    reduction: '⬇',
    reject: '✕',
  };

  const sizeClass = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-base px-3 py-1.5 gap-2',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded font-medium ${sizeClass}`}
      style={{
        background: info.bgColor,
        color: info.color,
        border: `1.5px solid ${info.color}`,
      }}
    >
      <span>{icons[method]}</span>
      <span>{info.label}</span>
      {showCost && <span className="opacity-70 text-xs">({info.costLabel})</span>}
    </span>
  );
}

// ===== 量バッジ =====

interface QuantityBadgeProps {
  level: 'small' | 'medium';
  value?: number;
  size?: 'sm' | 'md';
}

export function QuantityBadge({ level, value, size = 'md' }: QuantityBadgeProps) {
  const label = level === 'medium' ? '中くらい' : '少なめ';
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded font-medium ${sizeClass}`}
      style={{
        background: 'var(--paper-dark)',
        color: 'var(--ink)',
        border: '1.5px solid var(--line)',
      }}
    >
      {label}
      {value !== undefined && <span className="font-bold">{value}個</span>}
    </span>
  );
}

// ===== 納得度バッジ =====

interface SatisfactionBadgeProps {
  satisfaction: Satisfaction;
  size?: 'sm' | 'md' | 'lg';
}

export function SatisfactionBadge({ satisfaction, size = 'md' }: SatisfactionBadgeProps) {
  const config: Record<Satisfaction, { label: string; symbol: string; bg: string; color: string; border: string }> = {
    ok: { label: '納得できる', symbol: '○', bg: 'var(--ok-bg)', color: 'var(--ok)', border: 'var(--ok)' },
    maybe: { label: '悩ましいが受け入れうる', symbol: '△', bg: 'var(--maybe-bg)', color: 'var(--maybe)', border: 'var(--maybe)' },
    no: { label: '無理がある', symbol: '×', bg: 'var(--no-bg)', color: 'var(--no)', border: 'var(--no)' },
  };
  const c = config[satisfaction];

  const sizeClass = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  }[size];

  const symbolSize = {
    sm: 'text-sm font-bold',
    md: 'text-base font-bold',
    lg: 'text-xl font-bold',
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded font-medium ${sizeClass}`}
      style={{ background: c.bg, color: c.color, border: `2px solid ${c.border}` }}
    >
      <span className={symbolSize}>{c.symbol}</span>
      <span>{c.label}</span>
    </span>
  );
}

// ===== 調整ステータスバッジ =====

interface AdjustmentBadgeProps {
  status: 'adopted' | 'reduced' | 'withdrawn';
}

export function AdjustmentBadge({ status }: AdjustmentBadgeProps) {
  const config = {
    adopted: { label: '採用', className: 'status-adopted' },
    reduced: { label: '縮小', className: 'status-reduced' },
    withdrawn: { label: '見送り', className: 'status-withdrawn' },
  };
  const c = config[status];

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded text-sm font-medium ${c.className}`}>
      {c.label}
    </span>
  );
}

// ===== 地域カード =====

interface RegionCardProps {
  name: string;
  recognitionLevel: number;
  acceptanceMood: number;
  transportCost: number;
  regionModifier: number;
  geographicCondition: string;
  shortDescription: string;
  compact?: boolean;
}

export function RegionCard({
  name,
  recognitionLevel,
  acceptanceMood,
  transportCost,
  regionModifier,
  geographicCondition,
  shortDescription,
  compact = false,
}: RegionCardProps) {
  return (
    <div className="card-base p-3">
      <div className="font-bold text-base mb-1">{name}</div>
      {!compact && (
        <p className="text-xs mb-2" style={{ color: '#555' }}>{shortDescription}</p>
      )}
      <div className="grid grid-cols-2 gap-1 text-xs">
        <div className="flex items-center gap-1">
          <span style={{ color: 'var(--line)' }}>認知度</span>
          <LevelDots level={recognitionLevel} color="#2D4A6A" />
        </div>
        <div className="flex items-center gap-1">
          <span style={{ color: 'var(--line)' }}>受容度</span>
          <LevelDots level={acceptanceMood} color="#4A7C59" />
        </div>
        <div className="flex items-center gap-1">
          <span style={{ color: 'var(--line)' }}>輸送コスト</span>
          <span className="font-bold">{transportCost}</span>
        </div>
        <div className="flex items-center gap-1">
          <span style={{ color: 'var(--line)' }}>地域補正</span>
          <span
            className="font-bold"
            style={{ color: regionModifier > 0 ? '#4A7C59' : regionModifier < 0 ? '#B13A32' : 'var(--ink)' }}
          >
            {regionModifier > 0 ? `+${regionModifier}` : regionModifier}
          </span>
        </div>
      </div>
      {!compact && (
        <div className="mt-2 text-xs" style={{ color: '#666' }}>
          <span style={{ color: 'var(--line)' }}>地理条件：</span>{geographicCondition}
        </div>
      )}
    </div>
  );
}

function LevelDots({ level, color }: { level: number; color: string }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className="w-2 h-2 rounded-full"
          style={{ background: i <= level ? color : 'var(--paper-dark)', border: '1px solid var(--line)' }}
        />
      ))}
    </div>
  );
}

// ===== 土壌ストック表示 =====

interface SoilStockProps {
  total: number;
  remaining: number;
  outputAmount: number;
}

export function SoilStockDisplay({ total, remaining, outputAmount }: SoilStockProps) {
  return (
    <div className="card-base-paper p-3">
      <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>福島ストック</div>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: total }).map((_, i) => {
          const isOutput = i < outputAmount;
          const isRemaining = i >= outputAmount;
          return (
            <div
              key={i}
              className="w-4 h-4 rounded-sm"
              style={{
                background: isOutput ? '#4A7C59' : isRemaining ? '#8B6914' : 'var(--paper-dark)',
                border: `1px solid ${isOutput ? '#2E7D32' : '#6B4F0A'}`,
                opacity: isOutput ? 0.5 : 1,
              }}
              title={isOutput ? '搬出済み' : '残り'}
            />
          );
        })}
      </div>
      <div className="mt-2 flex gap-4 text-xs">
        <span><span style={{ color: 'var(--line)' }}>残り：</span><strong>{remaining}個</strong></span>
        <span><span style={{ color: 'var(--line)' }}>搬出：</span><strong>{outputAmount}個</strong></span>
      </div>
    </div>
  );
}
