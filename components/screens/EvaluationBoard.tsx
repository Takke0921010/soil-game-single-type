'use client';

import React from 'react';
import type { GameState, EvaluationResult } from '@/lib/types';
import { SatisfactionBadge, ProcessingBadge } from '@/components/ui/GameCard';
import { getMediumQuantity, getSmallQuantity } from '@/lib/data';

interface EvaluationScreenProps {
  state: GameState;
  result: EvaluationResult;
  onGoToReflection: () => void;
}

export function EvaluationScreen({ state, result, onGoToReflection }: EvaluationScreenProps) {
  const { minConditions, allMinConditionsMet, outputScore, satisfactionScore, distributionScore, costScore, totalScore, rank, stats } = result;
  const { regions, regionalDecisions, nationalAdjustments, playerCount } = state;
  const medium = getMediumQuantity(playerCount);
  const small = getSmallQuantity(playerCount);

  const rankConfig = {
    great_success: { label: '大成功', color: '#2E7D32', bg: '#E8F5E9', emoji: '🎉' },
    success: { label: '成功', color: '#2C6CA3', bg: '#E3EEF8', emoji: '✅' },
    progress: { label: '前進した', color: '#C06B2D', bg: '#FFF3E0', emoji: '→' },
    needs_adjustment: { label: '調整が必要', color: '#B13A32', bg: 'var(--no-bg)', emoji: '!' },
    condition_failed: { label: '条件未達', color: '#757575', bg: '#F5F5F5', emoji: '✗' },
  }[rank];

  return (
    <div className="min-h-screen p-4" style={{ background: 'var(--paper)' }}>
      <div className="max-w-3xl mx-auto animate-fade-in">
        <div className="text-center mb-6">
          <div className="text-xs font-bold mb-1 tracking-wider" style={{ color: 'var(--line)' }}>評価ボード</div>
          <h2 className="text-2xl font-bold">最終計画の評価</h2>
        </div>

        {/* STEP 1: 最低条件 */}
        <div className="card-base p-4 mb-4" style={{ border: '2px solid var(--line)' }}>
          <div className="text-xs font-bold mb-3" style={{ color: 'var(--line)' }}>STEP 1 ― 最低条件を確認する</div>
          <div className="grid grid-cols-2 gap-2">
            <MinConditionCard
              label="12個以上搬出"
              met={minConditions.outputAtLeast12}
              detail={`搬出量: ${stats.totalOutput}個`}
            />
            <MinConditionCard
              label="採用案に×なし"
              met={minConditions.noNegativeSatisfaction}
              detail={`×の件数: ${stats.negativeCount}`}
            />
            <MinConditionCard
              label="受入地域が半数以上"
              met={minConditions.halfRegionsAccepted}
              detail={`受入: ${stats.adoptedRegionCount}/${playerCount}地域`}
            />
            <MinConditionCard
              label="配分理由を説明できる"
              met={minConditions.canExplainReason}
              detail={state.reasonText ? `"${state.reasonText.slice(0, 20)}..."` : '未入力'}
            />
          </div>

          {/* 最低条件の判定 */}
          <div
            className="mt-4 p-3 rounded text-center font-bold text-sm"
            style={{ background: rankConfig.bg, color: rankConfig.color }}
          >
            {allMinConditionsMet
              ? '✓ 4条件すべてクリア：全国として説明できる計画になりました'
              : '✗ 最低条件を満たしていません — 点数に関わらず条件未達です'}
          </div>
        </div>

        {/* STEP 2: 4評価軸 */}
        <div className="card-base p-4 mb-4">
          <div className="text-xs font-bold mb-3" style={{ color: 'var(--line)' }}>STEP 2 ― 4つの評価軸</div>

          <div className="flex flex-col gap-3">
            <ScoreTrack
              label="搬出量"
              icon="↑"
              score={outputScore}
              color="var(--eval-output)"
              detail={`搬出${stats.totalOutput}個`}
              description={getOutputDesc(stats.totalOutput)}
            />
            <ScoreTrack
              label="納得感"
              icon="○"
              score={satisfactionScore}
              color="var(--eval-satisfaction)"
              detail={`×${stats.negativeCount} △${stats.maybeCount}`}
              description={getSatisfactionDesc(stats.negativeCount, stats.maybeCount, stats.adoptedRegionCount)}
            />
            <ScoreTrack
              label="分担"
              icon="↔"
              score={distributionScore}
              color="var(--eval-distribution)"
              detail={`${stats.adoptedRegionCount}地域受入・最大最小差${stats.maxOutput - stats.minOutput}`}
              description={getDistributionDesc(stats.adoptedRegionCount, playerCount, stats.maxOutput, stats.minOutput, stats.totalOutput)}
            />
            <ScoreTrack
              label="費用"
              icon="¥"
              score={costScore}
              color="var(--eval-cost)"
              detail={`平均費用${stats.averageCost}`}
              description={getCostDesc(stats.averageCost)}
            />
          </div>
        </div>

        {/* 合計点 */}
        <div className="card-base p-4 mb-4 text-center">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>合計点</div>
          <div className="text-5xl font-bold mb-1" style={{ color: 'var(--eval-total)' }}>
            {totalScore}
            <span className="text-xl font-normal" style={{ color: 'var(--line)' }}>/20</span>
          </div>
          <div
            className="inline-block px-4 py-2 rounded text-lg font-bold mt-2"
            style={{ background: rankConfig.bg, color: rankConfig.color }}
          >
            {rankConfig.emoji} {rankConfig.label}
          </div>
          {!allMinConditionsMet && (
            <p className="text-xs mt-2" style={{ color: 'var(--no)' }}>
              ※ 点数が高くても、最低条件未達の場合は「条件未達」です。
            </p>
          )}
        </div>

        {/* 採用地域一覧 */}
        <div className="card-base p-4 mb-4">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>最終採用した地域</div>
          <div className="flex flex-col gap-2">
            {nationalAdjustments.map(adj => {
              const region = regions.find(r => r.id === adj.regionId);
              const decision = regionalDecisions[adj.regionId];
              if (!region || !decision) return null;
              const isAdopted = adj.status !== 'withdrawn' && (decision.executionQuantity > 0 || (adj.adjustedQuantity !== null && adj.adjustedQuantity > 0));

              return (
                <div
                  key={adj.regionId}
                  className="flex items-center gap-2 p-2 rounded text-sm"
                  style={{
                    background: isAdopted ? 'white' : 'var(--paper-dark)',
                    opacity: isAdopted ? 1 : 0.5,
                    border: '1px solid var(--line)',
                  }}
                >
                  <div className="w-20 font-medium text-xs">{region.name}</div>
                  {decision.conclusionMethod && (
                    <ProcessingBadge method={decision.conclusionMethod} size="sm" />
                  )}
                  <span className="text-xs" style={{ color: 'var(--line)' }}>
                    {adj.status === 'withdrawn' ? '見送り' :
                     adj.status === 'reduced' && adj.adjustedQuantity !== null
                       ? `縮小 ${adj.adjustedQuantity}個`
                       : `${decision.executionQuantity}個`}
                  </span>
                  {decision.satisfaction && isAdopted && (
                    <SatisfactionBadge satisfaction={decision.satisfaction} size="sm" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={onGoToReflection}
          className="btn-primary w-full py-3 text-base"
        >
          振り返りへ進む →
        </button>
      </div>
    </div>
  );
}

// ===== 最低条件カード =====

function MinConditionCard({ label, met, detail }: { label: string; met: boolean; detail: string }) {
  return (
    <div
      className="p-3 rounded border-2"
      style={{
        background: met ? '#E8F5E9' : '#FAFAFA',
        borderColor: met ? '#4CAF50' : 'var(--line)',
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ background: met ? '#4CAF50' : 'var(--line)', color: 'white' }}
        >
          {met ? '✓' : '✗'}
        </div>
        <div className="text-xs font-bold">{label}</div>
      </div>
      <div className="text-xs" style={{ color: 'var(--line)' }}>{detail}</div>
    </div>
  );
}

// ===== スコアトラック =====

function ScoreTrack({
  label, icon, score, color, detail, description,
}: {
  label: string; icon: string; score: number; color: string; detail: string; description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-16 text-right shrink-0">
        <div className="text-xs font-bold" style={{ color }}>
          <span className="mr-1">{icon}</span>{label}
        </div>
      </div>
      <div className="flex-1">
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="flex-1 h-4 rounded"
              style={{
                background: i < score ? color : 'var(--paper-dark)',
                border: `1px solid ${i < score ? color : 'var(--line)'}`,
              }}
            />
          ))}
        </div>
        <div className="text-xs mt-0.5" style={{ color: 'var(--line)' }}>{description}</div>
      </div>
      <div className="w-16 text-center shrink-0">
        <span className="text-xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs" style={{ color: 'var(--line)' }}>/5</span>
        <div className="text-xs" style={{ color: 'var(--line)' }}>{detail}</div>
      </div>
    </div>
  );
}

// ===== 評価説明文 =====

function getOutputDesc(n: number): string {
  if (n >= 20) return '20〜24個 → 5点';
  if (n >= 16) return '16〜19個 → 4点';
  if (n >= 12) return '12〜15個 → 3点';
  if (n >= 8) return '8〜11個 → 2点';
  if (n >= 4) return '4〜7個 → 1点';
  return '0〜3個 → 0点';
}

function getSatisfactionDesc(neg: number, maybe: number, total: number): string {
  if (neg >= 2) return '×が2以上 → 0点';
  if (neg === 1) return '×が1つ → 1点';
  if (total === 0) return '採用なし';
  if (maybe >= Math.ceil(total / 2)) return '△が半数以上 → 2点';
  if (maybe === 2) return '△が2つ → 3点';
  if (maybe === 1) return '△が1つ → 4点';
  return 'すべて○ → 5点';
}

function getDistributionDesc(adopted: number, total: number, maxOut: number, minOut: number, totalOut: number): string {
  if (adopted === 0) return '受入なし → 0点';
  if (adopted === 1) return '1地域のみ → 1点';
  if (adopted >= 2) {
    const half = Math.ceil(total / 2);
    if (adopted >= half) {
      const concentration = maxOut > 0 && totalOut > 0 && maxOut >= totalOut / 2;
      if (!concentration) {
        if (maxOut - minOut <= 2) return `${adopted}地域・差${maxOut - minOut}個 → 5点`;
        return `${adopted}地域・集中なし → 4点`;
      }
      return `${adopted}地域・半数以上 → 3点`;
    }
    return `${adopted}地域以上 → 2点`;
  }
  return '';
}

function getCostDesc(avg: number): string {
  if (avg <= 2) return '平均費用2以下 → 5点';
  if (avg === 3) return '平均費用3 → 4点';
  if (avg === 4) return '平均費用4 → 3点';
  if (avg === 5) return '平均費用5 → 2点';
  if (avg === 6) return '平均費用6 → 1点';
  return '平均費用7以上 → 0点';
}
