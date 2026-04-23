'use client';

import React, { useState } from 'react';
import type { GameState, ExecutionResult, GlobalOptimizationEntry } from '@/lib/types';
import { PROPOSAL_CARDS } from '@/lib/data';
import { calcExecution, getRegionById, getProfileByRegionId } from '@/lib/gameLogic';
import { GameCard, PhaseHeader, ActionGuide, PrimaryButton, SoilBadge, InfoBox, ProgressBar } from '@/components/ui/GameCard';

interface Phase4GlobalOptimizationProps {
  state: GameState;
  onFinalize: () => void;
}

export function Phase4GlobalOptimization({ state, onFinalize }: Phase4GlobalOptimizationProps) {
  // 各地域の全ラウンド実行結果を集計
  const regionSummaries = state.regions.map(region => {
    let totalLow = 0;
    let totalHigh = 0;
    let totalCost = 0;

    state.rounds.forEach(round => {
      round.discussions.forEach(disc => {
        if (disc.regionId === region.id && disc.execution) {
          totalLow += disc.execution.lowReuse + disc.execution.lowFinal;
          totalHigh += disc.execution.highReduction + disc.execution.highDirectFinal;
          totalCost += disc.execution.totalCost;
        }
      });
    });

    const profile = getProfileByRegionId(state, region.id);
    const lowLimit = profile ? profile.acceptanceLimits.lowReuse + profile.acceptanceLimits.lowFinal : 0;
    const highLimit = profile ? (profile.acceptanceLimits.highReduction + (profile.acceptanceLimits.highDirectFinal ?? 0)) : 0;

    return { region, totalLow, totalHigh, totalCost, lowLimit, highLimit };
  });

  const totalLowProcessed = regionSummaries.reduce((s, r) => s + r.totalLow, 0);
  const totalHighProcessed = regionSummaries.reduce((s, r) => s + r.totalHigh, 0);
  const totalCostAll = regionSummaries.reduce((s, r) => s + r.totalCost, 0);

  const loads = regionSummaries.map(r => r.totalLow + r.totalHigh);
  const maxLoad = Math.max(...loads, 0);
  const minLoad = Math.min(...loads, 0);
  const disparity = maxLoad - minLoad;

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [globalNote, setGlobalNote] = useState('');

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-8">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-purple-700 to-indigo-700 px-4 py-5">
        <div className="max-w-lg mx-auto">
          <p className="text-purple-200 text-xs font-semibold mb-1">フェーズ4</p>
          <h1 className="text-2xl font-bold text-white">全体を見渡して見直す</h1>
          <p className="text-purple-200 text-sm mt-1">地域ごとの結論を全国の視点から見て、本当にこれでよいか考えましょう</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full space-y-5">
        {/* 全体サマリー */}
        <div className="bg-white border border-stone-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-stone-500 mb-4">全体の処理状況（4ラウンド合計）</p>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-amber-50 rounded-xl p-3 text-center">
              <p className="text-3xl font-black text-amber-600">{state.soil.lowRemaining}</p>
              <p className="text-xs text-stone-500 mt-1">🟡 低濃度 残り</p>
              <p className="text-xs text-amber-600">処理済: {totalLowProcessed}</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-3 text-center">
              <p className="text-3xl font-black text-orange-600">{state.soil.highRemaining}</p>
              <p className="text-xs text-stone-500 mt-1">🔴 高濃度 残り</p>
              <p className="text-xs text-orange-600">処理済: {totalHighProcessed}</p>
            </div>
          </div>

          <div className="space-y-2">
            <ProgressBar
              value={totalLowProcessed}
              max={state.soil.lowInitial}
              color="amber"
              label="低濃度土壌 処理率"
            />
            <ProgressBar
              value={totalHighProcessed}
              max={state.soil.highInitial}
              color="red"
              label="高濃度土壌 処理率"
            />
          </div>

          <div className="mt-4 flex justify-between items-center pt-3 border-t border-stone-100">
            <span className="text-sm text-stone-600">総費用</span>
            <span className="text-xl font-bold text-indigo-700">{totalCostAll}億円</span>
          </div>
        </div>

        {/* 負担偏り指標 */}
        <InfoBox
          title="地域間の負担バランス"
          variant={disparity > 4 ? 'warning' : disparity > 2 ? 'info' : 'success'}
        >
          <div className="flex items-center justify-between mt-1">
            <span>最大負担：<strong>{maxLoad}</strong></span>
            <span>最小負担：<strong>{minLoad}</strong></span>
            <span className={disparity > 4 ? 'text-red-600 font-bold' : 'font-bold'}>偏り：{disparity}</span>
          </div>
          {disparity > 4 && (
            <p className="text-xs mt-2 text-amber-700">⚠️ 地域間の偏りが大きいです。見直しを検討してください。</p>
          )}
        </InfoBox>

        {/* 地域ごとの実行結果 */}
        <div>
          <p className="text-sm font-semibold text-stone-600 mb-3">地域別の受け入れ結果</p>
          <div className="space-y-3">
            {regionSummaries.map(({ region, totalLow, totalHigh, totalCost, lowLimit, highLimit }) => {
              const totalReceived = totalLow + totalHigh;
              const overLimit = totalLow > lowLimit || totalHigh > highLimit;

              return (
                <div key={region.id} className={`bg-white border-2 rounded-xl p-4 ${overLimit ? 'border-red-200' : 'border-stone-200'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-stone-800">{region.name}</p>
                      <p className="text-xs text-stone-400">{region.prefecture}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-indigo-700">{totalReceived} 単位</p>
                      <p className="text-xs text-stone-400">費用: {totalCost}億円</p>
                    </div>
                  </div>

                  {/* 内訳 */}
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div className="bg-amber-50 rounded-lg p-2">
                      <p className="text-amber-600 font-semibold">🟡 低濃度</p>
                      <p className="text-stone-600 mt-0.5">処理: {totalLow} / 上限: {lowLimit}</p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-2">
                      <p className="text-orange-600 font-semibold">🔴 高濃度</p>
                      <p className="text-stone-600 mt-0.5">処理: {totalHigh} / 上限: {highLimit}</p>
                    </div>
                  </div>

                  {overLimit && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-2 text-xs text-red-600 font-semibold">
                      ⚠️ 住民が設定した上限を超えています
                    </div>
                  )}

                  {/* ラウンドごとの内訳（折りたたみ） */}
                  <details className="mt-2">
                    <summary className="text-xs text-stone-400 cursor-pointer hover:text-stone-600">ラウンド別詳細を見る ▾</summary>
                    <div className="mt-2 space-y-1">
                      {state.rounds.map(round => {
                        const disc = round.discussions.find(d => d.regionId === region.id);
                        if (!disc || !disc.execution) return null;
                        const ex = disc.execution;
                        const low = ex.lowReuse + ex.lowFinal;
                        const high = ex.highReduction + ex.highDirectFinal;
                        if (low + high === 0) return null;
                        return (
                          <div key={round.roundNumber} className="flex justify-between text-xs text-stone-500 bg-stone-50 rounded px-2 py-1">
                            <span>R{round.roundNumber}</span>
                            <span>🟡{low} 🔴{high}</span>
                            <span>{ex.totalCost}億円</span>
                          </div>
                        );
                      })}
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        </div>

        {/* 議論の問い */}
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-5">
          <p className="text-sm font-semibold text-purple-700 mb-3">🗣️ 全員で話し合ってください</p>
          <ul className="space-y-2 text-xs text-purple-600">
            <li>・福島からの土壌は十分に搬出できましたか？</li>
            <li>・地域間の負担は公平だと感じますか？</li>
            <li>・総費用は合理的な範囲ですか？</li>
            <li>・住民の上限を超えた地域はありますか？なぜそうなりましたか？</li>
            <li>・全体として見直したいことはありますか？</li>
          </ul>
        </div>

        {/* 全体メモ */}
        <div>
          <label className="text-xs font-semibold text-stone-500 block mb-2">全体議論のメモ（任意）</label>
          <textarea
            value={globalNote}
            onChange={e => setGlobalNote(e.target.value)}
            placeholder="全体を見直して気づいたこと、議論で出た意見などを記録できます..."
            className="w-full bg-white border-2 border-stone-200 rounded-xl p-3 text-sm text-stone-700 placeholder:text-stone-300 outline-none focus:border-purple-400 resize-none"
            rows={4}
          />
        </div>

        {/* 完了ボタン */}
        <PrimaryButton onClick={onFinalize} size="lg" className="w-full">
          結果を見る →
        </PrimaryButton>
      </div>
    </div>
  );
}
