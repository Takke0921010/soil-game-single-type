'use client';

import React, { useState } from 'react';
import type { GameState, NationalAdjustment } from '@/lib/types';
import type { NationalStats } from '@/lib/gameLogic';
import { PROCESSING_METHODS, getMediumQuantity, getSmallQuantity } from '@/lib/data';
import { ProcessingBadge, SatisfactionBadge, AdjustmentBadge } from '@/components/ui/GameCard';

interface Phase4ScreenProps {
  state: GameState;
  onSetAdjustment: (regionId: string, status: NationalAdjustment['status'], qty: number | null) => void;
  onConcernVote: (playerId: number, concern: GameState['concernVotes'][0]['concern']) => void;
  onSetReasonText: (text: string) => void;
  onDone: () => void;
  stats: NationalStats;
}

type ConcernCategory = 'output' | 'disparity' | 'cost' | 'satisfaction';

const CONCERN_OPTIONS: { id: ConcernCategory; label: string; question: string; color: string }[] = [
  { id: 'output', label: '搬出量', question: 'もっと出せるか？', color: 'var(--eval-output)' },
  { id: 'disparity', label: '偏り', question: '偏りすぎていないか？', color: 'var(--eval-distribution)' },
  { id: 'cost', label: '費用', question: '高すぎないか？', color: 'var(--eval-cost)' },
  { id: 'satisfaction', label: '納得感', question: '無理が出ていないか？', color: 'var(--eval-satisfaction)' },
];

export function Phase4Screen({
  state,
  onSetAdjustment,
  onConcernVote,
  onSetReasonText,
  onDone,
  stats,
}: Phase4ScreenProps) {
  const { regions, players, regionalDecisions, nationalAdjustments, concernVotes, reasonText, playerCount } = state;
  const medium = getMediumQuantity(playerCount);
  const small = getSmallQuantity(playerCount);

  // 投票集計
  const voteCounts: Record<ConcernCategory, number> = { output: 0, disparity: 0, cost: 0, satisfaction: 0 };
  concernVotes.forEach(v => { voteCounts[v.concern]++; });
  const maxVotes = Math.max(...Object.values(voteCounts));
  const topConcern = maxVotes > 0
    ? (CONCERN_OPTIONS.find(o => voteCounts[o.id] === maxVotes)?.label ?? '')
    : '';

  const isVotingComplete = concernVotes.length >= players.length;

  return (
    <div className="min-h-screen p-4 pb-24" style={{ background: 'var(--paper)' }}>
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="mb-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-1">
            <div className="px-2 py-0.5 rounded text-xs font-bold tracking-wider" style={{ background: 'var(--paper-dark)', color: 'var(--line)' }}>
              フェーズ4
            </div>
            <span className="text-sm" style={{ color: 'var(--line)' }}>全国全体で見直す</span>
          </div>
          <h2 className="text-xl font-bold">全国調整会議</h2>
          <p className="text-sm mt-1" style={{ color: '#555' }}>
            全地域の案を横並びで確認し、全国計画として採用・縮小・見送りを決めてください。
          </p>
        </div>

        {/* STEP 1: 全体サマリー */}
        <div className="mb-4">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>STEP 1 ― 全体を確認する</div>
          <NationalSummaryPanel stats={stats} playerCount={playerCount} />
        </div>

        {/* STEP 2: 気になる点投票 */}
        <div className="mb-4">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>STEP 2 ― 今いちばん気になる点にチップを置く</div>
          <div className="card-base p-4">
            <p className="text-xs mb-3" style={{ color: '#555' }}>
              各プレイヤーが1つ選びます。最多の項目が今回の論点になります。
            </p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {CONCERN_OPTIONS.map(opt => (
                <div key={opt.id} className="text-center">
                  <div className="font-bold text-sm mb-1" style={{ color: opt.color }}>{opt.label}</div>
                  <div className="text-xs mb-1" style={{ color: 'var(--line)' }}>{opt.question}</div>
                  <div className="text-2xl font-bold" style={{ color: opt.color }}>{voteCounts[opt.id]}</div>
                  <div className="text-xs" style={{ color: 'var(--line)' }}>票</div>
                  <div className="flex flex-wrap gap-1 justify-center mt-1">
                    {players.map(p => {
                      const voted = concernVotes.find(v => v.playerId === p.id)?.concern === opt.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => onConcernVote(p.id, opt.id)}
                          className="w-6 h-6 rounded-full text-xs font-bold border-2 transition-all"
                          style={{
                            background: voted ? opt.color : 'var(--paper-dark)',
                            color: voted ? 'white' : 'var(--line)',
                            borderColor: voted ? opt.color : 'var(--line)',
                          }}
                          title={p.name}
                        >
                          {p.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {isVotingComplete && maxVotes > 0 && (
              <div
                className="p-2 rounded text-sm text-center font-bold"
                style={{ background: 'var(--paper-dark)', color: 'var(--ink)' }}
              >
                今回の論点：<span style={{ color: '#2D4A6A' }}>{topConcern}</span>
              </div>
            )}
          </div>
        </div>

        {/* STEP 3: 地域案の採用・縮小・見送り */}
        <div className="mb-4">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>STEP 3 ― 各地域の案を採用・縮小・見送りする</div>
          <div className="flex flex-col gap-3">
            {regions.map(region => {
              const decision = regionalDecisions[region.id];
              const adj = nationalAdjustments.find(a => a.regionId === region.id);
              const output = stats.outputByRegion[region.id] ?? 0;
              const cost = stats.costByRegion[region.id] ?? 0;
              if (!decision || !adj) return null;

              return (
                <RegionAdjustmentCard
                  key={region.id}
                  regionName={region.name}
                  decision={decision}
                  adjustment={adj}
                  output={output}
                  cost={cost}
                  medium={medium}
                  small={small}
                  onSetAdjustment={(status, qty) => onSetAdjustment(region.id, status, qty)}
                />
              );
            })}
          </div>
        </div>

        {/* STEP 4: 計画の理由を一文で */}
        <div className="mb-4">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>STEP 4 ― なぜこの配分にしたかを一文でまとめる</div>
          <div className="card-base p-4">
            <p className="text-xs mb-2" style={{ color: '#666' }}>
              例：「今回は、搬出量よりも地域の納得感を優先した」
            </p>
            <textarea
              value={reasonText}
              onChange={e => onSetReasonText(e.target.value)}
              placeholder="なぜこの配分にしたのか、一文で書いてください"
              className="w-full p-2 rounded text-sm border"
              rows={3}
              style={{ border: '1px solid var(--line)', background: 'white' }}
            />
          </div>
        </div>

        {/* ボタン */}
        <div className="fixed bottom-0 left-0 right-0 p-4 border-t" style={{ background: 'var(--paper)', borderColor: 'var(--line)' }}>
          <div className="max-w-4xl mx-auto">
            <button
              onClick={onDone}
              className="btn-primary w-full py-2.5 text-sm"
            >
              評価ボードへ進む →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== 全体サマリーパネル =====

function NationalSummaryPanel({ stats, playerCount }: { stats: NationalStats; playerCount: number }) {
  const { totalOutput, soilRemaining, totalCost, averageCost, adoptedRegionCount } = stats;
  const halfThreshold = Math.ceil(playerCount / 2);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      <SummaryCard
        label="合計搬出量"
        value={`${totalOutput}個`}
        subtext={`残り${soilRemaining}個`}
        color={totalOutput >= 12 ? 'var(--eval-output)' : 'var(--no)'}
        hint={totalOutput >= 12 ? '最低条件クリア' : '12個未満'}
      />
      <SummaryCard
        label="受入地域数"
        value={`${adoptedRegionCount}地域`}
        subtext={`基準${halfThreshold}地域以上`}
        color={adoptedRegionCount >= halfThreshold ? 'var(--eval-output)' : 'var(--no)'}
        hint={adoptedRegionCount >= halfThreshold ? '最低条件クリア' : '不足'}
      />
      <SummaryCard
        label="総費用"
        value={totalCost.toString()}
        subtext={`平均費用${averageCost}`}
        color="var(--eval-cost)"
        hint={averageCost <= 3 ? '費用は良好' : averageCost <= 5 ? '費用は中程度' : '費用が高い'}
      />
    </div>
  );
}

function SummaryCard({ label, value, subtext, color, hint }: {
  label: string; value: string; subtext: string; color: string; hint: string;
}) {
  return (
    <div className="card-base p-3 text-center">
      <div className="text-xs mb-1" style={{ color: 'var(--line)' }}>{label}</div>
      <div className="text-xl font-bold" style={{ color }}>{value}</div>
      <div className="text-xs mt-0.5" style={{ color: 'var(--line)' }}>{subtext}</div>
      <div className="text-xs mt-1 px-1.5 py-0.5 rounded" style={{ background: `${color}15`, color }}>{hint}</div>
    </div>
  );
}

// ===== 地域調整カード =====

function RegionAdjustmentCard({
  regionName,
  decision,
  adjustment,
  output,
  cost,
  medium,
  small,
  onSetAdjustment,
}: {
  regionName: string;
  decision: GameState['regionalDecisions'][string];
  adjustment: NationalAdjustment;
  output: number;
  cost: number;
  medium: number;
  small: number;
  onSetAdjustment: (status: NationalAdjustment['status'], qty: number | null) => void;
}) {
  const [showReduce, setShowReduce] = useState(false);
  const [reducedQty, setReducedQty] = useState(output > 0 ? Math.max(0, output - 1) : 0);

  const method = decision.conclusionMethod;
  const methodInfo = method && method !== 'reject' ? PROCESSING_METHODS[method] : null;

  return (
    <div
      className="card-base p-4 animate-fade-in"
      style={{
        borderLeft: `4px solid ${
          adjustment.status === 'adopted' ? '#4CAF50' :
          adjustment.status === 'reduced' ? '#FF9800' : '#BDBDBD'
        }`,
        opacity: adjustment.status === 'withdrawn' ? 0.6 : 1,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="font-bold">{regionName}</div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {method && <ProcessingBadge method={method} size="sm" />}
            {decision.conclusionQuantity && method !== 'reject' && (
              <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'var(--paper-dark)', color: 'var(--ink)', border: '1px solid var(--line)' }}>
                {decision.conclusionQuantity === 'medium' ? `中(${medium}個)` : `少(${small}個)`}
              </span>
            )}
            {decision.satisfaction && <SatisfactionBadge satisfaction={decision.satisfaction} size="sm" />}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--line)' }}>
            実行候補量：{decision.executionQuantity}個
            {adjustment.status === 'reduced' && adjustment.adjustedQuantity !== null && (
              <span style={{ color: 'var(--maybe)' }}> → 縮小後：{adjustment.adjustedQuantity}個</span>
            )}
          </div>
          <div className="text-xs" style={{ color: 'var(--line)' }}>
            搬出量：<strong style={{ color: 'var(--ink)' }}>{output}個</strong>
            ／費用：<strong style={{ color: 'var(--ink)' }}>{cost}</strong>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 shrink-0">
          <AdjustmentBadge status={adjustment.status} />
        </div>
      </div>

      {/* 採用・縮小・見送りボタン */}
      <div className="mt-3 flex gap-2 flex-wrap">
        <button
          onClick={() => { onSetAdjustment('adopted', null); setShowReduce(false); }}
          className="px-3 py-1.5 rounded text-xs font-medium border-2 transition-all"
          style={{
            background: adjustment.status === 'adopted' ? '#4CAF50' : 'white',
            color: adjustment.status === 'adopted' ? 'white' : '#2E7D32',
            borderColor: adjustment.status === 'adopted' ? '#4CAF50' : '#4CAF50',
          }}
        >
          ✓ 採用
        </button>
        <button
          onClick={() => {
            setShowReduce(true);
            onSetAdjustment('reduced', reducedQty);
          }}
          className="px-3 py-1.5 rounded text-xs font-medium border-2 transition-all"
          style={{
            background: adjustment.status === 'reduced' ? '#FF9800' : 'white',
            color: adjustment.status === 'reduced' ? 'white' : '#E65100',
            borderColor: adjustment.status === 'reduced' ? '#FF9800' : '#FF9800',
          }}
        >
          ▼ 縮小
        </button>
        <button
          onClick={() => { onSetAdjustment('withdrawn', null); setShowReduce(false); }}
          className="px-3 py-1.5 rounded text-xs font-medium border-2 transition-all"
          style={{
            background: adjustment.status === 'withdrawn' ? '#9E9E9E' : 'white',
            color: adjustment.status === 'withdrawn' ? 'white' : '#757575',
            borderColor: '#BDBDBD',
          }}
        >
          ✕ 見送り
        </button>
      </div>

      {/* 縮小量の設定 */}
      {(adjustment.status === 'reduced' || showReduce) && (
        <div className="mt-2 p-2 rounded" style={{ background: 'var(--paper-dark)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--line)' }}>縮小後の量</div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={decision.executionQuantity}
              value={reducedQty}
              onChange={e => {
                const v = parseInt(e.target.value);
                setReducedQty(v);
                onSetAdjustment('reduced', v);
              }}
              className="flex-1"
              style={{ accentColor: '#FF9800' }}
            />
            <span className="text-lg font-bold w-12 text-center" style={{ color: '#E65100' }}>
              {reducedQty}個
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
