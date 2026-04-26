'use client';

import React from 'react';
import type { GameScreen } from '@/lib/types';

type Phase = {
  id: string;
  label: string;
  screens: GameScreen[];
};

const PHASES: Phase[] = [
  { id: '1', label: '住民をつくる', screens: ['phase1'] },
  { id: '2', label: '受入条件', screens: ['phase2'] },
  { id: '3', label: '地域案を考える', screens: ['phase3'] },
  { id: '4', label: '全国で見直す', screens: ['phase4'] },
  { id: '5', label: '評価・振り返り', screens: ['evaluation', 'reflection'] },
];

function getPhaseIndex(screen: GameScreen): number {
  return PHASES.findIndex(p => p.screens.includes(screen));
}

interface Props {
  currentScreen: GameScreen;
}

export function PhaseIndicator({ currentScreen }: Props) {
  const activeIdx = getPhaseIndex(currentScreen);

  return (
    <div className="px-4 py-2">
      <div className="max-w-4xl mx-auto flex items-center gap-0">
        {PHASES.map((phase, idx) => {
          const isActive = idx === activeIdx;
          const isDone = idx < activeIdx;

          return (
            <React.Fragment key={phase.id}>
              {idx > 0 && (
                <div
                  className="h-px flex-1 mx-1"
                  style={{ background: isDone ? '#4A7C59' : 'var(--line)' }}
                />
              )}
              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    background: isActive ? '#2D4A6A' : isDone ? '#4A7C59' : 'var(--paper-dark)',
                    color: isActive || isDone ? 'white' : 'var(--line)',
                    border: `2px solid ${isActive ? '#2D4A6A' : isDone ? '#4A7C59' : 'var(--line)'}`,
                  }}
                >
                  {isDone ? '✓' : phase.id}
                </div>
                <span
                  className="text-xs font-medium hidden sm:block"
                  style={{ color: isActive ? '#2D4A6A' : isDone ? '#4A7C59' : 'var(--line)' }}
                >
                  {phase.label}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {activeIdx >= 0 && (
        <div className="max-w-4xl mx-auto mt-1">
          <PhaseDescription screen={currentScreen} />
        </div>
      )}
    </div>
  );
}

function PhaseDescription({ screen }: { screen: GameScreen }) {
  const descriptions: Partial<Record<GameScreen, string>> = {
    phase1: 'このフェーズでやること：各プレイヤーが担当地域の住民として、3カテゴリから価値観カードを1枚ずつ選ぶ',
    phase2: 'このフェーズでやること：各プレイヤーが地域住民として、処理方法ごとの受入上限と特に不安な方法を決める',
    phase3: 'このフェーズでやること：各地域について「その地域なら通りそうな案」を話し合い、結論と住民役の納得度を決める',
    phase4: 'このフェーズでやること：全地域の案を横並びで見直し、気になる点を投票して採用・縮小・見送りを決める',
    evaluation: '最終計画の評価：最低条件の確認と4評価軸のスコアリング',
    reflection: '振り返り：今回の計画について話し合う',
  };

  const desc = descriptions[screen];
  if (!desc) return null;
  return <p className="text-xs" style={{ color: 'var(--line)' }}>{desc}</p>;
}
