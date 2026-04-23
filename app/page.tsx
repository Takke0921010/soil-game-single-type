'use client';

import React, { useState, useCallback } from 'react';
import type { GameState, ValueCard, AcceptanceLimits, EventCard } from '@/lib/types';
import {
  createInitialGameState,
  setPlayerCount,
  updatePlayerName,
  assignRegionsToPlayers,
  selectValueCard,
  isValueCardSelectionComplete,
  setAcceptanceLimits,
  selectProposalCard,
  revealProposals,
  setConclusionProposal,
  calcExecution,
  applyExecution,
  applyEventCard,
  advanceDiscussion,
  startNextRound,
  getCurrentRound,
  getCurrentDiscussion,
  getRegionById,
  getProfileByRegionId,
  initGlobalOptimizations,
} from '@/lib/gameLogic';
import { PROPOSAL_CARDS } from '@/lib/data';
import { PhaseIndicator } from '@/components/ui/PhaseIndicator';
import {
  TitleScreen,
  PlayerSetupScreen,
  RulesScreen,
  RegionAssignmentScreen,
} from '@/components/screens/SetupScreens';
import { Phase1ValueCards } from '@/components/screens/Phase1ValueCards';
import { Phase2AcceptanceLimits } from '@/components/screens/Phase2AcceptanceLimits';
import {
  RoundStartScreen,
  ProposalSelectionScreen,
  ProposalRevealScreen,
  RegionConclusionScreen,
  RoundEventScreen,
} from '@/components/screens/Phase3Discussion';
import { Phase4GlobalOptimization } from '@/components/screens/Phase4GlobalOptimization';
import { ResultScreen, ReflectionScreen } from '@/components/screens/ResultScreens';

const SHOW_PHASE_INDICATOR_ON: string[] = [
  'value_cards', 'acceptance_limits',
  'round_start', 'proposal_selection', 'proposal_reveal', 'region_conclusion', 'round_event',
  'global_optimization', 'results', 'reflection',
];

export default function GamePage() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const [drawnEvent, setDrawnEvent] = useState<EventCard | null>(null);

  // ===== ゲーム状態更新ヘルパー =====
  const update = useCallback((updater: (s: GameState) => GameState) => {
    setGameState(prev => updater(prev));
  }, []);

  const goTo = useCallback((screen: GameState['screen']) => {
    setGameState(prev => ({ ...prev, screen }));
  }, []);

  // ===== セットアップ =====
  const handleSetPlayerCount = (count: number) => {
    update(s => setPlayerCount(s, count));
  };

  const handleUpdatePlayerName = (playerId: number, name: string) => {
    update(s => updatePlayerName(s, playerId, name));
  };

  const handleStartGame = () => {
    update(s => {
      const assigned = assignRegionsToPlayers(s);
      return { ...assigned, screen: 'rules' };
    });
  };

  const handleRulesComplete = () => {
    goTo('region_assignment');
  };

  const handleRegionAssignmentComplete = () => {
    update(s => ({
      ...s,
      screen: 'value_cards',
      ui: { ...s.ui, currentPlayerId: s.players[0].id },
    }));
  };

  // ===== フェーズ1：価値観カード =====
  const handleSelectValueCard = (playerId: number, card: ValueCard) => {
    update(s => selectValueCard(s, playerId, card));
  };

  const handleValueCardComplete = () => {
    update(s => {
      const currentIdx = s.players.findIndex(p => p.id === s.ui.currentPlayerId);
      const nextPlayer = s.players[currentIdx + 1];

      if (nextPlayer) {
        // まだ次のプレイヤーがいる
        return { ...s, ui: { ...s.ui, currentPlayerId: nextPlayer.id } };
      }

      // 最後のプレイヤーが完了 → フェーズ2へ
      return {
        ...s,
        screen: 'acceptance_limits',
        ui: { ...s.ui, currentPlayerId: s.players[0].id },
      };
    });
  };

  // ===== フェーズ2：受入上限設定 =====
  const handleSetLimits = (playerId: number, limits: AcceptanceLimits) => {
    update(s => setAcceptanceLimits(s, playerId, limits));
  };

  const handleAcceptanceLimitsComplete = () => {
    update(s => {
      const currentIdx = s.players.findIndex(p => p.id === s.ui.currentPlayerId);
      const nextPlayer = s.players[currentIdx + 1];

      if (nextPlayer) {
        return { ...s, ui: { ...s.ui, currentPlayerId: nextPlayer.id } };
      }

      // 全員完了 → ラウンド1スタートへ
      return {
        ...s,
        screen: 'round_start',
        currentRoundIndex: 0,
        ui: {
          ...s.ui,
          currentPlayerId: s.players[0].id,
          currentDiscussionIndex: 0,
          proposalSelectionsDone: 0,
          proposalsRevealed: false,
        },
      };
    });
  };


  // ===== フェーズ3：ラウンド進行 =====
  const handleRoundStart = () => {
    update(s => ({
      ...s,
      screen: 'proposal_selection',
      ui: {
        ...s.ui,
        currentDiscussionIndex: 0,
        proposalSelectionsDone: 0,
        proposalsRevealed: false,
      },
    }));
  };

  const handleSelectProposal = (playerId: number, proposalCardId: string) => {
    update(s => selectProposalCard(s, playerId, proposalCardId));
  };

  const handleRevealProposals = () => {
    update(s => ({
      ...revealProposals(s),
      screen: 'proposal_reveal',
    }));
  };

  const handleProceedToConclusion = () => {
    goTo('region_conclusion');
  };

  const handleSetConclusion = (proposalCardId: string, note: string) => {
    update(s => setConclusionProposal(s, proposalCardId, note));
  };

  const handleApplyAndNext = () => {
    update(s => {
      const round = getCurrentRound(s);
      const disc = getCurrentDiscussion(s);
      if (!round || !disc) return s;

      // 実行量を計算して適用
      let newState = s;
      if (disc.conclusionProposalId) {
        const proposalCard = PROPOSAL_CARDS.find(c => c.id === disc.conclusionProposalId);
        const region = getRegionById(s, disc.regionId);
        const profile = getProfileByRegionId(s, disc.regionId);

        if (proposalCard && region && profile) {
          const execution = calcExecution(
            proposalCard,
            profile,
            region,
            { low: s.soil.lowRemaining, high: s.soil.highRemaining },
            round.roundNumber
          );
          newState = applyExecution(s, execution);
        }
      }

      // 次の地域へ、またはイベントカードへ
      const discIdx = newState.ui.currentDiscussionIndex;
      if (discIdx < (round.discussions.length - 1)) {
        return {
          ...newState,
          screen: 'proposal_selection',
          ui: {
            ...newState.ui,
            currentDiscussionIndex: discIdx + 1,
            proposalSelectionsDone: 0,
            proposalsRevealed: false,
          },
        };
      }

      // ラウンド完了
      const completedRounds = newState.rounds.map((r, i) =>
        i === newState.currentRoundIndex ? { ...r, completed: true } : r
      );
      setDrawnEvent(null);
      return { ...newState, rounds: completedRounds, screen: 'round_event' };
    });
  };

  const handleDrawEvent = (event: EventCard) => {
    setDrawnEvent(event);
    update(s => applyEventCard(s, event));
  };

  const handleEventNext = () => {
    update(s => {
      const nextIdx = s.currentRoundIndex + 1;
      if (nextIdx >= s.rounds.length) {
        const initialized = initGlobalOptimizations(s);
        return { ...initialized, screen: 'global_optimization' };
      }
      setDrawnEvent(null);
      return {
        ...s,
        currentRoundIndex: nextIdx,
        screen: 'round_start',
        ui: {
          ...s.ui,
          currentDiscussionIndex: 0,
          proposalSelectionsDone: 0,
          proposalsRevealed: false,
        },
      };
    });
  };

  // ===== フェーズ4：全体最適化 =====
  const handleFinalize = () => {
    goTo('results');
  };

  // ===== 結果・振り返り =====
  const handleGoToReflection = () => {
    goTo('reflection');
  };

  const handleRestart = () => {
    setDrawnEvent(null);
    setGameState(createInitialGameState());
  };

  // ===== 画面レンダリング =====
  const { screen } = gameState;

  const showPhaseIndicator = SHOW_PHASE_INDICATOR_ON.includes(screen);
  const round = getCurrentRound(gameState);

  return (
    <div className="min-h-screen">
      {/* フェーズインジケーター（セットアップ画面以外） */}
      {showPhaseIndicator && (
        <div className="sticky top-0 z-50">
          <PhaseIndicator
            currentScreen={screen}
            roundNumber={round?.roundNumber}
            totalRounds={4}
          />
        </div>
      )}

      {/* 画面ルーティング */}
      {screen === 'title' && (
        <TitleScreen onStart={() => goTo('player_setup')} />
      )}

      {screen === 'player_setup' && (
        <PlayerSetupScreen
          state={gameState}
          onSetCount={handleSetPlayerCount}
          onUpdateName={handleUpdatePlayerName}
          onNext={handleStartGame}
        />
      )}

      {screen === 'rules' && (
        <RulesScreen onNext={handleRulesComplete} />
      )}

      {screen === 'region_assignment' && (
        <RegionAssignmentScreen
          state={gameState}
          onNext={handleRegionAssignmentComplete}
        />
      )}

      {screen === 'value_cards' && (
        <Phase1ValueCards
          state={gameState}
          onSelectCard={handleSelectValueCard}
          onComplete={handleValueCardComplete}
          isComplete={isValueCardSelectionComplete.bind(null, gameState)}
        />
      )}

      {screen === 'acceptance_limits' && (
        <Phase2AcceptanceLimits
          state={gameState}
          onSetLimits={handleSetLimits}
          onComplete={handleAcceptanceLimitsComplete}
        />
      )}

      {screen === 'round_start' && (
        <RoundStartScreen
          state={gameState}
          onStart={handleRoundStart}
        />
      )}

      {screen === 'proposal_selection' && (
        <ProposalSelectionScreen
          state={gameState}
          onSelectProposal={handleSelectProposal}
          onReveal={handleRevealProposals}
        />
      )}

      {screen === 'proposal_reveal' && (
        <ProposalRevealScreen
          state={gameState}
          onProceedToConclusion={handleProceedToConclusion}
        />
      )}

      {screen === 'region_conclusion' && (
        <RegionConclusionScreen
          state={gameState}
          onSetConclusion={handleSetConclusion}
          onApplyAndNext={handleApplyAndNext}
        />
      )}

      {screen === 'round_event' && (
        <RoundEventScreen
          state={gameState}
          onDraw={handleDrawEvent}
          onNext={handleEventNext}
          drawnEvent={drawnEvent}
        />
      )}

      {screen === 'global_optimization' && (
        <Phase4GlobalOptimization
          state={gameState}
          onFinalize={handleFinalize}
        />
      )}

      {screen === 'results' && (
        <ResultScreen
          state={gameState}
          onGoToReflection={handleGoToReflection}
          onRestart={handleRestart}
        />
      )}

      {screen === 'reflection' && (
        <ReflectionScreen
          state={gameState}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
