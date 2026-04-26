'use client';

import React, { useState, useEffect } from 'react';
import type { GameState, ProcessingMethod, QuantityLevel, Satisfaction } from '@/lib/types';
import {
  getCurrentRegion,
  getResidentPlayerId,
  getProposerPlayerIds,
} from '@/lib/gameLogic';
import {
  PROCESSING_METHODS,
  PROPOSAL_OPTIONS,
  getMediumQuantity,
  getSmallQuantity,
  getQuantityValue,
} from '@/lib/data';
import { ProcessingBadge, SatisfactionBadge } from '@/components/ui/GameCard';

interface Phase3ScreenProps {
  state: GameState;
  onAddProposal: (regionId: string, proposal: { playerId: number; method: ProcessingMethod; quantity: QuantityLevel | null }) => void;
  onProposalNext: () => void;
  onToConclusion: () => void;
  onSetConclusion: (regionId: string, method: ProcessingMethod, quantity: QuantityLevel | null, satisfaction: Satisfaction, note: string) => void;
  onRegionDone: () => void;
}

export function Phase3Screen({
  state,
  onAddProposal,
  onProposalNext,
  onToConclusion,
  onSetConclusion,
  onRegionDone,
}: Phase3ScreenProps) {
  const { ui, players, regions, currentRegionIndex } = state;
  const currentRegion = getCurrentRegion(state);
  const residentId = currentRegion ? getResidentPlayerId(state, currentRegion.id) : null;
  const proposerIds = currentRegion ? getProposerPlayerIds(state, currentRegion.id) : [];
  const step = ui.phase3Step;

  // 地域一覧サイドバー
  const regionProgress = regions.map((r, i) => ({
    region: r,
    done: i < currentRegionIndex,
    active: i === currentRegionIndex,
  }));

  if (!currentRegion) return null;

  return (
    <div className="min-h-screen p-4 pb-6" style={{ background: 'var(--paper)' }}>
      <div className="max-w-3xl mx-auto">
        {/* ヘッダー */}
        <div className="mb-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-1">
            <div className="px-2 py-0.5 rounded text-xs font-bold tracking-wider" style={{ background: 'var(--paper-dark)', color: 'var(--line)' }}>
              フェーズ3
            </div>
            <span className="text-sm" style={{ color: 'var(--line)' }}>地域ごとの案を考える</span>
          </div>

          {/* 地域進捗 */}
          <div className="flex gap-1.5 mt-2">
            {regionProgress.map(({ region, done, active }) => (
              <div
                key={region.id}
                className="px-2 py-0.5 rounded text-xs font-medium"
                style={{
                  background: active ? '#2D4A6A' : done ? '#4A7C59' : 'var(--paper-dark)',
                  color: active || done ? 'white' : 'var(--line)',
                }}
              >
                {done ? '✓ ' : ''}{region.name}
              </div>
            ))}
          </div>
        </div>

        {/* 現在の地域カード */}
        <div
          className="card-base p-4 mb-4 animate-card-reveal"
          style={{ borderLeft: '4px solid #2D4A6A' }}
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="text-xs" style={{ color: 'var(--line)' }}>現在の地域</div>
              <div className="text-xl font-bold">{currentRegion.name}</div>
            </div>
            <div className="text-right text-xs" style={{ color: 'var(--line)' }}>
              <div>住民役：<strong style={{ color: '#2D4A6A' }}>
                {players.find(p => p.id === residentId)?.name}
              </strong></div>
              <div>輸送コスト：<strong>{currentRegion.transportCost}</strong></div>
            </div>
          </div>
          <p className="text-sm" style={{ color: '#555' }}>{currentRegion.shortDescription}</p>

          {/* 受入条件の表示 */}
          <AcceptanceConditionDisplay state={state} regionId={currentRegion.id} />
        </div>

        {/* ステップ別コンテンツ */}
        {step === 'proposals' && (
          <ProposalStep
            state={state}
            regionId={currentRegion.id}
            proposerIds={proposerIds}
            onAddProposal={onAddProposal}
            onProposalNext={onProposalNext}
            onToConclusion={onToConclusion}
          />
        )}

        {step === 'reveal' && (
          <RevealStep
            state={state}
            regionId={currentRegion.id}
            proposerIds={proposerIds}
            onToConclusion={onToConclusion}
          />
        )}

        {step === 'conclusion' && (
          <ConclusionStep
            state={state}
            regionId={currentRegion.id}
            residentId={residentId}
            onSetConclusion={onSetConclusion}
            onRegionDone={onRegionDone}
            isLastRegion={currentRegionIndex >= regions.length - 1}
          />
        )}
      </div>
    </div>
  );
}

// ===== 受入条件表示 =====

function AcceptanceConditionDisplay({ state, regionId }: { state: GameState; regionId: string }) {
  const cond = state.acceptanceConditions[regionId];
  const cards = state.valueCards[regionId];
  const [open, setOpen] = useState(true);
  if (!cond) return null;

  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen(o => !o)}
        className="text-xs font-bold flex items-center gap-1"
        style={{ color: 'var(--line)' }}
      >
        <span>{open ? '▼' : '▶'}</span>
        住民カード・受入条件
      </button>
      {open && (
        <div className="mt-2 p-2 rounded text-xs" style={{ background: 'var(--paper-dark)' }}>
          {/* 価値観カード */}
          {cards && (
            <div className="flex flex-wrap gap-1 mb-2">
              {cards.nature_safety && (
                <span className="px-1.5 py-0.5 rounded" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
                  自然安心:{cards.nature_safety.option}
                </span>
              )}
              {cards.fairness && (
                <span className="px-1.5 py-0.5 rounded" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                  分け方:{cards.fairness.option}
                </span>
              )}
              {cards.cost && (
                <span className="px-1.5 py-0.5 rounded" style={{ background: 'var(--reduction-bg)', color: 'var(--reduction)' }}>
                  費用:{cards.cost.option}
                </span>
              )}
            </div>
          )}
          {/* 受入条件 */}
          <div className="grid grid-cols-3 gap-2">
            {(['reuse', 'direct', 'reduction'] as const).map(m => (
              <div key={m} className="text-center">
                <div className="text-xs" style={{ color: PROCESSING_METHODS[m].color }}>
                  {PROCESSING_METHODS[m].label}
                </div>
                <div className="font-bold" style={{ color: PROCESSING_METHODS[m].color }}>
                  {m === 'reuse' ? cond.reuseLimit : m === 'direct' ? cond.directLimit : cond.reductionLimit}個まで
                </div>
              </div>
            ))}
          </div>
          {cond.anxiousMethod !== 'none' && (
            <div className="mt-1 px-1.5 py-0.5 rounded" style={{ background: 'var(--no-bg)', color: 'var(--no)' }}>
              ⚠ 特に不安：{PROCESSING_METHODS[cond.anxiousMethod].label}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ===== 提案ステップ =====

function ProposalStep({
  state,
  regionId,
  proposerIds,
  onAddProposal,
  onProposalNext,
  onToConclusion,
}: {
  state: GameState;
  regionId: string;
  proposerIds: number[];
  onAddProposal: Phase3ScreenProps['onAddProposal'];
  onProposalNext: () => void;
  onToConclusion: () => void;
}) {
  const { ui, players, playerCount } = state;
  const currentProposerIdx = ui.proposalsDone;
  const currentProposerId = proposerIds[currentProposerIdx];
  const currentProposer = players.find(p => p.id === currentProposerId);
  const [selected, setSelected] = useState<string | null>(null);
  const medium = getMediumQuantity(playerCount);
  const small = getSmallQuantity(playerCount);
  const allDone = currentProposerIdx >= proposerIds.length;

  useEffect(() => {
    setSelected(null);
  }, [currentProposerId]);

  if (allDone) {
    return (
      <div className="card-base p-4 text-center animate-fade-in">
        <div className="text-base font-bold mb-2">全員の提案が完了しました</div>
        <p className="text-sm mb-4" style={{ color: '#555' }}>同時に提案を公開して、結論を話し合いましょう。</p>
        <button onClick={onToConclusion} className="btn-primary px-6 py-2.5 text-sm">
          提案を公開・結論を決める →
        </button>
      </div>
    );
  }

  const handleConfirm = () => {
    if (!selected) return;
    const opt = PROPOSAL_OPTIONS.find(o => o.id === selected);
    if (!opt) return;
    onAddProposal(regionId, {
      playerId: currentProposerId,
      method: opt.method,
      quantity: opt.quantity,
    });
    onProposalNext();
  };

  return (
    <div className="animate-fade-in">
      <div className="card-base p-4 mb-4" style={{ border: '2px solid #2D4A6A' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: '#2D4A6A' }}>
            {currentProposerId}
          </div>
          <div>
            <div className="font-bold">{currentProposer?.name} さんの提案</div>
            <div className="text-xs" style={{ color: 'var(--line)' }}>
              提案役 {currentProposerIdx + 1}/{proposerIds.length} — 他の人は見ないでください
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {PROPOSAL_OPTIONS.map(opt => {
            const isSelected = selected === opt.id;
            const info = PROCESSING_METHODS[opt.method];
            const qty = opt.quantity ? getQuantityValue(opt.quantity, playerCount) : null;

            return (
              <button
                key={opt.id}
                onClick={() => setSelected(opt.id)}
                className="selectable-card p-3 rounded text-left flex items-center gap-3"
                style={{
                  background: isSelected ? `${info.color}10` : 'white',
                  border: `2px solid ${isSelected ? info.color : 'var(--line)'}`,
                  boxShadow: isSelected ? `0 0 0 2px ${info.color}30` : 'none',
                }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{
                    background: isSelected ? info.color : 'var(--paper-dark)',
                    color: isSelected ? 'white' : 'var(--line)',
                  }}
                >
                  {opt.id}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <ProcessingBadge method={opt.method} size="sm" />
                    {opt.quantity && (
                      <span
                        className="text-xs px-2 py-0.5 rounded font-medium"
                        style={{ background: 'var(--paper-dark)', color: 'var(--ink)', border: '1px solid var(--line)' }}
                      >
                        {opt.quantity === 'medium' ? `中くらい(${medium}個)` : `少なめ(${small}個)`}
                      </span>
                    )}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: '#555' }}>{opt.label}</div>
                  {opt.method !== 'reject' && qty !== null && (
                    <div className="text-xs mt-0.5" style={{ color: info.color }}>
                      費用の目安：
                      {/* 費用ヒント表示 */}
                      {info.label}(費用{info.cost}) × {qty}個
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={handleConfirm}
          disabled={!selected}
          className="btn-primary w-full py-2.5 text-sm mt-4"
        >
          この提案で確定 →
        </button>
      </div>
    </div>
  );
}

// ===== 公開ステップ =====

function RevealStep({
  state,
  regionId,
  proposerIds,
  onToConclusion,
}: {
  state: GameState;
  regionId: string;
  proposerIds: number[];
  onToConclusion: () => void;
}) {
  const { players, regionalDecisions, playerCount } = state;
  const decision = regionalDecisions[regionId];
  const medium = getMediumQuantity(playerCount);
  const small = getSmallQuantity(playerCount);

  return (
    <div className="animate-fade-in">
      <div className="card-base p-4 mb-4" style={{ border: '2px solid var(--reduction)' }}>
        <div className="font-bold mb-3">📋 全員の提案を公開</div>
        <p className="text-xs mb-3" style={{ color: '#555' }}>
          みんなの提案が出揃いました。一つずつ確認して、短く話し合いましょう。
          見るべき3観点：<strong>安心できるか・分け方は納得できるか・お金は納得できるか</strong>
        </p>

        <div className="flex flex-col gap-2">
          {decision?.playerProposals.map(pp => {
            const player = players.find(p => p.id === pp.playerId);
            const info = PROCESSING_METHODS[pp.method];
            const qty = pp.quantity ? getQuantityValue(pp.quantity, playerCount) : null;

            return (
              <div
                key={pp.playerId}
                className="p-3 rounded animate-card-reveal"
                style={{ background: `${info.color}10`, border: `1.5px solid ${info.color}` }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: '#2D4A6A' }}>
                    {pp.playerId}
                  </div>
                  <span className="text-sm font-medium">{player?.name}</span>
                  <div className="ml-auto flex items-center gap-1.5">
                    <ProcessingBadge method={pp.method} size="sm" />
                    {pp.quantity && (
                      <span className="text-xs px-2 py-0.5 rounded font-medium" style={{ background: 'var(--paper-dark)', color: 'var(--ink)', border: '1px solid var(--line)' }}>
                        {pp.quantity === 'medium' ? `中(${medium}個)` : `少(${small}個)`}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button onClick={onToConclusion} className="btn-primary w-full py-2.5 text-sm mt-4">
          地域の結論を決める →
        </button>
      </div>
    </div>
  );
}

// ===== 結論ステップ =====

function ConclusionStep({
  state,
  regionId,
  residentId,
  onSetConclusion,
  onRegionDone,
  isLastRegion,
}: {
  state: GameState;
  regionId: string;
  residentId: number | null;
  onSetConclusion: Phase3ScreenProps['onSetConclusion'];
  onRegionDone: () => void;
  isLastRegion: boolean;
}) {
  const { players, playerCount, acceptanceConditions, regionalDecisions } = state;
  const residentPlayer = players.find(p => p.id === residentId);
  const condition = acceptanceConditions[regionId];
  const existing = regionalDecisions[regionId];
  const medium = getMediumQuantity(playerCount);
  const small = getSmallQuantity(playerCount);

  const [method, setMethod] = useState<ProcessingMethod>(existing?.conclusionMethod ?? 'reuse');
  const [quantity, setQuantity] = useState<QuantityLevel | null>(existing?.conclusionQuantity ?? 'small');
  const [satisfaction, setSatisfaction] = useState<Satisfaction>(existing?.satisfaction ?? 'ok');
  const [note, setNote] = useState(existing?.proposalNote ?? '');

  // 実行候補量を計算
  const calcExec = () => {
    if (method === 'reject' || quantity === null) return 0;
    const conclusionAmt = getQuantityValue(quantity, playerCount);
    let limit: number;
    if (method === 'reuse') limit = condition?.reuseLimit ?? 0;
    else if (method === 'direct') limit = condition?.directLimit ?? 0;
    else limit = condition?.reductionLimit ?? 0;
    return Math.min(conclusionAmt, limit);
  };
  const execQty = calcExec();

  const handleConfirm = () => {
    onSetConclusion(regionId, method, quantity, satisfaction, note);
    onRegionDone();
  };

  return (
    <div className="animate-fade-in">
      <div className="card-base p-4 mb-4">
        <div className="font-bold mb-3">地域の結論案を決める</div>

        {/* 処理方法の選択 */}
        <div className="mb-4">
          <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>処理方法</div>
          <div className="flex flex-wrap gap-2">
            {(['reuse', 'direct', 'reduction', 'reject'] as const).map(m => {
              const info = PROCESSING_METHODS[m];
              const isSelected = method === m;
              return (
                <button
                  key={m}
                  onClick={() => {
                    setMethod(m);
                    if (m === 'reject') setQuantity(null);
                    else if (quantity === null) setQuantity('small');
                  }}
                  className="px-3 py-2 rounded text-sm border-2 font-medium transition-all"
                  style={{
                    background: isSelected ? info.color : info.bgColor,
                    color: isSelected ? 'white' : info.color,
                    borderColor: isSelected ? info.color : 'transparent',
                  }}
                >
                  {info.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 量の選択 */}
        {method !== 'reject' && (
          <div className="mb-4">
            <div className="text-xs font-bold mb-2" style={{ color: 'var(--line)' }}>受け入れる量</div>
            <div className="flex gap-2">
              {(['small', 'medium'] as const).map(q => {
                const isSelected = quantity === q;
                const val = getQuantityValue(q, playerCount);
                return (
                  <button
                    key={q}
                    onClick={() => setQuantity(q)}
                    className="flex-1 py-2 rounded text-sm border-2 font-medium transition-all"
                    style={{
                      background: isSelected ? '#2D4A6A' : 'var(--paper-dark)',
                      color: isSelected ? 'white' : 'var(--ink)',
                      borderColor: isSelected ? '#2D4A6A' : 'var(--line)',
                    }}
                  >
                    {q === 'medium' ? `中くらい（${val}個）` : `少なめ（${val}個）`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 実行候補量の表示 */}
        <div className="p-3 rounded mb-4" style={{ background: 'var(--paper-dark)' }}>
          <div className="text-xs" style={{ color: 'var(--line)' }}>実行候補量（結論案と住民受入条件の小さい方）</div>
          <div className="text-2xl font-bold" style={{ color: method === 'reject' ? 'var(--line)' : '#2D4A6A' }}>
            {execQty}個
          </div>
          {method !== 'reject' && quantity && (() => {
            const conclusionAmt = getQuantityValue(quantity, playerCount);
            let limit: number;
            if (method === 'reuse') limit = condition?.reuseLimit ?? 0;
            else if (method === 'direct') limit = condition?.directLimit ?? 0;
            else limit = condition?.reductionLimit ?? 0;
            if (conclusionAmt > limit) {
              return (
                <div className="text-xs mt-1" style={{ color: 'var(--no)' }}>
                  ⚠ 結論案{conclusionAmt}個 ＞ 住民条件{limit}個 → {limit}個に調整
                </div>
              );
            }
            return null;
          })()}
        </div>

        {/* 住民役の納得度 */}
        <div className="mb-4">
          <div className="text-xs font-bold mb-1" style={{ color: 'var(--line)' }}>
            住民役（{residentPlayer?.name}）の納得度
          </div>
          <p className="text-xs mb-2" style={{ color: '#666' }}>
            住民として、この結論案についてどう感じますか？
          </p>
          <div className="flex gap-2 flex-wrap">
            {(['ok', 'maybe', 'no'] as const).map(s => {
              const config = {
                ok: { symbol: '○', label: '納得できる', color: 'var(--ok)', bg: 'var(--ok-bg)' },
                maybe: { symbol: '△', label: '悩ましいが受け入れうる', color: 'var(--maybe)', bg: 'var(--maybe-bg)' },
                no: { symbol: '×', label: '無理がある', color: 'var(--no)', bg: 'var(--no-bg)' },
              }[s];
              const isSelected = satisfaction === s;

              return (
                <button
                  key={s}
                  onClick={() => setSatisfaction(s)}
                  className="flex-1 py-3 rounded border-2 font-bold text-center transition-all"
                  style={{
                    background: isSelected ? config.bg : 'white',
                    color: config.color,
                    borderColor: isSelected ? config.color : 'var(--line)',
                    fontSize: '1.1rem',
                  }}
                >
                  <div className="text-2xl">{config.symbol}</div>
                  <div className="text-xs font-normal">{config.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* メモ */}
        <div className="mb-4">
          <div className="text-xs font-bold mb-1" style={{ color: 'var(--line)' }}>メモ（任意）</div>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="この地域の議論で出た意見や理由をメモ"
            className="w-full p-2 rounded text-sm border"
            rows={2}
            style={{ border: '1px solid var(--line)', background: 'white' }}
          />
        </div>

        {/* 結論サマリー */}
        <div className="p-3 rounded mb-4 text-sm" style={{ background: '#E8F5E9', border: '1px solid #4CAF50' }}>
          <strong>結論案：</strong>
          <ProcessingBadge method={method} size="sm" />
          {method !== 'reject' && quantity && (
            <span className="ml-1">
              {quantity === 'medium' ? `中くらい(${medium}個)` : `少なめ(${small}個)`}
            </span>
          )}
          <span className="ml-2">→ 実行候補量：<strong>{execQty}個</strong></span>
        </div>

        <button
          onClick={handleConfirm}
          className="btn-primary w-full py-2.5 text-sm"
        >
          {isLastRegion ? 'フェーズ4へ進む →' : '次の地域へ進む →'}
        </button>
      </div>
    </div>
  );
}
