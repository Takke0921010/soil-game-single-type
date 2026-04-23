'use client';

import React, { useState } from 'react';
import type { GameState, GameSummary } from '@/lib/types';
import { REGIONS } from '@/lib/data';
import { calcGameSummary, formatCost } from '@/lib/gameLogic';
import { PrimaryButton, ProgressBar, InfoBox } from '@/components/ui/GameCard';

// ===== 結果画面 =====

interface ResultScreenProps {
  state: GameState;
  onGoToReflection: () => void;
  onRestart: () => void;
}

export function ResultScreen({ state, onGoToReflection, onRestart }: ResultScreenProps) {
  const summary = calcGameSummary(state);

  const processedTotal = summary.totalLowProcessed + summary.totalHighProcessed;
  const initialTotal = state.soil.lowInitial + state.soil.highInitial;
  const processedPct = Math.round((processedTotal / initialTotal) * 100);

  // エンディング判定
  const ending = getEnding(summary, state);

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-8">
      {/* ヒーローバナー */}
      <div className={`px-4 py-8 ${ending.bgClass}`}>
        <div className="max-w-lg mx-auto text-center">
          <div className="text-6xl mb-3">{ending.emoji}</div>
          <h1 className="text-2xl font-black text-white mb-2">{ending.title}</h1>
          <p className="text-white/80 text-sm leading-relaxed">{ending.description}</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full space-y-5">
        {/* 主要指標 */}
        <div className="bg-white border border-stone-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-stone-500 mb-4">ゲーム結果サマリー</p>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-stone-50 rounded-xl p-3 text-center">
              <p className="text-3xl font-black text-stone-700">{processedPct}%</p>
              <p className="text-xs text-stone-500">処理達成率</p>
            </div>
            <div className="bg-indigo-50 rounded-xl p-3 text-center">
              <p className="text-3xl font-black text-indigo-700">{summary.totalCost}</p>
              <p className="text-xs text-stone-500">総費用（億円）</p>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <ProgressBar
              value={summary.totalLowProcessed}
              max={state.soil.lowInitial}
              color="amber"
              label={`低濃度 処理量 (残り${summary.lowRemaining})`}
            />
            <ProgressBar
              value={summary.totalHighProcessed}
              max={state.soil.highInitial}
              color="red"
              label={`高濃度 処理量 (残り${summary.highRemaining})`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="text-center">
              <p className="text-stone-400 text-xs">地域間偏り</p>
              <p className={`text-xl font-bold ${summary.disparity > 4 ? 'text-red-600' : summary.disparity > 2 ? 'text-amber-600' : 'text-green-600'}`}>
                {summary.disparity}
              </p>
            </div>
            <div className="text-center">
              <p className="text-stone-400 text-xs">上限超過地域</p>
              <p className={`text-xl font-bold ${summary.dissatisfiedRegions.length > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {summary.dissatisfiedRegions.length}地域
              </p>
            </div>
          </div>
        </div>

        {/* 地域別結果 */}
        <div>
          <p className="text-sm font-semibold text-stone-600 mb-3">地域別 受け入れ量</p>
          <div className="space-y-2">
            {summary.regionResults.map(result => {
              const region = REGIONS.find(r => r.id === result.regionId);
              const total = result.totalLow + result.totalHigh;
              const maxPossible = region?.roundLimit ? region.roundLimit * 2 : 10;
              const isDissatisfied = summary.dissatisfiedRegions.includes(result.regionId);
              return (
                <div key={result.regionId} className={`bg-white border-2 rounded-xl p-4 ${isDissatisfied ? 'border-red-200' : 'border-stone-200'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold text-stone-800 text-sm">{region?.name}</p>
                      <p className="text-xs text-stone-400">{region?.prefecture}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-700">{total} 単位</p>
                      <p className="text-xs text-stone-400">{result.totalCost}億円</p>
                    </div>
                  </div>
                  <ProgressBar
                    value={total}
                    max={maxPossible}
                    color={isDissatisfied ? 'red' : total > 0 ? 'indigo' : 'indigo'}
                  />
                  {isDissatisfied && (
                    <p className="text-xs text-red-500 mt-1">⚠️ 住民上限を超過しています</p>
                  )}
                  <div className="flex gap-3 mt-1.5 text-xs text-stone-500">
                    {result.totalLow > 0 && <span>🟡低濃度 {result.totalLow}</span>}
                    {result.totalHigh > 0 && <span>🔴高濃度 {result.totalHigh}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ラウンド別経緯 */}
        <div>
          <p className="text-sm font-semibold text-stone-600 mb-3">ラウンド別の処理経緯</p>
          <div className="space-y-2">
            {state.rounds.map(round => {
              const lowInRound = round.discussions.reduce((s, d) => s + (d.execution ? d.execution.lowReuse + d.execution.lowFinal : 0), 0);
              const highInRound = round.discussions.reduce((s, d) => s + (d.execution ? d.execution.highReduction + d.execution.highDirectFinal : 0), 0);
              const costInRound = round.discussions.reduce((s, d) => s + (d.execution?.totalCost ?? 0), 0);
              return (
                <div key={round.roundNumber} className="bg-white border border-stone-200 rounded-xl p-3 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-stone-700">ラウンド{round.roundNumber}</span>
                    <span className="text-xs text-stone-400 ml-2">{round.targetRegionIds.map(id => REGIONS.find(r => r.id === id)?.name).join(' / ')}</span>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <span className="text-amber-600">🟡{lowInRound}</span>
                    <span className="text-orange-600">🔴{highInRound}</span>
                    <span className="text-indigo-600">{costInRound}億円</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ボタン */}
        <div className="space-y-3">
          <PrimaryButton onClick={onGoToReflection} size="lg" className="w-full">
            振り返り・対話へ →
          </PrimaryButton>
          <PrimaryButton onClick={onRestart} variant="secondary" size="lg" className="w-full">
            もう一度プレイ
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

function getEnding(summary: GameSummary, state: GameState): {
  emoji: string;
  title: string;
  description: string;
  bgClass: string;
} {
  const processedTotal = summary.totalLowProcessed + summary.totalHighProcessed;
  const initialTotal = state.soil.lowInitial + state.soil.highInitial;
  const processedPct = processedTotal / initialTotal;
  const overLimitCount = summary.dissatisfiedRegions.length;
  const highDisparity = summary.disparity > 4;

  if (processedPct >= 0.85 && overLimitCount === 0 && !highDisparity) {
    return {
      emoji: '🎉',
      title: '協働達成',
      description: '期限内に処理が進み、地域の負担も比較的均等で、住民の納得感も保たれました。理想的な協働の形です。',
      bgClass: 'bg-gradient-to-b from-green-600 to-emerald-700',
    };
  }

  if (processedPct >= 0.7 && overLimitCount >= 2) {
    return {
      emoji: '⚡',
      title: '拙速達成',
      description: '処理は進みましたが、一部地域では住民の上限を超えてしまいました。スピードと納得感のトレードオフが見えました。',
      bgClass: 'bg-gradient-to-b from-amber-600 to-orange-700',
    };
  }

  if (processedPct < 0.5 && overLimitCount === 0) {
    return {
      emoji: '🤔',
      title: '対話重視型',
      description: '住民の納得感は守られましたが、処理量は目標を大きく下回りました。慎重さと前進のバランスをどう取るか、難しい問いです。',
      bgClass: 'bg-gradient-to-b from-blue-600 to-indigo-700',
    };
  }

  if (highDisparity) {
    return {
      emoji: '⚖️',
      title: '負担不均衡',
      description: '特定の地域に負担が集中してしまいました。全国で公平に分担することの難しさが浮かび上がりました。',
      bgClass: 'bg-gradient-to-b from-purple-600 to-violet-700',
    };
  }

  return {
    emoji: '🌏',
    title: 'ゲーム終了',
    description: '4ラウンドの議論が終わりました。どんな選択をしたか、なぜそうなったかを振り返りましょう。',
    bgClass: 'bg-gradient-to-b from-indigo-700 to-slate-800',
  };
}

// ===== 振り返り画面 =====

interface ReflectionScreenProps {
  state: GameState;
  onRestart: () => void;
}

const REFLECTION_QUESTIONS = [
  {
    category: '個人の選択について',
    questions: [
      'あなたが最も重視した価値観は何でしたか？なぜですか？',
      '価値観カードを選ぶとき、迷った場面はありましたか？',
      '受け入れ上限を設定するとき、どんな気持ちでしたか？',
    ],
  },
  {
    category: '議論について',
    questions: [
      'どの場面で意見の違いが最も出ましたか？',
      '他のプレイヤーの提案で、「なるほど」と思ったものはありましたか？',
      '住民の立場に立って考えるのは難しかったですか？',
    ],
  },
  {
    category: '全体について',
    questions: [
      '全体最適化フェーズで、見直したいと思ったことはありましたか？',
      '全国で負担を分け合うことの難しさをどう感じましたか？',
      'ゲームの前後で、除去土壌問題への見方が変わりましたか？',
    ],
  },
  {
    category: '現実との対話',
    questions: [
      '現実の政策決定でも同じような難しさがあると思いますか？',
      'あなた自身は、どんな条件があれば受け入れを考えられますか？',
      '大切にしたい条件を言葉にするとしたら、何ですか？',
    ],
  },
];

export function ReflectionScreen({ state, onRestart }: ReflectionScreenProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(REFLECTION_QUESTIONS[0].category);

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-8">
      <div className="bg-gradient-to-b from-slate-800 to-slate-700 px-4 py-8">
        <div className="max-w-lg mx-auto">
          <div className="text-4xl mb-3">💬</div>
          <h1 className="text-2xl font-bold text-white mb-2">振り返り・対話</h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            ゲームを通じて感じたこと、考えたことを、グループで話し合ってみましょう。正解はありません。
          </p>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full space-y-4">
        {/* 振り返り問い */}
        {REFLECTION_QUESTIONS.map(section => (
          <div key={section.category} className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            <button
              onClick={() => setExpandedCategory(
                expandedCategory === section.category ? null : section.category
              )}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-stone-50 transition-colors"
            >
              <p className="font-semibold text-stone-700 text-sm">{section.category}</p>
              <span className="text-stone-400 text-lg">{expandedCategory === section.category ? '▲' : '▼'}</span>
            </button>
            {expandedCategory === section.category && (
              <div className="px-5 pb-5 space-y-3 border-t border-stone-100 pt-3 animate-fade-in">
                {section.questions.map((q, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-indigo-400 font-bold text-sm flex-shrink-0 mt-0.5">Q{i + 1}</span>
                    <p className="text-stone-700 text-sm leading-relaxed">{q}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* ゲームデータ参照 */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5">
          <p className="text-sm font-semibold text-indigo-700 mb-3">📊 今回のゲームデータ</p>
          <div className="space-y-2 text-xs text-indigo-600">
            <div className="flex justify-between">
              <span>低濃度土壌 処理量</span>
              <span className="font-bold">{state.soil.lowInitial - state.soil.lowRemaining}/{state.soil.lowInitial}</span>
            </div>
            <div className="flex justify-between">
              <span>高濃度土壌 処理量</span>
              <span className="font-bold">{state.soil.highInitial - state.soil.highRemaining}/{state.soil.highInitial}</span>
            </div>
            <div className="flex justify-between">
              <span>合計費用</span>
              <span className="font-bold">{calcGameSummary(state).totalCost}億円</span>
            </div>
          </div>
        </div>

        {/* 価値観の記録 */}
        <div className="bg-white border border-stone-200 rounded-2xl p-5">
          <p className="text-sm font-semibold text-stone-600 mb-3">各地域の住民プロファイル</p>
          <div className="space-y-3">
            {state.players.map(player => {
              const regionId = state.playerRegionMap[player.id];
              const region = state.regions.find(r => r.id === regionId);
              const profile = state.residentProfiles[regionId];
              if (!region || !profile) return null;
              return (
                <div key={player.id} className="text-xs text-stone-600 border-b border-stone-100 pb-3 last:border-0 last:pb-0">
                  <p className="font-semibold text-stone-700 mb-1">{region.name}（{player.name}）</p>
                  {(['nature_safety', 'fairness', 'cost'] as const).map(cat => {
                    const card = profile.valueCards[cat];
                    return (
                      <div key={cat} className="text-stone-500">
                        {card ? `・${card.title}` : '・（未設定）'}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* ファシリテーターへのメモ */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs text-amber-800">
          <p className="font-semibold mb-2">🎓 ファシリテーターへ</p>
          <ul className="space-y-1">
            <li>・誘導せず、異論を歓迎してください</li>
            <li>・ゲームの結果より「なぜそうなったか」に注目を</li>
            <li>・不安や反対も正当な反応として扱ってください</li>
            <li>・振り返りは感想共有ではなく、条件付き受容の言語化の機会です</li>
          </ul>
        </div>

        <PrimaryButton onClick={onRestart} size="lg" className="w-full" variant="secondary">
          タイトルに戻る
        </PrimaryButton>

        <p className="text-xs text-stone-400 text-center pb-4">
          デジタル試作版 v0.3 | 2045への選択：除去土壌と社会のトレードオフ<br />
          このゲームは研究・教育目的で作成されています
        </p>
      </div>
    </div>
  );
}
