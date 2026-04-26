'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type {
  GameState,
  ValueCard,
  AcceptanceCondition,
  RegionalDecision,
  NationalAdjustment,
  Satisfaction,
  ProcessingMethod,
  QuantityLevel,
} from '@/lib/types';
import {
  createInitialGameState,
  setPlayerCount,
  updatePlayerName,
  assignRegionsToPlayers,
  selectValueCard,
  isValueCardsComplete,
  setAcceptanceCondition,
  addPlayerProposal,
  setRegionalConclusion,
  advanceToNextRegion,
  setNationalAdjustment,
  addConcernVote,
  setReasonText,
  evaluateGame,
  saveGameState,
  loadGameState,
  clearSavedGame,
  hasSavedGame,
  getCurrentRegion,
  getResidentPlayerId,
  getProposerPlayerIds,
  calcNationalStats,
} from '@/lib/gameLogic';
import { PhaseIndicator } from '@/components/ui/PhaseIndicator';
import { TitleScreen, PlayerSetupScreen, RegionAssignmentScreen } from '@/components/screens/SetupScreens';
import { Phase1Screen } from '@/components/screens/Phase1ValueCards';
import { Phase2Screen } from '@/components/screens/Phase2AcceptanceLimits';
import { Phase3Screen } from '@/components/screens/Phase3Discussion';
import { Phase4Screen } from '@/components/screens/Phase4NationalAdjustment';
import { EvaluationScreen } from '@/components/screens/EvaluationBoard';
import { ReflectionScreen } from '@/components/screens/ResultScreens';

const PHASE_SCREENS = new Set([
  'phase1', 'phase2', 'phase3', 'phase4', 'evaluation', 'reflection',
]);

export default function GamePage() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const [savedExists, setSavedExists] = useState(false);

  useEffect(() => {
    setSavedExists(hasSavedGame());
  }, []);

  // 自動保存
  useEffect(() => {
    if (gameState.screen !== 'title' && gameState.screen !== 'player_setup') {
      saveGameState(gameState);
    }
  }, [gameState]);

  const update = useCallback((updater: (s: GameState) => GameState) => {
    setGameState(prev => updater(prev));
  }, []);

  const goTo = useCallback((screen: GameState['screen']) => {
    setGameState(prev => ({ ...prev, screen }));
  }, []);

  // ===== セットアップ =====

  const handleResume = () => {
    const saved = loadGameState();
    if (saved) setGameState(saved);
  };

  const handleSetPlayerCount = (count: number) => {
    update(s => setPlayerCount(s, count));
  };

  const handleUpdateName = (id: number, name: string) => {
    update(s => updatePlayerName(s, id, name));
  };

  const handleStartGame = () => {
    update(s => {
      const assigned = assignRegionsToPlayers(s);
      return { ...assigned, screen: 'region_assignment' };
    });
  };

  const handleRegionAssignmentDone = () => {
    update(s => ({
      ...s,
      screen: 'phase1',
      ui: { ...s.ui, currentPlayerId: s.players[0].id },
    }));
  };

  // ===== フェーズ1 =====

  const handleSelectValueCard = (playerId: number, card: ValueCard) => {
    update(s => selectValueCard(s, playerId, card));
  };

  const handlePhase1Next = () => {
    update(s => {
      const currentIdx = s.players.findIndex(p => p.id === s.ui.currentPlayerId);
      const next = s.players[currentIdx + 1];
      if (next) {
        return { ...s, ui: { ...s.ui, currentPlayerId: next.id } };
      }
      // 全員完了 → フェーズ2
      return {
        ...s,
        screen: 'phase2',
        ui: { ...s.ui, currentPlayerId: s.players[0].id },
      };
    });
  };

  // ===== フェーズ2 =====

  const handleSetAcceptanceCondition = (cond: AcceptanceCondition) => {
    update(s => setAcceptanceCondition(s, cond));
  };

  const handlePhase2Next = () => {
    update(s => {
      const currentIdx = s.players.findIndex(p => p.id === s.ui.currentPlayerId);
      const next = s.players[currentIdx + 1];
      if (next) {
        return { ...s, ui: { ...s.ui, currentPlayerId: next.id } };
      }
      // 全員完了 → フェーズ3
      return {
        ...s,
        screen: 'phase3',
        currentRegionIndex: 0,
        ui: { ...s.ui, currentPlayerId: s.players[0].id, phase3Step: 'proposals', proposalsDone: 0 },
      };
    });
  };

  // ===== フェーズ3 =====

  const handleAddProposal = (regionId: string, proposal: { playerId: number; method: ProcessingMethod; quantity: QuantityLevel | null }) => {
    update(s => addPlayerProposal(s, regionId, proposal));
  };

  const handlePhase3ProposalNext = () => {
    update(s => {
      const region = getCurrentRegion(s);
      if (!region) return s;
      const proposers = getProposerPlayerIds(s, region.id);
      const done = s.ui.proposalsDone + 1;
      if (done >= proposers.length) {
        // 全提案完了 → 公開・結論へ
        return { ...s, ui: { ...s.ui, phase3Step: 'reveal', proposalsDone: done } };
      }
      return {
        ...s,
        ui: {
          ...s.ui,
          proposalsDone: done,
          currentPlayerId: proposers[done],
        },
      };
    });
  };

  const handlePhase3ToConclusion = () => {
    update(s => ({ ...s, ui: { ...s.ui, phase3Step: 'conclusion' } }));
  };

  const handleSetConclusion = (
    regionId: string,
    method: ProcessingMethod,
    quantity: QuantityLevel | null,
    satisfaction: Satisfaction,
    note: string
  ) => {
    update(s => setRegionalConclusion(s, regionId, method, quantity, satisfaction, note));
  };

  const handlePhase3RegionDone = () => {
    update(s => advanceToNextRegion(s));
  };

  // ===== フェーズ4 =====

  const handleSetAdjustment = (regionId: string, status: NationalAdjustment['status'], qty: number | null) => {
    update(s => setNationalAdjustment(s, regionId, status, qty));
  };

  const handleConcernVote = (playerId: number, concern: GameState['concernVotes'][0]['concern']) => {
    update(s => addConcernVote(s, playerId, concern));
  };

  const handleSetReasonText = (text: string) => {
    update(s => setReasonText(s, text));
  };

  const handlePhase4Done = () => {
    update(s => {
      const result = evaluateGame(s);
      return { ...s, evaluationResult: result, screen: 'evaluation' };
    });
  };

  // ===== 評価・振り返り =====

  const handleGoToReflection = () => goTo('reflection');

  const handleRestart = () => {
    clearSavedGame();
    setSavedExists(false);
    setGameState(createInitialGameState());
  };

  // ===== レンダリング =====

  const { screen } = gameState;
  const showPhaseBar = PHASE_SCREENS.has(screen);

  return (
    <div className="min-h-screen" style={{ background: 'var(--paper)' }}>
      {showPhaseBar && (
        <div className="sticky top-0 z-50 phase-bar">
          <PhaseIndicator currentScreen={screen} />
        </div>
      )}

      {screen === 'title' && (
        <TitleScreen
          onStart={() => goTo('player_setup')}
          onResume={savedExists ? handleResume : undefined}
        />
      )}

      {screen === 'player_setup' && (
        <PlayerSetupScreen
          state={gameState}
          onSetCount={handleSetPlayerCount}
          onUpdateName={handleUpdateName}
          onNext={handleStartGame}
        />
      )}

      {screen === 'region_assignment' && (
        <RegionAssignmentScreen
          state={gameState}
          onNext={handleRegionAssignmentDone}
        />
      )}

      {screen === 'phase1' && (
        <Phase1Screen
          state={gameState}
          onSelectCard={handleSelectValueCard}
          onNext={handlePhase1Next}
          isComplete={isValueCardsComplete(gameState, gameState.ui.currentPlayerId)}
        />
      )}

      {screen === 'phase2' && (
        <Phase2Screen
          state={gameState}
          onSetCondition={handleSetAcceptanceCondition}
          onNext={handlePhase2Next}
        />
      )}

      {screen === 'phase3' && (
        <Phase3Screen
          state={gameState}
          onAddProposal={handleAddProposal}
          onProposalNext={handlePhase3ProposalNext}
          onToConclusion={handlePhase3ToConclusion}
          onSetConclusion={handleSetConclusion}
          onRegionDone={handlePhase3RegionDone}
        />
      )}

      {screen === 'phase4' && (
        <Phase4Screen
          state={gameState}
          onSetAdjustment={handleSetAdjustment}
          onConcernVote={handleConcernVote}
          onSetReasonText={handleSetReasonText}
          onDone={handlePhase4Done}
          stats={calcNationalStats(gameState)}
        />
      )}

      {screen === 'evaluation' && gameState.evaluationResult && (
        <EvaluationScreen
          state={gameState}
          result={gameState.evaluationResult}
          onGoToReflection={handleGoToReflection}
        />
      )}

      {screen === 'reflection' && gameState.evaluationResult && (
        <ReflectionScreen
          state={gameState}
          result={gameState.evaluationResult}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
