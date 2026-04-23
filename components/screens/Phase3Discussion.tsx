'use client';

import React, { useState } from 'react';
import type { GameState, ProposalCard, EventCard } from '@/lib/types';
import { PROPOSAL_CARDS, VALUE_CATEGORY_INFO, EVENT_CARDS } from '@/lib/data';
import { getCurrentRound, getCurrentDiscussion, getRegionById, getProfileByRegionId } from '@/lib/gameLogic';
import { GameCard, PhaseHeader, ActionGuide, PrimaryButton, SoilBadge, InfoBox } from '@/components/ui/GameCard';

// ===== ラウンド開始画面 =====

interface RoundStartScreenProps {
  state: GameState;
  onStart: () => void;
}

export function RoundStartScreen({ state, onStart }: RoundStartScreenProps) {
  const round = getCurrentRound(state);
  if (!round) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 to-indigo-800 flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-md w-full text-center space-y-6 animate-fade-in-up">
        <div>
          <div className="inline-block bg-white/20 text-white px-4 py-2 rounded-full text-sm font-semibold mb-4">
            フェーズ3 · 地域議論
          </div>
          <div className="text-6xl font-black text-white mb-2">
            ラウンド {round.roundNumber}
          </div>
          <p className="text-indigo-200">全{4}ラウンド中</p>
        </div>

        {/* 土壌残量 */}
        <div className="bg-white/15 backdrop-blur rounded-2xl p-5">
          <p className="text-white/70 text-xs mb-3 font-semibold">福島の残り土壌</p>
          <div className="flex justify-center gap-6">
            <div className="text-center">
              <div className="text-3xl font-black text-amber-300">{state.soil.lowRemaining}</div>
              <div className="text-white/60 text-xs">🟡 低濃度</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-orange-300">{state.soil.highRemaining}</div>
              <div className="text-white/60 text-xs">🔴 高濃度</div>
            </div>
          </div>
        </div>

        {/* このラウンドで議論する地域 */}
        <div className="bg-white/10 rounded-2xl p-5">
          <p className="text-white/70 text-xs font-semibold mb-3">このラウンドで議論する地域</p>
          <div className="space-y-2">
            {round.targetRegionIds.map(regionId => {
              const region = getRegionById(state, regionId);
              return (
                <div key={regionId} className="bg-white/15 rounded-xl px-4 py-3 flex items-center gap-3">
                  <div className="w-2 h-2 bg-amber-400 rounded-full" />
                  <div className="text-left">
                    <p className="text-white font-semibold text-sm">{region?.name}</p>
                    <p className="text-white/50 text-xs">{region?.prefecture}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={onStart}
          className="w-full bg-white text-indigo-700 font-bold text-lg py-4 rounded-2xl hover:bg-indigo-50 active:scale-95 transition-all shadow-lg"
        >
          議論をはじめる →
        </button>
      </div>
    </div>
  );
}

// ===== 提案カード選択画面 =====

interface ProposalSelectionScreenProps {
  state: GameState;
  onSelectProposal: (playerId: number, proposalCardId: string) => void;
  onReveal: () => void;
}

export function ProposalSelectionScreen({
  state,
  onSelectProposal,
  onReveal,
}: ProposalSelectionScreenProps) {
  const round = getCurrentRound(state);
  const disc = getCurrentDiscussion(state);
  if (!round || !disc) return null;

  const region = getRegionById(state, disc.regionId);
  const profile = getProfileByRegionId(state, disc.regionId);

  // この地域を担当するプレイヤー
  const regionPlayerId = Object.entries(state.playerRegionMap)
    .find(([, rid]) => rid === disc.regionId)?.[0];
  const regionPlayerName = regionPlayerId
    ? state.players.find(p => p.id === parseInt(regionPlayerId))?.name
    : null;

  // 全プレイヤーが選択済みか
  const allSelected = state.players.every(p =>
    disc.proposalSelections.some(s => s.playerId === p.id)
  );

  // 現在表示中のプレイヤーID（提案カードを順に選ばせる）
  const nextPlayerToSelect = state.players.find(p =>
    !disc.proposalSelections.some(s => s.playerId === p.id)
  );

  // 各プレイヤーの選択状況
  const getPlayerSelection = (playerId: number) =>
    disc.proposalSelections.find(s => s.playerId === playerId);

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-6">
      {/* ヘッダー */}
      <div className="bg-white border-b border-stone-200 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <p className="text-xs text-stone-500">
              ラウンド{round.roundNumber} · {state.ui.currentDiscussionIndex + 1}/{round.discussions.length}地域目
            </p>
            <p className="font-bold text-stone-800">
              {region?.name}
              <span className="font-normal text-stone-500 text-sm ml-1">について提案する</span>
            </p>
          </div>
          <SoilBadge low={state.soil.lowRemaining} high={state.soil.highRemaining} />
        </div>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full">
        {/* 地域情報 */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 mb-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-stone-800">{region?.name}</p>
              <p className="text-xs text-stone-500">{region?.prefecture} · 担当: {regionPlayerName ?? '未割当'}</p>
            </div>
            <div className="text-right text-xs text-stone-500">
              <div>受容度 {'⭐'.repeat(region?.receptivity ?? 0)}</div>
              <div>1R上限 {region?.roundLimit}</div>
            </div>
          </div>

          {/* 住民の価値観 */}
          {profile && (
            <div className="mt-3 pt-3 border-t border-stone-100">
              <p className="text-xs font-semibold text-stone-400 mb-1.5">この地域の住民の考え方</p>
              <div className="space-y-1">
                {(['nature_safety', 'fairness', 'cost'] as const).map(cat => {
                  const card = profile.valueCards[cat];
                  const info = VALUE_CATEGORY_INFO[cat];
                  return (
                    <div key={cat} className="flex items-center gap-1.5 text-xs">
                      <span>{info.emoji}</span>
                      <span className="text-indigo-600 font-medium">{card?.title ?? '未設定'}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 text-xs text-stone-500">
                受入上限: 🟡{profile.acceptanceLimits.lowReuse + profile.acceptanceLimits.lowFinal}
                　🔴{(profile.acceptanceLimits.highReduction) + (profile.acceptanceLimits.highDirectFinal ?? 0)}
                {profile.acceptanceLimits.highDirectFinal === null && (
                  <span className="text-red-500 ml-1">（直接最終処分は不可）</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 提案選択状況 */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 mb-5">
          <p className="text-xs font-semibold text-stone-500 mb-2">提案選択状況</p>
          <div className="space-y-1.5">
            {state.players.map(player => {
              const sel = getPlayerSelection(player.id);
              return (
                <div key={player.id} className="flex items-center gap-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${sel ? 'bg-green-500' : player.id === nextPlayerToSelect?.id ? 'bg-indigo-400 animate-pulse' : 'bg-stone-200'}`} />
                  <span className="text-stone-600 flex-1">{player.name}</span>
                  {sel ? (
                    <span className="text-green-600 font-medium text-xs">選択済み 🔒</span>
                  ) : player.id === nextPlayerToSelect?.id ? (
                    <span className="text-indigo-600 text-xs font-semibold">← 今ここ</span>
                  ) : (
                    <span className="text-stone-400 text-xs">待機中</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 次に選択するプレイヤーの案内 */}
        {nextPlayerToSelect && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 mb-5 flex items-center gap-3">
            <span className="text-2xl">📱</span>
            <p className="text-sm font-semibold text-indigo-700">
              {nextPlayerToSelect.name}さんが提案カードを選んでください（他は見ないこと）
            </p>
          </div>
        )}

        {/* 提案カード一覧 */}
        {nextPlayerToSelect && (
          <div className="space-y-2 mb-5">
            <p className="text-xs font-semibold text-stone-500">提案カードを選んでください</p>
            {PROPOSAL_CARDS.map(card => {
              const alreadySelected = getPlayerSelection(nextPlayerToSelect.id)?.proposalCardId === card.id;
              return (
                <GameCard
                  key={card.id}
                  selected={alreadySelected}
                  onClick={() => onSelectProposal(nextPlayerToSelect.id, card.id)}
                  className="p-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="text-lg flex-shrink-0">
                      {card.method === 'skip' ? '⏸️' : card.soilType === 'low' ? '🟡' : '🔴'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-stone-800 text-sm">{card.name}</p>
                      <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{card.description}</p>
                      {card.method !== 'skip' && (
                        <div className="flex gap-3 mt-1.5 text-xs text-stone-500">
                          {card.lowReuse > 0 && <span>再生利用 +{card.lowReuse}</span>}
                          {card.lowFinal > 0 && <span>最終処分 +{card.lowFinal}</span>}
                          {card.highReduction > 0 && <span>減容化 +{card.highReduction}</span>}
                          {card.highDirectFinal > 0 && <span>直接処分 +{card.highDirectFinal}</span>}
                        </div>
                      )}
                    </div>
                    {alreadySelected && <span className="text-green-500 flex-shrink-0">✓</span>}
                  </div>
                </GameCard>
              );
            })}
          </div>
        )}

        {/* 全員選択完了 → 公開へ */}
        {allSelected && !disc.revealed && (
          <div className="animate-fade-in-up">
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4 text-center">
              <p className="text-green-700 font-semibold">全員が提案を選びました！</p>
              <p className="text-xs text-green-600 mt-1">次は全員で一斉公開します</p>
            </div>
            <PrimaryButton onClick={onReveal} size="lg" className="w-full">
              🎴 提案を一斉公開する！
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== 提案同時公開画面 =====

interface ProposalRevealScreenProps {
  state: GameState;
  onProceedToConclusion: () => void;
}

export function ProposalRevealScreen({ state, onProceedToConclusion }: ProposalRevealScreenProps) {
  const round = getCurrentRound(state);
  const disc = getCurrentDiscussion(state);
  if (!round || !disc) return null;

  const region = getRegionById(state, disc.regionId);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const allRevealed = state.players.every(p => revealed[p.id]);

  const handleReveal = (playerId: number) => {
    setRevealed(prev => ({ ...prev, [playerId]: true }));
  };

  const handleRevealAll = () => {
    const all: Record<number, boolean> = {};
    state.players.forEach(p => { all[p.id] = true; });
    setRevealed(all);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-6">
      <div className="bg-white border-b border-stone-200 px-4 py-3">
        <div className="max-w-lg mx-auto">
          <p className="text-xs text-stone-500">ラウンド{round.roundNumber} · 提案公開</p>
          <p className="font-bold text-stone-800">{region?.name}への提案を公開する</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full">
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5 flex items-center gap-3">
          <span className="text-2xl">👀</span>
          <p className="text-sm font-medium text-amber-700">
            各カードをタップして一枚ずつ公開しましょう。公開後にみんなで話し合ってください。
          </p>
        </div>

        {/* 一斉公開ボタン */}
        {!allRevealed && (
          <button
            onClick={handleRevealAll}
            className="w-full mb-4 border-2 border-indigo-300 text-indigo-600 font-semibold py-2.5 rounded-xl text-sm hover:bg-indigo-50 active:scale-95 transition-all"
          >
            全部いっきに公開 →
          </button>
        )}

        {/* カード一覧（公開演出） */}
        <div className="space-y-3 mb-6">
          {state.players.map(player => {
            const sel = disc.proposalSelections.find(s => s.playerId === player.id);
            const card = PROPOSAL_CARDS.find(c => c.id === sel?.proposalCardId);
            const isRevealed = !!revealed[player.id];

            return (
              <div key={player.id}>
                {!isRevealed ? (
                  <button
                    onClick={() => handleReveal(player.id)}
                    className="w-full bg-indigo-600 text-white rounded-xl py-4 font-semibold text-center hover:bg-indigo-700 active:scale-95 transition-all shadow-sm"
                  >
                    🃏 {player.name}の提案を公開する
                  </button>
                ) : (
                  <div className="animate-card-reveal">
                    <GameCard className="p-4 border-indigo-200 bg-indigo-50">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {player.id}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-indigo-500 font-semibold">{player.name}</p>
                          {card ? (
                            <>
                              <p className="font-bold text-stone-800 mt-0.5">
                                {card.method === 'skip' ? '⏸️' : card.soilType === 'low' ? '🟡' : '🔴'} {card.name}
                              </p>
                              <p className="text-xs text-stone-500 mt-1 leading-relaxed">{card.description}</p>
                              {card.method !== 'skip' && (
                                <div className="flex flex-wrap gap-2 mt-1.5 text-xs">
                                  {card.lowReuse > 0 && <span className="bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">再生利用 +{card.lowReuse}</span>}
                                  {card.lowFinal > 0 && <span className="bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">最終処分 +{card.lowFinal}</span>}
                                  {card.highReduction > 0 && <span className="bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">減容化 +{card.highReduction}</span>}
                                  {card.highDirectFinal > 0 && <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded">直接処分 +{card.highDirectFinal}</span>}
                                </div>
                              )}
                            </>
                          ) : (
                            <p className="text-stone-400 text-sm">選択なし</p>
                          )}
                        </div>
                      </div>
                    </GameCard>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 話し合い促進 */}
        {allRevealed && (
          <div className="animate-fade-in-up space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-green-700 mb-2">💬 みんなで話し合いましょう</p>
              <ul className="text-xs text-green-600 space-y-1">
                <li>・それぞれがなぜその提案を選んだか</li>
                <li>・住民の価値観と合っているか</li>
                <li>・この地域で本当に通りそうか</li>
              </ul>
            </div>
            <PrimaryButton onClick={onProceedToConclusion} size="lg" className="w-full">
              話し合いが終わったら→結論へ
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== 地域結論入力画面 =====

interface RegionConclusionScreenProps {
  state: GameState;
  onSetConclusion: (proposalCardId: string, note: string) => void;
  onApplyAndNext: () => void;
}

export function RegionConclusionScreen({
  state,
  onSetConclusion,
  onApplyAndNext,
}: RegionConclusionScreenProps) {
  const round = getCurrentRound(state);
  const disc = getCurrentDiscussion(state);
  if (!round || !disc) return null;

  const region = getRegionById(state, disc.regionId);
  const profile = getProfileByRegionId(state, disc.regionId);
  const [selectedId, setSelectedId] = useState<string>(disc.conclusionProposalId ?? '');
  const [note, setNote] = useState(disc.discussionNote);

  const selectedCard = PROPOSAL_CARDS.find(c => c.id === selectedId);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    onSetConclusion(id, note);
  };

  const handleNoteChange = (val: string) => {
    setNote(val);
    if (selectedId) onSetConclusion(selectedId, val);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-6">
      <div className="bg-white border-b border-stone-200 px-4 py-3">
        <div className="max-w-lg mx-auto">
          <p className="text-xs text-stone-500">ラウンド{round.roundNumber} · 地域結論</p>
          <p className="font-bold text-stone-800">{region?.name}の結論を決める</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full">
        <ActionGuide text="話し合いをもとに、この地域の結論となる案を1つ選んでください" icon="✅" />

        {/* 各プレイヤーの提案を再表示（小さく） */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 mb-5">
          <p className="text-xs font-semibold text-stone-500 mb-2">各プレイヤーの提案（参考）</p>
          <div className="space-y-1.5">
            {state.players.map(player => {
              const sel = disc.proposalSelections.find(s => s.playerId === player.id);
              const card = PROPOSAL_CARDS.find(c => c.id === sel?.proposalCardId);
              return (
                <div key={player.id} className="flex items-center gap-2 text-xs">
                  <span className="text-stone-400 w-20 flex-shrink-0">{player.name}</span>
                  <span className="font-medium text-stone-700">{card?.name ?? '—'}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 結論カード選択 */}
        <div className="space-y-2 mb-5">
          <p className="text-xs font-semibold text-stone-500">結論として採用する案</p>
          {PROPOSAL_CARDS.map(card => (
            <GameCard
              key={card.id}
              selected={selectedId === card.id}
              onClick={() => handleSelect(card.id)}
              className="p-3"
            >
              <div className="flex items-center gap-3">
                <div className="text-lg flex-shrink-0">
                  {card.method === 'skip' ? '⏸️' : card.soilType === 'low' ? '🟡' : '🔴'}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-stone-800 text-sm">{card.name}</p>
                  {card.method !== 'skip' && (
                    <div className="flex flex-wrap gap-1.5 mt-1 text-xs text-stone-500">
                      {card.lowReuse > 0 && <span>再生利用 +{card.lowReuse}</span>}
                      {card.lowFinal > 0 && <span>最終処分 +{card.lowFinal}</span>}
                      {card.highReduction > 0 && <span>減容化 +{card.highReduction}</span>}
                      {card.highDirectFinal > 0 && <span>直接処分 +{card.highDirectFinal}</span>}
                    </div>
                  )}
                </div>
                {selectedId === card.id && <span className="text-green-500 text-lg flex-shrink-0">✓</span>}
              </div>
            </GameCard>
          ))}
        </div>

        {/* 住民上限との適合確認 */}
        {selectedCard && profile && selectedCard.method !== 'skip' && (
          <div className="bg-white border border-stone-200 rounded-xl p-4 mb-5">
            <p className="text-xs font-semibold text-stone-500 mb-2">住民の上限との確認</p>
            <div className="space-y-1 text-xs">
              {selectedCard.lowReuse > 0 && (
                <div className={`flex justify-between ${selectedCard.lowReuse > profile.acceptanceLimits.lowReuse ? 'text-red-600' : 'text-green-600'}`}>
                  <span>再生利用</span>
                  <span>提案 {selectedCard.lowReuse} / 上限 {profile.acceptanceLimits.lowReuse}</span>
                </div>
              )}
              {selectedCard.highDirectFinal > 0 && profile.acceptanceLimits.highDirectFinal === null && (
                <div className="text-red-600 font-semibold">
                  ⚠️ この地域は高濃度直接処分を受け入れられません
                </div>
              )}
            </div>
          </div>
        )}

        {/* メモ */}
        <div className="mb-5">
          <label className="text-xs font-semibold text-stone-500 block mb-2">議論のメモ（任意）</label>
          <textarea
            value={note}
            onChange={e => handleNoteChange(e.target.value)}
            placeholder="どんな議論があったか、なぜこの案を選んだかなどを記録できます..."
            className="w-full bg-white border-2 border-stone-200 rounded-xl p-3 text-sm text-stone-700 placeholder:text-stone-300 outline-none focus:border-indigo-400 resize-none"
            rows={3}
          />
        </div>

        <PrimaryButton
          onClick={onApplyAndNext}
          disabled={!selectedId}
          size="lg"
          className="w-full"
        >
          {state.ui.currentDiscussionIndex < (round?.discussions.length ?? 1) - 1
            ? '次の地域へ →'
            : 'イベントカードへ →'}
        </PrimaryButton>
      </div>
    </div>
  );
}

// ===== イベントカード画面 =====

interface RoundEventScreenProps {
  state: GameState;
  onDraw: (event: EventCard) => void;
  onNext: () => void;
  drawnEvent: EventCard | null;
}

export function RoundEventScreen({ state, onDraw, onNext, drawnEvent }: RoundEventScreenProps) {
  const round = getCurrentRound(state);
  const [drawn, setDrawn] = useState(false);
  const currentEvent = drawnEvent ?? round?.eventCard;

  const handleDraw = () => {
    if (drawn) return;
    const idx = Math.floor(Math.random() * EVENT_CARDS.length);
    const event = EVENT_CARDS[idx];
    setDrawn(true);
    onDraw(event);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col pb-6">
      <div className="bg-white border-b border-stone-200 px-4 py-3 max-w-lg mx-auto w-full">
        <p className="text-xs text-stone-500">ラウンド{round?.roundNumber} · イベント</p>
        <p className="font-bold text-stone-800">ラウンドイベント</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-lg mx-auto w-full">
        {!drawn && !currentEvent ? (
          <div className="text-center space-y-6 animate-fade-in-up">
            <div className="text-7xl">🎴</div>
            <div>
              <h2 className="text-2xl font-bold text-stone-800">イベントカード</h2>
              <p className="text-stone-500 mt-2 text-sm">ラウンド終了時に発生するイベントです。<br />カードをめくると状況が変化します。</p>
            </div>
            <button
              onClick={handleDraw}
              className="bg-indigo-600 text-white font-bold text-lg px-8 py-4 rounded-2xl hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-200"
            >
              カードをめくる 🃏
            </button>
          </div>
        ) : (
          <div className="w-full space-y-5 animate-card-reveal">
            {currentEvent && (
              <div className="bg-white border-2 border-amber-300 rounded-2xl p-6 shadow-lg">
                <div className="text-5xl text-center mb-4">{currentEvent.emoji}</div>
                <h2 className="text-xl font-bold text-stone-800 text-center mb-3">{currentEvent.name}</h2>
                <p className="text-stone-600 text-sm leading-relaxed text-center mb-4">{currentEvent.description}</p>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-amber-700 font-semibold text-sm">🎯 効果</p>
                  <p className="text-amber-600 text-sm mt-1">{currentEvent.effect.message}</p>
                </div>
              </div>
            )}

            {/* 土壌残量更新表示 */}
            <div className="bg-stone-100 rounded-xl p-4 text-center">
              <p className="text-xs text-stone-500 mb-2">このラウンドの処理後の残量</p>
              <div className="flex justify-center gap-6">
                <div>
                  <span className="text-2xl font-bold text-amber-600">{state.soil.lowRemaining}</span>
                  <p className="text-xs text-stone-500">🟡 低濃度</p>
                </div>
                <div>
                  <span className="text-2xl font-bold text-orange-600">{state.soil.highRemaining}</span>
                  <p className="text-xs text-stone-500">🔴 高濃度</p>
                </div>
              </div>
            </div>

            <PrimaryButton onClick={onNext} size="lg" className="w-full">
              {state.currentRoundIndex < 3 ? `ラウンド${(state.currentRoundIndex ?? 0) + 2}へ →` : '全体最適化フェーズへ →'}
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}
