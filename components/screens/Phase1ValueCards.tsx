'use client';

import React from 'react';
import type { GameState, ValueCard, ValueCategory } from '@/lib/types';
import { VALUE_CARDS } from '@/lib/data';

const CATEGORY_LABELS: Record<ValueCategory, string> = {
  nature_safety: '自然と安心',
  fairness: 'みんなでどう分けるか',
  cost: 'お金の考え方',
};

const CATEGORY_DESCRIPTIONS: Record<ValueCategory, string> = {
  nature_safety: '安全・安心に対してどう考えるか',
  fairness: '負担の分け方についてどう考えるか',
  cost: '費用についてどう考えるか',
};

const CATEGORY_COLORS: Record<ValueCategory, string> = {
  nature_safety: '#2E8B57',
  fairness: '#2C6CA3',
  cost: '#C06B2D',
};

interface Phase1ScreenProps {
  state: GameState;
  onSelectCard: (playerId: number, card: ValueCard) => void;
  onNext: () => void;
  isComplete: boolean;
}

export function Phase1Screen({ state, onSelectCard, onNext, isComplete }: Phase1ScreenProps) {
  const { ui, playerRegionMap, regions, valueCards, players } = state;
  const currentPlayer = players.find(p => p.id === ui.currentPlayerId);
  const regionId = playerRegionMap[ui.currentPlayerId];
  const region = regions.find(r => r.id === regionId);
  const selectedCards = valueCards[regionId] ?? { nature_safety: null, fairness: null, cost: null };

  const categories: ValueCategory[] = ['nature_safety', 'fairness', 'cost'];

  return (
    <div className="min-h-screen p-4 pb-24" style={{ background: 'var(--paper)' }}>
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <div className="mb-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-1">
            <div
              className="px-2 py-0.5 rounded text-xs font-bold tracking-wider"
              style={{ background: 'var(--paper-dark)', color: 'var(--line)' }}
            >
              フェーズ1
            </div>
            <span className="text-sm" style={{ color: 'var(--line)' }}>住民の考え方をつくる</span>
          </div>
          <h2 className="text-xl font-bold">
            <span style={{ color: '#2D4A6A' }}>{currentPlayer?.name}</span> さんの番
          </h2>
          <p className="text-sm mt-1" style={{ color: '#555' }}>
            担当地域：<strong>{region?.name}</strong>
          </p>
          <p className="text-xs mt-1 p-2 rounded" style={{ background: 'var(--paper-dark)', color: '#666' }}>
            「自分自身の意見」ではなく、<strong>「{region?.name}の住民として考えたら」</strong>どれが当てはまるかを選んでください。
          </p>
        </div>

        {/* 各カテゴリのカード選択 */}
        {categories.map(cat => {
          const cards = VALUE_CARDS.filter(c => c.category === cat);
          const selected = selectedCards[cat];
          const color = CATEGORY_COLORS[cat];

          return (
            <div key={cat} className="mb-4">
              <div
                className="flex items-center gap-2 mb-2 p-2 rounded"
                style={{ background: `${color}18`, borderLeft: `3px solid ${color}` }}
              >
                <span className="font-bold text-sm" style={{ color }}>
                  {CATEGORY_LABELS[cat]}
                </span>
                <span className="text-xs" style={{ color: 'var(--line)' }}>
                  — {CATEGORY_DESCRIPTIONS[cat]}
                </span>
                {selected && (
                  <span
                    className="ml-auto text-xs px-2 py-0.5 rounded font-bold"
                    style={{ background: color, color: 'white' }}
                  >
                    選択済 {selected.option}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {cards.map(card => {
                  const isSelected = selected?.id === card.id;
                  return (
                    <button
                      key={card.id}
                      onClick={() => onSelectCard(ui.currentPlayerId, card)}
                      className="selectable-card card-base p-3 text-left w-full"
                      style={{
                        borderColor: isSelected ? color : 'var(--line)',
                        background: isSelected ? `${color}10` : 'white',
                        boxShadow: isSelected ? `0 0 0 2px ${color}40` : 'none',
                      }}
                    >
                      <div className="flex items-start gap-2">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{
                            background: isSelected ? color : 'var(--paper-dark)',
                            color: isSelected ? 'white' : 'var(--line)',
                          }}
                        >
                          {card.option}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-sm">{card.title}</div>
                          <p className="text-xs mt-0.5" style={{ color: '#666' }}>{card.description}</p>
                          <div
                            className="mt-1 text-xs px-2 py-0.5 rounded inline-block"
                            style={{ background: `${color}18`, color }}
                          >
                            傾向：{card.gameEffect}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* 選択状況と進行ボタン */}
        <div className="fixed bottom-0 left-0 right-0 p-4 border-t" style={{ background: 'var(--paper)', borderColor: 'var(--line)' }}>
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              {categories.map(cat => (
                <div key={cat} className="flex items-center gap-1 text-xs">
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center"
                    style={{
                      background: selectedCards[cat] ? CATEGORY_COLORS[cat] : 'var(--paper-dark)',
                      border: `1px solid ${selectedCards[cat] ? CATEGORY_COLORS[cat] : 'var(--line)'}`,
                    }}
                  >
                    {selectedCards[cat] && <span className="text-white text-xs">✓</span>}
                  </div>
                  <span style={{ color: 'var(--line)' }}>{CATEGORY_LABELS[cat]}</span>
                </div>
              ))}
            </div>
            <button
              onClick={onNext}
              disabled={!isComplete}
              className="btn-primary w-full py-2.5 text-sm"
            >
              {isComplete
                ? (players.findIndex(p => p.id === ui.currentPlayerId) < players.length - 1
                    ? '次のプレイヤーへ →'
                    : 'フェーズ2へ進む →')
                : '3枚すべて選んでください'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
