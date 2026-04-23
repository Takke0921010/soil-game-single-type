'use client';

import React, { useState } from 'react';
import type { GameState, ValueCard, ValueCategory } from '@/lib/types';
import { VALUE_CARDS, VALUE_CATEGORY_INFO } from '@/lib/data';
import { GameCard, PhaseHeader, ActionGuide, PrimaryButton } from '@/components/ui/GameCard';

interface Phase1ValueCardsProps {
  state: GameState;
  onSelectCard: (playerId: number, card: ValueCard) => void;
  onComplete: () => void;
  isComplete: (playerId: number) => boolean;
}

export function Phase1ValueCards({
  state,
  onSelectCard,
  onComplete,
  isComplete,
}: Phase1ValueCardsProps) {
  const currentPlayerId = state.ui.currentPlayerId;
  const currentPlayer = state.players.find(p => p.id === currentPlayerId);
  const regionId = state.playerRegionMap[currentPlayerId];
  const region = state.regions.find(r => r.id === regionId);
  const profile = state.residentProfiles[regionId];

  const categories: ValueCategory[] = ['nature_safety', 'fairness', 'cost'];
  const [activeCategory, setActiveCategory] = useState<ValueCategory>('nature_safety');

  const getSelectedCard = (cat: ValueCategory) => profile?.valueCards[cat] ?? null;

  const cardsForCategory = VALUE_CARDS.filter(c => c.category === activeCategory);
  const catInfo = VALUE_CATEGORY_INFO[activeCategory];

  const allSelected = categories.every(cat => getSelectedCard(cat) !== null);

  // 全プレイヤーが選択済みかチェック
  const allPlayersComplete = state.players.every(p => isComplete(p.id));

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-6">
      {/* プレイヤー切り替えヘッダー */}
      <div className="bg-white border-b border-stone-200 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <p className="text-xs text-stone-500">フェーズ1 · 価値観カード選択</p>
            <p className="font-bold text-stone-800">
              {currentPlayer?.name}
              <span className="font-normal text-stone-500 text-sm ml-2">({region?.name})</span>
            </p>
          </div>
          {/* 進行状況ドット */}
          <div className="flex gap-1">
            {state.players.map(p => (
              <div
                key={p.id}
                className={[
                  'w-2.5 h-2.5 rounded-full',
                  isComplete(p.id) ? 'bg-green-500' : p.id === currentPlayerId ? 'bg-indigo-500' : 'bg-stone-200',
                ].join(' ')}
                title={p.name}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        {/* 端末を渡す指示 */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 mb-5 flex items-center gap-3">
          <span className="text-2xl">📱</span>
          <div>
            <p className="text-sm font-semibold text-indigo-700">{currentPlayer?.name}さんへ端末を渡してください</p>
            <p className="text-xs text-indigo-600">担当地域：{region?.name}（{region?.prefecture}）</p>
          </div>
        </div>

        {/* カテゴリタブ */}
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {categories.map(cat => {
            const info = VALUE_CATEGORY_INFO[cat];
            const selected = getSelectedCard(cat);
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={[
                  'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0',
                  activeCategory === cat
                    ? `${info.bgColor} ${info.textColor} border-2 ${info.borderColor}`
                    : 'bg-white border-2 border-stone-200 text-stone-600',
                ].join(' ')}
              >
                <span>{info.emoji}</span>
                <span>{info.label}</span>
                {selected && <span className="text-green-500">✓</span>}
              </button>
            );
          })}
        </div>

        {/* カテゴリ説明 */}
        <div className={`${catInfo.bgColor} border ${catInfo.borderColor} rounded-xl p-3 mb-5`}>
          <p className={`text-xs font-semibold ${catInfo.textColor}`}>{catInfo.emoji} {catInfo.label}</p>
          <p className="text-xs text-stone-600 mt-1">{catInfo.description}</p>
        </div>

        {/* 価値観カード一覧 */}
        <div className="space-y-3 mb-6">
          {cardsForCategory.map((card, idx) => {
            const isSelected = getSelectedCard(activeCategory)?.id === card.id;
            return (
              <div key={card.id} style={{ animationDelay: `${idx * 0.08}s` }} className="animate-fade-in-up">
                <GameCard
                  selected={isSelected}
                  onClick={() => onSelectCard(currentPlayerId, card)}
                  className="p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className={[
                      'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0',
                      isSelected ? 'bg-indigo-600 text-white' : `${catInfo.bgColor} ${catInfo.textColor}`,
                    ].join(' ')}>
                      {card.option}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-stone-800 mb-1">{card.title}</p>
                      <p className="text-sm text-stone-500 leading-relaxed">{card.description}</p>
                    </div>
                    {isSelected && (
                      <div className="text-green-500 flex-shrink-0 text-lg">✓</div>
                    )}
                  </div>
                </GameCard>
              </div>
            );
          })}
        </div>

        {/* 選択済み確認 */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 mb-6">
          <p className="text-xs font-semibold text-stone-500 mb-3">選択中の価値観</p>
          <div className="space-y-2">
            {categories.map(cat => {
              const selected = getSelectedCard(cat);
              const info = VALUE_CATEGORY_INFO[cat];
              return (
                <div key={cat} className="flex items-center gap-2 text-sm">
                  <span>{info.emoji}</span>
                  <span className="text-stone-500 text-xs w-24 flex-shrink-0">{info.label}</span>
                  {selected ? (
                    <span className="font-medium text-stone-800">{selected.title}</span>
                  ) : (
                    <span className="text-stone-300 italic text-xs">まだ選んでいません</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 次のプレイヤーへ or 完了 */}
        {allSelected && (
          <div className="animate-fade-in-up">
            {allPlayersComplete ? (
              <PrimaryButton onClick={onComplete} size="lg" className="w-full">
                全員完了！フェーズ2へ →
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={onComplete} size="lg" className="w-full">
                決定！次のプレイヤーへ →
              </PrimaryButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
