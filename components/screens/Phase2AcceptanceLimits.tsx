'use client';

import React, { useState, useEffect } from 'react';
import type { GameState, AcceptanceLimits } from '@/lib/types';
import { GAME_CONSTANTS, VALUE_CATEGORY_INFO } from '@/lib/data';
import { calcRecommendedLimits, calcEqualShareHint } from '@/lib/gameLogic';
import { GameCard, PhaseHeader, PrimaryButton, InfoBox } from '@/components/ui/GameCard';

interface Phase2AcceptanceLimitsProps {
  state: GameState;
  onSetLimits: (playerId: number, limits: AcceptanceLimits) => void;
  onComplete: () => void;
}

type LimitKey = 'lowReuse' | 'lowFinal' | 'highReduction' | 'highDirectFinal';

const LIMIT_INFO: Record<LimitKey, { label: string; emoji: string; description: string; soilType: 'low' | 'high'; maxSuggested: number }> = {
  lowReuse: {
    label: '低濃度・再生利用',
    emoji: '🟡♻️',
    description: '道路盛土・農地などへの再生利用として受け入れる最大量（ゲーム全体）',
    soilType: 'low',
    maxSuggested: 8,
  },
  lowFinal: {
    label: '低濃度・最終処分',
    emoji: '🟡🗑️',
    description: '最終処分場への搬入として受け入れる最大量（ゲーム全体）',
    soilType: 'low',
    maxSuggested: 6,
  },
  highReduction: {
    label: '高濃度・減容化',
    emoji: '🔴⚗️',
    description: '洗浄・分別処理（減容化）として受け入れる最大量（ゲーム全体）',
    soilType: 'high',
    maxSuggested: 4,
  },
  highDirectFinal: {
    label: '高濃度・直接最終処分',
    emoji: '🔴🗑️',
    description: '高濃度のまま最終処分場へ搬入する最大量（ゲーム全体）。「不可」も選べます',
    soilType: 'high',
    maxSuggested: 3,
  },
};

interface LimitSliderProps {
  limitKey: LimitKey;
  value: number | null;
  recommended: number | null;
  equalShare: number;
  onChange: (key: LimitKey, value: number | null) => void;
}

function LimitSlider({ limitKey, value, recommended, equalShare, onChange }: LimitSliderProps) {
  const info = LIMIT_INFO[limitKey];
  const isDisabled = value === null;
  const max = info.maxSuggested;

  return (
    <div className="bg-white border-2 border-stone-200 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <p className="text-sm font-semibold text-stone-800">{info.emoji} {info.label}</p>
          <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{info.description}</p>
        </div>
        {/* 高濃度直接処分は不可チェック */}
        {limitKey === 'highDirectFinal' && (
          <label className="flex items-center gap-1.5 cursor-pointer ml-2 flex-shrink-0">
            <input
              type="checkbox"
              checked={value === null}
              onChange={e => onChange(limitKey, e.target.checked ? null : 0)}
              className="w-4 h-4 accent-red-500"
            />
            <span className="text-xs text-red-600 font-semibold whitespace-nowrap">受入不可</span>
          </label>
        )}
      </div>

      {isDisabled ? (
        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-600 text-center font-semibold">
          この処分方法は受け入れない
        </div>
      ) : (
        <div className="space-y-2">
          {/* スライダー */}
          <input
            type="range"
            min={0}
            max={max}
            value={value ?? 0}
            onChange={e => onChange(limitKey, parseInt(e.target.value))}
            className="w-full accent-indigo-600"
          />
          <div className="flex items-center justify-between text-xs">
            <span className="text-stone-400">0</span>
            <div className="flex items-center gap-3">
              {recommended !== null && (
                <span className="text-indigo-500">
                  推奨: <strong>{recommended}</strong>
                </span>
              )}
              <span className="text-stone-400">均等: <strong>{equalShare}</strong></span>
            </div>
            <span className="text-stone-400">{max}+</span>
          </div>
          <div className="text-center">
            <span className="text-2xl font-bold text-indigo-600">{value}</span>
            <span className="text-stone-500 text-sm ml-1">単位まで</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function Phase2AcceptanceLimits({
  state,
  onSetLimits,
  onComplete,
}: Phase2AcceptanceLimitsProps) {
  const currentPlayerId = state.ui.currentPlayerId;
  const currentPlayer = state.players.find(p => p.id === currentPlayerId);
  const regionId = state.playerRegionMap[currentPlayerId];
  const region = state.regions.find(r => r.id === regionId);
  const profile = state.residentProfiles[regionId];

  // 推奨値を計算
  const recommended = profile && region ? calcRecommendedLimits(region, profile) : null;

  // 初期値設定
  const [limits, setLimits] = useState<AcceptanceLimits>(() => {
    if (profile?.acceptanceLimits && (profile.acceptanceLimits.lowReuse > 0 || profile.acceptanceLimits.lowFinal > 0)) {
      return profile.acceptanceLimits;
    }
    return recommended ?? {
      lowReuse: GAME_CONSTANTS.EQUAL_SHARE_LOW,
      lowFinal: 2,
      highReduction: GAME_CONSTANTS.EQUAL_SHARE_HIGH,
      highDirectFinal: 1,
    };
  });

  // 推奨値が変わったら初期化
  useEffect(() => {
    if (recommended) {
      setLimits(recommended);
    }
  }, [currentPlayerId]);

  const handleChange = (key: LimitKey, value: number | null) => {
    setLimits(prev => ({ ...prev, [key]: value }));
  };

  const equalShareLow = calcEqualShareHint(state.playerCount, 'low');
  const equalShareHigh = calcEqualShareHint(state.playerCount, 'high');

  // 価値観の確認
  const nCard = profile?.valueCards.nature_safety;
  const fCard = profile?.valueCards.fairness;
  const cCard = profile?.valueCards.cost;

  const allPlayersComplete = state.players.every(p => {
    const rid = state.playerRegionMap[p.id];
    const prof = state.residentProfiles[rid];
    return prof && (prof.acceptanceLimits.lowReuse > 0 || prof.acceptanceLimits.lowFinal > 0 || prof.acceptanceLimits.highReduction > 0);
  });

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-6">
      {/* ヘッダー */}
      <div className="bg-white border-b border-stone-200 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <p className="text-xs text-stone-500">フェーズ2 · 受入上限設定</p>
            <p className="font-bold text-stone-800">
              {currentPlayer?.name}
              <span className="font-normal text-stone-500 text-sm ml-2">({region?.name})</span>
            </p>
          </div>
          <div className="flex gap-1">
            {state.players.map(p => {
              const rid = state.playerRegionMap[p.id];
              const prof = state.residentProfiles[rid];
              const done = prof && (prof.acceptanceLimits.lowReuse > 0 || prof.acceptanceLimits.lowFinal > 0);
              return (
                <div
                  key={p.id}
                  className={`w-2.5 h-2.5 rounded-full ${done ? 'bg-green-500' : p.id === currentPlayerId ? 'bg-indigo-500' : 'bg-stone-200'}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 max-w-lg mx-auto w-full space-y-4">
        {/* 端末渡し指示 */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">📱</span>
          <div>
            <p className="text-sm font-semibold text-blue-700">{currentPlayer?.name}さんが操作してください</p>
            <p className="text-xs text-blue-600">自地域の受け入れ可能量を設定する</p>
          </div>
        </div>

        {/* 価値観の確認 */}
        {profile && (
          <div className="bg-white border border-stone-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-stone-500 mb-2">あなたの地域の住民の考え方</p>
            <div className="space-y-1">
              {[
                { cat: 'nature_safety', card: nCard },
                { cat: 'fairness', card: fCard },
                { cat: 'cost', card: cCard },
              ].map(({ cat, card }) => {
                const info = VALUE_CATEGORY_INFO[cat as keyof typeof VALUE_CATEGORY_INFO];
                return (
                  <div key={cat} className="flex items-center gap-2 text-xs">
                    <span>{info.emoji}</span>
                    <span className="text-stone-400 w-20 flex-shrink-0">{info.label}</span>
                    <span className="font-medium text-stone-700">{card?.title ?? '未設定'}</span>
                  </div>
                );
              })}
            </div>
            {recommended && (
              <div className="mt-3 pt-3 border-t border-stone-100">
                <p className="text-xs text-indigo-600 font-medium">
                  💡 価値観から算出した推奨上限が自動入力されています。調整可能です。
                </p>
              </div>
            )}
          </div>
        )}

        {/* 均等分担目安 */}
        <InfoBox title="均等分担の目安（参考）" variant="neutral">
          <div className="flex gap-4 mt-1">
            <span>🟡 低濃度: <strong>{equalShareLow}×2ラウンド</strong></span>
            <span>🔴 高濃度: <strong>{equalShareHigh}×2ラウンド</strong></span>
          </div>
          <p className="text-xs text-stone-500 mt-1">上記は全6地域が均等に分けた場合の目安です</p>
        </InfoBox>

        {/* 上限スライダー */}
        <div className="space-y-3">
          {(Object.keys(LIMIT_INFO) as LimitKey[]).map(key => (
            <LimitSlider
              key={key}
              limitKey={key}
              value={limits[key]}
              recommended={recommended ? recommended[key] : null}
              equalShare={key === 'lowReuse' || key === 'lowFinal' ? equalShareLow : equalShareHigh}
              onChange={handleChange}
            />
          ))}
        </div>

        {/* 決定ボタン */}
        <PrimaryButton
          onClick={() => {
            onSetLimits(currentPlayerId, limits);
            onComplete();
          }}
          size="lg"
          className="w-full"
        >
          {allPlayersComplete ? '全員完了！ラウンドへ →' : '決定！次のプレイヤーへ →'}
        </PrimaryButton>
      </div>
    </div>
  );
}
