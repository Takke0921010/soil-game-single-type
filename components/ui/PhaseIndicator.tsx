'use client';

import type { GameScreen } from '@/lib/types';

interface Phase {
  id: string;
  label: string;
  screens: GameScreen[];
}

const PHASES: Phase[] = [
  {
    id: '1',
    label: '価値観',
    screens: ['value_cards'],
  },
  {
    id: '2',
    label: '上限設定',
    screens: ['acceptance_limits'],
  },
  {
    id: '3',
    label: '地域議論',
    screens: ['proposal_selection', 'proposal_reveal', 'region_conclusion', 'round_start', 'round_event'],
  },
  {
    id: '4',
    label: '全体見直し',
    screens: ['global_optimization'],
  },
];

interface PhaseIndicatorProps {
  currentScreen: GameScreen;
  roundNumber?: number;
  totalRounds?: number;
}

export function PhaseIndicator({ currentScreen, roundNumber, totalRounds }: PhaseIndicatorProps) {
  const currentPhaseIndex = PHASES.findIndex(p => p.screens.includes(currentScreen));

  if (currentPhaseIndex === -1) return null;

  return (
    <div className="flex items-center gap-1 px-4 py-3 bg-white/80 backdrop-blur border-b border-stone-200">
      {/* フェーズドット */}
      <div className="flex items-center gap-2 flex-1">
        {PHASES.map((phase, i) => {
          const isActive = i === currentPhaseIndex;
          const isDone = i < currentPhaseIndex;
          return (
            <div key={phase.id} className="flex items-center gap-1">
              <div
                className={[
                  'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  isActive ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200' : '',
                  isDone ? 'bg-green-500 text-white' : '',
                  !isActive && !isDone ? 'bg-stone-200 text-stone-400' : '',
                ].join(' ')}
              >
                {isDone ? '✓' : phase.id}
              </div>
              {i < PHASES.length - 1 && (
                <div className={`w-4 h-0.5 ${isDone ? 'bg-green-300' : 'bg-stone-200'}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* ラウンド表示 */}
      {roundNumber !== undefined && totalRounds !== undefined && (
        <div className="text-xs font-semibold text-stone-500 bg-stone-100 px-2 py-1 rounded-full whitespace-nowrap">
          R{roundNumber}/{totalRounds}
        </div>
      )}
    </div>
  );
}
