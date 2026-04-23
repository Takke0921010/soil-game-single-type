'use client';

import React, { useState } from 'react';
import type { GameState, Player } from '@/lib/types';
import { GAME_CONSTANTS, REGIONS } from '@/lib/data';
import { GameCard, PhaseHeader, ActionGuide, PrimaryButton } from '@/components/ui/GameCard';

// ===== タイトル画面 =====

interface TitleScreenProps {
  onStart: () => void;
}

export function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-gradient-to-b from-indigo-950 to-slate-900">
      <div className="max-w-md w-full text-center space-y-8 animate-fade-in-up">
        {/* タイトルロゴ */}
        <div>
          <div className="text-6xl mb-4">🌏</div>
          <h1 className="text-3xl font-bold text-white leading-tight">
            2045への選択
          </h1>
          <p className="text-indigo-300 text-lg mt-2 font-medium">
            除去土壌と社会のトレードオフ
          </p>
        </div>

        {/* コンセプト説明 */}
        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 text-left space-y-3">
          <p className="text-white/90 text-sm leading-relaxed">
            福島に保管された除去土壌を、<strong className="text-indigo-300">2045年3月まで</strong>に安全・公正に処理するための計画を、みんなで話し合いながら考えるゲームです。
          </p>
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[
              { emoji: '🌿', label: '自然と安心' },
              { emoji: '⚖️', label: '公平な分担' },
              { emoji: '💰', label: 'コストと前進' },
            ].map(item => (
              <div key={item.label} className="bg-white/10 rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">{item.emoji}</div>
                <div className="text-white/70 text-xs">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ゲーム情報 */}
        <div className="flex justify-center gap-6 text-white/60 text-xs">
          <span>👥 3〜6人</span>
          <span>⏱ 60〜90分</span>
          <span>📱 1台でプレイ</span>
        </div>

        {/* スタートボタン */}
        <button
          onClick={onStart}
          className="w-full bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-600 text-white font-bold text-lg py-4 rounded-2xl transition-all duration-200 shadow-lg shadow-indigo-900/50 active:scale-95"
        >
          ゲームをはじめる →
        </button>

        <p className="text-white/30 text-xs">デジタル試作版 v0.3 | 教育・研究用</p>
      </div>
    </div>
  );
}

// ===== プレイ人数設定画面 =====

interface PlayerSetupScreenProps {
  state: GameState;
  onSetCount: (count: number) => void;
  onUpdateName: (playerId: number, name: string) => void;
  onNext: () => void;
}

export function PlayerSetupScreen({
  state,
  onSetCount,
  onUpdateName,
  onNext,
}: PlayerSetupScreenProps) {
  const counts = [3, 4, 5, 6];

  return (
    <div className="min-h-screen bg-[#f5f4f0] px-4 py-8 max-w-lg mx-auto">
      <PhaseHeader
        phase="ゲーム設定"
        title="プレイヤーを決める"
        description="参加人数と名前を設定してください。各プレイヤーが1地域を担当します。"
      />

      {/* 人数選択 */}
      <div className="mb-8">
        <p className="text-sm font-semibold text-stone-600 mb-3">参加人数</p>
        <div className="grid grid-cols-4 gap-2">
          {counts.map(count => (
            <button
              key={count}
              onClick={() => onSetCount(count)}
              className={[
                'py-4 rounded-xl font-bold text-xl transition-all duration-150 active:scale-95',
                state.playerCount === count
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-stone-600 border-2 border-stone-200 hover:border-indigo-300',
              ].join(' ')}
            >
              {count}人
            </button>
          ))}
        </div>
      </div>

      {/* 名前入力 */}
      <div className="mb-8">
        <p className="text-sm font-semibold text-stone-600 mb-3">プレイヤー名（任意）</p>
        <div className="space-y-2">
          {state.players.map(player => (
            <div key={player.id} className="flex items-center gap-3 bg-white rounded-xl p-3 border-2 border-stone-200">
              <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                {player.id}
              </div>
              <input
                type="text"
                value={player.name}
                onChange={e => onUpdateName(player.id, e.target.value)}
                placeholder={`プレイヤー${player.id}`}
                className="flex-1 bg-transparent outline-none text-stone-700 placeholder:text-stone-400 text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 地域プレビュー */}
      <div className="mb-8 bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="text-xs font-semibold text-amber-700 mb-2">担当地域（{state.playerCount}地域）</p>
        <div className="space-y-1">
          {REGIONS.slice(0, state.playerCount).map((region, i) => (
            <div key={region.id} className="flex items-center gap-2 text-sm">
              <span className="text-amber-600 font-medium">P{i + 1}:</span>
              <span className="text-stone-700">{region.name}</span>
              <span className="text-stone-400 text-xs">（{region.prefecture}）</span>
            </div>
          ))}
        </div>
      </div>

      <PrimaryButton onClick={onNext} size="lg" className="w-full">
        次へ（ルール説明）→
      </PrimaryButton>
    </div>
  );
}

// ===== ルール説明画面 =====

interface RulesScreenProps {
  onNext: () => void;
}

const RULE_STEPS = [
  {
    phase: 'フェーズ1',
    title: '価値観カードを選ぶ',
    emoji: '🎴',
    description: '各プレイヤーが3つのカテゴリから1枚ずつ選び、「その地域の住民の考え方」をつくります。',
    color: 'bg-green-50 border-green-200',
  },
  {
    phase: 'フェーズ2',
    title: '受け入れ上限を決める',
    emoji: '📊',
    description: '価値観をもとに、自地域で受け入れられる土壌の量を設定します。この上限はゲーム全体で守られます。',
    color: 'bg-blue-50 border-blue-200',
  },
  {
    phase: 'フェーズ3',
    title: '地域ごとに議論する（4ラウンド）',
    emoji: '🗣️',
    description: '1ラウンドで2地域を議論。各地域について提案カードを選び、同時公開→話し合い→結論を出します。',
    color: 'bg-indigo-50 border-indigo-200',
  },
  {
    phase: 'フェーズ4',
    title: '全国全体を見直す',
    emoji: '🗺️',
    description: '全地域の結論を見渡し、全国として本当にそれでよいか調整します。負担の偏りや総費用を確認。',
    color: 'bg-purple-50 border-purple-200',
  },
];

export function RulesScreen({ onNext }: RulesScreenProps) {
  const [page, setPage] = useState(0);
  const isLast = page === RULE_STEPS.length;

  const currentStep = RULE_STEPS[page];

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col px-4 py-8 max-w-lg mx-auto">
      <PhaseHeader phase="ルール説明" title="ゲームの流れ" />

      {/* ページ表示 */}
      <div className="flex gap-1 mb-6">
        {[...RULE_STEPS, null].map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all ${i === page ? 'bg-indigo-600' : i < page ? 'bg-indigo-300' : 'bg-stone-200'}`}
          />
        ))}
      </div>

      {!isLast && currentStep ? (
        <div className={`flex-1 border-2 rounded-2xl p-6 ${currentStep.color} animate-fade-in-up`}>
          <div className="text-5xl mb-4">{currentStep.emoji}</div>
          <div className="inline-block text-xs font-semibold text-stone-500 bg-white/70 px-2 py-1 rounded-full mb-3">
            {currentStep.phase}
          </div>
          <h2 className="text-2xl font-bold text-stone-800 mb-4">{currentStep.title}</h2>
          <p className="text-stone-600 leading-relaxed">{currentStep.description}</p>

          {/* 追加の補足 */}
          {page === 0 && (
            <div className="mt-4 bg-white/60 rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold text-stone-600">3つのカテゴリ</p>
              {[
                { e: '🌿', t: '自然と安心' },
                { e: '⚖️', t: 'みんなでどう分けるか' },
                { e: '💰', t: 'お金の考え方' },
              ].map(c => (
                <div key={c.t} className="flex items-center gap-2 text-sm text-stone-700">
                  <span>{c.e}</span><span>{c.t}</span>
                </div>
              ))}
            </div>
          )}

          {page === 2 && (
            <div className="mt-4 bg-white/60 rounded-xl p-4">
              <p className="text-xs font-semibold text-stone-600 mb-2">土壌の種類と処理方法</p>
              <div className="grid grid-cols-2 gap-2 text-xs text-stone-600">
                <div className="space-y-1">
                  <p className="font-semibold text-amber-600">🟡 低濃度土壌 24</p>
                  <p>・再生利用</p>
                  <p>・最終処分</p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-orange-600">🔴 高濃度土壌 12</p>
                  <p>・減容化</p>
                  <p>・直接最終処分</p>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 border-2 border-indigo-200 bg-indigo-50 rounded-2xl p-6 animate-fade-in-up">
          <div className="text-5xl mb-4">🎮</div>
          <h2 className="text-2xl font-bold text-stone-800 mb-4">準備完了！</h2>
          <p className="text-stone-600 leading-relaxed mb-6">
            ゲームを通じて「正解」を目指すより、なぜその選択をしたか、何を大切にしたかを話し合うことが大切です。
          </p>
          <div className="bg-white/70 rounded-xl p-4 space-y-2 text-sm text-stone-600">
            <p className="font-semibold text-stone-700">覚えておきたいこと</p>
            <p>・住民の価値観を先に決める</p>
            <p>・地域の納得可能性を考える</p>
            <p>・全体として本当によいか見直す</p>
          </div>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        {page > 0 && (
          <PrimaryButton onClick={() => setPage(p => p - 1)} variant="secondary" className="flex-1">
            ← 戻る
          </PrimaryButton>
        )}
        <PrimaryButton
          onClick={() => {
            if (isLast) onNext();
            else setPage(p => p + 1);
          }}
          className="flex-1"
        >
          {isLast ? 'ゲームスタート →' : '次へ →'}
        </PrimaryButton>
      </div>
    </div>
  );
}

// ===== 地域割り当て画面 =====

interface RegionAssignmentScreenProps {
  state: GameState;
  onNext: () => void;
}

export function RegionAssignmentScreen({ state, onNext }: RegionAssignmentScreenProps) {
  return (
    <div className="min-h-screen bg-[#f5f4f0] px-4 py-8 max-w-lg mx-auto">
      <PhaseHeader
        phase="ゲーム開始"
        title="地域担当を確認する"
        description="各プレイヤーの担当地域が決まりました。端末を確認して、担当を覚えてください。"
      />

      <ActionGuide text="全員で画面を見て、担当地域を確認してください" icon="🗺️" />

      <div className="space-y-3 mb-8">
        {state.players.map(player => {
          const regionId = state.playerRegionMap[player.id];
          const region = state.regions.find(r => r.id === regionId);
          if (!region) return null;
          return (
            <GameCard key={player.id} className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {player.id}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-stone-800">{player.name}</p>
                    <span className="text-xs text-stone-400">→</span>
                    <p className="font-bold text-indigo-700">{region.name}</p>
                  </div>
                  <p className="text-xs text-stone-500">{region.prefecture}</p>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">{region.description}</p>

                  {/* 地域特性 */}
                  <div className="flex gap-3 mt-2">
                    {[
                      { label: '認知度', value: region.awareness },
                      { label: '受容度', value: region.receptivity },
                      { label: '輸送費', value: region.transportCost },
                    ].map(stat => (
                      <div key={stat.label} className="text-center">
                        <div className="text-xs text-stone-400">{stat.label}</div>
                        <div className="flex gap-0.5 justify-center mt-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 rounded-sm ${i < stat.value ? 'bg-indigo-400' : 'bg-stone-200'}`}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </GameCard>
          );
        })}
      </div>

      <PrimaryButton onClick={onNext} size="lg" className="w-full">
        フェーズ1：価値観カードを選ぶ →
      </PrimaryButton>
    </div>
  );
}
