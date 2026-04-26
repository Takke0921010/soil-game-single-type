'use client';

import React, { useState, useEffect } from 'react';
import type { GameState, AcceptanceCondition, ProcessingMethod } from '@/lib/types';
import { getMediumQuantity, getSmallQuantity, PROCESSING_METHODS } from '@/lib/data';
import { ProcessingBadge } from '@/components/ui/GameCard';

interface Phase2ScreenProps {
  state: GameState;
  onSetCondition: (cond: AcceptanceCondition) => void;
  onNext: () => void;
}

export function Phase2Screen({ state, onSetCondition, onNext }: Phase2ScreenProps) {
  const { ui, playerRegionMap, regions, valueCards, players, playerCount } = state;
  const currentPlayer = players.find(p => p.id === ui.currentPlayerId);
  const regionId = playerRegionMap[ui.currentPlayerId];
  const region = regions.find(r => r.id === regionId);
  const selected = valueCards[regionId];
  const existing = state.acceptanceConditions[regionId];

  const medium = getMediumQuantity(playerCount);
  const small = getSmallQuantity(playerCount);
  const max = medium + 2;

  const [reuseLimit, setReuseLimit] = useState(medium);
  const [directLimit, setDirectLimit] = useState(small);
  const [reductionLimit, setReductionLimit] = useState(medium);
  const [anxious, setAnxious] = useState<ProcessingMethod | 'none'>('none');

  // 既存データがあれば復元
  useEffect(() => {
    if (existing) {
      setReuseLimit(existing.reuseLimit);
      setDirectLimit(existing.directLimit);
      setReductionLimit(existing.reductionLimit);
      setAnxious(existing.anxiousMethod);
    } else {
      setReuseLimit(medium);
      setDirectLimit(small);
      setReductionLimit(medium);
      setAnxious('none');
    }
  }, [regionId, existing, medium, small]);

  const handleSave = () => {
    if (!regionId) return;
    onSetCondition({
      regionId,
      reuseLimit,
      directLimit,
      reductionLimit,
      anxiousMethod: anxious,
    });
    onNext();
  };

  return (
    <div className="min-h-screen p-4 pb-24" style={{ background: 'var(--paper)' }}>
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <div className="mb-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-1">
            <div className="px-2 py-0.5 rounded text-xs font-bold tracking-wider" style={{ background: 'var(--paper-dark)', color: 'var(--line)' }}>
              フェーズ2
            </div>
            <span className="text-sm" style={{ color: 'var(--line)' }}>住民側の受入条件を決める</span>
          </div>
          <h2 className="text-xl font-bold">
            <span style={{ color: '#2D4A6A' }}>{currentPlayer?.name}</span> さんの番
          </h2>
          <p className="text-sm mt-1" style={{ color: '#555' }}>
            担当地域：<strong>{region?.name}</strong>
          </p>
        </div>

        {/* 地域の住民カード確認 */}
        {selected && (
          <div className="card-base-paper p-3 mb-4 animate-fade-in">
            <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>
              {region?.name}の住民カード
            </div>
            <div className="flex flex-wrap gap-2">
              {selected.nature_safety && (
                <div className="text-xs px-2 py-1 rounded" style={{ background: '#E8F5E9', color: '#2E7D32', border: '1px solid #4CAF50' }}>
                  自然と安心 {selected.nature_safety.option}：{selected.nature_safety.title}
                </div>
              )}
              {selected.fairness && (
                <div className="text-xs px-2 py-1 rounded" style={{ background: 'var(--ok-bg)', color: 'var(--ok)', border: '1px solid var(--ok)' }}>
                  分け方 {selected.fairness.option}：{selected.fairness.title}
                </div>
              )}
              {selected.cost && (
                <div className="text-xs px-2 py-1 rounded" style={{ background: 'var(--reduction-bg)', color: 'var(--reduction)', border: '1px solid var(--reduction)' }}>
                  費用 {selected.cost.option}：{selected.cost.title}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 受入条件の目安 */}
        <div className="mb-4 p-3 rounded text-xs" style={{ background: 'var(--paper-dark)', color: '#555' }}>
          <strong>目安：</strong>均等分担は1地域あたり約{medium}個。
          地域補正（{region && (region.regionModifier > 0 ? `+${region.regionModifier}` : region.regionModifier)}）を考慮して調整してください。
          価値観カードの傾向（{selected?.nature_safety?.gameEffect}など）も参考に。
        </div>

        {/* 受入条件入力 */}
        <div className="flex flex-col gap-3 mb-4">
          <LimitInput
            method="reuse"
            label="再生利用なら何個まで"
            value={reuseLimit}
            onChange={setReuseLimit}
            min={0}
            max={max}
            medium={medium}
            small={small}
          />
          <LimitInput
            method="direct"
            label="直接最終処分なら何個まで"
            value={directLimit}
            onChange={setDirectLimit}
            min={0}
            max={max}
            medium={medium}
            small={small}
          />
          <LimitInput
            method="reduction"
            label="減容化なら何個まで"
            value={reductionLimit}
            onChange={setReductionLimit}
            min={0}
            max={max}
            medium={medium}
            small={small}
          />
        </div>

        {/* 特に不安が強い処理方法 */}
        <div className="card-base p-3 mb-4">
          <div className="font-bold text-sm mb-2">特に不安が強い処理方法</div>
          <p className="text-xs mb-3" style={{ color: '#666' }}>
            住民として特に心配・不安に感じる処理方法を1つ選んでください（「特になし」でも可）。
          </p>
          <div className="flex flex-wrap gap-2">
            {(['reuse', 'direct', 'reduction', 'none'] as const).map(m => {
              const isAnxious = anxious === m;
              return (
                <button
                  key={m}
                  onClick={() => setAnxious(m)}
                  className={`px-3 py-1.5 rounded text-sm border-2 transition-all ${isAnxious ? 'font-bold' : ''}`}
                  style={{
                    borderColor: isAnxious ? 'var(--no)' : 'var(--line)',
                    background: isAnxious ? 'var(--no-bg)' : 'white',
                    color: isAnxious ? 'var(--no)' : 'var(--ink)',
                  }}
                >
                  {m === 'none' ? '特になし' : PROCESSING_METHODS[m].label}
                  {isAnxious && m !== 'none' && ' ⚠'}
                </button>
              );
            })}
          </div>
        </div>

        {/* 確認 */}
        <div className="card-base p-3 mb-4 text-sm" style={{ border: '1px solid var(--line)' }}>
          <div className="font-bold mb-2 text-xs" style={{ color: 'var(--line)' }}>設定内容の確認</div>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <ProcessingBadge method="reuse" size="sm" />
              <div className="font-bold text-lg mt-1">{reuseLimit}<span className="text-sm font-normal">個まで</span></div>
            </div>
            <div className="text-center">
              <ProcessingBadge method="direct" size="sm" />
              <div className="font-bold text-lg mt-1">{directLimit}<span className="text-sm font-normal">個まで</span></div>
            </div>
            <div className="text-center">
              <ProcessingBadge method="reduction" size="sm" />
              <div className="font-bold text-lg mt-1">{reductionLimit}<span className="text-sm font-normal">個まで</span></div>
            </div>
          </div>
          {anxious !== 'none' && (
            <div className="mt-2 text-xs px-2 py-1 rounded" style={{ background: 'var(--no-bg)', color: 'var(--no)' }}>
              ⚠ 特に不安：{PROCESSING_METHODS[anxious].label}
            </div>
          )}
        </div>

        {/* ボタン */}
        <div className="fixed bottom-0 left-0 right-0 p-4 border-t" style={{ background: 'var(--paper)', borderColor: 'var(--line)' }}>
          <div className="max-w-2xl mx-auto">
            <button onClick={handleSave} className="btn-primary w-full py-2.5 text-sm">
              {players.findIndex(p => p.id === ui.currentPlayerId) < players.length - 1
                ? '保存して次のプレイヤーへ →'
                : '保存してフェーズ3へ進む →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 受入条件スライダー入力
function LimitInput({
  method,
  label,
  value,
  onChange,
  min,
  max,
  medium,
  small,
}: {
  method: ProcessingMethod;
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  medium: number;
  small: number;
}) {
  const info = PROCESSING_METHODS[method];

  return (
    <div className="card-base p-3">
      <div className="flex items-center gap-2 mb-2">
        <ProcessingBadge method={method} size="sm" showCost />
        <span className="text-sm" style={{ color: '#555' }}>{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={e => onChange(parseInt(e.target.value))}
          className="flex-1 accent-current"
          style={{ accentColor: info.color }}
        />
        <div className="w-16 text-center">
          <span className="text-2xl font-bold" style={{ color: info.color }}>{value}</span>
          <span className="text-xs" style={{ color: 'var(--line)' }}>個</span>
        </div>
      </div>
      <div className="flex gap-3 mt-1 text-xs" style={{ color: 'var(--line)' }}>
        <button
          onClick={() => onChange(0)}
          className="hover:underline"
          style={{ color: value === 0 ? info.color : 'var(--line)' }}
        >
          受け入れない(0)
        </button>
        <button
          onClick={() => onChange(small)}
          className="hover:underline"
          style={{ color: value === small ? info.color : 'var(--line)' }}
        >
          少なめ({small})
        </button>
        <button
          onClick={() => onChange(medium)}
          className="hover:underline"
          style={{ color: value === medium ? info.color : 'var(--line)' }}
        >
          中くらい({medium})
        </button>
      </div>
    </div>
  );
}
