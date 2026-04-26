'use client';

import React, { useState } from 'react';
import type { GameState, EvaluationResult } from '@/lib/types';
import { PROCESSING_METHODS, getMediumQuantity } from '@/lib/data';
import { ProcessingBadge, SatisfactionBadge } from '@/components/ui/GameCard';

interface ReflectionScreenProps {
  state: GameState;
  result: EvaluationResult;
  onRestart: () => void;
}

export function ReflectionScreen({ state, result, onRestart }: ReflectionScreenProps) {
  const { regions, regionalDecisions, nationalAdjustments, players, playerCount, reasonText } = state;
  const { stats, totalScore, rank, allMinConditionsMet } = result;
  const medium = getMediumQuantity(playerCount);

  const REFLECTION_QUESTIONS = [
    '自分は住民として何を大事にしたか？',
    '再生利用・直接最終処分・減容化の中で、どれに一番不安を感じたか？',
    '全国で分けることと、条件のよい地域に多めに任せることのどちらに納得したか？',
    'お金を抑えることと、前に進めることのどちらを優先したか？',
    '住民として考えたときと、計画側として考えたときで気持ちは変わったか？',
  ];

  const rankConfig = {
    great_success: { label: '大成功', color: '#2E7D32', bg: '#E8F5E9' },
    success: { label: '成功', color: '#2C6CA3', bg: '#E3EEF8' },
    progress: { label: '前進した', color: '#C06B2D', bg: '#FFF3E0' },
    needs_adjustment: { label: '調整が必要', color: '#B13A32', bg: 'var(--no-bg)' },
    condition_failed: { label: '条件未達', color: '#757575', bg: '#F5F5F5' },
  }[rank];

  return (
    <div className="min-h-screen p-4 pb-20" style={{ background: 'var(--paper)' }}>
      <div className="max-w-3xl mx-auto animate-fade-in">
        {/* タイトル */}
        <div className="text-center mb-6">
          <div className="text-xs font-bold mb-1 tracking-wider" style={{ color: 'var(--line)' }}>振り返り</div>
          <h2 className="text-2xl font-bold">ゲーム終了</h2>
        </div>

        {/* 結果サマリー */}
        <div
          className="card-base p-4 mb-4 text-center"
          style={{ border: `2px solid ${rankConfig.color}`, background: rankConfig.bg }}
        >
          <div className="text-3xl font-bold mb-1" style={{ color: rankConfig.color }}>
            {rankConfig.label}
          </div>
          <div className="text-lg" style={{ color: 'var(--ink)' }}>
            {allMinConditionsMet ? '全国として説明できる計画になりました' : '最低条件を満たしませんでした'}
          </div>
          <div className="text-xl font-bold mt-2" style={{ color: 'var(--ink)' }}>
            合計 {totalScore}点 / 20点
          </div>
        </div>

        {/* 最終計画の概要 */}
        <div className="card-base p-4 mb-4">
          <div className="text-xs font-bold mb-3" style={{ color: 'var(--line)' }}>最終計画の概要</div>

          <div className="grid grid-cols-3 gap-3 mb-3 text-center">
            <div>
              <div className="text-xs" style={{ color: 'var(--line)' }}>搬出量</div>
              <div className="text-2xl font-bold" style={{ color: 'var(--eval-output)' }}>{stats.totalOutput}個</div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--line)' }}>残土量</div>
              <div className="text-2xl font-bold" style={{ color: '#8B6914' }}>{stats.soilRemaining}個</div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--line)' }}>平均費用</div>
              <div className="text-2xl font-bold" style={{ color: 'var(--eval-cost)' }}>{stats.averageCost}</div>
            </div>
          </div>

          {/* 各地域の採用状況 */}
          <div className="flex flex-col gap-2">
            {nationalAdjustments.map(adj => {
              const region = regions.find(r => r.id === adj.regionId);
              const decision = regionalDecisions[adj.regionId];
              if (!region || !decision) return null;

              const output = adj.status === 'withdrawn' ? 0
                : adj.status === 'reduced' && adj.adjustedQuantity !== null ? adj.adjustedQuantity
                : decision.executionQuantity;

              const isAccepted = output > 0;

              return (
                <div
                  key={adj.regionId}
                  className="flex items-center gap-2 p-2 rounded"
                  style={{
                    background: isAccepted ? '#F8FCF8' : 'var(--paper-dark)',
                    border: `1px solid ${isAccepted ? '#A5D6A7' : 'var(--line)'}`,
                    opacity: isAccepted ? 1 : 0.6,
                  }}
                >
                  <div className="w-24 text-xs font-medium">{region.name}</div>
                  {isAccepted && decision.conclusionMethod && (
                    <ProcessingBadge method={decision.conclusionMethod} size="sm" />
                  )}
                  <span className="text-sm font-bold" style={{ color: isAccepted ? 'var(--eval-output)' : 'var(--line)' }}>
                    {isAccepted ? `${output}個` : '見送り'}
                  </span>
                  {decision.satisfaction && isAccepted && (
                    <SatisfactionBadge satisfaction={decision.satisfaction} size="sm" />
                  )}
                  <div className="ml-auto text-xs" style={{ color: 'var(--line)' }}>
                    {adj.status === 'withdrawn' ? '見送り' : adj.status === 'reduced' ? '縮小採用' : '採用'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 計画の理由 */}
        {reasonText && (
          <div className="card-base p-4 mb-4">
            <div className="text-xs font-bold mb-1" style={{ color: 'var(--line)' }}>この配分にした理由</div>
            <p className="text-sm" style={{ color: 'var(--ink)' }}>「{reasonText}」</p>
          </div>
        )}

        {/* スコア詳細 */}
        <div className="card-base p-4 mb-4">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>評価スコア詳細</div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <ScoreRow label="搬出量" score={result.outputScore} color="var(--eval-output)" />
            <ScoreRow label="納得感" score={result.satisfactionScore} color="var(--eval-satisfaction)" />
            <ScoreRow label="分担" score={result.distributionScore} color="var(--eval-distribution)" />
            <ScoreRow label="費用" score={result.costScore} color="var(--eval-cost)" />
          </div>
        </div>

        {/* 振り返りの問い */}
        <div className="card-base p-4 mb-6">
          <div className="text-xs font-bold mb-3" style={{ color: 'var(--line)' }}>振り返りの問い</div>
          <p className="text-xs mb-3" style={{ color: '#555' }}>
            ゲームが終わったら、次のことを話し合ってみましょう。
          </p>
          <div className="flex flex-col gap-3">
            {REFLECTION_QUESTIONS.map((q, i) => (
              <div key={i} className="flex gap-2">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                  style={{ background: '#2D4A6A' }}
                >
                  {i + 1}
                </div>
                <p className="text-sm" style={{ color: 'var(--ink)' }}>{q}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onRestart}
          className="btn-primary w-full py-3 text-base"
        >
          タイトルに戻る
        </button>
      </div>
    </div>
  );
}

function ScoreRow({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className="flex items-center gap-2 p-2 rounded" style={{ background: 'var(--paper-dark)' }}>
      <div className="flex-1 text-xs font-medium">{label}</div>
      <div className="flex gap-0.5">
        {[0, 1, 2, 3, 4].map(i => (
          <div
            key={i}
            className="w-3 h-3 rounded-sm"
            style={{
              background: i < score ? color : 'white',
              border: `1px solid ${i < score ? color : 'var(--line)'}`,
            }}
          />
        ))}
      </div>
      <div className="text-sm font-bold w-8 text-right" style={{ color }}>
        {score}/5
      </div>
    </div>
  );
}
